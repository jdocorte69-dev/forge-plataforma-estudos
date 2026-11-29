/* ============================================================
   main.c — CLI do Mini-DB C17.
   Uso:
     minidb init   <db>
     minidb put    <db> <chave> <valor>
     minidb get    <db> <chave>
     minidb range  <db> <lo> <hi>
     minidb stats  <db>
     minidb bulkload <db> <n>
     minidb verify <db> <n>
     minidb recover <db>
     minidb crashput <db> <chave> <valor>   (falha após COMMIT no WAL)
   ============================================================ */
#include "internal.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static uint32_t arg_u32(const char *text, int *ok) {
  char *end = NULL;
  unsigned long value;
  if (!text || !*text) { *ok = 0; return 0; }
  value = strtoul(text, &end, 10);
  if (end == text || *end != '\0' || value > 0xffffffffUL) { *ok = 0; return 0; }
  *ok = 1;
  return (uint32_t)value;
}

static int usage(void) {
  fprintf(stderr,
    "Uso: minidb <init|put|get|range|stats|recover|crashput> <db> [args...]\n");
  return 1;
}

int main(int argc, char **argv) {
  MDB *db = NULL;
  const char *cmd;
  const char *path;
  int ok = 1, rc = 1;

  if (argc < 3) return usage();
  cmd = argv[1];
  path = argv[2];

  if (strcmp(cmd, "crashput") == 0) {
#ifdef _WIN32
    _putenv("MDB_CRASH_AFTER_COMMIT=1");
#else
    setenv("MDB_CRASH_AFTER_COMMIT", "1", 1);
#endif
    cmd = "put";
  }

  if (mdb_open(&db, path) != MDB_OK) {
    fprintf(stderr, "falha ao abrir %s\n", path);
    return 1;
  }

  if (strcmp(cmd, "init") == 0 || strcmp(cmd, "recover") == 0) {
    rc = strcmp(cmd, "recover") == 0 ? mdb_recover(db) : MDB_OK;
  } else if (strcmp(cmd, "put") == 0) {
    uint32_t key, value;
    key = arg_u32(argc > 3 ? argv[3] : NULL, &ok);
    value = ok ? arg_u32(argc > 4 ? argv[4] : NULL, &ok) : 0;
    rc = ok ? mdb_put(db, key, value) : MDB_ERR;
  } else if (strcmp(cmd, "get") == 0) {
    uint32_t key, value = 0;
    key = arg_u32(argc > 3 ? argv[3] : NULL, &ok);
    if (!ok) { rc = MDB_ERR; }
    else {
      rc = mdb_get(db, key, &value);
      if (rc == MDB_OK) printf("%u\n", value);
      else if (rc == MDB_NOT_FOUND) printf("NOT_FOUND\n");
    }
  } else if (strcmp(cmd, "range") == 0) {
    uint32_t lo, hi;
    MDBPair pairs[256];
    size_t count, i;
    lo = arg_u32(argc > 3 ? argv[3] : NULL, &ok);
    hi = ok ? arg_u32(argc > 4 ? argv[4] : NULL, &ok) : 0;
    if (!ok) { rc = MDB_ERR; }
    else {
      count = mdb_range(db, lo, hi, pairs, 256);
      for (i = 0; i < count; i++) printf("%u %u\n", pairs[i].key, pairs[i].value);
      printf("COUNT %u\n", (unsigned)count);
      rc = MDB_OK;
    }
  } else if (strcmp(cmd, "stats") == 0) {
    printf("pages=%u height=%u lsn=%u\n", mdb_page_count(db), mdb_height(db), mdb_last_lsn(db));
    rc = MDB_OK;
  } else if (strcmp(cmd, "bulkload") == 0 || strcmp(cmd, "verify") == 0) {
    uint32_t total, i;
    rc = MDB_OK;
    total = arg_u32(argc > 3 ? argv[3] : NULL, &ok);
    if (!ok || total == 0 || total > 200000UL) { rc = MDB_ERR; }
    else if (strcmp(cmd, "bulkload") == 0) {
      for (i = 0; i < total; i++) {
        if (mdb_put(db, i, i * 3u + 1u) != MDB_OK) {
          fprintf(stderr, "falha ao inserir chave %u\n", i);
          rc = MDB_ERR;
          break;
        }
      }
      if (rc == MDB_OK) printf("BULK_OK %u\n", total);
    } else {
      for (i = 0; i < total; i++) {
        uint32_t value = 0;
        if (mdb_get(db, i, &value) != MDB_OK || value != i * 3u + 1u) {
          fprintf(stderr, "verify falhou em %u (obtido %u)\n", i, value);
          rc = MDB_ERR;
          break;
        }
      }
      if (rc == MDB_OK) printf("VERIFY_OK %u\n", total);
    }
  } else {
    rc = usage();
  }

  mdb_close(db);
  return rc == MDB_OK ? 0 : (rc == MDB_NOT_FOUND ? 2 : 1);
}
