/* Tensores e grafo: alocação, conversão texts<->matriz, ordenação e limpeza. */

#include "tensor.h"

#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static void *xmalloc(size_t bytes)
{
    void *ptr = malloc(bytes);
    if (ptr == NULL) {
        fprintf(stderr, "erro: memória insuficiente (%lu bytes)\n",
                (unsigned long)bytes);
        exit(1);
    }
    return ptr;
}

static void *xrealloc(void *ptr, size_t bytes)
{
    void *novo = realloc(ptr, bytes);
    if (novo == NULL) {
        fprintf(stderr, "erro: memória insuficiente no realloc\n");
        exit(1);
    }
    return novo;
}

Graph *Graph_create(void)
{
    Graph *graph = (Graph *)xmalloc(sizeof(*graph));
    graph->tensors = NULL;
    graph->ntensors = 0;
    graph->captensors = 0;
    graph->nodes = NULL;
    graph->nnodes = 0;
    graph->capnodes = 0;
    return graph;
}

void Graph_destroy(Graph *graph)
{
    size_t i;
    if (graph == NULL) {
        return;
    }
    for (i = 0; i < graph->nnodes; i++) {
        free(graph->nodes[i]->cache);
        free(graph->nodes[i]);
    }
    free(graph->nodes);
    for (i = 0; i < graph->ntensors; i++) {
        free(graph->tensors[i]->data);
        free(graph->tensors[i]->grad);
        free(graph->tensors[i]);
    }
    free(graph->tensors);
    free(graph);
}

Tensor *Tensor_create(Graph *graph, size_t rows, size_t cols, int requires_grad)
{
    Tensor *tensor;
    size_t i;

    if (rows == 0 || cols == 0) {
        fprintf(stderr, "erro: tensor precisa ter linhas e colunas > 0\n");
        exit(1);
    }
    tensor = (Tensor *)xmalloc(sizeof(*tensor));
    tensor->rows = rows;
    tensor->cols = cols;
    tensor->size = rows * cols;
    tensor->data = (double *)xmalloc(tensor->size * sizeof(double));
    tensor->grad = (double *)xmalloc(tensor->size * sizeof(double));
    tensor->producer = NULL;
    tensor->requires_grad = requires_grad;
    for (i = 0; i < tensor->size; i++) {
        tensor->data[i] = 0.0;
        tensor->grad[i] = 0.0;
    }
    if (graph->ntensors == graph->captensors) {
        graph->captensors = graph->captensors == 0 ? 16 : graph->captensors * 2;
        graph->tensors = (Tensor **)xrealloc(graph->tensors,
                                             graph->captensors * sizeof(Tensor *));
    }
    graph->tensors[graph->ntensors++] = tensor;
    return tensor;
}

void Tensor_zero(Tensor *tensor)
{
    size_t i;
    for (i = 0; i < tensor->size; i++) {
        tensor->data[i] = 0.0;
    }
}

void Tensor_zero_grad(Tensor *tensor)
{
    size_t i;
    for (i = 0; i < tensor->size; i++) {
        tensor->grad[i] = 0.0;
    }
}

void Tensor_set(Tensor *tensor, size_t row, size_t col, double value)
{
    if (row >= tensor->rows || col >= tensor->cols) {
        fprintf(stderr, "erro: índice (%lu,%lu) fora do tensor %lux%lu\n",
                (unsigned long)row, (unsigned long)col,
                (unsigned long)tensor->rows, (unsigned long)tensor->cols);
        exit(1);
    }
    tensor->data[row * tensor->cols + col] = value;
}

double Tensor_get(const Tensor *tensor, size_t row, size_t col)
{
    if (row >= tensor->rows || col >= tensor->cols) {
        fprintf(stderr, "erro: índice (%lu,%lu) fora do tensor %lux%lu\n",
                (unsigned long)row, (unsigned long)col,
                (unsigned long)tensor->rows, (unsigned long)tensor->cols);
        exit(1);
    }
    return tensor->data[row * tensor->cols + col];
}

void Tensor_print(const Tensor *tensor, const char *label)
{
    size_t i;
    printf("%s %lu %lu", label, (unsigned long)tensor->rows,
           (unsigned long)tensor->cols);
    for (i = 0; i < tensor->size; i++) {
        printf(" %.10g", tensor->data[i]);
    }
    printf("\n");
}

Tensor *Tensor_from_string(Graph *graph, const char *text)
{
    size_t rows = 1;
    size_t cols = 0;
    size_t row, col;
    const char *p;
    char *end;
    Tensor *tensor;

    if (text == NULL || *text == '\0') {
        return NULL;
    }

    /* Primeira passada: forma da matriz ("1,2;3,4" => 2x2). */
    for (p = text; *p != '\0'; p++) {
        if (*p == ';') {
            rows++;
        }
    }
    for (p = text; *p != '\0' && *p != ';'; p++) {
        if (*p == ',') {
            cols++;
        }
    }
    cols++;

    tensor = Tensor_create(graph, rows, cols, 1);

    /* Segunda passada: números, separadores e retangularidade. */
    p = text;
    for (row = 0; row < rows; row++) {
        for (col = 0; col < cols; col++) {
            while (isspace((unsigned char)*p)) {
                p++;
            }
            if (*p == '\0') {
                fprintf(stderr, "erro: matriz incompleta: '%s'\n", text);
                exit(1);
            }
            tensor->data[row * cols + col] = strtod(p, &end);
            if (end == p) {
                fprintf(stderr, "erro: número inválido em '%s'\n", text);
                exit(1);
            }
            p = end;
            while (isspace((unsigned char)*p)) {
                p++;
            }
            if (col + 1 < cols) {
                if (*p != ',') {
                    fprintf(stderr, "erro: esperava ',' em '%s'\n", text);
                    exit(1);
                }
                p++;
            } else if (row + 1 < rows) {
                if (*p != ';') {
                    fprintf(stderr, "erro: linhas com larguras diferentes em '%s'\n", text);
                    exit(1);
                }
                p++;
            } else if (*p != '\0') {
                fprintf(stderr, "erro: dados extras em '%s'\n", text);
                exit(1);
            }
        }
    }
    return tensor;
}
