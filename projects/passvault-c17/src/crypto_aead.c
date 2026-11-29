/*
 * crypto_aead.c -- PONTO DE INTEGRACAO 2 (AEAD).
 *
 * MODO DE REFERENCIA: keystream HMAC-SHA256 (XOR) + MAC HMAC-SHA256 sobre
 * cabecalho || ciphertext (encrypt-then-MAC). Isso e um AEAD didatico e
 * autenticado, mas NAO e AES-256-GCM nem ChaCha20-Poly1305 e NAO deve ser
 * usado com segredos reais. Veja EXCEPTION.md.
 *
 * SUBSTITUICAO EM PRODUCAO (manter as assinaturas pv_aead_encrypt/decrypt):
 *   - libsodium: crypto_secretbox_easy / crypto_secretbox_open_easy com nonce
 *     de 24 bytes aleatorio e chave de 32 bytes (XSalsa20-Poly1305), ou
 *     crypto_aead_aes256gcm_encrypt/decrypt quando disponivel;
 *   - OpenSSL EVP: EVP_aes_256_gcm() com IV de 12 bytes, EVP_EncryptUpdate,
 *     EVP_CIPHER_CTX_ctrl(... EVP_CTRL_GCM_GET_TAG ...) e verificacao do tag
 *     com EVP_CIPHER_CTX_ctrl(... EVP_CTRL_GCM_SET_TAG ...) antes de liberar
 *     qualquer plaintext.
 * O nonce pode ser derivado do salt do cabecalho somente se o salt for
 * unico por criptograma; em producao, gerar um nonce aleatorio separado.
 */

#include "passvault.h"

#include <stdlib.h>
#include <string.h>

static void pv_stream_xor(const unsigned char key[PV_KEY_LEN],
                          const unsigned char *in, unsigned char *out,
                          size_t len)
{
    static const unsigned char DOMAIN[] = "PV-STREAM-v1"; /* 12 bytes */
    unsigned char message[16];
    unsigned char block[PV_KEY_LEN];
    uint32_t counter = 0u;
    size_t offset = 0u;

    memcpy(message, DOMAIN, sizeof(DOMAIN) - 1u);
    while (offset < len) {
        size_t n = len - offset;
        size_t i;

        message[12u] = (unsigned char)(counter >> 24);
        message[13u] = (unsigned char)(counter >> 16);
        message[14u] = (unsigned char)(counter >> 8);
        message[15u] = (unsigned char)counter;
        ++counter;

        pv_hmac_sha256(key, PV_KEY_LEN, message, sizeof(message), block);
        if (n > PV_KEY_LEN) {
            n = PV_KEY_LEN;
        }
        for (i = 0u; i < n; ++i) {
            out[offset + i] = (unsigned char)(in[offset + i] ^ block[i]);
        }
        offset += n;
    }
    pv_secure_zero(block, sizeof(block));
    pv_secure_zero(message, sizeof(message));
}

static int pv_make_tag(const unsigned char auth_key[PV_KEY_LEN],
                       const unsigned char *aad, size_t aad_len,
                       const unsigned char *cipher, size_t cipher_len,
                       unsigned char tag[PV_TAG_LEN])
{
    unsigned char *input;

    if (aad_len > (size_t)-1 - cipher_len) {
        return PV_ERR_LIMIT;
    }
    if (aad_len + cipher_len == 0u) {
        return PV_ERR_USAGE;
    }
    input = (unsigned char *)malloc(aad_len + cipher_len);
    if (input == NULL) {
        return PV_ERR_INTERNAL;
    }
    memcpy(input, aad, aad_len);
    memcpy(input + aad_len, cipher, cipher_len);
    pv_hmac_sha256(auth_key, PV_KEY_LEN, input, aad_len + cipher_len, tag);

    /* O buffer temporario contem dados do cofre: zero antes de liberar. */
    pv_secure_zero(input, aad_len + cipher_len);
    free(input);
    return PV_OK;
}

int pv_aead_encrypt(const unsigned char enc_key[PV_KEY_LEN],
                    const unsigned char auth_key[PV_KEY_LEN],
                    const unsigned char *aad, size_t aad_len,
                    const unsigned char *plain, size_t plain_len,
                    unsigned char *cipher, unsigned char tag[PV_TAG_LEN])
{
    if (enc_key == NULL || auth_key == NULL || aad == NULL || tag == NULL ||
        cipher == NULL || aad_len == 0u) {
        return PV_ERR_USAGE;
    }
    if (plain == NULL && plain_len != 0u) {
        return PV_ERR_USAGE;
    }
    pv_stream_xor(enc_key, plain, cipher, plain_len);
    return pv_make_tag(auth_key, aad, aad_len, cipher, plain_len, tag);
}

int pv_aead_decrypt(const unsigned char enc_key[PV_KEY_LEN],
                    const unsigned char auth_key[PV_KEY_LEN],
                    const unsigned char *aad, size_t aad_len,
                    const unsigned char *cipher, size_t cipher_len,
                    const unsigned char tag[PV_TAG_LEN],
                    unsigned char *plain)
{
    unsigned char expected[PV_TAG_LEN];
    int status;
    int diff;

    if (enc_key == NULL || auth_key == NULL || aad == NULL ||
        tag == NULL || plain == NULL) {
        return PV_ERR_USAGE;
    }
    if (aad_len == 0u || cipher_len > (size_t)-1 - aad_len) {
        return PV_ERR_USAGE;
    }

    status = pv_make_tag(auth_key, aad, aad_len, cipher, cipher_len, expected);
    if (status != PV_OK) {
        pv_secure_zero(expected, sizeof(expected));
        return status;
    }

    /* Nenhum byte de plaintext e escrito antes da verificacao do MAC. */
    diff = pv_ct_memcmp(expected, tag, PV_TAG_LEN);
    pv_secure_zero(expected, sizeof(expected));
    if (diff != 0) {
        return PV_ERR_AUTH;
    }

    pv_stream_xor(enc_key, cipher, plain, cipher_len);
    return PV_OK;
}
