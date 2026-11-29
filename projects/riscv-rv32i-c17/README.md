# Emulador de CPU RISC-V (RV32I) e Montador — FORGE 10.0 (Projeto 3)

Emulador didático de RV32I em C, com ciclo **fetch → decode → execute**, 32
registradores de 32 bits (`x0..x31`, com `x0` sempre zero), PC e 64 KiB de RAM
simulada. O montador em Python converte assembly RV32I em uma imagem binária
que o emulador carrega diretamente.

## Arquitetura

| Arquivo | Papel |
| --- | --- |
| `include/riscv.h` | API pública: `RiscvCPU`, `RiscvInst`, `riscv_init`, `riscv_load_program`, `riscv_decode`, `riscv_step`, `riscv_run`, `riscv_reg`, `riscv_dump_registers`. |
| `src/decode.c` | Isola `opcode`, `funct3`, `funct7`, `rs1`, `rs2`, `rd` e reconstrói os imediatos I/S/B/U/J com extensão de sinal. |
| `src/execute.c` | Carregamento da imagem, leitura/escrita de memória, ALU, desvios e o ciclo de execução. |
| `src/main.c` | CLI: execução com despejo de registradores e modo `decode` para inspeção de palavras. |
| `tools/assembler.py` | Montador em duas passagens (rétulos, `.text`, `.data`, `.word`), sem dependências. |
| `tests/test_riscv.py` | Suíte de aceite: 11 verificações com compilação, decodificação, ALU, memória, desvios, Fibonacci e ordenação. |

Modelo de execução:

1. `riscv_load_program` valida o cabeçalho e copia o código para `0x00000000`
   e os dados da seção `.data` para `0x00001000`.
2. `riscv_step` busca a palavra no PC, decodifica, executa e avança o PC em 4
   bytes (ou para o alvo de desvio). Escritas em `x0` são descartadas.
3. Quando o PC sai da região de código, a CPU para (`HALTED=1`). Isso evita
   laços infinitos e torna o resultado final observável em `a0` (`x10`).
4. `riscv_run` repete `riscv_step` até parar ou atingir `max_steps`
   (padrão: 1.000.000).

### Formato da imagem binária

```
[uint32 magic = 0x31565652 ("RVV1")]
[uint32 n_words]
[n_words × uint32]   código a partir de 0x00000000
[restante × uint32]  dados a partir de 0x00001000
```

Todas as palavras são little-endian.

## Subconjunto ISA implementado

| Formato | Instruções | Opcodes / funct |
| --- | --- | --- |
| R | `ADD`, `SUB`, `XOR`, `SLL`, `SLT`, `SRL` (e `SRA`) | opcode `0x33`; `funct7=0x20` para `SUB`/`SRA` |
| I | `ADDI`, `LW`, `JALR` | `0x13`, `0x03`, `0x67` |
| S | `SW` | `0x23`, `funct3=0x02` |
| B | `BEQ`, `BNE` | `0x63`, `funct3=0x00/0x01` |
| U | `LUI`, `AUIPC` | `0x37`, `0x17` |
| J | `JAL` | `0x6f` |

Aritmética usa `uint32_t` (estouro definido); `SLT` compara como `int32_t`.
A memória só aceita acessos de 4 bytes alinhados dentro dos 64 KiB.

## Sintaxe do montador

- Uma instrução por linha; `#` inicia comentário; maiúsculas/minúsculas são
  indiferentes para mnemônicos, diretivas e registradores.
- Registradores: `x0`..`x31` com apelidos `zero`, `ra`, `sp`, `a0`, `t0`, `t1`,
  `t2`, `s0`. Rótulos diferenciam maiúsculas de minúsculas e são sensíveis ao
  ponto (`loop:`).
- Seções: `.text` (padrão) e `.data`. `.word v1, v2, ...` só aparece em `.data`.
- Imediatos: decimal ou hexadecimal (`0x...`), com sinal opcional.
- `LW`/`SW`/`JALR` usam `deslocamento(base)`, por exemplo `LW x10, 4(x2)`.
- `BEQ`, `BNE` e `JAL` aceitam um rótulo ou um endereço absoluto em bytes; o
  montador calcula o deslocamento relativo e valida faixa e alinhamento.
- `LUI`/`AUIPC` recebem o campo superior de 20 bits (`LUI x2, 1` → `0x1000`).

Exemplo (F(10) = 55 em `a0`):

```asm
.text
ADDI x1, x0, 10
ADDI x2, x0, 0
ADDI x3, x0, 1
BEQ x1, x0, done
loop:
ADD x4, x2, x3
ADDI x2, x3, 0
ADDI x3, x4, 0
ADDI x1, x1, -1
BNE x1, x0, loop
done:
ADDI x10, x2, 0
```

## Compilação, comandos e aceite

```sh
# GCC 6.3.0/MinGW: use mingw32-make (make do MSYS também funciona)
mingw32-make all
mingw32-make test
mingw32-make clean

# Equivalente manual (zero avisos com -Wall -Wextra -pedantic)
gcc -std=c11 -O2 -Wall -Wextra -pedantic -Iinclude \
    src/decode.c src/execute.c src/main.c -o rv32i.exe
python tools/assembler.py programa.s programa.bin
rv32i.exe programa.bin
rv32i.exe decode 0x003100b3
python tests/test_riscv.py
```

A suíte imprime cada verificação e termina com `N/N verificações...`. Ela cobre:

1. compilação sem avisos;
2. decodificação dos campos R;
3. imediatos B/J com sinal e `funct7` de `SUB`;
4. `ADD`/`SUB` (resultados 10 e 4);
5. imutabilidade de `x0`;
6. round-trip `SW`/`LW` em `0x1004`;
7. `BEQ`/`BNE` tomados e não tomados;
8. `JAL` com link em `x1`;
9. Fibonacci montado por `assembler.py` → `a0 = 55`;
10. ordenação de vetor em `.data` (`5,3,9,1,7`) e soma → `a0 = 25`;
11. `LUI`/`AUIPC`/`JALR`.

### Nota sobre o selo "C17"

O compilador disponível (GCC 6.3.0 / MinGW.org) não oferece `-std=c17`. O
código usa somente o subconjunto C11 compatível com C17 (`<stdint.h>`, declarações
em bloco, sem recursos de C23); com GCC ≥ 8 compila também com `-std=c17`.
