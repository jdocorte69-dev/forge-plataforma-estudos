/*
 * crypto_kdf.c -- PONTO DE INTEGRACAO 1 (KDF) e CSPRNG.
 *
 * MODO DE REFERENCIA: PBKDF-HMAC-SHA256 com 60000 iteracoes padrao.
 * NAO e Argon2id, NAO tem 64 MiB de memoria e NAO e resistente a GPU/ASIC.
 *
 * SUBSTITUICAO EM PRODUCAO:
 *   - incluir <argon2.h> e usar argon2id_hash_raw(3, 64*1024, 1, senha, ...,
 *     salt, 16, chave, 64), em seguida dividir 64 bytes em enc/auth;
 *   - ou usar crypto_pwhash() do libsodium com crypto_pwhash_OPSLIMIT_* e
 *     crypto_pwhash_MEMLIMIT_INTERACTIVE/64 MiB.
 * O restante do cofre nao muda: basta preservar a interface pv_kdf_derive().
 */

#include "passvault.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#ifdef _WIN32
#include <windows.h>
#endif

/* ------------------------------------------------------------------------ */
/* SHA-256 autocontido (FIPS 180-4), usado apenas pelo HMAC de referencia.  */
/* ------------------------------------------------------------------------ */

typedef struct {
    uint32_t h[8];
    uint64_t total;
    unsigned char block[64];
    size_t used;
} pv_sha256_ctx;

static const uint32_t PV_SHA_K[64] = {
    0x428a2f98u, 0x71374491u, 0xb5c0fbcfu, 0xe9b5dba5u,
    0x3956c25bu, 0x59f111f1u, 0x923f82a4u, 0xab1c5ed5u,
    0xd807aa98u, 0x12835b01u, 0x243185beu, 0x550c7dc3u,
    0x72be5d74u, 0x80deb1feu, 0x9bdc06a7u, 0xc19bf174u,
    0xe49b69c1u, 0xefbe4786u, 0x0fc19dc6u, 0x240ca1ccu,
    0x2de92c6fu, 0x4a7484aau, 0x5cb0a9dcu, 0x76f988dau,
    0x983e5152u, 0xa831c66du, 0xb00327c8u, 0xbf597fc7u,
    0xc6e00bf3u, 0xd5a79147u, 0x06ca6351u, 0x14292967u,
    0x27b70a85u, 0x2e1b2138u, 0x4d2c6dfcu, 0x53380d13u,
    0x650a7354u, 0x766a0abbu, 0x81c2c92eu, 0x92722c85u,
    0xa2bfe8a1u, 0xa81a664bu, 0xc24b8b70u, 0xc76c51a3u,
    0xd192e819u, 0xd6990624u, 0xf40e3585u, 0x106aa070u,
    0x19a4c116u, 0x1e376c08u, 0x2748774cu, 0x34b0bcb5u,
    0x391c0cb3u, 0x4ed8aa4au, 0x5b9cca4fu, 0x682e6ff3u,
    0x748f82eeu, 0x78a5636fu, 0x84c87814u, 0x8cc70208u,
    0x90befffau, 0xa4506cebu, 0xbef9a3f7u, 0xc67178f2u
};

static uint32_t pv_rotr32(uint32_t x, unsigned int n)
{
    return (x >> n) | (x << (32u - n));
}

static void pv_sha256_compress(pv_sha256_ctx *ctx, const unsigned char *block)
{
    uint32_t w[64];
    uint32_t a, b, c, d, e, f, g, h;
    uint32_t s0, s1, ch, maj, t1, t2;
    unsigned int i;

    for (i = 0u; i < 16u; ++i) {
        w[i] = ((uint32_t)block[i * 4u] << 24) |
               ((uint32_t)block[i * 4u + 1u] << 16) |
               ((uint32_t)block[i * 4u + 2u] << 8) |
               (uint32_t)block[i * 4u + 3u];
    }
    for (i = 16u; i < 64u; ++i) {
        s0 = pv_rotr32(w[i - 15u], 7u) ^ pv_rotr32(w[i - 15u], 18u) ^
             (w[i - 15u] >> 3u);
        s1 = pv_rotr32(w[i - 2u], 17u) ^ pv_rotr32(w[i - 2u], 19u) ^
             (w[i - 2u] >> 10u);
        w[i] = w[i - 16u] + s0 + w[i - 7u] + s1;
    }

    a = ctx->h[0]; b = ctx->h[1]; c = ctx->h[2]; d = ctx->h[3];
    e = ctx->h[4]; f = ctx->h[5]; g = ctx->h[6]; h = ctx->h[7];

    for (i = 0u; i < 64u; ++i) {
        s1 = pv_rotr32(e, 6u) ^ pv_rotr32(e, 11u) ^ pv_rotr32(e, 25u);
        ch = (e & f) ^ ((~e) & g);
        t1 = h + s1 + ch + PV_SHA_K[i] + w[i];
        s0 = pv_rotr32(a, 2u) ^ pv_rotr32(a, 13u) ^ pv_rotr32(a, 22u);
        maj = (a & b) ^ (a & c) ^ (b & c);
        t2 = s0 + maj;
        h = g; g = f; f = e; e = d + t1;
        d = c; c = b; b = a; a = t1 + t2;
    }

    ctx->h[0] += a; ctx->h[1] += b; ctx->h[2] += c; ctx->h[3] += d;
    ctx->h[4] += e; ctx->h[5] += f; ctx->h[6] += g; ctx->h[7] += h;
    pv_secure_zero(w, sizeof(w));
}

static void pv_sha256_init(pv_sha256_ctx *ctx)
{
    ctx->h[0] = 0x6a09e667u; ctx->h[1] = 0xbb67ae85u;
    ctx->h[2] = 0x3c6ef372u; ctx->h[3] = 0xa54ff53au;
    ctx->h[4] = 0x510e527fu; ctx->h[5] = 0x9b05688cu;
    ctx->h[6] = 0x1f83d9abu; ctx->h[7] = 0x5be0cd19u;
    ctx->total = 0u;
    ctx->used = 0u;
}

static void pv_sha256_update(pv_sha256_ctx *ctx,
                             const unsigned char *data, size_t len)
{
    size_t take;

    ctx->total += (uint64_t)len;
    if (ctx->used != 0u) {
        take = 64u - ctx->used;
        if (take > len) {
            take = len;
        }
        memcpy(ctx->block + ctx->used, data, take);
        ctx->used += take;
        data += take;
        len -= take;
        if (ctx->used == 64u) {
            pv_sha256_compress(ctx, ctx->block);
            ctx->used = 0u;
        }
    }
    while (len >= 64u) {
        pv_sha256_compress(ctx, data);
        data += 64u;
        len -= 64u;
    }
    if (len != 0u) {
        memcpy(ctx->block, data, len);
        ctx->used = len;
    }
}

static void pv_sha256_final(pv_sha256_ctx *ctx, unsigned char out[32])
{
    uint64_t bits = ctx->total * 8u;
    unsigned char tail[72];
    size_t pad_len;
    unsigned int i;

    memset(tail, 0, sizeof(tail));
    tail[0] = 0x80u;
    pad_len = (ctx->used < 56u) ? (56u - ctx->used) : (120u - ctx->used);
    for (i = 0u; i < 8u; ++i) {
        tail[pad_len + i] = (unsigned char)(bits >> (56u - 8u * i));
    }
    pv_sha256_update(ctx, tail, pad_len + 8u);

    for (i = 0u; i < 8u; ++i) {
        out[i * 4u]      = (unsigned char)(ctx->h[i] >> 24);
        out[i * 4u + 1u] = (unsigned char)(ctx->h[i] >> 16);
        out[i * 4u + 2u] = (unsigned char)(ctx->h[i] >> 8);
        out[i * 4u + 3u] = (unsigned char)ctx->h[i];
    }
    pv_secure_zero(ctx, sizeof(*ctx));
    pv_secure_zero(tail, sizeof(tail));
}

/* HMAC-SHA256 de referencia (RFC 2104). 'out' pode aliases 'key' apenas se
 * a chave ja tiver sido copiada para o bloco local, como em pv_kdf_derive. */
void pv_hmac_sha256(const unsigned char *key, size_t key_len,
                    const unsigned char *msg, size_t msg_len,
                    unsigned char out[32])
{
    unsigned char k[64];
    unsigned char ipad[64];
    unsigned char opad[64];
    unsigned char inner[32];
    unsigned char hashed_key[32];
    pv_sha256_ctx ctx;
    size_t i;

    memset(k, 0, sizeof(k));
    if (key_len > 64u) {
        pv_sha256_init(&ctx);
        pv_sha256_update(&ctx, key, key_len);
        pv_sha256_final(&ctx, hashed_key);
        key = hashed_key;
        key_len = 32u;
    }
    memcpy(k, key, key_len);
    for (i = 0u; i < 64u; ++i) {
        ipad[i] = (unsigned char)(k[i] ^ 0x36u);
        opad[i] = (unsigned char)(k[i] ^ 0x5cu);
    }

    pv_sha256_init(&ctx);
    pv_sha256_update(&ctx, ipad, 64u);
    pv_sha256_update(&ctx, msg, msg_len);
    pv_sha256_final(&ctx, inner);

    pv_sha256_init(&ctx);
    pv_sha256_update(&ctx, opad, 64u);
    pv_sha256_update(&ctx, inner, 32u);
    pv_sha256_final(&ctx, out);

    pv_secure_zero(k, sizeof(k));
    pv_secure_zero(ipad, sizeof(ipad));
    pv_secure_zero(opad, sizeof(opad));
    pv_secure_zero(inner, sizeof(inner));
    pv_secure_zero(hashed_key, sizeof(hashed_key));
}

/* ------------------------------------------------------------------------ */
/* CSPRNG do sistema -- sem depender de bibliotecas adicionais.              */
/* ------------------------------------------------------------------------ */

int pv_os_random(unsigned char *out, size_t len)
{
    if (out == NULL || len == 0u) {
        return PV_ERR_USAGE;
    }
#ifdef _WIN32
    {
        /* RtlGenRandom (SystemFunction036) e a API usada internamente por
         * CryptGenRandom; carregada dinamicamente para nao exigir libs extras. */
        typedef BOOLEAN (WINAPI *pv_rtl_fn)(PVOID, ULONG);
        HMODULE advapi = LoadLibraryA("advapi32.dll");
        pv_rtl_fn fn;
        int ok;

        if (advapi == NULL) {
            return PV_ERR_INTERNAL;
        }
        fn = (pv_rtl_fn)GetProcAddress(advapi, "SystemFunction036");
        if (fn == NULL || len > (size_t)0xffffffffUL) {
            FreeLibrary(advapi);
            return PV_ERR_INTERNAL;
        }
        ok = fn(out, (ULONG)len) ? 0 : PV_ERR_INTERNAL;
        FreeLibrary(advapi);
        return ok;
    }
#else
    {
        FILE *fp = fopen("/dev/urandom", "rb");
        size_t got;
        if (fp == NULL) {
            return PV_ERR_INTERNAL;
        }
        got = fread(out, 1u, len, fp);
        if (fclose(fp) != 0 || got != len) {
            return PV_ERR_INTERNAL;
        }
        return 0;
    }
#endif
}

/* ------------------------------------------------------------------------ */
/* KDF de referencia (substituir por Argon2id em producao).                  */
/* ------------------------------------------------------------------------ */

int pv_kdf_derive(const char *password, size_t password_len,
                  const unsigned char salt[PV_SALT_LEN], unsigned long rounds,
                  unsigned char out_enc[PV_KEY_LEN],
                  unsigned char out_auth[PV_KEY_LEN])
{
    static const unsigned char LABEL_KDF[] = "PV-KDF-v1";
    static const unsigned char LABEL_ENC[] = "PV-ENC-v1";
    static const unsigned char LABEL_AUTH[] = "PV-AUTH-v1";
    const size_t kdf_len = sizeof(LABEL_KDF) - 1u;
    const size_t enc_len = sizeof(LABEL_ENC) - 1u;
    const size_t auth_len = sizeof(LABEL_AUTH) - 1u;
    unsigned char state[32];
    unsigned char *msg = NULL;
    unsigned char *derived = NULL;
    size_t msg_len;
    unsigned long i;

    if (password == NULL || salt == NULL || out_enc == NULL || out_auth == NULL) {
        return PV_ERR_USAGE;
    }
    if (rounds < PV_KDF_ROUNDS_MIN || rounds > PV_KDF_ROUNDS_MAX) {
        return PV_ERR_LIMIT;
    }
    if (password_len > (1024u * 1024u)) {
        return PV_ERR_LIMIT;
    }
    if (password_len > (size_t)-1 - kdf_len - 4u) {
        return PV_ERR_LIMIT;
    }

    msg_len = password_len + kdf_len + 4u;
    msg = (unsigned char *)malloc(msg_len);
    derived = (unsigned char *)malloc(enc_len + PV_SALT_LEN + auth_len + PV_SALT_LEN);
    if (msg == NULL || derived == NULL) {
        pv_secure_zero(state, sizeof(state));
        free(msg);
        free(derived);
        return PV_ERR_INTERNAL;
    }

    memcpy(msg, password, password_len);
    memcpy(msg + password_len, LABEL_KDF, kdf_len);
    /* Zerar o contador antes do primeiro HMAC: malloc nao garante zeros. */
    memset(msg + password_len + kdf_len, 0, 4u);
    pv_hmac_sha256((const unsigned char *)password, password_len,
                   msg, msg_len, state);

    /* Cada rodada realimenta o estado como chave do HMAC. O contador impede
     * que rodadas distintas tenham entradas identicas. */
    for (i = 0u; i < rounds; ++i) {
        msg[msg_len - 4u]      = (unsigned char)(i >> 24);
        msg[msg_len - 3u]      = (unsigned char)(i >> 16);
        msg[msg_len - 2u]      = (unsigned char)(i >> 8);
        msg[msg_len - 1u]      = (unsigned char)i;
        pv_hmac_sha256(state, 32u, msg, msg_len, state);
    }

    memcpy(derived, LABEL_ENC, enc_len);
    memcpy(derived + enc_len, salt, PV_SALT_LEN);
    pv_hmac_sha256(state, 32u, derived, enc_len + PV_SALT_LEN, out_enc);

    memcpy(derived, LABEL_AUTH, auth_len);
    memcpy(derived + auth_len, salt, PV_SALT_LEN);
    pv_hmac_sha256(state, 32u, derived, auth_len + PV_SALT_LEN, out_auth);

    pv_secure_zero(state, sizeof(state));
    pv_secure_zero(msg, msg_len);
    pv_secure_zero(derived, enc_len + PV_SALT_LEN + auth_len + PV_SALT_LEN);
    free(msg);
    free(derived);
    return PV_OK;
}
