/*
 * Programa de teste da API portatil (parser + resposta).
 *
 * Uso:
 *   parser_harness parse <tamanho_do_chunk>   (requisicao vem de stdin)
 *   parser_harness build <status> <tipo|-> <0|1> <corpo>
 *   parser_harness json <path> <detail>
 *   parser_harness repeat <iteracoes>
 *
 * A saida de parse e um relatorio em texto; a de build/json e a resposta
 * HTTP bruta (bytes). O modo repeat verifica que ciclos sucessivos de
 * feed/parse/consume nao deixam bytes residuos no buffer fixo.
 */

#include "http_server.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#ifdef _WIN32
#include <windows.h>

/* Evita a traducao CRLF do stdio do Windows: usa os handles nativos. */
static size_t read_stdin(unsigned char *buffer, size_t capacity)
{
    DWORD bytes = 0;

    if (capacity > 0x7fffffffu) {
        capacity = 0x7fffffffu;
    }
    if (!ReadFile(GetStdHandle(STD_INPUT_HANDLE), buffer, (DWORD)capacity,
                  &bytes, NULL)) {
        return 0u;
    }
    return (size_t)bytes;
}

static void write_stdout(const unsigned char *buffer, size_t len)
{
    DWORD written = 0;

    if (len != 0u) {
        (void)WriteFile(GetStdHandle(STD_OUTPUT_HANDLE), buffer, (DWORD)len,
                        &written, NULL);
    }
}
#else
static size_t read_stdin(unsigned char *buffer, size_t capacity)
{
    return fread(buffer, 1, capacity, stdin);
}

static void write_stdout(const unsigned char *buffer, size_t len)
{
    if (len != 0u) {
        (void)fwrite(buffer, 1, len, stdout);
    }
}
#endif

static void print_hex(const unsigned char *bytes, size_t len)
{
    size_t i;

    for (i = 0; i < len; ++i) {
        printf("%02x", (unsigned)bytes[i]);
    }
    putchar('\n');
}

static int command_parse(size_t chunk)
{
    unsigned char input[HTTP_MAX_REQUEST_BYTES + 64];
    size_t total = 0;
    size_t offset = 0;
    http_parser_t parser;
    http_request_t request;
    http_parse_status_t status = HTTP_PARSE_INCOMPLETE;

    for (;;) {
        size_t got = read_stdin(input + total, sizeof(input) - total);
        total += got;
        if (got == 0u || total == sizeof(input)) {
            break;
        }
    }
    if (chunk == 0u) {
        chunk = 1u;
    }
    http_parser_init(&parser);
    while (offset < total) {
        size_t n = total - offset;
        if (n > chunk) {
            n = chunk;
        }
        if (http_parser_feed(&parser, input + offset, n) != 0) {
            printf("STATUS 3\n");
            return 0;
        }
        offset += n;
        status = http_parser_parse(&parser, &request);
        if (status != HTTP_PARSE_INCOMPLETE) {
            break;
        }
    }
    if (status == HTTP_PARSE_INCOMPLETE && total != 0u) {
        status = http_parser_parse(&parser, &request);
    }
    printf("STATUS %d\n", (int)status);
    if (status != HTTP_PARSE_OK) {
        return 0;
    }
    printf("METHOD %s\n", request.method);
    printf("URI %s\n", request.uri);
    printf("VERSION %s\n", request.version);
    printf("HEADERS %lu\n", (unsigned long)request.header_count);
    {
        size_t i;
        for (i = 0; i < request.header_count; ++i) {
            printf("HEADER %s %s\n", request.headers[i].name,
                   request.headers[i].value);
        }
    }
    printf("CONTENT_LENGTH %lu\n", (unsigned long)request.content_length);
    printf("KEEP_ALIVE %d\n", request.keep_alive);
    printf("BODY_HEX ");
    print_hex(request.body, request.body_len);
    printf("CONSUMED %lu\n", (unsigned long)request.consumed);
    return 0;
}

static int command_build(const char *status_text, const char *content_type,
                         const char *keep_text, const char *body)
{
    http_response_spec_t spec;
    http_response_t response;
    unsigned status = (unsigned)strtoul(status_text, NULL, 10);

    memset(&spec, 0, sizeof(spec));
    spec.status = status;
    spec.content_type = strcmp(content_type, "-") == 0 ? NULL : content_type;
    spec.body = (const unsigned char *)body;
    spec.body_len = strlen(body);
    spec.keep_alive = strcmp(keep_text, "1") == 0;
    if (http_response_build(&spec, &response) != 0) {
        return 2;
    }
    write_stdout(response.data, response.len);
    return 0;
}

static int command_json(const char *path, const char *detail)
{
    http_response_t response;

    if (http_response_json(&response, 1, path, detail) != 0) {
        return 2;
    }
    write_stdout(response.data, response.len);
    return 0;
}

static int command_repeat(unsigned long iterations)
{
    http_parser_t parser;
    http_request_t request;
    unsigned long i;
    char raw[HTTP_MAX_REQUEST_BYTES];
    int n;

    for (i = 0; i < iterations; ++i) {
        http_parser_init(&parser);
        n = snprintf(raw, sizeof(raw),
                     "POST /api/echo?id=%lu HTTP/1.1\r\n"
                     "Host: localhost\r\n"
                     "Content-Type: text/plain\r\n"
                     "Content-Length: 5\r\n"
                     "Connection: keep-alive\r\n\r\nhello", i);
        if (n < 0 || (size_t)n >= sizeof(raw)) {
            return 2;
        }
        {
            int fed = http_parser_feed(&parser, raw, (size_t)n);
            http_parse_status_t parsed = http_parser_parse(&parser, &request);
            if (fed != 0 || parsed != HTTP_PARSE_OK ||
                request.consumed != (size_t)n) {
                printf("REPEAT_FAIL feed/parse %lu fed=%d status=%d "
                       "consumed=%lu n=%d\n", i, fed, (int)parsed,
                       (unsigned long)request.consumed, n);
                return 1;
            }
        }
        http_parser_consume(&parser, request.consumed);
        if (parser.len != 0u || parser.state != HTTP_STATE_LINE) {
            printf("REPEAT_FAIL residuo %lu\n", i);
            return 1;
        }
    }
    printf("REPEAT_OK %lu\n", iterations);
    return 0;
}

int main(int argc, char **argv)
{
    if (argc < 2) {
        fprintf(stderr, "uso: parser_harness <parse|build|json|repeat> ...\n");
        return 2;
    }
    if (strcmp(argv[1], "parse") == 0 && argc == 3) {
        return command_parse((size_t)strtoul(argv[2], NULL, 10));
    }
    if (strcmp(argv[1], "build") == 0 && argc == 6) {
        return command_build(argv[2], argv[3], argv[4], argv[5]);
    }
    if (strcmp(argv[1], "json") == 0 && argc == 4) {
        return command_json(argv[2], argv[3]);
    }
    if (strcmp(argv[1], "repeat") == 0 && argc == 3) {
        return command_repeat(strtoul(argv[2], NULL, 10));
    }
    fprintf(stderr, "argumentos invalidos\n");
    return 2;
}
