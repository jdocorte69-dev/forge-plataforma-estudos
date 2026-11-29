#ifndef PASSVAULT_H
#define PASSVAULT_H

/*
 * PassVault-C17 -- MODO DE REFERENCIA (NAO e Argon2id/AES-GCM).
 *
 * Esta API descreve o scaffold local, compilavel com GCC 6.3.0 (MinGW).
 * As funcoes de KDF e AEAD abaixo usam SHA-256/HMAC-SHA256 implementados
 * neste proprio projeto. Consulte README.md e EXCEPTION.md antes de usar.
 *
 * Comentarios e mensagens em portugues; nomes de simbolos em ingles, como
 * no restante do portfolio FORGE.
 */

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

/* Constantes do formato de arquivo (todas as multibyte em big-endian). */
#define PV_MAGIC_REF        "PVLTREF1" /* "REF" sinaliza o modo de referencia */
#define PV_FORMAT_VERSION   1u
#define PV_SALT_LEN         16u
#define PV_KEY_LEN          32u
#define PV_TAG_LEN          32u
#define PV_HEADER_LEN       36u        /* 8 magic + 4 versao + 4 rounds + 16 salt + 4 tamanho */

/* Parametros do KDF de referencia (NAO equivalem a Argon2id 64 MiB/3). */
#define PV_KDF_ROUNDS_DEFAULT 60000ul
#define PV_KDF_ROUNDS_MIN     1000ul
#define PV_KDF_ROUNDS_MAX     2000000ul

/* Limites do cofre de referencia. */
#define PV_MAX_ENTRIES  256u
#define PV_MAX_SERVICE  128u
#define PV_MAX_SECRET   512u
#define PV_MAX_PAYLOAD  (1024u * 1024u)

/* Codigos de retorno. PV_ERR_AUTH e unico para senha errada OU adulteracao. */
enum pv_status {
    PV_OK          = 0,
    PV_ERR_IO      = -1,
    PV_ERR_AUTH    = -2,
    PV_ERR_FORMAT  = -3,
    PV_ERR_USAGE   = -4,
    PV_ERR_LIMIT   = -5,
    PV_ERR_INTERNAL = -6
};

/* ------------------------------------------------------------------------ */
/* API publica / funcoes que devem ser trocadas em producao.                */
/* ------------------------------------------------------------------------ */

/* CSPRNG do sistema: /dev/urandom em POSIX, RtlGenRandom no Windows.
 * Retorna 0 em caso de sucesso, negativo em caso de falha. */
int pv_os_random(unsigned char *out, size_t len);

/* Deriva duas chaves de 32 bytes (enc e auth) a partir da senha e do salt.
 * MODO DE REFERENCIA: PBKDF-HMAC-SHA256 iterado. Substituir por Argon2id. */
int pv_kdf_derive(const char *password, size_t password_len,
                  const unsigned char salt[PV_SALT_LEN], unsigned long rounds,
                  unsigned char out_enc[PV_KEY_LEN],
                  unsigned char out_auth[PV_KEY_LEN]);

/* AEAD de referencia: XOR com keystream HMAC-SHA256 + MAC HMAC-SHA256
 * (encrypt-then-MAC). Substituir por AES-256-GCM ou ChaCha20-Poly1305.
 * 'aad' e o cabecalho autenticado; 'tag' tem PV_TAG_LEN bytes. */
int pv_aead_encrypt(const unsigned char enc_key[PV_KEY_LEN],
                    const unsigned char auth_key[PV_KEY_LEN],
                    const unsigned char *aad, size_t aad_len,
                    const unsigned char *plain, size_t plain_len,
                    unsigned char *cipher, unsigned char tag[PV_TAG_LEN]);
int pv_aead_decrypt(const unsigned char enc_key[PV_KEY_LEN],
                    const unsigned char auth_key[PV_KEY_LEN],
                    const unsigned char *aad, size_t aad_len,
                    const unsigned char *cipher, size_t cipher_len,
                    const unsigned char tag[PV_TAG_LEN],
                    unsigned char *plain);

/* ------------------------------------------------------------------------ */
/* Primitivas de comparacao/zeroacao (usaveis em producao, sem cripto).      */
/* ------------------------------------------------------------------------ */

/* Comparacao em tempo constante: 0 se iguais, nao-zero se diferentes.
 * Nao ha retorno antecipado e o loop percorre todos os 'len' bytes. */
int pv_ct_memcmp(const void *a, const void *b, size_t len);

/* Zeroacao que nao deve ser eliminada pelo compilador (volatile). Em um
 * deploy real, trocar por explicit_bzero/memset_s quando disponiveis. */
void pv_secure_zero(void *ptr, size_t len);

/* ------------------------------------------------------------------------ */
/* API interna (implementacao de referencia; nao faz parte do contrato
 * publico de um cofre production-ready).                                    */
/* ------------------------------------------------------------------------ */

void pv_hmac_sha256(const unsigned char *key, size_t key_len,
                    const unsigned char *msg, size_t msg_len,
                    unsigned char out[32]);

#ifdef __cplusplus
}
#endif

#endif /* PASSVAULT_H */
