# -*- coding: utf-8 -*-
"""FORGE UX Total - prova automatizada antes/depois.

Uso:
    python tests/forge_ux_total_proof.py --base http://127.0.0.1:8765 --label local
    python tests/forge_ux_total_proof.py --base https://<user>.github.io/<repo> --label live \
        --out docs/premium-proof/ux/live --json docs/premium-proof/ux/prova-live.json

Requer Playwright (Python) e um Chrome/Chromium instalado. O caminho do axe-core
pode ser informado por FORGE_AXE_PATH ou descoberto automaticamente.
"""
import argparse
import glob
import json
import os
import re
import sys
import time
import unicodedata
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_BASE = "http://127.0.0.1:8765"
TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
PAGES = [
    "dashboard", "choose", "adaptive", "tracks", "focus", "settings", "graph", "domain",
    "trilha13", "trilha14", "studio", "study", "plan", "review", "lab", "labs10", "crypto",
    "catalog", "mental", "whiteboard", "feynman", "mistakes", "projects", "projects10", "bugs",
    "oral", "mastery10", "master-exam", "spec", "porque", "protocol", "library", "richlib",
    "books", "summaries", "flix", "glossary", "deep-lesson", "book", "reader", "questions",
    "stellar", "tools", "book-summary",
]
INTERNAL = ["book", "reader", "questions", "stellar", "tools", "deep-lesson", "book-summary"]
SETUP = {
    "book": "BookReader.state.bookId = BOOKS_META.idFor(BOOKS[0].title)",
    "reader": "BookReader.state.bookId = BOOKS_META.idFor(BOOKS[0].title)",
    "questions": "BookReader.state.bookId = BOOKS_META.idFor(BOOKS[0].title)",
    "book-summary": "(function(){ try { if (window.Forge9UI && Forge9UI.books && Forge9UI.books.length && Forge9UI.goToBook) { Forge9UI.goToBook(Forge9UI.books[0].id); } } catch(e){} })()",
}
ROUTE_WAIT_MS = {"book": 1500, "reader": 1500, "questions": 1000, "book-summary": 800}

SEED_JS = """() => {
  const s = Storage.get();
  if (!s.done.includes('math-0-0')) s.done.push('math-0-0');
  if (!s.done.includes('math-0-1')) s.done.push('math-0-1');
  const today = Storage.isoDay ? Storage.isoDay() : new Date().toISOString().slice(0, 10);
  s.mistakes = Array.isArray(s.mistakes) ? s.mistakes : [];
  if (!s.mistakes.some(m => m && m.question === 'Quanto é 7 × 8?')) {
    s.mistakes.push({
      lesson: 'math-0-0', track: 'math', question: 'Quanto é 7 × 8?', answer: '56',
      nextReview: today, createdAt: new Date().toISOString(), category: 'E3'
    });
  }
  Storage.save();
  return { done: s.done.length, mistakes: s.mistakes.length, keys: Object.keys(localStorage).filter(k => k.startsWith('forge.study.')) };
}"""

VIS_JS = """const vis = (el) => {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  const s = getComputedStyle(el);
  return r.width > 1 && r.height > 1 && s.display !== 'none' && s.visibility !== 'hidden' && Number(s.opacity) > 0.05;
};"""

STYLE_AUDIT_JS = "() => {\n" + VIS_JS + """
  const normTxt = (el) => (el.innerText || el.getAttribute('aria-label') || '').replace(/\\s+/g, ' ').trim();
  const badGrad = [], badBlue = [], small = [], emoji = [];
  const emojiRe = /[\\u{1F000}-\\u{1FAFF}\\u{2600}-\\u{27BF}\\u{FE0F}]/u;
  const legacyBlue = /rgb\\(56, 189, 248\\)|rgb\\(59, 130, 246\\)|rgb\\(99, 102, 241\\)|rgb\\(129, 140, 248\\)|rgb\\(14, 165, 233\\)|rgb\\(37, 99, 235\\)/i;
  const all = [...document.querySelectorAll('#view *, header.top *, #bottomNav *, .brand, .brand-name, .bottom-nav *')];
  for (const el of all) {
    if (!vis(el)) continue;
    const s = getComputedStyle(el);
    const label = el.id ? ('#' + el.id) : ('.' + String(el.className || '').split(' ').slice(0, 2).join('.'));
    if (/gradient\\(/.test(s.backgroundImage)) badGrad.push(label + ' :: ' + s.backgroundImage.slice(0, 70));
    const paint = s.color + ' ' + s.backgroundColor + ' ' + s.borderColor;
    if (legacyBlue.test(paint)) badBlue.push(label + ' :: ' + paint.slice(0, 80));
    if (emojiRe.test(normTxt(el)) && el.matches('button, a, summary, h1, h2, h3, .brand, .pill, .eyebrow, [role="tab"]')) {
      emoji.push(label + ' :: ' + normTxt(el).slice(0, 40));
    }
  }
  const controls = [...document.querySelectorAll('button, a[href], input:not([type=hidden]), select, textarea, summary, [role="button"], [role="tab"]')].filter(vis);
  for (const el of controls) {
    if (el.classList.contains('skip-link')) continue;
    if (el.matches('a[href]') && el.closest('.lesson-content, .prose, p, li')) continue;
    let target = el;
    if (el.matches('input[type=checkbox], input[type=radio]') && el.closest('label')) target = el.closest('label');
    const r = target.getBoundingClientRect();
    if (r.height < 43.5 || r.width < 43.5) {
      small.push({ tag: target.tagName.toLowerCase(), cls: String(el.className || '').slice(0, 36), txt: normTxt(el).slice(0, 34), w: Math.round(r.width), h: Math.round(r.height) });
    }
  }
  return {
    badGrad: [...new Set(badGrad)].slice(0, 10),
    badBlue: [...new Set(badBlue)].slice(0, 10),
    small: small.slice(0, 14),
    smallCount: small.length,
    emoji: [...new Set(emoji)].slice(0, 10),
    controls: controls.length,
  };
}"""

EMOJI_STANDALONE_JS = "() => {\n" + VIS_JS + """
  const emojiRe = /[\\u{1F000}-\\u{1FAFF}\\u{2600}-\\u{27BF}\\u{FE0F}]/u;
  const out = [];
  document.querySelectorAll('button, a, summary, h1, h2, h3, .brand, .brand-name, .pill, .eyebrow, .sync-badge').forEach(el => {
    if (!vis(el)) return;
    const t = (el.innerText || '').replace(/\\s+/g, ' ').trim();
    if (emojiRe.test(t)) out.push((el.id ? '#' + el.id : String(el.className || '').slice(0, 30)) + ' :: ' + t.slice(0, 50));
  });
  return out.slice(0, 12);
}"""

AXE_JS = """async () => {
  const res = await axe.run(document, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    resultTypes: ['violations']
  });
  return res.violations.map(v => ({
    id: v.id, impact: v.impact, help: v.help,
    nodes: v.nodes.slice(0, 3).map(n => ({ target: n.target.join(' ').slice(0, 120), summary: String(n.failureSummary || '').split('\\n').slice(0, 3).join(' | ').slice(0, 220) }))
  }));
}"""


def norm(value):
    return re.sub(r"\s+", " ", str(value or "")).strip()


def find_chrome(explicit=None):
    candidates = [
        explicit,
        os.environ.get("FORGE_CHROME"),
        os.environ.get("PLAYWRIGHT_CHROME"),
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        "/usr/bin/google-chrome",
        "/usr/bin/chromium",
        "/usr/bin/chromium-browser",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    ]
    for c in candidates:
        if c and os.path.isfile(c):
            return c
    return None


def find_axe(explicit=None):
    candidates = [explicit, os.environ.get("FORGE_AXE_PATH"), str(ROOT / "tests" / "vendor" / "axe.min.js")]
    for c in candidates:
        if c and os.path.isfile(c):
            return c
    roots = [os.environ.get("LOCALAPPDATA", ""), os.environ.get("TEMP", ""), r"D:\REA\npm-cache", str(ROOT / "node_modules")]
    for root in roots:
        if not root or not os.path.isdir(root):
            continue
        for found in glob.glob(os.path.join(root, "**", "axe.min.js"), recursive=True):
            return found
    raise SystemExit("axe.min.js não encontrado; defina FORGE_AXE_PATH.")


class Proof:
    def __init__(self, args):
        self.args = args
        self.site = args.base.rstrip("/")
        if self.site.endswith("/index.html"):
            self.site = self.site[: -len("/index.html")]
        self.home_url = self.site + "/index.html"
        self.focus_url = self.site + "/focus/index.html"
        self.out_dir = Path(args.out)
        if not self.out_dir.is_absolute():
            self.out_dir = ROOT / self.out_dir
        self.out_dir.mkdir(parents=True, exist_ok=True)
        self.json_path = Path(args.json)
        if not self.json_path.is_absolute():
            self.json_path = ROOT / self.json_path
        self.json_path.parent.mkdir(parents=True, exist_ok=True)
        self.checks = []
        self.data = {
            "label": args.label,
            "base": self.home_url,
            "capturedAt": time.strftime("%Y-%m-%dT%H:%M:%S"),
            "clicks": {},
            "nav": {},
            "inventory": {},
            "keyboard": {},
            "search": {},
            "preservation": {},
            "screenshots": [],
            "overflow": {},
            "routes": [],
            "axe": {"total": 0, "violations": {}, "standalone": {}},
            "style": {"gradients": 0, "legacyBlue": 0, "smallTargets": [], "emoji": [], "states": {}},
            "console": [],
            "sw": {},
            "standalone_focus": {},
            "checks": self.checks,
        }
        self.style_agg = {"gradients": 0, "legacyBlue": 0, "smallTargets": [], "emoji": []}
        self.console_errors = []
        self.browser = None
        self.playwright = None

    # ------------------------------------------------------------------ infra
    def check(self, name, ok, detail=None):
        ok = bool(ok)
        entry = {"name": name, "ok": ok}
        if detail is not None:
            entry["detail"] = detail if isinstance(detail, (str, int, float, bool)) else str(detail)[:600]
        self.checks.append(entry)
        if not ok:
            print(f"FAIL {name} :: {entry.get('detail', '')}")
        else:
            print(f"PASS {name}")
        return ok

    def launch(self):
        self.playwright = sync_playwright().start()
        exe = find_chrome(self.args.chrome)
        kwargs = {"headless": True}
        if exe:
            kwargs["executable_path"] = exe
        self.browser = self.playwright.chromium.launch(**kwargs)
        self.data["chrome"] = exe or "playwright-chromium"

    def close(self):
        try:
            if self.browser:
                self.browser.close()
        finally:
            if self.playwright:
                self.playwright.stop()

    def new_ctx(self, vw=1360, vh=900, theme="light", tag="ctx"):
        ctx = self.browser.new_context(
            viewport={"width": vw, "height": vh}, locale="pt-BR", color_scheme=theme
        )
        page = ctx.new_page()
        errs = []

        def on_console(m):
            if m.type == "error":
                errs.append(f"[{tag}] console: {m.text[:220]}")

        def on_pageerror(e):
            errs.append(f"[{tag}] pageerror: {str(e)[:220]}")

        def on_reqfail(r):
            fail = str(r.failure or "")
            if "ERR_ABORTED" in fail:
                return
            errs.append(f"[{tag}] requestfailed: {r.url[:170]} {fail[:90]}")

        page.on("console", on_console)
        page.on("pageerror", on_pageerror)
        page.on("requestfailed", on_reqfail)
        return ctx, page, errs

    def load_home(self, page, timeout=60000):
        page.goto(self.home_url, wait_until="domcontentloaded", timeout=timeout)
        page.wait_for_function("window.__forgeReady === true", timeout=timeout)
        page.wait_for_timeout(450)

    def wait_search_ready(self, page):
        page.wait_for_function(
            "() => { const b = document.getElementById('searchBtn'); return !!(b && !b.disabled); }",
            timeout=20000,
        )

    def flush_console(self, errs, label):
        if errs:
            self.console_errors.extend(errs)
            self.data["console"].append({"context": label, "errors": list(errs)})
        return list(errs)

    def seed(self, page):
        return page.evaluate(SEED_JS)

    def set_theme(self, page, theme):
        page.evaluate(
            """async (t) => {
              Storage.setTheme(t);
              if (typeof render === 'function') render();
              document.documentElement.dataset.theme = t;
              try { await document.fonts.ready; } catch (e) {}
            }""",
            theme,
        )
        page.wait_for_timeout(300)

    def audit_style(self, page, key):
        res = page.evaluate(STYLE_AUDIT_JS)
        self.style_agg["gradients"] += len(res["badGrad"])
        self.style_agg["legacyBlue"] += len(res["badBlue"])
        self.style_agg["emoji"].extend(res["emoji"][:3])
        for s in res["small"][:4]:
            self.style_agg["smallTargets"].append({"state": key, **s})
        self.data["style"]["states"][key] = {
            "gradients": len(res["badGrad"]),
            "legacyBlue": len(res["badBlue"]),
            "smallCount": res["smallCount"],
            "controls": res["controls"],
            "emoji": len(res["emoji"]),
        }
        return res

    # -------------------------------------------------------------- 1. cliques
    def run_click_paths(self):
        print("\n== Cliques até a aula ==")
        out = {}
        for device, vw, vh in (("desktop", 1360, 900), ("mobile", 375, 812)):
            # caminho principal: 1 clique no destaque "Continuar estudando"
            ctx, page, errs = self.new_ctx(vw, vh, tag=f"clicks-{device}-primary")
            try:
                self.load_home(page)
                home = page.evaluate(
                    """() => ({
                      cards: document.querySelectorAll('#fcGrid .fc-card').length,
                      count: (document.getElementById('fcCatalogCount') || {}).textContent,
                      cta: !!document.querySelector('.fc-continue .fc-cta'),
                      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                      heading: (document.querySelector('#view h1') || {}).innerText
                    })"""
                )
                page.locator(".fc-continue .fc-cta").click()
                page.wait_for_selector(".lesson-immersive", timeout=15000)
                page.wait_for_timeout(350)
                primary = page.evaluate(
                    """() => {
                      const vis = el => { if (!el) return false; const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 1 && r.height > 1 && s.display !== 'none' && s.visibility !== 'hidden'; };
                      return {
                        page: typeof page !== 'undefined' ? page : null,
                        lesson: (typeof currentLesson !== 'undefined' && currentLesson) ? currentLesson.id : ((typeof window.currentLesson !== 'undefined' && window.currentLesson) ? window.currentLesson.id : null),
                        title: (document.querySelector('.lesson-head h1, .lesson-title') || {}).innerText,
                        immersive: document.body.classList.contains('ux-immersive'),
                        topVisible: vis(document.querySelector('header.top')),
                        bottomVisible: vis(document.getElementById('bottomNav')),
                        progress: !!document.querySelector('.lesson-progress'),
                        prevNext: !!document.querySelector('#lessonPrevNext'),
                        exit: !!document.querySelector('.lesson-exit'),
                        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
                      };
                    }"""
                )
                out[device] = {"home": home, "primary": {"clicks": 1, **primary}}
                self.check(f"{device}: Início tem 13 matérias, contador 13/563 e destaque", home["cards"] == 13 and home["count"] == "13 matérias · 563 aulas" and home["cta"], home)
                self.check(f"{device}: 1 clique em Continuar estudando abre a aula imersiva", primary["immersive"] and primary["page"] == "lesson" and bool(norm(primary["title"])) and primary["progress"] and primary["prevNext"] and primary["exit"] and not primary["topVisible"] and not primary["bottomVisible"], primary)
            finally:
                self.flush_console(errs, f"clicks-{device}-primary")
                ctx.close()

            # caminho secundário: card da matéria -> aba Aulas -> Abrir aula (2 cliques)
            ctx, page, errs = self.new_ctx(vw, vh, tag=f"clicks-{device}-card")
            try:
                self.load_home(page)
                page.locator('#fcGrid .fc-card[data-k="math"] .fc-card-open').click()
                page.wait_for_selector(".fc-subject", timeout=15000)
                page.wait_for_function("() => document.querySelectorAll('#view .fc-tab').length === 5", timeout=15000)
                page.wait_for_timeout(250)
                subject = page.evaluate(
                    """() => ({
                      title: (document.querySelector('.fc-subject-title') || {}).innerText,
                      tabs: [...document.querySelectorAll('#view .fc-tab')].map(b => b.innerText.replace(/\\s+/g, ' ').trim()),
                      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
                    })"""
                )
                page.locator("#fc-panel-aulas .fc-lesson:not(.is-locked) .fc-lesson-actions button.secondary").first.click()
                page.wait_for_selector(".lesson-immersive", timeout=15000)
                page.wait_for_timeout(300)
                card_path = page.evaluate(
                    """() => ({
                      immersive: document.body.classList.contains('ux-immersive'),
                      topVisible: (() => { const el = document.querySelector('header.top'); if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(el).display !== 'none'; })(),
                      title: (document.querySelector('.lesson-head h1, .lesson-title') || {}).innerText
                    })"""
                )
                out[device]["card_path"] = {"clicks": 2, "subject": subject, "lesson": card_path}
                self.check(f"{device}: card → matéria (5 abas) → Abrir aula em 2 cliques", norm(subject["title"]) == "Matemática" and len(subject["tabs"]) == 5 and card_path["immersive"] and bool(norm(card_path["title"])), {"subject": subject, "lesson": card_path})
            finally:
                self.flush_console(errs, f"clicks-{device}-card")
                ctx.close()
        self.data["clicks"] = out

    # ------------------------------------------------------- 2. navegação/inventário
    def run_nav_inventory(self):
        print("\n== Navegação principal e inventário ==")
        before_path = ROOT / "docs" / "premium-proof" / "inventory-before.json"
        before = json.loads(before_path.read_text(encoding="utf-8"))
        before_labels = {}
        before_groups = {}
        for g in before.get("groups", []):
            for item in g.get("pages", []):
                before_labels[item["p"]] = item["label"]
                before_groups[item["p"]] = g["label"]
        old_routes = list(PAGES)

        ctx, page, errs = self.new_ctx(1360, 900, tag="nav-desktop")
        inv = {}
        try:
            self.load_home(page)
            self.seed(page)
            self.set_theme(page, "light")
            self.wait_search_ready(page)
            page.evaluate("goToPage('dashboard')")
            page.wait_for_timeout(350)
            desk = page.evaluate(
                """() => {
                  const vis = el => { if (!el) return false; const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05; };
                  const tpl = document.getElementById('legacyNav');
                  const tc = tpl && tpl.content;
                  const sidebar = document.getElementById('sidebar');
                  return {
                    primary: [...document.querySelectorAll('#primaryNav button')].filter(vis).map(b => b.innerText.replace(/\\s+/g, ' ').trim()),
                    bottom: [...document.querySelectorAll('#bottomNav button')].filter(vis).map(b => b.innerText.replace(/\\s+/g, ' ').trim()),
                    sidebarVisible: vis(sidebar),
                    sidebarGroupsVisible: [...document.querySelectorAll('.f8-nav-group')].filter(vis).length,
                    legacyGroups: tc ? tc.querySelectorAll('.f8-nav-group').length : 0,
                    legacyRoutes: tc ? [...tc.querySelectorAll('button[data-page]')].map(b => b.dataset.page) : [],
                    canonical: typeof canonicalPages === 'function' ? canonicalPages() : [],
                    homeCards: document.querySelectorAll('#fcGrid .fc-card').length,
                    homeCount: (document.getElementById('fcCatalogCount') || {}).textContent,
                    quickLinks: document.querySelectorAll('.fc-secondary .fc-quick').length,
                    lessons: typeof lessons !== 'undefined' ? lessons.length : null,
                    labs: (typeof LAB_CATALOG !== 'undefined' && Array.isArray(LAB_CATALOG)) ? LAB_CATALOG.length : null,
                  };
                }"""
            )
            inv["desktop"] = desk
            self.check("Desktop: 4 destinos visíveis (Início, Continuar, Revisão, Eu)", desk["primary"] == ["Início", "Continuar", "Revisão", "Eu"], desk["primary"])
            self.check("Desktop: sidebar ausente e menu legado inerte no template", not desk["sidebarVisible"] and desk["sidebarGroupsVisible"] == 0 and desk["legacyGroups"] == 8 and len(desk["legacyRoutes"]) == 37, {k: desk[k] for k in ("sidebarVisible", "sidebarGroupsVisible", "legacyGroups")})
            self.check("Home enxuta: só destaque + grade das 13 matérias (sem atalhos competindo)", desk["homeCards"] == 13 and desk["homeCount"] == "13 matérias · 563 aulas" and desk["quickLinks"] == 0, {k: desk[k] for k in ("homeCards", "homeCount", "quickLinks")})
            self.check("Contadores preservados: 13 matérias · 563 aulas · 67 labs", desk["homeCount"] == "13 matérias · 563 aulas" and desk["lessons"] == 563 and desk["labs"] == 67, {"lessons": desk["lessons"], "labs": desk["labs"]})
            self.check("Roteador continua aceitando as 44 rotas antigas", len(desk["canonical"]) >= 44 and all(r in desk["canonical"] for r in old_routes), len(desk["canonical"]))

            # abas da matéria + ferramentas contextuais
            page.evaluate("openSubject('math')")
            page.wait_for_selector(".fc-subject", timeout=15000)
            page.wait_for_function("() => document.querySelectorAll('#view .fc-tab').length === 5", timeout=15000)
            page.wait_for_timeout(300)
            tabs = []
            tools_by_tab = {}
            for tab in ("aulas", "labs", "exercicios", "resumos", "projetos"):
                page.locator(f'#fc-tab-{tab}').click()
                page.wait_for_timeout(220)
                info = page.evaluate(
                    """(tab) => ({
                      selected: (document.getElementById('fc-tab-' + tab) || {}).getAttribute('aria-selected'),
                      panelHidden: (document.getElementById('fc-panel-' + tab) || {}).hidden,
                      tools: [...document.querySelectorAll('#fc-panel-' + tab + ' .fc-tool-link')].map(b => ({ key: b.dataset.tool, label: b.innerText.replace(/\\s+/g, ' ').trim() }))
                    })""",
                    tab,
                )
                tabs.append(tab)
                tools_by_tab[tab] = info["tools"]
                self.check(f"Matéria: aba {tab} ativa com ferramentas contextuais", info["selected"] == "true" and info["panelHidden"] is False and len(info["tools"]) > 0, info)
            inv["subject_tabs"] = tabs
            inv["subject_tools"] = tools_by_tab

            # Eu -> Mais ferramentas
            page.evaluate("goToPage('settings')")
            page.wait_for_timeout(350)
            page.locator("#moreTools summary").click()
            page.wait_for_timeout(250)
            more = page.evaluate(
                """() => ({
                  open: document.getElementById('moreTools').open,
                  count: document.querySelectorAll('#moreTools [data-more-tool]').length,
                  groups: [...document.querySelectorAll('#moreTools .me-tools-group')].map(g => ({
                    label: (g.querySelector('h3') || {}).innerText,
                    pages: [...g.querySelectorAll('[data-more-tool]')].map(b => ({ key: b.dataset.moreTool, label: b.innerText.replace(/\\s+/g, ' ').trim() }))
                  })),
                  primaryButtons: [...document.querySelectorAll('#view button')].filter(b => { const r = b.getBoundingClientRect(); const s = getComputedStyle(b); return r.width > 1 && r.height > 1 && s.display !== 'none' && s.visibility !== 'hidden' && !b.classList.contains('secondary') && !b.classList.contains('ghost') && !b.classList.contains('danger'); }).length
                })"""
            )
            inv["eu_more_tools"] = more
            self.check("Eu: 'Mais ferramentas' recolhido abre com 36 rotas em 7 grupos", more["open"] and more["count"] == 36 and len(more["groups"]) == 7, {"count": more["count"], "groups": len(more["groups"])})
            self.check("Eu: 1 ação primária (Exportar progresso)", more["primaryButtons"] == 1, more["primaryButtons"])

            # inventário antes -> depois
            tool_locs = {}
            for tab, tools in tools_by_tab.items():
                for t in tools:
                    tool_locs.setdefault(t["key"], []).append({"kind": "subject", "where": f"Matéria → aba {tab.capitalize()} → Ferramentas", "label": t["label"]})
            more_locs = {}
            for g in more["groups"]:
                for b in g["pages"]:
                    more_locs.setdefault(b["key"], []).append({"kind": "eu", "where": f"Eu → Mais ferramentas → {g['label']}", "label": b["label"]})
            dest_names = {"dashboard": "Início", "review": "Revisão", "settings": "Eu"}
            routes = {}
            unmapped = []
            for r in old_routes:
                locs = []
                if r in dest_names:
                    locs.append({"kind": "primary", "where": f"Destino principal: {dest_names[r]}"})
                locs.extend(tool_locs.get(r, []))
                locs.extend(more_locs.get(r, []))
                if r in INTERNAL:
                    internal_where = {
                        "book": "Rota interna: Livros → abrir livro (BookReader.renderDetail)",
                        "reader": "Rota interna: Livro → Abrir leitor interno (BookReader.renderReader)",
                        "questions": "Rota interna: Livro → Questões do livro (BookReader.renderQuestions)",
                        "book-summary": "Rota interna: Livros & Resumos → resumo do livro (Forge9UI.goToBook)",
                        "deep-lesson": "Matéria → Aulas/Projetos → Aula do Universo Narrado",
                        "stellar": "Matéria → Projetos → Mapa estelar / Eu → Mais ferramentas",
                        "tools": "Matéria → Projetos → Ferramentas / Eu → Mais ferramentas",
                    }[r]
                    if not locs:
                        locs.append({"kind": "internal", "where": internal_where})
                if not locs:
                    unmapped.append(r)
                routes[r] = {
                    "before_label": before_labels.get(r) or r,
                    "before_group": before_groups.get(r) or "Interno / rota profunda",
                    "after": locs,
                }
            inv["routes"] = routes
            inv["old_routes_total"] = len(old_routes)
            inv["unmapped"] = unmapped
            inv["before_groups_count"] = len(before.get("groups", []))
            inv["before_nav_count"] = len(before.get("nav", []))
            self.data["inventory"] = inv
            self.check("Inventário: todas as 44 rotas antigas têm destino na nova estrutura", not unmapped and len(routes) == 44, unmapped)
            self.check("Inventário: 5 abas + 36 ferramentas em Eu cobrem as rotas legadas", len(tools_by_tab) == 5 and len(more_locs) >= 30 and "focus" in more_locs and "studio" in tool_locs, {"more": len(more_locs), "tools": len(tool_locs)})
            studio_in_aulas = any(t["key"] == "studio" for t in tools_by_tab["aulas"])
            self.check("Sala unificada (studio) acessível dentro da aba Aulas", studio_in_aulas)
        finally:
            self.flush_console(errs, "nav-desktop")
            ctx.close()

        # mobile: destinos inferiores + overflow
        ctx, page, errs = self.new_ctx(375, 812, tag="nav-mobile")
        try:
            self.load_home(page)
            self.seed(page)
            mob = page.evaluate(
                """() => {
                  const vis = el => { if (!el) return false; const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05; };
                  return {
                    bottom: [...document.querySelectorAll('#bottomNav button')].filter(vis).map(b => b.innerText.replace(/\\s+/g, ' ').trim()),
                    primaryVisible: [...document.querySelectorAll('#primaryNav button')].filter(vis).length,
                    sidebarVisible: vis(document.getElementById('sidebar')),
                    cards: document.querySelectorAll('#fcGrid .fc-card').length,
                    count: (document.getElementById('fcCatalogCount') || {}).textContent,
                    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                    targets: [...document.querySelectorAll('#bottomNav button')].filter(vis).map(b => { const r = b.getBoundingClientRect(); return { t: b.innerText.trim(), w: Math.round(r.width), h: Math.round(r.height) }; })
                  };
                }"""
            )
            inv["mobile"] = mob
            self.check("Mobile: 4 destinos na barra inferior, sem sidebar", mob["bottom"] == ["Início", "Continuar", "Revisão", "Eu"] and mob["primaryVisible"] == 0 and not mob["sidebarVisible"], mob["bottom"])
            self.check("Mobile: home 375px sem overflow e alvos ≥44px", mob["cards"] == 13 and mob["overflow"] <= 1 and all(t["w"] >= 44 and t["h"] >= 44 for t in mob["targets"]), {"overflow": mob["overflow"], "targets": mob["targets"]})
        finally:
            self.flush_console(errs, "nav-mobile")
            ctx.close()
        self.data["nav"] = inv.get("desktop", {}) | {"mobile": inv.get("mobile", {})}

    # -------------------------------------------------------------- 3. busca/teclado
    def run_keyboard_search(self):
        print("\n== Teclado e busca global ==")
        ctx, page, errs = self.new_ctx(1360, 900, tag="keyboard")
        kb = {}
        try:
            self.load_home(page)
            self.seed(page)
            self.wait_search_ready(page)
            page.evaluate("goToPage('dashboard')")
            page.wait_for_timeout(300)

            page.keyboard.press("Tab")
            page.wait_for_timeout(150)
            first = page.evaluate(
                """() => { const a = document.activeElement; const s = getComputedStyle(a); return { cls: String(a.className || ''), text: (a.innerText || '').replace(/\\s+/g, ' ').trim(), outline: s.outlineStyle + ' ' + s.outlineWidth }; }"""
            )
            kb["first_tab"] = first
            self.check("Teclado: primeiro Tab foca o skip-link visível", "skip-link" in first["cls"] and "Pular" in first["text"] and first["outline"].startswith("solid"), first)
            page.keyboard.press("Enter")
            page.wait_for_timeout(250)
            kb["skip_enter"] = page.evaluate("({hash: location.hash, active: document.activeElement ? document.activeElement.id : null})")
            self.check("Teclado: Enter no skip-link leva para #main", kb["skip_enter"]["hash"] == "#main", kb["skip_enter"])

            page.evaluate("goToPage('dashboard')")
            page.wait_for_timeout(250)
            page.keyboard.press("Control+k")
            page.wait_for_timeout(400)
            opened = page.evaluate(
                """() => ({ overlay: !!document.querySelector('.modal-overlay'), active: document.activeElement ? document.activeElement.id : null, input: !!document.getElementById('gsInput') })"""
            )
            kb["ctrl_k"] = opened
            self.check("Teclado: Ctrl+K abre a busca global com foco no campo", opened["overlay"] and opened["input"] and opened["active"] == "gsInput", opened)
            page.keyboard.type("derivada", delay=10)
            page.wait_for_function("() => document.querySelectorAll('.gs-result').length > 0", timeout=8000)
            results = page.evaluate("document.querySelectorAll('.gs-result').length")
            page.keyboard.press("ArrowDown")
            page.wait_for_timeout(150)
            active = page.evaluate(
                """() => { const a = document.querySelector('.gs-result.active'); return a ? { text: a.innerText.replace(/\\s+/g, ' ').trim().slice(0, 80), aria: a.getAttribute('aria-current') } : null; }"""
            )
            kb["search"] = {"results": results, "active": active}
            self.check("Busca global: 'derivada' retorna resultados e seta ativa o primeiro", results >= 1 and active is not None and active["aria"] == "true", {"results": results, "active": active})
            page.keyboard.press("Enter")
            page.wait_for_selector(".lesson-immersive", timeout=15000)
            page.wait_for_timeout(350)
            entered = page.evaluate(
                """() => ({ title: (document.querySelector('.lesson-head h1, .lesson-title') || {}).innerText, immersive: document.body.classList.contains('ux-immersive'), overlay: !!document.querySelector('.modal-overlay'), page: typeof page !== 'undefined' ? page : null })"""
            )
            kb["search_open"] = entered
            self.check("Busca global: Enter abre a aula encontrada e fecha o overlay", entered["overlay"] is False and entered["immersive"] and "Derivadas" in norm(entered["title"]), entered)

            # Esc fecha modal de busca
            page.evaluate("goToPage('dashboard')")
            page.wait_for_timeout(250)
            page.keyboard.press("Control+k")
            page.wait_for_timeout(350)
            page.keyboard.press("Escape")
            page.wait_for_timeout(250)
            kb["escape_search"] = page.evaluate("!!document.querySelector('.modal-overlay')")
            self.check("Teclado: Esc fecha a busca global", kb["escape_search"] is False)

            # Alt+setas percorrem os 4 destinos
            page.evaluate("goToPage('dashboard')")
            page.wait_for_timeout(250)
            seq = []
            for _ in range(4):
                page.keyboard.press("Alt+ArrowRight")
                page.wait_for_timeout(650)
                seq.append(page.evaluate(
                    """() => ({ page: typeof page !== 'undefined' ? page : null, active: [...document.querySelectorAll('#primaryNav button.active')].map(b => b.innerText.trim()), immersive: document.body.classList.contains('ux-immersive') })"""
                ))
            kb["alt_right"] = seq
            active_nav = [norm(x["active"][0]) if x["active"] else ("Aula" if x["immersive"] else norm(x["page"])) for x in seq]
            kb["alt_right_labels"] = active_nav
            self.check("Teclado: Alt+→ percorre Início → Continuar(aula) → Revisão → Eu → Início", seq[0]["page"] == "lesson" and seq[0]["immersive"] and seq[1]["page"] == "review" and seq[2]["page"] == "settings" and seq[3]["page"] == "dashboard", seq)

            # abas da matéria com setas
            page.evaluate("openSubject('math')")
            page.wait_for_selector(".fc-subject", timeout=15000)
            page.wait_for_timeout(350)
            page.locator("#fc-tab-aulas").focus()
            page.keyboard.press("ArrowRight")
            page.wait_for_timeout(200)
            tab_state = page.evaluate(
                """() => ({ selected: (document.querySelector('#view .fc-tab[aria-selected="true"]') || {}).innerText, focus: document.activeElement ? document.activeElement.id : null })"""
            )
            kb["tabs_arrow"] = tab_state
            self.check("Teclado: setas navegam pelas abas da matéria", norm(tab_state["selected"]).startswith("Labs") and tab_state["focus"] == "fc-tab-labs", tab_state)

            # sair da aula pelo botão discreto
            page.evaluate("openLesson('math-0-0')")
            page.wait_for_selector(".lesson-immersive", timeout=15000)
            page.wait_for_timeout(300)
            page.locator(".lesson-exit").click()
            page.wait_for_timeout(400)
            exit_state = page.evaluate(
                """() => ({ immersive: document.body.classList.contains('ux-immersive'), page: typeof page !== 'undefined' ? page : null, view: document.getElementById('view').dataset.page })"""
            )
            kb["lesson_exit"] = exit_state
            self.check("Aula: botão discreto 'Sair da aula' encerra a imersão", exit_state["immersive"] is False and exit_state["view"] != "lesson", exit_state)
        finally:
            self.flush_console(errs, "keyboard")
            ctx.close()
        self.data["keyboard"] = kb
        self.data["search"] = kb.get("search", {})

    # ------------------------------------------------------ 4. progresso / vazio
    def run_preservation(self):
        print("\n== Preservação de progresso e estados vazios ==")
        ctx, page, errs = self.new_ctx(1360, 900, tag="preservation")
        pres = {}
        try:
            self.load_home(page)
            seed = self.seed(page)
            pres["seed"] = seed
            self.set_theme(page, "light")
            self.wait_search_ready(page)
            self.check("Progresso: forge.study.v10 e .lastGood presentes", "forge.study.v10" in seed["keys"] and "forge.study.v10.lastGood" in seed["keys"], seed["keys"])

            page.evaluate("goToPage('dashboard')")
            page.wait_for_timeout(300)
            math_meta = page.evaluate(
                """() => { const c = document.querySelector('.fc-card[data-k="math"]'); return { meta: c ? c.querySelector('.fc-card-meta').innerText.replace(/\\s+/g, ' ').trim() : '', done: Storage.get().done.filter(x => x.startsWith('math-')).length }; }"""
            )
            pres["math_card"] = math_meta
            self.check("Progresso: card de Matemática reflete 2 aulas concluídas", "2 concluídas" in math_meta["meta"], math_meta)

            # review mantém erro semeado
            page.evaluate("goToPage('review')")
            page.wait_for_timeout(450)
            rev = page.evaluate(
                """() => {
                  const q = Storage.getReviewQueue();
                  return {
                    due: q.total,
                    mistake: q.items.some(x => x.kind === 'mistake' && x.title === 'Quanto é 7 × 8?'),
                    h1: (document.querySelector('#view h1') || {}).innerText,
                    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
                  };
                }"""
            )
            pres["review"] = rev
            self.check("Revisão: fila do dia mantém o erro semeado", rev["mistake"] and int(rev["due"]) >= 1, rev)

            # Eu: contador 2/563 e meta semanal
            page.evaluate("goToPage('settings')")
            page.wait_for_timeout(350)
            eu = page.evaluate(
                """() => ({
                  stats: [...document.querySelectorAll('.me-stats > div')].map(d => d.innerText.replace(/\\s+/g, ' ').trim()),
                  goalW: Math.round((document.getElementById('goal') || { getBoundingClientRect: () => ({ width: 0 }) }).getBoundingClientRect().width),
                  primary: [...document.querySelectorAll('#view button')].filter(b => { const r = b.getBoundingClientRect(); const s = getComputedStyle(b); return r.width > 1 && r.height > 1 && s.display !== 'none' && s.visibility !== 'hidden' && !b.classList.contains('secondary') && !b.classList.contains('ghost') && !b.classList.contains('danger'); }).length,
                  overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
                })"""
            )
            pres["eu"] = eu
            self.check("Eu: contador de aulas permanece 2/563", any("2/563" in s for s in eu["stats"]), eu["stats"])
            self.check("Eu: input de meta semanal compacto (não ocupa a linha)", eu["goalW"] <= 170, eu["goalW"])

            # catálogo de labs 67 acessível
            page.evaluate("goToPage('lab')")
            page.wait_for_timeout(450)
            lab = page.evaluate(
                """() => ({
                  h1: (document.querySelector('#view h1') || {}).innerText,
                  text67: /Catálogo \\(67\\)|67/.test(document.getElementById('view').innerText),
                  catalogLen: (typeof LAB_CATALOG !== 'undefined' && Array.isArray(LAB_CATALOG)) ? LAB_CATALOG.length : 0
                })"""
            )
            pres["lab"] = lab
            self.check("Labs: catálogo de 67 preservado e acessível", lab["catalogLen"] == 67 and lab["text67"] and "Laboratórios" in norm(lab["h1"]), lab)

            # estado vazio humano na busca de matérias + foco in-app com 1 ação primária
            page.evaluate("goToPage('dashboard')")
            page.wait_for_timeout(300)
            page.fill("#fcSearch", "zzzzz")
            page.wait_for_timeout(300)
            empty = page.evaluate(
                """() => ({ text: (document.getElementById('fcEmpty') || {}).textContent, hidden: (document.getElementById('fcEmpty') || {}).hidden, count: (document.getElementById('fcCatalogCount') || {}).textContent, visibleCards: [...document.querySelectorAll('#fcGrid .fc-card')].filter(c => c.getBoundingClientRect().height > 2).length })"""
            )
            pres["home_empty"] = empty
            self.check("Estado vazio humano na busca de matérias", empty["hidden"] is False and "Nenhuma matéria encontrada" in empty["text"] and empty["count"] == "0 de 13 matérias" and empty["visibleCards"] == 0, empty)

            page.fill("#fcSearch", "")
            page.wait_for_timeout(200)
            page.evaluate("Focus.exit(); goToPage('focus')")
            page.wait_for_timeout(350)
            pick = page.evaluate(
                """() => ({ picker: !!document.querySelector('.focus-picker'), options: document.querySelectorAll('#focusPick option').length, buttons: [...document.querySelectorAll('#view .focus-picker button')].filter(b => !b.classList.contains('secondary')).length })"""
            )
            pres["focus_picker"] = pick
            self.check("Foco in-app: seletor de aula com 563 opções e 1 ação primária", pick["picker"] and pick["options"] == 563 and pick["buttons"] == 1, pick)

            # sessão de foco pela interface
            page.select_option("#focusPick", "math-0-0")
            page.locator("#view .focus-picker button").click()
            page.wait_for_selector(".focus-shell", timeout=10000)
            page.wait_for_timeout(450)
            foc = page.evaluate(
                """() => {
                  const vis = el => { if (!el) return false; const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 1 && r.height > 1 && s.display !== 'none' && s.visibility !== 'hidden'; };
                  const prim = [...document.querySelectorAll('#view .focus-timer .actions button')].filter(vis).filter(b => !b.classList.contains('secondary') && !b.classList.contains('ghost')).map(b => ({ id: b.id, txt: b.innerText.trim() }));
                  const blocks = [...document.querySelectorAll('#view .focus-timer [data-block]')].map(b => ({ min: b.dataset.block, active: b.classList.contains('active'), cls: b.className, h: Math.round(b.getBoundingClientRect().height), pressed: b.getAttribute('aria-pressed') }));
                  return { shell: true, rail: document.querySelectorAll('#view .focus-rail button').length, prim, blocks, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
                }"""
            )
            pres["focus_session"] = foc
            self.check("Foco in-app: timer com 1 ação primária e blocos 5/10/15/25 (25 ativo)", len(foc["prim"]) == 1 and foc["prim"][0]["id"] == "focusToggle" and len(foc["blocks"]) == 4 and sum(1 for b in foc["blocks"] if b["active"]) == 1 and next(b for b in foc["blocks"] if b["active"])["min"] == "25" and all(b["h"] >= 44 and "secondary" in b["cls"] for b in foc["blocks"]), foc)
            self.check("Foco in-app: 8 etapas na trilha lateral", foc["rail"] == 8, foc["rail"])

            # recarrega e confere persistência
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=60000)
            page.wait_for_timeout(500)
            after = page.evaluate(
                """() => ({ done: Storage.get().done.filter(x => x === 'math-0-0' || x === 'math-0-1').length, mistakes: Storage.get().mistakes.length, keys: Object.keys(localStorage).filter(k => k.startsWith('forge.study.')) })"""
            )
            pres["after_reload"] = after
            self.check("Progresso: sobrevive a reload (aulas e erros intactos)", after["done"] == 2 and after["mistakes"] >= 1 and "forge.study.v10" in after["keys"], after)
        finally:
            self.flush_console(errs, "preservation")
            ctx.close()
        self.data["preservation"] = pres

    # --------------------------------------------------------- 5. screenshots
    def run_screenshots(self):
        print("\n== Screenshots depois (6 telas × 2 devices × 2 temas) ==")
        screens = [
            ("home", "goToPage('dashboard')"),
            ("materia", "openSubject('math')"),
            ("aula", "openLesson('math-0-0')"),
            ("revisao", "goToPage('review')"),
            ("eu", "goToPage('settings')"),
            ("foco", "Focus.open('math-0-0','lesson')"),
        ]
        shots = []
        overflow = {}
        for device, vw, vh in (("desktop", 1360, 900), ("mobile", 375, 812)):
            for theme in ("light", "dark"):
                ctx, page, errs = self.new_ctx(vw, vh, theme, tag=f"shots-{device}-{theme}")
                try:
                    self.load_home(page)
                    self.seed(page)
                    self.set_theme(page, theme)
                    for name, js in screens:
                        page.evaluate("(js) => { try { eval(js); } catch (e) { window.__shotErr = String(e); } }", js)
                        page.wait_for_timeout(650 if name in ("materia", "aula", "foco") else 450)
                        page.evaluate("window.scrollTo(0, 0)")
                        page.wait_for_timeout(120)
                        path = self.out_dir / f"{name}-{device}-{theme}.png"
                        page.screenshot(path=str(path))
                        info = page.evaluate(
                            """(name) => ({
                              name, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                              page: document.getElementById('view').dataset.page,
                              immersive: document.body.classList.contains('ux-immersive'),
                              overlay: !!document.querySelector('.modal-overlay'),
                              shotErr: window.__shotErr || null
                            })""",
                            name,
                        )
                        try:
                            page.evaluate("window.__shotErr = null")
                        except Exception:
                            pass
                        overflow[f"{device}-{theme}-{name}"] = info["overflow"]
                        shots.append({"file": str(path.relative_to(ROOT)).replace("\\", "/"), "device": device, "theme": theme, "name": name, "overflow": info["overflow"], "page": info["page"]})
                        if info["overflow"] > 1:
                            self.check(f"Overflow zero em {device}/{theme}/{name}", False, info["overflow"])
                finally:
                    self.flush_console(errs, f"shots-{device}-{theme}")
                    ctx.close()
        self.data["screenshots"] = shots
        self.data["overflow"] = overflow
        bad_ov = {k: v for k, v in overflow.items() if v > 1}
        self.check("24 screenshots depois gerados (6 telas × 2 devices × 2 temas)", len(shots) == 24 and all((ROOT / s["file"]).is_file() for s in shots), len(shots))
        self.check("Overflow 0 em todas as 24 capturas (desktop 1360 e mobile 375)", not bad_ov, bad_ov)

    # ------------------------------------------------- 6. axe + estilo + alvo
    def run_axe_style(self):
        print("\n== axe AA, estilo e alvos de toque (app) ==")
        axe_path = find_axe(self.args.axe)
        self.data["axe_path"] = axe_path
        states = [
            ("inicio", "goToPage('dashboard')", 420),
            ("materia", "openSubject('math')", 500),
            ("materia_labs", "openSubject('math'); setTimeout(() => { try { CatalogSubject.setTab('labs'); } catch (e) {} }, 40)", 520),
            ("aula", "openLesson('math-0-0')", 600),
            ("revisao", "goToPage('review')", 480),
            ("eu", "goToPage('settings')", 420),
            ("eu_mais", "goToPage('settings'); document.getElementById('moreTools').open = true", 480),
            ("foco_picker", "Focus.exit(); goToPage('focus')", 450),
            ("foco", "Focus.open('math-0-0', 'lesson')", 550),
            ("busca", "document.getElementById('searchBtn').click()", 550),
        ]
        total = 0
        for device, vw, vh in (("desktop", 1360, 900), ("mobile", 375, 812)):
            for theme in ("light", "dark"):
                ctx, page, errs = self.new_ctx(vw, vh, theme, tag=f"axe-{device}-{theme}")
                try:
                    self.load_home(page)
                    self.seed(page)
                    self.set_theme(page, theme)
                    self.wait_search_ready(page)
                    page.add_script_tag(path=axe_path)
                    for name, js, wait in states:
                        page.evaluate("(js) => { try { eval(js); } catch (e) { window.__stErr = String(e); } }", js)
                        page.wait_for_timeout(wait)
                        key = f"{device}-{theme}-{name}"
                        st = self.audit_style(page, key)
                        if page.evaluate("!!document.querySelector('.modal-overlay')"):
                            # axe modal + página cobertos pelo overlay
                            pass
                        vs = page.evaluate(AXE_JS)
                        self.data["axe"]["violations"][key] = vs
                        total += len(vs)
                        if vs:
                            print(f"AXE [{key}] {len(vs)} violações")
                            for v in vs:
                                print("   -", v["id"], v["impact"], v["help"], [n["target"] for n in v["nodes"]])
                        page.keyboard.press("Escape")
                        page.wait_for_timeout(140)
                finally:
                    self.flush_console(errs, f"axe-{device}-{theme}")
                    ctx.close()
        self.data["axe"]["total"] = total
        self.data["axe_app_total"] = total
        self.data["style"].update({
            "gradients": self.style_agg["gradients"],
            "legacyBlue": self.style_agg["legacyBlue"],
            "smallTargets": self.style_agg["smallTargets"][:40],
            "emoji": sorted(set(self.style_agg["emoji"]))[:20],
        })
        self.check("axe-core WCAG 2.2 AA: 0 violações em 40 estados (app: 10 telas × 2 devices × 2 temas)", total == 0, total)
        self.check("Sem gradientes em elementos visíveis (40 estados)", self.style_agg["gradients"] == 0, self.style_agg["gradients"])
        self.check("Sem azul/ciano legado (#38bdf8/#6366f1 etc.) em elementos visíveis", self.style_agg["legacyBlue"] == 0, self.style_agg["legacyBlue"])
        self.check("Sem emoji-ícone em navegação/ações", len(self.style_agg["emoji"]) == 0, self.style_agg["emoji"][:5])
        self.check("Alvos de toque ≥44px (exceto links inline de texto)", len(self.style_agg["smallTargets"]) == 0, self.style_agg["smallTargets"][:5])

    # ----------------------------------------------------------- 7. rotas 44
    def run_routes(self):
        print("\n== Navegação pelas 44 rotas antigas (desktop + mobile) ==")
        ctx, page, errs = self.new_ctx(1360, 900, tag="routes")
        rows = []
        mobile_overflow = []
        try:
            self.load_home(page)
            self.seed(page)
            self.wait_search_ready(page)
            for pg in PAGES:
                errs.clear()
                try:
                    if pg in SETUP:
                        page.evaluate(SETUP[pg])
                        page.wait_for_timeout(220)
                    if pg == "book-summary":
                        page.wait_for_timeout(250)
                    page.evaluate("(pg) => { try { goToPage(pg); } catch (e) { window.__sweepErr = String(e); } }", pg)
                    page.wait_for_timeout(ROUTE_WAIT_MS.get(pg, 380))
                    info = page.evaluate(
                        """() => {
                          const v = document.getElementById('view');
                          const t = (v ? v.innerText : '').replace(/\\s+/g, ' ').trim();
                          const h = v ? v.querySelector('h1') : null;
                          return {
                            page: typeof page !== 'undefined' ? page : null,
                            vpage: v ? v.dataset.page : null,
                            len: t.length,
                            h1: h ? h.innerText.replace(/\\s+/g, ' ').trim().slice(0, 80) : '',
                            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                            immersive: document.body.classList.contains('ux-immersive'),
                            sweepErr: window.__sweepErr || null
                          };
                        }"""
                    )
                    page.evaluate("window.__sweepErr = null")
                    info["route"] = pg
                    info["errs"] = list(errs)
                    ok = info["page"] == pg and info["vpage"] == pg and not info["errs"] and not info["sweepErr"] and info["overflow"] <= 1
                    if pg == "reader":
                        ok = ok and info["len"] >= 20
                    else:
                        ok = ok and info["len"] > 30
                    info["ok"] = bool(ok)
                    rows.append(info)
                    if not ok:
                        self.check(f"Rota {pg} renderiza sem erro/overflow", False, info)
                except Exception as e:
                    rows.append({"route": pg, "exception": str(e)[:200], "errs": list(errs)})
                    self.check(f"Rota {pg} renderiza sem erro/overflow", False, str(e)[:160])
            # mobile overflow sweep
            page.set_viewport_size({"width": 375, "height": 812})
            page.wait_for_timeout(300)
            for pg in PAGES:
                errs.clear()
                try:
                    if pg in SETUP:
                        page.evaluate(SETUP[pg])
                        page.wait_for_timeout(160)
                    if pg == "book-summary":
                        page.wait_for_timeout(200)
                    page.evaluate("(pg) => goToPage(pg)", pg)
                    page.wait_for_timeout(ROUTE_WAIT_MS.get(pg, 230))
                    ov = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
                    if ov > 1:
                        mobile_overflow.append({"route": pg, "overflow": ov})
                    if errs:
                        self.check(f"Rota {pg} mobile sem erro de console", False, errs[:2])
                except Exception as e:
                    mobile_overflow.append({"route": pg, "exception": str(e)[:120]})
        finally:
            self.flush_console(errs, "routes")
            ctx.close()
        self.data["routes"] = rows
        self.data["routes_mobile_overflow"] = mobile_overflow
        failed = [r.get("route") for r in rows if not r.get("ok")]
        self.check("44 rotas antigas continuam renderizando (desktop), sem erro de console e sem overflow", len(rows) == 44 and not failed, [r.get("route") for r in failed])
        self.check("44 rotas antigas sem overflow no mobile 375px", len(mobile_overflow) == 0, mobile_overflow[:6])

    # ----------------------------------------------------------- 8. SW/offline
    def run_sw_offline(self):
        print("\n== Service Worker e offline ==")
        expected_root = re.search(r"const VERSION = \"([^\"]+)\"", (ROOT / "sw.js").read_text(encoding="utf-8")).group(1)
        expected_focus = re.search(r"const CACHE_VERSION = \"([^\"]+)\"", (ROOT / "focus" / "sw.js").read_text(encoding="utf-8")).group(1)
        sw = {"expected_root": expected_root, "expected_focus": expected_focus}

        # versão realmente servida (local ou Pages)
        ctx, page, errs = self.new_ctx(1360, 900, tag="sw-fetch")
        try:
            r1 = page.request.get(self.site + "/sw.js?cb=" + str(int(time.time())))
            r2 = page.request.get(self.site + "/focus/sw.js?cb=" + str(int(time.time())))
            served_root = re.search(r"const VERSION = \"([^\"]+)\"", r1.text()).group(1) if r1.ok else f"HTTP {r1.status}"
            served_focus = re.search(r"const CACHE_VERSION = \"([^\"]+)\"", r2.text()).group(1) if r2.ok else f"HTTP {r2.status}"
            sw.update({"served_root": served_root, "served_focus": served_focus})
        finally:
            ctx.close()
        self.check("SW raiz servido na versão esperada (forge-v140)", sw["served_root"] == expected_root, sw["served_root"])
        self.check("SW do Foco servido na versão esperada (forge-v9-0001)", sw["served_focus"] == expected_focus, sw["served_focus"])

        # app offline
        ctx, page, errs = self.new_ctx(1360, 900, tag="sw-app")
        try:
            self.load_home(page)
            reg = page.evaluate(
                """async () => {
                  if (!('serviceWorker' in navigator)) return { supported: false };
                  const reg = await navigator.serviceWorker.ready;
                  return { supported: true, scope: reg.scope, active: reg.active ? reg.active.state : null, script: reg.active ? reg.active.scriptURL : null };
                }"""
            )
            sw["root_registration"] = reg
            cache_info = {}
            for _ in range(30):
                state_info = page.evaluate(
                    """async () => {
                      const reg = await navigator.serviceWorker.ready;
                      const out = { active: reg.active ? reg.active.state : null, caches: {} };
                      for (const n of await caches.keys()) {
                        const c = await caches.open(n);
                        const keys = await c.keys();
                        out.caches[n] = { count: keys.length, hasUx: keys.some(r => r.url.includes('css/forge-ux.css')), hasIndex: keys.some(r => /index\\.html$/.test(r.url)) };
                      }
                      return out;
                    }"""
                )
                cache_info = state_info["caches"]
                reg = dict(reg, active=state_info["active"])
                root_cache = cache_info.get(expected_root + "-cache")
                if reg.get("active") == "activated" and root_cache and root_cache["hasUx"] and root_cache["hasIndex"]:
                    break
                page.wait_for_timeout(400)
            sw["root_registration"] = reg
            sw["root_caches"] = cache_info
            root_cache = cache_info.get(expected_root + "-cache") or {}
            self.check(f"SW raiz: cache {expected_root}-cache contém index e css/forge-ux.css", reg.get("supported") and reg.get("active") == "activated" and root_cache.get("hasUx") and root_cache.get("hasIndex"), root_cache)

            seed = self.seed(page)
            page.evaluate("goToPage('dashboard')")
            page.wait_for_timeout(350)
            ctx.set_offline(True)
            page.reload(wait_until="domcontentloaded", timeout=60000)
            page.wait_for_function("window.__forgeReady === true", timeout=60000)
            page.wait_for_timeout(650)
            off = page.evaluate(
                """() => ({
                  cards: document.querySelectorAll('#fcGrid .fc-card').length,
                  count: (document.getElementById('fcCatalogCount') || {}).textContent,
                  nav: [...document.querySelectorAll('#primaryNav button')].map(b => b.innerText.trim()),
                  done: Storage.get().done.filter(x => x === 'math-0-0' || x === 'math-0-1').length,
                  lastGood: !!localStorage.getItem('forge.study.v10.lastGood'),
                  overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
                })"""
            )
            sw["root_offline"] = off
            self.check("Offline: app recarrega pelo SW com 13 matérias, 4 destinos e progresso intacto", off["cards"] == 13 and off["count"] == "13 matérias · 563 aulas" and off["nav"] == ["Início", "Continuar", "Revisão", "Eu"] and off["done"] == 2 and off["lastGood"] and off["overflow"] <= 1, off)
            ctx.set_offline(False)
        finally:
            self.flush_console(errs, "sw-app")
            ctx.close()

        # foco standalone offline + axe/estilo/alvos/console
        focus_results = {"axe": {}, "style": {}, "console": [], "screens": {}}
        axe_path = find_axe(self.args.axe)
        for device, vw, vh in (("desktop", 1360, 900), ("mobile", 375, 812)):
            for theme in ("light", "dark"):
                ctx, page, errs = self.new_ctx(vw, vh, theme, tag=f"focus-standalone-{device}-{theme}")
                try:
                    page.goto(self.focus_url, wait_until="domcontentloaded", timeout=60000)
                    page.wait_for_timeout(1000)
                    base_info = page.evaluate(
                        """() => {
                          const vis = el => { if (!el) return false; const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 1 && r.height > 1 && s.display !== 'none' && s.visibility !== 'hidden'; };
                          const b = document.body;
                          const cs = getComputedStyle(b);
                          const nav = [...document.querySelectorAll('.bottom-nav .nav-item, .bottom-nav button')].filter(vis).map(x => x.innerText.replace(/\\s+/g, ' ').trim());
                          return {
                            title: document.title, brand: (document.querySelector('.brand-name') || {}).innerText,
                            bg: cs.backgroundColor, color: cs.color, nav,
                            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                            offlineBadge: (document.querySelector('.sync-badge') || {}).innerText,
                            apiBase: typeof ForgeApp !== 'undefined' ? ForgeApp.apiBaseUrl : null
                          };
                        }"""
                    )
                    if not page.evaluate("typeof window.axe !== 'undefined'"):
                        page.add_script_tag(path=axe_path)
                    vs = page.evaluate(AXE_JS)
                    focus_results["axe"][f"{device}-{theme}-hoje"] = vs
                    st = page.evaluate(STYLE_AUDIT_JS)
                    em = page.evaluate(EMOJI_STANDALONE_JS)
                    focus_results["style"][f"{device}-{theme}"] = {
                        "gradients": len(st["badGrad"]), "legacyBlue": len(st["badBlue"]),
                        "smallCount": st["smallCount"], "small": st["small"][:8], "emoji": em,
                    }
                    if device == "mobile" and theme == "light":
                        page.screenshot(path=str(self.out_dir / "foco-app-mobile-light.png"))
                        focus_results["screens"]["foco-app-mobile-light"] = str((self.out_dir / "foco-app-mobile-light.png").relative_to(ROOT)).replace("\\", "/")
                    if device == "mobile" and theme == "dark":
                        page.screenshot(path=str(self.out_dir / "foco-app-mobile-dark.png"))
                    # aba Foco (timer) também em axe
                    try:
                        page.evaluate(
                            "(tab) => { const b = [...document.querySelectorAll('.bottom-nav .nav-item')].find(x => x.innerText.trim() === tab); if (b) b.click(); }",
                            "Foco",
                        )
                        page.wait_for_timeout(450)
                        if not page.evaluate("typeof window.axe !== 'undefined'"):
                            page.add_script_tag(path=axe_path)
                        vs2 = page.evaluate(AXE_JS)
                        focus_results["axe"][f"{device}-{theme}-timer"] = vs2
                        st2 = page.evaluate(STYLE_AUDIT_JS)
                        if st2["smallCount"]:
                            focus_results["style"][f"{device}-{theme}-timer"] = {"smallCount": st2["smallCount"], "small": st2["small"][:8]}
                    except Exception as e:
                        focus_results["axe"][f"{device}-{theme}-timer"] = [{"id": "EXC", "help": str(e)[:120], "nodes": []}]
                    focus_results["console"].append({"ctx": f"{device}-{theme}", "errors": list(errs), "info": base_info})
                finally:
                    if errs:
                        self.console_errors.extend(list(errs))
                    ctx.close()
        # offline foco standalone
        ctx, page, errs = self.new_ctx(1360, 900, tag="sw-focus")
        try:
            page.goto(self.focus_url, wait_until="domcontentloaded", timeout=60000)
            page.wait_for_timeout(1200)
            reg = page.evaluate(
                """async () => {
                  if (!('serviceWorker' in navigator)) return { supported: false };
                  const reg = await navigator.serviceWorker.ready;
                  await new Promise(r => setTimeout(r, 600));
                  return { supported: true, scope: reg.scope, active: reg.active ? reg.active.state : null, script: reg.active ? reg.active.scriptURL : null };
                }"""
            )
            caches_info = {}
            for _ in range(15):
                caches_info = page.evaluate(
                    """async () => {
                      const out = {};
                      for (const n of await caches.keys()) {
                        if (!n.startsWith('forge-v9')) continue;
                        const c = await caches.open(n);
                        const keys = await c.keys();
                        out[n] = { count: keys.length, hasIndex: keys.some(r => /focus\\/index\\.html$/.test(r.url) || /focus\\/$/.test(r.url)) };
                      }
                      return out;
                    }"""
                )
                fc = caches_info.get(expected_focus)
                if fc and fc["hasIndex"]:
                    break
                page.wait_for_timeout(400)
            sw["focus_registration"] = reg
            sw["focus_caches"] = caches_info
            fc = caches_info.get(expected_focus) or {}
            self.check(f"SW do Foco: cache {expected_focus} com index", reg.get("supported") and reg.get("active") == "activated" and fc.get("hasIndex"), fc)
            ctx.set_offline(True)
            page.reload(wait_until="domcontentloaded", timeout=60000)
            page.wait_for_timeout(1200)
            off = page.evaluate(
                """() => ({
                  title: document.title, brand: (document.querySelector('.brand-name') || {}).innerText,
                  navCount: document.querySelectorAll('.bottom-nav .nav-item').length,
                  tab: (document.querySelector('.tab-content:not(.hidden), .tab-content.active') || {}).id || '',
                  overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
                })"""
            )
            sw["focus_offline"] = off
            self.check("Foco standalone: recarrega offline pelo SW", "FORGE" in norm(off["brand"]).upper() and off["navCount"] == 4 and bool(off.get("tab")) and off["overflow"] <= 1, off)
            ctx.set_offline(False)
        finally:
            self.flush_console(errs, "sw-focus")
            ctx.close()

        self.data["sw"] = sw
        self.data["standalone_focus"] = focus_results
        # avalia standalone foco
        focus_axe_total = sum(len(v) for v in focus_results["axe"].values())
        self.data["axe"]["standalone"] = focus_results["axe"]
        self.data["axe"]["total"] = self.data["axe"].get("total", 0) + focus_axe_total
        f_style_bad = sum(v.get("gradients", 0) + v.get("legacyBlue", 0) for v in focus_results["style"].values())
        f_small = sum(v.get("smallCount", 0) for v in focus_results["style"].values())
        f_emoji = [x for v in focus_results["style"].values() for x in v.get("emoji", [])]
        f_console = [e for c in focus_results["console"] for e in c["errors"]]
        self.data["style"]["standalone"] = focus_results["style"]
        if f_emoji:
            self.style_agg["emoji"].extend(f_emoji)
        self.data["style"]["emoji"] = sorted(set(self.style_agg["emoji"]))[:20]
        self.check("axe-core WCAG 2.2 AA: 0 violações no app Foco standalone (8 estados)", focus_axe_total == 0, {k: len(v) for k, v in focus_results["axe"].items() if v})
        self.check("Foco standalone: sem gradientes azul/ciano/roxo e sem emoji-ícone", f_style_bad == 0 and len(f_emoji) == 0, {"bad": f_style_bad, "emoji": f_emoji[:3]})
        self.check("Foco standalone: alvos ≥44px (desktop e mobile)", f_small == 0, focus_results["style"])
        self.check("Foco standalone: console limpo (light/dark, desktop/mobile)", len(f_console) == 0, f_console[:4])
        # re-checa emoji agregado após standalone
        self.data["style"]["emoji"] = sorted(set(self.style_agg["emoji"]))[:20]

    # ------------------------------------------------------------------ final
    def finish(self):
        # console global
        related_console = [e for e in self.console_errors if not e.startswith("[sw-")]
        self.check("Console limpo (nenhum erro JS/rede em navegação, telas, axe, rotas e standalone)", len(related_console) == 0, related_console[:5])
        self.data["console_errors_all"] = self.console_errors[:30]
        passed = sum(1 for c in self.checks if c["ok"])
        failed = [c for c in self.checks if not c["ok"]]
        self.data["summary"] = {"passed": passed, "failed": len(failed), "total": len(self.checks)}
        self.json_path.write_text(json.dumps(self.data, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"\nRESULTADO {self.data['label']}: {passed}/{len(self.checks)} checagens passaram; {len(failed)} falharam.")
        print("JSON:", self.json_path)
        return 0 if not failed else 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default=DEFAULT_BASE)
    ap.add_argument("--label", default="local")
    ap.add_argument("--out", default="docs/premium-proof/ux/depois")
    ap.add_argument("--json", default=None)
    ap.add_argument("--axe", default=None)
    ap.add_argument("--chrome", default=None)
    args = ap.parse_args()
    if not args.json:
        args.json = f"docs/premium-proof/ux/prova-{args.label}.json"
    proof = Proof(args)
    proof.launch()
    try:
        proof.run_click_paths()
        proof.run_nav_inventory()
        proof.run_keyboard_search()
        proof.run_preservation()
        proof.run_screenshots()
        proof.run_axe_style()
        proof.run_routes()
        proof.run_sw_offline()
    finally:
        proof.close()
    return proof.finish()


if __name__ == "__main__":
    sys.exit(main())
