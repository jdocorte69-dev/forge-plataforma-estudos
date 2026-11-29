/* ============================================================
   Execução RV32I: ciclo fetch-decode-execute, memória e carga
   do formato binário gerado por tools/assembler.py.
   ============================================================ */
#include "riscv.h"
#include <string.h>

static uint32_t load32_le(const uint8_t *p)
{
  return (uint32_t)p[0] |
         ((uint32_t)p[1] << 8u) |
         ((uint32_t)p[2] << 16u) |
         ((uint32_t)p[3] << 24u);
}

static void store32_le(uint8_t *p, uint32_t value)
{
  p[0] = (uint8_t)(value & 0xffu);
  p[1] = (uint8_t)((value >> 8u) & 0xffu);
  p[2] = (uint8_t)((value >> 16u) & 0xffu);
  p[3] = (uint8_t)((value >> 24u) & 0xffu);
}

static int mem_read32(const RiscvCPU *cpu, uint32_t addr, uint32_t *out)
{
  if ((addr & 3u) != 0u || (uint64_t)addr + 4u > (uint64_t)RISCV_RAM_SIZE) {
    return -1;
  }
  *out = load32_le(cpu->ram + addr);
  return 0;
}

static int mem_write32(RiscvCPU *cpu, uint32_t addr, uint32_t value)
{
  if ((addr & 3u) != 0u || (uint64_t)addr + 4u > (uint64_t)RISCV_RAM_SIZE) {
    return -1;
  }
  store32_le(cpu->ram + addr, value);
  return 0;
}

/* Escrita centralizada: x0 nunca muda. */
static void write_reg(RiscvCPU *cpu, unsigned int rd, uint32_t value)
{
  if (rd != 0u) {
    cpu->regs[rd] = value;
  }
}

void riscv_init(RiscvCPU *cpu)
{
  if (cpu != NULL) {
    memset(cpu, 0, sizeof(*cpu));
  }
}

int riscv_load_program(RiscvCPU *cpu, const uint8_t *bytes, size_t len)
{
  uint32_t code_words;
  uint64_t data_words;
  uint64_t total_words;
  uint32_t i;

  if (cpu == NULL) {
    return -1;
  }
  riscv_init(cpu);
  if (bytes == NULL || len < 8u || (len % 4u) != 0u) {
    return -1;
  }

  total_words = (uint64_t)len / 4u;
  if (load32_le(bytes) != RISCV_MAGIC) {
    return -1;
  }

  code_words = load32_le(bytes + 4u);
  if (code_words == 0u || (uint64_t)code_words + 2u > total_words ||
      (uint64_t)code_words * 4u > (uint64_t)RISCV_RAM_SIZE) {
    return -1;
  }

  data_words = total_words - 2u - (uint64_t)code_words;
  if ((uint64_t)RISCV_DATA_BASE + data_words * 4u > (uint64_t)RISCV_RAM_SIZE) {
    return -1;
  }

  for (i = 0u; i < code_words; ++i) {
    store32_le(cpu->ram + (size_t)i * 4u,
               load32_le(bytes + 8u + (size_t)i * 4u));
  }
  for (i = 0u; i < (uint32_t)data_words; ++i) {
    store32_le(cpu->ram + RISCV_DATA_BASE + (size_t)i * 4u,
               load32_le(bytes + 8u + ((size_t)code_words + i) * 4u));
  }

  cpu->code_size = code_words * 4u;
  return 0;
}

int riscv_step(RiscvCPU *cpu)
{
  RiscvInst inst;
  uint32_t word;
  uint32_t next_pc;
  uint32_t value;
  uint32_t addr;

  if (cpu == NULL) {
    return -1;
  }
  if (cpu->halted) {
    return 0;
  }
  if ((cpu->pc & 3u) != 0u || cpu->pc >= RISCV_RAM_SIZE) {
    cpu->halted = 1;
    return -1;
  }
  /* PC fora do código: fim normal do programa (instrução sentinela implícita). */
  if (cpu->pc >= cpu->code_size) {
    cpu->halted = 1;
    return 0;
  }
  if (mem_read32(cpu, cpu->pc, &word) != 0 ||
      riscv_decode(word, &inst) != 0) {
    cpu->halted = 1;
    return -1;
  }

  next_pc = cpu->pc + 4u;

  switch (inst.opcode) {
    case 0x33u:  /* R-type */
      switch (inst.funct3) {
        case 0x00u:
          if (inst.funct7 == 0x00u) {  /* ADD */
            value = cpu->regs[inst.rs1] + cpu->regs[inst.rs2];
          } else if (inst.funct7 == 0x20u) {  /* SUB */
            value = cpu->regs[inst.rs1] - cpu->regs[inst.rs2];
          } else {
            goto invalid;
          }
          break;
        case 0x01u:  /* SLL */
          if (inst.funct7 != 0x00u) {
            goto invalid;
          }
          value = cpu->regs[inst.rs1] << (cpu->regs[inst.rs2] & 31u);
          break;
        case 0x02u:  /* SLT */
          if (inst.funct7 != 0x00u) {
            goto invalid;
          }
          value = ((int32_t)cpu->regs[inst.rs1] <
                   (int32_t)cpu->regs[inst.rs2]) ? 1u : 0u;
          break;
        case 0x04u:  /* XOR */
          if (inst.funct7 != 0x00u) {
            goto invalid;
          }
          value = cpu->regs[inst.rs1] ^ cpu->regs[inst.rs2];
          break;
        case 0x05u:  /* SRL / SRA */
          if (inst.funct7 == 0x00u) {
            value = cpu->regs[inst.rs1] >> (cpu->regs[inst.rs2] & 31u);
          } else if (inst.funct7 == 0x20u) {
            value = (uint32_t)((int32_t)cpu->regs[inst.rs1] >>
                               (cpu->regs[inst.rs2] & 31u));
          } else {
            goto invalid;
          }
          break;
        default:
          goto invalid;
      }
      write_reg(cpu, inst.rd, value);
      break;

    case 0x13u:  /* ADDI (I-type) */
      if (inst.funct3 != 0x00u) {
        goto invalid;
      }
      write_reg(cpu, inst.rd, cpu->regs[inst.rs1] + inst.imm);
      break;

    case 0x03u:  /* LW (I-type) */
      if (inst.funct3 != 0x02u ||
          mem_read32(cpu, cpu->regs[inst.rs1] + inst.imm, &value) != 0) {
        goto invalid;
      }
      write_reg(cpu, inst.rd, value);
      break;

    case 0x67u:  /* JALR (I-type) */
      if (inst.funct3 != 0x00u) {
        goto invalid;
      }
      write_reg(cpu, inst.rd, next_pc);
      next_pc = (cpu->regs[inst.rs1] + inst.imm) & ~1u;
      break;

    case 0x23u:  /* SW (S-type) */
      if (inst.funct3 != 0x02u ||
          mem_write32(cpu, cpu->regs[inst.rs1] + inst.imm,
                      cpu->regs[inst.rs2]) != 0) {
        goto invalid;
      }
      break;

    case 0x63u:  /* B-type */
      addr = cpu->pc + inst.imm;
      switch (inst.funct3) {
        case 0x00u:  /* BEQ */
          if (cpu->regs[inst.rs1] == cpu->regs[inst.rs2]) {
            next_pc = addr;
          }
          break;
        case 0x01u:  /* BNE */
          if (cpu->regs[inst.rs1] != cpu->regs[inst.rs2]) {
            next_pc = addr;
          }
          break;
        default:
          goto invalid;
      }
      break;

    case 0x37u:  /* LUI (U-type) */
      write_reg(cpu, inst.rd, inst.imm);
      break;

    case 0x17u:  /* AUIPC (U-type) */
      write_reg(cpu, inst.rd, cpu->pc + inst.imm);
      break;

    case 0x6fu:  /* JAL (J-type) */
      write_reg(cpu, inst.rd, next_pc);
      next_pc = cpu->pc + inst.imm;
      break;

    default:
      goto invalid;
  }

  cpu->pc = next_pc;
  cpu->steps++;
  return 1;

invalid:
  cpu->halted = 1;
  return -1;
}

int riscv_run(RiscvCPU *cpu, uint32_t max_steps)
{
  uint32_t executed = 0u;

  if (cpu == NULL) {
    return -1;
  }
  while (!cpu->halted && executed < max_steps) {
    int result = riscv_step(cpu);
    if (result < 0) {
      return -1;
    }
    if (result == 0) {
      break;
    }
    executed++;
  }
  return (int)executed;
}

uint32_t riscv_reg(const RiscvCPU *cpu, unsigned int n)
{
  if (cpu == NULL || n > 31u) {
    return 0u;
  }
  return cpu->regs[n];
}

void riscv_dump_registers(const RiscvCPU *cpu, FILE *out)
{
  unsigned int i;

  if (cpu == NULL || out == NULL) {
    return;
  }
  for (i = 0u; i < 32u; ++i) {
    fprintf(out, "REG x%u=0x%08lx\n", i,
            (unsigned long)riscv_reg(cpu, i));
  }
}
