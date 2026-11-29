/*
 * Parser HTTP/1.1 e construtor de respostas — codigo portatil (C11).
 *
 * Nenhuma funcao deste arquivo chama a API de redes. O parser cresce um buffer
 * fixo com http_parser_feed() e so avanca quando a maquina de estados percebe
 * que a requisicao (linha + cabecalhos + corpo) esta completa. Assim, quota
 * limites rigidos e nao ha alocacao dinamica: nao existem fd/vazamentos de
 * memoria mesmo se o cliente enviar dados pela metade ou fechar a conexao.
 *
 * Contrato importante: quando http_parser_parse() devolve INCOMPLETE, o
 * chamador deve repetir a chamada com o MESMO http_request_t. Ele funciona como
 * acumulador dos cabecalhos ja recebidos. Apos OK, chame http_parser_consume()
 * com request.consumed antes de alimentar a proxima requisicao.
 */

#include "http_server.h"

#include <ctype.h>
#include <stdarg.h>
#include <stdio.h>
#include <string.h>

static int is_token_char(unsigned char c)
{
    if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') ||
        (c >= '0' && c <= '9')) {
        return 1;
    }
    switch (c) {
    case '!': case '#': case '$': case '%': case '&': case '\'': case '*':
    case '+': case '-': case '.': case '^': case '_': case '`': case '|':
    case '~':
        return 1;
    default:
        return 0;
    }
}

static int copy_bounded(char *dst, size_t cap, const unsigned char *src,
                        size_t len)
{
    size_t i;

    if (len + 1u > cap) {
        return -1;
    }
    for (i = 0; i < len; ++i) {
        dst[i] = (char)src[i];
    }
    dst[len] = '\0';
    return 0;
}

static void copy_lower(char *dst, size_t cap, const unsigned char *src,
                       size_t len)
{
    size_t i;

    if (len + 1u > cap) {
        len = cap - 1u;
    }
    for (i = 0; i < len; ++i) {
        dst[i] = (char)tolower((int)src[i]);
    }
    dst[len] = '\0';
}

static int ascii_equal_ci(const char *a, const char *b)
{
    size_t i = 0;

    while (a[i] != '\0' && b[i] != '\0') {
        if (tolower((unsigned char)a[i]) != tolower((unsigned char)b[i])) {
            return 0;
        }
        ++i;
    }
    return a[i] == '\0' && b[i] == '\0';
}

/* Compara um token de uma lista separada por virgulas, sem diferenciar caixa. */
static int token_equal(const char *list, size_t len, const char *token)
{
    size_t i = 0;

    while (i < len && token[i] != '\0') {
        unsigned char a = (unsigned char)list[i];
        unsigned char b = (unsigned char)token[i];
        if (tolower(a) != tolower(b)) {
            return 0;
        }
        ++i;
    }
    return token[i] == '\0';
}

void http_parser_init(http_parser_t *parser)
{
    if (parser != NULL) {
        memset(parser, 0, sizeof(*parser));
        parser->state = HTTP_STATE_LINE;
    }
}

void http_parser_reset(http_parser_t *parser)
{
    http_parser_init(parser);
}

int http_parser_feed(http_parser_t *parser, const void *data, size_t len)
{
    if (parser == NULL || parser->len > HTTP_MAX_REQUEST_BYTES) {
        return -1;
    }
    if (len > HTTP_MAX_REQUEST_BYTES - parser->len) {
        return -1; /* nunca escreve fora do buffer */
    }
    if (len != 0u) {
        if (data == NULL) {
            return -1;
        }
        memcpy(parser->data + parser->len, data, len);
        parser->len += len;
    }
    return 0;
}

/* 0 = linha completa, 1 = incompleta, -1 = CRLF invalido/byte NUL. */
static int find_line_end(const http_parser_t *parser, size_t from,
                         size_t *line_end)
{
    size_t i = from;

    while (i < parser->len) {
        unsigned char c = parser->data[i];
        if (c == '\n') {
            if (i == from || parser->data[i - 1] != '\r') {
                return -1;
            }
            *line_end = i + 1u;
            return 0;
        }
        if (c == 0u) {
            return -1;
        }
        ++i;
    }
    return 1;
}

static int parse_request_line(const unsigned char *line, size_t total,
                              http_request_t *request)
{
    size_t end = total - 2u; /* remove CRLF */
    size_t i = 0;
    size_t start;

    if (total <= 2u || end < 3u) {
        return -1;
    }
    while (i < end && is_token_char(line[i])) {
        ++i;
    }
    if (i == 0u || i >= end || line[i] != ' ' ||
        copy_bounded(request->method, sizeof(request->method), line, i) != 0) {
        return -1;
    }
    while (i < end && line[i] == ' ') {
        ++i;
    }
    start = i;
    while (i < end && line[i] > 0x20 && line[i] != 0x7fu) {
        ++i;
    }
    if (i == start || i >= end ||
        copy_bounded(request->uri, sizeof(request->uri), line + start,
                     i - start) != 0) {
        return -1;
    }
    while (i < end && line[i] == ' ') {
        ++i;
    }
    if (i >= end ||
        copy_bounded(request->version, sizeof(request->version), line + i,
                     end - i) != 0) {
        return -1;
    }
    if (strcmp(request->version, "HTTP/1.1") != 0 &&
        strcmp(request->version, "HTTP/1.0") != 0) {
        return -1;
    }
    if (request->uri[0] != '/' && strcmp(request->uri, "*") != 0) {
        return -1;
    }
    return 0;
}

static int parse_header_line(const unsigned char *line, size_t total,
                             http_request_t *request)
{
    size_t end = total - 2u; /* remove CRLF */
    size_t i;
    size_t colon = end;
    size_t value_start;
    size_t value_end;
    http_header_t *header;

    if (total <= 2u || end < 2u) {
        return -1;
    }
    for (i = 0; i < end; ++i) {
        if (line[i] == ':') {
            colon = i;
            break;
        }
    }
    if (colon == end || colon == 0u) {
        return -1;
    }
    for (i = 0; i < colon; ++i) {
        if (!is_token_char(line[i])) {
            return -1;
        }
    }
    value_start = colon + 1u;
    while (value_start < end &&
           (line[value_start] == ' ' || line[value_start] == '\t')) {
        ++value_start;
    }
    value_end = end;
    while (value_end > value_start &&
           (line[value_end - 1u] == ' ' || line[value_end - 1u] == '\t')) {
        --value_end;
    }
    if (request->header_count >= HTTP_MAX_HEADERS) {
        return -1;
    }
    header = &request->headers[request->header_count];
    copy_lower(header->name, sizeof(header->name), line, colon);
    if (copy_bounded(header->value, sizeof(header->value),
                     line + value_start, value_end - value_start) != 0) {
        return -1;
    }
    ++request->header_count;

    if (strcmp(header->name, "content-length") == 0) {
        size_t value = 0;
        for (i = value_start; i < value_end; ++i) {
            unsigned char digit = line[i];
            if (digit < '0' || digit > '9') {
                return -1;
            }
            if (value > (SIZE_MAX - (size_t)(digit - '0')) / 10u) {
                return -1;
            }
            value = value * 10u + (size_t)(digit - '0');
        }
        if (value_end == value_start) {
            return -1;
        }
        for (i = 0; i + 1u < request->header_count; ++i) {
            if (strcmp(request->headers[i].name, "content-length") == 0 &&
                strcmp(request->headers[i].value, header->value) != 0) {
                return -1; /* cabecalhos conflitantes */
            }
        }
        request->content_length = value;
    }
    return 0;
}

static http_parse_status_t finish_body(http_parser_t *parser,
                                       http_request_t *request)
{
    size_t total = parser->header_end + parser->body_expected;

    if (parser->len < total) {
        return HTTP_PARSE_INCOMPLETE;
    }
    if (parser->body_expected != 0u) {
        memcpy(request->body, parser->data + parser->header_end,
               parser->body_expected);
    }
    request->body_len = parser->body_expected;
    request->keep_alive = http_request_wants_keep_alive(request);
    request->consumed = total;
    parser->state = HTTP_STATE_DONE;
    return HTTP_PARSE_OK;
}

http_parse_status_t http_parser_parse(http_parser_t *parser,
                                      http_request_t *request)
{
    size_t line_end = 0;
    int rc;

    if (parser == NULL || request == NULL) {
        return HTTP_PARSE_ERROR;
    }
    if (parser->state == HTTP_STATE_LINE) {
        memset(request, 0, sizeof(*request));
    }
    if (parser->state == HTTP_STATE_ERROR) {
        return HTTP_PARSE_ERROR;
    }
    if (parser->state == HTTP_STATE_DONE) {
        return HTTP_PARSE_ERROR; /* exige consume() antes da proxima */
    }
    if (parser->state == HTTP_STATE_BODY) {
        return finish_body(parser, request);
    }

    for (;;) {
        rc = find_line_end(parser, parser->scanned, &line_end);
        if (rc == 1) {
            return HTTP_PARSE_INCOMPLETE;
        }
        if (rc != 0) {
            parser->state = HTTP_STATE_ERROR;
            return HTTP_PARSE_ERROR;
        }
        if (parser->state == HTTP_STATE_LINE) {
            if (parse_request_line(parser->data + parser->line_start,
                                   line_end - parser->line_start,
                                   request) != 0) {
                parser->state = HTTP_STATE_ERROR;
                return HTTP_PARSE_ERROR;
            }
            parser->state = HTTP_STATE_HEADERS;
        } else if (line_end - parser->line_start == 2u) {
            /* Linha vazia: fim dos cabecalhos. */
            const char *transfer;

            transfer = http_header_find(request, "transfer-encoding");
            if (transfer != NULL && http_token_present(transfer, "chunked")) {
                parser->state = HTTP_STATE_ERROR;
                return HTTP_PARSE_ERROR; /* chunked request nao suportado */
            }
            parser->body_expected = request->content_length;
            if (parser->body_expected > HTTP_MAX_BODY_BYTES) {
                parser->state = HTTP_STATE_ERROR;
                return HTTP_PARSE_TOO_LARGE;
            }
            parser->header_end = line_end;
            parser->state = HTTP_STATE_BODY;
            /* O corpo pode ja ter chegado no mesmo recv() dos cabecalhos:
             * tenta concluir agora para nao depender de um evento futuro. */
            if (parser->body_expected == 0u ||
                parser->len >= parser->header_end + parser->body_expected) {
                return finish_body(parser, request);
            }
            parser->scanned = line_end;
            parser->line_start = line_end;
            return HTTP_PARSE_INCOMPLETE;
        } else if (parse_header_line(parser->data + parser->line_start,
                                     line_end - parser->line_start,
                                     request) != 0) {
            parser->state = HTTP_STATE_ERROR;
            return HTTP_PARSE_ERROR;
        }
        parser->scanned = line_end;
        parser->line_start = line_end;
    }
}

void http_parser_consume(http_parser_t *parser, size_t n)
{
    size_t remaining;

    if (parser == NULL) {
        return;
    }
    if (n > parser->len) {
        n = parser->len;
    }
    remaining = parser->len - n;
    if (remaining != 0u) {
        memmove(parser->data, parser->data + n, remaining);
    }
    parser->len = remaining;
    parser->scanned = 0u;
    parser->line_start = 0u;
    parser->header_end = 0u;
    parser->body_expected = 0u;
    parser->state = HTTP_STATE_LINE;
}

const char *http_header_find(const http_request_t *request, const char *name)
{
    size_t i;

    if (request == NULL || name == NULL) {
        return NULL;
    }
    for (i = 0; i < request->header_count; ++i) {
        if (ascii_equal_ci(request->headers[i].name, name)) {
            return request->headers[i].value;
        }
    }
    return NULL;
}

int http_token_present(const char *list, const char *token)
{
    const char *cursor;

    if (list == NULL || token == NULL || token[0] == '\0') {
        return 0;
    }
    cursor = list;
    for (;;) {
        const char *end;
        while (*cursor == ',' || *cursor == ' ' || *cursor == '\t') {
            ++cursor;
        }
        if (*cursor == '\0') {
            return 0;
        }
        end = cursor;
        while (*end != '\0' && *end != ',' && *end != ' ' && *end != '\t') {
            ++end;
        }
        if (token_equal(cursor, (size_t)(end - cursor), token)) {
            return 1;
        }
        cursor = end;
    }
}

int http_request_wants_keep_alive(const http_request_t *request)
{
    const char *connection;
    int keep;

    if (request == NULL) {
        return 0;
    }
    keep = strcmp(request->version, "HTTP/1.1") == 0;
    connection = http_header_find(request, "Connection");
    if (connection != NULL) {
        if (http_token_present(connection, "close")) {
            keep = 0;
        } else if (http_token_present(connection, "keep-alive")) {
            keep = 1;
        }
    }
    return keep;
}

const char *http_status_reason(unsigned status)
{
    switch (status) {
    case 200: return "OK";
    case 400: return "Bad Request";
    case 403: return "Forbidden";
    case 404: return "Not Found";
    case 405: return "Method Not Allowed";
    case 413: return "Content Too Large";
    case 500: return "Internal Server Error";
    case 501: return "Not Implemented";
    default: return NULL;
    }
}

static int response_appendf(http_response_t *response, const char *format, ...)
{
    va_list args;
    int written;
    size_t available;

    if (response->len >= HTTP_MAX_RESPONSE_BYTES) {
        return -1;
    }
    available = HTTP_MAX_RESPONSE_BYTES - response->len;
    va_start(args, format);
    written = vsnprintf((char *)response->data + response->len, available,
                        format, args);
    va_end(args);
    if (written < 0 || (size_t)written >= available) {
        return -1;
    }
    response->len += (size_t)written;
    return 0;
}

int http_response_build(const http_response_spec_t *spec,
                        http_response_t *response)
{
    const char *reason;

    if (spec == NULL || response == NULL ||
        spec->body_len > HTTP_MAX_RESPONSE_BYTES) {
        return -1;
    }
    reason = http_status_reason(spec->status);
    if (reason == NULL) {
        return -1;
    }
    response->len = 0u;
    if (response_appendf(response, "HTTP/1.1 %u %s\r\n", spec->status,
                         reason) != 0 ||
        response_appendf(response, "Server: %s\r\n", HTTP_SERVER_NAME) != 0 ||
        response_appendf(response, "Connection: %s\r\n",
                         spec->keep_alive ? "keep-alive" : "close") != 0) {
        return -1;
    }
    if (spec->content_type != NULL &&
        response_appendf(response, "Content-Type: %s\r\n",
                         spec->content_type) != 0) {
        return -1;
    }
    if (spec->extra_name != NULL && spec->extra_value != NULL &&
        response_appendf(response, "%s: %s\r\n", spec->extra_name,
                         spec->extra_value) != 0) {
        return -1;
    }
    if (response_appendf(response, "Content-Length: %lu\r\n\r\n",
                         (unsigned long)spec->body_len) != 0) {
        return -1;
    }
    if (spec->body_len != 0u) {
        if (spec->body == NULL ||
            spec->body_len > HTTP_MAX_RESPONSE_BYTES - response->len) {
            return -1;
        }
        memcpy(response->data + response->len, spec->body, spec->body_len);
        response->len += spec->body_len;
    }
    return 0;
}

/* Escapa uma string para dentro de uma literal JSON (buffer fixo). */
static int json_escape(const char *src, char *dst, size_t cap)
{
    size_t used = 0;
    const unsigned char *p = (const unsigned char *)src;

    while (*p != '\0') {
        const char *escape = NULL;
        char unicode[7];
        size_t need;

        switch (*p) {
        case '"':  escape = "\\\""; break;
        case '\\': escape = "\\\\"; break;
        case '\b': escape = "\\b"; break;
        case '\f': escape = "\\f"; break;
        case '\n': escape = "\\n"; break;
        case '\r': escape = "\\r"; break;
        case '\t': escape = "\\t"; break;
        default: break;
        }
        if (escape != NULL) {
            need = 2u;
        } else if (*p < 0x20u) {
            (void)snprintf(unicode, sizeof(unicode), "\\u%04x", (unsigned)*p);
            escape = unicode;
            need = 6u;
        } else {
            need = 1u;
        }
        if (used + need + 1u > cap) {
            return -1;
        }
        if (need == 1u) {
            dst[used] = (char)*p;
        } else {
            memcpy(dst + used, escape, need);
        }
        used += need;
        ++p;
    }
    dst[used] = '\0';
    return 0;
}

int http_response_json(http_response_t *response, int keep_alive,
                       const char *path, const char *detail)
{
    char safe_path[3072];
    char safe_detail[3072];
    char body[6400];
    http_response_spec_t spec;
    int written;

    if (response == NULL || path == NULL || detail == NULL) {
        return -1;
    }
    if (json_escape(path, safe_path, sizeof(safe_path)) != 0 ||
        json_escape(detail, safe_detail, sizeof(safe_detail)) != 0) {
        return -1;
    }
    written = snprintf(body, sizeof(body),
                       "{\"status\":\"ok\",\"path\":\"%s\",\"detail\":\"%s\"}",
                       safe_path, safe_detail);
    if (written < 0 || (size_t)written >= sizeof(body)) {
        return -1;
    }
    memset(&spec, 0, sizeof(spec));
    spec.status = 200;
    spec.content_type = "application/json; charset=utf-8";
    spec.body = (const unsigned char *)body;
    spec.body_len = (size_t)written;
    spec.keep_alive = keep_alive;
    return http_response_build(&spec, response);
}
