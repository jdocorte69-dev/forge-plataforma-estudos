# Symbolic Calc C17 — projeto integrador do FORGE 10 (Vol. 6, projeto 1)

Calculadora simbólica e interpretador de expressões matemáticas em C17
(subconjunto C11, por limitação do compilador disponível). Sem bibliotecas
externas: apenas biblioteca padrão e `<math.h>` (link com `-lm`).

## O que o programa faz

* **Lexer** (`src/lexer.c`): produz `TOKEN_INT`, `TOKEN_VAR`, `TOKEN_PLUS`,
  `TOKEN_MINUS`, `TOKEN_MUL`, `TOKEN_DIV`, `TOKEN_POW`, `TOKEN_LPAREN`,
  `TOKEN_RPAREN`, `TOKEN_FUNC` (`sin`, `cos`, `ln`), `TOKEN_END` e
  `TOKEN_ERROR`.
* **Parser descendente recursivo** (`src/parser.c`): constrói a AST com
  precedência correta: `^` > `*` e `/` > `+` e `-`; `^` é associativo à
  direita, menos unário tem precedência menor que `^` (`-x^2 = -(x^2)`),
  parênteses aninhados e chamadas de função são aceitos.
* **AST genérica** (`src/ast.c`): `NODE_NUM`, `NODE_VAR`, `NODE_ADD`,
  `NODE_SUB`, `NODE_MUL`, `NODE_DIV`, `NODE_POW` e `NODE_FUNC`, com
  `double value`, `char var_name` e os ponteiros `left`/`right`. Há
  simplificações locais (`0+x`, `1*x`, constantes dobradas, `x^1`) para
  manter a saída legível; `node_free()` libera toda a árvore.
* **Avaliação numérica** (`src/ast.c`): `ast_eval()` com checagem de domínio
  (divisão por zero, `ln` de número não positivo e resultados não finitos).
* **Derivada exata** (`src/diff.c`): soma, produto, quociente, potência
  (regra geral `u^v` e o caso de expoente constante) e regra da cadeia para
  `sin`, `cos` e `ln`. A AST original não é alterada: subárvores reutilizadas
  são clonadas.
* **CLI** (`src/main.c`): saída determinística e machine-parseable; erros vão
  para `stderr` como `ERROR: ...` com código de saída 1.

### API pública

`include/symbolic.h` expõe tipos de token/nó, lexer, parser, construtores e
`node_free()`, além de `ast_eval()`, `ast_diff()`, `ast_print()` e
`symbolic_live_nodes()`.

## Compilação e teste

```sh
mingw32-make build     # ou: make build
mingw32-make test      # compila e roda a suíte Python
mingw32-make clean
```

Sem `make`:

```sh
gcc -std=c11 -O2 -Wall -Wextra -pedantic -Iinclude \
    src/lexer.c src/parser.c src/ast.c src/diff.c src/main.c \
    -o symbolic.exe -lm
python tests/test_symbolic.py
```

### Uso

```sh
symbolic.exe eval "3*x^2 + sin(x)" x=2      # RESULT: 12.9092974268257
symbolic.exe diff "3*x^2 + sin(x)" x        # DERIV: 6*x + cos(x)
symbolic.exe diff "sin(x)*cos(x)" x         # DERIV: cos(x)*cos(x) - sin(x)*sin(x)
symbolic.exe eval "(2+3)*(4+5)" x=0         # RESULT: 45
symbolic.exe stress 500                     # STRESS: OK 500 0
```

## Critérios de aceite verificados

1. Compilação com `-std=c11 -Wall -Wextra -pedantic` e **zero avisos**.
2. Precedência e associatividade: `2+3*4 = 14`, `2*3^2 = 18`, `2^3^2 = 512`,
   `(2^3)^2 = 64`, `-10/(2+3)+2^3 = 6`.
3. Parênteses aninhados e avaliação com variável e trigonometria.
4. Derivadas exatas: `d/dx(3*x^2+2*x+7) = 6*x+2`;
   `d/dx(sin(3*x^2)) = cos(3*x^2)*(6*x)`;
   `d/dx(sin(x)*cos(x)) = cos(x)*cos(x)-sin(x)*sin(x)`;
   `d/dx(x^-2) = -2*x^-3`.
5. A expressão impressa por `DERIV` é re-parseável e confere com diferenças
   finitas; regra do quociente confere em dois pontos.
6. Erros sintáticos e de domínio geram `ERROR:` e código 1, sem poluir stdout.
7. Saída determinística em execuções repetidas.
8. **Zero vazamentos**: `node_free()` é chamado em todos os caminhos, incluindo
   o de erro; `symbolic_live_nodes()` retorna 0 após 500 iterações que
   exercitam também expressões malformadas.

### Exceção: Valgrind no Windows

O ambiente de desenvolvimento possui GCC 6.3.0/MinGW e **não** possui Valgrind; não é
possível fingir um relatório dele. Em vez disso, a suíte usa o contador
determinístico `symbolic_live_nodes()` (o único heap usado pelo programa são
os nós da AST) e o comando `stress`, que verifica 0 nós vivos ao final,
inclusive após falhas de parse. Em sistemas Linux com Valgrind instalado, a
verificação adicional seria:

```sh
valgrind --leak-check=full ./symbolic diff "3*x^2 + sin(x)" x
```

## Nota sobre o selo "C17"

O GCC 6.3.0 deste ambiente não aceita `-std=c17`. O código usa estritamente o
subconjunto C11 compatível com C17 (sem recursos de C23); com GCC ≥ 8 compila
com `-std=c17` sem alterações.
