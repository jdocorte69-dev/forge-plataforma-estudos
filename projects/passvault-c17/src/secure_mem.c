/*
 * secure_mem.c -- higiene de memoria (comparacao sem early-exit e zeroacao).
 *
 * Estas duas primitivas NAO dependem da cripto de referencia e podem ser
 * mantidas quando o KDF/AEAD forem trocados por Argon2id + AES-GCM.
 *
 * Nota honesta: pv_ct_memcmp elimina vazamentos por tempo de execução
 * definido por dados nas comparacoes de tag, mas nao promete resistencia a
 * microarquitetura/cache/compilador. pv_secure_zero usa ponteiro volatile;
 * em producao, preferir explicit_bzero() (OpenBSD/ glibc 2.25+) ou
 * memset_s() (C11 Annex K, quando existir).
 */

#include "passvault.h"

#include <stddef.h>

int pv_ct_memcmp(const void *a, const void *b, size_t len)
{
    const volatile unsigned char *x = (const volatile unsigned char *)a;
    const volatile unsigned char *y = (const volatile unsigned char *)b;
    unsigned int diff = 0u;
    size_t i;

    if (a == NULL || b == NULL) {
        return 1;
    }
    for (i = 0u; i < len; ++i) {
        diff |= (unsigned int)(x[i] ^ y[i]);
    }
    return (int)(diff != 0u);
}

void pv_secure_zero(void *ptr, size_t len)
{
    volatile unsigned char *p = (volatile unsigned char *)ptr;

    if (p == NULL) {
        return;
    }
    while (len != 0u) {
        *p = 0u;
        ++p;
        --len;
    }
}
