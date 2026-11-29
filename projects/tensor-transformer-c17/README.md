# Motor de Tensores e Rede Neural Transformer (GPT Minimalista) em C17 puro

Projeto 7 — FORGE 10.0, Vol. 6 §2. Implementação em **C11 puro** (subconjunto
compatível com GCC 6.3.0 MinGW), sem bibliotecas externas, sem secrets e sem
dependências de GPU.

> **Escopo honesto:** "GPT minimalista" aqui significa **self-attention
> escalonada + decodificador amostrador**, com pesos fixos determinísticos.
> Não há treinamento, corpus, tokenização real, embeddings posicionais,
> máscara causal nem modelo de linguagem treinado. A `demo` apenas mostra uma
> sequência de tokens gerada de forma reproduzível a partir de pesos pequenos.

## O que foi implementado

- **`Tensor`**: `rows`, `cols`, `size`, `data`, `grad`, ponteiro para o nó
  produtor no grafo e flag `requires_grad` (`include/tensor.h`).
- **Autograd real**: nós `Op` com entradas/saídas; `Graph_backward` faz ordenação
  topológica (Kahn) e propaga em ordem reversa, acumulando em `grad`.
- **Operações diferenciáveis**: `add`, `mul`, `matmul`, `transpose`, `relu`,
  `softmax` (por linha, estável) e `layernorm` (por linha).
- **Camadas** (`src/nn_layers.c`): `Linear` (com viés replicado via matmul),
  `LayerNorm`, `ReLU` e `Softmax`.
- **Atenção** (`src/attention.c`): `Attention(Q,K,V) = softmax(QKᵀ/√d_k)V`,
  com pesos de atenção disponíveis para inspeção e gradientes nos três operandos.
- **Amostragem** (`src/generate.c`): temperatura, Top-K e Top-P (nucleus) com
  PRNG xorshift32 determinístico (semente explícita).
- **CLI de aceite** (`src/main.c`): expõe cada operação ao testes Python e
  inclui a demo autoregressiva.

## Compilação

GCC 6.3.0 (MinGW) não aceita `-std=c17`; o código usa somente C11:

```bat
gcc -std=c11 -O2 -Wall -Wextra -pedantic -Iinclude -Isrc ^
    src/main.c src/tensor.c src/autograd.c src/nn_layers.c ^
    src/attention.c src/generate.c -o tensor_cli.exe
```

Com Make disponível (por exemplo MSYS): `make` / `make clean`.

## Testes

```bat
python tests/test_tensor.py
```

Saída observada nesta máquina: **13/13 verificações do Motor de Tensores
passaram**, incluindo:

1. compilação com zero avisos;
2. criação e zeragem de dados/gradiente;
3. `add`: forward e backward;
4. `mul`: forward e backward;
5. `matmul`: forma e backward analítico;
6. `matmul`: gradiente numérico por diferenças centrais < 1e-5;
7. `ReLU`: forward e máscara de gradiente;
8. `Softmax`: linhas somam 1 e backward;
9. atenção: forma, valores, pesos e gradientes (dQ, dK, dV);
10. cadeia `LayerNorm → Linear → ReLU → Softmax`: forward e todos os gradientes;
11. amostragem Top-K determinística comparada à referência;
12. convergência para o argmax com temperatura baixa / Top-P estreito;
13. demo determinística e estável.

### Sobre PyTorch

A especificação desta entrega trata PyTorch como indisponível para o aceite e
determina que não se reivindique verificação com PyTorch. A suíte local
implementa em Python as **mesmas fórmulas analíticas** usadas pelo
`torch.autograd` e também compara por diferenças centrais, com tolerância
`< 1e-5` — uma checagem **PyTorch-equivalente**, não o PyTorch em si. O motivo
exato e o procedimento para a checagem real estão em
[`EXCEPTION.md`](EXCEPTION.md); o script opcional
[`tests/pytorch_check.py`](tests/pytorch_check.py) faz essa comparação em um
ambiente com `torch`.

## Exemplos de uso do CLI

```bat
tensor_cli.exe create 2 3
tensor_cli.exe add "1,2;3,4" "0.5,-1;2,0"
tensor_cli.exe matmul "1,2;3,4" "1,0;0,1"
tensor_cli.exe softmax "1,2,3;0,0,0"
tensor_cli.exe attention "1,0;0,1" "1,0;0,1" "1,2;3,4"
tensor_cli.exe layers "0.5,-1,2,0.25;1.5,0,-0.5,3"
tensor_cli.exe sample "0.1,2,3,0.5,-1" 2 1.0 0.7 1234
tensor_cli.exe demo
```

Matrizes usam `;` entre linhas e `,` entre colunas. Cada comando imprime
linhas `OUT`, `GRAD_A`, `GRAD_B` etc. com `formato: linhas colunas valores...`.

## Limitações conhecidas

- Somente tensores 2D (e vetores 1×N); sem broadcasting geral, exceto o viés
  do `Linear` e a escala da atenção, ambos feitos por matmul explícito.
- Sem otimizações (SIMD/GPU), sem treinamento e sem serialização de pesos.
- O amostrador é determinístico para a mesma semente, mas a "convergência"
  demonstrada é a concentração da distribuição em baixa temperatura, não
  convergência de um modelo treinado.
