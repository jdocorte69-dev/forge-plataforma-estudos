/* ============================================================
   Mini-DB C17 — API pública
   B+ Tree + WAL + paginação de 4096 bytes, sem dependências.
   ============================================================ */
#ifndef MINIDB_H
#define MINIDB_H

#include <stddef.h>
#include <stdint.h>

#define MDB_PAGE_SIZE 4096u
#define MDB_MAX_KEYS 100u

#define MDB_OK 0
#define MDB_ERR (-1)
#define MDB_NOT_FOUND (-2)

typedef struct MDB MDB;

typedef struct {
  uint32_t key;
  uint32_t value;
} MDBPair;

/* Abre (ou cria) o banco em <path> e executa recuperação pelo WAL.
   O arquivo de log é <path> com extensão substituída por .wal. */
int mdb_open(MDB **out, const char *path);
void mdb_close(MDB *db);

int mdb_put(MDB *db, uint32_t key, uint32_t value);
int mdb_get(MDB *db, uint32_t key, uint32_t *value);
size_t mdb_range(MDB *db, uint32_t lo, uint32_t hi, MDBPair *out, size_t capacity);

/* Métricas verificáveis pela suíte de aceite. */
uint32_t mdb_page_count(const MDB *db);
uint32_t mdb_height(const MDB *db);
uint32_t mdb_last_lsn(const MDB *db);

/* Recuperação explícita (a abertura já chama; útil após simular crash). */
int mdb_recover(MDB *db);

#endif
