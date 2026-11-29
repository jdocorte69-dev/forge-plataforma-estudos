/*
 * parser.c - analise sintatica descendente recursiva.
 *
 * Gramatica (precedencia crescente):
 *   expressao := termo (('+' | '-') termo)*
 *   termo      := unario (('*' | '/') unario)*
 *   unario     := '-' unario | potencia
 *   potencia   := primario ['^' unario]        (associativo a direita)
 *   primario   := INT | VAR | FUNC '(' expressao ')' | '(' expressao ')'
 *
 * O uso de `unario` como expoente permite expressoes como x^-2, enquanto
 * -x^2 e interpretado como -(x^2), conforme a precedencia matematica.
 */

#include "symbolic.h"

#include <stdarg.h>
#include <stdio.h>
#include <string.h>

static void falhar(Parser *parser, const char *formato, ...)
{
    va_list args;

    if (parser->failed) {
        return;
    }
    parser->failed = 1;
    va_start(args, formato);
    (void)vsnprintf(parser->error, sizeof parser->error, formato, args);
    va_end(args);
}

static void avancar(Parser *parser)
{
    parser->current = lexer_next(&parser->lexer);
}

static Node *parse_expressao(Parser *parser);
static Node *parse_unario(Parser *parser);

static Node *parse_primario(Parser *parser)
{
    Token token = parser->current;

    switch (token.type) {
    case TOKEN_INT:
        avancar(parser);
        return node_number(token.number);

    case TOKEN_VAR:
        avancar(parser);
        return node_variable(token.var_name);

    case TOKEN_FUNC: {
        FuncCode func = token.func;
        Node *argumento;

        avancar(parser);
        if (parser->current.type != TOKEN_LPAREN) {
            falhar(parser, "funcao requer '(' apos o nome");
            return NULL;
        }
        avancar(parser);
        argumento = parse_expressao(parser);
        if (argumento == NULL) {
            return NULL;
        }
        if (parser->current.type != TOKEN_RPAREN) {
            node_free(argumento);
            falhar(parser, "funcao requer ')'");
            return NULL;
        }
        avancar(parser);
        return node_function(func, argumento);
    }

    case TOKEN_LPAREN: {
        Node *interno;

        avancar(parser);
        interno = parse_expressao(parser);
        if (interno == NULL) {
            return NULL;
        }
        if (parser->current.type != TOKEN_RPAREN) {
            node_free(interno);
            falhar(parser, "parentese nao fechado");
            return NULL;
        }
        avancar(parser);
        return interno;
    }

    case TOKEN_ERROR:
        falhar(parser, "%s",
               parser->lexer.error[0] != '\0' ? parser->lexer.error
                                              : "token invalido");
        return NULL;

    case TOKEN_END:
        falhar(parser, "expressao incompleta");
        return NULL;

    default:
        falhar(parser, "esperado numero, variavel, funcao ou '('");
        return NULL;
    }
}

static Node *parse_potencia(Parser *parser)
{
    Node *base = parse_primario(parser);

    if (base == NULL) {
        return NULL;
    }
    if (parser->current.type == TOKEN_POW) {
        Node *expoente;

        avancar(parser);
        expoente = parse_unario(parser);
        if (expoente == NULL) {
            node_free(base);
            return NULL;
        }
        return node_binary(NODE_POW, base, expoente);
    }
    return base;
}

static Node *parse_unario(Parser *parser)
{
    if (parser->current.type == TOKEN_MINUS) {
        Node *operando;

        avancar(parser);
        operando = parse_unario(parser);
        if (operando == NULL) {
            return NULL;
        }
        return node_binary(NODE_SUB, node_number(0.0), operando);
    }
    return parse_potencia(parser);
}

static Node *parse_termo(Parser *parser)
{
    Node *esquerda = parse_unario(parser);

    if (esquerda == NULL) {
        return NULL;
    }
    while (parser->current.type == TOKEN_MUL ||
           parser->current.type == TOKEN_DIV) {
        NodeType tipo = (parser->current.type == TOKEN_MUL)
                        ? NODE_MUL : NODE_DIV;
        Node *direita;

        avancar(parser);
        direita = parse_unario(parser);
        if (direita == NULL) {
            node_free(esquerda);
            return NULL;
        }
        esquerda = node_binary(tipo, esquerda, direita);
        if (esquerda == NULL) {
            falhar(parser, "erro ao construir a arvore");
            return NULL;
        }
    }
    return esquerda;
}

static Node *parse_expressao(Parser *parser)
{
    Node *esquerda = parse_termo(parser);

    if (esquerda == NULL) {
        return NULL;
    }
    while (parser->current.type == TOKEN_PLUS ||
           parser->current.type == TOKEN_MINUS) {
        NodeType tipo = (parser->current.type == TOKEN_PLUS)
                        ? NODE_ADD : NODE_SUB;
        Node *direita;

        avancar(parser);
        direita = parse_termo(parser);
        if (direita == NULL) {
            node_free(esquerda);
            return NULL;
        }
        esquerda = node_binary(tipo, esquerda, direita);
        if (esquerda == NULL) {
            falhar(parser, "erro ao construir a arvore");
            return NULL;
        }
    }
    return esquerda;
}

void parser_init(Parser *parser, const char *source)
{
    parser->failed = 0;
    parser->error[0] = '\0';
    lexer_init(&parser->lexer, source);
    avancar(parser);
}

Node *parser_parse(Parser *parser)
{
    Node *raiz = parse_expressao(parser);

    if (raiz == NULL) {
        return NULL;
    }
    if (parser->current.type != TOKEN_END) {
        node_free(raiz);
        falhar(parser, "texto inesperado apos a expressao");
        return NULL;
    }
    return raiz;
}

const char *parser_error(const Parser *parser)
{
    if (parser->error[0] != '\0') {
        return parser->error;
    }
    return "erro de sintaxe";
}
