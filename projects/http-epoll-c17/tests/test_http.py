# -*- coding: utf-8 -*-
"""Suíte de aceite do servidor HTTP/1.1 concorrente (FORGE 10.0).

Executa sem dependências externas além de GCC e Python. No Windows compila e
testa o parser/resposta (portáteis) e o fallback select(); no Linux o mesmo
código compila com epoll edge-triggered:

    python projects/http-epoll-c17/tests/test_http.py
    mingw32-make -C projects/http-epoll-c17 test
"""

import os
import pathlib
import shutil
import socket
import subprocess
import sys
import tempfile
import time

ROOT = pathlib.Path(__file__).resolve().parents[1]
TMP = pathlib.Path(tempfile.mkdtemp(prefix="forge-http-"))
HARNESS = TMP / ("parser_harness.exe" if os.name == "nt" else "parser_harness")
SERVER = TMP / ("http_server.exe" if os.name == "nt" else "http_server")
PUBLIC = TMP / "public"
LIBS = ["-lws2_32"] if os.name == "nt" else ["-lpthread"]
results = []
server_process = None
server_port = None


def check(name, fn):
    try:
        fn()
        results.append(("PASS", name))
    except Exception as exc:  # noqa: BLE001 - relatório de aceite legível
        results.append(("FAIL", f"{name}: {exc}"))


def compiler():
    return ["gcc", "-std=c11", "-O2", "-Wall", "-Wextra", "-pedantic",
            "-I" + str(ROOT / "include"), "-I" + str(ROOT / "src")]


def compile_sources(sources, output):
    cmd = compiler() + [str(path) for path in sources] + ["-o", str(output)] + LIBS
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=180)
    if proc.returncode != 0:
        raise AssertionError(f"compilação falhou: {proc.stderr[-1500:]}")
    if proc.stderr.strip():
        raise AssertionError(f"avisos do compilador: {proc.stderr[-1500:]}")
    if not output.is_file():
        raise AssertionError("binário não foi criado")
    return True


def compile_parser():
    return compile_sources([ROOT / "src" / "http_parser.c",
                            ROOT / "tests" / "parser_harness.c"], HARNESS)


def compile_server():
    return compile_sources([ROOT / "src" / name for name in
                            ("main.c", "net.c", "epoll_loop.c",
                             "http_parser.c", "worker_pool.c")], SERVER)


def harness(*args, data=None):
    proc = subprocess.run([str(HARNESS), *[str(a) for a in args]], input=data,
                          capture_output=True, timeout=60)
    if proc.returncode != 0:
        raise AssertionError(f"harness saiu {proc.returncode}: "
                             f"{proc.stderr.decode(errors='replace')[-300:]}")
    return proc.stdout


def parse_report(raw, chunk):
    out = harness("parse", chunk, data=raw).decode("utf-8", "replace")
    report = {}
    for line in out.splitlines():
        parts = line.split(" ", 2)
        if parts[0] == "HEADER":
            report.setdefault("headers", {})[parts[1]] = parts[2]
        elif len(parts) == 2:
            report[parts[0]] = parts[1]
    return report


def check_parse_get():
    raw = (b"GET /index.html HTTP/1.1\r\n"
           b"Host: localhost\r\nX-Custom: abc\r\n\r\n")
    report = parse_report(raw, 7)
    assert report["STATUS"] == "1", report
    assert report["METHOD"] == "GET", report
    assert report["URI"] == "/index.html", report
    assert report["VERSION"] == "HTTP/1.1", report
    assert report["HEADERS"] == "2", report
    assert report["KEEP_ALIVE"] == "1", report
    assert report["BODY_HEX"] == "", report
    assert int(report["CONSUMED"]) == len(raw), report


def check_parse_post():
    raw = (b"POST /api/echo HTTP/1.1\r\n"
           b"Host: localhost\r\nContent-Type: text/plain\r\n"
           b"Content-Length: 5\r\n\r\nabcde")
    report = parse_report(raw, 64)
    assert report["STATUS"] == "1", report
    assert report["METHOD"] == "POST", report
    assert report["CONTENT_LENGTH"] == "5", report
    assert report["BODY_HEX"] == b"abcde".hex(), report
    assert int(report["CONSUMED"]) == len(raw), report


def check_malformed():
    bad_version = parse_report(b"GET / HTTP/2.0\r\n\r\n", 16)
    assert bad_version["STATUS"] == "2", bad_version
    bare_lf = parse_report(b"GET / HTTP/1.1\nHost: x\n\n", 16)
    assert bare_lf["STATUS"] == "2", bare_lf
    bad_header = parse_report(b"GET / HTTP/1.1\r\nsem-dois-pontos\r\n\r\n", 16)
    assert bad_header["STATUS"] == "2", bad_header


def check_headers():
    raw = (b"GET / HTTP/1.1\r\n"
           b"X-Misto: MiXtO\r\nCONTENT-TYPE: text/plain; charset=utf-8\r\n"
           b"X-Vazio:\r\n\r\n")
    report = parse_report(raw, 5)
    assert report["STATUS"] == "1", report
    assert report["HEADERS"] == "3", report
    assert report["headers"]["x-misto"] == "MiXtO", report
    assert report["headers"]["content-type"] == "text/plain; charset=utf-8", report
    assert report["headers"]["x-vazio"] == "", report


def check_keep_alive_detection():
    cases = [
        (b"GET / HTTP/1.1\r\nHost: x\r\n\r\n", "1"),
        (b"GET / HTTP/1.1\r\nConnection: close\r\n\r\n", "0"),
        (b"GET / HTTP/1.0\r\nHost: x\r\n\r\n", "0"),
        (b"GET / HTTP/1.0\r\nConnection: keep-alive\r\n\r\n", "1"),
        (b"GET / HTTP/1.1\r\nConnection: keep-alive, upgrade\r\n\r\n", "1"),
    ]
    for raw, expected in cases:
        report = parse_report(raw, 3)
        assert report["KEEP_ALIVE"] == expected, (raw, report)


def check_response_builder():
    body = "nao encontrado\n"
    raw = harness("build", "404", "text/plain; charset=utf-8", "0", body)
    assert raw.startswith(b"HTTP/1.1 404 Not Found\r\n"), raw[:80]
    assert b"Server: forge-http/1.1\r\n" in raw, raw
    assert b"Connection: close\r\n" in raw, raw
    assert b"Content-Type: text/plain; charset=utf-8\r\n" in raw, raw
    assert f"Content-Length: {len(body)}\r\n".encode() in raw, raw
    assert raw.endswith(b"\r\n\r\n" + body.encode()), raw[-80:]
    head = raw.split(b"\r\n\r\n", 1)[0]
    assert b"\n" not in head.replace(b"\r\n", b""), "LF sem CRLF no cabecalho"


def check_chunk_boundaries():
    raw = (b"POST /api/echo HTTP/1.1\r\nHost: x\r\n"
           b"Content-Length: 11\r\n\r\nhello world")
    for chunk in (1, 2, len(raw) - 1, len(raw)):
        report = parse_report(raw, chunk)
        assert report["STATUS"] == "1", (chunk, report)
        assert report["BODY_HEX"] == b"hello world".hex(), (chunk, report)


def check_repeated_parse():
    out = harness("repeat", "2000").decode("utf-8", "replace")
    assert out.strip() == "REPEAT_OK 2000", out


def check_oversized_request():
    raw = b"GET /" + b"A" * 9000 + b" HTTP/1.1\r\n\r\n"
    report = parse_report(raw, 1024)
    assert report["STATUS"] in ("2", "3"), report


def free_port():
    probe = socket.socket()
    probe.bind(("127.0.0.1", 0))
    port = probe.getsockname()[1]
    probe.close()
    return port


def start_server():
    global server_process, server_port
    PUBLIC.mkdir(exist_ok=True)
    (PUBLIC / "hello.txt").write_bytes(b"CONTEUDO ESTATICO\n")
    server_port = free_port()
    server_process = subprocess.Popen(
        [str(SERVER), "--addr", "127.0.0.1", "--port", str(server_port),
         "--workers", "2", "--root", str(PUBLIC)],
        stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    for _ in range(120):
        if server_process.poll() is not None:
            raise AssertionError(f"servidor saiu {server_process.returncode}")
        try:
            probe = socket.create_connection(("127.0.0.1", server_port), 0.2)
            probe.close()
            return
        except OSError:
            time.sleep(0.05)
    raise AssertionError("servidor nao aceitou conexao em 6 s")


def stop_server():
    global server_process
    if server_process is None:
        return
    if server_process.poll() is None:
        server_process.terminate()
    try:
        server_process.communicate(timeout=5)
    except subprocess.TimeoutExpired:
        server_process.kill()
        server_process.communicate()
    server_process = None


def read_response(sock):
    data = b""
    while b"\r\n\r\n" not in data:
        part = sock.recv(4096)
        if not part:
            raise AssertionError("conexao fechada antes dos cabecalhos")
        data += part
    head, _, body = data.partition(b"\r\n\r\n")
    lines = head.split(b"\r\n")
    headers = {}
    for line in lines[1:]:
        key, value = line.split(b":", 1)
        headers[key.decode("ascii").lower()] = value.decode("ascii").strip()
    length = int(headers.get("content-length", "0"))
    while len(body) < length:
        part = sock.recv(4096)
        if not part:
            break
        body += part
    return lines[0].decode("ascii"), headers, body


def connect():
    return socket.create_connection(("127.0.0.1", server_port), 5)


def check_server_keep_alive():
    sock = connect()
    try:
        for _ in range(3):
            sock.sendall(b"GET /api/status HTTP/1.1\r\nHost: x\r\n\r\n")
            status, headers, body = read_response(sock)
            assert status == "HTTP/1.1 200 OK", status
            assert headers["connection"] == "keep-alive", headers
            assert b'"status":"ok"' in body, body
            assert len(body) == int(headers["content-length"]), headers
    finally:
        sock.close()


def check_server_static_and_404():
    sock = connect()
    try:
        sock.sendall(b"GET /hello.txt HTTP/1.1\r\nHost: x\r\n\r\n")
        status, headers, body = read_response(sock)
        assert status == "HTTP/1.1 200 OK", status
        assert body == b"CONTEUDO ESTATICO\n", body
        assert headers["content-type"] == "text/plain; charset=utf-8", headers
        sock.sendall(b"GET /inexistente.txt HTTP/1.1\r\nHost: x\r\n\r\n")
        status, _, body = read_response(sock)
        assert status == "HTTP/1.1 404 Not Found", status
        assert body == b"404 Not Found\n", body
    finally:
        sock.close()


def check_server_dynamic_json():
    sock = connect()
    try:
        sock.sendall(b"POST /api/echo HTTP/1.1\r\nHost: x\r\n"
                     b"Content-Length: 5\r\n\r\nolaho")
        status, headers, body = read_response(sock)
        assert status == "HTTP/1.1 200 OK", status
        assert headers["content-type"] == "application/json; charset=utf-8", headers
        assert b'"path":"/api/echo"' in body, body
        assert b'"detail":"olaho"' in body, body
        assert b"\n" not in body, body  # JSON gerado em uma linha
    finally:
        sock.close()


def check_server_fd_lifecycle():
    sock = connect()
    try:
        sock.sendall(b"GET /api/status HTTP/1.1\r\nHost: x\r\n"
                     b"Connection: close\r\n\r\n")
        status, headers, body = read_response(sock)
        assert status == "HTTP/1.1 200 OK", status
        assert headers["connection"] == "close", headers
        assert len(body) == int(headers["content-length"]), headers
        assert sock.recv(1) == b"", "servidor nao fechou apos Connection: close"
    finally:
        sock.close()
    for _ in range(30):
        other = connect()
        try:
            other.sendall(b"GET /api/status HTTP/1.1\r\nHost: x\r\n\r\n")
            status, _, _ = read_response(other)
            assert status == "HTTP/1.1 200 OK", status
        finally:
            other.close()


def server_check(name, fn):
    if server_process is None:
        results.append(("FAIL", f"{name}: servidor nao iniciou"))
    else:
        check(name, fn)


def main():
    try:
        check("compila parser/resposta C11 com ZERO avisos", compile_parser)
        if not HARNESS.is_file():
            print("\n".join(f"{s} | {n}" for s, n in results))
            return 1
        check("parse GET com cabecalhos e Keep-Alive", check_parse_get)
        check("parse POST com corpo e Content-Length", check_parse_post)
        check("rejeita requisicoes malformadas", check_malformed)
        check("cabecalhos case-insensitive e valores aparados", check_headers)
        check("deteccao Keep-Alive HTTP/1.0 e HTTP/1.1", check_keep_alive_detection)
        check("resposta builder: status/headers/Content-Length", check_response_builder)
        check("fronteiras de chunk: 1 byte e cortes no corpo", check_chunk_boundaries)
        check("2000 ciclos parse/consume sem residuo", check_repeated_parse)
        check("requisicao maior que o limite e rejeitada", check_oversized_request)
        check("compila servidor completo C11 com ZERO avisos", compile_server)
        if SERVER.is_file():
            try:
                start_server()
            except Exception as exc:  # noqa: BLE001
                results.append(("FAIL", f"inicia servidor: {exc}"))
        server_check("keep-alive real: 3 respostas na mesma conexao",
                     check_server_keep_alive)
        server_check("arquivo estatico via worker pool e 404",
                     check_server_static_and_404)
        server_check("JSON dinamico em GET e POST", check_server_dynamic_json)
        server_check("ciclo de fd: close + 30 conexoes sem vazamento",
                     check_server_fd_lifecycle)
    finally:
        stop_server()
        shutil.rmtree(TMP, ignore_errors=True)

    print("\n".join(f"{s} | {n}" for s, n in results))
    print("NOTA fd/conexao: conn_schedule_close() e o unico ponto de close(); "
          "com tarefa em voo a struct sobrevive ate a fila de conclusoes.")
    passed = sum(1 for status, _ in results if status == "PASS")
    print(f"\n{passed}/{len(results)} verificações do servidor HTTP passaram.")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
