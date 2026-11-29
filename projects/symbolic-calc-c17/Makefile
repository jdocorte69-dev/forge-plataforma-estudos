# Symbolic Calc C17 - compilacao sem dependencias externas.
# GCC 6.3.0 (MinGW) nao oferece -std=c17; o codigo usa apenas o
# subconjunto C11 compativel com C17, da mesma forma que o projeto irmao.
CC = gcc
CFLAGS ?= -std=c11 -O2 -Wall -Wextra -pedantic
INCLUDES = -Iinclude
SOURCES = src/lexer.c src/parser.c src/ast.c src/diff.c src/main.c
HEADERS = include/symbolic.h
PYTHON ?= python

ifeq ($(OS),Windows_NT)
EXT := .exe
else
EXT :=
endif
TARGET := symbolic$(EXT)

.PHONY: all build test clean

all: build

build: $(TARGET)

$(TARGET): $(SOURCES) $(HEADERS)
	$(CC) $(CFLAGS) $(INCLUDES) $(SOURCES) -o $@ -lm

test: build
	$(PYTHON) tests/test_symbolic.py

clean:
	$(PYTHON) -c "import pathlib; [p.unlink(missing_ok=True) for p in (pathlib.Path('symbolic'), pathlib.Path('symbolic.exe'))]"
