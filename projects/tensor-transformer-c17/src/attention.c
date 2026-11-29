/* Self-attention escalonada: Attention(Q,K,V) = softmax(QK^T/sqrt(dk))V. */

#include "tensor.h"

#include <math.h>
#include <stdio.h>
#include <stdlib.h>

static void *malloc_check(size_t bytes)
{
    void *ptr = malloc(bytes);
    if (ptr == NULL) {
        fprintf(stderr, "erro: memória insuficiente ao criar atenção\n");
        exit(1);
    }
    return ptr;
}

Attention *Attention_create(Graph *graph, size_t d_model, size_t d_k)
{
    Attention *att = (Attention *)malloc_check(sizeof(*att));
    size_t i, j;

    att->d_model = d_model;
    att->d_k = d_k;
    att->wq = Tensor_create(graph, d_model, d_k, 1);
    att->wk = Tensor_create(graph, d_model, d_k, 1);
    att->wv = Tensor_create(graph, d_model, d_k, 1);

    /* Pesos pequenos e fixos: demo determinística, sem treinamento. */
    for (i = 0; i < d_model; i++) {
        for (j = 0; j < d_k; j++) {
            att->wq->data[i * d_k + j] = 0.30 * sin((double)(i + 1) + 0.7 * (double)(j + 1));
            att->wk->data[i * d_k + j] = 0.30 * cos((double)(i + 1) * 0.8 + (double)(j + 1));
            att->wv->data[i * d_k + j] = 0.25 * sin((double)(i + 1) * 1.3 - 0.5 * (double)(j + 1));
        }
    }
    return att;
}

Tensor *Attention_forward(Graph *graph, Attention *att, Tensor *x)
{
    Tensor *q, *k, *v;
    if (x->cols != att->d_model) {
        fprintf(stderr, "erro: atenção esperava d_model=%lu, recebeu %lu\n",
                (unsigned long)att->d_model, (unsigned long)x->cols);
        return NULL;
    }
    q = Tensor_matmul(graph, x, att->wq);
    k = Tensor_matmul(graph, x, att->wk);
    v = Tensor_matmul(graph, x, att->wv);
    return Attention_scaled_dot_product(graph, q, k, v, NULL);
}

Tensor *Attention_scaled_dot_product(Graph *graph, Tensor *q, Tensor *k,
                                     Tensor *v, Tensor **weights)
{
    Tensor *kt;
    Tensor *scores;
    Tensor *scale;
    Tensor *scaled;
    Tensor *prob;
    Tensor *out;
    double fator;
    size_t i, r, c;

    if (q->cols != k->cols || q->rows != k->rows || q->rows != v->rows) {
        fprintf(stderr, "erro: Q, K e V precisam do mesmo número de tokens e d_k\n");
        return NULL;
    }
    kt = Tensor_transpose(graph, k);
    scores = Tensor_matmul(graph, q, kt);
    fator = 1.0 / sqrt((double)q->cols);

    /* Tensor de escala com o mesmo formato de scores (mantém o autograd simples). */
    scale = Tensor_create(graph, scores->rows, scores->cols, 0);
    for (i = 0; i < scale->size; i++) {
        scale->data[i] = fator;
    }
    scaled = Tensor_mul(graph, scores, scale);
    prob = Tensor_softmax(graph, scaled);
    if (weights != NULL) {
        *weights = prob;
    }
    out = Tensor_matmul(graph, prob, v);

    /* Sanidade: cada linha das probabilidades soma 1 (evita cache corrompido). */
    for (r = 0; r < prob->rows; r++) {
        double soma = 0.0;
        for (c = 0; c < prob->cols; c++) {
            soma += prob->data[r * prob->cols + c];
        }
        if (fabs(soma - 1.0) > 1e-9) {
            fprintf(stderr, "erro: softmax da atenção não normalizou\n");
            return NULL;
        }
    }
    return out;
}
