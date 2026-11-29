# -*- coding: utf-8 -*-
"""Suíte de aceite do alocador customizado FORGE 10.0 (Vol. 6 §2, projeto 2).

Executa sem dependências externas além de GCC e Python:
    python projects/custom-allocator-c17/tests/test_allocator.py
"""

import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
TMP = pathlib.Path(tempfile.mkdtemp(prefix="forge-allocator-"))
EXE = TMP / ("myallocator.exe" if os.name == "nt" else "myallocator")
results = []


def check(name, fn):
    try:
        fn()
        results.append(("PASS", name))
    except Exception as exc:  # noqa: BLE001 - relatório de aceite legível
        results.append(("FAIL", f"{name}: {exc}"))


def run(*args, expect=0):
    proc = subprocess.run([str(EXE), *map(str, args)], capture_output=True,
                          text=True, timeout=300)
    if proc.returncode != expect:
        raise AssertionError(
            f"{args!r} saiu {proc.returncode} (esperado {expect}); "
            f"stdout={proc.stdout[-400:]!r} stderr={proc.stderr[-400:]!r}"
        )
    return proc.stdout.strip()


def fields(text):
    result = {}
    for part in text.split():
        if "=" in part:
            key, value = part.split("=", 1)
            result[key] = value
    return result


def has(line, output):
    if line not in output:
        raise AssertionError(f"linha {line!r} ausente em {output[-400:]!r}")
    return output


def compile_project():
    sources = [str(ROOT / "src" / name) for name in ("main.c", "allocator.c")]
    cmd = ["gcc", "-std=c11", "-O2", "-Wall", "-Wextra", "-pedantic",
           "-I" + str(ROOT / "include"), "-I" + str(ROOT / "src"),
           *sources, "-o", str(EXE)]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    if proc.returncode != 0:
        raise AssertionError(f"compilação falhou: {proc.stderr[-1200:]}")
    if proc.stderr.strip():
        raise AssertionError(f"avisos do compilador: {proc.stderr[-1200:]}")
    return EXE.is_file()


def main():
    try:
        check("compila com -std=c11 -Wall -Wextra -pedantic sem avisos", compile_project)
        if not EXE.is_file():
            print("\n".join(f"{s} | {n}" for s, n in results))
            return 1

        def alignment():
            out = run("align", 200)
            has("ALIGN_OK 200", out)

        check("alinhamento estrito de 16 bytes em 200 blocos", alignment)

        def patterns():
            out = run("patterns", 512)
            has("PATTERN_OK 512", out)

        check("escrita e leitura de padrões em 512 blocos reciclados", patterns)

        def coalescing():
            out = run("coalesce")
            has("COALESCE_OK", out)
            data = fields(next(line for line in out.splitlines()
                               if line.startswith("COALESCE_OK")))
            assert int(data["coalesces"]) >= 1, data
            assert int(data["free_blocks"]) == 2, data
            stats = fields(run("stats"))
            assert int(stats["coalesces"]) >= 1, stats

        check("coalescência de blocos adjacentes confirmada por estatísticas", coalescing)

        def first_fit():
            out = run("fit", "first")
            has("POLICY first", out)
            has("FIT_OK", out)
            assert fields(run("stats"))["policy"] == "first"

        check("política first-fit selecionável e funcional", first_fit)

        def best_fit():
            out = run("fit", "best")
            has("POLICY best", out)
            has("FIT_OK", out)

        check("política best-fit selecionável e funcional", best_fit)

        def stress():
            out = run("stress", 12345, 100000)
            line = next(line for line in out.splitlines() if line.startswith("STRESS_OK"))
            data = fields(line)
            assert int(data["cycles"]) == 100000, data
            assert int(data["corruptions"]) == 0, data
            assert int(data["valid"]) == 1, data

        check("100.000 ciclos aleatórios de alocação e liberação", stress)

        def double_free():
            out = run("doublefree")
            has("DOUBLEFREE_OK", out)
            assert fields(next(line for line in out.splitlines()
                               if line.startswith("DOUBLEFREE_OK")))["invalid"] == "1"

        check("duplo free e ponteiro inválido tratados com segurança", double_free)

        def zero_size():
            has("ZERO_OK", run("zero"))

        check("tamanho zero e realloc(ptr, 0) tratados sem falha", zero_size)

        def realloc_check():
            has("REALLOC_OK", run("realloc"))

        check("realloc preserva o prefixo ao crescer e encolher", realloc_check)

        def exhaustion():
            out = run("exhaust")
            has("EXHAUST_OK", out)
            assert int(fields(next(line for line in out.splitlines()
                                   if line.startswith("EXHAUST_OK")))["allocations"]) > 1000

        check("esgotamento da arena devolve NULL sem corromper o heap", exhaustion)

        def backend():
            out = run("stats")
            has("BACKEND", out)
            assert "alignment=16" in out, out

        check("backend portátil reporta alinhamento e arena", backend)
    finally:
        shutil.rmtree(TMP, ignore_errors=True)

    print("\n".join(f"{s} | {n}" for s, n in results))
    passed = sum(1 for s, _ in results if s == "PASS")
    print(f"\n{passed}/{len(results)} verificações do Alocador C17 passaram.")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
