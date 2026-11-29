# Alocador C17 — compilação sem dependências externas.
# GCC 6.3.0 (MinGW) não oferece -std=c17; o código usa apenas o subconjunto
# compatível com C11, por isso CCFLAGS usa -std=c11.
#
# No Windows o comando disponível é mingw32-make (não "make").
CC = gcc
PYTHON ?= python
CCFLAGS ?= -std=c11 -O2 -Wall -Wextra -pedantic
INCLUDES = -Iinclude -Isrc
SOURCES = src/main.c src/allocator.c
HEADERS = include/myallocator.h

ifeq ($(OS),Windows_NT)
EXE_EXT = .exe
else
EXE_EXT =
endif
TARGET = myallocator$(EXE_EXT)

ifeq ($(OS),Windows_NT)
CLEAN_CMD = $(PYTHON) -c "import pathlib; [p.unlink(missing_ok=True) for p in pathlib.Path('.').glob('$(TARGET)*')]"
else
CLEAN_CMD = rm -f $(TARGET) $(TARGET).exe
endif

.PHONY: all test stress clean

all: $(TARGET)

$(TARGET): $(SOURCES) $(HEADERS)
	$(CC) $(CCFLAGS) $(INCLUDES) $(SOURCES) -o $(TARGET)

test: $(TARGET)
	$(PYTHON) tests/test_allocator.py

stress: $(TARGET)
	./$(TARGET) stress 12345 100000

clean:
	$(CLEAN_CMD)
