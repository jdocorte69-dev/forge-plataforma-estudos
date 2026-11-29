/* Camadas mínimas: Linear, LayerNorm, ReLU e Softmax sobre o autograd. */

#include "tensor.h"

#include <math.h>
#include <stdio.h>
#include <stdlib.h>

static void *malloc_check(size_t bytes)
{
    void *ptr = malloc(bytes);
    if (ptr == NULL) {
        fprintf(stderr, "erro: memória insuficiente ao criar camada\n");
        exit(1);
    }
    return ptr;
}

Linear *Linear_create(Graph *graph, size_t in_features, size_t out_features)
{
    Linear *layer = (Linear *)malloc_check(sizeof(*layer));
    size_t i, j;

    layer->in_features = in_features;
    layer->out_features = out_features;
    layer->weight = Tensor_create(graph, in_features, out_features, 1);
    layer->bias = Tensor_create(graph, 1, out_features, 1);

    /* Inicialização determinística: não é um modelo treinado. */
    for (i = 0; i < in_features; i++) {
        for (j = 0; j < out_features; j++) {
            layer->weight->data[i * out_features + j] =
                0.20 * sin((double)(i + 1) * 1.7 + (double)(j + 1) * 0.9);
        }
    }
    for (j = 0; j < out_features; j++) {
        layer->bias->data[j] = 0.05 * cos((double)(j + 1));
    }
    return layer;
}

Tensor *Linear_forward(Graph *graph, Linear *layer, Tensor *x)
{
    Tensor *proj;
    Tensor *ones;
    Tensor *bias_broadcast;
    size_t i;

    if (x->cols != layer->in_features) {
        fprintf(stderr, "erro: Linear esperava %lu entradas, recebeu %lu\n",
                (unsigned long)layer->in_features, (unsigned long)x->cols);
        return NULL;
    }
    proj = Tensor_matmul(graph, x, layer->weight);
    ones = Tensor_create(graph, x->rows, 1, 0);
    for (i = 0; i < ones->size; i++) {
        ones->data[i] = 1.0;
    }
    /* (tokens x 1) @ (1 x out) replica o viés para todas as linhas. */
    bias_broadcast = Tensor_matmul(graph, ones, layer->bias);
    return Tensor_add(graph, proj, bias_broadcast);
}

Tensor *LayerNorm_forward(Graph *graph, Tensor *x, double eps)
{
    return Tensor_layernorm(graph, x, eps);
}

Tensor *ReLU_forward(Graph *graph, Tensor *x)
{
    return Tensor_relu(graph, x);
}

Tensor *Softmax_forward(Graph *graph, Tensor *x)
{
    return Tensor_softmax(graph, x);
}
