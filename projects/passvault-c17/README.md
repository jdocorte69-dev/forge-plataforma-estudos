# PassVault-C17 — projeto integrador FORGE 10.0 #5

> ## ⚠️ AVISO PRINCIPAL — MODO DE REFERÊNCIA, NÃO É CRIPTOGRAFIA DE PRODUÇÃO
>
> **Este projeto NÃO usa Argon2id e NÃO usa AES-256-GCM / ChaCha20-Poly1305.**
> O compilador local (GCC 6.3.0 MinGW) não fornece essas primitivas, e este
> scaffold **não finge tê-las**. O que existe aqui é um KDF documentado
> (PBKDF-HMAC-SHA256 iterado) e um AEAD didático (XOR com keystream
> HMAC-SHA256 + tag HMAC-SHA256, *encrypt-then-MAC*).
>
> **NÃO ARMAZENE SEGREDOS REAIS NESTE COFRE.** Não há resistência a
> GPU/ASIC/memória (Argon2id), não há nonce por mensagem, e o provider de
> randomização é usado apenas para o salt. O formato do arquivo começa com
> `PVLTREF1` justamente para ninguém confundir o resultado com um cofre
> production-ready. Veja [`EXCEPTION.md`](EXCEPTION.md).

## Objetivo

Implementar a interface CLI e o contrato de dados do cofre
(`init` / `add` / `list` / `get` / `verify`) de forma **honesta e testável**,
com pontos de integração explícitos para as primitivas exigidas pela especificação:

| Exigência especificada | Implementação local | Ponto de troca em produção |
| --- | --- | --- |
| Argon2id, 64 MiB, 3 iterações, salt de 16 bytes do CSPRNG | PBKDF-HMAC-SHA256, 60000 rodadas, salt de 16 bytes do CSPRNG do SO | `src/crypto_kdf.c` → `pv_kdf_derive()` |
| AES-256-GCM ou ChaCha20-Poly1305 com tag | XOR keystream HMAC-SHA256 + MAC HMAC-SHA256 sobre cabeçalho cifrado | `src/crypto_aead.c` → `pv_aead_encrypt()` / `pv_aead_decrypt()` |
| Rejeitar arquivos adulterados | tag HMAC-SHA256 verificada **antes** de gerar plaintext | `pv_ct_memcmp()` |
| Comparação em tempo constante | `pv_ct_memcmp()` semearly-exit | `src/secure_mem.c` |
| Zeroização de RAM com segredos | `pv_secure_zero()` com ponteiro `volatile` | trocar por `explicit_bzero` / `memset_s` |

O CSPRNG é `/dev/urandom` em POSIX e `RtlGenRandom` (carregado de
`advapi32.dll`) no Windows — não é `rand()`.

## Compilação e aceite

```sh
# Windows: use mingw32-make ou make do MSYS2
make
make test

# Equivalente sem make:
gcc -std=c11 -O2 -Wall -Wextra -pedantic -Iinclude -Isrc \
    src/main.c src/crypto_kdf.c src/crypto_aead.c src/secure_mem.c -o passvault
python tests/test_passvault.py
```

A suíte imprime `N/N verificações do PassVault-C passaram.` e cobre: compilação
sem avisos, criação do cofre, roundtrip `add`/`get`, senha errada, ciphertext e
cabeçalho adulterados, ausência de plaintext no arquivo, `list`, `verify`,
reabertura estável, comparação em tempo constante, zeroização, senha via
`stdin`, salts distintos e substituição de entrada duplicada.

Nota sobre o selo C17: o GCC 6.3.0 não aceita `-std=c17`; o código usa o
subconjunto compatível com C11 (como no projeto `mini-db-c17`).

## Uso da CLI

```sh
passvault init   <cofre> <senha>
passvault add    <cofre> <senha> <servico> <segredo>
passvault list   <cofre> <senha>
passvault get    <cofre> <senha> <servico>
passvault verify <cofre> <senha>
passvault selftest                      # propriedades CT/zero, sem cofre
```

Use `-` no lugar da senha para lê-la de uma linha de `stdin` (evita expor a
senha na lista de processos). Mesmo assim, isso **não** é manuseio seguro de
segredos em produção: a senha passa pela memória do processo e pelo terminal.

Saídas: `INIT_OK ROUNDS <n>`, `ADD_OK <servico>`, `ENTRY <servico>` + `COUNT <n>`,
`VERIFY_OK <n>`, `CT_OK 3`, `ZERO_OK <n>`. Falhas de autenticação usam **uma
única** mensagem genérica para senha errada e arquivo adulterado, com código
de saída 1 — sem distinção que sirva como oráculo.

## Formato do arquivo (referência)

Inteiros big-endian; tudo até o tag é autenticado:

```
[0..7]    "PVLTREF1"          magic que rotula o modo de referência
[8..11]   versão = 1
[12..15]  rounds do KDF
[16..31]  salt (16 bytes, CSPRNG)
[32..35]  tamanho do payload cifrado
[36..]    payload = plaintext XOR keystream HMAC-SHA256
[..-32..] tag = HMAC-SHA256(chave_auth, cabeçalho || payload)
```

Plaintext serializado: `u16 len_servico | servico | u16 len_segredo | segredo`.
O cofre é escrito em `<cofre>.tmp` e renomeado ao final; `init` não substitui
um arquivo existente; `add` substitui o segredo de um serviço já presente.

## Limites conhecidos (de propósito)

- 256 entradas, serviço até 128 bytes, segredo até 512 bytes, payload até 1 MiB.
- Sem nonce por mensagem: o salt é reutilizado como contexto; em produção,
  usar nonce aleatório de 12 bytes por operação com GCM.
- Sem *key stretching* resistente a hardware paralelo; 60000 rodadas de
  HMAC-SHA256 não substituem Argon2id.
- `pv_ct_memcmp` elimina retorno antecipado, mas não promete resistência a
  ataques de microarquitetura; `pv_secure_zero` usa `volatile` (equivalente
  local a `explicit_bzero`), sem garantias contra swap/coredumps.
- Nenhum segredo, senha, salt ou chave é commitado neste repositório.

## Integração futura (ordem recomendada)

1. Implementar `pv_kdf_derive()` em `src/crypto_kdf.c` com
   `argon2id_hash_raw(3, 64 * 1024, 1, senha, tam, salt, 16, chave64, 64)` e
   dividir `chave64[0..31]`/`chave64[32..63]`; atualizar `rounds` no cabeçalho
   para os parâmetros Argon2 e versionar o formato (`PVLT0002`).
2. Implementar `pv_aead_encrypt()`/`pv_aead_decrypt()` em
   `src/crypto_aead.c` com AES-256-GCM (EVP/OpenSSL) ou ChaCha20-Poly1305
   (libsodium), com nonce único e AAD = cabeçalho; adicionar nonce ao formato.
3. Trocar `pv_secure_zero` por `explicit_bzero`/`memset_s` e revisar o
   manuseio da senha (TTY, `mlock`, desabilitar core dump).
4. Rodar a suíte atual + testes de vetores conhecidos (KAT) das bibliotecas
   escolhidas antes de qualquer uso real.

A spec Vol. 6 §2 já registrava essas bibliotecas como dependências externas;
`EXCEPTION.md` registra o desvio e o requisito de produção.
