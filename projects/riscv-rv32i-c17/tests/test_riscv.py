# -*- coding: utf-8 -*-
"""Suíte de aceite do emulador RISC-V RV32I C17.

Executa sem dependências externas além de GCC e Python:
    python projects/riscv-rv32i-c17/tests/test_riscv.py
"""

import itertools
import os
import pathlib
import re
import shutil
import struct
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
TMP = pathlib.Path(tempfile.mkdtemp(prefix="forge-riscv-"))
EXE = TMP / ("riscv.exe" if os.name == "nt" else "riscv")
COUNTER = itertools.count()
MAGIC = 0x31565652
results = []


def check(name, fn):
    try:
        fn()
        results.append(("PASS", name))
    except Exception as exc:  # noqa: BLE001 - relatório de aceite legível
        results.append(("FAIL", "{}: {}".format(name, exc)))


def run(*args, expect=0):
    proc = subprocess.run([str(EXE), *map(str, args)], capture_output=True,
                          text=True, timeout=30)
    if proc.returncode != expect:
        raise AssertionError(
            "{!r} saiu {} (esperado {}); stdout={!r} stderr={!r}".format(
                args, proc.returncode, expect, proc.stdout[-400:], proc.stderr[-400:]))
    return proc.stdout


def compile_project():
    sources = [str(ROOT / "src" / name)
               for name in ("decode.c", "execute.c", "main.c")]
    cmd = ["gcc", "-std=c11", "-O2", "-Wall", "-Wextra", "-pedantic",
           "-I" + str(ROOT / "include"), *sources, "-o", str(EXE)]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    if proc.returncode != 0:
        raise AssertionError("compilação falhou: {}".format(proc.stderr[-1200:]))
    if proc.stderr.strip():
        raise AssertionError("avisos do compilador: {}".format(proc.stderr[-1200:]))
    return EXE.is_file()


# Codificadores independentes, usados para montar programas de teste à mão.
def enc_r(funct7, rs2, rs1, funct3, rd):
    return (funct7 << 25) | (rs2 << 20) | (rs1 << 15) | (funct3 << 12) | (rd << 7) | 0x33


def enc_i(opcode, funct3, rd, rs1, imm):
    return ((imm & 0xFFF) << 20) | (rs1 << 15) | (funct3 << 12) | (rd << 7) | opcode


def enc_s(funct3, rs1, rs2, imm):
    imm &= 0xFFF
    return (((imm >> 5) & 0x7F) << 25) | (rs2 << 20) | (rs1 << 15) | \
           (funct3 << 12) | ((imm & 0x1F) << 7) | 0x23


def enc_b(funct3, rs1, rs2, imm):
    imm &= 0x1FFF
    return (((imm >> 12) & 1) << 31) | (((imm >> 5) & 0x3F) << 25) | \
           (rs2 << 20) | (rs1 << 15) | (funct3 << 12) | \
           (((imm >> 1) & 0xF) << 8) | (((imm >> 11) & 1) << 7) | 0x63


def enc_u(opcode, rd, imm):
    return (imm & 0xFFFFF000) | (rd << 7) | opcode


def enc_j(rd, imm):
    imm &= 0x1FFFFF
    return (((imm >> 20) & 1) << 31) | (((imm >> 1) & 0x3FF) << 21) | \
           (((imm >> 11) & 1) << 20) | (((imm >> 12) & 0xFF) << 12) | (rd << 7) | 0x6F


def build_binary(words, data=()):
    path = TMP / "prog{:03d}.bin".format(next(COUNTER))
    words = list(words) + list(data)
    blob = struct.pack("<II", MAGIC, len(words))
    blob += b"".join(struct.pack("<I", word & 0xFFFFFFFF) for word in words)
    path.write_bytes(blob)
    return path


def run_words(words, data=(), steps=2000):
    output = run(build_binary(words, data), steps)
    return a0(output), output


def a0(output):
    match = re.search(r"^A0=0x([0-9a-fA-F]{8})$", output, re.MULTILINE)
    if not match:
        raise AssertionError("A0 ausente na saída: {!r}".format(output[-300:]))
    return int(match.group(1), 16)


def register(output, number):
    match = re.search(r"^REG x%d=0x([0-9a-fA-F]{8})$" % number,
                      output, re.MULTILINE)
    if not match:
        raise AssertionError("x{} ausente na saída".format(number))
    return int(match.group(1), 16)


def decode_fields(word):
    output = run("decode", "0x{:08x}".format(word))
    line = next((item for item in output.splitlines()
                 if item.startswith("DECODE ")), "")
    return dict(re.findall(r"(\w+)=(\S+)", line))


def assemble(source, name):
    asm = TMP / (name + ".s")
    binary = TMP / (name + ".bin")
    asm.write_text(source, encoding="utf-8")
    proc = subprocess.run([sys.executable, str(ROOT / "tools" / "assembler.py"),
                           str(asm), str(binary)], capture_output=True,
                          text=True, timeout=30)
    if proc.returncode != 0:
        raise AssertionError("montagem falhou: {}".format(proc.stderr[-800:]))
    return binary


def main():
    try:
        check("compila com -std=c11 -Wall -Wextra -pedantic sem avisos",
              compile_project)
        if not EXE.is_file():
            print("\n".join("{} | {}".format(*item) for item in results))
            print("\n0/{} verificações... COM FALHAS".format(len(results)))
            return 1

        def decode_r_type():
            fields = decode_fields(0x003100B3)  # ADD x1,x2,x3
            assert fields == {
                "word": "0x003100b3", "format": "R", "opcode": "0x33",
                "funct3": "0x0", "funct7": "0x00", "rs1": "2", "rs2": "3",
                "rd": "1", "imm": "0x00000000",
            }, fields

        check("decode R isola opcode/funct3/funct7/rs1/rs2/rd", decode_r_type)

        def decode_immediates():
            sub = decode_fields(0x407302B3)  # SUB x5,x6,x7
            assert (sub["format"], sub["funct7"], sub["rs1"], sub["rs2"],
                    sub["rd"]) == ("R", "0x20", "6", "7", "5"), sub
            branch = decode_fields(0xFE000EE3)  # BEQ x0,x0,-4
            assert (branch["format"], branch["opcode"], branch["imm"]) == \
                   ("B", "0x63", "0xfffffffc"), branch
            jump = decode_fields(0xFFDFF06F)  # JAL x0,-4
            assert (jump["format"], jump["opcode"], jump["imm"]) == \
                   ("J", "0x6f", "0xfffffffc"), jump

        check("decode B/J estende sinal e SUB isola funct7=0x20", decode_immediates)

        def add_sub():
            add_words = [enc_i(0x13, 0, 1, 0, 7), enc_i(0x13, 0, 2, 0, 3),
                         enc_r(0x00, 2, 1, 0, 10)]
            sub_words = [enc_i(0x13, 0, 1, 0, 7), enc_i(0x13, 0, 2, 0, 3),
                         enc_r(0x20, 2, 1, 0, 10)]
            assert run_words(add_words)[0] == 10, "ADD"
            assert run_words(sub_words)[0] == 4, "SUB"

        check("ADD e SUB produzem 10 e 4 em a0", add_sub)

        def x0_immutable():
            words = [enc_i(0x13, 0, 1, 0, 5), enc_i(0x13, 0, 2, 0, 9),
                     enc_r(0x00, 2, 1, 0, 0), enc_i(0x13, 0, 0, 0, 77),
                     enc_i(0x13, 0, 10, 0, 42)]
            value, output = run_words(words)
            assert value == 42, value
            assert register(output, 0) == 0, "x0 foi alterado"

        check("x0 permanece 0 após escritas R/I", x0_immutable)

        def lw_sw():
            words = [enc_u(0x37, 2, 0x1000), enc_i(0x13, 0, 3, 0, 0x123),
                     enc_s(0x02, 2, 3, 4), enc_i(0x03, 0x02, 10, 2, 4)]
            value, output = run_words(words)
            assert value == 0x123, hex(value)
            assert "HALTED=1" in output, output[:80]

        check("SW/LW fazem round-trip em 0x1004", lw_sw)

        def branches():
            taken = [enc_i(0x13, 0, 1, 0, 5), enc_i(0x13, 0, 2, 0, 5),
                     enc_b(0x00, 1, 2, 8), enc_i(0x13, 0, 10, 0, 99),
                     enc_i(0x13, 0, 3, 0, 7), enc_b(0x01, 1, 3, 8),
                     enc_i(0x13, 0, 10, 0, 98), enc_i(0x13, 0, 10, 0, 23)]
            not_taken = [enc_i(0x13, 0, 1, 0, 5), enc_i(0x13, 0, 2, 0, 5),
                         enc_i(0x13, 0, 3, 0, 7), enc_b(0x00, 1, 3, 4),
                         enc_i(0x13, 0, 10, 0, 99), enc_b(0x01, 1, 2, 4),
                         enc_i(0x13, 0, 10, 0, 98), enc_i(0x13, 0, 10, 0, 33)]
            assert run_words(taken)[0] == 23, "BEQ/BNE tomados"
            assert run_words(not_taken)[0] == 33, "BEQ/BNE não tomados"

        check("BEQ e BNE tomados e não tomados", branches)

        def jal_link():
            words = [enc_j(1, 8), enc_i(0x13, 0, 10, 0, 99),
                     enc_i(0x13, 0, 10, 0, 77)]
            value, output = run_words(words)
            assert value == 77, value
            assert register(output, 1) == 4, "x1 (link) incorreto"

        check("JAL desvia e grava endereço de retorno em x1", jal_link)

        def fibonacci():
            source = """\
            # Fibonacci: x2=F(k), x3=F(k+1); 10 iterações -> F(10)=55
            .text
            ADDI x1, x0, 10
            ADDI x2, x0, 0
            ADDI x3, x0, 1
            BEQ x1, x0, done
            loop:
            ADD x4, x2, x3
            ADDI x2, x3, 0
            ADDI x3, x4, 0
            ADDI x1, x1, -1
            BNE x1, x0, loop
            done:
            ADDI x10, x2, 0
            """
            binary = assemble(source, "fibonacci")
            assert a0(run(binary)) == 55

        check("Fibonacci montado por assembler resulta em a0=55", fibonacci)

        def sorting():
            source = """\
            # Bubble sort de 5 palavras em 0x1000; a0 = soma do vetor ordenado
            .text
            LUI x2, 1
            ADDI x3, x0, 5
            ADDI x4, x0, 0
            outer:
            ADDI x8, x2, 0
            ADDI x9, x3, -1
            SUB x9, x9, x4
            inner:
            BEQ x9, x0, end_inner
            ADDI x11, x8, 4
            LW x6, 0(x8)
            LW x7, 0(x11)
            SLT x12, x7, x6
            BEQ x12, x0, no_swap
            SW x7, 0(x8)
            SW x6, 0(x11)
            no_swap:
            ADDI x8, x8, 4
            ADDI x9, x9, -1
            JAL x0, inner
            end_inner:
            ADDI x4, x4, 1
            SLT x12, x4, x3
            BNE x12, x0, outer
            ADDI x8, x2, 0
            ADDI x5, x0, 0
            ADDI x4, x0, 0
            sum:
            LW x6, 0(x8)
            ADD x5, x5, x6
            ADDI x8, x8, 4
            ADDI x4, x4, 1
            SLT x12, x4, x3
            BNE x12, x0, sum
            LW x6, 0(x2)
            ADDI x12, x0, 1
            BNE x6, x12, fail
            ADDI x13, x2, 16
            LW x7, 0(x13)
            ADDI x12, x0, 9
            BNE x7, x12, fail
            ADDI x10, x5, 0
            JAL x0, done
            fail:
            ADDI x10, x0, -1
            done:
            .data
            .word 5, 3, 9, 1, 7
            """
            binary = assemble(source, "sorting")
            output = run(binary)
            assert a0(output) == 25, "soma/ordenação: a0={}".format(hex(a0(output)))
            assert "HALTED=1" in output

        check("Ordenação vetorial montada resulta em a0=25", sorting)

        def u_and_jalr():
            words = [enc_u(0x37, 5, 0x1000), enc_u(0x17, 6, 0),
                     enc_i(0x67, 0, 1, 5, 4), enc_i(0x13, 0, 10, 0, 99)]
            value, output = run_words(words)
            assert value == 0, "JALR não desviou para fora do código"
            assert register(output, 5) == 0x1000, "LUI"
            assert register(output, 6) == 4, "AUIPC"
            assert register(output, 1) == 12, "JALR link"

        check("LUI/AUIPC/JALR leem imediatos U/I corretamente", u_and_jalr)
    finally:
        shutil.rmtree(TMP, ignore_errors=True)

    print("\n".join("{} | {}".format(*item) for item in results))
    passed = sum(1 for status, _ in results if status == "PASS")
    verdict = "TODAS PASSARAM" if passed == len(results) else "COM FALHAS"
    print("\n{}/{} verificações... {}".format(passed, len(results), verdict))
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
