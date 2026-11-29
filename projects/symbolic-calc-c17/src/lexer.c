/*
 * lexer.c - analise lexica da calculadora simbolica.
 *
 * Reconhece inteiros, variaveis de uma letra, operadores, parenteses e
 * as funcoes sin/cos/ln. Identificadores desconhecidos geram TOKEN_ERROR
 * com uma mensagem em lexer->error.
 */

#include "symbolic.h"

#include <ctype.h>
#include <stdio.h>

static Token token_simples(TokenType type)
{
    Token token;
    token.type = type;
    token.number = 0.0;
    token.var_name = '\0';
    token.func = FUNC_SIN;
    return token;
}

static int nome_para_funcao(const char *nome, size_t tamanho, FuncCode *func)
{
    if (tamanho == 3 && nome[0] == 's' && nome[1] == 'i' && nome[2] == 'n') {
        *func = FUNC_SIN;
        return 1;
    }
    if (tamanho == 3 && nome[0] == 'c' && nome[1] == 'o' && nome[2] == 's') {
        *func = FUNC_COS;
        return 1;
    }
    if (tamanho == 2 && nome[0] == 'l' && nome[1] == 'n') {
        *func = FUNC_LN;
        return 1;
    }
    return 0;
}

void lexer_init(Lexer *lexer, const char *source)
{
    lexer->cursor = (source != NULL) ? source : "";
    lexer->error[0] = '\0';
}

Token lexer_next(Lexer *lexer)
{
    unsigned char atual;

    while (isspace((unsigned char)*lexer->cursor)) {
        lexer->cursor++;
    }

    atual = (unsigned char)*lexer->cursor;
    if (atual == '\0') {
        return token_simples(TOKEN_END);
    }

    if (atual >= '0' && atual <= '9') {
        double valor = 0.0;
        Token token;
        while (*lexer->cursor >= '0' && *lexer->cursor <= '9') {
            valor = valor * 10.0 + (double)(*lexer->cursor - '0');
            lexer->cursor++;
        }
        token = token_simples(TOKEN_INT);
        token.number = valor;
        return token;
    }

    if (isalpha(atual)) {
        const char *inicio = lexer->cursor;
        size_t tamanho;
        FuncCode func;
        Token token;

        while (isalnum((unsigned char)*lexer->cursor)) {
            lexer->cursor++;
        }
        tamanho = (size_t)(lexer->cursor - inicio);

        if (nome_para_funcao(inicio, tamanho, &func)) {
            token = token_simples(TOKEN_FUNC);
            token.func = func;
            return token;
        }
        if (tamanho == 1) {
            token = token_simples(TOKEN_VAR);
            token.var_name = inicio[0];
            return token;
        }
        (void)snprintf(lexer->error, sizeof lexer->error,
                       "identificador desconhecido: %.*s", (int)tamanho, inicio);
        return token_simples(TOKEN_ERROR);
    }

    lexer->cursor++;
    switch (atual) {
    case '+': return token_simples(TOKEN_PLUS);
    case '-': return token_simples(TOKEN_MINUS);
    case '*': return token_simples(TOKEN_MUL);
    case '/': return token_simples(TOKEN_DIV);
    case '^': return token_simples(TOKEN_POW);
    case '(': return token_simples(TOKEN_LPAREN);
    case ')': return token_simples(TOKEN_RPAREN);
    default:
        (void)snprintf(lexer->error, sizeof lexer->error,
                       "caractere invalido: '%c'", (char)atual);
        return token_simples(TOKEN_ERROR);
    }
}
