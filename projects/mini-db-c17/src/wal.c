/* ============================================================
   wal.c — Write-Ahead Log com commit explícito e recuperação redo.

   Ordem de durabilidade:
     1) gravar imagens de página no WAL e sincronizar;
     2) gravar registro de COMMIT e sincronizar;
     3) somente então alterar as páginas do arquivo principal.
   Uma interrupção entre 2 e 3 é recuperada reaplicando as imagens
   confirmadas. Um registro parcial no fim do log é descartado.
   ============================================================ */
#include "internal.h"

#include <stdlib.h>
#include <string.h>

static void put_u32(uint8_t *p, uint32_t value) {
  p[0] = (uint8_t)(value & 0xffu);
  p[1] = (uint8_t)((value >> 8) & 0xffu);
  p[2] = (uint8_t)((value >> 16) & 0xffu);
  p[3] = (uint8_t)((value >> 24) & 0xffu);
}

static uint32_t get_u32(const uint8_t *p) {
  return (uint32_t)p[0] | ((uint32_t)p[1] << 8) |
         ((uint32_t)p[2] << 16) | ((uint32_t)p[3] << 24);
}

static uint32_t crc32_bytes(uint32_t crc, const uint8_t *data, size_t len) {
  size_t i;
  for (i = 0; i < len; i++) {
    unsigned int bit;
    crc ^= data[i];
    for (bit = 0; bit < 8; bit++) {
      crc = (crc & 1u) ? (0xedb88320u ^ (crc >> 1)) : (crc >> 1);
    }
  }
  return crc;
}

static uint32_t record_crc(const uint8_t *buf) {
  uint32_t crc = 0xffffffffu;
  crc = crc32_bytes(crc, buf, 16u);       /* magic, len, lsn, page_id */
  crc = crc32_bytes(crc, buf + 20u, 4u);  /* commit */
  crc = crc32_bytes(crc, buf + 24u, MDB_PAGE_SIZE);
  return crc ^ 0xffffffffu;
}

static int wal_append(MDB *db, uint32_t lsn, uint32_t page_id,
                      const uint8_t *image, int commit) {
  uint8_t buf[MDB_WAL_RECORD];

  if (!db || !db->walf) return MDB_ERR;
  memset(buf, 0, sizeof(buf));
  put_u32(buf + 0, MDB_WAL_MAGIC);
  put_u32(buf + 4, (uint32_t)MDB_WAL_RECORD);
  put_u32(buf + 8, lsn);
  put_u32(buf + 12, page_id);
  put_u32(buf + 20, (uint32_t)commit);
  if (image) memcpy(buf + 24, image, MDB_PAGE_SIZE);
  put_u32(buf + 16, record_crc(buf));

  if (fseek(db->walf, 0, SEEK_END) != 0) return MDB_ERR;
  if (fwrite(buf, 1, sizeof(buf), db->walf) != sizeof(buf)) return MDB_ERR;
  mdb_sync_file(db->walf);
  return MDB_OK;
}

void mdb_tx_begin(MDB *db) {
  if (!db) return;
  db->tx_count = 0;
  db->tx_lsn = 0;
}

int mdb_log_page(MDB *db, uint32_t page_id, const uint8_t *image) {
  size_t i;
  uint8_t copy[MDB_PAGE_SIZE];

  if (!db || !image || db->tx_count >= MDB_MAX_TX_PAGES) return MDB_ERR;
  if (db->tx_lsn == 0) db->tx_lsn = db->next_lsn++;
  memcpy(copy, image, MDB_PAGE_SIZE);
  if (wal_append(db, db->tx_lsn, page_id, copy, 0) != MDB_OK) return MDB_ERR;

  for (i = 0; i < db->tx_count; i++) {
    if (db->tx_pages[i] == page_id) {
      memcpy(db->tx_images[i], copy, MDB_PAGE_SIZE);
      return MDB_OK;
    }
  }
  db->tx_pages[db->tx_count] = page_id;
  memcpy(db->tx_images[db->tx_count], copy, MDB_PAGE_SIZE);
  db->tx_count++;
  return MDB_OK;
}

int mdb_tx_commit(MDB *db) {
  size_t i;
  if (!db || db->tx_count == 0) return MDB_OK;
  if (wal_append(db, db->tx_lsn, MDB_INVALID_PAGE, NULL, 1) != MDB_OK) return MDB_ERR;

  /* Ponto de falha controlado para o teste de durabilidade: o COMMIT já está
     sincronizado, mas nenhuma página do arquivo principal foi alterada. */
  if (getenv("MDB_CRASH_AFTER_COMMIT")) exit(1);

  for (i = 0; i < db->tx_count; i++) {
    if (mdb_write_page_raw(db, db->tx_pages[i], db->tx_images[i]) != MDB_OK) return MDB_ERR;
  }
  mdb_sync_file(db->dbf);
  db->tx_count = 0;
  db->tx_lsn = 0;
  return MDB_OK;
}

int mdb_wal_recover(MDB *db) {
  long size;
  size_t offset = 0;
  size_t good = 0;
  uint8_t *log = NULL;
  uint8_t (*pending)[MDB_PAGE_SIZE] = NULL;
  uint32_t *pending_ids = NULL;
  size_t pending_count = 0;
  uint32_t pending_lsn = 0;
  int in_tx = 0;

  if (!db || !db->walf || !db->dbf) return MDB_ERR;
  if (fseek(db->walf, 0, SEEK_END) != 0) return MDB_ERR;
  size = ftell(db->walf);
  if (size <= 0) return MDB_OK;
  if ((size_t)size < MDB_WAL_RECORD) return MDB_OK;

  log = (uint8_t *)malloc((size_t)size);
  pending = (uint8_t(*)[MDB_PAGE_SIZE])malloc(MDB_MAX_TX_PAGES * MDB_PAGE_SIZE);
  pending_ids = (uint32_t *)malloc(MDB_MAX_TX_PAGES * sizeof(uint32_t));
  if (!log || !pending || !pending_ids) {
    free(log); free(pending); free(pending_ids);
    return MDB_ERR;
  }
  if (fseek(db->walf, 0, SEEK_SET) != 0 ||
      fread(log, 1, (size_t)size, db->walf) != (size_t)size) {
    free(log); free(pending); free(pending_ids);
    return MDB_ERR;
  }

  while (offset + MDB_WAL_RECORD <= (size_t)size) {
    const uint8_t *rec = log + offset;
    uint32_t lsn, page_id, commit;
    if (get_u32(rec + 0) != MDB_WAL_MAGIC ||
        get_u32(rec + 4) != (uint32_t)MDB_WAL_RECORD ||
        get_u32(rec + 16) != record_crc(rec)) {
      break; /* log parcial ou corrompido: ignora o resto */
    }
    good = offset + MDB_WAL_RECORD;
    lsn = get_u32(rec + 8);
    page_id = get_u32(rec + 12);
    commit = get_u32(rec + 20);

    if (commit) {
      if (in_tx && lsn == pending_lsn) {
        size_t i;
        for (i = 0; i < pending_count; i++) {
          (void)mdb_write_page_raw(db, pending_ids[i], pending[i]);
        }
        if (pending_count) mdb_sync_file(db->dbf);
        if (db->next_lsn <= lsn) db->next_lsn = lsn + 1;
      }
      in_tx = 0;
      pending_count = 0;
    } else {
      size_t i;
      int found = 0;
      if (!in_tx) { in_tx = 1; pending_lsn = lsn; pending_count = 0; }
      if (lsn != pending_lsn) {
        /* Registros órfãos de uma transação abortada: reinicia o lote. */
        pending_lsn = lsn;
        pending_count = 0;
      }
      for (i = 0; i < pending_count; i++) {
        if (pending_ids[i] == page_id) { found = 1; break; }
      }
      if (!found && pending_count < MDB_MAX_TX_PAGES) {
        pending_ids[pending_count] = page_id;
        memcpy(pending[pending_count], rec + 24, MDB_PAGE_SIZE);
        pending_count++;
      } else if (found) {
        memcpy(pending[i], rec + 24, MDB_PAGE_SIZE);
      }
    }
    offset += MDB_WAL_RECORD;
  }

  /* Remove a cauda inválida para que novas transações não fiquem escondidas
     atrás de um registro parcial. */
  if (good < (size_t)size) {
    FILE *trimmed;
    fclose(db->walf);
    db->walf = NULL;
    trimmed = fopen(db->wal_path, "wb");
    if (trimmed) {
      (void)fwrite(log, 1, good, trimmed);
      mdb_sync_file(trimmed);
      fclose(trimmed);
    }
    db->walf = fopen(db->wal_path, "ab+");
    if (!db->walf) {
      free(log); free(pending); free(pending_ids);
      return MDB_ERR;
    }
  }

  free(log); free(pending); free(pending_ids);

  {
    uint8_t header[MDB_PAGE_SIZE];
    if (mdb_read_page(db, MDB_HEADER_PAGE, header) == MDB_OK) {
      (void)mdb_decode_header(db, header);
    }
  }

  /* As imagens já foram aplicadas e sincronizadas: reinicia o log para que
     aberturas posteriores não repitam transações antigas. */
  fclose(db->walf);
  db->walf = NULL;
  {
    FILE *empty = fopen(db->wal_path, "wb");
    if (empty) { mdb_sync_file(empty); fclose(empty); }
  }
  db->walf = fopen(db->wal_path, "ab+");
  return db->walf ? MDB_OK : MDB_ERR;
}
