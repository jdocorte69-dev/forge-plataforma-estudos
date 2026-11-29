# Alocador de Memória Dinâmica Customizado — FORGE 10.0 (Vol. 6 §2, projeto 2)

Implementação de heap allocator em C **sem `malloc`/`free` da libc**: `my_malloc`,
`my_free`, `my_realloc`, `my_init`, `my_stats`, além de `my_set_policy`,
`my_validate` e `my_backend_name`. Projeto autônomo, sem bibliotecas externas.

## Arquitetura

```
include/myallocator.h   API pública, tipos, constantes (MY_ALIGNMENT = 16)
src/allocator.c         cabeçalho, listas, estratégias, fusão, backend de memória
src/main.c              CLI de demonstração, estatísticas e carga de estresse
tests/test_allocator.py suíte de aceite (12 verificações)
Makefile                all / test / stress / clean
```

### Layout do bloco

Cada bloco é precedido por um cabeçalho:

```c
typedef struct block {
    size_t size;             /* tamanho total do bloco, cabeçalho incluído */
    size_t requested;        /* bytes pedidos pelo chamador */
    unsigned int is_free;
    unsigned int magic;      /* sentinela para detectar free duplo/inválido */
    struct block *next;      /* lista física em ordem de endereço */
    struct block *prev;
    struct block *free_next; /* lista encadeada de blocos livres */
} block_t;
```

O cabeçalho é arredondado para múltiplo de 16 (`HEADER_SIZE` = 32 bytes no
MinGW 32-bit deste ambiente; 48 bytes em alvos 64-bit). Como a origem do heap é
alinhada e todo `size` de bloco é múltiplo de 16, **todo payload satisfaz
alinhamento estrito de 16 bytes**. O ponteiro devolvido é
`(unsigned char *)bloco + HEADER_SIZE`.

Duas estruturas coexistem:

- **lista física** duplamente encadeada (`next`/`prev`), usada para localizar
  vizinhos em O(1) durante a coalescência;
- **lista de livres** singly linked (`free_next`), percorrida na busca.

### Algoritmos

| Operação | Comportamento |
| --- | --- |
| Busca | `first-fit` (primeiro bloco suficiente) ou `best-fit` (menor bloco suficiente); configurável por `my_init` / `my_set_policy`. |
| Extensão | O backend entrega blocos de pelo menos **64 KiB**; o excedente vira um bloco livre. |
| Divisão | `split_block` separa o restante quando sobram pelo menos `HEADER_SIZE + 16` bytes; o restante entra na lista de livres. |
| Coalescência | Após cada liberação, funde com o vizinho seguinte e depois com o anterior. A fusão exige **contiguidade exata de endereço**, para não cruzar regiões `sbrk` e `mmap`. |
| `my_realloc` | Encolhe no próprio bloco; cresce absorvendo o vizinho livre quando possível; caso contrário aloca novo, copia o prefixo com `memcpy` e libera o antigo. Preserva `min(tamanho_antigo, tamanho_novo)` bytes. |
| `my_malloc(0)` | Devolve um bloco mínimo válido (payload de 16 bytes), liberável com `my_free`. |
| `my_realloc(p, 0)` | Libera `p` e devolve `NULL`. |
| `my_free` | `NULL` é no-op; ponteiro com magic inválido, desalinhado ou já livre é ignorado e contado em `invalid_frees` (free duplo seguro). |

`my_stats()` devolve contadores de alocações, liberações, divisões, fusões,
extensões, blocos, bytes pedidos e erros — sem alocar memória para isso.

## Backend e exceção de plataforma

**Linux (`#ifdef __linux__`)**: `sbrk()` é a primeira tentativa de extensão; se
falhar (limite de break ou pedido muito grande), usa-se `mmap(MAP_ANONYMOUS |
MAP_PRIVATE)`. Regiões diferentes nunca são fundidas, graças à checagem de
contiguidade.

**Windows e demais plataformas**: `sbrk`/`mmap` **não existem**. O backend é uma
**arena estática alinhada de 8 MiB** (`MY_ARENA_BYTES`, reservada em `.bss`) e
gerida por um cursor. Quando a arena se esgota, `my_malloc` retorna `NULL` —
nunca há chamada a `malloc`/`free` da libc nem a qualquer biblioteca externa.
Para cargas maiores, aumente `MY_ARENA_BYTES` em `include/myallocator.h` e
recompile. `my_init` reinicia o cursor da arena.

Esta exceção é intencional e documentada: o código de `src/allocator.c` não
contém `malloc`, `free`, `calloc` ou `realloc`; apenas `src/main.c` (harness de
teste) usa funções da libc como `printf` e `strtoul`.

### Nota sobre o selo "C17"

O compilador local é **GCC 6.3.0 / MinGW.org**, que não oferece `-std=c17`. O
código usa estritamente o **subconjunto C11 compatível com C17** (`_Alignas`,
`_Static_assert`, `<stdint.h>`), compilando com
`-std=c11 -Wall -Wextra -pedantic` e **zero avisos**. Em GCC ≥ 8, o mesmo código
compila com `-std=c17` sem alterações.

## Compilação e aceite

```sh
gcc -std=c11 -O2 -Wall -Wextra -pedantic -Iinclude -Isrc \
    src/main.c src/allocator.c -o myallocator
python tests/test_allocator.py
```

No Windows, o Make disponível é `mingw32-make` (não `make`):

```sh
mingw32-make          # compila
mingw32-make test     # compila e roda a suíte de aceite
mingw32-make stress   # 100.000 ciclos diretos pela CLI
mingw32-make clean
```

### CLI

```
myallocator demo                 # demonstração rápida + estatísticas
myallocator stats                # backend, alinhamento, cabeçalho e contadores
myallocator align 200            # 200 blocos com pedidos não alinhados
myallocator patterns 512         # escrita/leitura e reciclagem de 512 blocos
myallocator coalesce             # fusão determinística de blocos adjacentes
myallocator fit first|best       # alternância de estratégia
myallocator stress 12345 100000  # carga aleatória com verificação de padrões
myallocator doublefree           # free duplo não corrompe o heap
myallocator zero                 # my_malloc(0) e my_realloc(p, 0)
myallocator realloc              # preservação de prefixo ao crescer/encolher
myallocator exhaust              # esgotamento da arena retorna NULL
```

## Critérios de aceite verificados

1. Compilação com `-std=c11 -Wall -Wextra -pedantic`, nenhum aviso.
2. Alinhamento de 16 bytes em 200 alocações de tamanhos ímpares/não alinhados.
3. Padrões de bytes preservados em 512 blocos, incluindo memória reciclada.
4. Coalescência comprovada por estatísticas (`coalesces >= 1`) e lista íntegra.
5. `first-fit` e `best-fit` selecionáveis e funcionais.
6. **100.000 ciclos aleatórios** de `my_malloc`/`my_free` com zero corrupções e
   validação final das listas.
7. Free duplo detectado (`invalid_frees = 1`) sem corromper o heap.
8. `my_malloc(0)` e `my_realloc(p, 0)` tratados sem falha.
9. `my_realloc` preserva 16 bytes de prefixo ao crescer e encolher.
10. Esgotamento da arena devolve `NULL` sem corromper o heap.
11. Backend reporta `alignment=16` e o nome da arena em uso.

A suíte imprime ao final: `12/12 verificações do Alocador C17 passaram.`
