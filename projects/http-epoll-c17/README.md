# Servidor HTTP/1.1 concorrente de alta performance em C17 com epoll

Projeto integrador #4 do Portfólio FORGE 10.0 (Vol. 6 §2). Servidor
**event-driven, não bloqueante**, com pool de threads para trabalho de disco,
Keep-Alive, arquivos estáticos e respostas JSON dinâmicas. Sem bibliotecas
externas, sem segredos, sem dependências de terceiros.

## Arquitetura

```
                 +-------------------+
 accept() ------->| slots de conexão  |  (fd por conexão, dono único)
                 +---------+---------+
                           | EPOLLIN (edge-triggered, lê até EAGAIN)
                           v
                 +-------------------+
                 | parser HTTP/1.1   |  buffer fixo, máquina de estados
                 +---------+---------+
                           |
              +------------+-------------+
              |                          |
      GET /api/* (JSON)          GET /arquivo (disco)
              |                          |
              |                  +-------v--------+   +----------------+
              |                  | pool de workers|--->| fila de        |
              |                  | pthread/Win32  |    | conclusões     |
              |                  +----------------+    +-------+--------+
              |                                               | evento
              +--------------------+---------------------------+
                                   v
                       EPOLLOUT (edge-triggered) -> Keep-Alive
```

- **Socket:** `getaddrinfo` + `SO_REUSEADDR` + `listen` + `O_NONBLOCK`
  (`ioctlsocket(FIONBIO)` no Windows).
- **Linux:** `epoll_create` com `EPOLLET`. `EPOLLIN` e `EPOLLOUT` são
  alternados por `EPOLL_CTL_MOD`: sem resposta pendente, a conexão só escuta
  leitura; durante uma tarefa de disco, não assina evento algum. Cada evento
  de leitura/escrita é drenado até `EAGAIN`.
- **Worker pool:** as threads leem arquivos fora do event loop e publicam a
  resposta pronta numa fila protegida por mutex; o loop anexa o buffer e
  habilita a escrita. É o caminho "disk-heavy" exigido pela especificação.
- **Parser:** buffer fixo de 8192 bytes, sem `malloc`, com limites rígidos de
  URI, cabeçalhos e corpo. Rejeita CRLF inválido, `Content-Length` conflitante,
  `Transfer-Encoding: chunked` e estouro de buffer.
- **Construtor de resposta:** gera `Status-Line`, `Server`, `Connection`,
  `Content-Type`, `Content-Length` opcional, CRLF final e corpo, com
  `snprintf` limitado ao buffer fixo.
- **Zero fd leaks:** `conn_schedule_close()` é o único ponto que chama
  `net_close()`. Se existir tarefa em voo, a estrutura da conexão sobrevive até
  a fila de conclusões ser drenada; fd do listener e do epoll também são
  fechados no encerramento. Há timeout de ociosidade configurável.

Limites atuais: 8192 bytes de requisição, 2048 de corpo, 4096 por arquivo
estático, 24 cabeçalhos, 512 bytes de URI. **Não há pipelining** (uma resposta
em voo por conexão) nem corpos `chunked` em requisições — ambos são decisões
explícitas para manter o parser determinístico e auditável.

## Exceção Windows: epoll é Linux-only

`epoll` não existe no Windows. Todo o código específico de epoll está dentro de
`#ifdef __linux__` em `src/epoll_loop.c`. No Windows (`#else`) o mesmo arquivo
compila um **fallback documentado com `select()`** sobre sockets não
bloqueantes (`WSAStartup`, `ioctlsocket(FIONBIO)`, `WSAGetLastError`), com
timeout de 10 ms para drenar a fila de conclusões. O fallback é funcional, mas
**não é C10K**: `FD_SETSIZE` do Winsock é 64, então o servidor limita o fallback
a 62 conexões simultâneas. A escala C10K é atribuída apenas ao alvo Linux.

O parser (`src/http_parser.c`) e o construtor de respostas **não incluem
nenhum cabeçalho de sistema** e são compilados e testados no Windows pelo
`tests/test_http.py`. A camada de rede (`src/net.c`) e o pool
(`src/worker_pool.c`) têm implementações POSIX/Win32 isoladas por `#ifdef`.

### Nota "C17"

O compilador local é GCC 6.3.0 / MinGW, que não oferece `-std=c17`. O código
usa estritamente o subconjunto compatível com C11 e é compilado com
`-std=c11 -O2 -Wall -Wextra -pedantic` com **zero avisos**. O mesmo código
compila com `-std=c17` em GCC ≥ 8.

## Compilação, execução e testes

Windows (MinGW, neste ambiente):

```powershell
mingw32-make                  # harness portátil do parser/resposta
mingw32-make test             # 15 verificações (inclui o fallback Windows)
mingw32-make windows-server   # servidor completo com fallback select()
.\http_server.exe --addr 127.0.0.1 --port 8080 --workers 4 --root .\public
```

Linux:

```sh
make linux                    # servidor completo com epoll ET + harness
make test
./http_server --addr 127.0.0.1 --port 8080 --workers 4 --root ./public
```

Opções: `--addr`, `--port`, `--workers`, `--max-conn`, `--timeout`, `--root`.

Endpoints:

| Método | URI | Resposta |
| --- | --- | --- |
| GET | `/api/status` | JSON dinâmico com número de workers |
| POST | `/api/echo` | JSON com até 512 bytes do corpo enviado |
| GET | `/arquivo.ext` | Arquivo estático sob `--root` (travessia `..` bloqueada) |
| qualquer | demais métodos | `405 Method Not Allowed` |

## Aceite verificado localmente

`python tests/test_http.py` executou **15/15 verificações** neste ambiente
(Windows/GCC 6.3.0), incluindo:

1. compilação do parser e do servidor com zero avisos;
2. parse de GET e POST com cabeçalhos, corpo e `Content-Length`;
3. rejeição de requisições malformadas (versão, LF sem CR, cabeçalho inválido);
4. cabeçalhos case-insensitive e valores aparados;
5. detecção de Keep-Alive em HTTP/1.0 e HTTP/1.1 (`close`/`keep-alive`);
6. builder: status/reason, `Server`, `Connection`, `Content-Type`,
   `Content-Length` e separação CRLF;
7. fronteiras de chunk: alimentação byte a byte e cortes dentro do corpo;
8. 2000 ciclos `feed`/`parse`/`consume` sem resíduo no buffer;
9. requisição acima do limite rejeitada sem estouro;
10. Keep-Alive real: três respostas na mesma conexão TCP;
11. arquivo estático via worker pool + 404;
12. JSON dinâmico em GET e POST;
13. ciclo de fd: `Connection: close` encerra de fato e 30 conexões
    sequenciais continuam funcionando.

## Benchmark: metodologia (a medir)

**Nenhum número de vazão foi medido neste ambiente Windows**, portanto não
há aqui nenhuma alegação de "50k req/s". Para medir no alvo Linux:

```sh
# 1) aquecimento
wrk -t4 -c100 -d5s  http://127.0.0.1:8080/api/status
# 2) medição (3 repetições, registrar mediana)
wrk -t4 -c500 -d30s http://127.0.0.1:8080/api/status
wrk -t4 -c1000 -d30s -k http://127.0.0.1:8080/api/status

# alternativa com ab (Keep-Alive é -k)
ab -n 100000 -c 200 -k http://127.0.0.1:8080/api/status
```

Metodologia: loopback, mesmo host cliente/servidor, 5 s de aquecimento,
3 execuções de 30 s, `wrk -t<cores>`, conexões 100/500/1000, registrar
**req/s, latência p99 e erros**. Para arquivos estáticos, repetir com
`GET /hello.txt` e um arquivo pequeno; para o caminho do worker pool,
comparar com `/api/status` (sem disco). Anotar CPU/RAM do host.

Verificação de vazamento de fd durante o teste (Linux):

```sh
PID=$(pgrep -f 'http_server --addr')
watch -n1 "ls /proc/$PID/fd | wc -l"
# após encerrar todos os clientes, contagem volta ao baseline
# (listener + epoll + stdio)
```

Os resultados devem ser preenchidos aqui com os números **observados**.
O fallback Windows usa `select()` e limite de 62 conexões; não deve ser
usado como base para a meta C10K.

## Arquivos

- `include/http_server.h` — API do parser, do builder, config e tipos internos.
- `src/http_parser.c` — parser stateful portátil + respostas/JSON.
- `src/net.c` — sockets POSIX/Winsock (SO_REUSEADDR, não bloqueante, recv/send).
- `src/epoll_loop.c` — epoll ET (Linux) e fallback select (Windows), worker
  tasks, Keep-Alive e ciclo de vida dos fds.
- `src/worker_pool.c` — pool de threads pthread/Win32.
- `src/main.c` — CLI.
- `tests/parser_harness.c` — executor da API portátil para os testes Python.
- `tests/test_http.py` — suíte de aceite com 15 verificações.
- `Makefile` — `all`, `linux`, `windows-server`, `test`, `clean`.
