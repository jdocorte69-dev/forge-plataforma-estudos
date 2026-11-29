# PassVault-C17 -- modo de referencia, sem dependencias externas.
# GCC 6.3.0 (MinGW) nao oferece -std=c17: usamos o subconjunto C11.
# No Windows, o make equivalente e mingw32-make (ou make do MSYS2).
# '=' e necessario porque mingw32-make ja define CC=cc por padrao.
# Ainda pode ser sobrescrito na linha de comando: make CC=clang.
CC = gcc
CCFLAGS ?= -std=c11 -O2 -Wall -Wextra -pedantic
INCLUDES = -Iinclude -Isrc
SOURCES = src/main.c src/crypto_kdf.c src/crypto_aead.c src/secure_mem.c
TARGET = passvault

.PHONY: all test clean

all: $(TARGET)

$(TARGET): $(SOURCES) include/passvault.h
	$(CC) $(CCFLAGS) $(INCLUDES) $(SOURCES) -o $(TARGET)

test: $(TARGET)
	python tests/test_passvault.py

# Python e obrigatorio para 'test', entao tambem o usamos para 'clean':
# mingw32-make nao traz 'rm' no PATH e 'del' do cmd nao e portatil.
clean:
	python -c "import pathlib; [p.unlink() for pat in ('$(TARGET)', '$(TARGET).exe', '*.tmp') for p in pathlib.Path('.').glob(pat)]"
