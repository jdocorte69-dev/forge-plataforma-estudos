/*
 * main.c -- CLI e formato de arquivo do PassVault-C (MODO DE REFERENCIA).
 *
 * Comandos:
 *   init   <cofre> <senha>                  cria cofre vazio
 *   add    <cofre> <senha> <servico> <segredo>
 *   list   <cofre> <senha>                  lista nomes de servico
 *   get    <cofre> <senha> <servico>        imprime o segredo
 *   verify <cofre> <senha>                  autentica e valida o cofre
 *   selftest                                propriedades CT/zero (sem cofre)
 *
 * A senha pode ser "-" para ser lida de stdin (uma linha), opcao recomendada
 * em relacao a passa-la na linha de comando. Isso NAO resolve ameacas comme
 * keylogger ou swap: veja README.md/EXCEPTION.md antes de usar.
 *
 * Formato do arquivo (inteiros big-endian, todos os bytes abaixo do MAC):
 *   [0..7]   magic "PVLTREF1"
 *   [8..11]  versao (1)
 *   [12..15] rounds do KDF
 *   [16..31] salt de 16 bytes (CSPRNG do SO)
 *   [32..35] tamanho do payload cifrado
 *   [36..]   payload (XOR keystream HMAC-SHA256)
 *   [-32..]  tag HMAC-SHA256(cabecalho || payload)
 *
 * O payload claro e uma sequencia de registros:
 *   u16 tamanho_servico | servico | u16 tamanho_segredo | segredo
 */

#include "passvault.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define PV_MASTER_MAX 4096u

typedef struct {
    char service[PV_MAX_SERVICE + 1u];
    char secret[PV_MAX_SECRET + 1u];
} pv_entry;

typedef struct {
    unsigned long rounds;
    unsigned char salt[PV_SALT_LEN];
    pv_entry entries[PV_MAX_ENTRIES];
    size_t count;
} pv_vault;

static void pv_put_u16(unsigned char *p, unsigned int value)
{
    p[0] = (unsigned char)(value >> 8);
    p[1] = (unsigned char)value;
}

static unsigned int pv_get_u16(const unsigned char *p)
{
    return ((unsigned int)p[0] << 8) | (unsigned int)p[1];
}

static void pv_put_u32(unsigned char *p, unsigned long value)
{
    p[0] = (unsigned char)(value >> 24);
    p[1] = (unsigned char)(value >> 16);
    p[2] = (unsigned char)(value >> 8);
    p[3] = (unsigned char)value;
}

static unsigned long pv_get_u32(const unsigned char *p)
{
    return ((unsigned long)p[0] << 24) | ((unsigned long)p[1] << 16) |
           ((unsigned long)p[2] << 8) | (unsigned long)p[3];
}

static void pv_report_error(int status)
{
    switch (status) {
    case PV_ERR_AUTH:
        fprintf(stderr, "ERRO: autenticacao falhou (senha incorreta ou cofre adulterado)\n");
        break;
    case PV_ERR_FORMAT:
        fprintf(stderr, "ERRO: formato de cofre invalido\n");
        break;
    case PV_ERR_IO:
        fprintf(stderr, "ERRO: falha de arquivo (inexistente, permissao ou disco)\n");
        break;
    case PV_ERR_LIMIT:
        fprintf(stderr, "ERRO: limite de tamanho/parametro excedido\n");
        break;
    case PV_ERR_USAGE:
        fprintf(stderr, "ERRO: argumentos invalidos\n");
        break;
    default:
        fprintf(stderr, "ERRO: operacao falhou (%d)\n", status);
        break;
    }
}

static void pv_usage(void)
{
    fprintf(stderr,
            "Uso: passvault init|cofre...\n"
            "  init   <cofre> <senha>\n"
            "  add    <cofre> <senha> <servico> <segredo>\n"
            "  list   <cofre> <senha>\n"
            "  get    <cofre> <senha> <servico>\n"
            "  verify <cofre> <senha>\n"
            "  selftest\n"
            "Use '-' como senha para ler uma linha de stdin.\n");
}

static int pv_read_master(const char *arg, char *buf, size_t cap, size_t *len)
{
    size_t n;

    if (arg == NULL || buf == NULL || len == NULL || cap == 0u) {
        return PV_ERR_USAGE;
    }
    if (strcmp(arg, "-") != 0) {
        n = strlen(arg);
        if (n == 0u || n >= cap) {
            return PV_ERR_LIMIT;
        }
        memcpy(buf, arg, n);
        buf[n] = '\0';
        *len = n;
        return PV_OK;
    }
    if (fgets(buf, (int)cap, stdin) == NULL) {
        return PV_ERR_IO;
    }
    n = strlen(buf);
    while (n != 0u && (buf[n - 1u] == '\n' || buf[n - 1u] == '\r')) {
        buf[--n] = '\0';
    }
    if (n == 0u) {
        return PV_ERR_LIMIT;
    }
    *len = n;
    return PV_OK;
}

/* ------------------------------------------------------------------------ */
/* Serializacao do payload.                                                  */
/* ------------------------------------------------------------------------ */

static int pv_parse_payload(unsigned char *plain, size_t len, pv_vault *vault)
{
    size_t offset = 0u;
    size_t index = 0u;

    while (offset < len) {
        unsigned int name_len;
        unsigned int secret_len;
        size_t j;

        if (len - offset < 2u) {
            return PV_ERR_FORMAT;
        }
        name_len = pv_get_u16(plain + offset);
        offset += 2u;
        if (name_len == 0u || name_len > PV_MAX_SERVICE ||
            len - offset < (size_t)name_len) {
            return PV_ERR_FORMAT;
        }
        memcpy(vault->entries[index].service, plain + offset, name_len);
        vault->entries[index].service[name_len] = '\0';
        offset += name_len;

        if (len - offset < 2u) {
            return PV_ERR_FORMAT;
        }
        secret_len = pv_get_u16(plain + offset);
        offset += 2u;
        if (secret_len > PV_MAX_SECRET || len - offset < (size_t)secret_len) {
            return PV_ERR_FORMAT;
        }
        memcpy(vault->entries[index].secret, plain + offset, secret_len);
        vault->entries[index].secret[secret_len] = '\0';
        offset += secret_len;

        for (j = 0u; j < index; ++j) {
            if (strcmp(vault->entries[j].service,
                       vault->entries[index].service) == 0) {
                return PV_ERR_FORMAT;
            }
        }
        ++index;
        if (index >= PV_MAX_ENTRIES && offset < len) {
            return PV_ERR_LIMIT;
        }
    }
    vault->count = index;
    return PV_OK;
}

static int pv_serialize_payload(const pv_vault *vault, unsigned char *plain,
                                size_t *out_len)
{
    size_t offset = 0u;
    size_t i;

    for (i = 0u; i < vault->count; ++i) {
        size_t name_len = strlen(vault->entries[i].service);
        size_t secret_len = strlen(vault->entries[i].secret);
        if (name_len == 0u || name_len > PV_MAX_SERVICE ||
            secret_len > PV_MAX_SECRET) {
            return PV_ERR_LIMIT;
        }
        if (offset > PV_MAX_PAYLOAD - 4u - name_len - secret_len) {
            return PV_ERR_LIMIT;
        }
        pv_put_u16(plain + offset, (unsigned int)name_len);
        offset += 2u;
        memcpy(plain + offset, vault->entries[i].service, name_len);
        offset += name_len;
        pv_put_u16(plain + offset, (unsigned int)secret_len);
        offset += 2u;
        memcpy(plain + offset, vault->entries[i].secret, secret_len);
        offset += secret_len;
    }
    *out_len = offset;
    return PV_OK;
}

/* ------------------------------------------------------------------------ */
/* Leitura/escrita do cofre -- plaintext e chaves sempre zeroados ao final.  */
/* ------------------------------------------------------------------------ */

static int pv_vault_load(const char *path, const char *master,
                         size_t master_len, pv_vault *vault)
{
    FILE *fp = NULL;
    unsigned char *raw = NULL;
    unsigned char *plain = NULL;
    unsigned char enc_key[PV_KEY_LEN];
    unsigned char auth_key[PV_KEY_LEN];
    long file_len;
    unsigned long payload_len;
    unsigned long expected;
    int status = PV_ERR_IO;

    memset(enc_key, 0, sizeof(enc_key));
    memset(auth_key, 0, sizeof(auth_key));
    memset(vault, 0, sizeof(*vault));

    fp = fopen(path, "rb");
    if (fp == NULL) {
        return PV_ERR_IO;
    }
    if (fseek(fp, 0L, SEEK_END) != 0) {
        goto done;
    }
    file_len = ftell(fp);
    if (file_len < (long)(PV_HEADER_LEN + PV_TAG_LEN) ||
        file_len > (long)(PV_HEADER_LEN + PV_MAX_PAYLOAD + PV_TAG_LEN)) {
        status = PV_ERR_FORMAT;
        goto done;
    }
    rewind(fp);
    raw = (unsigned char *)malloc((size_t)file_len);
    if (raw == NULL ||
        fread(raw, 1u, (size_t)file_len, fp) != (size_t)file_len) {
        status = PV_ERR_IO;
        goto done;
    }
    if (memcmp(raw, PV_MAGIC_REF, 8u) != 0 ||
        pv_get_u32(raw + 8u) != PV_FORMAT_VERSION) {
        status = PV_ERR_FORMAT;
        goto done;
    }

    vault->rounds = pv_get_u32(raw + 12u);
    payload_len = pv_get_u32(raw + 32u);
    expected = PV_HEADER_LEN + payload_len + PV_TAG_LEN;
    if (vault->rounds < PV_KDF_ROUNDS_MIN ||
        vault->rounds > PV_KDF_ROUNDS_MAX ||
        payload_len > PV_MAX_PAYLOAD ||
        expected != (unsigned long)file_len) {
        status = PV_ERR_FORMAT;
        goto done;
    }
    memcpy(vault->salt, raw + 16u, PV_SALT_LEN);

    status = pv_kdf_derive(master, master_len, vault->salt, vault->rounds,
                           enc_key, auth_key);
    if (status != PV_OK) {
        goto done;
    }

    plain = (unsigned char *)malloc(payload_len != 0u ? (size_t)payload_len : 1u);
    if (plain == NULL) {
        status = PV_ERR_INTERNAL;
        goto done;
    }
    status = pv_aead_decrypt(enc_key, auth_key, raw, PV_HEADER_LEN,
                             raw + PV_HEADER_LEN, (size_t)payload_len,
                             raw + PV_HEADER_LEN + payload_len, plain);
    if (status != PV_OK) {
        goto done;
    }
    status = pv_parse_payload(plain, (size_t)payload_len, vault);

done:
    pv_secure_zero(enc_key, sizeof(enc_key));
    pv_secure_zero(auth_key, sizeof(auth_key));
    if (plain != NULL) {
        pv_secure_zero(plain, (size_t)payload_len);
        free(plain);
    }
    if (raw != NULL) {
        pv_secure_zero(raw, (size_t)(file_len > 0L ? file_len : 0L));
        free(raw);
    }
    if (fp != NULL) {
        fclose(fp);
    }
    if (status != PV_OK) {
        pv_secure_zero(vault, sizeof(*vault));
    }
    return status;
}

static int pv_vault_save(const char *path, const pv_vault *vault,
                         const char *master, size_t master_len)
{
    unsigned char *plain = NULL;
    unsigned char *raw = NULL;
    unsigned char enc_key[PV_KEY_LEN];
    unsigned char auth_key[PV_KEY_LEN];
    char *tmp_path = NULL;
    size_t payload_len = 0u;
    size_t raw_len;
    size_t path_len;
    FILE *fp;
    int status;

    memset(enc_key, 0, sizeof(enc_key));
    memset(auth_key, 0, sizeof(auth_key));

    plain = (unsigned char *)malloc(PV_MAX_PAYLOAD);
    if (plain == NULL) {
        return PV_ERR_INTERNAL;
    }
    status = pv_serialize_payload(vault, plain, &payload_len);
    if (status != PV_OK) {
        goto done;
    }
    status = pv_kdf_derive(master, master_len, vault->salt, vault->rounds,
                           enc_key, auth_key);
    if (status != PV_OK) {
        goto done;
    }

    raw_len = PV_HEADER_LEN + payload_len + PV_TAG_LEN;
    raw = (unsigned char *)malloc(raw_len);
    path_len = strlen(path);
    tmp_path = (char *)malloc(path_len + 5u);
    if (raw == NULL || tmp_path == NULL) {
        status = PV_ERR_INTERNAL;
        goto done;
    }
    memcpy(raw, PV_MAGIC_REF, 8u);
    pv_put_u32(raw + 8u, PV_FORMAT_VERSION);
    pv_put_u32(raw + 12u, vault->rounds);
    memcpy(raw + 16u, vault->salt, PV_SALT_LEN);
    pv_put_u32(raw + 32u, (unsigned long)payload_len);

    status = pv_aead_encrypt(enc_key, auth_key, raw, PV_HEADER_LEN,
                             plain, payload_len,
                             raw + PV_HEADER_LEN,
                             raw + PV_HEADER_LEN + payload_len);
    if (status != PV_OK) {
        goto done;
    }

    memcpy(tmp_path, path, path_len);
    memcpy(tmp_path + path_len, ".tmp", 5u);
    fp = fopen(tmp_path, "wb");
    if (fp == NULL) {
        status = PV_ERR_IO;
        goto done;
    }
    if (fwrite(raw, 1u, raw_len, fp) != raw_len) {
        fclose(fp);
        remove(tmp_path);
        status = PV_ERR_IO;
        goto done;
    }
    if (fclose(fp) != 0) {
        remove(tmp_path);
        status = PV_ERR_IO;
        goto done;
    }
    (void)remove(path); /* Windows: rename nao substitui um arquivo existente. */
    if (rename(tmp_path, path) != 0) {
        remove(tmp_path);
        status = PV_ERR_IO;
        goto done;
    }
    status = PV_OK;

done:
    pv_secure_zero(enc_key, sizeof(enc_key));
    pv_secure_zero(auth_key, sizeof(auth_key));
    if (plain != NULL) {
        pv_secure_zero(plain, PV_MAX_PAYLOAD);
        free(plain);
    }
    if (raw != NULL) {
        pv_secure_zero(raw, PV_HEADER_LEN + payload_len + PV_TAG_LEN);
        free(raw);
    }
    free(tmp_path);
    return status;
}

/* ------------------------------------------------------------------------ */
/* Comandos.                                                                 */
/* ------------------------------------------------------------------------ */

static int pv_cmd_selftest(void)
{
    unsigned char a[32];
    unsigned char b[32];
    unsigned char buffer[64];
    int equal;
    int first_diff;
    int last_diff;
    int zeroed = 1;
    size_t i;

    memset(a, 0x11u, sizeof(a));
    memcpy(b, a, sizeof(a));
    equal = pv_ct_memcmp(a, b, sizeof(a));
    b[0] ^= 1u;
    first_diff = pv_ct_memcmp(a, b, sizeof(a));
    b[0] ^= 1u;
    b[sizeof(b) - 1u] ^= 1u;
    last_diff = pv_ct_memcmp(a, b, sizeof(a));

    memset(buffer, 0xa5u, sizeof(buffer));
    pv_secure_zero(buffer, sizeof(buffer));
    for (i = 0u; i < sizeof(buffer); ++i) {
        if (buffer[i] != 0u) {
            zeroed = 0;
        }
    }

    if (equal != 0 || first_diff == 0 || last_diff == 0 || zeroed != 1) {
        fprintf(stderr, "SELFTEST_FALHOU CT=%d,%d,%d ZERO=%d\n",
                equal, first_diff, last_diff, zeroed);
        return 1;
    }
    printf("CT_OK 3\n");
    printf("ZERO_OK %lu\n", (unsigned long)sizeof(buffer));
    return 0;
}

static int pv_cmd_init(const char *path, const char *master, size_t master_len)
{
    pv_vault vault;
    FILE *fp;
    int status;

    fp = fopen(path, "rb");
    if (fp != NULL) {
        fclose(fp);
        fprintf(stderr, "ERRO: o cofre ja existe\n");
        return 1;
    }
    memset(&vault, 0, sizeof(vault));
    vault.rounds = PV_KDF_ROUNDS_DEFAULT;
    status = pv_os_random(vault.salt, PV_SALT_LEN);
    if (status != PV_OK) {
        pv_report_error(status);
        return 1;
    }
    status = pv_vault_save(path, &vault, master, master_len);
    if (status != PV_OK) {
        pv_report_error(status);
        pv_secure_zero(&vault, sizeof(vault));
        return 1;
    }
    printf("INIT_OK ROUNDS %lu\n", vault.rounds);
    pv_secure_zero(&vault, sizeof(vault));
    return 0;
}

static int pv_cmd_add(const char *path, const char *master, size_t master_len,
                      const char *service, const char *secret)
{
    pv_vault vault;
    size_t i;
    size_t service_len = strlen(service);
    size_t secret_len = strlen(secret);
    int status;

    if (service_len == 0u || service_len > PV_MAX_SERVICE ||
        secret_len > PV_MAX_SECRET) {
        pv_report_error(PV_ERR_LIMIT);
        return 1;
    }
    status = pv_vault_load(path, master, master_len, &vault);
    if (status != PV_OK) {
        pv_report_error(status);
        return 1;
    }
    for (i = 0u; i < vault.count; ++i) {
        if (strcmp(vault.entries[i].service, service) == 0) {
            pv_secure_zero(vault.entries[i].secret,
                           sizeof(vault.entries[i].secret));
            memcpy(vault.entries[i].secret, secret, secret_len + 1u);
            break;
        }
    }
    if (i == vault.count) {
        if (vault.count >= PV_MAX_ENTRIES) {
            pv_report_error(PV_ERR_LIMIT);
            pv_secure_zero(&vault, sizeof(vault));
            return 1;
        }
        memcpy(vault.entries[i].service, service, service_len + 1u);
        memcpy(vault.entries[i].secret, secret, secret_len + 1u);
        ++vault.count;
    }
    status = pv_vault_save(path, &vault, master, master_len);
    if (status != PV_OK) {
        pv_report_error(status);
        pv_secure_zero(&vault, sizeof(vault));
        return 1;
    }
    printf("ADD_OK %s\n", service);
    pv_secure_zero(&vault, sizeof(vault));
    return 0;
}

static int pv_cmd_list(const char *path, const char *master, size_t master_len)
{
    pv_vault vault;
    size_t i;
    int status;

    status = pv_vault_load(path, master, master_len, &vault);
    if (status != PV_OK) {
        pv_report_error(status);
        return 1;
    }
    for (i = 0u; i < vault.count; ++i) {
        printf("ENTRY %s\n", vault.entries[i].service);
    }
    printf("COUNT %lu\n", (unsigned long)vault.count);
    pv_secure_zero(&vault, sizeof(vault));
    return 0;
}

static int pv_cmd_verify(const char *path, const char *master, size_t master_len)
{
    pv_vault vault;
    int status;

    /* Carregar ja exige MAC valido; so depois informamos a contagem. */
    status = pv_vault_load(path, master, master_len, &vault);
    if (status != PV_OK) {
        pv_report_error(status);
        return 1;
    }
    printf("VERIFY_OK %lu\n", (unsigned long)vault.count);
    pv_secure_zero(&vault, sizeof(vault));
    return 0;
}

static int pv_cmd_get(const char *path, const char *master, size_t master_len,
                      const char *service)
{
    pv_vault vault;
    size_t i;
    int status;

    status = pv_vault_load(path, master, master_len, &vault);
    if (status != PV_OK) {
        pv_report_error(status);
        return 1;
    }
    for (i = 0u; i < vault.count; ++i) {
        if (strcmp(vault.entries[i].service, service) == 0) {
            printf("%s\n", vault.entries[i].secret);
            pv_secure_zero(&vault, sizeof(vault));
            return 0;
        }
    }
    fprintf(stderr, "ERRO: servico nao encontrado\n");
    pv_secure_zero(&vault, sizeof(vault));
    return 1;
}

int main(int argc, char **argv)
{
    char master[PV_MASTER_MAX];
    size_t master_len = 0u;
    const char *command;
    const char *path;
    int status;

    if (argc < 2) {
        pv_usage();
        return 2;
    }
    command = argv[1];
    if (strcmp(command, "selftest") == 0) {
        if (argc != 2) {
            pv_usage();
            return 2;
        }
        return pv_cmd_selftest();
    }
    if (strcmp(command, "init") == 0 || strcmp(command, "list") == 0 ||
        strcmp(command, "verify") == 0) {
        if (argc != 4) {
            pv_usage();
            return 2;
        }
    } else if (strcmp(command, "add") == 0) {
        if (argc != 6) {
            pv_usage();
            return 2;
        }
    } else if (strcmp(command, "get") == 0) {
        if (argc != 5) {
            pv_usage();
            return 2;
        }
    } else {
        pv_usage();
        return 2;
    }

    path = argv[2];
    status = pv_read_master(argv[3], master, sizeof(master), &master_len);
    if (status != PV_OK) {
        pv_report_error(status);
        pv_secure_zero(master, sizeof(master));
        return 1;
    }

    if (strcmp(command, "init") == 0) {
        status = pv_cmd_init(path, master, master_len);
    } else if (strcmp(command, "add") == 0) {
        status = pv_cmd_add(path, master, master_len, argv[4], argv[5]);
    } else if (strcmp(command, "list") == 0) {
        status = pv_cmd_list(path, master, master_len);
    } else if (strcmp(command, "verify") == 0) {
        status = pv_cmd_verify(path, master, master_len);
    } else {
        status = pv_cmd_get(path, master, master_len, argv[4]);
    }

    pv_secure_zero(master, sizeof(master));
    return status;
}
