/* ============================================================
   Decodificação RV32I: isola opcode/funct3/funct7/rs1/rs2/rd
   e reconstrói os imediatos dos formatos I, S, B, U e J.
   ============================================================ */
#include "riscv.h"

/* Extensão de sinal genérica para um campo de 'bits' bits. */
static uint32_t riscv_sign_extend(uint32_t value, unsigned int bits)
{
  uint32_t sign = 1u << (bits - 1u);
  return (value ^ sign) - sign;
}

int riscv_decode(uint32_t word, RiscvInst *inst)
{
  uint32_t opcode;

  if (inst == NULL) {
    return -1;
  }

  inst->word = word;
  inst->opcode = word & 0x7fu;
  inst->funct3 = (word >> 12u) & 0x07u;
  inst->funct7 = (word >> 25u) & 0x7fu;
  inst->rs1 = (unsigned int)((word >> 15u) & 0x1fu);
  inst->rs2 = (unsigned int)((word >> 20u) & 0x1fu);
  inst->rd = (unsigned int)((word >> 7u) & 0x1fu);
  inst->imm = 0u;

  opcode = inst->opcode;
  switch (opcode) {
    case 0x33u:  /* R: ADD/SUB/XOR/SLL/SLT/SRL */
      inst->format = RISCV_FMT_R;
      break;

    case 0x13u:  /* I: ADDI */
    case 0x03u:  /* I: LW */
    case 0x67u:  /* I: JALR */
      inst->format = RISCV_FMT_I;
      inst->imm = riscv_sign_extend(word >> 20u, 12u);
      break;

    case 0x23u:  /* S: SW */
      inst->format = RISCV_FMT_S;
      inst->imm = riscv_sign_extend(
          (((word >> 25u) & 0x7fu) << 5u) | ((word >> 7u) & 0x1fu), 12u);
      break;

    case 0x63u:  /* B: BEQ/BNE */
      inst->format = RISCV_FMT_B;
      inst->imm = (((word >> 31u) & 0x1u) << 12u) |
                  (((word >> 7u) & 0x1u) << 11u) |
                  (((word >> 25u) & 0x3fu) << 5u) |
                  (((word >> 8u) & 0xfu) << 1u);
      inst->imm = riscv_sign_extend(inst->imm, 13u);
      break;

    case 0x37u:  /* U: LUI */
    case 0x17u:  /* U: AUIPC */
      inst->format = RISCV_FMT_U;
      inst->imm = word & 0xfffff000u;
      break;

    case 0x6fu:  /* J: JAL */
      inst->format = RISCV_FMT_J;
      inst->imm = (((word >> 31u) & 0x1u) << 20u) |
                  (((word >> 12u) & 0xffu) << 12u) |
                  (((word >> 20u) & 0x1u) << 11u) |
                  (((word >> 21u) & 0x3ffu) << 1u);
      inst->imm = riscv_sign_extend(inst->imm, 21u);
      break;

    default:
      inst->format = RISCV_FMT_ILLEGAL;
      return -1;
  }

  return 0;
}
