/*
 * allocator.c — alocador de memória dinâmica sem malloc/free da biblioteca C.
 *
 * Projeto integrador FORGE 10.0, Vol. 6 §2, projeto 2.
 * Subconjunto C11 compatível com C17; compila com -std=c11 -pedantic no GCC 6.3.
 *
 * O cabeçalho de cada bloco fica imediatamente antes do payload. Como o
 * cabeçalho é arredondado para 16 bytes e todos os tamanhos de bloco também,
 * o payload de todo bloco satisfaz alinhamento estrito de 16 bytes.
 */

#ifndef _DEFAULT_SOURCE
#define _DEFAULT_SOURCE 1
#endif

#include "myallocator.h"

#include <stdint.h>
#include <string.h>

#ifdef __linux__
#include <unistd.h>
#include <sys/mman.h>
#endif

#define MAGIC_ALIVE 0xC17A110Cu
#define MAGIC_FREE  0xF2EE0001u
#define MIN_PAYLOAD MY_ALIGNMENT

/* Cada extensão reserva pelo menos este bloco para permitir divisão. */
#define MIN_CHUNK_BYTES (64u * 1024u)

typedef struct block {
    size_t size;             /* tamanho total, cabeçalho incluído */
    size_t requested;        /* bytes pedidos pelo chamador */
    unsigned int is_free;
    unsigned int magic;      /* sentinelas para free duplo/ponteiro estranho */
    struct block *next;      /* lista física (ordem de endereço) */
    struct block *prev;
    struct block *free_next; /* lista encadeada de blocos livres */
} block_t;

#define HEADER_SIZE (((sizeof(block_t) + MY_ALIGNMENT - 1u) / MY_ALIGNMENT) * MY_ALIGNMENT)

_Static_assert(HEADER_SIZE % MY_ALIGNMENT == 0u, "cabecalho desalinhado");
_Static_assert(MIN_PAYLOAD % MY_ALIGNMENT == 0u, "payload minimo desalinhado");

static block_t *g_head;
static block_t *g_tail;
static block_t *g_free_head;
static my_stats_t g_stats;
static int g_ready;

#ifndef __linux__
/* Windows: não há sbrk/mmap; a arena é estática, alinhada e reservada em BSS. */
_Alignas(MY_ALIGNMENT) static unsigned char g_arena[MY_ARENA_BYTES];
static size_t g_arena_used;
#endif

/* ---------- utilitários ---------- */

static size_t align_up(size_t value)
{
    if (value > SIZE_MAX - (size_t)(MY_ALIGNMENT - 1u)) {
        return 0u;
    }
    return (value + (size_t)(MY_ALIGNMENT - 1u)) & ~(size_t)(MY_ALIGNMENT - 1u);
}

static int are_contiguous(const block_t *a, const block_t *b)
{
    return ((const unsigned char *)a + a->size) == (const unsigned char *)b;
}

/* ---------- backend de memória ---------- */

/*
 * Linux: primeira tentativa é sbrk(), que devolve memória contígua ao
 * último bloco obtido por sbrk; se falhar (limite de break ou pedido grande),
 * usa-se mmap(MAP_ANONYMOUS). Blocos de regiões distintas nunca são fundidos:
 * a fusão exige continuidade exata de endereço.
 *
 * Windows (e qualquer outro sistema): arena estática de MY_ARENA_BYTES.
 * Quando se esgota, my_malloc devolve NULL em vez de recorrer à libc.
 */
static void *backend_extend(size_t bytes)
{
    void *mem = NULL;

    if (bytes == 0u || (bytes % MY_ALIGNMENT) != 0u) {
        return NULL;
    }

#ifdef __linux__
    if (bytes <= (size_t)INTPTR_MAX) {
        mem = sbrk((intptr_t)bytes);
        if (mem == (void *)-1) {
            mem = NULL;
        }
    }
    if (mem == NULL) {
        void *mapped = mmap(NULL, bytes, PROT_READ | PROT_WRITE,
                            MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
        if (mapped != MAP_FAILED) {
            mem = mapped;
        }
    }
#else
    if (bytes <= MY_ARENA_BYTES - g_arena_used) {
        mem = (void *)(g_arena + g_arena_used);
        g_arena_used += bytes;
    }
#endif

    return mem;
}

/* ---------- listas física e de livres ---------- */

static void physical_append(block_t *block)
{
    block->prev = g_tail;
    block->next = NULL;
    if (g_tail != NULL) {
        g_tail->next = block;
    } else {
        g_head = block;
    }
    g_tail = block;
}

static void physical_remove(block_t *block)
{
    if (block->prev != NULL) {
        block->prev->next = block->next;
    } else {
        g_head = block->next;
    }
    if (block->next != NULL) {
        block->next->prev = block->prev;
    } else {
        g_tail = block->prev;
    }
    block->prev = NULL;
    block->next = NULL;
}

static void free_push(block_t *block)
{
    block->free_next = g_free_head;
    g_free_head = block;
}

static void free_remove(block_t *block)
{
    block_t **cursor = &g_free_head;
    while (*cursor != NULL) {
        if (*cursor == block) {
            *cursor = block->free_next;
            block->free_next = NULL;
            return;
        }
        cursor = &(*cursor)->free_next;
    }
}

/*
 * Coalescência: primeiro absorve o vizinho seguinte e depois o anterior.
 * Só funde blocos fisicamente contíguos, para não cruzar regiões sbrk/mmap.
 * Devolve o bloco livre sobrevivente.
 */
static block_t *coalesce(block_t *block)
{
    block_t *next;
    block_t *prev;

    next = block->next;
    if (next != NULL && next->is_free != 0u && are_contiguous(block, next)) {
        free_remove(next);
        physical_remove(next);
        block->size += next->size;
        g_stats.free_blocks--;
        g_stats.blocks--;
        g_stats.coalesce_count++;
    }

    prev = block->prev;
    if (prev != NULL && prev->is_free != 0u && are_contiguous(prev, block)) {
        free_remove(block);
        physical_remove(block);
        prev->size += block->size;
        g_stats.free_blocks--;
        g_stats.blocks--;
        g_stats.coalesce_count++;
        block = prev;
    }

    return block;
}

/* Insere um bloco na lista de livres e já tenta fundi-lo com os vizinhos. */
static block_t *mark_free(block_t *block)
{
    block->is_free = 1u;
    block->magic = MAGIC_FREE;
    block->requested = 0u;
    free_push(block);
    g_stats.free_blocks++;
    return coalesce(block);
}

/* Obtém mais memória do backend e a devolve como um bloco livre. */
static block_t *grow_block(size_t need)
{
    size_t chunk = need;
    void *mem;
    block_t *block;

    if (chunk < (size_t)MIN_CHUNK_BYTES) {
        chunk = (size_t)MIN_CHUNK_BYTES;
    }
    mem = backend_extend(chunk);
    if (mem == NULL && chunk != need) {
        /* Últimos bytes da arena: usa o tamanho mínimo necessário. */
        chunk = need;
        mem = backend_extend(chunk);
    }
    if (mem == NULL) {
        return NULL;
    }
    block = (block_t *)mem;
    block->size = chunk;
    block->requested = 0u;
    block->is_free = 1u;
    block->magic = MAGIC_FREE;
    block->free_next = NULL;
    physical_append(block);
    g_stats.blocks++;
    g_stats.heap_bytes += chunk;
    g_stats.extend_count++;
    return mark_free(block);
}

/* first-fit devolve o primeiro suficiente; best-fit varre toda a lista. */
static block_t *find_fit(size_t need)
{
    block_t *best = NULL;
    block_t *cursor;

    for (cursor = g_free_head; cursor != NULL; cursor = cursor->free_next) {
        if (cursor->size < need) {
            continue;
        }
        if (g_stats.policy == MY_FIT_FIRST) {
            return cursor;
        }
        if (best == NULL || cursor->size < best->size) {
            best = cursor;
        }
    }
    return best;
}

/*
 * Divide o bloco escolhido se sobrar espaço para um bloco mínimo útil.
 * O restante entra na lista de livres e pode se fundir com o próximo.
 */
static void split_block(block_t *block, size_t need)
{
    size_t remainder = block->size - need;
    block_t *rest;

    if (remainder < HEADER_SIZE + MIN_PAYLOAD) {
        return;
    }
    rest = (block_t *)((unsigned char *)block + need);
    rest->size = remainder;
    rest->requested = 0u;
    rest->is_free = 1u;
    rest->magic = MAGIC_FREE;
    rest->free_next = NULL;
    rest->prev = block;
    rest->next = block->next;
    if (block->next != NULL) {
        block->next->prev = rest;
    } else {
        g_tail = rest;
    }
    block->next = rest;
    block->size = need;
    g_stats.blocks++;
    g_stats.split_count++;
    (void)mark_free(rest);
}

/* Valida o ponteiro do chamador antes de confiar no cabeçalho. */
static block_t *header_from_ptr(void *ptr)
{
    block_t *block;
    unsigned char *raw;

    if (ptr == NULL || ((uintptr_t)ptr % (uintptr_t)MY_ALIGNMENT) != 0u) {
        return NULL;
    }
    raw = (unsigned char *)ptr;
    block = (block_t *)(raw - HEADER_SIZE);
    if (block->magic != MAGIC_ALIVE || block->is_free != 0u) {
        return NULL;
    }
    if (block->size < HEADER_SIZE + MIN_PAYLOAD) {
        return NULL;
    }
    if ((block->size % MY_ALIGNMENT) != 0u || block->size > g_stats.heap_bytes) {
        return NULL;
    }
    if (block->requested > block->size - HEADER_SIZE) {
        return NULL;
    }
    return block;
}

static void ensure_ready(void)
{
    if (!g_ready) {
        my_init(MY_FIT_FIRST);
    }
}

/* ---------- API pública ---------- */

void my_init(my_fit_t policy)
{
    memset(&g_stats, 0, sizeof(g_stats));
    g_stats.policy = (policy == MY_FIT_BEST) ? MY_FIT_BEST : MY_FIT_FIRST;
    g_stats.alignment = MY_ALIGNMENT;
    g_stats.header_size = HEADER_SIZE;
    g_stats.arena_bytes = MY_ARENA_BYTES;
    g_head = NULL;
    g_tail = NULL;
    g_free_head = NULL;
#ifndef __linux__
    g_arena_used = 0u;
#endif
    g_ready = 1;
}

void my_set_policy(my_fit_t policy)
{
    ensure_ready();
    g_stats.policy = (policy == MY_FIT_BEST) ? MY_FIT_BEST : MY_FIT_FIRST;
}

void *my_malloc(size_t size)
{
    size_t payload;
    size_t need;
    block_t *block;

    ensure_ready();
    payload = align_up(size == 0u ? MIN_PAYLOAD : size);
    if (payload == 0u) {
        return NULL;
    }
    need = HEADER_SIZE + payload;
    if (need < payload) {
        return NULL;
    }

    block = find_fit(need);
    if (block != NULL) {
        free_remove(block);
        g_stats.free_blocks--;
    } else {
        block = grow_block(need);
        if (block == NULL) {
            return NULL; /* arena esgotada: nunca chama malloc da libc */
        }
        /* O bloco recém-obtido entrou na lista de livres; retirá-lo aqui. */
        free_remove(block);
        g_stats.free_blocks--;
    }

    /* Marca como ocupado antes de dividir: assim o restante nunca se funde
     * com o bloco pai (que ainda parece livre nesse instante). */
    block->is_free = 0u;
    block->magic = MAGIC_ALIVE;
    split_block(block, need);
    block->requested = size;
    g_stats.alloc_calls++;
    g_stats.active_blocks++;
    g_stats.used_bytes += size;
    return (void *)((unsigned char *)block + HEADER_SIZE);
}

void my_free(void *ptr)
{
    block_t *block;

    ensure_ready();
    if (ptr == NULL) {
        return;
    }
    block = header_from_ptr(ptr);
    if (block == NULL) {
        g_stats.invalid_frees++;
        return;
    }

    g_stats.used_bytes -= block->requested;
    g_stats.active_blocks--;
    g_stats.free_calls++;
    (void)mark_free(block);
}

void *my_realloc(void *ptr, size_t size)
{
    block_t *block;
    block_t *next;
    size_t payload;
    size_t need;
    size_t old_requested;
    size_t keep;
    void *fresh;
    unsigned char *old_data;

    ensure_ready();
    if (ptr == NULL) {
        return my_malloc(size);
    }
    if (size == 0u) {
        my_free(ptr);
        return NULL;
    }

    block = header_from_ptr(ptr);
    if (block == NULL) {
        g_stats.invalid_frees++;
        return NULL;
    }

    payload = align_up(size);
    if (payload == 0u) {
        return NULL;
    }
    need = HEADER_SIZE + payload;
    if (need < payload) {
        return NULL;
    }
    old_requested = block->requested;
    old_data = (unsigned char *)ptr;

    if (block->size >= need) {
        split_block(block, need);
        block->requested = size;
        g_stats.used_bytes += size - old_requested;
        return ptr;
    }

    next = block->next;
    if (next != NULL && next->is_free != 0u && are_contiguous(block, next) &&
        block->size + next->size >= need) {
        free_remove(next);
        physical_remove(next);
        block->size += next->size;
        g_stats.free_blocks--;
        g_stats.blocks--;
        split_block(block, need);
        block->requested = size;
        g_stats.used_bytes += size - old_requested;
        return ptr;
    }

    fresh = my_malloc(size);
    if (fresh == NULL) {
        return NULL;
    }
    keep = old_requested < size ? old_requested : size;
    memcpy(fresh, old_data, keep);
    my_free(ptr);
    return fresh;
}

my_stats_t my_stats(void)
{
    ensure_ready();
    return g_stats;
}

int my_validate(void)
{
    block_t *cursor;
    size_t physical = 0u;
    size_t listed = 0u;
    size_t free_physical = 0u;

    if (!g_ready) {
        return 1;
    }
    for (cursor = g_head; cursor != NULL; cursor = cursor->next) {
        if (cursor->size < HEADER_SIZE + MIN_PAYLOAD) {
            return 0;
        }
        if ((cursor->size % MY_ALIGNMENT) != 0u) {
            return 0;
        }
        if (((uintptr_t)cursor % (uintptr_t)MY_ALIGNMENT) != 0u) {
            return 0;
        }
        if (cursor->is_free != 0u) {
            if (cursor->magic != MAGIC_FREE) {
                return 0;
            }
            free_physical++;
        } else if (cursor->magic != MAGIC_ALIVE) {
            return 0;
        }
        if ((cursor->prev != NULL && cursor->prev->next != cursor) ||
            (cursor->next != NULL && cursor->next->prev != cursor)) {
            return 0;
        }
        if (cursor->next == NULL && cursor != g_tail) {
            return 0;
        }
        physical++;
    }
    for (cursor = g_free_head; cursor != NULL; cursor = cursor->free_next) {
        if (cursor->is_free == 0u || cursor->magic != MAGIC_FREE) {
            return 0;
        }
        listed++;
    }
    return physical == g_stats.blocks &&
           listed == g_stats.free_blocks &&
           free_physical == g_stats.free_blocks;
}

const char *my_backend_name(void)
{
#ifdef __linux__
    return "sbrk+mmap";
#else
    return "arena-estatica";
#endif
}
