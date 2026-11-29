/* ============================================================
   RISC-V RV32I C17 — API pública do emulador.

   GCC 6.3.0 (MinGW) não oferece -std=c17; este arquivo usa
   estritamente o subconjunto compatível com C11/C17.
   ============================================================ */
#ifndef RISCV_H
#define RISCV_H

#include <stddef.h>
#include <stdint.h>
#include <stdio.h>

/* Memória simulada: 64 KiB. O código é carregado a partir de 0x00000000
   e a seção .data do montador a partir de RISCV_DATA_BASE. */
#define RISCV_RAM_SIZE       0x10000u
#define RISCV_DATA_BASE      0x1000u
#define RISCV_MAGIC          0x31565652u  /* "RVV1" em little-endian */
#define RISCV_DEFAULT_STEPS  1000000u

/* Formato da instrução, após o isolamento dos campos. */
typedef enum {
  RISCV_FMT_ILLEGAL = 0,
  RISCV_FMT_R,
  RISCV_FMT_I,
  RISCV_FMT_S,
  RISCV_FMT_B,
  RISCV_FMT_U,
  RISCV_FMT_J
} RiscvFormat;

/* Campos extraídos de uma palavra de 32 bits, já com o imediato
   reconstruído e estendido para 32 bits (com sinal). */
typedef struct {
  uint32_t word;
  uint32_t opcode;
  uint32_t funct3;
  uint32_t funct7;
  unsigned int rs1;
  unsigned int rs2;
  unsigned int rd;
  uint32_t imm;
  RiscvFormat format;
} RiscvInst;

/* Estado da CPU. O PC sempre aponta para uma palavra alinhada. */
typedef struct {
  uint32_t regs[32];   /* x0..x31; x0 é sempre zero */
  uint32_t pc;
  uint8_t ram[RISCV_RAM_SIZE];
  uint32_t code_size;  /* bytes de código carregados */
  uint32_t steps;      /* instruções executadas com sucesso */
  int halted;          /* 1 quando a execução terminou */
} RiscvCPU;

/* Inicializa (zera) toda a CPU. */
void riscv_init(RiscvCPU *cpu);

/* Carrega uma imagem binária: cabeçalho (magic, n_words), palavras de
   código e palavras de dados. Retorna 0 em caso de sucesso, -1 se o
   formato for inválido. Em caso de erro a CPU permanece zerada. */
int riscv_load_program(RiscvCPU *cpu, const uint8_t *bytes, size_t len);

/* Decodifica uma palavra. Retorna 0 para opcode conhecido e -1 para
   opcode desconhecido (inst->format = RISCV_FMT_ILLEGAL). */
int riscv_decode(uint32_t word, RiscvInst *inst);

/* Executa uma instrução. Retorna 1 se executou, 0 se já estava parada ou
   se o PC saiu do programa (fim normal), -1 em instrução/endereço inválido. */
int riscv_step(RiscvCPU *cpu);

/* Executa no máximo max_steps instruções. Retorna a quantidade executada
   ou -1 em caso de instrução/endereço inválido. */
int riscv_run(RiscvCPU *cpu, uint32_t max_steps);

/* Valor de um registrador (x0 sempre devolve 0). */
uint32_t riscv_reg(const RiscvCPU *cpu, unsigned int n);

/* Imprime x0..x31 em hexadecimal, um por linha. */
void riscv_dump_registers(const RiscvCPU *cpu, FILE *out);

#endif
