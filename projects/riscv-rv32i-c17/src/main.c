/* ============================================================
   CLI do emulador RV32I:
     rv32i <programa.bin> [max_steps]
     rv32i decode <palavra-em-hexadecimal>
     rv32i --help
   ============================================================ */
#include "riscv.h"
#include <errno.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static const char *const format_names[] = {
  "ILLEGAL", "R", "I", "S", "B", "U", "J"
};

static int usage(const char *prog)
{
  fprintf(stderr,
          "Uso:\n"
          "  %s <programa.bin> [max_steps]  executa e despeja x0..x31\n"
          "  %s decode <hex>               mostra os campos decodificados\n"
          "  %s --help                     esta ajuda\n",
          prog, prog, prog);
  return 2;
}

static int read_file(const char *path, uint8_t **out, size_t *len)
{
  FILE *file;
  long size;
  uint8_t *buffer;

  *out = NULL;
  *len = 0u;
  file = fopen(path, "rb");
  if (file == NULL) {
    return -1;
  }
  if (fseek(file, 0L, SEEK_END) != 0) {
    fclose(file);
    return -1;
  }
  size = ftell(file);
  if (size < 0L || fseek(file, 0L, SEEK_SET) != 0) {
    fclose(file);
    return -1;
  }

  buffer = (uint8_t *)malloc((size_t)size + 1u);
  if (buffer == NULL) {
    fclose(file);
    return -1;
  }
  if (size > 0L && fread(buffer, 1u, (size_t)size, file) != (size_t)size) {
    free(buffer);
    fclose(file);
    return -1;
  }
  fclose(file);
  *out = buffer;
  *len = (size_t)size;
  return 0;
}

static int decode_command(const char *hex)
{
  char *end = NULL;
  unsigned long raw;
  RiscvInst inst;
  int decoded;

  errno = 0;
  raw = strtoul(hex, &end, 16);
  if (end == hex || *end != '\0' || errno == ERANGE ||
      raw > 0xffffffffUL) {
    fprintf(stderr, "ERRO: '%s' não é uma palavra hexadecimal de 32 bits.\n",
            hex);
    return 1;
  }

  decoded = riscv_decode((uint32_t)raw, &inst);
  printf("DECODE word=0x%08lx format=%s opcode=0x%02lx funct3=0x%01lx "
         "funct7=0x%02lx rs1=%u rs2=%u rd=%u imm=0x%08lx\n",
         (unsigned long)inst.word,
         format_names[(unsigned int)inst.format],
         (unsigned long)inst.opcode,
         (unsigned long)inst.funct3,
         (unsigned long)inst.funct7,
         inst.rs1, inst.rs2, inst.rd,
         (unsigned long)inst.imm);
  (void)decoded;  /* campos são impressos também para opcode inválido */
  return 0;
}

static int run_command(const char *path, uint32_t max_steps)
{
  RiscvCPU cpu;
  uint8_t *bytes = NULL;
  size_t len = 0u;
  int result;

  if (read_file(path, &bytes, &len) != 0) {
    fprintf(stderr, "ERRO: não foi possível ler '%s'.\n", path);
    return 1;
  }
  if (riscv_load_program(&cpu, bytes, len) != 0) {
    fprintf(stderr, "ERRO: imagem binária inválida (esperado RVV1).\n");
    free(bytes);
    return 1;
  }
  free(bytes);

  result = riscv_run(&cpu, max_steps);
  printf("RV32I PC=0x%08lx STEPS=%lu HALTED=%d\n",
         (unsigned long)cpu.pc, (unsigned long)cpu.steps, cpu.halted);
  printf("A0=0x%08lx\n", (unsigned long)riscv_reg(&cpu, 10u));
  riscv_dump_registers(&cpu, stdout);

  if (result < 0) {
    fprintf(stderr, "ERRO: instrução ou endereço inválido.\n");
    return 1;
  }
  return 0;
}

int main(int argc, char **argv)
{
  if (argc == 2 && strcmp(argv[1], "--help") == 0) {
    return usage(argv[0]);
  }
  if (argc == 3 && strcmp(argv[1], "decode") == 0) {
    return decode_command(argv[2]);
  }
  if (argc == 2 || argc == 3) {
    uint32_t max_steps = RISCV_DEFAULT_STEPS;
    if (argc == 3) {
      char *end = NULL;
      unsigned long value;
      errno = 0;
      value = strtoul(argv[2], &end, 10);
      if (end == argv[2] || *end != '\0' || errno == ERANGE ||
          value == 0u || value > 0xffffffffUL) {
        fprintf(stderr, "ERRO: max_steps deve ser um inteiro positivo.\n");
        return 1;
      }
      max_steps = (uint32_t)value;
    }
    return run_command(argv[1], max_steps);
  }
  return usage(argv[0]);
}
