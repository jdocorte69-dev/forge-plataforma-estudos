#ifndef MDB_INTERNAL_H
#define MDB_INTERNAL_H

#include "minidb.h"
#include <stdio.h>

/* MinGW.org (GCC 6.3.0) omite estas declarações sob -std=c11; as assinaturas
   abaixo correspondem à CRT do Windows. */
#if defined(_WIN32) && defined(__MINGW32__) && !defined(__MINGW64_VERSION_MAJOR)
extern int _fileno(FILE *file);
extern int _commit(int fd);
extern int _fseeki64(FILE *file, long long offset, int origin);
extern int _putenv(const char *assignment);
#endif

#define MDB_HEADER_PAGE 0u
#define MDB_ROOT_DEFAULT 1u
#define MDB_INVALID_PAGE 0xffffffffu
#define MDB_MAGIC 0x4d444231u   /* MDB1 */
#define MDB_WAL_MAGIC 0x57414c31u /* WAL1 */
#define MDB_WAL_HEADER 24u
#define MDB_WAL_RECORD (MDB_WAL_HEADER + MDB_PAGE_SIZE)
#define MDB_MAX_TX_PAGES 32u
#define MDB_PATH_MAX 512

struct MDB {
  FILE *dbf;
  FILE *walf;
  char db_path[MDB_PATH_MAX];
  char wal_path[MDB_PATH_MAX];
  uint32_t root;
  uint32_t page_count;
  uint32_t next_lsn;

  uint32_t tx_lsn;
  uint32_t tx_pages[MDB_MAX_TX_PAGES];
  uint8_t (*tx_images)[MDB_PAGE_SIZE];
  size_t tx_count;
};

/* pager.c */
int mdb_seek_page(FILE *file, uint32_t page_id);
int mdb_read_page(MDB *db, uint32_t page_id, uint8_t *out);
int mdb_write_page_raw(MDB *db, uint32_t page_id, const uint8_t *in);
void mdb_encode_header(const MDB *db, uint8_t *out);
int mdb_decode_header(MDB *db, const uint8_t *in);
void mdb_sync_file(FILE *file);
uint32_t mdb_alloc_page(MDB *db);

/* wal.c */
void mdb_tx_begin(MDB *db);
int mdb_log_page(MDB *db, uint32_t page_id, const uint8_t *image);
int mdb_tx_commit(MDB *db);
int mdb_wal_recover(MDB *db);

/* btree.c */
uint32_t mdb_tree_height(MDB *db);

#endif
