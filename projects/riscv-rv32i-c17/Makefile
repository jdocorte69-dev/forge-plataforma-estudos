# RISC-V RV32I C17 — compilação sem dependências externas.
# GCC 6.3.0 (MinGW) não oferece -std=c17: o código usa o subconjunto C11.
# No Windows use `mingw32-make` (ou `make` do MSYS).

CC = gcc
CCFLAGS ?= -std=c11 -O2 -Wall -Wextra -pedantic
INCLUDES = -Iinclude
SOURCES = src/decode.c src/execute.c src/main.c
HEADERS = include/riscv.h
PYTHON ?= python

ifeq ($(OS),Windows_NT)
TARGET = rv32i.exe
else
TARGET = rv32i
endif

.PHONY: all test clean

all: $(TARGET)

$(TARGET): $(SOURCES) $(HEADERS)
	$(CC) $(CCFLAGS) $(INCLUDES) $(SOURCES) -o $(TARGET)

test: $(TARGET)
	$(PYTHON) tests/test_riscv.py

clean:
	$(PYTHON) -c "from pathlib import Path; [p.unlink() for p in (Path('rv32i'), Path('rv32i.exe')) if p.exists()]"
