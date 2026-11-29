/*
 * Loop de eventos do servidor.
 *
 * Linux: epoll com EPOLLET (edge-triggered). Cada conexao tem um unico dono
 * (o event loop); os workers so leem arquivos e devolvem a resposta numa fila
 * de conclusoes protegida por mutex. EPOLLIN/EPOLLOUT sao alternados com
 * EPOLL_CTL_MOD: quando nao ha o que enviar, o descritor so assina leitura;
 * enquanto uma tarefa de disco esta em andamento, nao assina nada.
 *
 * Windows: epoll nao existe. Este arquivo compila um fallback documentado com
 * select()/WSAEventSelect-style polling sobre sockets nao bloqueantes. O
 * parser, o construtor de respostas e o pool de threads sao identicos.
 *
 * Contrato de fechamento: conn_schedule_close() e o unico lugar que chama
 * net_close(). Se uma tarefa estiver em voo, a estrutura da conexao sobrevive
 * ate a fila de conclusoes ser drenada; nenhum fd fica sem dono.
 */

#if defined(_WIN32) && !defined(_WIN32_WINNT)
#define _WIN32_WINNT 0x0501
#endif

#include "http_server.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#ifdef __linux__
#include <errno.h>
#include <signal.h>
#include <sys/epoll.h>
#include <sys/types.h>
#include <pthread.h>
#include <unistd.h>
#ifndef EPOLLRDHUP
#define EPOLLRDHUP 0x2000
#endif
typedef pthread_mutex_t loop_mutex_t;
static int g_epfd = -1;
#else
#include <winsock2.h>
#include <windows.h>
typedef CRITICAL_SECTION loop_mutex_t;
#endif

#define ACCEPT_BUFFER 4096
#define POLL_TIMEOUT_MS 10

typedef enum {
    CONN_READ = 0,    /* aguardando bytes do cliente */
    CONN_WAITING,     /* tarefa de disco em andamento */
    CONN_WRITE        /* resposta pronta para envio */
} conn_phase_t;

typedef struct http_conn {
    http_fd_t fd;
    size_t slot;
    int active;
    int closing;
    int task_in_flight;
    int keep_alive;
    conn_phase_t phase;
    time_t last_seen;
    http_parser_t parser;
    http_request_t request;
    unsigned char *out;
    size_t out_len;
    size_t out_off;
    struct http_conn *done_next;
} http_conn_t;

typedef struct completion {
    http_conn_t *conn;
    unsigned char *data;
    size_t len;
    void *owner; /* alocacao base que deve ser liberada pelo event loop */
    struct completion *next;
} completion_t;

typedef struct {
    loop_mutex_t lock;
    completion_t *head;
    completion_t *tail;
} completion_queue_t;

typedef struct {
    http_conn_t **slots;
    size_t max_connections;
    size_t count;
    unsigned idle_timeout_s;
} server_state_t;

typedef struct {
    completion_t done; /* o no da fila vive dentro da propria tarefa */
    http_conn_t *conn;
    char path[HTTP_MAX_URI];
    int keep_alive;
} file_task_t;

static completion_queue_t g_done;
static server_state_t g_server;
static http_worker_pool_t *g_pool = NULL;
static char g_static_dir[512];
static size_t g_worker_count = 0u;

static void conn_schedule_close(http_conn_t *conn);
static void conn_set_phase(http_conn_t *conn, conn_phase_t phase);
static void conn_send_error(http_conn_t *conn, unsigned status);
static void conn_queue_raw(http_conn_t *conn, const http_response_t *response);

/* ------------------------------------------------------------------ */
/* Fila de conclusoes (worker -> event loop)                           */
/* ------------------------------------------------------------------ */

static void loop_mutex_init(loop_mutex_t *mutex)
{
#ifdef __linux__
    (void)pthread_mutex_init(mutex, NULL);
#else
    InitializeCriticalSection(mutex);
#endif
}

static void loop_mutex_lock(loop_mutex_t *mutex)
{
#ifdef __linux__
    (void)pthread_mutex_lock(mutex);
#else
    EnterCriticalSection(mutex);
#endif
}

static void loop_mutex_unlock(loop_mutex_t *mutex)
{
#ifdef __linux__
    (void)pthread_mutex_unlock(mutex);
#else
    LeaveCriticalSection(mutex);
#endif
}

static void loop_mutex_destroy(loop_mutex_t *mutex)
{
#ifdef __linux__
    (void)pthread_mutex_destroy(mutex);
#else
    DeleteCriticalSection(mutex);
#endif
}

/* O no ja faz parte da tarefa (alocada pelo chamador): nao ha malloc aqui. */
static void completion_push(completion_t *item)
{
    item->next = NULL;
    loop_mutex_lock(&g_done.lock);
    if (g_done.tail != NULL) {
        g_done.tail->next = item;
    } else {
        g_done.head = item;
    }
    g_done.tail = item;
    loop_mutex_unlock(&g_done.lock);
}

static void completion_drain(void)
{
    completion_t *item;

    loop_mutex_lock(&g_done.lock);
    item = g_done.head;
    g_done.head = NULL;
    g_done.tail = NULL;
    loop_mutex_unlock(&g_done.lock);

    while (item != NULL) {
        completion_t *next = item->next;
        http_conn_t *conn = item->conn;

        if (conn->active && !conn->closing) {
            free(conn->out);
            conn->out = item->data;
            conn->out_len = item->len;
            conn->out_off = 0u;
            conn->task_in_flight = 0;
            conn_set_phase(conn, CONN_WRITE);
        } else {
            conn->task_in_flight = 0;
            free(item->data);
            free(conn); /* o fd ja foi fechado por conn_schedule_close() */
        }
        free(item->owner);
        item = next;
    }
}

/* ------------------------------------------------------------------ */
/* Ciclo de vida da conexao                                            */
/* ------------------------------------------------------------------ */

/* Transfere a responsabilidade do buffer para a conexao (copia unica). */
static void conn_queue_raw(http_conn_t *conn, const http_response_t *response)
{
    if (!conn->active || conn->closing) {
        return;
    }
    {
        unsigned char *copy = (unsigned char *)malloc(response->len);
        if (copy == NULL) {
            conn_schedule_close(conn);
            return;
        }
        memcpy(copy, response->data, response->len);
        free(conn->out);
        conn->out = copy;
        conn->out_len = response->len;
        conn->out_off = 0u;
        conn_set_phase(conn, CONN_WRITE);
    }
}

static void conn_queue_response(http_conn_t *conn,
                                const http_response_spec_t *spec)
{
    http_response_t response;
    http_response_t fallback;
    const http_response_t *chosen = &response;

    if (http_response_build(spec, &response) != 0) {
        http_response_spec_t error_spec;
        memset(&error_spec, 0, sizeof(error_spec));
        error_spec.status = 500;
        error_spec.content_type = "text/plain; charset=utf-8";
        error_spec.body = (const unsigned char *)"500 Internal Server Error\n";
        error_spec.body_len = strlen("500 Internal Server Error\n");
        error_spec.keep_alive = 0;
        if (http_response_build(&error_spec, &fallback) != 0) {
            conn_schedule_close(conn);
            return;
        }
        chosen = &fallback;
        conn->keep_alive = 0;
    }
    conn_queue_raw(conn, chosen);
}

static void conn_send_error(http_conn_t *conn, unsigned status)
{
    http_response_spec_t spec;
    const char *body;

    if (conn == NULL || !conn->active || conn->closing) {
        return;
    }
    switch (status) {
    case 403: body = "403 Forbidden\n"; break;
    case 404: body = "404 Not Found\n"; break;
    case 405: body = "405 Method Not Allowed\n"; break;
    case 413: body = "413 Content Too Large\n"; break;
    case 500: body = "500 Internal Server Error\n"; break;
    default:  body = "400 Bad Request\n"; status = 400; break;
    }
    memset(&spec, 0, sizeof(spec));
    spec.status = status;
    spec.content_type = "text/plain; charset=utf-8";
    spec.body = (const unsigned char *)body;
    spec.body_len = strlen(body);
    spec.keep_alive = 0; /* erros de protocolo encerram a conexao */
    conn->keep_alive = 0;
    conn_queue_response(conn, &spec);
}

/* Unico ponto de fechamento de fd. */
static void conn_schedule_close(http_conn_t *conn)
{
    if (conn == NULL || !conn->active) {
        return;
    }
#ifdef __linux__
    if (conn->fd != HTTP_FD_NONE) {
        struct epoll_event event;
        memset(&event, 0, sizeof(event));
        (void)epoll_ctl(g_epfd, EPOLL_CTL_DEL, (int)conn->fd, &event);
    }
#endif
    if (conn->fd != HTTP_FD_NONE) {
        net_close(conn->fd);
        conn->fd = HTTP_FD_NONE;
    }
    g_server.slots[conn->slot] = NULL;
    conn->active = 0;
    conn->closing = 1;
    if (g_server.count != 0u) {
        --g_server.count;
    }
    if (!conn->task_in_flight) {
        free(conn->out);
        conn->out = NULL;
        free(conn);
    }
}

static void conn_set_phase(http_conn_t *conn, conn_phase_t phase)
{
    conn->phase = phase;
#ifdef __linux__
    if (!conn->active || conn->closing || conn->fd == HTTP_FD_NONE) {
        return;
    }
    {
        struct epoll_event event;
        uint32_t interest = 0u;

        if (phase == CONN_READ) {
            interest = EPOLLIN;
        } else if (phase == CONN_WRITE) {
            interest = EPOLLOUT;
        }
        memset(&event, 0, sizeof(event));
        event.events = interest | EPOLLET | EPOLLRDHUP;
        event.data.ptr = conn;
        if (epoll_ctl(g_epfd, EPOLL_CTL_MOD, (int)conn->fd, &event) != 0) {
            conn_schedule_close(conn);
        }
    }
#else
    (void)conn; /* no Windows o FD_SET e reconstruido a cada select() */
#endif
}

/* ------------------------------------------------------------------ */
/* Tarefa de disco: leitura de arquivo estatico                        */
/* ------------------------------------------------------------------ */

static int static_path(const char *uri, char *out, size_t capacity)
{
    const char *relative = uri;
    const char *separator;
    char *slash;
    int written;
    size_t i;

    if (uri == NULL || uri[0] != '/') {
        return -1;
    }
    while (*relative == '/') {
        ++relative;
    }
    if (*relative == '\0') {
        relative = "index.html";
    }
    for (i = 0; relative[i] != '\0'; ++i) {
        unsigned char c = (unsigned char)relative[i];
        if (c < 0x20u || c == 0x7fu || c == '\\' || c == ':') {
            return -1;
        }
    }
    if (strstr(relative, "..") != NULL) {
        return -1; /* barreira contra travessia de diretorio */
    }
#ifdef _WIN32
    separator = "\\";
#else
    separator = "/";
#endif
    written = snprintf(out, capacity, "%s%s%s", g_static_dir, separator,
                       relative);
    if (written < 0 || (size_t)written >= capacity) {
        return -1;
    }
    for (slash = out; *slash != '\0'; ++slash) {
#ifdef _WIN32
        if (*slash == '/') {
            *slash = '\\';
        }
#endif
    }
    return 0;
}

static const char *content_type_for(const char *path)
{
    const char *dot = strrchr(path, '.');

    if (dot != NULL) {
        if (strcmp(dot, ".html") == 0 || strcmp(dot, ".htm") == 0) {
            return "text/html; charset=utf-8";
        }
        if (strcmp(dot, ".json") == 0) {
            return "application/json; charset=utf-8";
        }
        if (strcmp(dot, ".txt") == 0 || strcmp(dot, ".csv") == 0) {
            return "text/plain; charset=utf-8";
        }
    }
    return "application/octet-stream";
}

static void file_task_run(void *argument)
{
    file_task_t *task = (file_task_t *)argument;
    unsigned char *content = (unsigned char *)malloc(HTTP_MAX_STATIC_BYTES);
    unsigned char *answer = NULL;
    size_t answer_len = 0u;
    size_t content_len = 0u;
    unsigned status = 404u;
    char path[HTTP_MAX_URI + 256];
    http_response_spec_t spec;
    http_response_t response;
    const char *body_text = "404 Not Found\n";

    if (content == NULL) {
        status = 500u;
        body_text = "500 Internal Server Error\n";
    } else if (static_path(task->path, path, sizeof(path)) != 0) {
        status = 403u;
        body_text = "403 Forbidden\n";
    } else {
        FILE *file = fopen(path, "rb");
        if (file == NULL) {
            status = 404u;
        } else {
            content_len = fread(content, 1, HTTP_MAX_STATIC_BYTES, file);
            if (ferror(file) != 0) {
                status = 500u;
                body_text = "500 Internal Server Error\n";
                content_len = 0u;
            } else if (content_len == HTTP_MAX_STATIC_BYTES &&
                       fgetc(file) != EOF) {
                status = 413u;
                body_text = "413 Content Too Large\n";
                content_len = 0u;
            } else {
                status = 200u;
            }
            (void)fclose(file);
        }
    }
    memset(&spec, 0, sizeof(spec));
    spec.status = status;
    spec.content_type = (status == 200u) ? content_type_for(path)
                                        : "text/plain; charset=utf-8";
    spec.body = (status == 200u) ? content
                                 : (const unsigned char *)body_text;
    spec.body_len = (status == 200u) ? content_len : strlen(body_text);
    spec.keep_alive = task->keep_alive;
    if (http_response_build(&spec, &response) == 0) {
        answer = (unsigned char *)malloc(response.len);
        if (answer != NULL) {
            memcpy(answer, response.data, response.len);
            answer_len = response.len;
        }
    }
    task->done.conn = task->conn;
    task->done.data = answer;
    task->done.len = answer_len;
    task->done.owner = task;
    completion_push(&task->done);
    free(content);
    /* A tarefa so e liberada quando o event loop drena a fila. */
}

/* ------------------------------------------------------------------ */
/* Processamento de requisicoes no event loop                          */
/* ------------------------------------------------------------------ */

static void conn_handle_request(http_conn_t *conn, http_request_t *request)
{
    conn->keep_alive = request->keep_alive;

    if (strcmp(request->method, "GET") == 0 &&
        strcmp(request->uri, "/api/status") == 0) {
        http_response_t response;
        char detail[64];

        (void)snprintf(detail, sizeof(detail), "workers=%lu",
                       (unsigned long)g_worker_count);
        if (http_response_json(&response, conn->keep_alive,
                               request->uri, detail) != 0) {
            conn_send_error(conn, 500);
            return;
        }
        /* http_response_json ja montou a resposta completa: copia direta. */
        conn_queue_raw(conn, &response);
        return;
    }
    if (strcmp(request->method, "POST") == 0 &&
        strcmp(request->uri, "/api/echo") == 0) {
        http_response_t response;
        char detail[513];
        size_t detail_len = request->body_len;

        if (detail_len > sizeof(detail) - 1u) {
            detail_len = sizeof(detail) - 1u; /* limita o JSON dinamico */
        }
        memcpy(detail, request->body, detail_len);
        detail[detail_len] = '\0';
        if (http_response_json(&response, conn->keep_alive,
                               request->uri, detail) != 0) {
            conn_send_error(conn, 500);
            return;
        }
        conn_queue_raw(conn, &response);
        return;
    }
    if (strcmp(request->method, "GET") == 0 ||
        strcmp(request->method, "HEAD") == 0) {
        file_task_t *task = (file_task_t *)malloc(sizeof(*task));

        if (task == NULL) {
            conn_send_error(conn, 500);
            return;
        }
        (void)snprintf(task->path, sizeof(task->path), "%s", request->uri);
        task->conn = conn;
        task->keep_alive = conn->keep_alive;
        conn->task_in_flight = 1;
        conn_set_phase(conn, CONN_WAITING);
        if (worker_pool_submit(g_pool, file_task_run, task) != 0) {
            conn->task_in_flight = 0;
            free(task);
            conn_send_error(conn, 500);
        }
        return;
    }
    conn_send_error(conn, 405);
}

static void conn_process_buffer(http_conn_t *conn)
{
    http_parse_status_t status = http_parser_parse(&conn->parser,
                                                   &conn->request);

    if (status == HTTP_PARSE_INCOMPLETE) {
        return;
    }
    if (status == HTTP_PARSE_OK) {
        size_t used = conn->request.consumed;

        conn_handle_request(conn, &conn->request);
        if (conn->active) {
            http_parser_consume(&conn->parser, used);
        }
        /* Sem pipelining: no maximo uma resposta em voo por conexao. */
        return;
    }
    conn_send_error(conn, status == HTTP_PARSE_TOO_LARGE ? 413u : 400u);
    http_parser_reset(&conn->parser);
}

static void conn_on_readable(http_conn_t *conn)
{
    unsigned char buffer[ACCEPT_BUFFER];

    for (;;) {
        long received = net_recv(conn->fd, buffer, sizeof(buffer));

        if (received > 0) {
            if (http_parser_feed(&conn->parser, buffer,
                                 (size_t)received) != 0) {
                http_parser_reset(&conn->parser);
                conn_send_error(conn, 413);
                return;
            }
            conn->last_seen = time(NULL);
            conn_process_buffer(conn);
            if (!conn->active || conn->closing || conn->phase != CONN_READ) {
                return;
            }
            continue;
        }
        if (received == 0) {
            conn_schedule_close(conn); /*peer encerrou: sem fd aberto */
            return;
        }
        if (net_error_intr()) {
            continue;
        }
        if (net_error_again()) {
            return; /* EAGAIN: o evento edge-triggered foi drenado */
        }
        conn_schedule_close(conn);
        return;
    }
}

static void conn_on_writable(http_conn_t *conn)
{
    while (conn->out_off < conn->out_len) {
        long sent = net_send(conn->fd, conn->out + conn->out_off,
                             conn->out_len - conn->out_off);

        if (sent > 0) {
            conn->out_off += (size_t)sent;
            conn->last_seen = time(NULL);
            continue;
        }
        if (sent == 0 || (!net_error_intr() && !net_error_again())) {
            conn_schedule_close(conn);
            return;
        }
        if (net_error_intr()) {
            continue;
        }
        return; /* EAGAIN: aguarda novo EPOLLOUT/select */
    }
    free(conn->out);
    conn->out = NULL;
    conn->out_len = 0u;
    conn->out_off = 0u;
    if (conn->keep_alive == 0 || conn->closing) {
        conn_schedule_close(conn);
    } else {
        conn_set_phase(conn, CONN_READ);
    }
}

static void conn_accept_all(http_fd_t listener)
{
    for (;;) {
        http_fd_t fd = net_accept(listener);
        http_conn_t *conn;
        size_t slot;
        size_t i;

        if (fd == HTTP_FD_NONE) {
            if (net_error_intr()) {
                continue;
            }
            return; /* EAGAIN: fila de aceites drenada */
        }
        if (g_server.count >= g_server.max_connections) {
            net_close(fd);
            continue;
        }
        slot = g_server.max_connections;
        for (i = 0; i < g_server.max_connections; ++i) {
            if (g_server.slots[i] == NULL) {
                slot = i;
                break;
            }
        }
        if (slot == g_server.max_connections) {
            net_close(fd);
            continue;
        }
        conn = (http_conn_t *)calloc(1, sizeof(*conn));
        if (conn == NULL) {
            net_close(fd);
            continue;
        }
        conn->fd = fd;
        conn->slot = slot;
        conn->active = 1;
        conn->phase = CONN_READ;
        conn->last_seen = time(NULL);
        http_parser_init(&conn->parser);
        g_server.slots[slot] = conn;
        ++g_server.count;
#ifdef __linux__
        {
            struct epoll_event event;
            memset(&event, 0, sizeof(event));
            event.events = EPOLLIN | EPOLLET | EPOLLRDHUP;
            event.data.ptr = conn;
            if (epoll_ctl(g_epfd, EPOLL_CTL_ADD, (int)fd, &event) != 0) {
                conn_schedule_close(conn);
            }
        }
#endif
    }
}

static void close_idle_connections(void)
{
    time_t now = time(NULL);
    size_t i;

    for (i = 0; i < g_server.max_connections; ++i) {
        http_conn_t *conn = g_server.slots[i];
        if (conn != NULL && conn->fd != HTTP_FD_NONE &&
            !conn->task_in_flight &&
            (unsigned long)(now - conn->last_seen) > g_server.idle_timeout_s) {
            conn_schedule_close(conn);
        }
    }
}

static void completion_clear(void)
{
    completion_t *item;

    loop_mutex_lock(&g_done.lock);
    item = g_done.head;
    g_done.head = NULL;
    g_done.tail = NULL;
    loop_mutex_unlock(&g_done.lock);
    while (item != NULL) {
        completion_t *next = item->next;
        free(item->data);
        free(item->owner);
        item = next;
    }
}

static void server_cleanup(http_fd_t listener)
{
    size_t i;

    for (i = 0; i < g_server.max_connections; ++i) {
        if (g_server.slots[i] != NULL) {
            conn_schedule_close(g_server.slots[i]);
        }
    }
    completion_drain();
    worker_pool_destroy(g_pool); /* espera as tarefas antes de liberar a fila */
    g_pool = NULL;
    completion_drain();
    completion_clear();
    net_close(listener);
    free(g_server.slots);
    g_server.slots = NULL;
#ifdef __linux__
    if (g_epfd >= 0) {
        (void)close(g_epfd);
        g_epfd = -1;
    }
#endif
}

/* ------------------------------------------------------------------ */
/* Linux: epoll edge-triggered                                         */
/* ------------------------------------------------------------------ */

#ifdef __linux__
static int run_linux(const http_server_config_t *config, http_fd_t listener)
{
    struct epoll_event events[256];
    struct epoll_event listener_event;
    int result = 0;

    g_epfd = epoll_create(256);
    if (g_epfd < 0) {
        return -1;
    }
    memset(&listener_event, 0, sizeof(listener_event));
    listener_event.events = EPOLLIN | EPOLLET;
    listener_event.data.ptr = NULL;
    if (epoll_ctl(g_epfd, EPOLL_CTL_ADD, (int)listener, &listener_event) != 0) {
        return -1;
    }
    (void)signal(SIGPIPE, SIG_IGN); /* send() em peer fechado nao mata o processo */

    for (;;) {
        int ready = epoll_wait(g_epfd, events, 256, POLL_TIMEOUT_MS);
        int i;

        conn_accept_all(listener);
        if (ready < 0) {
            if (errno == EINTR) {
                continue;
            }
            result = -1;
            break;
        }
        for (i = 0; i < ready; ++i) {
            http_conn_t *conn = (http_conn_t *)events[i].data.ptr;

            if (conn == NULL || !conn->active || conn->closing) {
                continue;
            }
            if ((events[i].events & EPOLLIN) != 0u) {
                conn_on_readable(conn);
            }
            if (conn->active && !conn->closing &&
                (events[i].events & EPOLLOUT) != 0u) {
                conn_on_writable(conn);
            }
            /* EPOLLERR/HUP: o recv()/send() seguinte detecta o erro. */
        }
        completion_drain();
        close_idle_connections();
        (void)config;
    }
    return result;
}
#endif

/* ------------------------------------------------------------------ */
/* Windows: fallback com select() sobre sockets nao bloqueantes         */
/* ------------------------------------------------------------------ */

#ifndef __linux__
static int run_windows(const http_server_config_t *config, http_fd_t listener)
{
    (void)config;

    for (;;) {
        fd_set readable;
        fd_set writable;
        struct timeval timeout;
        size_t i;
        int ready;

        FD_ZERO(&readable);
        FD_ZERO(&writable);
        FD_SET((SOCKET)listener, &readable);
        for (i = 0; i < g_server.max_connections; ++i) {
            http_conn_t *conn = g_server.slots[i];
            if (conn != NULL && conn->fd != HTTP_FD_NONE) {
                if (conn->phase == CONN_READ) {
                    FD_SET((SOCKET)conn->fd, &readable);
                } else if (conn->phase == CONN_WRITE) {
                    FD_SET((SOCKET)conn->fd, &writable);
                }
            }
        }
        timeout.tv_sec = 0;
        timeout.tv_usec = POLL_TIMEOUT_MS * 1000;
        ready = select(0, &readable, &writable, NULL, &timeout);
        if (ready < 0) {
            continue;
        }
        conn_accept_all(listener);
        for (i = 0; i < g_server.max_connections; ++i) {
            http_conn_t *conn = g_server.slots[i];
            if (conn == NULL || conn->fd == HTTP_FD_NONE) {
                continue;
            }
            if (FD_ISSET((SOCKET)conn->fd, &readable)) {
                conn_on_readable(conn);
            }
            if (conn->active && !conn->closing &&
                conn->fd != HTTP_FD_NONE &&
                FD_ISSET((SOCKET)conn->fd, &writable)) {
                conn_on_writable(conn);
            }
        }
        completion_drain();
        close_idle_connections();
    }
    return 0; /* inalcancavel: o servidor termina por sinal/processo */
}
#endif

/* ------------------------------------------------------------------ */
/* Entrada publica                                                     */
/* ------------------------------------------------------------------ */

void http_server_config_default(http_server_config_t *config)
{
    if (config == NULL) {
        return;
    }
    memset(config, 0, sizeof(*config));
    config->bind_addr = "127.0.0.1";
    config->port = 8080;
    config->backlog = 128;
    config->worker_threads = 4;
    config->max_connections = 1024;
    config->idle_timeout_s = 30;
    config->static_dir = ".";
}

int http_server_run(const http_server_config_t *config)
{
    http_server_config_t settings;
    http_fd_t listener = HTTP_FD_NONE;
    int result;

    http_server_config_default(&settings);
    if (config != NULL) {
        if (config->bind_addr != NULL) {
            settings.bind_addr = config->bind_addr;
        }
        if (config->port != 0u) {
            settings.port = config->port;
        }
        if (config->backlog > 0) {
            settings.backlog = config->backlog;
        }
        if (config->worker_threads != 0u) {
            settings.worker_threads = config->worker_threads;
        }
        if (config->max_connections != 0u) {
            settings.max_connections = config->max_connections;
        }
        if (config->idle_timeout_s != 0u) {
            settings.idle_timeout_s = config->idle_timeout_s;
        }
        if (config->static_dir != NULL) {
            settings.static_dir = config->static_dir;
        }
    }
    if (g_server.slots != NULL) {
        return -1; /* uma instancia por processo */
    }
    if (net_init() != 0) {
        return -1;
    }
    (void)snprintf(g_static_dir, sizeof(g_static_dir), "%s",
                   settings.static_dir);
    loop_mutex_init(&g_done.lock);
    g_server.max_connections = settings.max_connections;
#ifndef __linux__
    /* Winsock FD_SETSIZE = 64: o fallback select() nao pode exceder isso. */
    if (g_server.max_connections > 62u) {
        g_server.max_connections = 62u;
    }
#endif
    g_server.count = 0u;
    g_server.idle_timeout_s = settings.idle_timeout_s;
    g_server.slots = (http_conn_t **)calloc(g_server.max_connections,
                                           sizeof(*g_server.slots));
    if (g_server.slots == NULL) {
        loop_mutex_destroy(&g_done.lock);
        net_shutdown();
        return -1;
    }
    g_pool = worker_pool_create(settings.worker_threads);
    g_worker_count = worker_pool_thread_count(g_pool);
    if (net_listen(settings.bind_addr, settings.port, settings.backlog,
                   &listener) != 0) {
        server_cleanup(listener);
        loop_mutex_destroy(&g_done.lock);
        net_shutdown();
        return -1;
    }
    fprintf(stderr,
            "SERVIDOR_FORGE addr=%s port=%u workers=%u epoll=%s\n",
            settings.bind_addr, (unsigned)settings.port,
            (unsigned)g_worker_count,
#ifdef __linux__
            "sim"
#else
            "nao (fallback select)"
#endif
    );
#ifdef __linux__
    result = run_linux(&settings, listener);
#else
    result = run_windows(&settings, listener);
#endif
    server_cleanup(listener);
    loop_mutex_destroy(&g_done.lock);
    net_shutdown();
    return result;
}
