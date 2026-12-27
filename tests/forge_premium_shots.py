#!/usr/bin/env python3
"""FORGE Premium — captura de screenshots antes/depois.

Gera as 4 vistas (home, página da matéria, aula, sidebar/navegação mobile)
em desktop 1360x900 e mobile 375x812, nos temas escuro e claro.

Uso (com o servidor local ativo em http://127.0.0.1:8765):
    python -X utf8 tests/forge_premium_shots.py --prefix antes
    python -X utf8 tests/forge_premium_shots.py --prefix depois

No mobile (<=768px) a sidebar é substituída por design pela barra inferior +
painel "Mais páginas"; a captura `sidebar-375` mostra esse painel.
"""
import argparse
import os
import sys

sys.stdout.reconfigure(encoding="utf-8")

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "docs", "premium-proof")
BASE = os.environ.get("FORGE_BASE", "http://127.0.0.1:8765/index.html")
THEMES = ("dark", "light")


def wait_ready(page, reload=False):
    if reload:
        page.reload(wait_until="domcontentloaded")
    page.wait_for_function("window.__forgeReady === true", timeout=60000)
    page.wait_for_timeout(450)
    page.evaluate("() => document.fonts && document.fonts.ready ? document.fonts.ready.then(() => true) : true")
    page.wait_for_timeout(200)


def set_theme(page, theme):
    page.evaluate(
        """t => {
          if (typeof Storage !== 'undefined' && Storage.setTheme) Storage.setTheme(t);
          document.documentElement.dataset.theme = t;
          if (typeof render === 'function') render();
        }""",
        theme,
    )
    page.wait_for_timeout(350)


def shot(page, prefix, view, device, theme):
    path = os.path.join(OUT, f"{prefix}-{view}-{device}-{theme}.png")
    page.screenshot(path=path)
    print("SHOT", os.path.relpath(path, ROOT))


def capture_desktop(browser, prefix, errors):
    ctx = browser.new_context(viewport={"width": 1360, "height": 900}, locale="pt-BR")
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append("PAGEERROR " + str(e)))
    page.goto(BASE, wait_until="domcontentloaded", timeout=60000)
    wait_ready(page)
    for theme in THEMES:
        set_theme(page, theme)
        page.evaluate("() => goToPage('dashboard')")
        page.wait_for_timeout(350)
        shot(page, prefix, "home", "desktop", theme)

        page.evaluate("() => openSubject('math')")
        page.wait_for_timeout(400)
        shot(page, prefix, "materia", "desktop", theme)

        page.evaluate("() => openLesson('math-0-0')")
        page.wait_for_timeout(500)
        shot(page, prefix, "aula", "desktop", theme)
        # Leitura: rola até o primeiro bloco de conteúdo da aula.
        page.evaluate(
            """() => {
              const el = document.getElementById('lesson-step-1');
              if (el) window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 96), behavior: 'instant' });
            }"""
        )
        page.wait_for_timeout(250)
        shot(page, prefix, "aula-leitura", "desktop", theme)

        page.evaluate("() => { window.scrollTo(0, 0); goToPage('dashboard'); }")
        page.wait_for_timeout(300)
        side = page.locator("#sidebar")
        side.screenshot(path=os.path.join(OUT, f"{prefix}-sidebar-desktop-{theme}.png"))
        print("SHOT", os.path.relpath(os.path.join(OUT, f"{prefix}-sidebar-desktop-{theme}.png"), ROOT))
    ctx.close()


def capture_mobile(browser, prefix, errors):
    ctx = browser.new_context(viewport={"width": 375, "height": 812}, locale="pt-BR", has_touch=True, is_mobile=True)
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append("PAGEERROR " + str(e)))
    page.goto(BASE, wait_until="domcontentloaded", timeout=60000)
    wait_ready(page)
    for theme in THEMES:
        set_theme(page, theme)
        page.evaluate("() => goToPage('dashboard')")
        page.wait_for_timeout(350)
        shot(page, prefix, "home", "375", theme)

        page.evaluate("() => openSubject('math')")
        page.wait_for_timeout(400)
        shot(page, prefix, "materia", "375", theme)

        page.evaluate("() => openLesson('math-0-0')")
        page.wait_for_timeout(500)
        shot(page, prefix, "aula", "375", theme)
        page.evaluate(
            """() => {
              const el = document.getElementById('lesson-step-1');
              if (el) window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 84), behavior: 'instant' });
            }"""
        )
        page.wait_for_timeout(250)
        shot(page, prefix, "aula-leitura", "375", theme)

        page.evaluate("() => { window.scrollTo(0, 0); goToPage('dashboard'); }")
        page.wait_for_timeout(300)
        page.evaluate("() => { if (window.ForgeNav && ForgeNav.more) ForgeNav.more(); }")
        page.wait_for_timeout(350)
        shot(page, prefix, "sidebar", "375", theme)
        page.evaluate("() => { const ov = document.querySelector('.modal-overlay'); if (ov && window.closeModal) closeModal(ov); else if (ov) ov.remove(); }")
        page.wait_for_timeout(200)
    ctx.close()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--prefix", choices=["antes", "depois"], required=True)
    args = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    errors = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        capture_desktop(browser, args.prefix, errors)
        capture_mobile(browser, args.prefix, errors)
        browser.close()
    if errors:
        print("PAGE ERRORS:", errors[:6])
        sys.exit(1)
    print("OK", args.prefix)


if __name__ == "__main__":
    main()
