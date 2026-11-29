#ifndef MYALLOCATOR_H
#define MYALLOCATOR_H

#include <stddef.h>

/* Alinhamento obrigatório do payload: 16 bytes em todas as plataformas. */
#define MY_ALIGNMENT 16u

/*
 * Arena estática usada no Windows (onde não existem sbrk/mmap).
 * Em Linux o valor é apenas informativo: o backend usa chamadas de sistema.
 */
#define MY_ARENA_BYTES (8u * 1024u * 1024u)

/* Estratégia de escolha do bloco livre. */
typedef enum {
    MY_FIT_FIRST = 0,
    MY_FIT_BEST = 1
} my_fit_t;

/* Contadores e estado do alocador (sem qualquer alocação dinâmica). */
typedef struct {
    my_fit_t policy;
    size_t alignment;
    size_t header_size;
    size_t arena_bytes;
    size_t heap_bytes;      /* bytes obtidos do backend */
    size_t used_bytes;      /* soma dos bytes efetivamente pedidos */
    size_t blocks;          /* blocos físicos vivos */
    size_t free_blocks;     /* blocos na lista de livres */
    size_t active_blocks;   /* blocos entregues ao chamador */
    size_t alloc_calls;
    size_t free_calls;
    size_t split_count;
    size_t coalesce_count;
    size_t extend_count;
    size_t invalid_frees;
} my_stats_t;

/* Reinicia o alocador e escolhe first-fit ou best-fit. */
void my_init(my_fit_t policy);

/* Troca a estratégia sem descartar os blocos já alocados. */
void my_set_policy(my_fit_t policy);

/* Alocação de `size` bytes; my_malloc(0) devolve um bloco mínimo válido. */
void *my_malloc(size_t size);

/* Liberação idempotente: NULL e ponteiros inválidos são ignorados. */
void my_free(void *ptr);

/* Redimensiona preservando o prefixo; my_realloc(p, 0) libera e devolve NULL. */
void *my_realloc(void *ptr, size_t size);

/* Cópia das estatísticas atuais. */
my_stats_t my_stats(void);

/* Verificação de invariantes das listas física e de livres. */
int my_validate(void);

/* Nome do backend em uso ("sbrk+mmap" ou "arena-estatica"). */
const char *my_backend_name(void);

#endif /* MYALLOCATOR_H */
