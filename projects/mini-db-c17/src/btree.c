/* ============================================================
   btree.c — B+ Tree com folhas encadeadas, WAL e API pública.

   Formato de página (4096 bytes):
     +0  u32 tipo (1=folha, 2=interno)
     +4  u32 quantidade (folha: pares; interno: chaves)
     +8  u32 próxima folha (somente folhas; 0xffffffff = fim)
     +16 dados:
          folha:   pares (chave u32, valor u32) — até MDB_MAX_KEYS
          interno: chaves u32 — até MDB_MAX_KEYS
                   filhos u32 — quantidade + 1
   ============================================================ */
#include "internal.h"

#include <stdlib.h>
#include <string.h>

#define NODE_LEAF 1u
#define NODE_INTERNAL 2u
#define NODE_HEADER 16u
#define CHILD_OFFSET (NODE_HEADER + (MDB_MAX_KEYS + 1u) * 4u)

typedef struct {
  uint32_t separator;
  uint32_t rightPage;
} Split;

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

static uint32_t type_of(const uint8_t *p) { return get_u32(p + 0); }
static uint32_t count_of(const uint8_t *p) { return get_u32(p + 4); }
static uint32_t next_of(const uint8_t *p) { return get_u32(p + 8); }
static void set_type(uint8_t *p, uint32_t v) { put_u32(p + 0, v); }
static void set_count(uint8_t *p, uint32_t v) { put_u32(p + 4, v); }
static void set_next(uint8_t *p, uint32_t v) { put_u32(p + 8, v); }

static uint8_t *leaf_pair(uint8_t *p, uint32_t i) { return p + NODE_HEADER + i * 8u; }
static const uint8_t *leaf_pair_c(const uint8_t *p, uint32_t i) { return p + NODE_HEADER + i * 8u; }
static uint8_t *key_slot(uint8_t *p, uint32_t i) { return p + NODE_HEADER + i * 4u; }
static const uint8_t *key_slot_c(const uint8_t *p, uint32_t i) { return p + NODE_HEADER + i * 4u; }
static uint8_t *child_slot(uint8_t *p, uint32_t i) { return p + CHILD_OFFSET + i * 4u; }
static const uint8_t *child_slot_c(const uint8_t *p, uint32_t i) { return p + CHILD_OFFSET + i * 4u; }

/* Leitura sem checar page_count: usada apenas para o cabeçalho recém-aberto. */
static int read_raw(MDB *db, uint32_t page_id, uint8_t *out) {
  if (!db || !db->dbf || !out) return MDB_ERR;
  if (mdb_seek_page(db->dbf, page_id) != MDB_OK) return MDB_ERR;
  return fread(out, 1, MDB_PAGE_SIZE, db->dbf) == MDB_PAGE_SIZE ? MDB_OK : MDB_ERR;
}

static int leaf_locate(const uint8_t *page, uint32_t key, uint32_t *index, int *found) {
  uint32_t i, count = count_of(page);
  for (i = 0; i < count; i++) {
    uint32_t k = get_u32(leaf_pair_c(page, i));
    if (k == key) { *index = i; *found = 1; return MDB_OK; }
    if (k > key) { *index = i; *found = 0; return MDB_OK; }
  }
  *index = count;
  *found = 0;
  return MDB_OK;
}

static int insert_recursive(MDB *db, uint32_t page_id, uint32_t key,
                            uint32_t value, Split *split) {
  uint8_t page[MDB_PAGE_SIZE];
  uint8_t right[MDB_PAGE_SIZE];
  uint32_t count, index, new_id, i;
  int found;

  split->separator = 0;
  split->rightPage = MDB_INVALID_PAGE;
  if (mdb_read_page(db, page_id, page) != MDB_OK) return MDB_ERR;
  count = count_of(page);

  if (type_of(page) == NODE_LEAF) {
    if (leaf_locate(page, key, &index, &found) != MDB_OK) return MDB_ERR;
    if (found) {
      put_u32(leaf_pair(page, index) + 4, value);
      return mdb_log_page(db, page_id, page);
    }
    memmove(leaf_pair(page, index + 1), leaf_pair(page, index),
            (size_t)(count - index) * 8u);
    put_u32(leaf_pair(page, index), key);
    put_u32(leaf_pair(page, index) + 4, value);
    count++;
    set_count(page, count);
    if (count <= MDB_MAX_KEYS) return mdb_log_page(db, page_id, page);

    new_id = mdb_alloc_page(db);
    if (new_id == MDB_INVALID_PAGE) return MDB_ERR;
    i = count / 2;
    memset(right, 0, sizeof(right));
    set_type(right, NODE_LEAF);
    set_count(right, count - i);
    set_next(right, next_of(page));
    memcpy(right + NODE_HEADER, leaf_pair(page, i), (size_t)(count - i) * 8u);
    set_count(page, i);
    set_next(page, new_id);
    if (mdb_log_page(db, new_id, right) != MDB_OK) return MDB_ERR;
    if (mdb_log_page(db, page_id, page) != MDB_OK) return MDB_ERR;
    split->separator = get_u32(right + NODE_HEADER);
    split->rightPage = new_id;
    return MDB_OK;
  }

  /* Nó interno: escolhe o filho pela chave e propaga a divisão recursivamente. */
  i = 0;
  while (i < count && key >= get_u32(key_slot_c(page, i))) i++;
  {
    Split child;
    uint32_t child_id = get_u32(child_slot_c(page, i));
    if (insert_recursive(db, child_id, key, value, &child) != MDB_OK) return MDB_ERR;
    if (child.rightPage == MDB_INVALID_PAGE) return MDB_OK;

    if (count < MDB_MAX_KEYS) {
      memmove(key_slot(page, i + 1), key_slot(page, i), (size_t)(count - i) * 4u);
      memmove(child_slot(page, i + 2), child_slot(page, i + 1),
              (size_t)(count - i) * 4u);
      put_u32(key_slot(page, i), child.separator);
      put_u32(child_slot(page, i + 1), child.rightPage);
      set_count(page, count + 1);
      return mdb_log_page(db, page_id, page);
    }

    /* Transbordo interno: promove a chave central e divide em dois nós. */
    put_u32(key_slot(page, count), child.separator);
    put_u32(child_slot(page, count + 1), child.rightPage);
    count++;
    i = count / 2;
    {
      uint32_t promoted = get_u32(key_slot(page, i));
      new_id = mdb_alloc_page(db);
      if (new_id == MDB_INVALID_PAGE) return MDB_ERR;

      memset(right, 0, sizeof(right));
      set_type(right, NODE_INTERNAL);
      set_count(right, count - i - 1);
      memcpy(right + NODE_HEADER, key_slot(page, i + 1),
             (size_t)(count - i - 1) * 4u);
      memcpy(right + CHILD_OFFSET, child_slot(page, i + 1),
             (size_t)(count - i) * 4u);
      set_count(page, i);
      if (mdb_log_page(db, new_id, right) != MDB_OK) return MDB_ERR;
      if (mdb_log_page(db, page_id, page) != MDB_OK) return MDB_ERR;
      split->separator = promoted;
      split->rightPage = new_id;
      return MDB_OK;
    }
  }
}

static void derive_wal_path(const char *db_path, char *out, size_t capacity) {
  const char *slash = NULL;
  const char *dot = NULL;
  const char *s;
  size_t prefix;
  for (s = db_path; *s; s++) {
    if (*s == '/' || *s == '\\') slash = s;
  }
  for (s = (slash ? slash : db_path); *s; s++) {
    if (*s == '.') dot = s;
  }
  prefix = dot ? (size_t)(dot - db_path) : strlen(db_path);
  if (prefix > capacity - 5) prefix = capacity - 5;
  memcpy(out, db_path, prefix);
  memcpy(out + prefix, ".wal", 5);
}

static void init_fresh(MDB *db) {
  uint8_t leaf[MDB_PAGE_SIZE];
  uint8_t header[MDB_PAGE_SIZE];

  db->root = 1u;
  db->page_count = 2u;
  db->next_lsn = 1u;
  mdb_tx_begin(db);
  memset(leaf, 0, sizeof(leaf));
  set_type(leaf, NODE_LEAF);
  set_count(leaf, 0);
  set_next(leaf, MDB_INVALID_PAGE);
  (void)mdb_log_page(db, 1u, leaf);
  mdb_encode_header(db, header);
  (void)mdb_log_page(db, MDB_HEADER_PAGE, header);
  (void)mdb_tx_commit(db);
}

int mdb_open(MDB **out, const char *path) {
  MDB *db;
  uint8_t header[MDB_PAGE_SIZE];
  int fresh = 0;

  if (!out || !path || !*path) return MDB_ERR;
  *out = NULL;
  db = (MDB *)calloc(1, sizeof(MDB));
  if (!db) return MDB_ERR;
  db->tx_images = (uint8_t(*)[MDB_PAGE_SIZE])malloc(MDB_MAX_TX_PAGES * MDB_PAGE_SIZE);
  if (!db->tx_images) { free(db); return MDB_ERR; }
  if (strlen(path) >= MDB_PATH_MAX) { free(db->tx_images); free(db); return MDB_ERR; }
  strcpy(db->db_path, path);
  derive_wal_path(path, db->wal_path, sizeof(db->wal_path));

  db->dbf = fopen(path, "rb+");
  if (!db->dbf) {
    db->dbf = fopen(path, "wb+");
    fresh = 1;
  }
  if (!db->dbf) { free(db->tx_images); free(db); return MDB_ERR; }
  db->walf = fopen(db->wal_path, "ab+");
  if (!db->walf) { fclose(db->dbf); free(db->tx_images); free(db); return MDB_ERR; }

  if (!fresh && read_raw(db, MDB_HEADER_PAGE, header) == MDB_OK &&
      get_u32(header) == MDB_MAGIC && mdb_decode_header(db, header) == MDB_OK) {
    (void)mdb_wal_recover(db);
  } else {
    init_fresh(db);
  }
  *out = db;
  return MDB_OK;
}

void mdb_close(MDB *db) {
  if (!db) return;
  if (db->walf) fclose(db->walf);
  if (db->dbf) fclose(db->dbf);
  free(db->tx_images);
  free(db);
}

int mdb_put(MDB *db, uint32_t key, uint32_t value) {
  uint8_t header[MDB_PAGE_SIZE];
  uint8_t new_root[MDB_PAGE_SIZE];
  Split root_split;
  int rc = MDB_ERR;

  if (!db) return MDB_ERR;
  mdb_tx_begin(db);
  if (insert_recursive(db, db->root, key, value, &root_split) != MDB_OK) goto done;

  if (root_split.rightPage != MDB_INVALID_PAGE) {
    uint32_t new_id = mdb_alloc_page(db);
    if (new_id == MDB_INVALID_PAGE) goto done;
    memset(new_root, 0, sizeof(new_root));
    set_type(new_root, NODE_INTERNAL);
    set_count(new_root, 1);
    put_u32(key_slot(new_root, 0), root_split.separator);
    put_u32(child_slot(new_root, 0), db->root);
    put_u32(child_slot(new_root, 1), root_split.rightPage);
    if (mdb_log_page(db, new_id, new_root) != MDB_OK) goto done;
    db->root = new_id;
  }

  mdb_encode_header(db, header);
  if (mdb_log_page(db, MDB_HEADER_PAGE, header) != MDB_OK) goto done;
  rc = mdb_tx_commit(db);

done:
  if (rc != MDB_OK) db->tx_count = 0;
  return rc;
}

int mdb_get(MDB *db, uint32_t key, uint32_t *value) {
  uint8_t page[MDB_PAGE_SIZE];
  uint32_t page_id, i, index;
  int found;

  if (!db || !value) return MDB_ERR;
  page_id = db->root;
  for (;;) {
    if (mdb_read_page(db, page_id, page) != MDB_OK) return MDB_ERR;
    if (type_of(page) == NODE_LEAF) break;
    i = 0;
    while (i < count_of(page) && key >= get_u32(key_slot_c(page, i))) i++;
    page_id = get_u32(child_slot_c(page, i));
  }
  if (leaf_locate(page, key, &index, &found) != MDB_OK) return MDB_ERR;
  if (!found) return MDB_NOT_FOUND;
  *value = get_u32(leaf_pair_c(page, index) + 4);
  return MDB_OK;
}

size_t mdb_range(MDB *db, uint32_t lo, uint32_t hi, MDBPair *out, size_t capacity) {
  uint8_t page[MDB_PAGE_SIZE];
  uint32_t page_id, i;
  size_t total = 0;

  if (!db || (!out && capacity)) return 0;
  if (lo > hi) return 0;
  page_id = db->root;
  for (;;) {
    if (mdb_read_page(db, page_id, page) != MDB_OK) return total;
    if (type_of(page) == NODE_LEAF) break;
    i = 0;
    while (i < count_of(page) && lo >= get_u32(key_slot_c(page, i))) i++;
    page_id = get_u32(child_slot_c(page, i));
  }
  while (page_id != MDB_INVALID_PAGE && total < capacity) {
    uint32_t count;
    if (mdb_read_page(db, page_id, page) != MDB_OK) break;
    count = count_of(page);
    for (i = 0; i < count && total < capacity; i++) {
      uint32_t key = get_u32(leaf_pair_c(page, i));
      if (key < lo) continue;
      if (key > hi) return total;
      out[total].key = key;
      out[total].value = get_u32(leaf_pair_c(page, i) + 4);
      total++;
    }
    page_id = next_of(page);
  }
  return total;
}

uint32_t mdb_tree_height(MDB *db) {
  uint8_t page[MDB_PAGE_SIZE];
  uint32_t page_id, height = 1;
  if (!db) return 0;
  page_id = db->root;
  while (mdb_read_page(db, page_id, page) == MDB_OK && type_of(page) == NODE_INTERNAL) {
    height++;
    page_id = get_u32(child_slot_c(page, 0));
  }
  return height;
}

uint32_t mdb_page_count(const MDB *db) { return db ? db->page_count : 0; }
uint32_t mdb_height(const MDB *db) { return mdb_tree_height((MDB *)db); }
uint32_t mdb_last_lsn(const MDB *db) {
  return db ? (db->next_lsn ? db->next_lsn - 1u : 0u) : 0u;
}

int mdb_recover(MDB *db) { return db ? mdb_wal_recover(db) : MDB_ERR; }
