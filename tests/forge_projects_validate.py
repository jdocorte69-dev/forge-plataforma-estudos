#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""FORGE 10.0 — validador único dos 8 projetos integradores.

Descobre automaticamente ``projects/*/tests/test_*.py``, executa cada suíte
com o Python local e reporta exit code + linha de contagem ``N/N``.
Nenhum projeto é pulado silenciosamente: diretórios sem teste são FAIL.
"""

from __future__ import annotations

import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PROJECTS = ROOT / "projects"
EXPECTED = {
    "symbolic-calc-c17": "Calculadora simbólica",
    "custom-allocator-c17": "Alocador customizado",
    "riscv-rv32i-c17": "Emulador RV32I",
    "http-epoll-c17": "Servidor HTTP/1.1",
    "passvault-c17": "PassVault-C",
    "mini-db-c17": "Mini-Banco de Dados",
    "tensor-transformer-c17": "Motor de tensores",
    "ensaios-integradores": "Ensaio integrador",
}
COUNT_RE = re.compile(r"(\d+)\s*/\s*(\d+)")


def run_one(slug: str) -> tuple[bool, str]:
    folder = PROJECTS / slug
    suites = sorted(folder.glob("tests/test_*.py")) if folder.is_dir() else []
    if not suites:
        return False, "sem suíte tests/test_*.py"
    details = []
    ok = True
    for suite in suites:
        env = os.environ.copy()
        env["PYTHONIOENCODING"] = "utf-8"
        try:
            proc = subprocess.run(
                [sys.executable, str(suite)],
                cwd=str(folder),
                env=env,
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=300,
            )
        except subprocess.TimeoutExpired:
            return False, f"TIMEOUT em {suite.name}"
        out = (proc.stdout or "") + (proc.stderr or "")
        counts = COUNT_RE.findall(out)
        resumo = counts[-1][0] + "/" + counts[-1][1] if counts else "sem contagem"
        falhas = [ln.strip() for ln in out.splitlines() if "FAIL" in ln.upper()]
        status = "PASS" if proc.returncode == 0 and not falhas else "FAIL"
        if status == "FAIL":
            ok = False
        details.append(f"{status} {suite.name} ({resumo})" + (f" :: {falhas[0]}" if falhas else ""))
    return ok, " | ".join(details)


def main() -> int:
    print("FORGE 10.0 — validação dos 8 projetos integradores")
    print("=" * 68)
    resultados = []
    for slug, nome in EXPECTED.items():
        ok, detalhe = run_one(slug)
        resultados.append((slug, nome, ok, detalhe))
        print(f"{'PASS' if ok else 'FAIL'} | {nome:24s} | {detalhe}")
    print("=" * 68)
    aprovados = sum(1 for _, _, ok, _ in resultados if ok)
    print(f"{aprovados}/{len(EXPECTED)} projetos aprovados.")
    return 0 if aprovados == len(EXPECTED) else 1


if __name__ == "__main__":
    sys.exit(main())
