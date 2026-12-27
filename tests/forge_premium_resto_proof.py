#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""FORGE Premium no resto do app - prova em browser real.

Cobre as 44 paginas inventariadas (37 de navegacao + 7 internas), variantes de
abas (lab 10, labs10 4, library 4, flix 4, spec 6, study 5), fluxos principais
(busca global, foco, revisao, caca-bugs, prova oral, importar PDF/leitor),
estado vazio de livro/leitor/questoes, axe WCAG 2.2 AA, overflow desktop e
375px, alvos >=44px, mojibake, teclado, reduced-motion, progresso
forge.study.* preservado, PWA offline com SW forge-v139 e screenshots
antes/depois (120 PNGs).

Uso local (servidor de testes ativo):
    python tests/serve_prod.py 8765
    python -X utf8 tests/forge_premium_resto_proof.py

Uso no GitHub Pages:
    $env:FORGE_BASE='https://jdocorte69-dev.github.io/forge-plataforma-estudos/index.html'
    python -X utf8 tests/forge_premium_resto_proof.py

Variaveis:
    FORGE_BASE     URL da home (padrao http://127.0.0.1:8765/index.html)
    FORGE_AXE_PATH caminho do axe.min.js
    AXE_SCOPE      'all' (padrao) ou 'main' (33 principais; usado no Pages)
    PROOF_LABEL    rotulo gravado no JSON (ex.: local, live)
"""

import glob
import hashlib
import json
import os
import re
import sys
import time
from urllib.parse import urlparse

sys.stdout.reconfigure(encoding="utf-8")

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "docs", "premium-proof", "resto")
BASE = os.environ.get("FORGE_BASE", "http://127.0.0.1:8765/index.html")
ORIGIN = "{0.scheme}://{0.netloc}".format(urlparse(BASE))
LABEL = os.environ.get("PROOF_LABEL", "live" if "github.io" in BASE else "local")
AXE_SCOPE = os.environ.get("AXE_SCOPE", "all")
TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]

PROMPT_SHA = "F0D77FFD996276BA8A3EB781012F5D64AA08E298E43792DD5F3BFC5CDE73DEE3"

NAV_ROUTES = [
    "dashboard", "choose", "adaptive", "tracks", "focus", "settings",
    "graph", "domain", "trilha13", "trilha14",
    "studio", "study", "plan", "review",
    "lab", "labs10", "crypto", "catalog",
    "mental", "whiteboard", "feynman", "mistakes",
    "projects", "projects10", "bugs", "oral",
    "mastery10", "master-exam", "spec", "porque", "protocol",
    "library", "richlib", "books", "summaries", "flix", "glossary",
]
INTERNAL_ROUTES = ["deep-lesson", "book", "reader", "questions", "stellar", "tools", "book-summary"]
ALL_ROUTES = NAV_ROUTES + INTERNAL_ROUTES

MAIN_ROUTES = [
    "dashboard", "choose", "adaptive", "tracks", "focus", "settings",
    "graph", "studio", "study", "plan", "review",
    "lab", "labs10", "crypto", "catalog",
    "mental", "whiteboard", "feynman", "mistakes",
    "projects", "bugs", "oral", "mastery10", "master-exam", "spec",
    "library", "books", "summaries", "glossary",
    "deep-lesson", "book", "reader", "questions",
]

LIGHT = {
    "bg": "#F4F0E7", "surface": "#FFFDF8", "surface2": "#EDE7DA", "surface3": "#E2DACA",
    "text": "#1D1A16", "primary": "#9C1F2E", "on_primary": "#FFF9F2",
}
DARK = {
    "bg": "#12110F", "surface": "#1A1815", "surface2": "#221F1B", "surface3": "#2C2823",
    "text": "#F1EBE1", "primary": "#E8917F", "on_primary": "#23100E",
}
FONT_FILES = ["fraunces-latin.woff2", "fraunces-italic-latin.woff2", "manrope-latin.woff2", "jetbrains-mono-latin.woff2"]

LAB_TABS = [
    ("Linux", "Terminal simulado"),
    ("C", "Editor C — rascunho local"),
    ("Matemática", "Fórmula e conceito"),
    ("Engenharia", "Desafio Git"),
    ("Redes", "Calculadora de sub-redes IPv4"),
    ("Banco de dados", "Consultas SQL (simulação)"),
    ("Lógica", "Simulador de Portas Lógicas"),
    ("CPU", "Simulador Visual de CPU"),
    ("IA", "Visualizador de Gradiente e Atenção"),
    ("Catálogo", "Tipos de execução"),
]

MOJI_RE = re.compile(r"Ã[©£¡§³ªµºçõáéíóúâêôàüÇÕÁÉÍÓÚÂÊÔÀÜ]|â€|Â[ºª°]|ï¿½|\uFFFD")

AXE_RUN = """async () => {
  const r = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'] } });
  return r.violations.map(v => ({
    id: v.id, impact: v.impact, nodes: v.nodes.length,
    items: v.nodes.slice(0, 4).map(n => ({ t: n.target.join(' '), s: (n.failureSummary || '').replace(/\\n/g, ' | ').slice(0, 220) }))
  }));
}"""

NAV_JS = r"""
(name) => {
  try {
    window.scrollTo(0, 0);
    if (name === 'book-summary') {
      const b = (window.Forge9UI && Forge9UI.books && Forge9UI.books[0]) ? Forge9UI.books[0] : null;
      if (b && typeof Forge9UI.goToBook === 'function') Forge9UI.goToBook(b.id);
      goToPage('book-summary');
    } else if (name === 'book' || name === 'reader' || name === 'questions') {
      try {
        const t = window.BOOKS && BOOKS[0] ? BOOKS[0].title : '';
        const id = (window.BOOKS_META && typeof BOOKS_META.idFor === 'function') ? BOOKS_META.idFor(t) : '';
        if (window.BookReader && BookReader.state) BookReader.state.bookId = id;
      } catch (e) {}
      goToPage(name);
    } else {
      goToPage(name);
    }
    return true;
  } catch (e) { return String(e); }
}
"""

OVERFLOW_JS = r"""() => {
  const vw = document.documentElement.clientWidth;
  const out = [];
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.right > vw + 0.5 || r.left < -0.5) {
      const cs = getComputedStyle(el);
      if (cs.position === 'fixed' || cs.visibility === 'hidden' || cs.display === 'none') continue;
      let p = el, clipped = false;
      while ((p = p.parentElement)) {
        const pcs = getComputedStyle(p);
        if (/(auto|scroll|hidden|clip)/.test(pcs.overflowX)) { clipped = true; break; }
      }
      if (clipped) continue;
      out.push(el.tagName + '#' + el.id + '.' + (el.className || '').toString().slice(0, 50) + ' [' + Math.round(r.left) + ',' + Math.round(r.right) + ']');
    }
  }
  return { doc: document.documentElement.scrollWidth - vw, items: out.slice(0, 8) };
}"""

SMALL_JS = r"""() => {
  const out = [];
  const vw = document.documentElement.clientWidth;
  for (const el of document.querySelectorAll('#view button, #view a[href], #view input:not([type=hidden]):not([type=radio]):not([type=checkbox]), #view select, #view textarea, #view summary, .top button, .bottom-nav button')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    if (r.right < 0 || r.left > vw) continue;
    if (el.closest('[aria-hidden="true"]') || el.classList.contains('sr-only') || el.classList.contains('fc-card-open')) continue;
    if (r.width < 43.5 || r.height < 43.5) {
      const txt = (el.getAttribute('aria-label') || el.textContent || el.placeholder || '').trim().replace(/\s+/g, ' ').slice(0, 34);
      out.push({ tag: el.tagName, id: el.id, cls: (el.className || '').toString().slice(0, 34), w: Math.round(r.width), h: Math.round(r.height), txt });
    }
  }
  return out.slice(0, 20);
}"""


def find_axe():
    env = os.environ.get("FORGE_AXE_PATH")
    cands = [env] if env else []
    cands += [
        r"D:\REA\npm-cache\axe-core@4.13.0@@@1\axe.min.js",
        os.path.join(ROOT, "node_modules", "axe-core", "axe.min.js"),
    ]
    cands += glob.glob(os.path.expanduser("~/.npm/**/axe-core*/axe.min.js"), recursive=True)
    for c in cands:
        if c and os.path.isfile(c):
            return c
    raise FileNotFoundError("axe.min.js nao encontrado; defina FORGE_AXE_PATH")


def rgb(hex_color):
    h = hex_color.lstrip("#")
    return "rgb({}, {}, {})".format(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def moji_hits(text):
    hits = []
    for m in MOJI_RE.finditer(text or ""):
        hits.append(text[max(0, m.start() - 28):m.start() + 38].replace("\n", " "))
    return hits[:4]


class Proof:
    def __init__(self):
        self.rows = []
        self.t0 = time.time()

    def check(self, name, fn):
        t = time.time()
        try:
            detail = fn()
            ok = True
        except Exception as exc:  # noqa: BLE001
            ok = False
            detail = "{}: {}".format(type(exc).__name__, str(exc)[:700])
        self.rows.append({"name": name, "ok": ok, "detail": detail, "sec": round(time.time() - t, 2)})
        print(("PASS | " if ok else "FAIL | ") + name + " — " + str(detail), flush=True)
        return ok

    def summary(self):
        passed = sum(1 for r in self.rows if r["ok"])
        print("\nRESULTADO: {}/{} verificacoes passaram, {} falharam. ({:.1f}s)".format(
            passed, len(self.rows), len(self.rows) - passed, time.time() - self.t0), flush=True)
        return passed == len(self.rows)


def main():
    proof = Proof()
    axe_src = open(find_axe(), encoding="utf-8").read()
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(os.path.join(OUT, "estados"), exist_ok=True)

    errors = []
    failures = []
    external = []
    http_errors = []
    state = {"offline": False}
    axe_log = []
    axe_calls = {"n": 0}
    route_matrix = {}

    def wire(page, tag):
        def on_console(msg):
            if msg.type == "error":
                errors.append(tag + ": " + msg.text[:220])

        def on_request(req):
            u = req.url
            if u.startswith(ORIGIN) or u.startswith("data:") or u.startswith("blob:"):
                return
            external.append(tag + ": " + u[:180])

        def on_failed(req):
            if not state["offline"]:
                failures.append(tag + ": " + req.url[:180] + " " + str(req.failure))

        def on_response(resp):
            if resp.status >= 400 and resp.url.startswith(ORIGIN):
                http_errors.append(tag + ": HTTP {} {}".format(resp.status, resp.url[:160]))

        page.on("console", on_console)
        page.on("pageerror", lambda exc: errors.append(tag + " PAGEERROR: " + str(exc)[:220]))
        page.on("request", on_request)
        page.on("requestfailed", on_failed)
        page.on("response", on_response)

    def wait_ready(page, reload=False):
        if reload:
            page.reload(wait_until="domcontentloaded", timeout=60000)
        page.wait_for_function("window.__forgeReady === true", timeout=60000)
        page.wait_for_timeout(250)

    def set_theme(page, theme):
        page.evaluate("t => Storage.setTheme(t)", theme)
        page.wait_for_timeout(200)
        assert page.evaluate("document.documentElement.dataset.theme") == theme

    def go_home(page):
        page.evaluate("goToPage('dashboard')")
        page.wait_for_timeout(350)

    def ensure_axe(page):
        if not page.evaluate("!!window.axe"):
            page.add_script_tag(content=axe_src)

    def run_axe(page, tag):
        ensure_axe(page)
        axe_calls["n"] += 1
        viol = page.evaluate(AXE_RUN)
        if viol:
            axe_log.append({"tag": tag, "viol": viol})
        return viol

    def get_overflow(page):
        return page.evaluate(OVERFLOW_JS)

    def check_overflow(page, label):
        ov = get_overflow(page)
        assert ov["doc"] <= 0 and not ov["items"], (label, ov)

    # ------------------------------------------------------------------
    # 1. Estatico: prompt, CSS, SW, inventario, 120 screenshots
    # ------------------------------------------------------------------
    def c_static_prompt():
        b = open(os.path.join(ROOT, "docs", "PROMPT-FORGE-PREMIUM-RESTO-APP.md"), "rb").read()
        sha = hashlib.sha256(b).hexdigest().upper()
        lines = b.decode("utf-8").splitlines()
        assert sha == PROMPT_SHA, sha
        assert len(lines) == 35, len(lines)
        return "prompt 35 linhas, SHA-256 confere"

    def c_static_css():
        css = open(os.path.join(ROOT, "css", "forge-premium.css"), encoding="utf-8").read()
        assert "gradient(" not in css and "blur(" not in css, "gradient/blur no CSS premium"
        assert css.count("{") == css.count("}"), (css.count("{"), css.count("}"))
        assert css.count("@font-face") == 4, css.count("@font-face")
        # regressao: variavel ciclica (--x: var(--x)) zera o token inteiro
        cyclic = []
        for m in re.finditer(r"(--[a-z0-9-]+)\s*:\s*([^;}]+)", css):
            if re.search(r"var\(\s*" + re.escape(m.group(1)) + r"\s*\)", m.group(2)):
                cyclic.append(m.group(1))
        assert not cyclic, cyclic
        idx = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
        assert "fonts.googleapis" not in idx and "fonts.gstatic" not in idx, "sem Google Fonts"
        assert idx.index("forge-catalogo.css") < idx.index("forge-premium.css"), "premium por ultimo"
        for f in FONT_FILES:
            assert os.path.isfile(os.path.join(ROOT, "fonts", f)), f
        return "0 gradient/blur, {} linhas, {} bytes, 4 @font-face, sem var ciclica, premium por ultimo, 4 fontes".format(
            css.count("\n") + 1, len(css.encode("utf-8")))

    def c_static_sw():
        sw = open(os.path.join(ROOT, "sw.js"), encoding="utf-8").read()
        m = re.search(r'VERSION\s*=\s*"(forge-v(\d+))"', sw)
        assert m and int(m.group(2)) >= 139, m.group(0) if m else "sem VERSION"
        req = ["./css/forge-premium.css"] + ["./fonts/" + f for f in FONT_FILES] + [
            "./js/book-reader.js", "./js/library-rich.js", "./js/focus.js", "./sw-summaries.js",
        ]
        for a in req:
            assert a in sw, "SW sem " + a
        return "SW {} com CSS premium, 4 fontes e JS do resto no APP_SHELL".format(m.group(1))

    def c_static_shots():
        inv = json.load(open(os.path.join(ROOT, "docs", "premium-proof", "inventory-before.json"), encoding="utf-8"))
        pages = inv["pages"]
        assert len(pages) == 44, len(pages)
        assert len(inv["groups"]) == 8, len(inv["groups"])
        assert inv.get("errors") == [], inv.get("errors")
        antes = sorted(os.path.basename(f) for f in glob.glob(os.path.join(OUT, "antes", "*.png")))
        depois = sorted(os.path.basename(f) for f in glob.glob(os.path.join(OUT, "depois", "*.png")))
        assert len(antes) == 120 and len(depois) == 120, (len(antes), len(depois))
        assert antes == depois, "nomes antes/depois diferentes"
        for name in depois:
            p = os.path.join(OUT, "depois", name)
            b = open(p, "rb").read()
            assert len(b) >= 8000 and b[:8] == b"\x89PNG\r\n\x1a\n", (name, len(b))
        slugs = sorted(set(n.split("__")[0] for n in depois))
        assert len(slugs) == 44, len(slugs)
        light = set(n.split("__")[0] for n in depois if "__light.png" in n)
        assert len(light) == 16, len(light)
        return "inventario 44 paginas / 8 grupos; 120 PNGs antes + 120 depois espelhados; 16 telas claras"

    for nm, fn in (
        ("estatico: prompt da missao", c_static_prompt),
        ("estatico: CSS premium sem gradient/blur, sem var ciclica, fontes e tokens", c_static_css),
        ("estatico: SW forge-v139+ com CSS/fontes/JS do resto no cache", c_static_sw),
        ("estatico: inventario 44 telas + 120 screenshots antes/depois espelhados", c_static_shots),
    ):
        proof.check(nm, fn)

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)

        # --------------------------------------------------------------
        # 2. Varredura das 44 rotas x 2 viewports x 2 temas
        # --------------------------------------------------------------
        axe_routes = ALL_ROUTES if AXE_SCOPE == "all" else MAIN_ROUTES
        sweep_stats = {}

        def sweep_theme(theme, vp, w, h):
            tag = "{}_{}".format(vp, theme)
            ctx = browser.new_context(viewport={"width": w, "height": h}, locale="pt-BR")
            page = ctx.new_page()
            wire(page, tag)
            page.goto(BASE, wait_until="domcontentloaded", timeout=60000)
            wait_ready(page)
            set_theme(page, theme)
            ensure_axe(page)
            issues = []
            for name in ALL_ROUTES:
                nav = page.evaluate(NAV_JS, name)
                assert nav is True, (name, nav)
                page.wait_for_timeout(450)
                page.evaluate("window.scrollTo(0,0)")
                ov = get_overflow(page)
                if ov["doc"] > 0 or ov["items"]:
                    issues.append((name, "overflow", ov))
                text = page.evaluate("() => { const v = document.getElementById('view'); return v ? v.innerText : ''; }")
                if len(text.strip()) < 10:
                    issues.append((name, "empty", len(text.strip())))
                mh = moji_hits(page.evaluate("() => document.body.innerText"))
                if mh:
                    issues.append((name, "moji", mh))
                small = page.evaluate(SMALL_JS)
                if small:
                    issues.append((name, "small", small[:4]))
                h1 = page.evaluate("() => { const e = document.querySelector('#view h1'); return e ? e.textContent.replace(/\\s+/g,' ').trim().slice(0,90) : ''; }")
                route_matrix.setdefault(name, {})[tag] = {
                    "overflow": ov["doc"], "small": len(small), "h1": h1, "text": len(text.strip()),
                }
                if name in axe_routes:
                    viol = run_axe(page, tag + ":" + name)
                    if viol:
                        issues.append((name, "axe", viol))
            ctx.close()
            assert not issues, "{}: {}".format(tag, issues[:6])
            return "44 rotas sem overflow/mojibake/alvo<44/texto vazio; axe 0 em {}".format(len(axe_routes))

        for theme, vp, w, h in (
            ("dark", "desktop", 1360, 900),
            ("light", "desktop", 1360, 900),
            ("dark", "mobile", 375, 812),
            ("light", "mobile", 375, 812),
        ):
            proof.check(
                "rotas {} {}: 44 telas navegadas, console limpo, axe AA 0 nas auditadas".format(vp, theme),
                lambda th=theme, v=vp, ww=w, hh=h: sweep_theme(th, v, ww, hh),
            )

        # --------------------------------------------------------------
        # 3. Tokens, tema, toast, teclado, reduced-motion
        # --------------------------------------------------------------
        ctx = browser.new_context(viewport={"width": 1360, "height": 900}, locale="pt-BR")
        page = ctx.new_page()
        wire(page, "base")
        page.goto(BASE, wait_until="domcontentloaded", timeout=60000)
        wait_ready(page)
        ensure_axe(page)

        def c_tokens():
            out = {}
            for theme, pal in (("light", LIGHT), ("dark", DARK)):
                set_theme(page, theme)
                go_home(page)
                t = page.evaluate("""() => {
                  const cs = getComputedStyle(document.documentElement);
                  const v = n => cs.getPropertyValue(n).trim();
                  return {
                    surface2: v('--surface-2'), surface3: v('--surface-3'), primary: v('--primary'),
                    f8: v('--f8-surface-2'), f16: v('--f16-surface-2'), f12: v('--f12-surface-2'),
                    bg: getComputedStyle(document.body).backgroundColor,
                    img: getComputedStyle(document.body).backgroundImage,
                    font: getComputedStyle(document.body).fontFamily,
                    blur: getComputedStyle(document.querySelector('.top')).backdropFilter || 'none',
                  };
                }""")
                assert t["surface2"] == pal["surface2"] and t["surface3"] == pal["surface3"], (theme, t)
                assert t["primary"] == pal["primary"], (theme, t)
                assert t["f8"] == pal["surface2"] and t["f16"] == pal["surface2"] and t["f12"] == pal["surface2"], (theme, t)
                assert t["bg"] == rgb(pal["bg"]) and t["img"] == "none", (theme, t)
                assert t["font"].startswith("Manrope"), t
                assert t["blur"] in ("none", ""), t
                out[theme] = t["surface2"]
            set_theme(page, "dark")
            return "surface-2/3 e aliases legados resolvem nos 2 temas (claro {}, escuro {}); sem var ciclica; sem blur".format(
                out["light"], out["dark"])

        def c_theme_toggle():
            set_theme(page, "dark")
            go_home(page)
            page.locator("#themeBtn").click()
            page.wait_for_timeout(300)
            assert page.evaluate("document.documentElement.dataset.theme") == "light"
            wait_ready(page, reload=True)
            assert page.evaluate("document.documentElement.dataset.theme") == "light"
            page.locator("#themeBtn").click()
            page.wait_for_timeout(300)
            assert page.evaluate("document.documentElement.dataset.theme") == "dark"
            return "botao de tema alterna claro/escuro, persiste no reload e volta ao escuro"

        def c_toast():
            page.evaluate("goToPage('settings'); window.scrollTo(0,0)")
            page.wait_for_timeout(400)
            page.evaluate("toast('Progresso salvo localmente.')")
            page.wait_for_timeout(250)
            info = page.evaluate("""() => {
              const t = document.querySelector('.toast');
              if (!t) return null;
              const cs = getComputedStyle(t);
              const r = t.getBoundingClientRect();
              return { text: t.textContent.trim(), bg: cs.backgroundColor, color: cs.color, radius: cs.borderRadius,
                       w: Math.round(r.width), h: Math.round(r.height), visible: r.width > 0 && r.height > 0 };
            }""")
            assert info and info["visible"] and "Progresso salvo" in info["text"], info
            assert info["bg"] not in ("rgba(0, 0, 0, 0)", "transparent"), info
            return "toast '{}' visivel em tokens (bg {}, raio {})".format(info["text"][:34], info["bg"], info["radius"])

        def c_keyboard_reduced():
            set_theme(page, "dark")
            # recarga limpa o ponto de partida da navegacao sequencial (cliques anteriores)
            wait_ready(page, reload=True)
            go_home(page)
            page.evaluate("document.activeElement && document.activeElement.blur && document.activeElement.blur()")
            page.keyboard.press("Tab")
            skip = page.evaluate("""() => {
              const el = document.activeElement;
              const cs = getComputedStyle(el);
              return { cls: el.className, text: (el.textContent || '').trim().slice(0, 30), outline: cs.outlineWidth + ' ' + cs.outlineStyle, color: cs.outlineColor };
            }""")
            assert "skip" in skip["cls"] and skip["outline"] == "2px solid", skip
            page.emulate_media(reduced_motion="reduce")
            page.wait_for_timeout(150)
            rm = page.evaluate("""() => {
              const c = document.querySelector('.fc-card');
              const b = document.querySelector('#themeBtn');
              const cs = getComputedStyle(c);
              return { trans: cs.transitionDuration, anim: cs.animationName, btrans: getComputedStyle(b).transitionDuration };
            }""")
            assert all(x in ("0s", "none") for x in (rm["trans"], rm["btrans"], rm["anim"])), rm
            page.emulate_media(reduced_motion="no-preference")
            set_theme(page, "dark")
            return "skip-link focado com outline 2px; prefers-reduced-motion zera transicoes/animacao"

        proof.check("tokens: paleta clara/escura e aliases legados aplicados (sem var ciclica)", c_tokens)
        proof.check("tema: botao alterna claro/escuro e persiste apos reload", c_theme_toggle)
        proof.check("toast: visivel, em tokens e legivel", c_toast)
        proof.check("teclado e movimento reduzido: foco 2px e reduced-motion", c_keyboard_reduced)

        # --------------------------------------------------------------
        # 4. Busca global
        # --------------------------------------------------------------
        def c_search(theme, vp, w, h):
            page.set_viewport_size({"width": w, "height": h})
            set_theme(page, theme)
            go_home(page)
            page.locator("#searchBtn").click()
            page.wait_for_timeout(300)
            assert page.locator(".modal-overlay").count() >= 1
            page.locator("#gsInput").fill("terminal")
            page.wait_for_timeout(450)
            n = page.evaluate("document.querySelectorAll('.gs-result').length")
            assert n >= 3, n
            ml = moji_hits(page.locator(".modal-overlay").inner_text())
            assert not ml, ml
            page.locator("#gsInput").press("ArrowDown")
            page.wait_for_timeout(200)
            active = page.evaluate("""() => { const b = document.querySelector('.gs-result.active'); return b ? { cur: b.getAttribute('aria-current'), sel: b.getAttribute('aria-selected'), txt: b.textContent.slice(0, 50) } : null; }""")
            assert active and active["cur"] == "true" and active["sel"] is None, active
            viol = run_axe(page, "search_" + theme + "_" + vp)
            assert not viol, viol
            page.screenshot(path=os.path.join(OUT, "estados", "busca__{}__{}.png".format(vp, theme)))
            page.locator("#gsInput").press("Enter")
            page.wait_for_timeout(700)
            dest = page.evaluate("document.getElementById('view').dataset.page")
            assert dest == "lesson", dest
            page.locator("#searchBtn").click()
            page.wait_for_timeout(250)
            page.keyboard.press("Escape")
            page.wait_for_timeout(250)
            assert page.locator(".modal-overlay").count() == 0, "modal nao fechou com Escape"
            check_overflow(page, "search")
            return "{} {}: {} resultados, ArrowDown+Enter abriu a aula, Escape fechou, axe 0".format(vp, theme, n)

        proof.check("busca global desktop escuro: resultados, teclado, axe 0", lambda: c_search("dark", "desktop", 1360, 900))
        proof.check("busca global 375 claro: resultados, teclado, axe 0", lambda: c_search("light", "mobile", 375, 812))
        page.set_viewport_size({"width": 1360, "height": 900})

        # --------------------------------------------------------------
        # 5. Abas e fluxos: lab (10 abas), labs10, library, flix, spec, study
        # --------------------------------------------------------------
        def c_lab_tabs(theme, vp, w, h):
            page.set_viewport_size({"width": w, "height": h})
            set_theme(page, theme)
            page.evaluate("goToPage('lab')")
            page.wait_for_timeout(600)
            tabs = page.locator("#view .tabs button")
            cnt = tabs.count()
            assert cnt == 10, cnt
            seen = []
            for i, (label, expected) in enumerate(LAB_TABS):
                page.locator("#view .tabs button").nth(i).click()
                page.wait_for_timeout(550)
                text = page.evaluate("() => document.getElementById('view').innerText")
                assert expected in text, (label, expected, text[:160])
                assert not moji_hits(page.evaluate("() => document.body.innerText")), label
                ov = get_overflow(page)
                assert ov["doc"] <= 0 and not ov["items"], (label, ov)
                viol = run_axe(page, "lab_{}_{}_{}".format(label, vp, theme))
                assert not viol, (label, viol)
                seen.append(label)
                if vp == "desktop" and theme == "dark":
                    page.screenshot(path=os.path.join(OUT, "estados", "lab_{}__desktop__dark.png".format(i)))
            return "{} {}: 10 abas com conteudo correto, overflow 0, axe 0 ({})".format(vp, theme, ", ".join(seen))

        def c_lab_terminal():
            page.set_viewport_size({"width": 1360, "height": 900})
            set_theme(page, "dark")
            page.evaluate("goToPage('lab')")
            page.wait_for_timeout(600)
            page.locator("#view .tabs button").nth(0).click()
            page.wait_for_timeout(450)
            page.locator("#termInput").fill("help")
            page.locator("#termInput").press("Enter")
            page.wait_for_timeout(400)
            out = page.evaluate("() => { const t = document.querySelector('#view .terminal'); return t ? t.innerText : ''; }")
            assert len(out) > 40 and ("help" in out.lower() or "comando" in out.lower()), out[:200]
            page.screenshot(path=os.path.join(OUT, "estados", "lab_linux_terminal__desktop__dark.png"))
            return "terminal simulado executa 'help' e imprime saida ({} chars)".format(len(out))

        proof.check("lab desktop escuro: 10 abas corretas e axe AA 0", lambda: c_lab_tabs("dark", "desktop", 1360, 900))
        proof.check("lab 375 claro: 10 abas corretas, overflow 0 e axe AA 0", lambda: c_lab_tabs("light", "mobile", 375, 812))
        proof.check("lab linux: terminal simulado executa comando real", c_lab_terminal)

        def c_labs10_tabs():
            set_theme(page, "dark")
            page.set_viewport_size({"width": 1360, "height": 900})
            page.evaluate("goToPage('labs10')")
            page.wait_for_timeout(550)
            tabs = page.locator("#view .tabs button")
            assert tabs.count() == 4, tabs.count()
            names = []
            first_h = None
            for i in range(4):
                page.locator("#view .tabs button").nth(i).click()
                page.wait_for_timeout(450)
                h = page.evaluate("() => { const e = document.querySelector('#view h2'); return e ? e.textContent.trim() : ''; }")
                txt = page.evaluate("() => document.getElementById('view').innerText")
                assert len(txt) > 120, (i, len(txt))
                assert h and not moji_hits(txt), (i, h)
                names.append(h[:32])
                if i == 0:
                    first_h = h
                assert h != first_h or i == 0, (i, h)
                ov = get_overflow(page)
                assert ov["doc"] <= 0 and not ov["items"], (i, ov)
            return "labs10: 4 abas alternam conteudo real ({})".format(" | ".join(names))

        proof.check("labs10: 4 abas (cinematica, forcas, quimica, big-o) sem overflow", c_labs10_tabs)

        def c_library_tabs():
            set_theme(page, "dark")
            page.evaluate("goToPage('library')")
            page.wait_for_timeout(600)
            expect = {"livros": "Biblioteca universitária", "pdfs": "Livros em PDF", "resumos": "Livros & Resumos"}
            seen = []
            for tab in ("livros", "pdfs", "resumos", "catalogo"):
                btn = page.locator('[data-f8-tab="{}"]'.format(tab)).first
                assert btn.count(), "sem aba " + tab
                btn.click()
                page.wait_for_timeout(450)
                text = page.evaluate("() => document.getElementById('view').innerText")
                assert len(text) > 100 and not moji_hits(text), tab
                if tab in expect:
                    assert expect[tab] in text, (tab, text[:120])
                seen.append(tab)
            page.screenshot(path=os.path.join(OUT, "estados", "library_catalogo__desktop__dark.png"))
            return "library: 4 abas alternam (livros, PDFs, resumos, catalogo) sem mojibake"

        def c_flix_tabs():
            set_theme(page, "light")
            page.evaluate("goToPage('flix')")
            page.wait_for_timeout(600)
            tabs = page.locator("#view .f9-tabs button")
            cnt = tabs.count()
            assert cnt == 4, cnt
            snap = []
            for i in range(cnt):
                page.locator("#view .f9-tabs button").nth(i).click()
                page.wait_for_timeout(400)
                txt = page.evaluate("() => document.getElementById('view').innerText.replace(/\\s+/g,' ').trim()")
                assert "Biblioteca em quatro estantes" in txt and len(txt) > 200, (i, len(txt))
                snap.append(hashlib.md5(txt.encode()).hexdigest())
            assert len(set(snap)) == cnt, snap
            return "flix: 4 estantes alternam conteudo ({})".format(", ".join(str(len(s)) for s in snap))

        def c_spec_tabs():
            set_theme(page, "dark")
            page.evaluate("goToPage('spec')")
            page.wait_for_timeout(600)
            tabs = page.locator("#view .f12-tabs [role=tab]")
            cnt = tabs.count()
            assert cnt == 6, cnt
            snapshots = []
            for i in range(cnt):
                page.locator("#view .f12-tabs [role=tab]").nth(i).click()
                page.wait_for_timeout(380)
                txt = page.evaluate("() => { const p = document.querySelector('#view [role=tabpanel]:not([hidden])') || document.getElementById('view'); return p.innerText.replace(/\\s+/g,' ').trim(); }")
                assert len(txt) > 40, (i, txt[:60])
                snapshots.append(hashlib.md5(txt.encode()).hexdigest())
            assert len(set(snapshots)) == cnt, snapshots
            return "spec: 6 abas trocam o painel (6 paineis distintos)" if len(set(snapshots)) == cnt else "spec repetido" 

        def c_study_tabs():
            set_theme(page, "dark")
            page.set_viewport_size({"width": 375, "height": 812})
            page.evaluate("goToPage('study')")
            page.wait_for_timeout(600)
            tabs = page.locator("#view .study-tabs button")
            cnt = tabs.count()
            assert cnt == 5, cnt
            snaps = []
            for i in range(cnt):
                page.locator("#view .study-tabs button").nth(i).click()
                page.wait_for_timeout(380)
                txt = page.evaluate("() => document.getElementById('view').innerText.replace(/\\s+/g,' ').trim()")
                assert len(txt) > 80, (i, len(txt))
                snaps.append(hashlib.md5(txt.encode()).hexdigest())
                ov = get_overflow(page)
                assert ov["doc"] <= 0 and not ov["items"], (i, ov)
            assert len(set(snaps)) == cnt, snaps
            page.set_viewport_size({"width": 1360, "height": 900})
            return "study 375: 5 abas alternam sem overflow"

        proof.check("library: 4 abas", c_library_tabs)
        proof.check("flix: 4 estantes", c_flix_tabs)
        proof.check("spec: 6 abas", c_spec_tabs)
        proof.check("study 375: 5 abas", c_study_tabs)

        # --------------------------------------------------------------
        # 6. Foco e revisao
        # --------------------------------------------------------------
        def c_focus(theme, vp, w, h):
            page.set_viewport_size({"width": w, "height": h})
            set_theme(page, theme)
            page.evaluate("goToPage('focus')")
            page.wait_for_timeout(400)
            # volta sempre ao seletor de aula (uma falha anterior nao contamina a proxima)
            page.evaluate("() => { if (window.Focus && Focus.openPicker) Focus.openPicker(); }")
            page.wait_for_timeout(450)
            try:
                btn = page.locator("#view button", has_text="Começar sessão").first
                assert btn.count(), "sem botao Começar sessão"
                btn.click()
                page.wait_for_timeout(750)
                rail = page.locator("#view .focus-rail button")
                assert rail.count() == 8, rail.count()
                style = page.evaluate("""() => {
                  const r = [...document.querySelectorAll('.focus-rail button')];
                  const a = r.find(b => b.classList.contains('active'));
                  const other = r.find(b => !b.classList.contains('active'));
                  const g = el => { const cs = getComputedStyle(el); return { bg: cs.backgroundColor, color: cs.color, h: Math.round(el.getBoundingClientRect().height) }; };
                  return { active: a ? g(a) : null, other: other ? g(other) : null };
                }""")
                assert style["active"]["h"] >= 44 and style["other"]["h"] >= 44, style
                assert style["active"]["bg"] != style["other"]["bg"], style
                # invariante do app: sem etapa concluida o foco permanece na etapa 1
                h2_0 = page.evaluate("() => { const e = document.querySelector('#view #focusStepCard h2'); return e ? e.textContent.trim() : ''; }")
                page.locator("#view .focus-rail button").nth(1).click()
                page.wait_for_timeout(350)
                h2_locked = page.evaluate("() => { const e = document.querySelector('#view #focusStepCard h2'); return e ? e.textContent.trim() : ''; }")
                assert h2_locked == h2_0, (h2_0, h2_locked)
                # conclui a etapa 1 e avanca para a etapa 2
                page.locator("#focusStepCard input[type=checkbox]").first.check(force=True)
                page.wait_for_timeout(400)
                page.locator("#view .focus-rail button").nth(1).click()
                page.wait_for_timeout(450)
                h2 = page.evaluate("() => { const e = document.querySelector('#view #focusStepCard h2'); return e ? e.textContent.trim() : ''; }")
                assert "Explicação curta" in h2, h2
                ov = get_overflow(page)
                assert ov["doc"] <= 0 and not ov["items"], ov
                viol = run_axe(page, "focus_{}_{}".format(vp, theme))
                assert not viol, viol
                page.screenshot(path=os.path.join(OUT, "estados", "foco__{}__{}.png".format(vp, theme)))
                return "{} {}: fluxo de foco abre, 8 etapas >=44px com ativo distinto, etapa 1 trava sem conclusao, concluir libera etapa 2, axe 0".format(vp, theme)
            finally:
                page.evaluate("() => { if (window.Focus && Focus.openPicker) Focus.openPicker(); }")
                page.wait_for_timeout(250)

        def c_review(theme, vp, w, h):
            page.set_viewport_size({"width": w, "height": h})
            set_theme(page, theme)
            page.evaluate("goToPage('review')")
            page.wait_for_timeout(600)
            page.locator("#flashCard").click()
            page.wait_for_timeout(300)
            st = page.evaluate("""() => {
              const c = document.getElementById('flashCard');
              const a = document.getElementById('flashAnswer');
              const btns = [...document.querySelectorAll('#view button')].map(b => b.textContent.trim());
              return { expanded: c.getAttribute('aria-expanded'), hidden: a.classList.contains('hidden'), display: getComputedStyle(a).display, btns };
            }""")
            assert st["expanded"] == "true" and not st["hidden"] and st["display"] != "none", st
            for need in ("Errei", "Difícil", "Bom", "Fácil", "Pular"):
                assert need in st["btns"], (need, st["btns"])
            ov = get_overflow(page)
            assert ov["doc"] <= 0 and not ov["items"], ov
            viol = run_axe(page, "review_{}_{}".format(vp, theme))
            assert not viol, viol
            page.screenshot(path=os.path.join(OUT, "estados", "revisao_revelada__{}__{}.png".format(vp, theme)))
            return "{} {}: cartao revela resposta (aria-expanded), notas presentes, axe 0".format(vp, theme)

        proof.check("modo foco desktop escuro: iniciar, rail 8 etapas, etapa 2, axe 0", lambda: c_focus("dark", "desktop", 1360, 900))
        proof.check("modo foco 375 claro: rail em linha sem overflow e axe 0", lambda: c_focus("light", "mobile", 375, 812))
        proof.check("revisao desktop claro: revelar resposta e notas, axe 0", lambda: c_review("light", "desktop", 1360, 900))
        proof.check("revisao 375 escuro: revelar resposta sem overflow, axe 0", lambda: c_review("dark", "mobile", 375, 812))
        page.set_viewport_size({"width": 1360, "height": 900})

        # --------------------------------------------------------------
        # 7. Bugs, oral
        # --------------------------------------------------------------
        def c_bugs():
            set_theme(page, "dark")
            page.evaluate("goToPage('bugs')")
            page.wait_for_timeout(550)
            page.locator(".bug-line").first.click()
            page.wait_for_timeout(150)
            page.locator("#bugJustify").fill("A chave de cache ignora o usuario; deveria incluir o id.")
            page.locator("#view button", has_text="Registrar diagnóstico").first.click()
            page.wait_for_timeout(500)
            txt = page.evaluate("() => document.getElementById('view').innerText")
            assert "Autópsia" in txt or "autópsia" in txt, txt[-300:]
            btn = page.locator("#view button", has_text="Modo autópsia").first
            if btn.count():
                btn.click()
                page.wait_for_timeout(350)
            viol = run_axe(page, "bugs_fluxo")
            assert not viol, viol
            page.screenshot(path=os.path.join(OUT, "estados", "bugs_autopsia__desktop__dark.png"))
            ov = get_overflow(page)
            assert ov["doc"] <= 0 and not ov["items"], ov
            return "caça-bugs: diagnostico registrado, autopsia visivel, axe 0"

        def c_oral():
            set_theme(page, "light")
            page.evaluate("goToPage('oral')")
            page.wait_for_timeout(550)
            page.locator("#view button", has_text="Iniciar prova").first.click()
            page.wait_for_timeout(600)
            txt = page.evaluate("() => document.getElementById('view').innerText")
            assert len(txt) > 200, len(txt)
            viol = run_axe(page, "oral_fluxo")
            assert not viol, viol
            page.screenshot(path=os.path.join(OUT, "estados", "oral_ativa__desktop__light.png"))
            page.evaluate("typeof OralSim !== 'undefined' && OralSim.stop ? OralSim.stop() : null")
            ov = get_overflow(page)
            assert ov["doc"] <= 0 and not ov["items"], ov
            return "prova oral: iniciar sessao, conteudo renderizado, axe 0"

        proof.check("caça-bugs: registrar diagnostico e modo autopsia", c_bugs)
        proof.check("prova oral: iniciar sessao", c_oral)
        ctx.close()

        # --------------------------------------------------------------
        # 8. Livro, leitor (importar PDF real), questoes e estados vazios
        # --------------------------------------------------------------
        ctx = browser.new_context(viewport={"width": 1360, "height": 900}, locale="pt-BR")
        page = ctx.new_page()
        wire(page, "livro")
        page.goto(BASE, wait_until="domcontentloaded", timeout=60000)
        wait_ready(page)
        ensure_axe(page)
        pdf_path = min(glob.glob(os.path.join(ROOT, "livros", "*.pdf")), key=os.path.getsize)

        def c_book_empty():
            set_theme(page, "dark")
            page.evaluate(NAV_JS, "book")
            page.wait_for_timeout(550)
            info = page.evaluate("""() => {
              const v = document.getElementById('view');
              const h1 = v.querySelector('h1');
              const cover = v.querySelector('.book-cover');
              const dds = [...v.querySelectorAll('.book-meta dd')].map(d => Math.round(d.getBoundingClientRect().width));
              const a = v.querySelector('.book-detail a, #view .resource-link');
              return { h1: h1 ? h1.textContent.trim() : '', coverBg: cover ? getComputedStyle(cover).backgroundColor : '', coverColor: cover ? getComputedStyle(cover).color : '', dds: dds.slice(0, 4), title: BOOKS[0].title,
                       link: a ? { h: Math.round(a.getBoundingClientRect().height), deco: getComputedStyle(a).textDecorationLine } : null };
            }""")
            assert info["h1"] == info["title"], (info["h1"], info["title"])
            assert info["coverBg"] == rgb(DARK["primary"]), info
            assert all(w >= 80 for w in info["dds"]) or not info["dds"], info
            assert info["link"] and info["link"]["h"] >= 44 and "underline" in info["link"]["deco"], info
            viol = run_axe(page, "book_detalhe")
            assert not viol, viol
            ov = get_overflow(page)
            assert ov["doc"] <= 0 and not ov["items"], ov
            return "livro: '{}', capa em primary ({}), meta legivel, link fonte 44px sublinhado, axe 0".format(info["h1"][:30], info["coverBg"])

        def c_reader_questions_empty():
            for name, want, theme in (("reader", "Não foi possível abrir o PDF", "dark"), ("questions", "Questões do livro", "light")):
                set_theme(page, theme)
                page.evaluate(NAV_JS, name)
                page.wait_for_timeout(550)
                info = page.evaluate("""() => {
                  const e = document.querySelector('#view .book-empty');
                  if (!e) return null;
                  const cs = getComputedStyle(e);
                  const h = e.querySelector('h1');
                  const b = e.querySelector('button');
                  return { h1: h ? h.textContent.trim() : '', border: cs.borderStyle, radius: cs.borderRadius, maxW: cs.maxWidth,
                           btnH: b ? Math.round(b.getBoundingClientRect().height) : 0, cls: e.className };
                }""")
                assert info and info["h1"] == want, (name, info)
                assert info["border"] == "dashed" and info["btnH"] >= 44, info
                viol = run_axe(page, name + "_vazio")
                assert not viol, viol
                ov = get_overflow(page)
                assert ov["doc"] <= 0 and not ov["items"], (name, ov)
            page.set_viewport_size({"width": 375, "height": 812})
            page.evaluate("goToPage('reader')")
            page.wait_for_timeout(500)
            check_overflow(page, "reader-375")
            viol = run_axe(page, "reader_vazio_375")
            assert not viol, viol
            page.set_viewport_size({"width": 1360, "height": 900})
            return "estados vazios de leitor/questoes em card tracejado, titulo certo, botao >=44px, axe 0 (desktop + 375)"

        def c_reader_import():
            set_theme(page, "dark")
            page.evaluate(NAV_JS, "book")
            page.wait_for_timeout(550)
            page.set_input_files("#bookImportInput", pdf_path)
            page.wait_for_function("() => { const b = [...document.querySelectorAll('#view button')].find(x => x.textContent.includes('Abrir leitor interno')); return b && !b.disabled; }", timeout=30000)
            st = page.locator("#bookStatus").inner_text()
            assert "concluído" in st or "importado" in st, st[:160]
            page.get_by_role("button", name="Abrir leitor interno").click()
            page.wait_for_function("() => !!document.querySelector('#readerShell') && document.querySelectorAll('#readerShell canvas').length > 0", timeout=30000)
            page.wait_for_timeout(600)
            info = page.evaluate("""() => {
              const inp = document.getElementById('readerPageInput');
              const cnt = document.getElementById('readerPageCount');
              const stage = document.getElementById('readerStage');
              return { page: inp ? inp.value : '', count: cnt ? cnt.textContent.trim() : '', stage: stage ? stage.getAttribute('tabindex') : null,
                       total: inp ? Number(inp.max) : 0, canvas: document.querySelectorAll('#readerShell canvas').length };
            }""")
            assert info["page"] == "1" and info["total"] > 10 and info["count"].startswith("1 / "), info
            assert info["stage"] == "0", info
            viol = run_axe(page, "reader_aberto")
            assert not viol, viol
            ov = get_overflow(page)
            assert ov["doc"] <= 0 and not ov["items"], ov
            page.screenshot(path=os.path.join(OUT, "estados", "leitor_aberto_pdf__desktop__dark.png"))
            page.get_by_role("button", name="Próxima página").click()
            page.wait_for_timeout(900)
            info2 = page.evaluate("() => ({ page: document.getElementById('readerPageInput').value, count: document.getElementById('readerPageCount').textContent.trim() })")
            assert info2["page"] == "2" and info2["count"].startswith("2 / "), info2
            page.locator("#readerShell .reader-toolbar button", has_text="Livro").first.click()
            page.wait_for_timeout(500)
            assert page.evaluate("document.getElementById('view').dataset.page") == "book", "nao voltou ao livro"
            return "leitor abriu PDF real ({} paginas, canvas {}, stage tabindex 0), avancou para pag. 2, axe 0, voltou ao livro".format(info["total"], info["canvas"])

        proof.check("livro: capa em primary, metadados legiveis, link 44px, axe 0", c_book_empty)
        proof.check("estados vazios de leitor e questoes: card premium, axe 0", c_reader_questions_empty)
        proof.check("leitor interno: importar PDF real, abrir, paginar, axe 0", c_reader_import)

        # capturas extras de estados (reaproveita leitor)
        ctx.close()

        # --------------------------------------------------------------
        # 9. Progresso preservado + PWA offline (contexto limpo)
        # --------------------------------------------------------------
        ctx = browser.new_context(viewport={"width": 1360, "height": 900}, locale="pt-BR")
        page = ctx.new_page()
        wire(page, "pwa")
        page.goto(BASE, wait_until="domcontentloaded", timeout=60000)
        wait_ready(page)
        set_theme(page, "dark")
        ensure_axe(page)

        def c_progress():
            initial = page.evaluate("Object.keys(localStorage).sort()")
            assert initial == ["forge.study.v10", "forge.study.v10.lastGood"], initial
            page.evaluate("""() => {
              const s = Storage.get();
              s.done.push('math-0-0', 'math-0-1');
              Storage.save();
              goToPage('dashboard');
            }""")
            page.wait_for_timeout(450)
            home = page.evaluate("""() => {
              const card = document.querySelector('.fc-card[data-k="math"]');
              const bar = card ? card.querySelector('[role=progressbar]') : null;
              const count = document.getElementById('fcCatalogCount');
              return {
                cards: document.querySelectorAll('#fcGrid .fc-card').length,
                meta: card && card.querySelector('.fc-card-meta') ? card.querySelector('.fc-card-meta').innerText.replace(/\\s+/g, ' ').trim() : '',
                now: bar ? bar.getAttribute('aria-valuenow') : '',
                width: bar && bar.querySelector('i') ? bar.querySelector('i').style.width : '',
                aria: bar ? bar.getAttribute('aria-valuetext') : '',
                keys: Object.keys(localStorage).sort(),
                target: CatalogHome.continueTarget().id,
                count: count ? count.textContent.trim() : '',
              };
            }""")
            assert home["cards"] == 13 and home["keys"] == ["forge.study.v10", "forge.study.v10.lastGood"], home
            assert home["target"] == "math-0-2", home
            assert home["now"] == "2" and home["width"] == "2%", home
            assert home["aria"] == "2 de 83 aulas concluídas (2%)", home
            assert "2 concluídas" in home["meta"] and "2%" in home["meta"] and "83 aulas" in home["meta"], home
            assert "13 matérias" in home["count"] and "563 aulas" in home["count"], home
            wait_ready(page, reload=True)
            after = page.evaluate("() => ({ keys: Object.keys(localStorage).sort(), done: Storage.get().done.slice(), target: CatalogHome.continueTarget().id })")
            assert after["keys"] == ["forge.study.v10", "forge.study.v10.lastGood"] and "math-0-1" in after["done"] and after["target"] == "math-0-2", after
            page.locator(".fc-continue .fc-cta").click()
            page.wait_for_timeout(650)
            dest = page.evaluate("({ id: currentLesson.id, page: document.getElementById('view').dataset.page })")
            assert dest["id"] == "math-0-2" and dest["page"] == "lesson", dest
            go_home(page)
            return "seed math-0-0/01: 2/83 (2%), chaves apenas forge.study.v10 + lastGood, reload preserva, CTA abre math-0-2"

        def c_pwa_offline():
            sw = open(os.path.join(ROOT, "sw.js"), encoding="utf-8").read()
            ver = re.search(r'VERSION\s*=\s*"(forge-v\d+)"', sw).group(1)
            info = page.evaluate("""async version => {
              const reg = await navigator.serviceWorker.ready;
              const keys = await caches.keys();
              const key = keys.find(k => k === version + '-cache');
              const required = ['/css/forge-premium.css', '/fonts/fraunces-latin.woff2', '/fonts/fraunces-italic-latin.woff2',
                '/fonts/manrope-latin.woff2', '/fonts/jetbrains-mono-latin.woff2', '/js/book-reader.js', '/js/library-rich.js',
                '/js/focus.js', '/sw-summaries.js', '/css/forge-catalogo.css', '/js/catalog.js'];
              let missing = required.slice(); let count = 0;
              if (key) {
                const cache = await caches.open(key);
                const reqs = await cache.keys();
                count = reqs.length;
                missing = required.filter(s => !reqs.some(r => r.url.split('?')[0].endsWith(s)));
              }
              return { active: !!(reg.active && reg.active.state === 'activated'), key: key || '', missing, count, controlled: !!navigator.serviceWorker.controller };
            }""", ver)
            assert info["active"] and info["key"] == ver + "-cache" and info["missing"] == [] and info["count"] > 300, info
            assert info["controlled"], info
            try:
                state["offline"] = True
                ctx.set_offline(True)
                wait_ready(page, reload=True)
                off = page.evaluate("""() => {
                  const cards = [...document.querySelectorAll('#fcGrid .fc-card')];
                  const mc = document.querySelector('.fc-card[data-k="math"]');
                  const meta = mc && mc.querySelector('.fc-card-meta');
                  const cs = getComputedStyle(document.body);
                  return { cards: cards.length, bg: cs.backgroundColor, font: cs.fontFamily, meta: meta ? meta.innerText.replace(/\\s+/g, ' ').trim() : '' };
                }""")
                assert off["cards"] == 13, off
                assert off["bg"] == rgb(DARK["bg"]) and off["font"].startswith("Manrope"), off
                assert "2%" in off["meta"], off
            finally:
                state["offline"] = False
                ctx.set_offline(False)
            return "SW {} ativo ({} assets, CSS/fontes/JS do resto no cache, controlado) + reload offline com 13 cards, tema e progresso".format(
                info["key"], info["count"])

        proof.check("progresso: forge.study.v10 preservado, reload e CTA abrem a proxima aula", c_progress)
        proof.check("PWA offline: SW forge-v139 com CSS/fontes/JS do resto e reload offline", c_pwa_offline)
        ctx.close()

        # --------------------------------------------------------------

        def c_console():
            assert not errors, errors[:6]
            assert not failures, failures[:6]
            assert not external, external[:6]
            assert not http_errors, http_errors[:6]
            return "console/pageerror/requestfailed/HTTP>=400/requisicoes externas: zero em toda a sessao"

        proof.check("console e rede: zero erros, zero falhas, zero requisicoes externas", c_console)
        browser.close()

    # resumo axe
    axe_total = sum(len(a["viol"]) for a in axe_log)
    proof.rows.insert(0, {
        "name": "axe AA (agregado)", "ok": axe_total == 0,
        "detail": "{} violacoes em {} execucoes axe (rotas + abas + fluxos + estados)".format(
            axe_total, axe_calls["n"]),
        "sec": 0,
    })
    ok = proof.summary()
    result = {
        "label": LABEL, "base": BASE, "axe_scope": AXE_SCOPE, "when": time.strftime("%Y-%m-%d %H:%M:%S"),
        "ok": ok, "checks": proof.rows, "axe_violations": axe_log,
        "routes": {k: sorted(v.keys()) for k, v in route_matrix.items()},
        "route_matrix": route_matrix,
    }
    out_json = os.path.join(OUT, "proof-resto-{}.json".format(LABEL))
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=1)
    print("JSON:", out_json, flush=True)
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
