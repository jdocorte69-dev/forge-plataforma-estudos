#ifndef FORGE_HTTP_SERVER_H
#define FORGE_HTTP_SERVER_H

/*
 * Servidor HTTP/1.1 concorrente — Portfólio FORGE 10.0 (Vol. 6 §2, projeto 4).
 *
 * Este cabecalho e a API publica. O parser e o construtor de respostas sao
 * puramente portateis: nao incluem <sys/socket.h>, <winsock2.h> nem qualquer
 * outra cabeca especifica de sistema operacional. Por isso podem ser
 * compilados e testados no Windows (GCC 6.3.0 / MinGW) com -std=c11.
 *
 * O loop de eventos usa epoll no Linux; no Windows ha um fallback documentado
 * baseado em select()/WSAEventSelect (veja src/epoll_loop.c e README.md).
 */

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define HTTP_SERVER_NAME "forge-http/1.1"
#define HTTP_MAX_REQUEST_BYTES 8192u
#define HTTP_MAX_URI 512u
#define HTTP_MAX_METHOD 16u
#define HTTP_MAX_VERSION 16u
#define HTTP_MAX_HEADERS 24u
#define HTTP_MAX_HEADER_NAME 64u
#define HTTP_MAX_HEADER_VALUE 192u
#define HTTP_MAX_BODY_BYTES 2048u
#define HTTP_MAX_RESPONSE_BYTES 8192u
#define HTTP_MAX_STATIC_BYTES 4096u

/* ------------------------------------------------------------------ */
/* Parser de requisicao (maquina de estados, sem alocacao dinamica)     */
/* ------------------------------------------------------------------ */

typedef enum {
    HTTP_PARSE_INCOMPLETE = 0, /* faltam bytes nao ha erro */
    HTTP_PARSE_OK = 1,         /* requisicao completa; use req.consumed */
    HTTP_PARSE_ERROR = 2,      /* sintaxe invalida / recurso negado */
    HTTP_PARSE_TOO_LARGE = 3   /* excedeu algum limite fixo */
} http_parse_status_t;

typedef enum {
    HTTP_STATE_LINE = 0, /* linha inicial */
    HTTP_STATE_HEADERS,  /* cabecalhos */
    HTTP_STATE_BODY,     /* corpo com Content-Length */
    HTTP_STATE_DONE,     /* requisicao pronta; consume antes de continuar */
    HTTP_STATE_ERROR     /* erro permanente ate http_parser_reset() */
} http_parse_state_t;

typedef struct {
    char name[HTTP_MAX_HEADER_NAME];  /* nome em minusculas */
    char value[HTTP_MAX_HEADER_VALUE];
} http_header_t;

typedef struct {
    char method[HTTP_MAX_METHOD];
    char uri[HTTP_MAX_URI];
    char version[HTTP_MAX_VERSION];
    http_header_t headers[HTTP_MAX_HEADERS];
    size_t header_count;
    size_t content_length;
    unsigned char body[HTTP_MAX_BODY_BYTES];
    size_t body_len;
    int keep_alive;
    size_t consumed; /* quantos bytes do buffer pertencem a esta requisicao */
} http_request_t;

typedef struct {
    unsigned char data[HTTP_MAX_REQUEST_BYTES]; /* buffer fixo do connection */
    size_t len;                                 /* bytes ainda nao consumidos */
    size_t scanned;                             /* ate onde a linha foi varrida */
    size_t line_start;                          /* inicio da linha atual */
    size_t header_end;                          /* fim dos cabecalhos */
    http_parse_state_t state;
    size_t body_expected;
} http_parser_t;

void http_parser_init(http_parser_t *parser);
void http_parser_reset(http_parser_t *parser);

/* Copia bytes para o buffer do parser. 0 = ok, -1 = excedeu o limite. */
int http_parser_feed(http_parser_t *parser, const void *data, size_t len);

/* Avanca a maquina de estados usando apenas os bytes ja recebidos. */
http_parse_status_t http_parser_parse(http_parser_t *parser,
                                      http_request_t *request);

/* Remove os primeiros 'n' bytes apos uma requisicao OK e rearma o parser. */
void http_parser_consume(http_parser_t *parser, size_t n);

/* Utilitarios de cabecalho (comparacao de nomes/tokens sem caixa). */
const char *http_header_find(const http_request_t *request, const char *name);
int http_token_present(const char *list, const char *token);
int http_request_wants_keep_alive(const http_request_t *request);

/* ------------------------------------------------------------------ */
/* Construtor de resposta (portatil)                                   */
/* ------------------------------------------------------------------ */

typedef struct {
    unsigned char data[HTTP_MAX_RESPONSE_BYTES];
    size_t len;
} http_response_t;

typedef struct {
    unsigned status;
    const char *content_type; /* NULL = nao inclui Content-Type */
    const char *extra_name;   /* NULL = nao inclui cabecalho extra */
    const char *extra_value;
    const unsigned char *body;
    size_t body_len;
    int keep_alive;
} http_response_spec_t;

const char *http_status_reason(unsigned status);

/* Escreve status line, Server, Connection, Content-Type, Content-Length,
 * cabecalho extra opcional, CRLF final e corpo. 0 = ok, -1 = nao coube. */
int http_response_build(const http_response_spec_t *spec,
                        http_response_t *response);

/* Resposta dinamica JSON: {"status":"ok","path":...,"detail":...}. */
int http_response_json(http_response_t *response, int keep_alive,
                       const char *path, const char *detail);

/* ------------------------------------------------------------------ */
/* Configuracao e servidor (APIs do servidor)                          */
/* ------------------------------------------------------------------ */

typedef struct {
    const char *bind_addr;      /* "127.0.0.1" por padrao */
    uint16_t port;              /* 8080 por padrao */
    int backlog;
    size_t worker_threads;      /* pool para leitura de arquivos */
    size_t max_connections;     /* numero maximo de conexoes simultaneas */
    unsigned idle_timeout_s;    /* encerra conexoes ociosas */
    const char *static_dir;     /* raiz dos arquivos estaticos */
} http_server_config_t;

void http_server_config_default(http_server_config_t *config);

/* Bloqueia ate encerramento. Implementado em src/epoll_loop.c. */
int http_server_run(const http_server_config_t *config);

/* ------------------------------------------------------------------ */
/* Camada de rede (usada por epoll_loop.c; nao usada pelo parser)      */
/* ------------------------------------------------------------------ */

/* int no Linux, SOCKET (UINT_PTR) no Windows; -1 representa invalido. */
typedef intptr_t http_fd_t;
#define HTTP_FD_NONE ((http_fd_t)-1)

int net_init(void);
void net_shutdown(void);
int net_listen(const char *addr, uint16_t port, int backlog, http_fd_t *out_fd);
int net_set_nonblocking(http_fd_t fd);
http_fd_t net_accept(http_fd_t listener);
long net_recv(http_fd_t fd, void *buf, size_t len);
long net_send(http_fd_t fd, const void *buf, size_t len);
void net_close(http_fd_t fd);
int net_error_again(void);
int net_error_intr(void);

/* ------------------------------------------------------------------ */
/* Pool de workers (pthreads no Linux, Win32 threads no Windows)       */
/* ------------------------------------------------------------------ */

typedef void (*http_task_fn)(void *arg);
typedef struct http_worker_pool http_worker_pool_t;

http_worker_pool_t *worker_pool_create(size_t threads);
int worker_pool_submit(http_worker_pool_t *pool, http_task_fn fn, void *arg);
void worker_pool_destroy(http_worker_pool_t *pool);
size_t worker_pool_thread_count(const http_worker_pool_t *pool);

#ifdef __cplusplus
}
#endif

#endif /* FORGE_HTTP_SERVER_H */
