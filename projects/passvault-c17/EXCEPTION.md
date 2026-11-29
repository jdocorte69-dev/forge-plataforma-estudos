# EXCEPTION — PassVault-C17 (projeto integrador FORGE 10.0 #5)

## Desvio registrado

A especificação (Vol. 6 §2, Projeto 5 — "Cofre de Senhas CLI Criptográfico
(`PassVault-C`) com CSPRNG, Argon2id e AEAD") exige:

- derivação da chave mestra com **Argon2id**, 64 MiB de memória, 3 iterações e
  salt de 16 bytes do `/dev/urandom` ou CSPRNG do SO;
- **AES-256-GCM** ou **ChaCha20-Poly1305** como AEAD, com rejeição de arquivos
  adulterados pelo tag, comparação em tempo constante e zeroização segura da
  memória que contém plaintext.

Este scaffold **não implementa Argon2id nem AES-GCM/ChaCha20-Poly1305**.
Implementa, de forma explicitamente rotulada como **MODO DE REFERÊNCIA**:

- `src/crypto_kdf.c`: PBKDF-HMAC-SHA256 iterado (60000 rodadas por padrão),
  salt de 16 bytes do CSPRNG do sistema; SHA-256/HMAC implementados no arquivo;
- `src/crypto_aead.c`: XOR com keystream HMAC-SHA256 e tag HMAC-SHA256 sobre
  `cabeçalho || ciphertext` (*encrypt-then-MAC*);
- `src/secure_mem.c`: `pv_ct_memcmp()` sem retorno antecipado e
  `pv_secure_zero()` com ponteiro `volatile`;
- magic do arquivo `PVLTREF1` para deixar o modo de referência evidente.

## Motivo

O ambiente de compilação fornecido é **GCC 6.3.0 (MinGW.org) no Windows**, sem
bibliotecas Argon2id/libsodium/OpenSSL instaladas ou linkáveis. Introduzir uma
implementação própria de Argon2id/GCM apenas para "marcar o requisito" seria
**fingir criptografia** — exatamente o que a especificação e a engenharia
responsável proíbem. A alternativa escolhida foi entregar um esqueleto que
compila com `-std=c11 -Wall -Wextra -pedantic` e **zero avisos**, com testes
locais de todas as propriedades verificáveis, declarando a limitação em alto e
bom som no `README.md`.

## O que NÃO é

- Não é Argon2id: não há dureza de memória (64 MiB) nem 3 iterações; PBKDF2-like
  é mais barato em GPU/ASIC.
- Não é AEAD moderno: não há nonce por mensagem; o keystream é HMAC-SHA256
  em modo contador e o tag é HMAC-SHA256 (construção *encrypt-then-MAC* clássica,
  correta para a demonstração, mas sem as garantias de GCM/Poly1305).
- Não é manejo seguro de senha em produção: a senha é recebida por argumento de
  linha de comando (com opção de `stdin`) e reside em `char[]` no processo.
- Não há proteção contra swap, coredump, keylogger, interceptação de terminal
  ou ataques físicos/memória.
- A suíte de testes atesta o comportamento do scaffold; **não** atesta
  segurança criptográfica.

## Requisito para produção (obrigatório antes de usar segredos reais)

1. Substituir `pv_kdf_derive()` em `src/crypto_kdf.c` por Argon2id com
   `m=64*1024 KiB`, `t=3`, `p=1`, salt de 16 bytes do CSPRNG, produzindo 64
   bytes e separando chave de criptografia e de autenticação; ou
   `crypto_pwhash()` do libsodium com `OPSLIMIT`/`MEMLIMIT` equivalentes.
2. Substituir `pv_aead_encrypt()`/`pv_aead_decrypt()` em `src/crypto_aead.c` por
   AES-256-GCM (OpenSSL EVP, IV de 12 bytes) ou ChaCha20-Poly1305 (libsodium),
   com **nonce único por escrita**, tag de 128 bits verificado **antes** de
   qualquer decrypt/parse e AAD cobrindo todo o cabeçalho.
3. Versionar o formato (novo magic, p.ex. `PVLT0002`) e migrar cofres antigos
   explicitamente: o formato `PVLTREF1` deve ser rejeitado em produção.
4. Substituir `pv_secure_zero()` por `explicit_bzero()`/`memset_s()` quando
   disponíveis; usar leitura de senha via TTY, `mlock`/desativação de core dump
   e tratar a memória que contém plaintext como sensível ate a zeroização.
5. Rodar testes de vetores conhecidos (KAT) das bibliotecas adotadas, testes de
   adulteração bit a bit e auditoria independente antes do lançamento.

Enquanto os itens 1–5 não forem concluídos, este diretório é **material de
estudo e demonstração de arquitetura**, não um cofre de senhas.
