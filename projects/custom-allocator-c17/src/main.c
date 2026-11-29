/*
 * main.c — CLI de demonstração, estatísticas e testes do alocador customizado.
 *
 * O harness pode usar a libc (strtoul/printf), mas a implementação do
 * alocador (src/allocator.c) não chama malloc nem free em nenhum ponto.
 */

#include "myallocator.h"

#include <errno.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_SLOTS 4096
#define MAX_BLOCKS 512

typedef struct {
    unsigned char *data;
    size_t size;
    unsigned char pattern;
    int live;
} slot_t;

static slot_t g_slots[MAX_SLOTS];

static unsigned char pattern_for(size_t index)
{
    return (unsigned char)((index * 37u + 11u) & 0xffu);
}

static void fill_pattern(unsigned char *data, size_t size, unsigned char pattern)
{
    size_t i;
    for (i = 0u; i < size; ++i) {
        data[i] = pattern;
    }
}

static int check_pattern(const unsigned char *data, size_t size, unsigned char pattern)
{
    size_t i;
    for (i = 0u; i < size; ++i) {
        if (data[i] != pattern) {
            return 0;
        }
    }
    return 1;
}

static int parse_number(const char *text, unsigned long *out)
{
    char *end = NULL;
    unsigned long value;

    if (text == NULL || *text == '\0') {
        return 0;
    }
    errno = 0;
    value = strtoul(text, &end, 10);
    if (errno != 0 || *end != '\0') {
        return 0;
    }
    *out = value;
    return 1;
}

static unsigned int next_random(unsigned int *state)
{
    unsigned int x = *state;
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    *state = x;
    return x;
}

static void print_stats(void)
{
    my_stats_t s = my_stats();
    printf("policy=%s heap=%zu used=%zu blocks=%zu free=%zu active=%zu "
           "allocs=%zu frees=%zu splits=%zu coalesces=%zu extends=%zu "
           "invalid=%zu\n",
           s.policy == MY_FIT_BEST ? "best" : "first", s.heap_bytes,
           s.used_bytes, s.blocks, s.free_blocks, s.active_blocks,
           s.alloc_calls, s.free_calls, s.split_count, s.coalesce_count,
           s.extend_count, s.invalid_frees);
}

static int cmd_align(size_t count)
{
    unsigned char *pointers[MAX_BLOCKS];
    size_t sizes[MAX_BLOCKS];
    size_t i;
    size_t bad = 0u;

    if (count == 0u || count > MAX_BLOCKS) {
        printf("ALIGN_FAIL intervalo=%zu\n", count);
        return 1;
    }
    my_init(MY_FIT_FIRST);
    for (i = 0u; i < count; ++i) {
        sizes[i] = 1u + ((i * 13u) % 97u); /* pedidos deliberadamente não alinhados */
        pointers[i] = (unsigned char *)my_malloc(sizes[i]);
        if (pointers[i] == NULL ||
            ((uintptr_t)pointers[i] % (uintptr_t)MY_ALIGNMENT) != 0u) {
            bad++;
        } else {
            fill_pattern(pointers[i], sizes[i], pattern_for(i));
        }
    }
    for (i = 0u; i < count; ++i) {
        if (pointers[i] != NULL && !check_pattern(pointers[i], sizes[i], pattern_for(i))) {
            bad++;
        }
    }
    for (i = 0u; i < count; ++i) {
        my_free(pointers[i]);
    }
    if (bad == 0u && my_validate()) {
        printf("ALIGN_OK %zu\n", count);
        return 0;
    }
    printf("ALIGN_FAIL erros=%zu valid=%d\n", bad, my_validate());
    return 1;
}

static int cmd_patterns(size_t count)
{
    unsigned char *pointers[MAX_BLOCKS];
    size_t sizes[MAX_BLOCKS];
    size_t i;
    size_t bad = 0u;

    if (count == 0u || count > MAX_BLOCKS) {
        printf("PATTERN_FAIL intervalo=%zu\n", count);
        return 1;
    }
    my_init(MY_FIT_FIRST);
    for (i = 0u; i < count; ++i) {
        sizes[i] = 17u + ((i * 61u) % 2048u);
        pointers[i] = (unsigned char *)my_malloc(sizes[i]);
        if (pointers[i] == NULL) {
            bad++;
            continue;
        }
        fill_pattern(pointers[i], sizes[i], pattern_for(i));
    }
    for (i = 0u; i < count; ++i) {
        if (pointers[i] == NULL || !check_pattern(pointers[i], sizes[i], pattern_for(i))) {
            bad++;
        }
    }
    /* Libera metade, realoca e confirma que a memória reciclada é utilizável. */
    for (i = 0u; i < count; i += 2u) {
        my_free(pointers[i]);
        pointers[i] = NULL;
    }
    for (i = 0u; i < count; i += 2u) {
        pointers[i] = (unsigned char *)my_malloc(sizes[i]);
        if (pointers[i] == NULL) {
            bad++;
        } else {
            fill_pattern(pointers[i], sizes[i], pattern_for(i));
        }
    }
    for (i = 0u; i < count; ++i) {
        if (pointers[i] == NULL || !check_pattern(pointers[i], sizes[i], pattern_for(i))) {
            bad++;
        }
        my_free(pointers[i]);
    }
    if (bad == 0u && my_validate()) {
        printf("PATTERN_OK %zu\n", count);
        return 0;
    }
    printf("PATTERN_FAIL erros=%zu valid=%d\n", bad, my_validate());
    return 1;
}

static int cmd_coalesce(void)
{
    unsigned char *a;
    unsigned char *b;
    unsigned char *c;
    my_stats_t s;

    my_init(MY_FIT_FIRST);
    a = (unsigned char *)my_malloc(64u);
    b = (unsigned char *)my_malloc(64u);
    c = (unsigned char *)my_malloc(64u);
    if (a == NULL || b == NULL || c == NULL) {
        printf("COALESCE_FAIL alocacao\n");
        return 1;
    }
    fill_pattern(a, 64u, 0x11u);
    fill_pattern(b, 64u, 0x22u);
    fill_pattern(c, 64u, 0x33u);

    /* a e b são vizinhos: liberar ambos deve produzir uma única fusão. */
    my_free(a);
    my_free(b);
    s = my_stats();
    if (s.coalesce_count >= 1u && s.free_blocks == 2u && s.active_blocks == 1u &&
        check_pattern(c, 64u, 0x33u) && my_validate()) {
        printf("COALESCE_OK coalesces=%zu free_blocks=%zu\n",
               s.coalesce_count, s.free_blocks);
        my_free(c);
        return 0;
    }
    printf("COALESCE_FAIL coalesces=%zu free_blocks=%zu valid=%d\n",
           s.coalesce_count, s.free_blocks, my_validate());
    my_free(c);
    return 1;
}

static int cmd_fit(const char *mode)
{
    static const size_t sizes[6] = { 512u, 128u, 768u, 64u, 256u, 1024u };
    unsigned char *pointers[6];
    my_fit_t policy;
    my_stats_t s;
    size_t i;
    size_t bad = 0u;

    policy = (strcmp(mode, "best") == 0) ? MY_FIT_BEST : MY_FIT_FIRST;
    my_init(policy);
    printf("POLICY %s\n", policy == MY_FIT_BEST ? "best" : "first");
    for (i = 0u; i < 6u; ++i) {
        pointers[i] = (unsigned char *)my_malloc(sizes[i]);
        if (pointers[i] == NULL) {
            bad++;
            continue;
        }
        fill_pattern(pointers[i], sizes[i], pattern_for(i));
    }
    my_free(pointers[1]);
    pointers[1] = NULL;
    my_free(pointers[3]);
    pointers[3] = NULL;
    pointers[1] = (unsigned char *)my_malloc(96u);
    pointers[3] = (unsigned char *)my_malloc(48u);
    if (pointers[1] != NULL) {
        fill_pattern(pointers[1], 96u, 0x5Au);
    } else {
        bad++;
    }
    if (pointers[3] != NULL) {
        fill_pattern(pointers[3], 48u, 0xA5u);
    } else {
        bad++;
    }
    for (i = 0u; i < 6u; ++i) {
        if (pointers[i] == NULL) {
            continue;
        }
        if (i == 1u || i == 3u) {
            unsigned char expected = (i == 1u) ? 0x5Au : 0xA5u;
            size_t length = (i == 1u) ? 96u : 48u;
            if (!check_pattern(pointers[i], length, expected)) {
                bad++;
            }
        } else if (!check_pattern(pointers[i], sizes[i], pattern_for(i))) {
            bad++;
        }
        my_free(pointers[i]);
    }
    s = my_stats();
    if (bad == 0u && s.policy == policy && s.invalid_frees == 0u && my_validate()) {
        printf("FIT_OK blocks=%zu splits=%zu\n", s.blocks, s.split_count);
        return 0;
    }
    printf("FIT_FAIL erros=%zu valid=%d\n", bad, my_validate());
    return 1;
}

static size_t verify_live(size_t *corruptions)
{
    size_t i;
    size_t live = 0u;
    for (i = 0u; i < MAX_SLOTS; ++i) {
        if (!g_slots[i].live) {
            continue;
        }
        live++;
        if (!check_pattern(g_slots[i].data, g_slots[i].size, g_slots[i].pattern)) {
            (*corruptions)++;
        }
    }
    return live;
}

static int cmd_stress(unsigned long seed, unsigned long cycles)
{
    unsigned int state = (unsigned int)(seed ^ 0x9E3779B9u);
    size_t cycle;
    size_t i;
    size_t cursor = 0u;
    size_t live = 0u;
    size_t max_live = 0u;
    size_t corruptions = 0u;
    size_t failures = 0u;

    if (state == 0u) {
        state = 0x12345678u;
    }
    memset(g_slots, 0, sizeof(g_slots));
    my_init(MY_FIT_BEST); /* o estresse também exercita a política best-fit */

    for (cycle = 0u; cycle < (size_t)cycles; ++cycle) {
        unsigned int decision = next_random(&state);

        if ((decision & 3u) != 0u && live < MAX_SLOTS) {
            size_t slot = SIZE_MAX;
            size_t attempts;
            size_t size;
            unsigned char pattern;

            for (attempts = 0u; attempts < MAX_SLOTS; ++attempts) {
                size_t candidate = (cursor + (size_t)attempts) % MAX_SLOTS;
                if (!g_slots[candidate].live) {
                    slot = candidate;
                    cursor = (candidate + 1u) % MAX_SLOTS;
                    break;
                }
            }
            if (slot == SIZE_MAX) {
                failures++;
                continue;
            }
            size = 1u + (size_t)(next_random(&state) % 512u);
            pattern = pattern_for(cycle);
            g_slots[slot].data = (unsigned char *)my_malloc(size);
            if (g_slots[slot].data == NULL) {
                failures++;
                continue;
            }
            g_slots[slot].size = size;
            g_slots[slot].pattern = pattern;
            g_slots[slot].live = 1;
            fill_pattern(g_slots[slot].data, size, pattern);
            live++;
            if (live > max_live) {
                max_live = live;
            }
        } else if (live > 0u) {
            size_t slot = SIZE_MAX;
            size_t attempts;
            for (attempts = 0u; attempts < MAX_SLOTS; ++attempts) {
                size_t candidate = (cursor + (size_t)attempts) % MAX_SLOTS;
                if (g_slots[candidate].live) {
                    slot = candidate;
                    cursor = (candidate + 1u) % MAX_SLOTS;
                    break;
                }
            }
            if (slot == SIZE_MAX) {
                failures++;
                continue;
            }
            if (!check_pattern(g_slots[slot].data, g_slots[slot].size,
                               g_slots[slot].pattern)) {
                corruptions++;
            }
            my_free(g_slots[slot].data);
            g_slots[slot].live = 0;
            g_slots[slot].data = NULL;
            live--;
        }

        if ((cycle % 8192u) == 0u) {
            (void)verify_live(&corruptions);
        }
    }

    (void)verify_live(&corruptions);
    for (i = 0u; i < MAX_SLOTS; ++i) {
        if (g_slots[i].live) {
            my_free(g_slots[i].data);
            g_slots[i].live = 0;
        }
    }
    if (failures == 0u && corruptions == 0u && my_validate()) {
        printf("STRESS_OK cycles=%zu max_live=%zu corruptions=%zu valid=1\n",
               (size_t)cycles, max_live, corruptions);
        return 0;
    }
    printf("STRESS_FAIL cycles=%zu failures=%zu corruptions=%zu valid=%d\n",
           (size_t)cycles, failures, corruptions, my_validate());
    return 1;
}

static int cmd_doublefree(void)
{
    unsigned char *p;
    my_stats_t s;

    my_init(MY_FIT_FIRST);
    p = (unsigned char *)my_malloc(32u);
    if (p == NULL) {
        printf("DOUBLEFREE_FAIL alocacao\n");
        return 1;
    }
    fill_pattern(p, 32u, 0x77u);
    my_free(p);
    my_free(p); /* segunda chamada deve ser ignorada com segurança */
    s = my_stats();
    if (s.invalid_frees == 1u && s.active_blocks == 0u && my_validate()) {
        printf("DOUBLEFREE_OK invalid=%zu\n", s.invalid_frees);
        return 0;
    }
    printf("DOUBLEFREE_FAIL invalid=%zu valid=%d\n", s.invalid_frees, my_validate());
    return 1;
}

static int cmd_zero(void)
{
    unsigned char *p;
    unsigned char *q;
    unsigned char *r;
    my_stats_t s;
    int ok;

    my_init(MY_FIT_FIRST);
    p = (unsigned char *)my_malloc(0u);
    q = (unsigned char *)my_malloc(1u);
    ok = (p != NULL && q != NULL && p != q &&
          ((uintptr_t)p % (uintptr_t)MY_ALIGNMENT) == 0u &&
          ((uintptr_t)q % (uintptr_t)MY_ALIGNMENT) == 0u);
    my_free(p);
    my_free(q);
    r = my_realloc(NULL, 8u);
    if (r != NULL) {
        fill_pattern((unsigned char *)r, 8u, 0x33u);
    }
    r = my_realloc(r, 0u);
    ok = ok && r == NULL;
    s = my_stats();
    ok = ok && s.invalid_frees == 0u && my_validate();
    if (ok) {
        printf("ZERO_OK payload_minimo=%zu\n", (size_t)MY_ALIGNMENT);
        return 0;
    }
    printf("ZERO_FAIL invalid=%zu valid=%d\n", s.invalid_frees, my_validate());
    return 1;
}

static int cmd_realloc(void)
{
    unsigned char *p;
    unsigned char *q;
    unsigned char *r;
    int ok;

    my_init(MY_FIT_FIRST);
    p = (unsigned char *)my_malloc(32u);
    if (p == NULL) {
        printf("REALLOC_FAIL alocacao\n");
        return 1;
    }
    fill_pattern(p, 32u, 0xA5u);
    q = (unsigned char *)my_realloc(p, 4096u);
    ok = (q != NULL && check_pattern(q, 32u, 0xA5u));
    if (q == NULL) {
        printf("REALLOC_FAIL crescimento\n");
        return 1;
    }
    fill_pattern(q + 32u, 4064u, 0x5Au);
    r = (unsigned char *)my_realloc(q, 16u);
    ok = ok && r != NULL && check_pattern(r, 16u, 0xA5u);
    if (r != NULL) {
        my_free(r);
    }
    if (ok && my_validate()) {
        printf("REALLOC_OK preserved=16\n");
        return 0;
    }
    printf("REALLOC_FAIL preserved=0 valid=%d\n", my_validate());
    return 1;
}

static int cmd_exhaust(void)
{
    size_t count = 0u;
    void *block;

    my_init(MY_FIT_FIRST);
    while ((block = my_malloc(64u)) != NULL) {
        count++;
    }
    if (count > 0u && my_validate()) {
        printf("EXHAUST_OK allocations=%zu valid=1\n", count);
        return 0;
    }
    printf("EXHAUST_FAIL allocations=%zu valid=%d\n", count, my_validate());
    return 1;
}

static int cmd_stats(void)
{
    my_stats_t s;
    unsigned char *p;
    size_t i;

    my_init(MY_FIT_FIRST);
    for (i = 0u; i < 3u; ++i) {
        p = (unsigned char *)my_malloc(64u + i * 32u);
        if (p == NULL) {
            printf("STATS_FAIL alocacao\n");
            return 1;
        }
        fill_pattern(p, 64u + i * 32u, (unsigned char)(0x40u + i));
        if (i < 2u) {
            my_free(p);
        }
    }
    s = my_stats();
    printf("BACKEND %s alignment=%zu header=%zu arena=%zu\n",
           my_backend_name(), s.alignment, s.header_size, s.arena_bytes);
    print_stats();
    printf("STATS_OK valid=%d\n", my_validate());
    return 1 - my_validate();
}

static int cmd_demo(void)
{
    unsigned char *a;
    unsigned char *b;
    my_stats_t s;

    my_init(MY_FIT_FIRST);
    printf("Alocador customizado FORGE 10.0 — backend=%s\n", my_backend_name());
    a = (unsigned char *)my_malloc(37u);
    b = (unsigned char *)my_malloc(91u);
    if (a == NULL || b == NULL) {
        printf("DEMO_FAIL alocacao\n");
        return 1;
    }
    fill_pattern(a, 37u, 0x11u);
    fill_pattern(b, 91u, 0x22u);
    printf("DEMO ponteiros=%p,%p alinhados=%d,%d\n",
           (void *)a, (void *)b,
           ((uintptr_t)a % (uintptr_t)MY_ALIGNMENT) == 0u,
           ((uintptr_t)b % (uintptr_t)MY_ALIGNMENT) == 0u);
    my_free(a);
    my_free(b);
    s = my_stats();
    printf("DEMO_OK coalesces=%zu splits=%zu\n", s.coalesce_count, s.split_count);
    print_stats();
    return 0;
}

static void usage(void)
{
    printf("Uso: myallocator [demo|stats|align N|patterns N|coalesce|fit first|best|"
           "stress SEED CICLOS|doublefree|zero|realloc|exhaust]\n");
}

int main(int argc, char **argv)
{
    unsigned long first;
    unsigned long second;
    int result = 0;

    if (argc < 2) {
        return cmd_demo();
    }

    if (strcmp(argv[1], "demo") == 0) {
        result = cmd_demo();
    } else if (strcmp(argv[1], "stats") == 0) {
        result = cmd_stats();
    } else if (strcmp(argv[1], "align") == 0 && argc == 3 &&
               parse_number(argv[2], &first)) {
        result = cmd_align((size_t)first);
    } else if (strcmp(argv[1], "patterns") == 0 && argc == 3 &&
               parse_number(argv[2], &first)) {
        result = cmd_patterns((size_t)first);
    } else if (strcmp(argv[1], "coalesce") == 0) {
        result = cmd_coalesce();
    } else if (strcmp(argv[1], "fit") == 0 && argc == 3 &&
               (strcmp(argv[2], "first") == 0 || strcmp(argv[2], "best") == 0)) {
        result = cmd_fit(argv[2]);
    } else if (strcmp(argv[1], "stress") == 0 && argc == 4 &&
               parse_number(argv[2], &first) && parse_number(argv[3], &second)) {
        result = cmd_stress(first, second);
    } else if (strcmp(argv[1], "doublefree") == 0) {
        result = cmd_doublefree();
    } else if (strcmp(argv[1], "zero") == 0) {
        result = cmd_zero();
    } else if (strcmp(argv[1], "realloc") == 0) {
        result = cmd_realloc();
    } else if (strcmp(argv[1], "exhaust") == 0) {
        result = cmd_exhaust();
    } else {
        usage();
        result = 1;
    }
    return result;
}
