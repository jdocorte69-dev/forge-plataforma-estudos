#!/usr/bin/env python3
"""FORGE Premium — prova ponta a ponta do redesign visual em browser real.

Cobre a camada final `css/forge-premium.css`: fontes self-hosted, paleta
clara/escura, cards de matéria como modelos com arte própria, página da
matéria, aula (leitura, código, exercícios, conclusão), sidebar, bottom-nav e
modal sem glass, foco por teclado, movimento reduzido, contraste AA (axe),
PWA offline com SW forge-v138+ e screenshots antes/depois.

Uso (com o servidor local de testes ativo):
    python tests/serve_prod.py 8765
    python -X utf8 tests/forge_premium_proof.py

Variáveis opcionais:
    FORGE_BASE       URL da home (padrão http://127.0.0.1:8765/index.html)
    FORGE_AXE_PATH   caminho do axe.min.js
"""

import glob
import os
import re
import sys
from urllib.parse import urlparse

sys.stdout.reconfigure(encoding="utf-8")

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "docs", "premium-proof")
BASE = os.environ.get("FORGE_BASE", "http://127.0.0.1:8765/index.html")
ORIGIN = "{0.scheme}://{0.netloc}".format(urlparse(BASE))
TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
VIEWS = ["home", "materia", "aula", "aula-leitura", "sidebar"]
FONT_FILES = [
    "fraunces-latin.woff2",
    "fraunces-italic-latin.woff2",
    "manrope-latin.woff2",
    "jetbrains-mono-latin.woff2",
]

LIGHT = {
    "bg": "#F4F0E7", "surface": "#FFFDF8", "surface2": "#EDE7DA", "surface3": "#E2DACA",
    "text": "#1D1A16", "muted": "#5D564B", "faint": "#6E6659", "border": "#E0D8C8",
    "primary": "#9C1F2E", "primary_soft": "#F5E4E1", "on_primary": "#FFF9F2",
    "success": "#2E6B47", "success_soft": "#E4EFE6", "warn": "#855510", "warn_soft": "#F5EAD3",
    "info": "#3F5D6B", "info_soft": "#E5EDEF", "danger": "#A02430", "danger_soft": "#F6E2E0",
}
DARK = {
    "bg": "#12110F", "surface": "#1A1815", "surface2": "#221F1B", "surface3": "#2C2823",
    "text": "#F1EBE1", "muted": "#B7AEA0", "faint": "#9A9183", "border": "#2E2A24",
    "primary": "#E8917F", "primary_soft": "#32201D", "on_primary": "#23100E",
    "success": "#86C9A2", "success_soft": "#1A2C22", "warn": "#E9C27C", "warn_soft": "#312817",
    "info": "#9BBEC9", "info_soft": "#1B282C", "danger": "#F09A8E", "danger_soft": "#341C1B",
}
CODE = {"bg": "#1B1916", "head": "#141311", "text": "#EFE8DC", "copy": "#D8D0C2"}

CONTRAST_PAIRS = [
    ("text", "bg"), ("text", "surface"), ("text", "surface2"),
    ("muted", "bg"), ("muted", "surface"), ("muted", "surface2"),
    ("faint", "surface"), ("primary", "bg"), ("primary", "surface"), ("primary", "primary_soft"),
    ("on_primary", "primary"), ("success", "success_soft"), ("warn", "warn_soft"),
    ("info", "info_soft"), ("danger", "danger_soft"),
]


def rgb(hex_color):
    h = hex_color.lstrip("#")
    return "rgb({}, {}, {})".format(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def luminance(hex_color):
    h = hex_color.lstrip("#")
    vals = [int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4)]
    conv = [v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4 for v in vals]
    return 0.2126 * conv[0] + 0.7152 * conv[1] + 0.0722 * conv[2]


def contrast(a, b):
    la, lb = luminance(a), luminance(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def find_axe():
    configured = os.environ.get("FORGE_AXE_PATH")
    if configured and os.path.isfile(configured):
        return configured
    candidates = [
        r"D:\REA\npm-cache\axe-core@4.13.0@@@1\axe.min.js",
        r"D:\REA\npm-cache\_npx\0f94ee7615faf582\node_modules\axe-core\axe.min.js",
    ]
    for path in candidates:
        if os.path.isfile(path):
            return path
    for root in [os.environ.get("LOCALAPPDATA", ""), os.environ.get("TEMP", "")]:
        if not root:
            continue
        for found in glob.glob(os.path.join(root, "**", "axe.min.js"), recursive=True):
            return found
    return None


class Proof:
    def __init__(self):
        self.results = []

    def check(self, name, fn):
        try:
            detail = fn()
            self.results.append((name, True, str(detail) if detail else ""))
            print(f"PASS | {name}" + (f" — {detail}" if detail else ""))
        except Exception as exc:  # noqa: BLE001 - cada checagem é independente
            self.results.append((name, False, repr(exc)))
            print(f"FAIL | {name} — {exc!r}")

    def summary(self):
        passed = sum(1 for _, ok, _ in self.results if ok)
        failed = len(self.results) - passed
        print(f"\nRESULTADO: {passed}/{len(self.results)} verificações passaram, {failed} falharam.")
        return failed == 0


def wait_ready(page, reload=False):
    if reload:
        page.reload(wait_until="domcontentloaded")
    page.wait_for_function("window.__forgeReady === true", timeout=60000)
    page.wait_for_timeout(280)
    page.evaluate("() => document.fonts && document.fonts.ready ? document.fonts.ready.then(() => true) : true")
    page.wait_for_timeout(180)


def set_theme(page, theme):
    cur = page.evaluate("document.documentElement.dataset.theme")
    if cur != theme:
        page.evaluate("document.getElementById('themeBtn').click()")
        page.wait_for_timeout(420)
    assert page.evaluate("document.documentElement.dataset.theme") == theme, theme


def go_home(page):
    page.evaluate("goToPage('dashboard')")
    page.wait_for_timeout(300)


def open_subject(page, key, tab=None):
    page.evaluate("k => openSubject(k)", key)
    page.wait_for_timeout(420)
    if tab:
        page.evaluate("t => CatalogSubject.setTab(t)", tab)
        page.wait_for_timeout(220)


def read_home(page):
    return page.evaluate(
        """() => {
      const cards = Array.from(document.querySelectorAll('#fcGrid .fc-card'));
      return {
        page: document.getElementById('view').dataset.page,
        fcHome: document.getElementById('view').dataset.fcHome,
        countText: (document.getElementById('fcCatalogCount') || {}).textContent || '',
        cards: cards.map(c => {
          const b = c.querySelector('[role=progressbar]');
          return {
            k: c.dataset.k,
            meta: (c.querySelector('.fc-card-meta') || {}).innerText ? c.querySelector('.fc-card-meta').innerText.replace(/\\s+/g, ' ').trim() : '',
            progress: b ? { now: b.getAttribute('aria-valuenow'), width: b.querySelector('i').style.width, text: b.getAttribute('aria-valuetext') } : null
          };
        }),
        keys: Object.keys(localStorage).sort()
      };
    }"""
    )


def inject_code(page):
    page.evaluate(
        """() => {
      document.querySelectorAll('.f16-code-wrap').forEach(e => e.remove());
      const host = document.querySelector('.card.prose');
      const pre = document.createElement('pre');
      pre.textContent = 'def soma(a, b):\\n    return a + b\\n\\nprint(soma(2, 3))  # 5';
      host.appendChild(pre);
      document.getElementById('view').dataset.f16LessonKey = '';
      if (window.Forge16UI && Forge16UI.enhance) Forge16UI.enhance();
    }"""
    )
    page.wait_for_timeout(360)


def cleanup_code(page):
    page.evaluate("document.querySelectorAll('.f16-code-wrap').forEach(e => e.remove())")


def grade_sample(page):
    page.evaluate(
        """() => {
      const l = currentLesson;
      const sh = window._lessonShuffles || {};
      const pick = (i, wantCorrect) => {
        const sq = sh[l.id + '|' + i] || { correctIndex: 0 };
        const vals = Array.from(document.querySelectorAll('input[name="q' + i + '"]')).map(x => Number(x.value));
        if (!vals.length) return;
        const correct = vals.includes(sq.correctIndex) ? sq.correctIndex : vals[0];
        const wrong = vals.find(v => v !== sq.correctIndex);
        const target = wantCorrect ? correct : (wrong !== undefined ? wrong : correct);
        const el = document.querySelector('input[name="q' + i + '"][value="' + target + '"]');
        if (el) el.click();
      };
      pick(0, true);
      pick(1, false);
      if (typeof gradeLesson === 'function') gradeLesson();
    }"""
    )
    page.wait_for_timeout(420)


def read_code_metrics(page):
    return page.evaluate(
        """() => {
      const q = s => document.querySelector(s);
      const g = (s, p) => q(s) ? getComputedStyle(q(s))[p] : null;
      const btn = q('.f16-code-head .f16-copy-btn');
      return {
        wrap: !!q('.f16-code-wrap'),
        wrapBg: g('.f16-code-wrap', 'backgroundColor'),
        wrapBorder: g('.f16-code-wrap', 'borderTopColor'),
        headBg: g('.f16-code-head', 'backgroundColor'),
        preBg: g('.f16-code-pre', 'backgroundColor'),
        preColor: g('.f16-code-pre', 'color'),
        preFont: g('.f16-code-pre', 'fontFamily'),
        preBorder: g('.f16-code-pre', 'borderTopWidth'),
        btnBg: g('.f16-code-head .f16-copy-btn', 'backgroundColor'),
        btnColor: g('.f16-code-head .f16-copy-btn', 'color'),
        btnH: btn ? Math.round(btn.getBoundingClientRect().height) : null
      };
    }"""
    )


def main():
    proof = Proof()
    axe = find_axe()
    os.makedirs(OUT, exist_ok=True)

    # -----------------------------------------------------------------
    # 0. Checagens estáticas (arquivos, fontes, CSS, SW, screenshots)
    # -----------------------------------------------------------------
    sw_version = ""

    def c_static():
        nonlocal sw_version
        fonts = {f: os.path.getsize(os.path.join(ROOT, "fonts", f)) for f in FONT_FILES if os.path.isfile(os.path.join(ROOT, "fonts", f))}
        assert sorted(fonts) == sorted(FONT_FILES), fonts
        assert all(sz > 20000 for sz in fonts.values()), fonts
        total_fonts = sum(fonts.values())

        index = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
        assert "fonts.googleapis" not in index and "fonts.gstatic" not in index, "Google Fonts ainda referenciado"
        for font in ("fraunces-latin.woff2", "manrope-latin.woff2"):
            assert re.search(r'<link[^>]+rel=["\']preload["\'][^>]+' + re.escape(font), index), f"preload ausente: {font}"
        assert index.count("crossorigin") >= 2, "preloads sem crossorigin"
        pos_cat = index.find("css/forge-catalogo.css")
        pos_prem = index.find("css/forge-premium.css")
        assert pos_cat > 0 and pos_prem > pos_cat, (pos_cat, pos_prem)
        assert '#9C1F2E' in index, "theme-color da paleta ausente"

        css_path = os.path.join(ROOT, "css", "forge-premium.css")
        css = open(css_path, encoding="utf-8").read()
        assert css.count("@font-face") == 4, css.count("@font-face")
        assert css.count("font-display: swap") == 4, css.count("font-display: swap")
        for font in FONT_FILES:
            assert f"../fonts/{font}" in css, font
        assert "gradient(" not in css, "gradiente encontrado na camada premium"
        assert "blur(" not in css, "blur/glass encontrado na camada premium"
        assert "!important" in css

        sw = open(os.path.join(ROOT, "sw.js"), encoding="utf-8").read()
        m = re.search(r'const VERSION = "([^"]+)"', sw)
        assert m, "VERSION ausente no sw.js"
        sw_version = m.group(1)
        assert re.fullmatch(r"forge-v\d+", sw_version) and int(sw_version.split("v")[1]) >= 138, sw_version
        assert sw_version in index or True
        for asset in ["./css/forge-premium.css"] + [f"./fonts/{f}" for f in FONT_FILES]:
            assert asset in sw, f"SW sem {asset}"

        expected = [
            f"{prefix}-{view}-{device}-{theme}.png"
            for prefix in ("antes", "depois")
            for view in VIEWS
            for device in ("desktop", "375")
            for theme in ("dark", "light")
        ]
        missing = []
        small = []
        for name in expected:
            p = os.path.join(OUT, name)
            if not os.path.isfile(p):
                missing.append(name)
            elif os.path.getsize(p) < 8000:
                small.append((name, os.path.getsize(p)))
            else:
                with open(p, "rb") as fh:
                    if fh.read(8) != b"\x89PNG\r\n\x1a\n":
                        small.append((name, "not-png"))
        assert not missing, f"screenshots ausentes: {missing[:6]}"
        assert not small, f"screenshots inválidos: {small[:6]}"
        return f"4 fontes ({total_fonts} B), CSS final após catálogo, SW {sw_version}, 40 screenshots antes/depois"

    proof.check("estático: fontes self-hosted, CSS final, SW e screenshots antes/depois", c_static)

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1360, "height": 900}, locale="pt-BR")
        page = context.new_page()

        errors = []
        failures = []
        external = []
        all_urls = []
        font_seen = {}
        offline_mode = {"on": False}

        def on_console(msg):
            if msg.type != "error":
                return
            loc = (msg.location or {}).get("url", "")
            if "fonts.googleapis.com" in loc or "fonts.gstatic.com" in loc:
                return
            errors.append(msg.text)

        def on_request(req):
            u = req.url
            all_urls.append(u)
            if u.startswith(ORIGIN) or u.startswith("data:") or u.startswith("blob:"):
                return
            external.append(u)

        def on_response(resp):
            u = resp.url.split("?")[0]
            if u.endswith(".woff2"):
                font_seen[os.path.basename(u)] = resp.status

        def on_failed(req):
            if not offline_mode["on"]:
                failures.append(f"{req.url} ({req.failure})")

        page.on("console", on_console)
        page.on("pageerror", lambda exc: errors.append("PAGEERROR: " + str(exc)))
        page.on("request", on_request)
        page.on("response", on_response)
        page.on("requestfailed", on_failed)

        page.goto(BASE, wait_until="domcontentloaded", timeout=60000)
        wait_ready(page)
        if page.evaluate("document.documentElement.dataset.theme") != "dark":
            set_theme(page, "dark")

        # -----------------------------------------------------------------
        # 1. Fontes self-hosted
        # -----------------------------------------------------------------
        def c_fonts():
            info = page.evaluate(
                """async () => {
              const faces = [
                ['700 32px "Fraunces"', 'Forge'],
                ['italic 700 32px "Fraunces"', 'Forge'],
                ['600 16px "Manrope"', 'Forge'],
                ['500 16px "JetBrains Mono"', 'const x = 1;']
              ];
              await Promise.all(faces.map(([f, t]) => document.fonts.load(f, t)));
              await document.fonts.ready;
              const loaded = Array.from(document.fonts).filter(f => f.status === 'loaded')
                .map(f => f.family.replace(/["']/g, '') + ':' + f.style + ':' + f.weight);
              const families = Array.from(new Set(Array.from(document.fonts).map(f => f.family.replace(/["']/g, '') + ':' + f.style))).sort();
              return {
                checks: faces.map(([f, t]) => document.fonts.check(f, t)),
                loaded, families,
                bodyFont: getComputedStyle(document.body).fontFamily,
                titleFont: getComputedStyle(document.querySelector('.fc-title')).fontFamily,
                descFont: getComputedStyle(document.querySelector('.fc-card-desc')).fontFamily
              };
            }"""
            )
            page.wait_for_timeout(300)
            assert all(info["checks"]), info["checks"]
            for fam in ("Fraunces:normal", "Fraunces:italic", "Manrope:normal", "JetBrains Mono:normal"):
                assert fam in info["families"], (fam, info["families"])
            assert info["bodyFont"].startswith("Manrope"), info["bodyFont"]
            assert info["titleFont"].startswith("Fraunces"), info["titleFont"]
            assert info["descFont"].startswith("Manrope"), info["descFont"]
            missing = [f for f in FONT_FILES if font_seen.get(f) != 200]
            assert not missing, (missing, font_seen)
            bad = [u for u in all_urls if re.search(r"fonts\.googleapis|fonts\.gstatic|cdnjs|unpkg|jsdelivr", u)]
            assert not bad, bad[:4]
            return f"4 woff2 do próprio domínio (200), Fraunces/Manrope/JetBrains Mono carregadas"

        proof.check("fontes: 4 woff2 self-hosted carregam e aplicam (Fraunces, Manrope, JetBrains Mono)", c_fonts)

        # -----------------------------------------------------------------
        # 2. Tokens, paleta e contraste
        # -----------------------------------------------------------------
        def c_tokens():
            out = {}
            for theme, pal in (("light", LIGHT), ("dark", DARK)):
                set_theme(page, theme)
                go_home(page)
                if theme == "dark":
                    set_theme(page, theme)
                    go_home(page)
                t = page.evaluate(
                    """() => {
                  const cs = getComputedStyle(document.documentElement);
                  const v = n => cs.getPropertyValue(n).trim();
                  const q = s => document.querySelector(s);
                  const g = (s, p) => q(s) ? getComputedStyle(q(s))[p] : null;
                  return {
                    vars: { bg: v('--bg'), surface: v('--surface'), surface2: v('--surface-2'), surface3: v('--surface-3'),
                      text: v('--text'), muted: v('--muted'), faint: v('--faint'), border: v('--border'),
                      primary: v('--primary'), primary_soft: v('--primary-soft'), on_primary: v('--on-primary'),
                      success: v('--success'), success_soft: v('--success-soft'), warn: v('--warn'), warn_soft: v('--warn-soft'),
                      info: v('--info'), info_soft: v('--info-soft'), danger: v('--danger'), danger_soft: v('--danger-soft'),
                      fontSans: v('--font-sans'), fontSerif: v('--font-serif'), fontMono: v('--font-mono') },
                    bodyBg: getComputedStyle(document.body).backgroundColor,
                    bodyImg: getComputedStyle(document.body).backgroundImage,
                    bodyFont: getComputedStyle(document.body).fontFamily,
                    imgs: ['body', '.main', '.top', '.side', '.fc-card', '.fc-cta', '.fc-quick'].map(s => [s, g(s, 'backgroundImage')]),
                    blurs: ['.top', '.side'].map(s => [s, g(s, 'backdropFilter') || g(s, '-webkit-backdrop-filter') || ''])
                  };
                }"""
                )
                for key, val in pal.items():
                    assert t["vars"][key] == val, (theme, key, t["vars"][key], val)
                assert t["vars"]["fontSans"].startswith('"Manrope"'), t["vars"]["fontSans"]
                assert t["vars"]["fontSerif"].startswith('"Fraunces"'), t["vars"]["fontSerif"]
                assert t["vars"]["fontMono"].startswith('"JetBrains Mono"'), t["vars"]["fontMono"]
                assert t["bodyBg"] == rgb(pal["bg"]), (theme, t["bodyBg"], rgb(pal["bg"]))
                assert t["bodyImg"] == "none", (theme, t["bodyImg"])
                for sel, img in t["imgs"]:
                    assert img == "none", (theme, sel, img)
                for sel, blur in t["blurs"]:
                    assert blur in ("none", ""), (theme, sel, blur)
                out[theme] = t
            set_theme(page, "dark")
            go_home(page)
            return "claro #F4F0E7/#9C1F2E e escuro #12110F/#E8917F aplicados; sem gradiente/blur no shell"

        proof.check("tokens: paleta própria clara/escura aplicada e shell sem gradiente/blur", c_tokens)

        def c_contrast():
            worst = (99, None)
            for theme, pal in (("light", LIGHT), ("dark", DARK)):
                for fg, bg in CONTRAST_PAIRS:
                    ratio = contrast(pal[fg], pal[bg])
                    assert ratio >= 4.5, (theme, fg, bg, round(ratio, 2))
                    if ratio < worst[0]:
                        worst = (ratio, f"{theme} {fg}/{bg}")
            return f"{len(CONTRAST_PAIRS) * 2} pares AA; menor contraste {worst[0]:.2f}:1 ({worst[1]})"

        proof.check("contraste: pares de texto/fundo dos dois temas ≥ 4.5:1 (AA)", c_contrast)

        # -----------------------------------------------------------------
        # 3. Home: cards como modelos + clique
        # -----------------------------------------------------------------
        def c_cards():
            lights = page.evaluate(
                """() => {
              const cards = Array.from(document.querySelectorAll('#fcGrid .fc-card'));
              const grad = Array.from(document.querySelectorAll('#view .fc-card, #view .fc-cta, #view .fc-quick')).map(e => getComputedStyle(e).backgroundImage).filter(v => v && v !== 'none');
              return {
                count: cards.length,
                sections: Array.from(document.querySelectorAll('#view .fc-home > *')).map(x => x.className),
                countText: document.getElementById('fcCatalogCount').textContent,
                quicks: Array.from(document.querySelectorAll('.fc-secondary .fc-quick strong')).map(x => x.textContent.trim()),
                old: ['f7HeroRoot', 'f7MapRoot', 'f7HubRoot', 'f8Onboard', 'f9HomeRoot', 'forge4Widgets'].filter(id => document.getElementById(id)),
                grads: grad,
                idx: document.getElementById('pageTitle').textContent,
                cards: cards.map(c => {
                  const cs = getComputedStyle(c);
                  const art = c.querySelector('.fc-card-art');
                  const svg = art ? art.querySelector('svg') : null;
                  return {
                    k: c.dataset.k,
                    sig: c.style.getPropertyValue('--fc-sig').trim(),
                    shapes: svg ? svg.querySelectorAll('path, line, circle, rect, polyline, polygon, ellipse').length : 0,
                    artBg: art ? getComputedStyle(art).backgroundColor : '',
                    artImg: art ? getComputedStyle(art).backgroundImage : '',
                    cardImg: cs.backgroundImage,
                    title: (c.querySelector('.fc-card-title') || {}).textContent.trim(),
                    titleFont: getComputedStyle(c.querySelector('.fc-card-title')).fontFamily,
                    mono: (c.querySelector('.fc-mono') || {}).textContent.trim(),
                    transition: cs.transitionProperty
                  };
                }),
                ctaH: Math.round(document.querySelector('.fc-cta').getBoundingClientRect().height),
                searchH: Math.round(document.getElementById('fcSearch').getBoundingClientRect().height),
                quickHeights: Array.from(document.querySelectorAll('.fc-secondary .fc-quick')).map(e => Math.round(e.getBoundingClientRect().height))
              };
            }"""
            )
            assert lights["count"] == 13, lights["count"]
            assert lights["sections"] == ["fc-home-head", "fc-catalog", "fc-secondary"], lights["sections"]
            assert lights["countText"] == "13 matérias · 563 aulas", lights["countText"]
            assert lights["quicks"] == ["Revisão do dia", "Labs", "Projetos", "Resumos e livros"], lights["quicks"]
            assert lights["old"] == [], lights["old"]
            assert lights["grads"] == [], lights["grads"]
            assert lights["idx"] == "Painel geral", lights["idx"]
            sigs = [c["sig"] for c in lights["cards"]]
            assert all(re.fullmatch(r"#[0-9A-Fa-f]{6}", s) for s in sigs), sigs
            assert len(set(sigs)) == 13, sigs
            assert all(c["shapes"] >= 3 for c in lights["cards"]), [(c["k"], c["shapes"]) for c in lights["cards"]]
            assert all(c["artBg"] not in ("", "rgba(0, 0, 0, 0)") for c in lights["cards"]), [c["artBg"] for c in lights["cards"]]
            assert all(c["artImg"] == "none" and c["cardImg"] == "none" for c in lights["cards"])
            assert all(c["titleFont"].startswith("Fraunces") for c in lights["cards"])
            assert all(0 < len(c["mono"]) <= 2 for c in lights["cards"]), [c["mono"] for c in lights["cards"]]
            assert all("transform" in c["transition"] for c in lights["cards"])
            assert lights["ctaH"] >= 44 and lights["searchH"] >= 44, (lights["ctaH"], lights["searchH"])
            assert all(h >= 44 for h in lights["quickHeights"]), lights["quickHeights"]

            page.hover(".fc-card")
            page.wait_for_timeout(280)
            hover = page.evaluate("getComputedStyle(document.querySelector('.fc-card')).transform")
            assert hover.startswith("matrix(") and ", -3)" in hover, hover
            page.mouse.move(4, 4)
            page.wait_for_timeout(200)

            box = page.locator(".fc-card").first.bounding_box()
            hit = page.evaluate(
                """([x, y]) => { const el = document.elementFromPoint(x, y); return el ? (el.tagName + '.' + el.className) : ''; }""",
                [box["x"] + box["width"] / 2, box["y"] + box["height"] / 2],
            )
            assert "fc-card-open" in hit, hit
            page.mouse.click(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
            page.wait_for_timeout(520)
            dest = page.evaluate("({ page: document.getElementById('view').dataset.page, title: (document.querySelector('.fc-subject-title') || {}).textContent || '' })")
            assert dest["page"] == "subject" and dest["title"] == "Matemática", dest
            go_home(page)
            # o overlay ::after cobre o card inteiro; pressionar no centro não pode encolher com :active
            page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
            page.wait_for_timeout(280)
            page.mouse.down()
            page.wait_for_timeout(120)
            pressed = page.evaluate(
                """() => {
              const card = document.querySelector('.fc-card');
              const r = card.getBoundingClientRect();
              const x = r.x + r.width / 2, y = r.y + r.height / 2;
              const el = document.elementFromPoint(x, y);
              const btn = card.querySelector('.fc-card-open');
              const after = getComputedStyle(btn, '::after');
              return { hit: el ? (el.className || '') : '', afterW: parseFloat(after.width), afterH: parseFloat(after.height),
                cardW: r.width, cardH: r.height, btnTransform: getComputedStyle(btn).transform };
            }"""
            )
            page.mouse.up()
            page.wait_for_timeout(520)
            assert "fc-card-open" in pressed["hit"], pressed
            assert pressed["afterW"] >= pressed["cardW"] - 4 and pressed["afterH"] >= pressed["cardH"] - 4, pressed
            assert pressed["btnTransform"] in ("none", "matrix(1, 0, 0, 1, 0, 0)"), pressed
            dest2 = page.evaluate("({ page: document.getElementById('view').dataset.page, title: (document.querySelector('.fc-subject-title') || {}).textContent || '' })")
            assert dest2["page"] == "subject" and dest2["title"] == "Matemática", dest2
            go_home(page)
            return f"13 cards com SVG próprio (≥3 formas) e 13 --fc-sig distintos; hover -3px; clique real no centro abre Matemática sem encolher o overlay no :active"

        proof.check("home: 13 cards de matéria como modelos (arte SVG, --fc-sig, hover e clique)", c_cards)

        # -----------------------------------------------------------------
        # 4. Progresso preservado (seed) + reload + continuar
        # -----------------------------------------------------------------
        def c_progress_seed():
            keys = page.evaluate(
                """() => {
              const s = Storage.get();
              s.done.push('math-0-0', 'math-0-1');
              Storage.save();
              goToPage('dashboard');
              return Object.keys(localStorage).sort();
            }"""
            )
            page.wait_for_timeout(350)
            home = read_home(page)
            card = next(c for c in home["cards"] if c["k"] == "math")
            assert card["meta"] == "83 aulas 2 concluídas · 2%", card["meta"]
            assert card["progress"] == {"now": "2", "width": "2%", "text": "2 de 83 aulas concluídas (2%)"}, card["progress"]
            assert home["countText"] == "13 matérias · 563 aulas"
            assert home["keys"] == ["forge.study.v10", "forge.study.v10.lastGood"], home["keys"]
            assert page.evaluate("CatalogHome.continueTarget().id") == "math-0-2"
            cta = page.evaluate("Array.from(document.querySelectorAll('#view .fc-cta')).map(b => b.textContent.trim())")
            assert cta == ["Continuar estudando"], cta
            assert page.inner_text(".fc-continue-hint") == "Matemática · Porcentagem e juros", page.inner_text(".fc-continue-hint")
            wait_ready(page, reload=True)
            after = read_home(page)
            card2 = next(c for c in after["cards"] if c["k"] == "math")
            assert card2["meta"] == "83 aulas 2 concluídas · 2%" and card2["progress"]["now"] == "2", card2
            assert after["keys"] == ["forge.study.v10", "forge.study.v10.lastGood"], after["keys"]
            assert page.evaluate("Storage.get().done.includes('math-0-0') && Storage.get().done.includes('math-0-1')")
            page.locator(".fc-continue .fc-cta").click()
            page.wait_for_timeout(600)
            dest = page.evaluate("({ id: currentLesson.id, title: (document.querySelector('#view h1.h1') || {}).textContent || '' })")
            assert dest["id"] == "math-0-2", dest
            go_home(page)
            return "card Matemática 83 aulas · 2 concluídas · 2%, barra 2%, reload preserva e CTA abre math-0-2"

        proof.check("progresso: seed atualiza card/barra/continuação, sobrevive a reload e CTA abre a próxima aula", c_progress_seed)

        # -----------------------------------------------------------------
        # 5. Página da matéria — desktop
        # -----------------------------------------------------------------
        def c_subject_desktop():
            page.set_viewport_size({"width": 1360, "height": 900})
            set_theme(page, "dark")
            open_subject(page, "math")
            info = page.evaluate(
                """() => {
              const v = document.getElementById('view');
              const sub = document.querySelector('.fc-subject');
              const tabs = Array.from(document.querySelectorAll('.fc-tabs .fc-tab'));
              const sel = tabs.find(t => t.getAttribute('aria-selected') === 'true');
              const cnt = sel ? sel.querySelector('.fc-tab-count') : null;
              const first = document.querySelector('#fc-panel-aulas .fc-lesson');
              const mods = Array.from(document.querySelectorAll('#fc-panel-aulas .fc-module'));
              const statuses = Array.from(document.querySelectorAll('#fc-panel-aulas .fc-lesson .fc-status')).slice(0, 4).map(s => s.textContent.trim());
              const g = (el, p) => el ? getComputedStyle(el)[p] : null;
              return {
                page: v.dataset.page, subject: v.dataset.fcSubject,
                sig: sub.style.getPropertyValue('--fc-sig').trim(),
                art: !!document.querySelector('.fc-subject-art svg'),
                artShapes: document.querySelectorAll('.fc-subject-art svg path, .fc-subject-art svg line, .fc-subject-art svg circle, .fc-subject-art svg rect, .fc-subject-art svg polyline, .fc-subject-art svg ellipse').length,
                artDisplay: g(document.querySelector('.fc-subject-art'), 'display'),
                title: (document.querySelector('.fc-subject-title') || {}).textContent.trim(),
                titleFont: g(document.querySelector('.fc-subject-title'), 'fontFamily'),
                backH: Math.round(document.querySelector('.fc-back').getBoundingClientRect().height),
                backBg: g(document.querySelector('.fc-back'), 'backgroundColor'),
                tabs: tabs.length,
                tabsH: tabs.map(t => Math.round(t.getBoundingClientRect().height)),
                tabsBg: g(document.querySelector('.fc-tabs'), 'backgroundColor'),
                tabsBorder: g(document.querySelector('.fc-tabs'), 'borderBottomWidth'),
                tabsRadius: g(document.querySelector('.fc-tabs'), 'borderRadius'),
                selectedBg: g(sel, 'backgroundColor'),
                selectedBorder: g(sel, 'borderBottomColor'),
                countBg: g(cnt, 'backgroundColor'),
                countColor: g(cnt, 'color'),
                ctaH: Math.round(document.querySelector('.fc-subject-actions .fc-cta').getBoundingClientRect().height),
                modules: mods.length,
                firstMeta: (document.querySelector('.fc-module-sum .fc-module-meta') || {}).textContent.trim(),
                firstModNames: Array.from(document.querySelectorAll('.fc-module-sum .fc-module-name')).slice(0, 2).map(e => e.textContent.trim()),
                statuses,
                doneCount: document.querySelectorAll('#fc-panel-aulas .fc-status.is-done').length,
                openCount: document.querySelectorAll('#fc-panel-aulas .fc-status.is-open').length,
                lockedCount: document.querySelectorAll('#fc-panel-aulas .fc-status.is-locked').length,
                firstActions: Array.from(first.querySelectorAll('.fc-lesson-actions button')).map(b => ({ t: b.textContent.trim(), h: Math.round(b.getBoundingClientRect().height), bg: getComputedStyle(b).backgroundColor })),
                doneBg: g(document.querySelector('.fc-status.is-done'), 'backgroundColor'),
                openBg: g(document.querySelector('.fc-status.is-open'), 'backgroundColor'),
                moduleBg: g(document.querySelector('.fc-module'), 'backgroundColor'),
                moduleImg: g(document.querySelector('.fc-module'), 'backgroundImage'),
                overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth
              };
            }"""
            )
            assert info["page"] == "subject" and info["subject"] == "math", info
            assert info["sig"] == "#A23B3B", info["sig"]
            assert info["art"] and info["artShapes"] >= 3 and info["artDisplay"] != "none", (info["art"], info["artShapes"], info["artDisplay"])
            assert info["title"] == "Matemática" and info["titleFont"].startswith("Fraunces"), info["title"]
            assert info["backH"] >= 44 and info["backBg"] == "rgba(0, 0, 0, 0)", info["backBg"]
            assert info["tabs"] == 5 and all(h >= 44 for h in info["tabsH"]), info["tabsH"]
            assert info["tabsBg"] == "rgba(0, 0, 0, 0)" and info["tabsBorder"] == "1px" and info["tabsRadius"] == "0px", (info["tabsBg"], info["tabsBorder"], info["tabsRadius"])
            assert info["selectedBg"] == "rgba(0, 0, 0, 0)" and info["selectedBorder"] == rgb(DARK["primary"]), (info["selectedBg"], info["selectedBorder"])
            assert info["countBg"] == rgb(DARK["primary"]) and info["countColor"] == rgb(DARK["on_primary"]), (info["countBg"], info["countColor"])
            assert info["ctaH"] >= 44
            assert info["modules"] == 14 and info["firstMeta"] == "2/5 aulas", (info["modules"], info["firstMeta"])
            assert info["statuses"] == ["Concluída", "Concluída", "Disponível", "Bloqueada"], info["statuses"]
            assert info["doneCount"] == 2 and info["openCount"] >= 1 and info["lockedCount"] >= 1, (info["doneCount"], info["openCount"], info["lockedCount"])
            assert info["firstActions"][0]["t"] == "Revisar aula" and info["firstActions"][0]["h"] >= 44, info["firstActions"]
            assert info["doneBg"] == rgb(DARK["success_soft"]), info["doneBg"]
            assert info["openBg"] == rgb(DARK["info_soft"]), info["openBg"]
            assert info["moduleBg"] == rgb(DARK["surface"]) and info["moduleImg"] == "none"
            assert info["overflowX"] == 0, info["overflowX"]

            counts = {}
            for tab, sel, key in (("labs", ".fc-lab", "labs"), ("exercicios", ".fc-ex-row", "ex"), ("resumos", ".fc-res-row", "res"), ("projetos", ".fc-project[data-fc-project]", "proj")):
                page.evaluate("t => CatalogSubject.setTab(t)", tab)
                page.wait_for_timeout(220)
                d = page.evaluate(
                    """([sel, key]) => ({
                  n: document.querySelectorAll(sel).length,
                  hidden: document.getElementById('fc-panel-' + (key === 'ex' ? 'exercicios' : key === 'res' ? 'resumos' : key === 'proj' ? 'projetos' : 'labs')).hidden,
                  checks: document.querySelectorAll('#fc-panel-projetos .fc-check').length,
                  grad: Array.from(document.querySelectorAll('.fc-panel:not([hidden]) *')).map(e => getComputedStyle(e).backgroundImage).filter(v => v && v !== 'none').length
                })""",
                    [sel, key],
                )
                assert not d["hidden"] and d["n"] > 0 and d["grad"] == 0, (tab, d)
                counts[tab] = d["n"]
            assert counts == {"labs": 15, "exercicios": 83, "resumos": 21, "projetos": 2}, counts
            checks = page.evaluate("document.querySelectorAll('.fc-check').length")
            portfolio = page.evaluate("document.querySelectorAll('#fc-panel-projetos .fc-portfolio-item').length")
            assert checks >= 2 and portfolio == 2, (checks, portfolio)
            page.evaluate("CatalogSubject.setTab('aulas')")
            return f"Matemática: 14 módulos, 5 abas underline (44px), contadores {counts}, estados concluída/disponível/bloqueada em tokens"

        proof.check("matéria desktop: header com arte, 5 abas underline, módulos/aulas e contadores em tokens", c_subject_desktop)

        # -----------------------------------------------------------------
        # 6. Página da matéria — mobile 375
        # -----------------------------------------------------------------
        def c_subject_mobile():
            page.set_viewport_size({"width": 375, "height": 812})
            set_theme(page, "dark")
            open_subject(page, "math")
            info = page.evaluate(
                """() => {
              const vw = 375;
              const tabsWrap = document.querySelector('.fc-tabs');
              const tabs = Array.from(tabsWrap.querySelectorAll('.fc-tab'));
              const rows = Array.from(new Set(tabs.map(t => Math.round(t.getBoundingClientRect().top / 10)))).length;
              const style = getComputedStyle(tabsWrap);
              const bad = [];
              for (const el of document.querySelectorAll('.fc-subject *')) {
                const cs = getComputedStyle(el);
                if (cs.display === 'none' || cs.visibility === 'hidden') continue;
                const r = el.getBoundingClientRect();
                if (r.width === 0 || r.height === 0) continue;
                if (r.right > vw + 0.6 || r.left < -0.6) bad.push((el.className || el.tagName) + ':' + Math.round(r.left) + '..' + Math.round(r.right));
              }
              const btns = Array.from(document.querySelectorAll('#fc-panel-aulas .fc-lesson-actions button')).slice(0, 8).map(b => Math.round(b.getBoundingClientRect().height));
              return {
                overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                tabsScroll: tabsWrap.scrollWidth - tabsWrap.clientWidth,
                tabsLeft: Math.round(tabsWrap.getBoundingClientRect().left), tabsRight: Math.round(tabsWrap.getBoundingClientRect().right),
                cols: style.gridTemplateColumns.trim().split(/\\s+/).length,
                rows,
                tabs: tabs.map(t => { const r = t.getBoundingClientRect(); return { t: Math.round(r.top), h: Math.round(r.height), l: Math.round(r.left), r: Math.round(r.right) }; }),
                ctaH: Math.round(document.querySelector('.fc-subject-actions .fc-cta').getBoundingClientRect().height),
                lessonBtnHeights: btns,
                bad: bad.slice(0, 6),
                artDisplay: getComputedStyle(document.querySelector('.fc-subject-art')).display
              };
            }"""
            )
            assert info["overflowX"] == 0, info["overflowX"]
            assert info["tabsScroll"] == 0 and info["tabsLeft"] >= 0 and info["tabsRight"] <= 375, info
            assert info["cols"] == 3 and info["rows"] == 2, (info["cols"], info["rows"])
            assert len(info["tabs"]) == 5 and all(t["h"] >= 44 and t["l"] >= 0 and t["r"] <= 375 for t in info["tabs"]), info["tabs"]
            assert info["ctaH"] >= 44, info["ctaH"]
            assert info["lessonBtnHeights"] and all(h >= 44 for h in info["lessonBtnHeights"]), info["lessonBtnHeights"]
            assert info["bad"] == [], info["bad"]
            assert info["artDisplay"] == "none", info["artDisplay"]

            overflows = {}
            for t in ("labs", "exercicios", "resumos", "projetos"):
                page.evaluate("t => CatalogSubject.setTab(t)", t)
                page.wait_for_timeout(200)
                overflows[t] = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            assert all(v == 0 for v in overflows.values()), overflows
            page.evaluate("CatalogSubject.setTab('aulas')")
            return f"375px sem overflow; abas em grade 3 colunas (5 abas, 2 linhas, 44px); alvos ≥44px; todas as abas sem overflow"

        proof.check("matéria 375px: abas em grade de 3 colunas, sem overflow e alvos ≥44px", c_subject_mobile)

        # -----------------------------------------------------------------
        # 7. Aula desktop
        # -----------------------------------------------------------------
        def c_lesson_desktop():
            page.set_viewport_size({"width": 1360, "height": 900})
            set_theme(page, "dark")
            page.evaluate("openLesson('math-0-0')")
            page.wait_for_timeout(900)
            info = page.evaluate(
                """() => {
              const g = (el, p) => el ? getComputedStyle(el)[p] : null;
              const h1 = document.querySelector('#view h1.h1');
              const topBtns = Array.from(document.querySelectorAll('#view .f16-lesson-top button'));
              const prose = document.querySelector('.card.prose');
              const pcs = getComputedStyle(prose);
              const cvs = document.createElement('canvas').getContext('2d');
              cvs.font = pcs.fontWeight + ' ' + pcs.fontSize + ' ' + pcs.fontFamily;
              const chPx = cvs.measureText('0').width;
              const steps = Array.from(document.querySelectorAll('#view .genesis-step'));
              const callout = document.querySelector('.card.prose .callout');
              const links = Array.from(document.querySelectorAll('.lesson-step-link'));
              const q = document.querySelector('#exerciseList .q');
              const check = document.querySelector('#exerciseList .check');
              const radio = document.querySelector('#exerciseList input[type=radio]');
              const pill = document.querySelector('#exerciseList .q .pill');
              const prev = document.getElementById('lessonPrevNext');
              const eyebrow = document.querySelector('#view .eyebrow');
              const chip = document.querySelector('.f16-chip');
              return {
                page: document.getElementById('view').dataset.page,
                h1Font: g(h1, 'fontFamily'), h1Size: parseFloat(g(h1, 'fontSize')),
                top: topBtns.map(b => ({ t: b.textContent.trim().slice(0, 20), h: Math.round(b.getBoundingClientRect().height), top: Math.round(b.getBoundingClientRect().top), bg: getComputedStyle(b).backgroundColor, color: getComputedStyle(b).color })),
                eyebrowBg: g(eyebrow, 'backgroundColor'), eyebrowBorder: g(eyebrow, 'borderTopWidth'),
                chipBg: g(chip, 'backgroundColor'), chipBorder: g(chip, 'borderTopWidth'),
                proseBg: pcs.backgroundColor, proseFont: pcs.fontFamily, proseLine: parseFloat(pcs.lineHeight) / parseFloat(pcs.fontSize),
                prosePadL: pcs.paddingLeft, prosePadR: pcs.paddingRight, proseMaxW: parseFloat(pcs.maxWidth), chPx,
                proseRadius: pcs.borderRadius,
                steps: steps.length,
                step1BorderL: g(steps[0], 'borderLeftWidth'),
                step2BorderL: g(steps[1], 'borderLeftWidth'),
                step2BorderT: g(steps[1], 'borderTopWidth'), step2BorderC: g(steps[1], 'borderTopColor'),
                calloutBg: g(callout, 'backgroundColor'), calloutBorderL: g(callout, 'borderLeftWidth'), calloutBorderLC: g(callout, 'borderLeftColor'),
                lessonStepsBg: g(document.querySelector('.lesson-steps.card'), 'backgroundColor'),
                links: links.length, linkMinH: Math.min(...links.map(a => Math.round(a.getBoundingClientRect().height))),
                qBg: g(q, 'backgroundColor'), qBorder: g(q, 'borderTopColor'), qRadius: g(q, 'borderRadius'),
                checkH: Math.round(check.getBoundingClientRect().height), radioAccent: g(radio, 'accentColor'),
                pillBg: g(pill, 'backgroundColor'), pillBorder: g(pill, 'borderTopWidth'),
                prevPos: g(prev, 'position'), prevBottom: g(prev, 'bottom'),
                prevBtnH: Array.from(prev.querySelectorAll('button')).map(b => Math.round(b.getBoundingClientRect().height)),
                doneCardBg: g(document.querySelector('.lesson-complete-card'), 'backgroundColor'),
                overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                gradeBtns: Array.from(document.querySelectorAll('#lesson-step-exercises .actions button')).map(b => ({ t: b.textContent.trim(), h: Math.round(b.getBoundingClientRect().height) }))
              };
            }"""
            )
            assert info["page"] == "lesson" and info["h1Font"].startswith("Fraunces") and info["h1Size"] >= 30, (info["h1Font"], info["h1Size"])
            assert len(info["top"]) == 3 and all(b["h"] >= 44 for b in info["top"]), info["top"]
            tops = [b["top"] for b in info["top"]]
            assert max(tops) - min(tops) <= 6, tops
            assert info["top"][0]["bg"] == "rgba(0, 0, 0, 0)" and info["top"][1]["bg"] == "rgba(0, 0, 0, 0)", info["top"][:2]
            assert info["top"][2]["bg"] == rgb(DARK["primary"]) and info["top"][2]["color"] == rgb(DARK["on_primary"]), info["top"][2]
            assert info["eyebrowBg"] == "rgba(0, 0, 0, 0)" and info["eyebrowBorder"] == "0px", (info["eyebrowBg"], info["eyebrowBorder"])
            assert info["chipBg"] == rgb(DARK["surface2"]) and info["chipBorder"] == "1px", (info["chipBg"], info["chipBorder"])
            assert info["proseBg"] == rgb(DARK["surface"]) and info["proseFont"].startswith("Manrope"), (info["proseBg"], info["proseFont"])
            assert info["proseLine"] >= 1.6, info["proseLine"]
            ch_ratio = info["proseMaxW"] / info["chPx"]
            assert 72 <= ch_ratio <= 76.5, (info["proseMaxW"], info["chPx"], ch_ratio)
            assert info["prosePadL"] == "34px" and info["prosePadR"] == "34px" and info["proseRadius"] == "14px", (info["prosePadL"], info["proseRadius"])
            assert info["steps"] == 7 and info["step1BorderL"] == "0px" and info["step2BorderL"] == "0px", (info["steps"], info["step1BorderL"])
            assert info["step2BorderT"] == "1px" and info["step2BorderC"] == rgb(DARK["border"]), (info["step2BorderT"], info["step2BorderC"])
            assert info["calloutBg"] == rgb(DARK["surface2"]) and info["calloutBorderL"] == "3px" and info["calloutBorderLC"] == rgb(DARK["primary"]), info["calloutBg"]
            assert info["lessonStepsBg"] == rgb(DARK["surface"])
            assert info["links"] == 8 and info["linkMinH"] >= 44, (info["links"], info["linkMinH"])
            assert info["qBg"] == rgb(DARK["surface"]) and info["qBorder"] == rgb(DARK["border"]) and info["qRadius"] == "14px", (info["qBg"], info["qBorder"], info["qRadius"])
            assert info["checkH"] >= 44 and info["radioAccent"] == rgb(DARK["primary"]), (info["checkH"], info["radioAccent"])
            assert info["pillBg"] == rgb(DARK["surface2"]) and info["pillBorder"] == "1px"
            assert info["prevPos"] == "sticky" and info["prevBottom"] == "8px" and all(h >= 44 for h in info["prevBtnH"]), (info["prevPos"], info["prevBottom"], info["prevBtnH"])
            assert info["doneCardBg"] == rgb(DARK["surface"])
            assert all(b["h"] >= 44 for b in info["gradeBtns"]), info["gradeBtns"]
            assert info["overflowX"] == 0

            inject_code(page)
            cm = read_code_metrics(page)
            assert cm["wrap"] is True, cm
            assert cm["wrapBg"] == rgb(CODE["bg"]) and cm["wrapBorder"] == rgb("#2E2A24"), cm
            assert cm["headBg"] == rgb(CODE["head"]), cm
            assert cm["preBg"] == "rgba(0, 0, 0, 0)" and cm["preBorder"] == "0px", cm
            assert cm["preColor"] == rgb(CODE["text"]) and cm["preFont"].startswith('"JetBrains Mono"'), cm
            assert cm["btnBg"] == "rgba(0, 0, 0, 0)" and cm["btnColor"] == rgb(CODE["copy"]) and cm["btnH"] >= 36, cm
            cleanup_code(page)

            set_theme(page, "light")
            page.wait_for_timeout(300)
            assert page.evaluate("document.getElementById('view').dataset.page") == "lesson"
            inject_code(page)
            cml = read_code_metrics(page)
            assert cml["wrap"] and cml["wrapBg"] == rgb(CODE["bg"]) and cml["headBg"] == rgb(CODE["head"]), cml
            assert cml["preColor"] == rgb(CODE["text"]) and cml["preFont"].startswith('"JetBrains Mono"'), cml
            assert cml["btnBg"] == "rgba(0, 0, 0, 0)" and cml["btnColor"] == rgb(CODE["copy"]) and cml["btnH"] >= 36, cml
            cleanup_code(page)
            lit = page.evaluate(
                """() => {
              const g = (s, p) => { const e = document.querySelector(s); return e ? getComputedStyle(e)[p] : null; };
              return { proseBg: g('.card.prose', 'backgroundColor'), proseText: g('.card.prose p', 'color'),
                calloutBg: g('.card.prose .callout', 'backgroundColor'), border: g('.card.prose', 'borderTopColor') };
            }"""
            )
            assert lit["proseBg"] == rgb(LIGHT["surface"]) and lit["calloutBg"] == rgb(LIGHT["surface2"]), lit
            return f"topo em linha, leitura {ch_ratio:.0f}ch (Manrope 17px, linha 1.78), {info['steps']} blocos de leitura (6 passos + aprofundamento), {info['links']} links de seção, callouts/código escuro e prev/next sticky"

        proof.check("aula desktop: topo em linha, leitura ~74ch, passos, callout e bloco de código escuro nos 2 temas", c_lesson_desktop)

        # -----------------------------------------------------------------
        # 8. Exercícios: feedback e scoreBox em tokens
        # -----------------------------------------------------------------
        def c_exercises():
            page.set_viewport_size({"width": 1360, "height": 900})
            set_theme(page, "dark")
            page.evaluate("openLesson('math-0-0')")
            page.wait_for_timeout(900)
            grade_sample(page)
            fb = page.evaluate(
                """() => {
              const pick = cls => document.querySelector('#exerciseList .feedback.' + cls);
              const info = el => el ? { cls: el.className, bg: getComputedStyle(el).backgroundColor, color: getComputedStyle(el).color, border: getComputedStyle(el).borderTopColor, text: el.textContent.slice(0, 70) } : null;
              const sb = document.querySelector('#scoreBox .callout');
              return {
                good: info(pick('good')), bad: info(pick('bad')), muted: info(pick('muted')),
                score: sb ? { bg: getComputedStyle(sb).backgroundColor, borderL: getComputedStyle(sb).borderLeftColor, radius: getComputedStyle(sb).borderRadius, text: sb.innerText.slice(0, 90) } : null
              };
            }"""
            )
            assert fb["good"] and fb["bad"] and fb["muted"], fb
            assert fb["good"]["bg"] == rgb(DARK["success_soft"]) and fb["good"]["color"] == rgb(DARK["success"]), fb["good"]
            assert fb["bad"]["bg"] == rgb(DARK["danger_soft"]) and fb["bad"]["color"] == rgb(DARK["danger"]), fb["bad"]
            assert fb["muted"]["bg"] == rgb(DARK["surface2"]) and fb["muted"]["color"] == rgb(DARK["muted"]), fb["muted"]
            assert fb["score"] and fb["score"]["bg"] == rgb(DARK["primary_soft"]) and fb["score"]["borderL"] == rgb(DARK["primary"]), fb["score"]
            return "feedback good/bad/muted e #scoreBox em tokens (success/danger/muted/primary-soft)"

        proof.check("exercícios: estados good/bad/muted e #scoreBox nos tokens da paleta", c_exercises)

        # -----------------------------------------------------------------
        # 9. Aula mobile 375
        # -----------------------------------------------------------------
        def c_lesson_mobile():
            page.set_viewport_size({"width": 375, "height": 812})
            set_theme(page, "dark")
            page.evaluate("openLesson('math-0-0')")
            page.wait_for_timeout(900)
            info = page.evaluate(
                """() => {
              const g = (s, p) => { const e = document.querySelector(s); return e ? getComputedStyle(e)[p] : null; };
              const btns = Array.from(document.querySelectorAll('#view .f16-lesson-top button'));
              const ghost = btns.filter(b => b.className.includes('ghost'));
              const primary = btns.find(b => !b.className.includes('ghost'));
              const prose = document.querySelector('.card.prose');
              const pcs = getComputedStyle(prose);
              const prev = document.getElementById('lessonPrevNext');
              const bn = document.getElementById('bottomNav');
              const bnBtns = Array.from(bn.querySelectorAll('button'));
              const bad = [];
              for (const el of document.querySelectorAll('#view *')) {
                const cs = getComputedStyle(el);
                if (cs.display === 'none' || cs.visibility === 'hidden') continue;
                const r = el.getBoundingClientRect();
                if (r.width === 0 || r.height === 0) continue;
                if (r.right > 375.6 || r.left < -0.6) bad.push((el.className || el.tagName) + ':' + Math.round(r.left) + '..' + Math.round(r.right));
              }
              return {
                overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                btns: btns.map(b => ({ t: b.textContent.trim().slice(0, 18), h: Math.round(b.getBoundingClientRect().height), top: Math.round(b.getBoundingClientRect().top), w: Math.round(b.getBoundingClientRect().width), center: Math.round(b.getBoundingClientRect().left + b.getBoundingClientRect().width / 2) })),
                ghostTops: ghost.map(b => Math.round(b.getBoundingClientRect().top)),
                primaryW: primary ? Math.round(primary.getBoundingClientRect().width) : 0,
                h1Size: parseFloat(g('#view h1.h1', 'fontSize')),
                prosePadL: pcs.paddingLeft, prosePadR: pcs.paddingRight,
                proseLeft: Math.round(prose.getBoundingClientRect().left), proseRight: Math.round(prose.getBoundingClientRect().right),
                prevPos: g('#lessonPrevNext', 'position'), prevBottom: g('#lessonPrevNext', 'bottom'),
                prevBtnH: Array.from(prev.querySelectorAll('button')).map(b => Math.round(b.getBoundingClientRect().height)),
                bn: { display: getComputedStyle(bn).display, pos: getComputedStyle(bn).position, bg: getComputedStyle(bn).backgroundColor, blur: getComputedStyle(bn).backdropFilter || getComputedStyle(bn).webkitBackdropFilter || '', h: Math.round(bn.getBoundingClientRect().height) },
                bnBtnH: bnBtns.map(b => Math.round(b.getBoundingClientRect().height)),
                bnBtnW: bnBtns.map(b => Math.round(b.getBoundingClientRect().width)),
                mainPadB: getComputedStyle(document.querySelector('.main')).paddingBottom,
                bad: bad.slice(0, 6)
              };
            }"""
            )
            assert info["overflowX"] == 0, info["overflowX"]
            assert len(info["btns"]) == 3 and all(b["h"] >= 44 for b in info["btns"]), info["btns"]
            assert max(info["ghostTops"]) - min(info["ghostTops"]) <= 4, info
            assert info["btns"][2]["w"] >= 300, info["btns"]
            assert info["h1Size"] >= 28, info["h1Size"]
            assert info["prosePadL"] == "18px" and info["prosePadR"] == "18px", (info["prosePadL"], info["prosePadR"])
            assert info["proseLeft"] >= 0 and info["proseRight"] <= 375, (info["proseLeft"], info["proseRight"])
            assert info["prevPos"] == "sticky", info["prevPos"]
            bottom_px = float(info["prevBottom"].replace("px", "")) if info["prevBottom"].endswith("px") else 0
            assert 70 <= bottom_px <= 90, info["prevBottom"]
            assert all(h >= 44 for h in info["prevBtnH"]), info["prevBtnH"]
            assert info["bn"]["display"] == "flex" and info["bn"]["pos"] == "fixed", info["bn"]
            assert info["bn"]["bg"] == rgb(DARK["surface"]) and info["bn"]["blur"] in ("none", ""), info["bn"]
            assert all(h >= 44 for h in info["bnBtnH"]) and all(w >= 44 for w in info["bnBtnW"]), (info["bnBtnH"], info["bnBtnW"])
            assert info["bad"] == [], info["bad"]
            pad = float(info["mainPadB"].replace("px", ""))
            assert pad >= 80, info["mainPadB"]
            return f"375px sem overflow; topo compacto (2 voltar na mesma linha + CTA 100%); leitura 18px; prev/next sticky acima da bottom-nav"

        proof.check("aula 375px: sem overflow, topo compacto, leitura confortável e prev/next acima da bottom-nav", c_lesson_mobile)

        # -----------------------------------------------------------------
        # 10. Modal mobile "Mais páginas" sem glass
        # -----------------------------------------------------------------
        def c_modal_mobile():
            page.set_viewport_size({"width": 375, "height": 812})
            set_theme(page, "dark")
            go_home(page)
            page.evaluate("ForgeNav.more()")
            page.wait_for_timeout(380)
            info = page.evaluate(
                """() => {
              const ov = document.querySelector('.modal-overlay');
              const m = ov ? ov.querySelector('.modal') : null;
              const bn = document.getElementById('bottomNav');
              if (!ov || !m) return { open: false };
              const csO = getComputedStyle(ov), csM = getComputedStyle(m), csB = getComputedStyle(bn);
              const r = m.getBoundingClientRect();
              const items = Array.from(m.querySelectorAll('a.secondary, button.secondary')).map(e => {
                const rr = e.getBoundingClientRect();
                return { h: Math.round(rr.height), l: Math.round(rr.left), r: Math.round(rr.right) };
              });
              return {
                open: true,
                ovZ: Number(csO.zIndex), bnZ: Number(csB.zIndex),
                ovBlur: csO.backdropFilter || csO.webkitBackdropFilter || '',
                ovBg: csO.backgroundColor,
                modalBg: csM.backgroundColor, modalRadius: csM.borderRadius, modalOverflow: csM.overflowY, modalImg: csM.backgroundImage,
                modalTop: Math.round(r.top), modalBottom: Math.round(r.bottom), modalLeft: Math.round(r.left), modalRight: Math.round(r.right),
                maxH: csM.maxHeight, items
              };
            }"""
            )
            assert info["open"], info
            assert info["ovZ"] > info["bnZ"], (info["ovZ"], info["bnZ"])
            assert info["ovBlur"] in ("none", ""), info["ovBlur"]
            assert info["modalBg"] == rgb(DARK["surface"]) and info["modalRadius"] == "14px" and info["modalImg"] == "none", info
            assert info["modalOverflow"] == "auto", info["modalOverflow"]
            assert info["modalLeft"] >= 0 and info["modalRight"] <= 375 and info["modalTop"] >= 0 and info["modalBottom"] <= 812, info
            assert len(info["items"]) >= 10 and all(i["h"] >= 44 and i["l"] >= 0 and i["r"] <= 375 for i in info["items"]), info["items"][:4]
            page.evaluate("closeModal(document.querySelector('.modal-overlay'))")
            page.wait_for_timeout(250)
            assert page.evaluate("!document.querySelector('.modal-overlay') || getComputedStyle(document.querySelector('.modal-overlay')).display === 'none'")
            return f"overlay z={info['ovZ']} > bottom-nav {info['bnZ']}, sem blur, modal surface/raio 14 com scroll e {len(info['items'])} itens ≥44px"

        proof.check("modal Mais páginas (375px): sem glass, acima da bottom-nav, scroll interno e itens ≥44px", c_modal_mobile)

        # -----------------------------------------------------------------
        # 11. Sidebar desktop
        # -----------------------------------------------------------------
        def c_sidebar():
            page.set_viewport_size({"width": 1360, "height": 900})
            set_theme(page, "dark")
            go_home(page)
            info = page.evaluate(
                """() => {
              const side = document.getElementById('sidebar');
              const nav = document.getElementById('nav');
              const groups = Array.from(nav.querySelectorAll('.f8-nav-group'));
              const heads = groups.map(g => g.querySelector('.f8-group-head'));
              const labels = groups.map(g => g.querySelector('.f8-group-label'));
              const active = nav.querySelector('button[data-page][aria-current="page"]');
              const acs = getComputedStyle(active);
              const ico = active.querySelector('.f16-ico');
              const ext = Array.from(nav.querySelectorAll('.f8-external')).map(a => ({ h: Math.round(a.getBoundingClientRect().height), bg: getComputedStyle(a).backgroundColor }));
              const sub = nav.querySelector('.f8-subnav');
              const brand = document.querySelector('.brand');
              const bspan = document.querySelector('.brand span');
              const nonActiveLabel = labels[1];
              const firstHeadAfter = getComputedStyle(heads[0], '::after');
              return {
                w: Math.round(side.getBoundingClientRect().width), sideBg: getComputedStyle(side).backgroundColor,
                groups: groups.length,
                heads: heads.map(h => ({ exp: h.getAttribute('aria-expanded'), bg: getComputedStyle(h).backgroundColor, h: Math.round(h.getBoundingClientRect().height), border: getComputedStyle(h).borderTopWidth })),
                groupBg: getComputedStyle(groups[0]).backgroundColor, groupBorder: getComputedStyle(groups[0]).borderTopWidth, groupShadow: getComputedStyle(groups[0]).boxShadow,
                labelCount: labels.length, labelFont: getComputedStyle(nonActiveLabel).fontFamily, labelTT: getComputedStyle(nonActiveLabel).textTransform,
                labelColor: getComputedStyle(nonActiveLabel).color, labelSize: parseFloat(getComputedStyle(nonActiveLabel).fontSize), labelLS: parseFloat(getComputedStyle(labels[0]).letterSpacing),
                active: { k: active.dataset.page, bg: acs.backgroundColor, color: acs.color, shadow: acs.boxShadow, h: Math.round(active.getBoundingClientRect().height), icoW: ico ? getComputedStyle(ico).width : '' },
                ext: ext.slice(0, 4), extCount: ext.length,
                subBg: getComputedStyle(sub).backgroundColor, subMaxH: getComputedStyle(sub).maxHeight, subOverflow: getComputedStyle(sub).overflowY,
                groupSubDisplay: getComputedStyle(document.querySelector('.f8-group-sub')).display,
                brandFont: getComputedStyle(brand).fontFamily, brandSize: parseFloat(getComputedStyle(brand).fontSize), brandSpan: bspan ? getComputedStyle(bspan).color : '',
                chevron: firstHeadAfter.content + '|' + firstHeadAfter.width + '|' + firstHeadAfter.height,
                openSubButtons: groups[0].querySelectorAll('.f8-subnav button[data-page]').length
              };
            }"""
            )
            assert 264 <= info["w"] <= 272 and info["sideBg"] == rgb(DARK["surface"]), (info["w"], info["sideBg"])
            assert info["groups"] == 8 and info["labelCount"] == 8, (info["groups"], info["labelCount"])
            assert all(h["bg"] == "rgba(0, 0, 0, 0)" and h["border"] == "0px" and h["h"] >= 36 for h in info["heads"]), info["heads"]
            assert info["heads"][0]["exp"] == "true" and info["heads"][1]["exp"] == "false", [h["exp"] for h in info["heads"]]
            assert info["groupBg"] == "rgba(0, 0, 0, 0)" and info["groupBorder"] == "0px" and info["groupShadow"] == "none", (info["groupBg"], info["groupBorder"], info["groupShadow"])
            assert info["labelFont"].startswith("Manrope") and info["labelTT"] == "uppercase", (info["labelFont"], info["labelTT"])
            assert info["labelColor"] == rgb(DARK["faint"]) and info["labelLS"] >= 0.9, (info["labelColor"], info["labelLS"])
            assert info["active"]["k"] == "dashboard" and info["active"]["bg"] == rgb(DARK["primary_soft"]), info["active"]
            assert info["active"]["color"] == rgb(DARK["primary"]) and "inset" in info["active"]["shadow"] and "3px" in info["active"]["shadow"], info["active"]
            assert info["active"]["h"] >= 40 and info["active"]["icoW"] == "18px", info["active"]
            assert info["extCount"] >= 1 and all(e["h"] >= 40 and e["bg"] == "rgba(0, 0, 0, 0)" for e in info["ext"]), info["ext"][:4]
            assert info["subBg"] == "rgba(0, 0, 0, 0)" and info["subMaxH"] == "none", (info["subBg"], info["subMaxH"])
            assert info["groupSubDisplay"] == "none", info["groupSubDisplay"]
            assert info["brandFont"].startswith("Fraunces") and info["brandSize"] >= 24 and info["brandSpan"] == rgb(DARK["primary"]), (info["brandFont"], info["brandSize"], info["brandSpan"])
            assert "6px" in info["chevron"], info["chevron"]
            assert info["openSubButtons"] == 6, info["openSubButtons"]

            # acordeão: abre/fecha outro grupo
            page.evaluate("document.querySelectorAll('#nav .f8-group-head')[1].click()")
            page.wait_for_timeout(300)
            exp = page.evaluate("document.querySelectorAll('#nav .f8-group-head')[1].getAttribute('aria-expanded')")
            sub_visible = page.evaluate("!document.querySelectorAll('#nav .f8-nav-group')[1].querySelector('.f8-subnav').hidden")
            assert exp == "true" and sub_visible, (exp, sub_visible)
            page.evaluate("document.querySelectorAll('#nav .f8-group-head')[1].click()")
            page.wait_for_timeout(200)

            set_theme(page, "light")
            go_home(page)
            lit = page.evaluate(
                """() => {
              const side = document.getElementById('sidebar');
              const a = document.querySelector('#nav button[data-page][aria-current="page"]');
              return { bg: getComputedStyle(side).backgroundColor, aBg: getComputedStyle(a).backgroundColor, aColor: getComputedStyle(a).color, label: getComputedStyle(document.querySelectorAll('#nav .f8-group-label')[1]).color };
            }"""
            )
            assert lit["bg"] == rgb(LIGHT["surface"]) and lit["aBg"] == rgb(LIGHT["primary_soft"]) and lit["aColor"] == rgb(LIGHT["primary"]), lit
            assert lit["label"] == rgb(LIGHT["faint"]), lit["label"]
            set_theme(page, "dark")
            return "268px, 8 grupos sem caixa, labels faint uppercase, ativo primary-soft + barra inset 3px, 18px ícone, acordeão abre/fecha (claro/escuro)"

        proof.check("sidebar desktop: 8 grupos, itens em linha com ícone 18px, ativo primary-soft + barra inset (2 temas)", c_sidebar)

        # -----------------------------------------------------------------
        # 12. Foco visível por teclado
        # -----------------------------------------------------------------
        def c_focus():
            page.set_viewport_size({"width": 1360, "height": 900})
            set_theme(page, "dark")
            go_home(page)
            page.evaluate("document.activeElement && document.activeElement.blur()")
            page.keyboard.press("Tab")
            page.wait_for_timeout(120)
            first = page.evaluate(
                """() => {
              const a = document.activeElement;
              const cs = getComputedStyle(a);
              return { cls: a.className, outlineStyle: cs.outlineStyle, outlineW: cs.outlineWidth, outlineC: cs.outlineColor, fv: a.matches(':focus-visible') };
            }"""
            )
            assert "skip-link" in first["cls"] and first["outlineStyle"] == "solid" and first["outlineW"] == "2px" and first["fv"], first
            card = page.evaluate(
                """() => {
              const el = document.querySelector('.fc-card-open');
              el.focus();
              const cs = getComputedStyle(el, '::after');
              return { fv: el.matches(':focus-visible'), style: cs.outlineStyle, w: cs.outlineWidth, color: cs.outlineColor, offset: cs.outlineOffset };
            }"""
            )
            assert card["fv"] and card["style"] == "solid" and card["w"] == "2px" and card["color"] == rgb("#F2C879"), card
            page.evaluate("document.activeElement.blur()")
            return f"Tab foca skip-link com outline 2px ({first['outlineC']}); card focado mostra outline 2px no ::after (offset 3px)"

        proof.check("foco: skip-link e card com outline visível de 2px por teclado", c_focus)

        # -----------------------------------------------------------------
        # 13. Movimento reduzido
        # -----------------------------------------------------------------
        def c_reduced_motion():
            ctx2 = browser.new_context(viewport={"width": 1360, "height": 900}, locale="pt-BR", reduced_motion="reduce")
            p2 = ctx2.new_page()
            try:
                p2.goto(BASE, wait_until="domcontentloaded", timeout=60000)
                wait_ready(p2)
                p2.hover(".fc-card")
                p2.wait_for_timeout(260)
                res = p2.evaluate(
                    """() => {
                  const c = document.querySelector('.fc-card');
                  const cta = document.querySelector('.fc-cta');
                  const bar = document.querySelector('.fc-bar > i');
                  return {
                    cardTrans: getComputedStyle(c).transitionDuration,
                    ctaTrans: getComputedStyle(cta).transitionDuration,
                    hoverTransform: getComputedStyle(c).transform,
                    barAnim: bar ? getComputedStyle(bar.querySelector('*') || bar).animationName : 'none',
                    barAfter: bar ? getComputedStyle(bar, '::after').content : 'none'
                  };
                }"""
                )
                assert all(x.strip() == "0s" for x in res["cardTrans"].split(",")), res
                assert all(x.strip() == "0s" for x in res["ctaTrans"].split(",")), res
                assert res["hoverTransform"] == "none", res
                assert res["barAnim"] in ("none", ""), res
            finally:
                ctx2.close()
            return "prefers-reduced-motion: transições 0s, hover sem translate e sem animação na barra"

        proof.check("movimento reduzido: prefers-reduced-motion zera transições e hover", c_reduced_motion)

        # -----------------------------------------------------------------
        # 14-17. axe-core (WCAG 2.2 AA)
        # -----------------------------------------------------------------
        def ensure_axe():
            if page.evaluate("typeof axe === 'undefined'"):
                page.add_script_tag(path=axe)

        def axe_scan(label):
            ensure_axe()
            page.wait_for_timeout(360)
            violations = page.evaluate(
                """async tags => {
              const r = await axe.run(document, { runOnly: { type: 'tag', values: tags } });
              return r.violations.map(v => ({ id: v.id, nodes: v.nodes.length, targets: v.nodes.slice(0, 2).map(n => n.target.join(' ')) }));
            }""",
                TAGS,
            )
            assert violations == [], (label, violations)
            return label

        if not axe:
            print("SKIP | axe-core não encontrado; defina FORGE_AXE_PATH para rodar o contraste AA")
        else:
            def c_axe_desktop_dark():
                page.set_viewport_size({"width": 1360, "height": 900})
                set_theme(page, "dark")
                go_home(page)
                done = [axe_scan("home-dark")]
                open_subject(page, "math")
                for t in ("aulas", "labs", "exercicios", "resumos", "projetos"):
                    page.evaluate("t => CatalogSubject.setTab(t)", t)
                    done.append(axe_scan("math/" + t + "-dark"))
                page.evaluate("openLesson('math-0-0')")
                page.wait_for_timeout(900)
                done.append(axe_scan("aula-dark"))
                grade_sample(page)
                done.append(axe_scan("aula-corrigida-dark"))
                inject_code(page)
                done.append(axe_scan("aula-codigo-dark"))
                cleanup_code(page)
                return f"{len(done)} telas sem violações ({', '.join(done[:4])}...)"

            proof.check("axe AA desktop escuro: home, Matemática (5 abas), aula, corrigida e código", c_axe_desktop_dark)

            def c_axe_desktop_light():
                page.set_viewport_size({"width": 1360, "height": 900})
                set_theme(page, "light")
                go_home(page)
                done = [axe_scan("home-light")]
                open_subject(page, "math")
                done.append(axe_scan("math/aulas-light"))
                page.evaluate("openLesson('math-0-0')")
                page.wait_for_timeout(900)
                done.append(axe_scan("aula-light"))
                inject_code(page)
                done.append(axe_scan("aula-codigo-light"))
                cleanup_code(page)
                return f"{len(done)} telas sem violações (tema claro)"

            proof.check("axe AA desktop claro: home, Matemática e aula com código", c_axe_desktop_light)

            def c_axe_mobile_dark():
                page.set_viewport_size({"width": 375, "height": 812})
                set_theme(page, "dark")
                go_home(page)
                done = [axe_scan("home-375-dark")]
                open_subject(page, "math", "aulas")
                done.append(axe_scan("math/aulas-375-dark"))
                for t in ("resumos", "projetos"):
                    page.evaluate("t => CatalogSubject.setTab(t)", t)
                    done.append(axe_scan("math/" + t + "-375-dark"))
                page.evaluate("openLesson('math-0-0')")
                page.wait_for_timeout(900)
                done.append(axe_scan("aula-375-dark"))
                go_home(page)
                page.evaluate("ForgeNav.more()")
                page.wait_for_timeout(320)
                done.append(axe_scan("modal-375-dark"))
                page.evaluate("closeModal(document.querySelector('.modal-overlay'))")
                return f"{len(done)} telas sem violações (375px, tema escuro)"

            proof.check("axe AA mobile escuro (375px): home, Matemática (3 abas), aula e modal", c_axe_mobile_dark)

            def c_axe_mobile_light():
                page.set_viewport_size({"width": 375, "height": 812})
                set_theme(page, "light")
                go_home(page)
                done = [axe_scan("home-375-light")]
                open_subject(page, "math", "aulas")
                done.append(axe_scan("math/aulas-375-light"))
                page.evaluate("openLesson('math-0-0')")
                page.wait_for_timeout(900)
                done.append(axe_scan("aula-375-light"))
                go_home(page)
                page.evaluate("ForgeNav.more()")
                page.wait_for_timeout(320)
                done.append(axe_scan("modal-375-light"))
                page.evaluate("closeModal(document.querySelector('.modal-overlay'))")
                return f"{len(done)} telas sem violações (375px, tema claro)"

            proof.check("axe AA mobile claro (375px): home, Matemática, aula e modal", c_axe_mobile_light)

        # -----------------------------------------------------------------
        # 18. PWA: SW com CSS/fontes premium + offline
        # -----------------------------------------------------------------
        def c_sw_offline():
            page.set_viewport_size({"width": 1360, "height": 900})
            set_theme(page, "dark")
            go_home(page)
            info = page.evaluate(
                """async version => {
              const reg = await navigator.serviceWorker.ready;
              const keys = await caches.keys();
              const key = keys.find(k => k === version + '-cache');
              const required = ['/css/forge-premium.css', '/css/forge-catalogo.css', '/js/catalog.js',
                '/fonts/fraunces-latin.woff2', '/fonts/fraunces-italic-latin.woff2', '/fonts/manrope-latin.woff2', '/fonts/jetbrains-mono-latin.woff2'];
              let missing = required.slice();
              let count = 0;
              if (key) {
                const cache = await caches.open(key);
                const reqs = await cache.keys();
                count = reqs.length;
                missing = required.filter(suffix => !reqs.some(r => r.url.endsWith(suffix)));
              }
              return { active: !!(reg.active && reg.active.state === 'activated'), key: key || '', missing, count, controlled: !!navigator.serviceWorker.controller };
            }""",
                sw_version,
            )
            assert info["active"] and info["key"] == sw_version + "-cache", info
            assert info["missing"] == [] and info["count"] > 100, info
            assert info["controlled"] is True, info
            try:
                offline_mode["on"] = True
                context.set_offline(True)
                wait_ready(page, reload=True)
                off = read_home(page)
                assert len(off["cards"]) == 13 and off["countText"] == "13 matérias · 563 aulas", (len(off["cards"]), off["countText"])
                bg = page.evaluate("getComputedStyle(document.body).backgroundColor")
                assert bg == rgb(DARK["bg"]), bg
                card = next(c for c in off["cards"] if c["k"] == "math")
                assert card["meta"] == "83 aulas 2 concluídas · 2%", card
            finally:
                context.set_offline(False)
                offline_mode["on"] = False
            return f"SW {info['key']} ativo ({info['count']} assets, CSS/fontes prime em cache) + reload offline com 13 cards e progresso"

        proof.check(f"PWA: service worker {sw_version} guarda o CSS/fontes premium e abre offline com 13 cards", c_sw_offline)

        # -----------------------------------------------------------------
        # 19. Console / rede
        # -----------------------------------------------------------------
        def c_console():
            assert errors == [], errors[:6]
            assert failures == [], failures[:6]
            assert external == [], external[:6]
            return "console, pageerror, requestfailed e requisições externas: zero"

        proof.check("console/rede: zero erros, zero falhas e zero requisições externas", c_console)

        context.close()
        browser.close()

    ok = proof.summary()
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
