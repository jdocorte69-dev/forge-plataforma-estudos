#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Montador RV32I minimalista para o emulador FORGE 10.0.

Sintaxe documentada em README.md. Gera uma imagem binária com:
    [magic "RVV1"][n_words][code words][data words]
Todas as palavras em little-endian; a seção .data é carregada em 0x1000.
"""

import re
import struct
import sys
from pathlib import Path

MAGIC = 0x31565652  # "RVV1" em little-endian
DATA_BASE = 0x1000

REGISTERS = {"zero": 0, "ra": 1, "sp": 2, "a0": 10,
             "t0": 5, "t1": 6, "t2": 7, "s0": 8}

R_OPS = {  # mnemonic: (funct7, funct3)
    "ADD": (0x00, 0x00), "SUB": (0x20, 0x00),
    "SLL": (0x00, 0x01), "SLT": (0x00, 0x02),
    "XOR": (0x00, 0x04), "SRL": (0x00, 0x05), "SRA": (0x20, 0x05),
}
I_OPS = {"ADDI": 0x00, "LW": 0x02, "JALR": 0x00}
S_OPS = {"SW": 0x02}
B_OPS = {"BEQ": 0x00, "BNE": 0x01}
U_OPS = {"LUI": 0x37, "AUIPC": 0x17}
ALL_OPS = set(R_OPS) | set(I_OPS) | set(S_OPS) | set(B_OPS) | set(U_OPS) | {"JAL"}


class AsmError(Exception):
    """Erro de montagem com número de linha quando disponível."""

    def __init__(self, message, line=None):
        if line is not None:
            message = "linha {}: {}".format(line, message)
        super().__init__(message)
        self.line = line


def parse_register(token, line):
    key = token.strip().lower()
    if key in REGISTERS:
        return REGISTERS[key]
    match = re.fullmatch(r"x([0-9]+)", key)
    if match:
        number = int(match.group(1))
        if 0 <= number <= 31:
            return number
    raise AsmError("registrador inválido: {}".format(token), line)


def parse_integer(token, line):
    text = token.strip()
    try:
        return int(text, 0)
    except ValueError:
        try:
            return int(text, 10)  # aceita "010" como decimal
        except ValueError:
            raise AsmError("inteiro inválido: {}".format(token), line)


def parse_memory(token, line):
    match = re.fullmatch(r"\s*([^()\s]+)\s*\(\s*([^()]+)\s*\)\s*", token)
    if not match:
        raise AsmError("esperado deslocamento(base), encontrado: {}".format(token), line)
    return parse_integer(match.group(1), line), parse_register(match.group(2), line)


def check_signed(value, bits, line, label):
    low = -(1 << (bits - 1))
    high = (1 << (bits - 1)) - 1
    if value < low or value > high:
        raise AsmError("{} fora de {} bits: {}".format(label, bits, value), line)


def expect_operands(ops, count, line):
    if len(ops) != count:
        raise AsmError("esperados {} operandos, encontrados {}".format(count, len(ops)), line)


def encode_r(funct7, rs2, rs1, funct3, rd):
    return ((funct7 << 25) | (rs2 << 20) | (rs1 << 15) |
            (funct3 << 12) | (rd << 7) | 0x33)


def encode_i(opcode, funct3, rd, rs1, imm):
    return ((imm & 0xFFF) << 20) | (rs1 << 15) | (funct3 << 12) | (rd << 7) | opcode


def encode_s(opcode, funct3, rs1, rs2, imm):
    imm &= 0xFFF
    return (((imm >> 5) & 0x7F) << 25) | (rs2 << 20) | (rs1 << 15) | \
           (funct3 << 12) | ((imm & 0x1F) << 7) | opcode


def encode_b(funct3, rs1, rs2, imm):
    imm &= 0x1FFF
    return (((imm >> 12) & 0x1) << 31) | (((imm >> 5) & 0x3F) << 25) | \
           (rs2 << 20) | (rs1 << 15) | (funct3 << 12) | \
           (((imm >> 1) & 0xF) << 8) | (((imm >> 11) & 0x1) << 7) | 0x63


def encode_j(rd, imm):
    imm &= 0x1FFFFF
    return (((imm >> 20) & 0x1) << 31) | (((imm >> 1) & 0x3FF) << 21) | \
           (((imm >> 11) & 0x1) << 20) | (((imm >> 12) & 0xFF) << 12) | \
           (rd << 7) | 0x6F


def encode_u(opcode, rd, imm):
    return (imm & 0xFFFFF000) | (rd << 7) | opcode


def resolve_target(token, labels, pc, line):
    if token in labels:
        return labels[token]
    return parse_integer(token, line)  # alvo absoluto em bytes


def first_pass(lines):
    """Coleta rótulos e separa instruções de palavras de dados."""
    labels = {}
    items = []
    data = []
    section = ".text"
    text_count = 0

    for line, raw in enumerate(lines, 1):
        source = raw.split("#", 1)[0].strip()
        if not source:
            continue
        lowered = source.lower()
        if lowered in (".text", ".data"):
            section = lowered
            continue

        label_match = re.fullmatch(r"([A-Za-z_][A-Za-z0-9_]*)\s*:", source)
        if label_match:
            name = label_match.group(1)
            if name in labels:
                raise AsmError("rótulo duplicado: {}".format(name), line)
            labels[name] = (text_count * 4 if section == ".text"
                            else DATA_BASE + len(data) * 4)
            continue

        parts = source.split(None, 1)
        directive = parts[0].lower()
        if directive == ".word":
            if section != ".data":
                raise AsmError(".word somente é permitido em .data", line)
            tokens = parts[1].split(",") if len(parts) > 1 else []
            if not tokens or any(not token.strip() for token in tokens):
                raise AsmError(".word precisa de pelo menos um valor", line)
            for token in tokens:
                value = parse_integer(token, line)
                if not -(1 << 31) <= value < (1 << 32):
                    raise AsmError("valor de 32 bits inválido: {}".format(value), line)
                data.append(value & 0xFFFFFFFF)
            continue
        if directive.startswith("."):
            raise AsmError("diretiva desconhecida: {}".format(parts[0]), line)

        mnemonic = parts[0].upper()
        if mnemonic not in ALL_OPS:
            raise AsmError("instrução desconhecida: {}".format(parts[0]), line)
        operands = [item.strip() for item in parts[1].split(",")] if len(parts) > 1 else []
        items.append((mnemonic, operands, line))
        text_count += 1

    return labels, items, data


def encode(mnemonic, ops, pc, labels, line):
    """Codifica uma instrução já com os rótulos resolvidos."""
    if mnemonic in R_OPS:
        expect_operands(ops, 3, line)
        rd, rs1, rs2 = (parse_register(op, line) for op in ops)
        funct7, funct3 = R_OPS[mnemonic]
        return encode_r(funct7, rs2, rs1, funct3, rd)

    if mnemonic in ("ADDI", "LW", "JALR"):
        expect_operands(ops, 3 if mnemonic == "ADDI" else 2, line)
        rd = parse_register(ops[0], line)
        if mnemonic == "ADDI":
            rs1 = parse_register(ops[1], line)
            imm = parse_integer(ops[2], line)
            check_signed(imm, 12, line, "imediato")
        else:
            imm, rs1 = parse_memory(ops[1], line)
            check_signed(imm, 12, line, "deslocamento")
        return encode_i(0x13 if mnemonic == "ADDI" else
                        (0x03 if mnemonic == "LW" else 0x67),
                        I_OPS[mnemonic], rd, rs1, imm)

    if mnemonic in S_OPS:
        expect_operands(ops, 2, line)
        rs2 = parse_register(ops[0], line)
        imm, rs1 = parse_memory(ops[1], line)
        check_signed(imm, 12, line, "deslocamento")
        return encode_s(0x23, S_OPS[mnemonic], rs1, rs2, imm)

    if mnemonic in B_OPS:
        expect_operands(ops, 3, line)
        rs1 = parse_register(ops[0], line)
        rs2 = parse_register(ops[1], line)
        offset = resolve_target(ops[2], labels, pc, line) - pc
        if offset % 2 != 0:
            raise AsmError("alvo de desvio desalinhado: {}".format(offset), line)
        check_signed(offset, 13, line, "deslocamento de desvio")
        return encode_b(B_OPS[mnemonic], rs1, rs2, offset)

    if mnemonic == "JAL":
        expect_operands(ops, 2, line)
        rd = parse_register(ops[0], line)
        offset = resolve_target(ops[1], labels, pc, line) - pc
        if offset % 2 != 0:
            raise AsmError("alvo de JAL desalinhado: {}".format(offset), line)
        check_signed(offset, 21, line, "deslocamento de JAL")
        return encode_j(rd, offset)

    if mnemonic in U_OPS:
        expect_operands(ops, 2, line)
        rd = parse_register(ops[0], line)
        imm = parse_integer(ops[1], line)
        if not -(1 << 19) <= imm < (1 << 20):
            raise AsmError("imediato U de 20 bits inválido: {}".format(imm), line)
        return encode_u(U_OPS[mnemonic], rd, (imm & 0xFFFFF) << 12)

    raise AsmError("instrução não implementada: {}".format(mnemonic), line)


def assemble(source_path, output_path):
    lines = source_path.read_text(encoding="utf-8").splitlines()
    labels, items, data = first_pass(lines)
    code = [encode(mnemonic, ops, index * 4, labels, line)
            for index, (mnemonic, ops, line) in enumerate(items)]

    image = struct.pack("<II", MAGIC, len(code))
    image += b"".join(struct.pack("<I", word) for word in code + data)
    output_path.write_bytes(image)
    return len(code), len(data)


def main(argv):
    if len(argv) != 3:
        print("Uso: python tools/assembler.py <entrada.s> <saida.bin>", file=sys.stderr)
        return 2
    try:
        code_count, data_count = assemble(Path(argv[1]), Path(argv[2]))
    except (AsmError, OSError, UnicodeError) as error:
        print("ERRO: {}".format(error), file=sys.stderr)
        return 1
    print("OK: {} instruções, {} palavras de dados -> {}".format(
        code_count, data_count, argv[2]))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
