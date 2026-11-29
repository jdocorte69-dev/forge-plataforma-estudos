# -*- coding: utf-8 -*-
"""Suite de aceite do PassVault-C17 (MODO DE REFERENCIA, nao producao).

Executa sem dependencias externas alem de GCC e Python:
    python projects/passvault-c17/tests/test_passvault.py

O objetivo e provar as propriedades implementaveis localmente: autenticacao,
rejeicao de adulteracao, higiene de memoria e estabilidade do formato.
"""

import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
TMP = pathlib.Path(tempfile.mkdtemp(prefix="forge-passvault-"))
EXE = TMP / ("passvault.exe" if os.name == "nt" else "passvault")
VAULT = TMP / "aceite.vault"
MASTER = "senha mestra de teste"
results = []


def check(name, fn):
    try:
        fn()
        results.append(("PASS", name))
    except Exception as exc:  # noqa: BLE001 - relatorio de aceite legivel
        results.append(("FAIL", f"{name}: {exc}"))


def run(*args, expect=0, stdin=None):
    proc = subprocess.run([str(EXE), *map(str, args)], input=stdin,
                          capture_output=True, text=True, timeout=180)
    if proc.returncode != expect:
        raise AssertionError(
            f"{args!r} saiu {proc.returncode} (esperado {expect}); "
            f"stdout={proc.stdout[-300:]!r} stderr={proc.stderr[-300:]!r}"
        )
    return proc


def compile_project():
    sources = [str(ROOT / "src" / name) for name in
               ("main.c", "crypto_kdf.c", "crypto_aead.c", "secure_mem.c")]
    cmd = ["gcc", "-std=c11", "-O2", "-Wall", "-Wextra", "-pedantic",
           "-I" + str(ROOT / "include"), "-I" + str(ROOT / "src"),
           *sources, "-o", str(EXE)]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    if proc.returncode != 0:
        raise AssertionError(f"compilacao falhou: {proc.stderr[-1200:]}")
    if proc.stderr.strip():
        raise AssertionError(f"avisos do compilador: {proc.stderr[-1200:]}")
    return EXE.is_file()


def _assert(condition, message):
    if not condition:
        raise AssertionError(message)


def test_init():
    out = run("init", VAULT, MASTER).stdout.strip()
    _assert("INIT_OK" in out, out)
    _assert(VAULT.is_file(), "arquivo do cofre nao criado")
    data = VAULT.read_bytes()
    _assert(data[:8] == b"PVLTREF1", "magic de referencia ausente")
    _assert(len(data) == 36 + 32, f"tamanho inesperado: {len(data)}")


def test_add_get():
    run("add", VAULT, MASTER, "github", "s3gredo com espacos")
    out = run("get", VAULT, MASTER, "github").stdout.strip()
    _assert(out == "s3gredo com espacos", out)


def test_wrong_master():
    proc = run("get", VAULT, "senha incorreta", "github", expect=1)
    _assert("autenticacao" in proc.stderr, proc.stderr)
    _assert("s3gredo" not in proc.stdout, "segredo vazou com senha errada")
    proc = run("verify", VAULT, "senha incorreta", expect=1)
    _assert("autenticacao" in proc.stderr, proc.stderr)


def test_tampered_ciphertext():
    before = VAULT.read_bytes()
    # Offset 32..35 guarda o tamanho do payload; o ciphertext comeca em 36.
    payload_len = int.from_bytes(before[32:36], "big")
    _assert(payload_len > 0, "payload vazio: nao ha o que adulterar")
    altered = bytearray(before)
    altered[36] ^= 0x01
    VAULT.write_bytes(altered)
    proc = run("get", VAULT, MASTER, "github", expect=1)
    _assert("autenticacao" in proc.stderr, proc.stderr)
    _assert("s3gredo" not in proc.stdout, "segredo vazou de arquivo adulterado")
    VAULT.write_bytes(before)  # restaura para os proximos casos


def test_tampered_header():
    before = VAULT.read_bytes()
    altered = bytearray(before)
    altered[16] ^= 0x40  # salt faz parte do AAD autenticado
    VAULT.write_bytes(altered)
    proc = run("verify", VAULT, MASTER, expect=1)
    _assert("autenticacao" in proc.stderr, proc.stderr)
    VAULT.write_bytes(before)


def test_no_plaintext_in_file():
    data = VAULT.read_bytes()
    _assert(b"s3gredo" not in data, "segredo aparece em claro no arquivo")
    _assert(MASTER.encode() not in data, "senha aparece em claro no arquivo")


def test_list_entries():
    run("add", VAULT, MASTER, "email", "outra-senha")
    out = run("list", VAULT, MASTER).stdout.splitlines()
    _assert(out[:2] == ["ENTRY github", "ENTRY email"], out)
    _assert(out[-1] == "COUNT 2", out)
    _assert(run("get", VAULT, MASTER, "email").stdout.strip() == "outra-senha",
            "segundo servico nao recuperado")


def test_verify_count():
    out = run("verify", VAULT, MASTER).stdout.strip()
    _assert(out == "VERIFY_OK 2", out)


def test_repeated_open_stability():
    values = [run("get", VAULT, MASTER, "github").stdout for _ in range(3)]
    _assert(len(set(values)) == 1 and values[0].strip() == "s3gredo com espacos",
            values)
    checks = [run("verify", VAULT, MASTER).stdout for _ in range(2)]
    _assert(checks == ["VERIFY_OK 2\n", "VERIFY_OK 2\n"], checks)


def test_constant_time_compare():
    out = run("selftest").stdout.splitlines()
    _assert("CT_OK 3" in out, out)


def test_secure_zero():
    out = run("selftest").stdout.splitlines()
    _assert("ZERO_OK 64" in out, out)


def test_stdin_master():
    out = run("get", VAULT, "-", "github", stdin=MASTER + "\n").stdout.strip()
    _assert(out == "s3gredo com espacos", out)


def test_random_salt():
    other = TMP / "outro.vault"
    run("init", other, MASTER)
    a = VAULT.read_bytes()[16:32]
    b = other.read_bytes()[16:32]
    _assert(a != b, "dois cofres receberam o mesmo salt")


def test_replace_existing_service():
    run("add", VAULT, MASTER, "github", "rotacionada")
    _assert(run("get", VAULT, MASTER, "github").stdout.strip() == "rotacionada",
            "rotacao nao persistida")
    _assert(run("list", VAULT, MASTER).stdout.splitlines()[-1] == "COUNT 2",
            "servico duplicado apos substituicao")
    run("add", VAULT, MASTER, "github", "s3gredo com espacos")


def main():
    try:
        check("compila com -std=c11 -Wall -Wextra -pedantic sem avisos", compile_project)
        if not EXE.is_file():
            print("\n".join(f"{s} | {n}" for s, n in results))
            return 1

        checks = [
            ("init cria cofre com magic de referencia", test_init),
            ("add/get faz roundtrip do segredo", test_add_get),
            ("senha mestra incorreta e rejeitada", test_wrong_master),
            ("ciphertext adulterado e rejeitado pelo tag", test_tampered_ciphertext),
            ("cabecalho adulterado e rejeitado pelo tag", test_tampered_header),
            ("segredo e senha nao aparecem em claro no arquivo", test_no_plaintext_in_file),
            ("list mostra entradas e contagem", test_list_entries),
            ("verify autentica e informa a contagem", test_verify_count),
            ("reabertura repetida e estavel", test_repeated_open_stability),
            ("comparacao em tempo constante (sem early-exit)", test_constant_time_compare),
            ("zeroacao segura de memoria", test_secure_zero),
            ("senha via stdin funciona", test_stdin_master),
            ("salt aleatorio por cofre", test_random_salt),
            ("add substitui servico existente sem duplicar", test_replace_existing_service),
        ]
        for name, fn in checks:
            check(name, fn)
    finally:
        shutil.rmtree(TMP, ignore_errors=True)

    print("\n".join(f"{s} | {n}" for s, n in results))
    passed = sum(1 for s, _ in results if s == "PASS")
    print(f"\n{passed}/{len(results)} verificações do PassVault-C passaram.")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
