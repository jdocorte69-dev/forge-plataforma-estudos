/* ============================================================
   pager.c — leitura/escrita de páginas fixas de 4096 bytes.
   A página 0 é o cabeçalho; as demais são nós da B+ Tree.
   ============================================================ */
#include "internal.h"

#include <stdlib.h>
#include <string.h>

#ifdef _WIN32
#include <io.h>
#else
#include <unistd.h>
#endif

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

void mdb_sync_file(FILE *file) {
  if (!file) return;
  fflush(file);
#ifdef _WIN32
  _commit(_fileno(file));
#else
  fsync(fileno(file));
#endif
}

/* Deslocamentos de até 4 GiB exigem seek de 64 bits no Windows (long tem 32 bits). */
int mdb_seek_page(FILE *file, uint32_t page_id) {
  if (!file) return MDB_ERR;
#ifdef _WIN32
  return _fseeki64(file, (int64_t)page_id * MDB_PAGE_SIZE, SEEK_SET) == 0 ? MDB_OK : MDB_ERR;
#else
  return fseeko(file, (off_t)page_id * MDB_PAGE_SIZE, SEEK_SET) == 0 ? MDB_OK : MDB_ERR;
#endif
}

int mdb_read_page(MDB *db, uint32_t page_id, uint8_t *out) {
  if (!db || !db->dbf || !out || page_id >= db->page_count) return MDB_ERR;
  if (mdb_seek_page(db->dbf, page_id) != MDB_OK) return MDB_ERR;
  if (fread(out, 1, MDB_PAGE_SIZE, db->dbf) != MDB_PAGE_SIZE) return MDB_ERR;
  return MDB_OK;
}

/* Escrita crua: usada no commit e na recuperação. Não gera WAL (evita
   recursão) e não valida page_count para permitir redo de páginas novas. */
int mdb_write_page_raw(MDB *db, uint32_t page_id, const uint8_t *in) {
  if (!db || !db->dbf || !in) return MDB_ERR;
  if (mdb_seek_page(db->dbf, page_id) != MDB_OK) return MDB_ERR;
  if (fwrite(in, 1, MDB_PAGE_SIZE, db->dbf) != MDB_PAGE_SIZE) return MDB_ERR;
  return MDB_OK;
}

void mdb_encode_header(const MDB *db, uint8_t *out) {
  memset(out, 0, MDB_PAGE_SIZE);
  put_u32(out + 0, MDB_MAGIC);
  put_u32(out + 4, db->root);
  put_u32(out + 8, db->page_count);
  put_u32(out + 12, db->next_lsn);
  put_u32(out + 16, 1u); /* versão do formato */
}

int mdb_decode_header(MDB *db, const uint8_t *in) {
  if (!db || !in) return MDB_ERR;
  if (get_u32(in + 0) != MDB_MAGIC) return MDB_ERR;
  if (get_u32(in + 16) != 1u) return MDB_ERR;
  db->root = get_u32(in + 4);
  db->page_count = get_u32(in + 8);
  db->next_lsn = get_u32(in + 12);
  if (db->root == 0 || db->root >= db->page_count) return MDB_ERR;
  return MDB_OK;
}

/* Aloca uma página e registra, na MESMA transação, a página zerada e o
   cabeçalho atualizado. O WAL é gravado antes de qualquer mutação do arquivo
   principal; o commit acontece uma única vez no topo da operação. */
uint32_t mdb_alloc_page(MDB *db) {
  uint8_t zero[MDB_PAGE_SIZE];
  uint8_t header[MDB_PAGE_SIZE];
  uint32_t id;

  if (!db || db->page_count >= 0x100000u) return MDB_INVALID_PAGE;
  id = db->page_count++;
  memset(zero, 0, sizeof(zero));
  (void)mdb_log_page(db, id, zero);
  mdb_encode_header(db, header);
  (void)mdb_log_page(db, MDB_HEADER_PAGE, header);
  return id;
}
