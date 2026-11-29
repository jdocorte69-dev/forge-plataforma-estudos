/* Amostragem determinística: temperatura + Top-K + Top-P (nucleus). */

#include "tensor.h"

#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct Candidate {
    size_t index;
    double prob;
} Candidate;

static uint32_t next_u32(uint32_t *state)
{
    uint32_t x = *state;
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    *state = x;
    return x;
}

size_t Sampling_sample(const double *logits, size_t count,
                       const SamplingConfig *config)
{
    Candidate *cand;
    uint32_t state;
    double max_logit;
    double soma = 0.0;
    double acumulado;
    double alvo;
    size_t manter;
    size_t i, j;

    if (logits == NULL || count == 0 || config == NULL) {
        return 0;
    }
    cand = (Candidate *)malloc(count * sizeof(Candidate));
    if (cand == NULL) {
        fprintf(stderr, "erro: memória insuficiente no amostrador\n");
        exit(1);
    }

    /* Estabiliza o exp subtraindo o maior logit (já ajustado pela temperatura). */
    max_logit = config->temperature > 0.0
              ? logits[0] / config->temperature : logits[0];
    for (i = 1; i < count; i++) {
        double valor = config->temperature > 0.0
                     ? logits[i] / config->temperature : logits[i];
        if (valor > max_logit) {
            max_logit = valor;
        }
    }
    for (i = 0; i < count; i++) {
        double valor = config->temperature > 0.0
                     ? logits[i] / config->temperature : logits[i];
        cand[i].index = i;
        cand[i].prob = exp(valor - max_logit);
        soma += cand[i].prob;
    }
    for (i = 0; i < count; i++) {
        cand[i].prob /= soma;
    }

    /* Ordenação por probabilidade decrescente; empate pelo menor índice. */
    for (i = 1; i < count; i++) {
        Candidate atual = cand[i];
        j = i;
        while (j > 0 && (cand[j - 1].prob < atual.prob ||
               (cand[j - 1].prob == atual.prob && cand[j - 1].index > atual.index))) {
            cand[j] = cand[j - 1];
            j--;
        }
        cand[j] = atual;
    }

    manter = count;
    if (config->top_k > 0 && config->top_k < manter) {
        manter = config->top_k;
    }
    if (config->top_p > 0.0 && config->top_p < 1.0) {
        acumulado = 0.0;
        for (i = 0; i < manter; i++) {
            acumulado += cand[i].prob;
            if (acumulado >= config->top_p) {
                manter = i + 1;
                break;
            }
        }
    }
    if (manter == 0) {
        manter = 1;
    }

    state = config->seed == 0 ? 2463534242u : config->seed;
    if (config->temperature <= 0.0 || manter == 1) {
        size_t escolhido = cand[0].index;
        free(cand);
        return escolhido;
    }

    soma = 0.0;
    for (i = 0; i < manter; i++) {
        soma += cand[i].prob;
    }
    alvo = ((double)next_u32(&state) + 0.5) / 4294967296.0;
    acumulado = 0.0;
    {
        size_t fallback = cand[manter - 1].index;
        for (i = 0; i < manter; i++) {
            acumulado += cand[i].prob / soma;
            if (alvo <= acumulado) {
                fallback = cand[i].index;
                break;
            }
        }
        free(cand);
        return fallback;
    }
}
