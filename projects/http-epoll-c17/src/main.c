/*
 * Entrada CLI do servidor FORGE HTTP/1.1.
 *
 * Exemplo:
 *   http_server --addr 127.0.0.1 --port 8080 --workers 4 \
 *               --max-conn 1024 --timeout 30 --root ./public
 */

#include "http_server.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static void usage(const char *program)
{
    fprintf(stderr,
            "uso: %s [--addr HOST] [--port N] [--workers N] "
            "[--max-conn N] [--timeout S] [--root DIR]\n",
            program);
}

static int parse_number(const char *text, unsigned long *value)
{
    char *end = NULL;
    unsigned long parsed;

    if (text == NULL || text[0] == '\0') {
        return -1;
    }
    parsed = strtoul(text, &end, 10);
    if (end == NULL || *end != '\0') {
        return -1;
    }
    *value = parsed;
    return 0;
}

int main(int argc, char **argv)
{
    http_server_config_t config;
    unsigned long value;
    int i;

    http_server_config_default(&config);
    for (i = 1; i < argc; ++i) {
        const char *option = argv[i];
        const char *argument;

        if (i + 1 >= argc) {
            usage(argv[0]);
            return 2;
        }
        argument = argv[++i];
        if (strcmp(option, "--addr") == 0) {
            config.bind_addr = argument;
        } else if (strcmp(option, "--port") == 0) {
            if (parse_number(argument, &value) != 0 || value == 0u ||
                value > 65535u) {
                usage(argv[0]);
                return 2;
            }
            config.port = (uint16_t)value;
        } else if (strcmp(option, "--workers") == 0) {
            if (parse_number(argument, &value) != 0 || value == 0u) {
                usage(argv[0]);
                return 2;
            }
            config.worker_threads = (size_t)value;
        } else if (strcmp(option, "--max-conn") == 0) {
            if (parse_number(argument, &value) != 0 || value == 0u) {
                usage(argv[0]);
                return 2;
            }
            config.max_connections = (size_t)value;
        } else if (strcmp(option, "--timeout") == 0) {
            if (parse_number(argument, &value) != 0 || value == 0u) {
                usage(argv[0]);
                return 2;
            }
            config.idle_timeout_s = (unsigned)value;
        } else if (strcmp(option, "--root") == 0) {
            config.static_dir = argument;
        } else {
            usage(argv[0]);
            return 2;
        }
    }
    if (http_server_run(&config) != 0) {
        fprintf(stderr, "FALHA ao iniciar o servidor\n");
        return 1;
    }
    return 0;
}
