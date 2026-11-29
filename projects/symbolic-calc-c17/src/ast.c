/*
 * ast.c - construcao, liberacao, avaliacao e impressao da AST.
 *
 * Os construtores fazem simplificacoes algebraicas locais (0+x, 1*x,
 * constantes dobradas, x^1, ...) para que a saida de `diff` seja limpa
 * e deterministica. O contador de nos vivos e usado pelos testes de
 * vazamento no Windows (nao ha Valgrind no ambiente).
 */

#include "symbolic.h"

#include <math.h>
#include <stdarg.h>
#include <stdio.h>
#include <stdlib.h>

static long nos_vivos = 0;

long symbolic_live_nodes(void)
{
    return nos_vivos;
}

void node_free(Node *node)
{
    if (node == NULL) {
        return;
    }
    node_free(node->left);
    node_free(node->right);
    nos_vivos--;
    free(node);
}

Node *node_new(NodeType type, double value, char var_name,
               Node *left, Node *right)
{
    Node *node = (Node *)malloc(sizeof *node);

    if (node == NULL) {
        node_free(left);
        node_free(right);
        return NULL;
    }
    node->type = type;
    node->value = value;
    node->var_name = var_name;
    node->left = left;
    node->right = right;
    nos_vivos++;
    return node;
}

Node *node_number(double value)
{
    return node_new(NODE_NUM, value, '\0', NULL, NULL);
}

Node *node_variable(char var_name)
{
    return node_new(NODE_VAR, 0.0, var_name, NULL, NULL);
}

Node *node_function(FuncCode func, Node *argument)
{
    if (argument == NULL) {
        return NULL;
    }
    return node_new(NODE_FUNC, (double)func, '\0', argument, NULL);
}

/*
 * Constroi um no binario assumindo a propriedade dos filhos: em caso de
 * falha o proprio construtor libera os filhos. Cada simplificacao, portanto,
 * precisa liberar explicitamente os nos que descarta.
 */
Node *node_binary(NodeType type, Node *left, Node *right)
{
    Node *l = left;
    Node *r = right;

    if (l == NULL || r == NULL) {
        node_free(l);
        node_free(r);
        return NULL;
    }

    /* Operacoes entre constantes sao resolvidas na construcao. */
    if (l->type == NODE_NUM && r->type == NODE_NUM) {
        double a = l->value;
        double b = r->value;
        node_free(l);
        node_free(r);
        switch (type) {
        case NODE_ADD: return node_number(a + b);
        case NODE_SUB: return node_number(a - b);
        case NODE_MUL: return node_number(a * b);
        case NODE_DIV:
            if (b == 0.0) {
                return NULL;
            }
            return node_number(a / b);
        case NODE_POW: {
            double valor = pow(a, b);
            if (!isfinite(valor)) {
                return NULL;
            }
            return node_number(valor);
        }
        default:
            return NULL;
        }
    }

    switch (type) {
    case NODE_ADD:
        if (l->type == NODE_NUM && l->value == 0.0) {
            node_free(l);
            return r;
        }
        if (r->type == NODE_NUM && r->value == 0.0) {
            node_free(r);
            return l;
        }
        /* a + (-1)*b -> a - b (deixa a derivada legivel). */
        if (r->type == NODE_MUL && r->left != NULL &&
            r->left->type == NODE_NUM && r->left->value == -1.0) {
            Node *menos = r->left;
            Node *termo = r->right;
            r->left = NULL;
            r->right = NULL;
            node_free(r);
            node_free(menos);
            return node_binary(NODE_SUB, l, termo);
        }
        break;

    case NODE_SUB:
        if (r->type == NODE_NUM && r->value == 0.0) {
            node_free(r);
            return l;
        }
        break;

    case NODE_MUL:
        if (l->type == NODE_NUM && l->value == 0.0) {
            node_free(l);
            node_free(r);
            return node_number(0.0);
        }
        if (r->type == NODE_NUM && r->value == 0.0) {
            node_free(l);
            node_free(r);
            return node_number(0.0);
        }
        if (l->type == NODE_NUM && l->value == 1.0) {
            node_free(l);
            return r;
        }
        if (r->type == NODE_NUM && r->value == 1.0) {
            node_free(r);
            return l;
        }
        /* 3*(2*x) -> 6*x */
        if (l->type == NODE_NUM && r->type == NODE_MUL &&
            r->left != NULL && r->left->type == NODE_NUM) {
            double produto = l->value * r->left->value;
            Node *fator = r->left;
            Node *resto = r->right;
            Node *novo;
            node_free(l);
            r->left = NULL;
            r->right = NULL;
            node_free(r);
            node_free(fator);
            novo = node_number(produto);
            if (novo == NULL) {
                node_free(resto);
                return NULL;
            }
            return node_binary(NODE_MUL, novo, resto);
        }
        /* (2*x)*3 -> 2*(x*3) */
        if (r->type == NODE_NUM && l->type == NODE_MUL &&
            l->right != NULL && l->right->type == NODE_NUM) {
            double produto = r->value * l->right->value;
            Node *base = l->left;
            Node *fator = l->right;
            Node *novo;
            node_free(r);
            l->left = NULL;
            l->right = NULL;
            node_free(l);
            node_free(fator);
            novo = node_number(produto);
            if (novo == NULL) {
                node_free(base);
                return NULL;
            }
            return node_binary(NODE_MUL, base, novo);
        }
        /* u*(-v) -> -(u*v): padroniza o sinal a esquerda. */
        if (r->type == NODE_MUL && r->left != NULL &&
            r->left->type == NODE_NUM && r->left->value == -1.0) {
            Node *menos = r->left;
            Node *termo = r->right;
            Node *interno;
            Node *sinal;
            r->left = NULL;
            r->right = NULL;
            node_free(r);
            node_free(menos);
            interno = node_binary(NODE_MUL, l, termo);
            l = NULL;
            if (interno == NULL) {
                return NULL;
            }
            sinal = node_number(-1.0);
            if (sinal == NULL) {
                node_free(interno);
                return NULL;
            }
            return node_binary(NODE_MUL, sinal, interno);
        }
        break;

    case NODE_DIV:
        if (r->type == NODE_NUM && r->value == 1.0) {
            node_free(r);
            return l;
        }
        if (l->type == NODE_NUM && l->value == 0.0) {
            node_free(l);
            node_free(r);
            return node_number(0.0);
        }
        break;

    case NODE_POW:
        if (r->type == NODE_NUM && r->value == 0.0) {
            node_free(l);
            node_free(r);
            return node_number(1.0);
        }
        if (r->type == NODE_NUM && r->value == 1.0) {
            node_free(r);
            return l;
        }
        if (l->type == NODE_NUM && l->value == 1.0) {
            node_free(l);
            node_free(r);
            return node_number(1.0);
        }
        break;

    default:
        node_free(l);
        node_free(r);
        return NULL;
    }

    return node_new(type, 0.0, '\0', l, r);
}

Node *node_clone(const Node *node)
{
    Node *esquerda;
    Node *direita;

    if (node == NULL) {
        return NULL;
    }
    esquerda = node_clone(node->left);
    direita = node_clone(node->right);
    if ((node->left != NULL && esquerda == NULL) ||
        (node->right != NULL && direita == NULL)) {
        node_free(esquerda);
        node_free(direita);
        return NULL;
    }
    /* node_new() assume a propriedade (e libera em caso de falha). */
    return node_new(node->type, node->value, node->var_name,
                    esquerda, direita);
}

/* ------------------------------------------------------------------ */
/* Avaliacao numerica                                                  */
/* ------------------------------------------------------------------ */

int ast_eval(const Node *node, double var_value, double *out)
{
    double a = 0.0;
    double b = 0.0;
    double resultado = 0.0;

    if (node == NULL || out == NULL) {
        return 0;
    }

    switch (node->type) {
    case NODE_NUM:
        resultado = node->value;
        break;
    case NODE_VAR:
        resultado = var_value;
        break;
    case NODE_ADD:
        if (!ast_eval(node->left, var_value, &a) ||
            !ast_eval(node->right, var_value, &b)) {
            return 0;
        }
        resultado = a + b;
        break;
    case NODE_SUB:
        if (!ast_eval(node->left, var_value, &a) ||
            !ast_eval(node->right, var_value, &b)) {
            return 0;
        }
        resultado = a - b;
        break;
    case NODE_MUL:
        if (!ast_eval(node->left, var_value, &a) ||
            !ast_eval(node->right, var_value, &b)) {
            return 0;
        }
        resultado = a * b;
        break;
    case NODE_DIV:
        if (!ast_eval(node->left, var_value, &a) ||
            !ast_eval(node->right, var_value, &b) || b == 0.0) {
            return 0;
        }
        resultado = a / b;
        break;
    case NODE_POW:
        if (!ast_eval(node->left, var_value, &a) ||
            !ast_eval(node->right, var_value, &b)) {
            return 0;
        }
        resultado = pow(a, b);
        break;
    case NODE_FUNC:
        if (!ast_eval(node->left, var_value, &a)) {
            return 0;
        }
        switch ((FuncCode)node->value) {
        case FUNC_SIN: resultado = sin(a); break;
        case FUNC_COS: resultado = cos(a); break;
        case FUNC_LN:
            if (a <= 0.0) {
                return 0;
            }
            resultado = log(a);
            break;
        default:
            return 0;
        }
        break;
    default:
        return 0;
    }

    if (!isfinite(resultado)) {
        return 0;
    }
    *out = resultado;
    return 1;
}

/* ------------------------------------------------------------------ */
/* Impressao da AST                                                    */
/* ------------------------------------------------------------------ */

static int precedencia(const Node *node)
{
    switch (node->type) {
    case NODE_ADD:
    case NODE_SUB: return 1;
    case NODE_MUL:
    case NODE_DIV: return 2;
    case NODE_POW: return 3;
    default:       return 4;
    }
}

static const char *nome_funcao(FuncCode func)
{
    switch (func) {
    case FUNC_SIN: return "sin";
    case FUNC_COS: return "cos";
    case FUNC_LN:  return "ln";
    default:       return "func";
    }
}

static void anexar(char *buffer, size_t capacidade, size_t *posicao,
                   const char *formato, ...)
{
    va_list args;
    int escritos;

    if (*posicao >= capacidade) {
        return;
    }
    va_start(args, formato);
    escritos = vsnprintf(buffer + *posicao, capacidade - *posicao,
                         formato, args);
    va_end(args);
    if (escritos < 0) {
        return;
    }
    if ((size_t)escritos >= capacidade - *posicao) {
        *posicao = capacidade - 1;
    } else {
        *posicao += (size_t)escritos;
    }
}

static void imprimir_no(const Node *node, char *buffer, size_t capacidade,
                        size_t *posicao)
{
    if (node == NULL) {
        anexar(buffer, capacidade, posicao, "?");
        return;
    }

    switch (node->type) {
    case NODE_NUM:
        anexar(buffer, capacidade, posicao, "%.12g", node->value);
        return;
    case NODE_VAR:
        anexar(buffer, capacidade, posicao, "%c",
               node->var_name != '\0' ? node->var_name : 'x');
        return;
    case NODE_FUNC:
        anexar(buffer, capacidade, posicao, "%s(",
               nome_funcao((FuncCode)node->value));
        imprimir_no(node->left, buffer, capacidade, posicao);
        anexar(buffer, capacidade, posicao, ")");
        return;
    default:
        break;
    }

    /* Menos unario: SUB(0, u) ou MUL(-1, u). */
    if ((node->type == NODE_SUB && node->left != NULL &&
         node->left->type == NODE_NUM && node->left->value == 0.0) ||
        (node->type == NODE_MUL && node->left != NULL &&
         node->left->type == NODE_NUM && node->left->value == -1.0)) {
        anexar(buffer, capacidade, posicao, "-(");
        imprimir_no(node->right, buffer, capacidade, posicao);
        anexar(buffer, capacidade, posicao, ")");
        return;
    }

    {
        int prec = precedencia(node);
        int prec_e = precedencia(node->left);
        int prec_d = precedencia(node->right);
        int paren_e = (prec_e < prec) ||
                      (node->type == NODE_POW && prec_e == prec);
        int paren_d = (prec_d < prec) ||
                      ((node->type == NODE_MUL || node->type == NODE_SUB ||
                        node->type == NODE_DIV) && prec_d == prec);
        const char *operador = "?";

        switch (node->type) {
        case NODE_ADD: operador = "+"; break;
        case NODE_SUB: operador = "-"; break;
        case NODE_MUL: operador = "*"; break;
        case NODE_DIV: operador = "/"; break;
        case NODE_POW: operador = "^"; break;
        default: break;
        }

        if (paren_e) {
            anexar(buffer, capacidade, posicao, "(");
        }
        imprimir_no(node->left, buffer, capacidade, posicao);
        if (paren_e) {
            anexar(buffer, capacidade, posicao, ")");
        }
        /* Somas/diferencas ficam legiveis com espacos; produtos e potencias
           sao compactos, como na notacao matematica usual. */
        if (node->type == NODE_ADD || node->type == NODE_SUB) {
            anexar(buffer, capacidade, posicao, " %s ", operador);
        } else {
            anexar(buffer, capacidade, posicao, "%s", operador);
        }
        if (paren_d) {
            anexar(buffer, capacidade, posicao, "(");
        }
        imprimir_no(node->right, buffer, capacidade, posicao);
        if (paren_d) {
            anexar(buffer, capacidade, posicao, ")");
        }
    }
}

void ast_print(const Node *node, char *buffer, size_t size)
{
    size_t posicao = 0;

    if (buffer == NULL || size == 0) {
        return;
    }
    buffer[0] = '\0';
    imprimir_no(node, buffer, size, &posicao);
    buffer[size - 1] = '\0';
}
