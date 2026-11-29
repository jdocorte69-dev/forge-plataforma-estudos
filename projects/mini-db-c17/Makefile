# Mini-DB C17 — compilação sem dependências externas.
# GCC 6.3.0 (MinGW) não oferece -std=c17; o código usa apenas o subconjunto
# compatível com C11, Por isso CCFLAGS usa -std=c11.
CC ?= gcc
CCFLAGS ?= -std=c11 -O2 -Wall -Wextra -pedantic
INCLUDES = -Iinclude -Isrc
SOURCES = src/main.c src/btree.c src/pager.c src/wal.c
TARGET = minidb

.PHONY: all test clean

all: $(TARGET)

$(TARGET): $(SOURCES) include/minidb.h src/internal.h
	$(CC) $(CCFLAGS) $(INCLUDES) $(SOURCES) -o $(TARGET)

test: $(TARGET)
	python tests/test_minidb.py

clean:
	rm -f $(TARGET) *.exe
