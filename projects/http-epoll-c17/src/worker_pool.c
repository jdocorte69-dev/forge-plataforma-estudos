/*
 * Pool fixo de threads para tarefas intensivas em disco.
 *
 * O event loop nunca abre arquivo: ele empilha uma tarefa aqui. As threads
 * apenas leem arquivos e devolvem a resposta pronta; a integracao com o loop
 * acontece em epoll_loop.c via fila de conclusoes protegida por mutex.
 *
 * Sincronizacao: pthread_mutex/pthread_cond no Linux, CRITICAL_SECTION/event
 * no Windows. Sem bibliotecas externas.
 */

#include "http_server.h"

#include <stdlib.h>
#include <string.h>

#ifdef _WIN32
#include <windows.h>
#define HTTP_THREAD_RETURN DWORD
#define HTTP_THREAD_CALL WINAPI
#define HTTP_THREAD_SUCCESS ((DWORD)0)
typedef CRITICAL_SECTION pool_mutex_t;
typedef HANDLE pool_cond_t;
typedef HANDLE pool_thread_t;
#else
#include <pthread.h>
#define HTTP_THREAD_RETURN void *
#define HTTP_THREAD_CALL
#define HTTP_THREAD_SUCCESS NULL
typedef pthread_mutex_t pool_mutex_t;
typedef pthread_cond_t pool_cond_t;
typedef pthread_t pool_thread_t;
#endif

typedef struct task_node {
    http_task_fn function;
    void *argument;
    struct task_node *next;
} task_node_t;

struct http_worker_pool {
    pool_mutex_t lock;
    pool_cond_t wake;
    pool_thread_t *threads;
    size_t thread_count;
    task_node_t *head;
    task_node_t *tail;
    size_t pending;
    int stop;
};

static void mutex_init(pool_mutex_t *mutex)
{
#ifdef _WIN32
    InitializeCriticalSection(mutex);
#else
    (void)pthread_mutex_init(mutex, NULL);
#endif
}

static void mutex_lock(pool_mutex_t *mutex)
{
#ifdef _WIN32
    EnterCriticalSection(mutex);
#else
    (void)pthread_mutex_lock(mutex);
#endif
}

static void mutex_unlock(pool_mutex_t *mutex)
{
#ifdef _WIN32
    LeaveCriticalSection(mutex);
#else
    (void)pthread_mutex_unlock(mutex);
#endif
}

static void mutex_destroy(pool_mutex_t *mutex)
{
#ifdef _WIN32
    DeleteCriticalSection(mutex);
#else
    (void)pthread_mutex_destroy(mutex);
#endif
}

static void cond_init(pool_cond_t *cond)
{
#ifdef _WIN32
    *cond = CreateEvent(NULL, FALSE, FALSE, NULL);
#else
    (void)pthread_cond_init(cond, NULL);
#endif
}

static void cond_signal_one(pool_cond_t *cond)
{
#ifdef _WIN32
    (void)SetEvent(*cond);
#else
    (void)pthread_cond_signal(cond);
#endif
}

static void cond_destroy(pool_cond_t *cond)
{
#ifdef _WIN32
    if (*cond != NULL) {
        (void)CloseHandle(*cond);
    }
#else
    (void)pthread_cond_destroy(cond);
#endif
}

/* Espera ate haver tarefa ou ordem de parada. Retorna 1 se deve encerrar. */
static int wait_for_work(http_worker_pool_t *pool)
{
#ifdef _WIN32
    int stop;
    int empty;

    mutex_lock(&pool->lock);
    stop = pool->stop;
    empty = pool->head == NULL;
    mutex_unlock(&pool->lock);
    if (stop || !empty) {
        return stop && empty;
    }
    (void)WaitForSingleObject(pool->wake, INFINITE);
    return 0;
#else
    int should_stop;

    mutex_lock(&pool->lock);
    while (pool->head == NULL && !pool->stop) {
        (void)pthread_cond_wait(&pool->wake, &pool->lock);
    }
    should_stop = pool->stop && pool->head == NULL;
    mutex_unlock(&pool->lock);
    return should_stop;
#endif
}

static HTTP_THREAD_RETURN HTTP_THREAD_CALL worker_main(void *argument)
{
    http_worker_pool_t *pool = (http_worker_pool_t *)argument;

    for (;;) {
        task_node_t *task;

        if (wait_for_work(pool)) {
            break;
        }
        mutex_lock(&pool->lock);
        task = pool->head;
        if (task != NULL) {
            pool->head = task->next;
            if (pool->head == NULL) {
                pool->tail = NULL;
            }
            --pool->pending;
        }
        mutex_unlock(&pool->lock);
        if (task == NULL) {
            continue;
        }
        task->function(task->argument);
        free(task);
    }
    return HTTP_THREAD_SUCCESS;
}

http_worker_pool_t *worker_pool_create(size_t threads)
{
    http_worker_pool_t *pool;
    size_t i;

    if (threads == 0u) {
        threads = 1u;
    }
    pool = (http_worker_pool_t *)calloc(1, sizeof(*pool));
    if (pool == NULL) {
        return NULL;
    }
    pool->threads = (pool_thread_t *)calloc(threads, sizeof(*pool->threads));
    if (pool->threads == NULL) {
        free(pool);
        return NULL;
    }
    mutex_init(&pool->lock);
    cond_init(&pool->wake);
    for (i = 0; i < threads; ++i) {
#ifdef _WIN32
        pool->threads[i] = CreateThread(NULL, 0, worker_main, pool, 0, NULL);
        if (pool->threads[i] == NULL) {
            break;
        }
#else
        if (pthread_create(&pool->threads[i], NULL, worker_main, pool) != 0) {
            break;
        }
#endif
    }
    pool->thread_count = i;
    if (pool->thread_count == 0u) {
        cond_destroy(&pool->wake);
        mutex_destroy(&pool->lock);
        free(pool->threads);
        free(pool);
        return NULL;
    }
    return pool;
}

int worker_pool_submit(http_worker_pool_t *pool, http_task_fn function,
                       void *argument)
{
    task_node_t *task;

    if (pool == NULL || function == NULL) {
        return -1;
    }
    task = (task_node_t *)malloc(sizeof(*task));
    if (task == NULL) {
        return -1;
    }
    task->function = function;
    task->argument = argument;
    task->next = NULL;
    mutex_lock(&pool->lock);
    if (pool->stop) {
        mutex_unlock(&pool->lock);
        free(task);
        return -1;
    }
    if (pool->tail != NULL) {
        pool->tail->next = task;
    } else {
        pool->head = task;
    }
    pool->tail = task;
    ++pool->pending;
    mutex_unlock(&pool->lock);
    cond_signal_one(&pool->wake);
    return 0;
}

void worker_pool_destroy(http_worker_pool_t *pool)
{
    size_t i;

    if (pool == NULL) {
        return;
    }
    mutex_lock(&pool->lock);
    pool->stop = 1;
    mutex_unlock(&pool->lock);
    for (i = 0; i < pool->thread_count; ++i) {
        cond_signal_one(&pool->wake);
    }
    for (i = 0; i < pool->thread_count; ++i) {
#ifdef _WIN32
        (void)WaitForSingleObject(pool->threads[i], INFINITE);
        (void)CloseHandle(pool->threads[i]);
#else
        (void)pthread_join(pool->threads[i], NULL);
#endif
    }
    /* As threads esvaziam a fila antes de sair; esta e uma rede de seguranca. */
    mutex_lock(&pool->lock);
    while (pool->head != NULL) {
        task_node_t *task = pool->head;
        pool->head = task->next;
        free(task);
    }
    pool->tail = NULL;
    mutex_unlock(&pool->lock);
    cond_destroy(&pool->wake);
    mutex_destroy(&pool->lock);
    free(pool->threads);
    free(pool);
}

size_t worker_pool_thread_count(const http_worker_pool_t *pool)
{
    return pool == NULL ? 0u : pool->thread_count;
}
