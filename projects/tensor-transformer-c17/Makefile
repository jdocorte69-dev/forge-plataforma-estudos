# Motor de Tensores e Transformer em C11 puro — sem dependências externas.
# GCC 6.3.0 (MinGW) não oferece -std=c17: compilamos o subconjunto C11.
CC ?= gcc
CCFLAGS ?= -std=c11 -O2 -Wall -Wextra -pedantic
INCLUDES = -Iinclude -Isrc
SOURCES = src/main.c src/tensor.c src/autograd.c src/nn_layers.c src/attention.c src/generate.c
HEADERS = include/tensor.h
TARGET = tensor_cli
RM ?= rm -f

.PHONY: all build test clean

all: build

build: $(TARGET)

$(TARGET): $(SOURCES) $(HEADERS)
	$(CC) $(CCFLAGS) $(INCLUDES) $(SOURCES) -o $(TARGET)

test: $(TARGET)
	python tests/test_tensor.py

clean:
	$(RM) $(TARGET) $(TARGET).exe
