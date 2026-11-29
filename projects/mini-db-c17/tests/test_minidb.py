# -*- coding: utf-8 -*-
"""Suíte de aceite do Mini-DB C17: B+ Tree, WAL e recuperação.

Executa sem dependências externas além de GCC e Python:
    python projects/mini-db-c17/tests/test_minidb.py
"""

import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
TMP = pathlib.Path(tempfile.mkdtemp(prefix="forge-minidb-"))
EXE = TMP / ("minidb.exe" if os.name == "nt" else "minidb")
DB = TMP / "aceite.db"
results = []


def check(name, fn):
    try:
        fn()
        results.append(("PASS", name))
    except Exception as exc:  # noqa: BLE001 - relatório de aceite legível
        results.append(("FAIL", f"{name}: {exc}"))


def run(*args, expect=0, env=None):
    merged = os.environ.copy()
    if env:
        merged.update(env)
    proc = subprocess.run([str(EXE), *map(str, args)], capture_output=True,
                          text=True, timeout=180, env=merged)
    if proc.returncode != expect:
        raise AssertionError(
            f"{args!r} saiu {proc.returncode} (esperado {expect}); "
            f"stdout={proc.stdout[-300:]!r} stderr={proc.stderr[-300:]!r}"
        )
    return proc.stdout.strip()


def compile_project():
    sources = [str(ROOT / "src" / name) for name in
               ("main.c", "btree.c", "pager.c", "wal.c")]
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

        check("init cria arquivo de dados e WAL", lambda: (
            run("init", DB),
            _assert(DB.is_file() and DB.with_suffix(".wal").is_file(),
                    "arquivos não criados"),
        ))

        check("4000 inserções e verificação integral (B+ Tree)", lambda: (
            run("bulkload", DB, 4000),
            _assert("VERIFY_OK 4000" in run("verify", DB, 4000), "verificação falhou"),
        ))

        def range_scan():
            out = run("range", DB, 100, 110).splitlines()
            assert out[-1] == "COUNT 11", out[-1]
            pairs = [tuple(map(int, line.split())) for line in out[:-1]]
            assert pairs == [(k, k * 3 + 1) for k in range(100, 111)], pairs[:3]

        check("range scan encadeado retorna chaves ordenadas", range_scan)

        def depth():
            stats = dict(part.split("=") for part in run("stats", DB).split())
            pages = int(stats["pages"])
            height = int(stats["height"])
            assert pages > 10, stats
            assert 2 <= height <= 3, stats  # O(log N), não varredura linear

        check("altura logarítmica e múltiplas páginas", depth)

        def crash_recovery():
            before = run("stats", DB)
            # O processo termina depois do COMMIT durável no WAL e antes de
            # aplicar as imagens no arquivo principal (equivalente a kill -9).
            run("crashput", DB, 999999, 42, expect=1)
            assert run("get", DB, 999999) == "42", "redo não recuperou a chave"
            assert "VERIFY_OK 4000" in run("verify", DB, 4000), "dados antigos perdidos"
            after = run("stats", DB)
            assert before != after, (before, after)

        check("recuperação WAL após falha explosiva pós-COMMIT", crash_recovery)

        def damaged_tail():
            wal = pathlib.Path(str(DB) + ".wal")
            with wal.open("ab") as handle:
                handle.write(b"WAL-TRUNCADO")
            assert run("get", DB, 777) == "2332", "cauda corrompida afetou leitura"
            assert run("get", DB, 999999) == "42"

        check("cauda parcial do WAL é descartada com segurança", damaged_tail)

        check("reabertura persiste todo o conteúdo", lambda: _assert(
            "VERIFY_OK 4000" in run("verify", DB, 4000), "persistência falhou"))
    finally:
        shutil.rmtree(TMP, ignore_errors=True)

    print("\n".join(f"{s} | {n}" for s, n in results))
    passed = sum(1 for s, _ in results if s == "PASS")
    print(f"\n{passed}/{len(results)} verificações do Mini-DB passaram.")
    return 0 if passed == len(results) else 1


def _assert(condition, message):
    if not condition:
        raise AssertionError(message)


if __name__ == "__main__":
    sys.exit(main())
