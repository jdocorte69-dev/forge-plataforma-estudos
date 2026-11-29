/*
 * main.c - interface de linha de comando deterministica.
 *
 *   symbolic eval "3*x^2 + sin(x)" x=2   -> RESULT: <numero>
 *   symbolic diff "3*x^2 + sin(x)" x     -> DERIV: <expressao>
 *   symbolic stress 500                  -> STRESS: OK 500 0
 *
 * Erros sempre vao para stderr como "ERROR: ..." e o proceso termina
 * com codigo diferente de zero; stdout contem apenas linhas maquina.
 */

#include "symbolic.h"

#include <ctype.h>
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static void mostrar_uso(FILE *saida)
{
    (void)fprintf(saida,
                  "Uso:\n"
                  "  symbolic eval \"<expressao>\" <var>=<numero>\n"
                  "  symbolic diff \"<expressao>\" <var>\n"
                  "  symbolic stress <iteracoes>\n"
                  "Exemplo: symbolic diff \"3*x^2 + sin(x)\" x\n");
}

static int erro(const char *mensagem)
{
    (void)fprintf(stderr, "ERROR: %s\n", mensagem);
    return 1;
}

/* Garante que eval nao receba 'x=2' para uma expressao em 'y'. */
static int variaveis_compativeis(const Node *no, char variavel)
{
    if (no == NULL) {
        return 1;
    }
    if (no->type == NODE_VAR && no->var_name != variavel) {
        return 0;
    }
    return variaveis_compativeis(no->left, variavel) &&
           variaveis_compativeis(no->right, variavel);
}

static int comando_eval(const char *expressao, const char *atribuicao)
{
    const char *igual = strchr(atribuicao, '=');
    char *fim = NULL;
    char variavel;
    double valor;
    double resultado;
    Parser parser;
    Node *raiz;
    int ok;

    if (igual == NULL || igual == atribuicao || igual[1] == '\0' ||
        (size_t)(igual - atribuicao) != 1 ||
        !isalpha((unsigned char)atribuicao[0])) {
        return erro("atribuicao invalida; use por exemplo x=2");
    }
    variavel = atribuicao[0];
    valor = strtod(igual + 1, &fim);
    if (fim == igual + 1 || *fim != '\0' || !isfinite(valor)) {
        return erro("valor numerico invalido na atribuicao");
    }

    parser_init(&parser, expressao);
    raiz = parser_parse(&parser);
    if (raiz == NULL) {
        int codigo = erro(parser_error(&parser));
        return codigo;
    }
    if (!variaveis_compativeis(raiz, variavel)) {
        node_free(raiz);
        return erro("a expressao usa outra variavel");
    }
    ok = ast_eval(raiz, valor, &resultado);
    node_free(raiz);
    if (!ok) {
        return erro("avaliacao invalida: dominio ou divisao por zero");
    }
    (void)printf("RESULT: %.15g\n", resultado);
    return 0;
}

static int comando_diff(const char *expressao, const char *nome_variavel)
{
    Parser parser;
    Node *raiz;
    Node *derivada;
    char buffer[2048];

    if (strlen(nome_variavel) != 1 ||
        !isalpha((unsigned char)nome_variavel[0])) {
        return erro("variavel invalida; use uma letra, por exemplo x");
    }

    parser_init(&parser, expressao);
    raiz = parser_parse(&parser);
    if (raiz == NULL) {
        return erro(parser_error(&parser));
    }
    derivada = ast_diff(raiz, nome_variavel[0]);
    node_free(raiz);
    if (derivada == NULL) {
        return erro("nao foi possivel derivar a expressao");
    }
    ast_print(derivada, buffer, sizeof buffer);
    node_free(derivada);
    (void)printf("DERIV: %s\n", buffer);
    return 0;
}

static int iteracao_stress(void)
{
    static const char *expressao = "3*x^2 + sin(x)*(x - 1)";
    Parser parser;
    Parser invalida;
    Node *raiz;
    Node *derivada;
    double valor;
    char buffer[512];

    parser_init(&parser, expressao);
    raiz = parser_parse(&parser);
    if (raiz == NULL) {
        return 0;
    }
    if (!ast_eval(raiz, 2.0, &valor)) {
        node_free(raiz);
        return 0;
    }
    derivada = ast_diff(raiz, 'x');
    node_free(raiz);
    if (derivada == NULL) {
        return 0;
    }
    ast_print(derivada, buffer, sizeof buffer);
    node_free(derivada);

    /* Caminho de erro tambem precisa devolver todos os nos ao pool. */
    parser_init(&invalida, "(x + 1");
    raiz = parser_parse(&invalida);
    if (raiz != NULL) {
        node_free(raiz);
        return 0;
    }
    return 1;
}

static int comando_stress(const char *texto)
{
    char *fim = NULL;
    long iteracoes = strtol(texto, &fim, 10);
    long i;
    long vivos;

    if (fim == texto || *fim != '\0' || iteracoes < 1 ||
        iteracoes > 1000000) {
        return erro("numero de iteracoes invalido");
    }
    for (i = 0; i < iteracoes; i++) {
        if (!iteracao_stress()) {
            return erro("falha interna durante o teste de estresse");
        }
    }
    vivos = symbolic_live_nodes();
    if (vivos != 0) {
        (void)fprintf(stderr, "ERROR: %ld nos vivos apos as iteracoes\n", vivos);
        return 1;
    }
    (void)printf("STRESS: OK %ld 0\n", iteracoes);
    return 0;
}

int main(int argc, char **argv)
{
    if (argc >= 2 && strcmp(argv[1], "--help") == 0) {
        mostrar_uso(stdout);
        return 0;
    }
    if (argc == 4 && strcmp(argv[1], "eval") == 0) {
        return comando_eval(argv[2], argv[3]);
    }
    if (argc == 4 && strcmp(argv[1], "diff") == 0) {
        return comando_diff(argv[2], argv[3]);
    }
    if (argc == 3 && strcmp(argv[1], "stress") == 0) {
        return comando_stress(argv[2]);
    }
    mostrar_uso(stderr);
    return 2;
}
