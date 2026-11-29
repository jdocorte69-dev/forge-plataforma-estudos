# -*- coding: utf-8 -*-
"""Suíte de aceite do Symbolic Calc C17 (FORGE 10, Vol. 6, projeto 1).

Sem dependências além de GCC e Python:

    python projects/symbolic-calc-c17/tests/test_symbolic.py

O executável é compilado em um diretório temporário com
-std=c11 -Wall -Wextra -pedantic; qualquer aviso do compilador falha o teste.
"""

import math
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
TMP = pathlib.Path(tempfile.mkdtemp(prefix="forge-symbolic-"))
EXE = TMP / ("symbolic.exe" if os.name == "nt" else "symbolic")
results = []


def check(name, fn):
    try:
        fn()
        results.append(("PASS", name))
    except Exception as exc:  # noqa: BLE001 - relatório de aceite legível
        results.append(("FAIL", f"{name}: {exc}"))


def run(*args, expect=0):
    proc = subprocess.run([str(EXE), *map(str, args)], capture_output=True,
                          text=True, timeout=60)
    if proc.returncode != expect:
        raise AssertionError(
            f"{args!r} saiu {proc.returncode} (esperado {expect}); "
            f"stdout={proc.stdout[-300:]!r} stderr={proc.stderr[-300:]!r}"
        )
    return proc


def output(*args):
    return run(*args).stdout.strip()


def eval_number(expr, x):
    linhas = output("eval", expr, f"x={x}").splitlines()
    assert len(linhas) == 1 and linhas[0].startswith("RESULT: "), linhas
    return float(linhas[0].split(": ", 1)[1])


def deriv_expr(expr, var="x"):
    linhas = output("diff", expr, var).splitlines()
    assert len(linhas) == 1 and linhas[0].startswith("DERIV: "), linhas
    return linhas[0].split(": ", 1)[1]


def deriv_number(expr, x, var="x"):
    expr_derivada = deriv_expr(expr, var)
    linhas = output("eval", expr_derivada, f"{var}={x}").splitlines()
    assert len(linhas) == 1 and linhas[0].startswith("RESULT: "), linhas
    return float(linhas[0].split(": ", 1)[1])


def assert_close(actual, expected, tol=1e-6):
    if not math.isclose(actual, expected, rel_tol=tol, abs_tol=tol):
        raise AssertionError(f"obtido {actual}, esperado {expected}")


def compile_project():
    sources = [str(ROOT / "src" / name) for name in
               ("lexer.c", "parser.c", "ast.c", "diff.c", "main.c")]
    cmd = ["gcc", "-std=c11", "-O2", "-Wall", "-Wextra", "-pedantic",
           "-I" + str(ROOT / "include"), *sources, "-o", str(EXE), "-lm"]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    if proc.returncode != 0:
        raise AssertionError(f"compilação falhou: {proc.stderr[-1200:]}")
    if proc.stderr.strip():
        raise AssertionError(f"avisos do compilador: {proc.stderr[-1200:]}")
    return EXE.is_file()


def main():
    try:
        check("compila com -std=c11 -Wall -Wextra -pedantic sem avisos",
              compile_project)
        if not EXE.is_file():
            print("\n".join(f"{s} | {n}" for s, n in results))
            return 1

        check("precedência: soma, produto e potência", lambda: (
            _assert(eval_number("2 + 3*4", 0) == 14.0, "2+3*4"),
            _assert(eval_number("2*3^2", 0) == 18.0, "2*3^2"),
        ))

        check("potência associativa à direita", lambda: (
            _assert(eval_number("2^3^2", 0) == 512.0, "2^3^2"),
            _assert(eval_number("(2^3)^2", 0) == 64.0, "(2^3)^2"),
        ))

        check("parênteses aninhados", lambda: _assert(
            eval_number("((2+3)*(4+5))", 0) == 45.0, "parênteses"))

        check("variável e funções trigonométricas", lambda: assert_close(
            eval_number("3*x^2 + sin(x)", 2),
            12.0 + math.sin(2.0)))

        check("divisão e menos unário", lambda: (
            _assert(eval_number("-10/(2+3) + 2^3", 0) == 6.0, "divisão"),
            _assert(eval_number("x^-2", 4) == 0.0625, "exp negative"),
        ))

        check("derivada polinomial exata (regra da potência)", lambda: _assert(
            deriv_expr("3*x^2 + 2*x + 7") == "6*x + 2",
            deriv_expr("3*x^2 + 2*x + 7")))

        check("regra da cadeia em sin(3*x^2)", lambda: (
            _assert(deriv_expr("sin(3*x^2)") == "cos(3*x^2)*(6*x)",
                    deriv_expr("sin(3*x^2)")),
            assert_close(deriv_number("sin(3*x^2)", 1.0),
                         6.0 * math.cos(3.0)),
        ))

        check("derivada do produto sin(x)*cos(x)", lambda: (
            _assert(deriv_expr("sin(x)*cos(x)") ==
                    "cos(x)*cos(x) - sin(x)*sin(x)",
                    deriv_expr("sin(x)*cos(x)")),
            assert_close(deriv_number("sin(x)*cos(x)", 0.5),
                         math.cos(0.5) ** 2 - math.sin(0.5) ** 2),
        ))

        check("potência de expoente negativo", lambda: (
            _assert(deriv_expr("x^-2") == "-2*x^-3", deriv_expr("x^-2")),
            assert_close(deriv_number("x^-2", 2.0), -0.25),
        ))

        def produto_reparseavel():
            expr = "(x^2 + 1)*(x - 3)"
            txt = deriv_expr(expr)
            assert_close(deriv_number(expr, 2.0), 1.0)  # 2x(x-3)+(x²+1)
            h = 1e-5
            numerico = ((eval_number(expr, 2.0 + h) -
                         eval_number(expr, 2.0 - h)) / (2.0 * h))
            assert_close(deriv_number(expr, 2.0), numerico, tol=1e-4)
            _assert("^" in txt, txt)

        check("DERIV re-parseável e igual à diferença finita",
              produto_reparseavel)

        check("regra do quociente", lambda: (
            assert_close(deriv_number("(x+1)/(x-1)", 3.0), -0.5),
            assert_close(deriv_number("(x+1)/(x-1)", -2.0),
                         -2.0 / ((-2.0 - 1.0) ** 2)),
        ))

        def erros():
            invalida = run("eval", "2 +* 3", "x=1", expect=1)
            _assert(invalida.stdout == "", "stdout deveria ser vazio")
            _assert(invalida.stderr.startswith("ERROR: "), invalida.stderr)
            dominio = run("eval", "1/(x-x)", "x=2", expect=1)
            _assert(dominio.stdout == "", "stdout deveria ser vazio")
            _assert(dominio.stderr.startswith("ERROR: "), dominio.stderr)

        check("erros sintáticos e de domínio são relatados", erros)

        check("sem vazamento: 500 iterações com caminho de erro", lambda: _assert(
            output("stress", 500) == "STRESS: OK 500 0", "stress"))

        def determinismo():
            aval = {output("eval", "3*x^2 + sin(x)", "x=2") for _ in range(40)}
            deriv = {output("diff", "sin(x)*cos(x)", "x") for _ in range(40)}
            _assert(len(aval) == 1 and len(deriv) == 1, "saída instável")

        check("saída determinística em execuções repetidas", determinismo)
    finally:
        shutil.rmtree(TMP, ignore_errors=True)

    print("\n".join(f"{s} | {n}" for s, n in results))
    passed = sum(1 for s, _ in results if s == "PASS")
    print(f"\n{passed}/{len(results)} verificações passaram.")
    return 0 if passed == len(results) else 1


def _assert(condition, message):
    if not condition:
        raise AssertionError(str(message))


if __name__ == "__main__":
    sys.exit(main())
