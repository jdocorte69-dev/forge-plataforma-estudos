/* CLI de aceite: expõe o motor C para a suíte Python e demo do GPT minimalista. */

#include "tensor.h"

#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static void usage(void)
{
    printf("Uso: tensor_cli COMANDO [ARGUMENTOS]\n"
           "  create R C                  tensor zerado\n"
           "  add A B                     soma + gradientes\n"
           "  mul A B                     produto elemento a elemento + gradientes\n"
           "  matmul A B                  produto de matrizes + gradientes\n"
           "  relu A                      ReLU + gradiente\n"
           "  softmax A                   softmax por linha + gradiente\n"
           "  attention Q K V             atenção escalonada + pesos + gradientes\n"
           "  layers X                    LayerNorm->Linear->ReLU->Softmax\n"
           "  sample LOGITS K P T S       amostragem + repetição determinística\n"
           "  demo                        geração autoregressiva com pesos fixos\n"
           "Matrizes: \"1,2;3,4\" (linhas separadas por ';', colunas por ',').\n");
}

static size_t parse_size(const char *texto)
{
    char *fim;
    unsigned long valor;
    if (texto == NULL) {
        usage();
        exit(1);
    }
    valor = strtoul(texto, &fim, 10);
    if (fim == texto || *fim != '\0') {
        fprintf(stderr, "erro: inteiro inválido '%s'\n", texto);
        exit(1);
    }
    return (size_t)valor;
}

static double parse_double(const char *texto)
{
    char *fim;
    double valor;
    if (texto == NULL) {
        usage();
        exit(1);
    }
    valor = strtod(texto, &fim);
    if (fim == texto || *fim != '\0') {
        fprintf(stderr, "erro: real inválido '%s'\n", texto);
        exit(1);
    }
    return valor;
}

static Tensor *parse_tensor(Graph *graph, const char *texto)
{
    Tensor *tensor = Tensor_from_string(graph, texto);
    if (tensor == NULL) {
        fprintf(stderr, "erro: matriz inválida '%s'\n", texto == NULL ? "(nula)" : texto);
        exit(1);
    }
    return tensor;
}

static void print_grad(const Tensor *tensor, const char *rotulo)
{
    Tensor copia = *tensor;
    double *guardado = copia.data;
    copia.data = copia.grad;
    Tensor_print(&copia, rotulo);
    copia.data = guardado;
}

static int cmd_create(int argc, char **argv)
{
    Graph *graph;
    Tensor *tensor;
    if (argc != 4) {
        usage();
        return 1;
    }
    graph = Graph_create();
    tensor = Tensor_create(graph, parse_size(argv[2]), parse_size(argv[3]), 1);
    Tensor_print(tensor, "CREATE");
    print_grad(tensor, "GRAD_A");
    Graph_destroy(graph);
    return 0;
}

static int cmd_binary(const char *nome, int argc, char **argv)
{
    Graph *graph;
    Tensor *a, *b, *out;
    if (argc != 4) {
        usage();
        return 1;
    }
    graph = Graph_create();
    a = parse_tensor(graph, argv[2]);
    b = parse_tensor(graph, argv[3]);
    if (strcmp(nome, "add") == 0) {
        out = Tensor_add(graph, a, b);
    } else if (strcmp(nome, "mul") == 0) {
        out = Tensor_mul(graph, a, b);
    } else {
        out = Tensor_matmul(graph, a, b);
    }
    Graph_backward(graph, out);
    Tensor_print(out, "OUT");
    print_grad(a, "GRAD_A");
    print_grad(b, "GRAD_B");
    Graph_destroy(graph);
    return 0;
}

static int cmd_unary(const char *nome, int argc, char **argv)
{
    Graph *graph;
    Tensor *a, *out;
    if (argc != 3) {
        usage();
        return 1;
    }
    graph = Graph_create();
    a = parse_tensor(graph, argv[2]);
    out = strcmp(nome, "relu") == 0 ? Tensor_relu(graph, a) : Tensor_softmax(graph, a);
    Graph_backward(graph, out);
    Tensor_print(out, "OUT");
    print_grad(a, "GRAD_A");
    Graph_destroy(graph);
    return 0;
}

static int cmd_attention(int argc, char **argv)
{
    Graph *graph;
    Tensor *q, *k, *v, *pesos = NULL, *out;
    if (argc != 5) {
        usage();
        return 1;
    }
    graph = Graph_create();
    q = parse_tensor(graph, argv[2]);
    k = parse_tensor(graph, argv[3]);
    v = parse_tensor(graph, argv[4]);
    out = Attention_scaled_dot_product(graph, q, k, v, &pesos);
    if (out == NULL) {
        Graph_destroy(graph);
        return 1;
    }
    Graph_backward(graph, out);
    Tensor_print(out, "OUT");
    Tensor_print(pesos, "WEIGHTS");
    print_grad(q, "GRAD_Q");
    print_grad(k, "GRAD_K");
    print_grad(v, "GRAD_V");
    Graph_destroy(graph);
    return 0;
}

static int cmd_layers(int argc, char **argv)
{
    Graph *graph;
    Tensor *x, *h, *proj, *ativo, *out;
    Linear *linear;
    if (argc != 3) {
        usage();
        return 1;
    }
    graph = Graph_create();
    x = parse_tensor(graph, argv[2]);
    linear = Linear_create(graph, x->cols, 3);
    h = LayerNorm_forward(graph, x, 1e-5);
    proj = Linear_forward(graph, linear, h);
    ativo = ReLU_forward(graph, proj);
    out = Softmax_forward(graph, ativo);
    Graph_backward(graph, out);
    Tensor_print(linear->weight, "W");
    Tensor_print(linear->bias, "B");
    Tensor_print(out, "OUT");
    print_grad(x, "GRAD_X");
    print_grad(linear->weight, "GRAD_W");
    print_grad(linear->bias, "GRAD_B");
    Graph_destroy(graph);
    return 0;
}

static int cmd_sample(int argc, char **argv)
{
    Graph *graph;
    Tensor *logits_tensor;
    SamplingConfig cfg;
    size_t primeira, segunda;
    if (argc != 7) {
        usage();
        return 1;
    }
    graph = Graph_create();
    logits_tensor = parse_tensor(graph, argv[2]);
    if (logits_tensor->rows != 1) {
        fprintf(stderr, "erro: LOGITS deve ter uma linha\n");
        Graph_destroy(graph);
        return 1;
    }
    cfg.top_k = parse_size(argv[3]);
    cfg.top_p = parse_double(argv[4]);
    cfg.temperature = parse_double(argv[5]);
    cfg.seed = (unsigned int)parse_size(argv[6]);
    primeira = Sampling_sample(logits_tensor->data, logits_tensor->cols, &cfg);
    segunda = Sampling_sample(logits_tensor->data, logits_tensor->cols, &cfg);
    printf("TOKEN %lu\n", (unsigned long)primeira);
    printf("AGAIN %lu\n", (unsigned long)segunda);
    Graph_destroy(graph);
    return 0;
}

/* Demo: GPT minimalista = atenção + decodificador + amostragem.
 * Os pesos são fixos (não há treinamento): a sequência é determinística. */
static int cmd_demo(int argc, char **argv)
{
    Graph *graph;
    Attention *att;
    Linear *head;
    Tensor *embedding;
    size_t vocab = 8;
    size_t d_model = 4;
    size_t contexto[16];
    size_t ncontexto = 2;
    size_t passo;
    SamplingConfig cfg;

    if (argc != 2) {
        usage();
        return 1;
    }
    (void)argv;
    graph = Graph_create();
    att = Attention_create(graph, d_model, d_model);
    head = Linear_create(graph, d_model, vocab);
    embedding = Tensor_create(graph, vocab, d_model, 0);
    for (passo = 0; passo < vocab; passo++) {
        size_t j;
        for (j = 0; j < d_model; j++) {
            embedding->data[passo * d_model + j] =
                0.8 * sin((double)(passo + 1) * 0.9 + (double)(j + 1) * 1.1);
        }
    }
    contexto[0] = 0;
    contexto[1] = 1;

    cfg.temperature = 0.6;
    cfg.top_k = 3;
    cfg.top_p = 0.9;
    cfg.seed = 1234u;

    printf("DEMO gpt-minimalista (pesos fixos, sem treinamento)\n");
    for (passo = 0; passo < 8; passo++) {
        Tensor *x = Tensor_create(graph, ncontexto, d_model, 0);
        Tensor *ultimo = Tensor_create(graph, 1, d_model, 0);
        Tensor *contexto_out;
        Tensor *logits;
        size_t i, j, token;
        for (i = 0; i < ncontexto; i++) {
            for (j = 0; j < d_model; j++) {
                x->data[i * d_model + j] =
                    embedding->data[contexto[i] * d_model + j];
            }
        }
        for (j = 0; j < d_model; j++) {
            ultimo->data[j] = x->data[(ncontexto - 1) * d_model + j];
        }
        contexto_out = Attention_forward(graph, att, x);
        if (contexto_out == NULL) {
            Graph_destroy(graph);
            return 1;
        }
        for (j = 0; j < d_model; j++) {
            ultimo->data[j] = contexto_out->data[(ncontexto - 1) * d_model + j];
        }
        logits = Linear_forward(graph, head, ultimo);
        token = Sampling_sample(logits->data, logits->cols, &cfg);
        printf("TOKEN %lu\n", (unsigned long)token);
        if (ncontexto < 16) {
            contexto[ncontexto++] = token;
        }
    }
    Graph_destroy(graph);
    return 0;
}

int main(int argc, char **argv)
{
    const char *cmd;
    if (argc < 2) {
        usage();
        return 1;
    }
    cmd = argv[1];
    if (strcmp(cmd, "create") == 0) {
        return cmd_create(argc, argv);
    }
    if (strcmp(cmd, "add") == 0 || strcmp(cmd, "mul") == 0 ||
        strcmp(cmd, "matmul") == 0) {
        return cmd_binary(cmd, argc, argv);
    }
    if (strcmp(cmd, "relu") == 0 || strcmp(cmd, "softmax") == 0) {
        return cmd_unary(cmd, argc, argv);
    }
    if (strcmp(cmd, "attention") == 0) {
        return cmd_attention(argc, argv);
    }
    if (strcmp(cmd, "layers") == 0) {
        return cmd_layers(argc, argv);
    }
    if (strcmp(cmd, "sample") == 0) {
        return cmd_sample(argc, argv);
    }
    if (strcmp(cmd, "demo") == 0) {
        return cmd_demo(argc, argv);
    }
    usage();
    return 1;
}
