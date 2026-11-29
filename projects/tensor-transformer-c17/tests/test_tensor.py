# -*- coding: utf-8 -*-
"""Suíte de aceite do Motor de Tensores / Transformer mínimo em C11.

Executa sem dependências externas além de GCC e Python:

    python projects/tensor-transformer-c17/tests/test_tensor.py

IMPORTANTE — EQUIVALÊNCIA PyTorch, NÃO PYTORCH:
------------------------------------------------
O critério do projeto é "gradientes verificados contra PyTorch com diferença
< 1e-5". Nesta máquina PyTorch não está instalado (ver EXCEPTION.md). As
referências abaixo implementam exatamente as mesmas fórmulas que o PyTorch
usa (soma de upstream ones equivale a torch.autograd.gradcheck de uma saída
soma) e conferem os gradientes do C tanto analiticamente quanto por diferenças
centrais. É uma checagem numérica equivalente ao gradcheck do PyTorch, não uma
execução do PyTorch. Para executar a verificação real, veja EXCEPTION.md.
"""

import math
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
TMP = pathlib.Path(tempfile.mkdtemp(prefix="forge-tensor-"))
EXE = TMP / ("tensor_cli.exe" if os.name == "nt" else "tensor_cli")
TOL = 1e-5
EPS = 1e-5
results = []


# --------------------------- infraestrutura ---------------------------

def check(name, fn):
    try:
        fn()
        results.append(("PASS", name))
    except Exception as exc:  # noqa: BLE001 - relatório de aceite legível
        results.append(("FAIL", "{}: {}".format(name, exc)))


def run(*args):
    proc = subprocess.run([str(EXE), *map(str, args)], capture_output=True,
                          text=True, timeout=180)
    if proc.returncode != 0:
        raise AssertionError("comando {!r} saiu {}: {}".format(
            args, proc.returncode, (proc.stderr or proc.stdout)[-400:]))
    return proc.stdout.strip().splitlines()


def compile_project():
    sources = [str(ROOT / "src" / name) for name in
               ("main.c", "tensor.c", "autograd.c", "nn_layers.c",
                "attention.c", "generate.c")]
    cmd = ["gcc", "-std=c11", "-O2", "-Wall", "-Wextra", "-pedantic",
           "-I" + str(ROOT / "include"), "-I" + str(ROOT / "src"),
           *sources, "-o", str(EXE)]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    if proc.returncode != 0:
        raise AssertionError("compilação falhou: {}".format(proc.stderr[-1200:]))
    if proc.stderr.strip() or proc.stdout.strip():
        raise AssertionError("avisos do compilador: {}".format(
            (proc.stderr + proc.stdout)[-1200:]))
    return EXE.is_file()


def fmt(matrix):
    return ";".join(",".join(format(float(v), ".17g") for v in row)
                    for row in matrix)


def line_with(lines, key):
    for line in lines:
        if line.startswith(key + " "):
            return line
    raise AssertionError("linha {!r} ausente em {!r}".format(key, lines[:4]))


def as_matrix(lines, key):
    parts = line_with(lines, key).split()
    if len(parts) < 3:
        raise AssertionError("linha malformada: " + line_with(lines, key))
    rows, cols = int(parts[1]), int(parts[2])
    values = [float(v) for v in parts[3:]]
    if len(values) != rows * cols:
        raise AssertionError("formato inconsistente em " + key)
    return [values[r * cols:(r + 1) * cols] for r in range(rows)]


def zeros(rows, cols):
    return [[0.0 for _ in range(cols)] for _ in range(rows)]


def ones(rows, cols):
    return [[1.0 for _ in range(cols)] for _ in range(rows)]


def near(actual, expected, mensagem, tol=TOL):
    if abs(actual - expected) > tol:
        raise AssertionError("{}: esperado {:.12g}, obtido {:.12g} (diff {:.3g})".format(
            mensagem, expected, actual, abs(actual - expected)))


def matrices_near(actual, expected, mensagem, tol=TOL):
    if len(actual) != len(expected) or any(
            len(a) != len(e) for a, e in zip(actual, expected)):
        raise AssertionError("{}: formatos {} vs {}".format(
            mensagem, (len(actual), len(actual[0]) if actual else 0),
            (len(expected), len(expected[0]) if expected else 0)))
    for r, row in enumerate(actual):
        for c, value in enumerate(row):
            near(value, expected[r][c], "{}[{}][{}]".format(mensagem, r, c), tol)


# ------------------- referência analítica (PyTorch-equivalente) -------------------

def matmul_ref(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(len(b)))
             for j in range(len(b[0]))] for i in range(len(a))]


def transpose_ref(a):
    return [[a[i][j] for i in range(len(a))] for j in range(len(a[0]))]


def relu_ref(a):
    return [[max(0.0, v) for v in row] for row in a]


def softmax_ref(a):
    out = zeros(len(a), len(a[0]))
    for r, row in enumerate(a):
        mx = max(row)
        exps = [math.exp(v - mx) for v in row]
        total = sum(exps)
        out[r] = [v / total for v in exps]
    return out


def layernorm_ref(a, eps=EPS):
    out = zeros(len(a), len(a[0]))
    for r, row in enumerate(a):
        n = len(row)
        mean = sum(row) / n
        var = sum((v - mean) ** 2 for v in row) / n
        inv = 1.0 / math.sqrt(var + eps)
        out[r] = [(v - mean) * inv for v in row]
    return out


def grad_add_ref(a, b, g):
    return [list(row) for row in g], [list(row) for row in g]


def grad_mul_ref(a, b, g):
    da = [[g[r][c] * b[r][c] for c in range(len(b[0]))] for r in range(len(b))]
    db = [[g[r][c] * a[r][c] for c in range(len(a[0]))] for r in range(len(a))]
    return da, db


def grad_matmul_ref(a, b, g):
    # C = A @ B => dA = dC @ B^T e dB = A^T @ dC.
    da = [[sum(g[i][p] * b[k][p] for p in range(len(g[0])))
           for k in range(len(b))] for i in range(len(a))]
    db = [[sum(a[i][j] * g[i][p] for i in range(len(a)))
           for p in range(len(g[0]))] for j in range(len(b))]
    return da, db


def grad_relu_ref(a, g):
    return [[g[r][c] if a[r][c] > 0.0 else 0.0
             for c in range(len(a[0]))] for r in range(len(a))]


def grad_softmax_ref(a, g):
    prob = softmax_ref(a)
    out = zeros(len(a), len(a[0]))
    for r in range(len(a)):
        soma = sum(g[r][c] * prob[r][c] for c in range(len(a[0])))
        for c in range(len(a[0])):
            out[r][c] = prob[r][c] * (g[r][c] - soma)
    return out


def grad_layernorm_ref(a, g, eps=EPS):
    out = zeros(len(a), len(a[0]))
    for r, row in enumerate(a):
        n = len(row)
        mean = sum(row) / n
        var = sum((v - mean) ** 2 for v in row) / n
        inv = 1.0 / math.sqrt(var + eps)
        xhat = [(v - mean) * inv for v in row]
        sg = sum(g[r])
        sgx = sum(g[r][c] * xhat[c] for c in range(n))
        for c in range(n):
            out[r][c] = inv / n * (n * g[r][c] - sg - xhat[c] * sgx)
    return out


def numerical_grad(fn, x, step=1e-6):
    """d/dX soma(fn(X)) por diferenças centrais; equivale a upstream=ones."""
    out = zeros(len(x), len(x[0]))
    for r in range(len(x)):
        for c in range(len(x[0])):
            mais = [list(row) for row in x]
            menos = [list(row) for row in x]
            mais[r][c] += step
            menos[r][c] -= step
            fp = sum(v for row in fn(mais) for v in row)
            fm = sum(v for row in fn(menos) for v in row)
            out[r][c] = (fp - fm) / (2.0 * step)
    return out


def attention_ref(q, k, v):
    dk = len(k[0])
    fator = 1.0 / math.sqrt(dk)
    ntokens = len(q)
    scores = [[fator * sum(q[i][d] * k[j][d] for d in range(dk))
               for j in range(ntokens)] for i in range(ntokens)]
    weights = softmax_ref(scores)
    out = matmul_ref(weights, v)
    return out, weights


def attention_grads_ref(q, k, v):
    out, weights = attention_ref(q, k, v)
    fator = 1.0 / math.sqrt(len(k[0]))
    g = ones(len(out), len(out[0]))  # loss = soma(out)
    dp = matmul_ref(g, transpose_ref(v))
    ds = zeros(len(q), len(k))
    for r in range(len(q)):
        soma = sum(dp[r][c] * weights[r][c] for c in range(len(k)))
        for c in range(len(k)):
            ds[r][c] = weights[r][c] * (dp[r][c] - soma)
    dq = [[fator * sum(ds[i][j] * k[j][c] for j in range(len(k)))
           for c in range(len(k[0]))] for i in range(len(q))]
    dk = [[fator * sum(ds[j][i] * q[j][c] for j in range(len(q)))
           for c in range(len(q[0]))] for i in range(len(k))]
    dv = matmul_ref(transpose_ref(weights), g)
    return out, weights, dq, dk, dv


def xorshift32(state):
    x = state & 0xFFFFFFFF
    x ^= (x << 13) & 0xFFFFFFFF
    x ^= x >> 17
    x ^= (x << 5) & 0xFFFFFFFF
    return x & 0xFFFFFFFF


def sample_ref(logits, top_k, top_p, temperature, seed):
    scaled = [v / temperature if temperature > 0.0 else v for v in logits]
    mx = max(scaled)
    exps = [math.exp(v - mx) for v in scaled]
    total = sum(exps)
    probs = [v / total for v in exps]
    ordem = sorted(range(len(probs)), key=lambda i: (-probs[i], i))
    manter = len(ordem)
    if top_k > 0:
        manter = min(manter, top_k)
    if 0.0 < top_p < 1.0:
        acc = 0.0
        for pos, idx in enumerate(ordem[:manter]):
            acc += probs[idx]
            if acc >= top_p:
                manter = pos + 1
                break
    manter = max(1, manter)
    if temperature <= 0.0 or manter == 1:
        return ordem[0]
    state = seed if seed != 0 else 2463534242
    alvo = (xorshift32(state) + 0.5) / 4294967296.0
    soma = sum(probs[i] for i in ordem[:manter])
    acc = 0.0
    for idx in ordem[:manter]:
        acc += probs[idx] / soma
        if alvo <= acc:
            return idx
    return ordem[manter - 1]


# ------------------------------- verificações -------------------------------

def main():
    try:
        check("compila com -std=c11 -Wall -Wextra -pedantic e zero avisos",
              compile_project)
        if not EXE.is_file():
            print("\n".join("{} | {}".format(s, n) for s, n in results))
            print("\n0/1 verificações do Motor de Tensores passaram.")
            return 1

        def creation():
            linhas = run("create", "2", "3")
            matrices_near(as_matrix(linhas, "CREATE"), zeros(2, 3), "CREATE")
            matrices_near(as_matrix(linhas, "GRAD_A"), zeros(2, 3), "GRAD_A zero")

        check("criação de tensor e zeragem de dados/gradiente", creation)

        def add_check():
            a = [[1.0, 2.0], [3.0, -4.0]]
            b = [[0.5, -1.0], [2.0, 0.25]]
            linhas = run("add", fmt(a), fmt(b))
            matrices_near(as_matrix(linhas, "OUT"),
                          [[a[r][c] + b[r][c] for c in range(2)] for r in range(2)],
                          "add forward")
            esperado_a, esperado_b = grad_add_ref(a, b, ones(2, 2))
            matrices_near(as_matrix(linhas, "GRAD_A"), esperado_a, "add dA")
            matrices_near(as_matrix(linhas, "GRAD_B"), esperado_b, "add dB")

        check("adição: forward e backward analítico", add_check)

        def mul_check():
            a = [[1.0, 2.0], [3.0, -4.0]]
            b = [[0.5, -1.0], [2.0, 0.25]]
            linhas = run("mul", fmt(a), fmt(b))
            matrices_near(as_matrix(linhas, "OUT"),
                          [[a[r][c] * b[r][c] for c in range(2)] for r in range(2)],
                          "mul forward")
            da, db = grad_mul_ref(a, b, ones(2, 2))
            matrices_near(as_matrix(linhas, "GRAD_A"), da, "mul dA")
            matrices_near(as_matrix(linhas, "GRAD_B"), db, "mul dB")

        check("multiplicação elemento a elemento: forward e backward", mul_check)

        def matmul_check():
            a = [[1.0, 2.0, -1.0], [3.0, 0.5, 4.0]]
            b = [[2.0, -1.0], [0.0, 3.0], [1.5, 0.25]]
            linhas = run("matmul", fmt(a), fmt(b))
            out = as_matrix(linhas, "OUT")
            if (len(out), len(out[0])) != (2, 2):
                raise AssertionError("matmul devia ser 2x2: {}".format(out))
            matrices_near(out, matmul_ref(a, b), "matmul forward")
            da, db = grad_matmul_ref(a, b, ones(2, 2))
            matrices_near(as_matrix(linhas, "GRAD_A"), da, "matmul dA")
            matrices_near(as_matrix(linhas, "GRAD_B"), db, "matmul dB")

        check("matmul: forma e backward analítico", matmul_check)

        def matmul_numerical():
            a = [[0.4, -1.2, 0.7], [2.0, 0.3, -0.6]]
            b = [[1.1, 0.2], [-0.8, 1.7], [0.5, -2.0]]
            linhas = run("matmul", fmt(a), fmt(b))
            matrices_near(as_matrix(linhas, "GRAD_A"),
                          numerical_grad(lambda m: matmul_ref(m, b), a),
                          "matmul dA numérico")
            matrices_near(as_matrix(linhas, "GRAD_B"),
                          numerical_grad(lambda m: matmul_ref(a, m), b),
                          "matmul dB numérico")

        check("matmul: gradiente numérico por diferenças centrais < 1e-5",
              matmul_numerical)

        def relu_check():
            a = [[-1.0, 2.5], [0.0, -3.0], [4.0, 0.125]]
            linhas = run("relu", fmt(a))
            matrices_near(as_matrix(linhas, "OUT"), relu_ref(a), "relu forward")
            matrices_near(as_matrix(linhas, "GRAD_A"),
                          grad_relu_ref(a, ones(3, 2)), "relu gradiente")

        check("ReLU: forward e máscara de gradiente", relu_check)

        def softmax_check():
            a = [[1.0, 2.0, 3.0], [0.0, 0.0, 0.0], [-2.0, 5.0, 1.0]]
            linhas = run("softmax", fmt(a))
            prob = as_matrix(linhas, "OUT")
            matrices_near(prob, softmax_ref(a), "softmax forward")
            for row in prob:
                near(sum(row), 1.0, "soma da linha softmax")
            matrices_near(as_matrix(linhas, "GRAD_A"),
                          grad_softmax_ref(a, ones(3, 3)), "softmax gradiente")

        check("Softmax: linhas somam 1 e backward analítico", softmax_check)

        def attention_check():
            q = [[1.0, 0.0], [0.0, 1.0]]
            k = [[1.0, 0.0], [0.0, 1.0]]
            v = [[1.0, 2.0], [3.0, 4.0]]
            linhas = run("attention", fmt(q), fmt(k), fmt(v))
            esperado, pesos, dq, dk, dv = attention_grads_ref(q, k, v)
            out = as_matrix(linhas, "OUT")
            if (len(out), len(out[0])) != (len(v), len(v[0])):
                raise AssertionError("atenção devia ser 2x2: {}".format(out))
            matrices_near(out, esperado, "atenção forward")
            matrices_near(as_matrix(linhas, "WEIGHTS"), pesos, "pesos da atenção")
            matrices_near(as_matrix(linhas, "GRAD_Q"), dq, "atenção dQ")
            matrices_near(as_matrix(linhas, "GRAD_K"), dk, "atenção dK")
            matrices_near(as_matrix(linhas, "GRAD_V"), dv, "atenção dV")

        check("atenção escalonada: forma, valores e gradientes", attention_check)

        def layers_check():
            x = [[0.5, -1.0, 2.0, 0.25], [1.5, 0.0, -0.5, 3.0]]
            linhas = run("layers", fmt(x))
            w = as_matrix(linhas, "W")
            b = as_matrix(linhas, "B")
            g = ones(2, 3)
            h = layernorm_ref(x, EPS)
            proj = [[sum(h[i][k] * w[k][j] for k in range(len(w))) + b[0][j]
                     for j in range(len(w[0]))] for i in range(len(x))]
            ativo = relu_ref(proj)
            saida = softmax_ref(ativo)
            matrices_near(as_matrix(linhas, "OUT"), saida, "camadas forward")

            g_ativo = grad_softmax_ref(ativo, g)
            g_proj = [[g_ativo[i][j] if proj[i][j] > 0.0 else 0.0
                       for j in range(len(proj[0]))] for i in range(len(proj))]
            g_w = matmul_ref(transpose_ref(h), g_proj)
            g_b = [[sum(g_proj[i][j] for i in range(len(g_proj)))
                    for j in range(len(g_proj[0]))]]
            g_h = matmul_ref(g_proj, transpose_ref(w))
            matrices_near(as_matrix(linhas, "GRAD_X"),
                          grad_layernorm_ref(x, g_h, EPS), "camadas dX")
            matrices_near(as_matrix(linhas, "GRAD_W"), g_w, "camadas dW")
            matrices_near(as_matrix(linhas, "GRAD_B"), g_b, "camadas dB")

        check("Linear+LayerNorm+ReLU+Softmax: forward e cadeia de gradientes",
              layers_check)

        def sampling_check():
            logits = [0.1, 2.0, 3.0, 0.5, -1.0]
            k, p, temp, seed = 2, 1.0, 0.7, 1234
            linhas = run("sample", fmt([logits]), k, p, temp, seed)
            esperado = sample_ref(logits, k, p, temp, seed)
            obtido = int(line_with(linhas, "TOKEN").split()[1])
            repetido = int(line_with(linhas, "AGAIN").split()[1])
            # Maiores logits: índice 2 (3.0) e índice 1 (2.0).
            if obtido not in (1, 2):
                raise AssertionError("Top-K=2 amostrou fora do topo: {}".format(obtido))
            if obtido != esperado:
                raise AssertionError("amostra divergiu da referência: {} vs {}".format(
                    obtido, esperado))
            if obtido != repetido:
                raise AssertionError("amostragem não determinística")

        check("amostragem Top-K determinística vs referência xorshift32", sampling_check)

        def convergence_check():
            logits = [0.1, 2.0, 5.0, 0.5, -1.0]
            linhas = run("sample", fmt([logits]), 1, 1.0, 0.01, 7)
            obtido = int(line_with(linhas, "TOKEN").split()[1])
            if obtido != logits.index(max(logits)):
                raise AssertionError("temperatura baixa não convergiu para argmax")
            # Top-P também deve respeitar o nucleus (aqui só o maior sobrevive).
            linhas_p = run("sample", fmt([logits]), 0, 0.01, 0.5, 7)
            if int(line_with(linhas_p, "TOKEN").split()[1]) != 2:
                raise AssertionError("Top-P não respeitou o nucleus")

        check("geração convergente: baixa temperatura/Top-P escolhem argmax",
              convergence_check)

        def demo_check():
            primeiro = run("demo")
            segundo = run("demo")
            if primeiro != segundo:
                raise AssertionError("demo não determinística")
            tokens = [int(line.split()[1]) for line in primeiro
                      if line.startswith("TOKEN ")]
            if len(tokens) != 8 or any(t < 0 or t >= 8 for t in tokens):
                raise AssertionError("sequência inválida: {}".format(tokens))

        check("demo GPT minimalista: sequência determinística e estável", demo_check)
    finally:
        shutil.rmtree(TMP, ignore_errors=True)

    print("\n".join("{} | {}".format(s, n) for s, n in results))
    passed = sum(1 for s, _ in results if s == "PASS")
    print("\n{}/{} verificações do Motor de Tensores passaram.".format(
        passed, len(results)))
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
