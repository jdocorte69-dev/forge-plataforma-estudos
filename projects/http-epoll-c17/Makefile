# Servidor HTTP/1.1 concorrente em C17 — FORGE 10.0 (Vol. 6 §2, projeto 4).
#
# GCC 6.3.0 (MinGW) nao tem -std=c17: o codigo usa o subconjunto C11 e a
# flag padrao e -std=c11 -Wall -Wextra -pedantic com ZERO avisos.
#
#   mingw32-make            -> compila apenas o harness portatil do parser
#   mingw32-make test       -> roda tests/test_http.py (8+ verificacoes)
#   make linux              -> compila o servidor completo com epoll (Linux)
#   mingw32-make windows-server -> compila o fallback select() (Windows)

# '?=' nao funciona aqui: make define CC=cc por padrao, e este host tem gcc.
CC = gcc
CCFLAGS ?= -std=c11 -O2 -Wall -Wextra -pedantic
INCLUDES = -Iinclude -Isrc
PYTHON ?= python

PARSER_TEST = parser_harness
SERVER = http_server
SERVER_SOURCES = src/main.c src/net.c src/epoll_loop.c src/http_parser.c src/worker_pool.c

ifeq ($(OS),Windows_NT)
LIBS = -lws2_32
else
LIBS = -lpthread
endif

.PHONY: all linux windows-server test clean

all: $(PARSER_TEST)

$(PARSER_TEST): src/http_parser.c tests/parser_harness.c include/http_server.h
	$(CC) $(CCFLAGS) $(INCLUDES) src/http_parser.c tests/parser_harness.c -o $(PARSER_TEST)

$(SERVER): $(SERVER_SOURCES) include/http_server.h
	$(CC) $(CCFLAGS) $(INCLUDES) $(SERVER_SOURCES) -o $(SERVER) $(LIBS)

ifeq ($(OS),Windows_NT)
linux:
	@echo "O alvo 'linux' exige epoll e deve ser executado em Linux."
	@echo "Neste host use 'windows-server' (fallback select) e 'test'."
windows-server: $(SERVER)
else
linux: $(SERVER) $(PARSER_TEST)
windows-server:
	@echo "O alvo 'windows-server' exige MinGW/Windows; use 'linux' aqui."
endif

test:
	$(PYTHON) tests/test_http.py

clean:
	$(PYTHON) -c "import glob,os; [os.remove(p) for p in glob.glob('$(PARSER_TEST)*') + glob.glob('$(SERVER)*') if os.path.isfile(p)]"
