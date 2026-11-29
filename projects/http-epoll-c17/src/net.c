/*
 * Camada de redes: configuracao de socket (SO_REUSEADDR + nao bloqueante),
 * aceite, leitura/escrita e fechamento.
 *
 * A API esconde as diferencas entre POSIX (int/errno) e Winsock
 * (SOCKET/WSAGetLastError). O loop de eventos em epoll_loop.c usa apenas as
 * funcoes declaradas em http_server.h, portanto nao contem #ifdef de socket.
 */

/* Necessario para que o MinGW declare getaddrinfo()/freeaddrinfo(). */
#if defined(_WIN32) && !defined(_WIN32_WINNT)
#define _WIN32_WINNT 0x0501
#endif

#include "http_server.h"

#include <limits.h>
#include <stdio.h>
#include <string.h>

#ifdef __linux__
#include <errno.h>
#include <fcntl.h>
#include <netdb.h>
#include <netinet/in.h>
#include <sys/socket.h>
#include <sys/types.h>
#include <unistd.h>
typedef socklen_t net_socklen_t;
#else
#include <winsock2.h>
#include <ws2tcpip.h>
typedef int net_socklen_t;
#endif

int net_init(void)
{
#ifdef __linux__
    return 0;
#else
    WSADATA data;
    WORD version = MAKEWORD(2, 2);

    if (WSAStartup(version, &data) != 0) {
        return -1;
    }
    return 0;
#endif
}

void net_shutdown(void)
{
#ifndef __linux__
    (void)WSACleanup();
#endif
}

int net_set_nonblocking(http_fd_t fd)
{
    if (fd == HTTP_FD_NONE) {
        return -1;
    }
#ifdef __linux__
    {
        int flags = fcntl((int)fd, F_GETFL, 0);
        if (flags < 0 || fcntl((int)fd, F_SETFL, flags | O_NONBLOCK) < 0) {
            return -1;
        }
    }
#else
    {
        u_long mode = 1;
        if (ioctlsocket((SOCKET)fd, FIONBIO, &mode) != 0) {
            return -1;
        }
    }
#endif
    return 0;
}

int net_listen(const char *addr, uint16_t port, int backlog, http_fd_t *out_fd)
{
    struct addrinfo hints;
    struct addrinfo *result = NULL;
    char port_text[16];
    http_fd_t fd = HTTP_FD_NONE;
    int yes = 1;
    int status = -1;

    if (out_fd == NULL) {
        return -1;
    }
    *out_fd = HTTP_FD_NONE;
    (void)snprintf(port_text, sizeof(port_text), "%u", (unsigned)port);
    memset(&hints, 0, sizeof(hints));
    hints.ai_family = AF_INET;
    hints.ai_socktype = SOCK_STREAM;
    hints.ai_flags = AI_PASSIVE;

    if (getaddrinfo((addr != NULL && addr[0] != '\0') ? addr : NULL,
                    port_text, &hints, &result) != 0) {
        return -1;
    }
#ifdef __linux__
    fd = (http_fd_t)socket(result->ai_family, result->ai_socktype,
                           result->ai_protocol);
    if (fd != HTTP_FD_NONE &&
        setsockopt((int)fd, SOL_SOCKET, SO_REUSEADDR, &yes,
                   sizeof(yes)) == 0 &&
        bind((int)fd, result->ai_addr,
             (net_socklen_t)result->ai_addrlen) == 0 &&
        listen((int)fd, backlog) == 0 &&
        net_set_nonblocking(fd) == 0) {
        status = 0;
    }
#else
    fd = (http_fd_t)socket(result->ai_family, result->ai_socktype,
                           result->ai_protocol);
    if (fd != HTTP_FD_NONE &&
        setsockopt((SOCKET)fd, SOL_SOCKET, SO_REUSEADDR, (const char *)&yes,
                   sizeof(yes)) == 0 &&
        bind((SOCKET)fd, result->ai_addr,
             (net_socklen_t)result->ai_addrlen) == 0 &&
        listen((SOCKET)fd, backlog) == 0 &&
        net_set_nonblocking(fd) == 0) {
        status = 0;
    }
#endif
    if (status != 0) {
        if (fd != HTTP_FD_NONE) {
            net_close(fd);
        }
        fd = HTTP_FD_NONE;
    }
    freeaddrinfo(result);
    *out_fd = fd;
    return status;
}

http_fd_t net_accept(http_fd_t listener)
{
    if (listener == HTTP_FD_NONE) {
        return HTTP_FD_NONE;
    }
#ifdef __linux__
    return (http_fd_t)accept((int)listener, NULL, NULL);
#else
    return (http_fd_t)accept((SOCKET)listener, NULL, NULL);
#endif
}

long net_recv(http_fd_t fd, void *buf, size_t len)
{
    if (fd == HTTP_FD_NONE || buf == NULL || len == 0u) {
        return -1L;
    }
#ifdef __linux__
    return (long)recv((int)fd, buf, len, 0);
#else
    if (len > (size_t)INT_MAX) {
        len = (size_t)INT_MAX;
    }
    return (long)recv((SOCKET)fd, (char *)buf, (int)len, 0);
#endif
}

long net_send(http_fd_t fd, const void *buf, size_t len)
{
    if (fd == HTTP_FD_NONE || buf == NULL || len == 0u) {
        return -1L;
    }
#ifdef __linux__
    return (long)send((int)fd, buf, len, 0);
#else
    if (len > (size_t)INT_MAX) {
        len = (size_t)INT_MAX;
    }
    return (long)send((SOCKET)fd, (const char *)buf, (int)len, 0);
#endif
}

void net_close(http_fd_t fd)
{
    if (fd == HTTP_FD_NONE) {
        return;
    }
#ifdef __linux__
    (void)close((int)fd);
#else
    (void)closesocket((SOCKET)fd);
#endif
}

int net_error_again(void)
{
#ifdef __linux__
    int err = errno;
    return err == EAGAIN || err == EWOULDBLOCK || err == EINTR;
#else
    int err = WSAGetLastError();
    return err == WSAEWOULDBLOCK || err == WSAEINTR;
#endif
}

int net_error_intr(void)
{
#ifdef __linux__
    return errno == EINTR;
#else
    return WSAGetLastError() == WSAEINTR;
#endif
}
