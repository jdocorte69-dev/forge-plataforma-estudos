/*
 * diff.c - derivada simbolica exata em relacao a uma variavel.
 *
 * Regras implementadas: soma, diferenca, produto, quociente, potencia
 * (regra geral u^v e o caso constante c*u^(c-1)*u') e cadeia para
 * sin, cos e ln. A arvore original nunca e modificada: todo subtree
 * reutilizado e clonado.
 */

#include "symbolic.h"

static Node *derivar(const Node *no, char variavel)
{
    Node *du = NULL;
    Node *dv = NULL;
    Node *a = NULL;
    Node *b = NULL;
    Node *c = NULL;
    Node *d = NULL;
    Node *resultado = NULL;

    if (no == NULL) {
        return NULL;
    }

    switch (no->type) {
    case NODE_NUM:
        return node_number(0.0);

    case NODE_VAR:
        return node_number((no->var_name == variavel) ? 1.0 : 0.0);

    case NODE_ADD:
    case NODE_SUB:
        du = derivar(no->left, variavel);
        dv = derivar(no->right, variavel);
        if (du == NULL || dv == NULL) {
            goto falha;
        }
        resultado = node_binary(no->type, du, dv);
        du = NULL;
        dv = NULL;
        if (resultado == NULL) {
            goto falha;
        }
        break;

    case NODE_MUL:
        du = derivar(no->left, variavel);
        dv = derivar(no->right, variavel);
        if (du == NULL || dv == NULL) {
            goto falha;
        }
        a = node_binary(NODE_MUL, du, node_clone(no->right));
        du = NULL;
        if (a == NULL) {
            goto falha;
        }
        b = node_binary(NODE_MUL, node_clone(no->left), dv);
        dv = NULL;
        if (b == NULL) {
            goto falha;
        }
        resultado = node_binary(NODE_ADD, a, b);
        a = NULL;
        b = NULL;
        if (resultado == NULL) {
            goto falha;
        }
        break;

    case NODE_DIV:
        du = derivar(no->left, variavel);
        dv = derivar(no->right, variavel);
        if (du == NULL || dv == NULL) {
            goto falha;
        }
        a = node_binary(NODE_MUL, du, node_clone(no->right));
        du = NULL;
        if (a == NULL) {
            goto falha;
        }
        b = node_binary(NODE_MUL, node_clone(no->left), dv);
        dv = NULL;
        if (b == NULL) {
            goto falha;
        }
        c = node_binary(NODE_SUB, a, b);
        a = NULL;
        b = NULL;
        if (c == NULL) {
            goto falha;
        }
        b = node_binary(NODE_POW, node_clone(no->right), node_number(2.0));
        if (b == NULL) {
            goto falha;
        }
        resultado = node_binary(NODE_DIV, c, b);
        c = NULL;
        b = NULL;
        if (resultado == NULL) {
            goto falha;
        }
        break;

    case NODE_POW:
        if (no->right->type == NODE_NUM) {
            /* d(u^c) = c * u^(c-1) * u' */
            double expoente = no->right->value;

            du = derivar(no->left, variavel);
            if (du == NULL) {
                goto falha;
            }
            a = node_binary(NODE_POW, node_clone(no->left),
                            node_number(expoente - 1.0));
            if (a == NULL) {
                goto falha;
            }
            b = node_binary(NODE_MUL, node_number(expoente), a);
            a = NULL;
            if (b == NULL) {
                goto falha;
            }
            resultado = node_binary(NODE_MUL, b, du);
            b = NULL;
            du = NULL;
            if (resultado == NULL) {
                goto falha;
            }
            break;
        } else {
            /* d(u^v) = u^v * (v'*ln(u) + v*u'/u) */
            du = derivar(no->left, variavel);
            dv = derivar(no->right, variavel);
            if (du == NULL || dv == NULL) {
                goto falha;
            }
            a = node_binary(NODE_MUL, dv,
                            node_function(FUNC_LN, node_clone(no->left)));
            dv = NULL;
            if (a == NULL) {
                goto falha;
            }
            b = node_binary(NODE_DIV, du, node_clone(no->left));
            du = NULL;
            if (b == NULL) {
                goto falha;
            }
            c = node_binary(NODE_MUL, node_clone(no->right), b);
            b = NULL;
            if (c == NULL) {
                goto falha;
            }
            d = node_binary(NODE_ADD, a, c);
            a = NULL;
            c = NULL;
            if (d == NULL) {
                goto falha;
            }
            resultado = node_binary(NODE_MUL, node_clone(no), d);
            d = NULL;
            if (resultado == NULL) {
                goto falha;
            }
            break;
        }

    case NODE_FUNC:
        du = derivar(no->left, variavel);
        if (du == NULL) {
            goto falha;
        }
        switch ((FuncCode)no->value) {
        case FUNC_SIN:
            a = node_function(FUNC_COS, node_clone(no->left));
            if (a == NULL) {
                goto falha;
            }
            resultado = node_binary(NODE_MUL, a, du);
            a = NULL;
            du = NULL;
            break;
        case FUNC_COS:
            a = node_function(FUNC_SIN, node_clone(no->left));
            if (a == NULL) {
                goto falha;
            }
            b = node_binary(NODE_MUL, a, du);
            a = NULL;
            du = NULL;
            if (b == NULL) {
                goto falha;
            }
            resultado = node_binary(NODE_MUL, node_number(-1.0), b);
            b = NULL;
            break;
        case FUNC_LN:
            a = node_binary(NODE_DIV, node_number(1.0),
                            node_clone(no->left));
            if (a == NULL) {
                goto falha;
            }
            resultado = node_binary(NODE_MUL, a, du);
            a = NULL;
            du = NULL;
            break;
        default:
            goto falha;
        }
        if (resultado == NULL) {
            goto falha;
        }
        break;

    default:
        goto falha;
    }

    return resultado;

falha:
    node_free(du);
    node_free(dv);
    node_free(a);
    node_free(b);
    node_free(c);
    node_free(d);
    node_free(resultado);
    return NULL;
}

Node *ast_diff(const Node *node, char var_name)
{
    if (node == NULL) {
        return NULL;
    }
    return derivar(node, var_name);
}
