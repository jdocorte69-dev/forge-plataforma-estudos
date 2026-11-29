#ifndef TENSOR_TRANSFORMER_TENSOR_H
#define TENSOR_TRANSFORMER_TENSOR_H

/*
 * Motor de tensores + autograd + atenção + amostragem em C11 puro.
 * GCC 6.3.0 (MinGW) não tem -std=c17: usamos apenas o subconjunto C11.
 *
 * O grafo é explícito: cada operação cria um nó (Op) que aponta para suas
 * entradas; cada Tensor guarda o nó que o produziu. A retropropagação
 * percorre os nós em ordem topológica inversa (Kahn) e acumula em ->grad.
 */

#include <stddef.h>

typedef struct Op Op;

typedef struct Tensor {
    size_t rows;            /* linhas */
    size_t cols;            /* colunas */
    size_t size;            /* rows * cols (número de escalares) */
    double *data;           /* valores (row-major) */
    double *grad;           /* gradiente acumulado (row-major) */
    Op *producer;           /* nó do grafo que gerou o tensor; NULL = folha */
    int requires_grad;      /* 1 = participa do autograd */
} Tensor;

typedef enum {
    OP_ADD = 0,
    OP_MUL,
    OP_MATMUL,
    OP_TRANSPOSE,
    OP_RELU,
    OP_SOFTMAX,
    OP_LAYERNORM
} OpKind;

struct Op {
    int id;                 /* índice no vetor Graph.nodes */
    OpKind kind;            /* tipo da operação */
    Tensor *a;              /* primeira entrada */
    Tensor *b;              /* segunda entrada (NULL nas unárias) */
    Tensor *out;            /* saída */
    double *cache;          /* softmax: probas; layernorm: média/desvio */
    int dep[2];             /* id dos nós produtores das entradas, -1 = folha */
};

typedef struct Graph {
    Tensor **tensors;       /* todos os tensores alocados (o grafo os possui) */
    size_t ntensors;
    size_t captensors;
    Op **nodes;             /* nós em ordem de criação (já topológica) */
    size_t nnodes;
    size_t capnodes;
} Graph;

/* ---------- Grafo e tensores (src/tensor.c) ---------- */

Graph *Graph_create(void);
void Graph_destroy(Graph *graph);

Tensor *Tensor_create(Graph *graph, size_t rows, size_t cols, int requires_grad);
/* Converte "1,2;3,4" em Tensor 2x2. Retorna NULL se o texto for inválido. */
Tensor *Tensor_from_string(Graph *graph, const char *text);
void Tensor_zero(Tensor *tensor);
void Tensor_zero_grad(Tensor *tensor);
void Tensor_set(Tensor *tensor, size_t row, size_t col, double value);
double Tensor_get(const Tensor *tensor, size_t row, size_t col);
void Tensor_print(const Tensor *tensor, const char *label);

/* ---------- Autograd (src/autograd.c) ---------- */

Tensor *Tensor_add(Graph *graph, Tensor *a, Tensor *b);
Tensor *Tensor_mul(Graph *graph, Tensor *a, Tensor *b);
Tensor *Tensor_matmul(Graph *graph, Tensor *a, Tensor *b);
Tensor *Tensor_transpose(Graph *graph, Tensor *a);
Tensor *Tensor_relu(Graph *graph, Tensor *a);
Tensor *Tensor_softmax(Graph *graph, Tensor *a);
Tensor *Tensor_layernorm(Graph *graph, Tensor *a, double eps);

/* Se out->grad estiver zerado, usa semente de uns. Depois acumula em ordem
 * topológica reversa. */
void Graph_backward(Graph *graph, Tensor *out);

/* ---------- Camadas (src/nn_layers.c) ---------- */

typedef struct Linear {
    Tensor *weight;         /* in x out */
    Tensor *bias;           /* 1 x out */
    size_t in_features;
    size_t out_features;
} Linear;

Linear *Linear_create(Graph *graph, size_t in_features, size_t out_features);
Tensor *Linear_forward(Graph *graph, Linear *layer, Tensor *x);
Tensor *LayerNorm_forward(Graph *graph, Tensor *x, double eps);
Tensor *ReLU_forward(Graph *graph, Tensor *x);
Tensor *Softmax_forward(Graph *graph, Tensor *x);

/* ---------- Atenção (src/attention.c) ---------- */

typedef struct Attention {
    size_t d_model;
    size_t d_k;
    Tensor *wq;
    Tensor *wk;
    Tensor *wv;
} Attention;

Attention *Attention_create(Graph *graph, size_t d_model, size_t d_k);
/* x: tokens x d_model; retorna tokens x d_k. */
Tensor *Attention_forward(Graph *graph, Attention *att, Tensor *x);

/* Q: tokens x d_k, K: tokens x d_k, V: tokens x d_v.
 * weights (tokens x tokens) é opcional (pode ser NULL). */
Tensor *Attention_scaled_dot_product(Graph *graph, Tensor *q, Tensor *k,
                                     Tensor *v, Tensor **weights);

/* ---------- Amostragem (src/generate.c) ---------- */

typedef struct SamplingConfig {
    double temperature;     /* > 0; quanto menor, mais concentrado */
    size_t top_k;           /* 0 = sem corte */
    double top_p;           /* 1.0 = sem nucleus */
    unsigned int seed;      /* semente do xorshift32 (determinístico) */
} SamplingConfig;

/* Retorna o índice do token amostrado. Determinístico para a mesma semente. */
size_t Sampling_sample(const double *logits, size_t count,
                       const SamplingConfig *config);

#endif
