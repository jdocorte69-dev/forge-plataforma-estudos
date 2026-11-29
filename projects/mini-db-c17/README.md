# Mini-DB C17 — projeto integrador do Portfólio FORGE 10

Banco de dados embutido, sem dependências externas, com:

- **B+ Tree** com folhas encadeadas (`O(log N)` para busca, inserção e varredura por intervalo);
- **Pager** de páginas fixas de 4096 bytes com seek de 64 bits;
- **WAL** com CRC32 por registro, `COMMIT` durável e recuperação por redo;
- **CLI** para `init`, `put`, `get`, `range`, `stats`, `recover`, `bulkload`, `verify` e `crashput`.

## Compilação e aceite

```sh
gcc -std=c11 -O2 -Wall -Wextra -pedantic -Iinclude -Isrc \
    src/main.c src/btree.c src/pager.c src/wal.c -o minidb
python tests/test_minidb.py
```

### Nota sobre o selo "C17"

O compilador disponível neste ambiente (GCC 6.3.0 / MinGW.org) não oferece
`-std=c17`. O código usa estritamente o **subconjunto C11 compatível com C17**
(inicialização de ponteiros, `<stdint.h>`, declarações em blocos, sem recursos de C23).
Em ambientes com GCC ≥ 8, o mesmo código compila com `-std=c17` sem alterações.

## Critérios de aceite verificados

1. 4000 inserções e leitura integral sem perda.
2. `range(100, 110)` devolve 11 pares ordenados.
3. Altura da árvore entre 2 e 3 e mais de 10 páginas.
4. Falha simulada após o `COMMIT` do WAL e antes da escrita das páginas:
   a reabertura reaplica o log e preserva 4000 chaves antigas + a nova.
5. Cauda corrompida/truncada do WAL é descartada; dados permanecem íntegros.
6. Reabertura final persiste todo o conteúdo.
