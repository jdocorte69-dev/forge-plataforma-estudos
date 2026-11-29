#ifndef SYMBOLIC_H
#define SYMBOLIC_H

/*
 * symbolic.h - API publica da calculadora simbolica (FORGE 10, Vol. 6,projeto 1).
 *
 * O projeto usa apenas o subconjunto C11 compativel com C17: nenhuma
 * biblioteca externa, somente a biblioteca padrao e <math.h> (link com -lm).
 * Toda a arvore sintatica (AST) vive no heap e deve ser liberada com
 * node_free(); symbolic_live_nodes() permite verificar isso em tempo de
 * execucao (util no Windows, onde nao ha Valgrind).
 */

#include <stddef.h>

/* ------------------------------------------------------------------ */
/* Lexer                                                               */
/* ------------------------------------------------------------------ */

typedef enum {
    TOKEN_INT,      /* literal numerico inteiro                        */
    TOKEN_VAR,      /* variavel de uma letra (por exemplo 'x')         */
    TOKEN_PLUS,     /* '+'                                              */
    TOKEN_MINUS,    /* '-' (tambem usado como menos unario)            */
    TOKEN_MUL,      /* '*'                                              */
    TOKEN_DIV,      /* '/'                                              */
    TOKEN_POW,      /* '^' (associativo a direita)                      */
    TOKEN_LPAREN,   /* '('                                              */
    TOKEN_RPAREN,   /* ')'                                              */
    TOKEN_FUNC,     /* funcao: sin, cos ou ln                           */
    TOKEN_END,      /* fim da entrada                                   */
    TOKEN_ERROR     /* caractere/identificador invalido                 */
} TokenType;

typedef enum {
    FUNC_SIN = 0,
    FUNC_COS = 1,
    FUNC_LN  = 2    /* necessaria pela regra geral de potencia u^v */
} FuncCode;

typedef struct {
    TokenType type;
    double number;      /* preenchido para TOKEN_INT                   */
    char var_name;      /* preenchido para TOKEN_VAR                   */
    FuncCode func;      /* preenchido para TOKEN_FUNC                  */
} Token;

typedef struct {
    const char *cursor;  /* posicao atual na string de entrada          */
    char error[64];      /* mensagem quando lexer_next() devolve ERROR  */
} Lexer;

void lexer_init(Lexer *lexer, const char *source);
Token lexer_next(Lexer *lexer);

/* ------------------------------------------------------------------ */
/* Arvore sintatica (AST)                                              */
/* ------------------------------------------------------------------ */

typedef enum {
    NODE_NUM,           /* value = constante                            */
    NODE_VAR,           /* var_name = nome da variavel                  */
    NODE_ADD,           /* left + right                                 */
    NODE_SUB,           /* left - right                                 */
    NODE_MUL,           /* left * right                                 */
    NODE_DIV,           /* left / right                                 */
    NODE_POW,           /* left ^ right                                 */
    NODE_FUNC           /* value = FuncCode; argumento em left          */
} NodeType;

typedef struct Node {
    NodeType type;
    double value;       /* NODE_NUM ou codigo da funcao (FuncCode)      */
    char var_name;      /* NODE_VAR                                     */
    struct Node *left;
    struct Node *right;
} Node;

/* Construtores: em caso de falha liberam os filhos recebidos e devolvem NULL. */
Node *node_new(NodeType type, double value, char var_name,
               Node *left, Node *right);
Node *node_number(double value);
Node *node_variable(char var_name);
Node *node_binary(NodeType type, Node *left, Node *right);
Node *node_function(FuncCode func, Node *argument);
Node *node_clone(const Node *node);
void node_free(Node *node);

/* Numero de nos atualmente alocados; deve ser 0 apos liberar a AST. */
long symbolic_live_nodes(void);

/* ------------------------------------------------------------------ */
/* Parser (descendente recursivo)                                      */
/* ------------------------------------------------------------------ */

typedef struct {
    Lexer lexer;
    Token current;
    int failed;
    char error[128];
} Parser;

void parser_init(Parser *parser, const char *source);
/* Devolve a raiz da AST ou NULL. Em caso de erro, parser_error() explica. */
Node *parser_parse(Parser *parser);
const char *parser_error(const Parser *parser);

/* ------------------------------------------------------------------ */
/* Avaliacao, derivacao e impressao                                    */
/* ------------------------------------------------------------------ */

/* Devolve 1 e escreve em *out, ou 0 para dominio invalido/divisao por zero. */
int ast_eval(const Node *node, double var_value, double *out);
/* Derivada exata em relacao a var_name. Devolve NULL em caso de erro. */
Node *ast_diff(const Node *node, char var_name);
/* Escreve uma representacao deterministica e re-parseavel em buffer. */
void ast_print(const Node *node, char *buffer, size_t size);

#endif /* SYMBOLIC_H */
