# -*- coding: utf-8 -*-
"""Verificação REAL com PyTorch (opcional; não executada nesta máquina).

Este script só roda onde `torch` estiver instalado. Ele recompila o CLI C,
executa as mesmas operações e compara os gradientes do C com os gradientes
produzidos pelo torch.autograd (dtype float64), com tolerância 1e-5.

    python -m pip install torch --index-url https://download.pytorch.org/whl/cpu
    python tests/pytorch_check.py

Se torch não estiver disponível, o script encerra com uma mensagem clara e
código 0 — ele NÃO substitui a suíte local tests/test_tensor.py.
"""

import math
import pathlib
import shutil
import subprocess
import sys
import tempfile

try:
    import torch
except ImportError:
    print("EXCEPTION: PyTorch não instalado; rode tests/test_tensor.py "
          "(checagem equivalente) ou instale torch conforme EXCEPTION.md.")
    sys.exit(0)

ROOT = pathlib.Path(__file__).resolve().parents[1]
TMP = pathlib.Path(tempfile.mkdtemp(prefix="forge-torch-check-"))
EXE = TMP / ("tensor_cli.exe" if sys.platform == "win32" else "tensor_cli")
TOL = 1e-5
results = []


def build():
    sources = [str(ROOT / "src" / n) for n in
               ("main.c", "tensor.c", "autograd.c", "nn_layers.c",
                "attention.c", "generate.c")]
    proc = subprocess.run(
        ["gcc", "-std=c11", "-O2", "-Wall", "-Wextra", "-pedantic",
         "-I" + str(ROOT / "include"), "-I" + str(ROOT / "src"),
         *sources, "-o", str(EXE)], capture_output=True, text=True)
    if proc.returncode != 0 or proc.stderr.strip():
        raise RuntimeError("compilação C falhou: " + proc.stderr[-1000:])


def run(*args):
    proc = subprocess.run([str(EXE), *map(str, args)], capture_output=True,
                          text=True)
    if proc.returncode != 0:
        raise RuntimeError("CLI falhou: " + proc.stderr[-500:])
    return proc.stdout.strip().splitlines()


def fmt(matrix):
    return ";".join(",".join(format(float(v), ".17g") for v in row)
                    for row in matrix)


def matrix_of(lines, key):
    for line in lines:
        if line.startswith(key + " "):
            tok = line.split()
            rows, cols = int(tok[1]), int(tok[2])
            vals = [float(v) for v in tok[3:]]
            return [vals[r * cols:(r + 1) * cols] for r in range(rows)]
    raise AssertionError("linha ausente: " + key)


def compare(nome, cpp_grad, torch_grad):
    if len(cpp_grad) != len(torch_grad) or any(
            len(a) != len(b) for a, b in zip(cpp_grad, torch_grad)):
        raise AssertionError("{}: formatos divergentes".format(nome))
    pior = max(abs(a - b) for ra, rb in zip(cpp_grad, torch_grad)
               for a, b in zip(ra, rb))
    if pior >= TOL:
        raise AssertionError("{}: maior diferença {:.3g} >= {:.3g}".format(
            nome, pior, TOL))
    results.append((nome, pior))


def check(nome, fn):
    try:
        fn()
        print("PASS | PyTorch | {}".format(nome))
        return True
    except Exception as exc:  # noqa: BLE001
        print("FAIL | PyTorch | {}: {}".format(nome, exc))
        return False


def main():
    ok = []
    try:
        build()
        a = [[0.4, -1.2, 0.7], [2.0, 0.3, -0.6]]
        b = [[1.1, 0.2], [-0.8, 1.7], [0.5, -2.0]]
        linhas = run("matmul", fmt(a), fmt(b))

        def matmul_grads():
            ta = torch.tensor(a, dtype=torch.float64, requires_grad=True)
            tb = torch.tensor(b, dtype=torch.float64, requires_grad=True)
            (ta @ tb).sum().backward()
            compare("matmul dA", matrix_of(linhas, "GRAD_A"), ta.grad.tolist())
            compare("matmul dB", matrix_of(linhas, "GRAD_B"), tb.grad.tolist())

        ok.append(check("matmul: gradientes C == torch.autograd", matmul_grads))

        q = [[1.0, 0.0], [0.0, 1.0]]
        k = [[1.0, 0.0], [0.0, 1.0]]
        v = [[1.0, 2.0], [3.0, 4.0]]
        linhas = run("attention", fmt(q), fmt(k), fmt(v))

        def attention_grads():
            tq = torch.tensor(q, dtype=torch.float64, requires_grad=True)
            tk = torch.tensor(k, dtype=torch.float64, requires_grad=True)
            tv = torch.tensor(v, dtype=torch.float64, requires_grad=True)
            scores = (tq @ tk.transpose(-1, -2)) / math.sqrt(tq.shape[1])
            weights = torch.softmax(scores, dim=-1)
            saida = weights @ tv
            saida.sum().backward()
            compare("atenção dQ", matrix_of(linhas, "GRAD_Q"), tq.grad.tolist())
            compare("atenção dK", matrix_of(linhas, "GRAD_K"), tk.grad.tolist())
            compare("atenção dV", matrix_of(linhas, "GRAD_V"), tv.grad.tolist())

        ok.append(check("atenção: gradientes C == torch.autograd", attention_grads))
    finally:
        shutil.rmtree(TMP, ignore_errors=True)

    print("\n{}/{} checagens PyTorch passaram (tolerância {:.0e}).".format(
        sum(ok), len(ok), TOL))
    return 0 if ok and all(ok) else 1


if __name__ == "__main__":
    sys.exit(main())
