/* Autograd: operações diferenciáveis e retropropagação em ordem topológica. */

#include "tensor.h"

#include <math.h>
#include <stdio.h>
#include <stdlib.h>

static void *xmalloc(size_t bytes)
{
    void *ptr = malloc(bytes);
    if (ptr == NULL) {
        fprintf(stderr, "erro: memória insuficiente\n");
        exit(1);
    }
    return ptr;
}

static void die(const char *mensagem)
{
    fprintf(stderr, "erro: %s\n", mensagem);
    exit(1);
}

static void check_same_shape(const Tensor *a, const Tensor *b)
{
    if (a->rows != b->rows || a->cols != b->cols) {
        die("operacao exige tensores de mesmo formato");
    }
}

/* Cria um nó e já registra as arestas (índices dos nós produtores). */
static Op *make_op(Graph *graph, OpKind kind, Tensor *a, Tensor *b, Tensor *out)
{
    Op *op = (Op *)xmalloc(sizeof(*op));
    op->id = (int)graph->nnodes;
    op->kind = kind;
    op->a = a;
    op->b = b;
    op->out = out;
    op->cache = NULL;
    op->dep[0] = (a != NULL && a->producer != NULL) ? a->producer->id : -1;
    op->dep[1] = (b != NULL && b->producer != NULL) ? b->producer->id : -1;
    out->producer = op;
    if (graph->nnodes == graph->capnodes) {
        size_t nova = graph->capnodes == 0 ? 16 : graph->capnodes * 2;
        Op **tmp = (Op **)realloc(graph->nodes, nova * sizeof(Op *));
        if (tmp == NULL) {
            die("memória insuficiente ao registrar nó do grafo");
        }
        graph->nodes = tmp;
        graph->capnodes = nova;
    }
    graph->nodes[graph->nnodes++] = op;
    return op;
}

static Tensor *make_output(Graph *graph, size_t rows, size_t cols)
{
    return Tensor_create(graph, rows, cols, 1);
}

Tensor *Tensor_add(Graph *graph, Tensor *a, Tensor *b)
{
    Tensor *out;
    size_t i;
    check_same_shape(a, b);
    out = make_output(graph, a->rows, a->cols);
    for (i = 0; i < out->size; i++) {
        out->data[i] = a->data[i] + b->data[i];
    }
    (void)make_op(graph, OP_ADD, a, b, out);
    return out;
}

Tensor *Tensor_mul(Graph *graph, Tensor *a, Tensor *b)
{
    Tensor *out;
    size_t i;
    check_same_shape(a, b);
    out = make_output(graph, a->rows, a->cols);
    for (i = 0; i < out->size; i++) {
        out->data[i] = a->data[i] * b->data[i];
    }
    (void)make_op(graph, OP_MUL, a, b, out);
    return out;
}

Tensor *Tensor_matmul(Graph *graph, Tensor *a, Tensor *b)
{
    Tensor *out;
    size_t i, j, k;
    if (a->cols != b->rows) {
        die("matmul: colunas de A != linhas de B");
    }
    out = make_output(graph, a->rows, b->cols);
    for (i = 0; i < a->rows; i++) {
        for (j = 0; j < b->cols; j++) {
            double soma = 0.0;
            for (k = 0; k < a->cols; k++) {
                soma += a->data[i * a->cols + k] * b->data[k * b->cols + j];
            }
            out->data[i * out->cols + j] = soma;
        }
    }
    (void)make_op(graph, OP_MATMUL, a, b, out);
    return out;
}

Tensor *Tensor_transpose(Graph *graph, Tensor *a)
{
    Tensor *out = make_output(graph, a->cols, a->rows);
    size_t i, j;
    for (i = 0; i < a->rows; i++) {
        for (j = 0; j < a->cols; j++) {
            out->data[j * out->cols + i] = a->data[i * a->cols + j];
        }
    }
    (void)make_op(graph, OP_TRANSPOSE, a, NULL, out);
    return out;
}

Tensor *Tensor_relu(Graph *graph, Tensor *a)
{
    Tensor *out = make_output(graph, a->rows, a->cols);
    size_t i;
    for (i = 0; i < a->size; i++) {
        out->data[i] = a->data[i] > 0.0 ? a->data[i] : 0.0;
    }
    (void)make_op(graph, OP_RELU, a, NULL, out);
    return out;
}

/* Softmax por linha, estável: subtrai o máximo da linha. */
Tensor *Tensor_softmax(Graph *graph, Tensor *a)
{
    Tensor *out = make_output(graph, a->rows, a->cols);
    Op *op;
    size_t r, c;
    op = make_op(graph, OP_SOFTMAX, a, NULL, out);
    op->cache = (double *)xmalloc(a->size * sizeof(double));
    for (r = 0; r < a->rows; r++) {
        double maximo = a->data[r * a->cols];
        double soma = 0.0;
        for (c = 1; c < a->cols; c++) {
            double valor = a->data[r * a->cols + c];
            if (valor > maximo) {
                maximo = valor;
            }
        }
        for (c = 0; c < a->cols; c++) {
            double e = exp(a->data[r * a->cols + c] - maximo);
            out->data[r * a->cols + c] = e;
            soma += e;
        }
        for (c = 0; c < a->cols; c++) {
            double p = out->data[r * a->cols + c] / soma;
            out->data[r * a->cols + c] = p;
            op->cache[r * a->cols + c] = p;
        }
    }
    return out;
}

/* LayerNorm por linha: y = (x - media) / sqrt(variancia + eps). */
Tensor *Tensor_layernorm(Graph *graph, Tensor *a, double eps)
{
    Tensor *out = make_output(graph, a->rows, a->cols);
    Op *op;
    size_t r, c;
    op = make_op(graph, OP_LAYERNORM, a, NULL, out);
    op->cache = (double *)xmalloc(2 * a->rows * sizeof(double));
    for (r = 0; r < a->rows; r++) {
        double media = 0.0;
        double var = 0.0;
        double inv;
        for (c = 0; c < a->cols; c++) {
            media += a->data[r * a->cols + c];
        }
        media /= (double)a->cols;
        for (c = 0; c < a->cols; c++) {
            double d = a->data[r * a->cols + c] - media;
            var += d * d;
        }
        var /= (double)a->cols;
        inv = 1.0 / sqrt(var + eps);
        op->cache[2 * r] = media;
        op->cache[2 * r + 1] = inv;
        for (c = 0; c < a->cols; c++) {
            out->data[r * a->cols + c] =
                (a->data[r * a->cols + c] - media) * inv;
        }
    }
    return out;
}

/* ---------------------- Retropropagação ---------------------- */

static void backward_add(const Op *op)
{
    size_t i;
    for (i = 0; i < op->out->size; i++) {
        op->a->grad[i] += op->out->grad[i];
        op->b->grad[i] += op->out->grad[i];
    }
}

static void backward_mul(const Op *op)
{
    size_t i;
    for (i = 0; i < op->out->size; i++) {
        op->a->grad[i] += op->out->grad[i] * op->b->data[i];
        op->b->grad[i] += op->out->grad[i] * op->a->data[i];
    }
}

static void backward_matmul(const Op *op)
{
    const Tensor *a = op->a;
    const Tensor *b = op->b;
    const Tensor *g = op->out;
    size_t i, j, k;

    /* dA = dOut @ B^T : dA[i][j] = soma_p dOut[i][p] * B[j][p] */
    for (i = 0; i < a->rows; i++) {
        for (j = 0; j < a->cols; j++) {
            double soma = 0.0;
            for (k = 0; k < g->cols; k++) {
                soma += g->grad[i * g->cols + k] * b->data[j * b->cols + k];
            }
            a->grad[i * a->cols + j] += soma;
        }
    }
    /* dB = A^T @ dOut */
    for (j = 0; j < b->rows; j++) {
        for (k = 0; k < b->cols; k++) {
            double soma = 0.0;
            for (i = 0; i < a->rows; i++) {
                soma += a->data[i * a->cols + j] * g->grad[i * g->cols + k];
            }
            b->grad[j * b->cols + k] += soma;
        }
    }
}

static void backward_transpose(const Op *op)
{
    size_t i, j;
    for (i = 0; i < op->a->rows; i++) {
        for (j = 0; j < op->a->cols; j++) {
            op->a->grad[i * op->a->cols + j] +=
                op->out->grad[j * op->out->cols + i];
        }
    }
}

static void backward_relu(const Op *op)
{
    size_t i;
    for (i = 0; i < op->out->size; i++) {
        if (op->a->data[i] > 0.0) {
            op->a->grad[i] += op->out->grad[i];
        }
    }
}

static void backward_softmax(const Op *op)
{
    size_t r, c;
    for (r = 0; r < op->a->rows; r++) {
        double soma = 0.0;
        for (c = 0; c < op->a->cols; c++) {
            soma += op->out->grad[r * op->a->cols + c] *
                    op->cache[r * op->a->cols + c];
        }
        for (c = 0; c < op->a->cols; c++) {
            double p = op->cache[r * op->a->cols + c];
            op->a->grad[r * op->a->cols + c] +=
                p * (op->out->grad[r * op->a->cols + c] - soma);
        }
    }
}

static void backward_layernorm(const Op *op)
{
    const Tensor *a = op->a;
    size_t r, c;
    double n = (double)a->cols;
    for (r = 0; r < a->rows; r++) {
        double media = op->cache[2 * r];
        double inv = op->cache[2 * r + 1];
        double soma_g = 0.0;
        double soma_gx = 0.0;
        for (c = 0; c < a->cols; c++) {
            double xhat = (a->data[r * a->cols + c] - media) * inv;
            double g = op->out->grad[r * a->cols + c];
            soma_g += g;
            soma_gx += g * xhat;
        }
        for (c = 0; c < a->cols; c++) {
            double xhat = (a->data[r * a->cols + c] - media) * inv;
            double g = op->out->grad[r * a->cols + c];
            a->grad[r * a->cols + c] +=
                inv / n * (n * g - soma_g - xhat * soma_gx);
        }
    }
}

static void backward_node(const Op *op)
{
    switch (op->kind) {
    case OP_ADD:       backward_add(op); break;
    case OP_MUL:       backward_mul(op); break;
    case OP_MATMUL:    backward_matmul(op); break;
    case OP_TRANSPOSE: backward_transpose(op); break;
    case OP_RELU:      backward_relu(op); break;
    case OP_SOFTMAX:   backward_softmax(op); break;
    case OP_LAYERNORM: backward_layernorm(op); break;
    default:           die("tipo de operação desconhecido"); break;
    }
}

void Graph_backward(Graph *graph, Tensor *out)
{
    size_t n = graph->nnodes;
    size_t i, j, k, contador = 0;
    int *indeg;
    int *feito;
    size_t *ordem;
    int semente = 1;

    for (i = 0; i < out->size; i++) {
        if (out->grad[i] != 0.0) {
            semente = 0;
            break;
        }
    }
    if (semente) {
        for (i = 0; i < out->size; i++) {
            out->grad[i] = 1.0;
        }
    }
    if (n == 0) {
        return;
    }

    /* Kahn: ordem topológica dos nós produtores -> consumidores. */
    indeg = (int *)xmalloc(n * sizeof(int));
    feito = (int *)xmalloc(n * sizeof(int));
    ordem = (size_t *)xmalloc(n * sizeof(size_t));
    for (i = 0; i < n; i++) {
        indeg[i] = 0;
        feito[i] = 0;
    }
    for (i = 0; i < n; i++) {
        for (k = 0; k < 2; k++) {
            if (graph->nodes[i]->dep[k] >= 0) {
                indeg[i]++;
            }
        }
    }
    while (contador < n) {
        int progresso = 0;
        for (i = 0; i < n; i++) {
            if (!feito[i] && indeg[i] == 0) {
                feito[i] = 1;
                ordem[contador++] = i;
                progresso = 1;
                for (j = 0; j < n; j++) {
                    if (!feito[j]) {
                        for (k = 0; k < 2; k++) {
                            if (graph->nodes[j]->dep[k] == (int)i) {
                                indeg[j]--;
                            }
                        }
                    }
                }
            }
        }
        if (!progresso) {
            die("grafo com ciclo: ordem topológica impossível");
        }
    }

    /* A retropropagação vai do consumidor para o produtor. */
    for (i = contador; i > 0; i--) {
        backward_node(graph->nodes[ordem[i - 1]]);
    }
    free(indeg);
    free(feito);
    free(ordem);
}
