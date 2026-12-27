# -*- coding: utf-8 -*-
"""FORGE — Reorganização Total (imersão): prova automatizada.

Cobre a Seção 1 (defeitos corrigidos), a Seção 2 (arquitetura nova), a Seção 3
(visual/acessibilidade) e a Seção 5 (prova) do prompt
docs/PROMPT-FORGE-REORGANIZACAO-TOTAL-IMERSAO.md.

Uso:
    python tests/forge_reorganizacao_total_proof.py --base http://127.0.0.1:8765 --label local \
        --out docs/premium-proof/reorg/local --json docs/premium-proof/reorg/prova-local.json
    python tests/forge_reorganizacao_total_proof.py \
        --base https://<user>.github.io/<repo> --label live \
        --out docs/premium-proof/reorg/live --json docs/premium-proof/reorg/prova-live.json

Requer Playwright (Python) e Chrome/Chromium. axe-core é localizado via
FORGE_AXE_PATH, tests/vendor/axe.min.js ou caches locais.
"""
import argparse
import glob
import json
import os
import re
import sys
import tempfile
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_BASE = "http://127.0.0.1:8765"
WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
TRACK_ORDER = [
    "mathfund", "math", "c", "linux", "systems", "arch",
    "assembly", "networks", "databases", "software", "cs", "security", "ai",
]
TRACK_NAMES = {
    "mathfund": "Fundamentos de Matemática",
    "math": "Matemática",
    "c": "Linguagem C",
    "linux": "Linux e Terminal",
    "systems": "Sistemas Operacionais",
    "arch": "Arquitetura de Computadores",
    "assembly": "Assembly e Engenharia Reversa",
    "networks": "Redes de Computadores",
    "databases": "Banco de Dados",
    "software": "Engenharia de Software",
    "cs": "Segurança da Informação",
    "security": "Criptografia e Sistemas Confiáveis",
    "ai": "Inteligência Artificial e LLMs",
}
TRACK_LEVELS = {
    "mathfund": "N1", "math": "N1", "software": "N1",
    "c": "N2", "linux": "N2",
    "arch": "N3", "assembly": "N3", "systems": "N3",
    "networks": "N4",
    "databases": "N5", "security": "N5",
    "cs": "N6", "ai": "N7",
}
TABS = ["aulas", "labs", "exercicios", "resumos", "projetos"]
TAB_LABELS = ["Aulas", "Labs", "Exercícios", "Resumos", "Projetos"]
CORE_ROUTES = [
    ("home", "#/"),
    ("continuar", "#/continuar"),
    ("redes", "#/materia/networks"),
    ("redes_labs", "#/materia/networks/labs"),
    ("redes_resumos", "#/materia/networks/resumos"),
    ("redes_projetos", "#/materia/networks/projetos"),
    ("aula", "#/materia/networks/aula/networks-0-0"),
    ("lab", "#/materia/networks/lab/net-encapsulamento"),
    ("revisao", "#/revisao"),
    ("eu", "#/eu"),
    ("busca", "#/"),
]
JARGON_ROUTES = [
    ("home", "#/"), ("continuar", "#/continuar"),
    ("mathfund", "#/materia/mathfund"), ("math", "#/materia/math"),
    ("math_resumos", "#/materia/math/resumos"), ("c", "#/materia/c"),
    ("linux", "#/materia/linux"), ("systems", "#/materia/systems"),
    ("arch", "#/materia/arch"), ("assembly", "#/materia/assembly"),
    ("networks", "#/materia/networks"), ("networks_labs", "#/materia/networks/labs"),
    ("networks_resumos", "#/materia/networks/resumos"),
    ("networks_exercicios", "#/materia/networks/exercicios"),
    ("networks_projetos", "#/materia/networks/projetos"),
    ("databases", "#/materia/databases"), ("software", "#/materia/software"),
    ("cs", "#/materia/cs"), ("security", "#/materia/security"), ("ai", "#/materia/ai"),
    ("aula_redes", "#/materia/networks/aula/networks-0-0"),
    ("aula_redes_ex", "#/materia/networks/aula/networks-0-0?etapa=exercicios"),
    ("aula_math", "#/materia/math/aula/math-0-0"),
    ("aula_linux", "#/materia/linux/aula/linux-0-0"),
    ("lab_redes", "#/materia/networks/lab/net-encapsulamento"),
    ("lab_cyber", "#/materia/cs/lab/cyber-logs"),
    ("lab_linux", "#/materia/linux/lab/linux-permissoes-chmod"),
    ("revisao", "#/revisao"), ("eu", "#/eu"),
    ("trilha13", "#/eu/trilha/13"), ("trilha14", "#/eu/trilha/14"),
    ("resumo_livro", "#/materia/mathfund/resumo/O_Algebrista"),
]
JARGON_PATTERNS = [
    ("codigo_R", r"\bR(?:[4-9]|1[0-2])\b"),
    ("codigo_T", r"\bT(?:1[0-2])\b"),
    ("codigo_P", r"\bP(?:[2459])\b"),
    ("trilha_num", r"Trilha\s+(?:13|14)\b"),
    ("siglas", r"\b(?:MF|LX|RC|BD|ES|SA|AC|AS|CY|SI)\b"),
    ("labDone", r"labDone"),
    ("nextReview", r"mistakes\.nextReview|nextReview"),
    ("TMV", r"\bTMV\b"),
    ("streak", r"\bstreak\b"),
    ("DataURL", r"DataURL|data:image"),
    ("JSON", r"\bJSON\b"),
    ("snapshot", r"snapshot"),
    ("area5", r"ÁREA\s*5|AREA\s*5"),
    ("quadro_branco", r"Quadro branco|quadro branco preto|pen/line/rect"),
    ("rubrica", r"rubrica|Rubrica"),
    ("pendencias", r"6 pendências|pendências"),
    ("dez_exercicios_duplicado", r"10 exercícios.*10 exercícios"),
    ("lab_crypto", r"Laboratório crypto"),
    ("lab_sub_antigo", r"Física, Química e Big-O|Laboratórios —"),
    ("indicadores_honestos", r"Indicadores honestos"),
    ("mapa_dominio", r"Mapa de domínio"),
    ("sem_ocr", r"SEM OCR"),
    ("selo_novo", r"\bNOVO\b"),
    ("palavras_num", r"112\.837"),
    ("khan", r"Khan Academy"),
    ("youtube", r"YouTube|youtu\.be"),
    ("biblioteca_unificada", r"[Bb]iblioteca unificada|Biblioteca rica"),
    ("ingles_dev", r"\b(?:dashboard|settings|backup file|input|output|placeholder|loading|error)\b"),
]

# ------------------------------------------------------------------ JS audits

SNAPSHOT_JS = """() => {
  const R = window.ForgeReorg;
  const out = { order: R.trackOrder, version: R.version, tools: R.tools, extraTracks: R.extraTracks, tracks: {} };
  R.trackOrder.forEach(k => {
    out.tracks[k] = {
      name: R.trackInfo[k].name,
      lessons: R.lessonsOf(k).map(l => ({ id: l.id, title: l.title })),
      labs: R.labsOf(k).map(l => ({ id: l.id, title: l.title })),
      projects: R.projectsOf(k).map(p => ({ idx: String(p.idx), title: p.title })),
      summaries: R.summariesOf(k).map(b => b.slug),
      analyses: R.analysesOf(k).map(b => b.id)
    };
  });
  const sums = new Set(); R.trackOrder.forEach(k => R.summariesOf(k).forEach(b => sums.add(b.slug)));
  const ans = new Set(); R.trackOrder.forEach(k => R.analysesOf(k).forEach(b => ans.add(b.id)));
  const projects = new Set(); R.trackOrder.forEach(k => R.projectsOf(k).forEach(p => projects.add(String(p.idx))));
  const projTrackCount = {}; R.trackOrder.forEach(k => R.projectsOf(k).forEach(p => { projTrackCount[String(p.idx)] = (projTrackCount[String(p.idx)] || 0) + 1; }));
  out.summaryBooks = sums.size; out.analysesMapped = ans.size; out.projectsUnique = projects.size;
  out.allLabs = R.allLabs().length;
  out.stateKeys = Object.keys(window.Storage.get()).sort();
  return out;
}"""

HOME_JS = """() => {
  const view = document.getElementById('view');
  const cards = Array.from(view.querySelectorAll('.rg-track-card'));
  const nav = Array.from(document.querySelectorAll('#primaryNav [data-nav]'));
  const activeNav = nav.filter(b => b.getAttribute('aria-current') === 'page' || b.classList.contains('is-active')).map(b => b.getAttribute('data-nav'));
  return {
    hash: location.hash,
    h1s: Array.from(view.querySelectorAll('h1')).map(h => h.innerText.trim()),
    cards: cards.map(c => ({
      track: c.getAttribute('data-track'),
      name: ((c.querySelector('.rg-track-name, h2, h3') || {}).innerText || '').trim(),
      href: c.getAttribute('href'),
      text: (c.innerText || '').replace(/\\s+/g, ' ').trim()
    })),
    levels: Array.from(view.querySelectorAll('.rg-levels-list li')).map(li => (li.innerText || '').replace(/\\s+/g, ' ').trim()),
    trackText: view.innerText || '',
    searchInputsInView: view.querySelectorAll('input[type=search]').length,
    searchBtn: !!document.getElementById('searchBtn') && !document.getElementById('searchBtn').disabled,
    navLabels: nav.map(b => b.innerText.trim()),
    navActive: activeNav,
    navCount: nav.length
  };
}"""

SUBJECT_AUDIT_JS = """(k) => {
  const view = document.getElementById('view');
  const subject = view.querySelector('.rg-subject');
  const links = Array.from(view.querySelectorAll('a[href]'));
  const internal = links.map(a => a.getAttribute('href') || '').filter(h => h.indexOf('#/materia/') === 0);
  const foreignLinks = Array.from(new Set(internal.filter(h => h.indexOf('#/materia/' + k + '/') !== 0 && h !== '#/materia/' + k)));
  const otherInternal = Array.from(new Set(links.map(a => a.getAttribute('href') || '').filter(h => /^#\\/(materia|trilha|revisao)\\//.test(h) && h.indexOf('#/materia/' + k) !== 0)));
  const tabLinks = Array.from(view.querySelectorAll('.rg-tab')).map(a => ({ label: (a.innerText || '').replace(/\\s+/g, ' ').trim(), href: a.getAttribute('href'), active: a.getAttribute('aria-current') === 'page' || a.classList.contains('is-active') }));
  const navActive = Array.from(document.querySelectorAll('#primaryNav [data-nav]')).filter(b => b.getAttribute('aria-current') === 'page' || b.classList.contains('is-active')).map(b => b.getAttribute('data-nav'));
  return {
    hash: location.hash,
    h1: (view.querySelector('h1') || {}).innerText ? view.querySelector('h1').innerText.trim() : '',
    h1Count: view.querySelectorAll('h1').length,
    subjectAttr: subject ? subject.getAttribute('data-subject') : null,
    lessons: Array.from(view.querySelectorAll('[data-lesson]')).map(e => e.getAttribute('data-lesson')),
    labs: Array.from(view.querySelectorAll('[data-lab]')).map(e => e.getAttribute('data-lab')),
    projects: Array.from(view.querySelectorAll('[data-project]')).map(e => e.getAttribute('data-project')),
    analyses: Array.from(view.querySelectorAll('[data-analysis]')).map(e => e.getAttribute('data-analysis')),
    summaries: Array.from(view.querySelectorAll('[data-summary-book]')).map(e => e.getAttribute('data-summary-book')),
    lessonHrefs: Array.from(view.querySelectorAll('a[href*="/aula/"]')).map(a => a.getAttribute('href')),
    practiceHrefs: Array.from(view.querySelectorAll('.rg-ex-row a[href*="/aula/"]')).map(a => a.getAttribute('href')),
    labHrefs: Array.from(view.querySelectorAll('a[href*="/lab/"]')).map(a => a.getAttribute('href')),
    summaryHrefs: Array.from(view.querySelectorAll('a[href*="/resumo/"]')).map(a => a.getAttribute('href')),
    foreignLinks, otherInternal, tabLinks, navActive,
    emptyHonest: !!view.querySelector('.rg-empty-honest'),
    toolMount: !!view.querySelector('#reorgToolMount, .rg-tools, #moreTools'),
    modules: view.querySelectorAll('details.rg-module').length,
    modulesOpen: view.querySelectorAll('details.rg-module[open]').length,
    deepBadges: Array.from(view.querySelectorAll('.rg-stage')).filter(e => /Aprofundamento/i.test(e.innerText || '')).length,
    text: view.innerText || ''
  };
}"""

LESSON_AUDIT_JS = """() => {
  const view = document.getElementById('view');
  const page = view.querySelector('.rg-lesson-page');
  if (!page) return { missing: true, html: view.innerHTML.slice(0, 200) };
  const links = Array.from(view.querySelectorAll('a[href]')).map(a => a.getAttribute('href') || '');
  const prev = page.querySelector('[data-nav-prev]');
  const next = page.querySelector('[data-nav-next]');
  const navActive = Array.from(document.querySelectorAll('#primaryNav [data-nav]')).filter(b => b.getAttribute('aria-current') === 'page' || b.classList.contains('is-active')).map(b => b.getAttribute('data-nav'));
  return {
    id: page.getAttribute('data-lesson-id'), track: page.getAttribute('data-track'),
    h1Count: view.querySelectorAll('h1').length,
    h1: (page.querySelector('h1') || {}).innerText || '',
    prev: prev ? prev.getAttribute('data-nav-prev') : null,
    prevHref: prev ? prev.getAttribute('href') : null,
    next: next ? next.getAttribute('data-nav-next') : null,
    nextHref: next ? next.getAttribute('href') : null,
    steps: Array.from(page.querySelectorAll('.rg-lesson-step')).map(s => s.id),
    qCount: page.querySelectorAll('#exerciseList fieldset.rg-q').length,
    toolMount: !!view.querySelector('#reorgToolMount, .rg-tools, #moreTools'),
    materialLinks: Array.from(new Set(links.filter(h => h.indexOf('#/materia/') === 0))),
    navActive
  };
}"""

LAB_AUDIT_JS = """() => {
  const view = document.getElementById('view');
  const page = view.querySelector('.rg-lab-page');
  if (!page) return { missing: true, html: view.innerHTML.slice(0, 200) };
  const links = Array.from(view.querySelectorAll('a[href]')).map(a => a.getAttribute('href') || '');
  const navActive = Array.from(document.querySelectorAll('#primaryNav [data-nav]')).filter(b => b.getAttribute('aria-current') === 'page' || b.classList.contains('is-active')).map(b => b.getAttribute('data-nav'));
  return {
    id: page.getAttribute('data-lab-id'), track: page.getAttribute('data-track'),
    h1Count: view.querySelectorAll('h1').length,
    h1: (page.querySelector('h1') || {}).innerText || '',
    sections: ['lab-objective', 'lab-environment', 'lab-steps', 'lab-evidence', 'lab-conclusion'].map(id => !!document.getElementById(id)),
    safety: !!document.getElementById('labEvidenceSafety'),
    evidence: !!document.getElementById('labEvidenceText'),
    toolMount: !!view.querySelector('#reorgToolMount, .rg-tools, #moreTools'),
    materialLinks: Array.from(new Set(links.filter(h => h.indexOf('#/materia/') === 0))),
    navActive
  };
}"""

STYLE_AUDIT_JS = """() => {
  const vis = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 1 && r.height > 1 && s.display !== 'none' && s.visibility !== 'hidden' && Number(s.opacity) > 0.05;
  };
  const normTxt = (el) => (el.innerText || el.getAttribute('aria-label') || '').replace(/\\s+/g, ' ').trim();
  const badGrad = [], badGlass = [], emoji = [], legacyBlue = [];
  const emojiRe = /[\\u{1F000}-\\u{1FAFF}\\u{2600}-\\u{27BF}\\u{FE0F}]/u;
  const legacyBlueRe = /rgb\\(56, 189, 248\\)|rgb\\(59, 130, 246\\)|rgb\\(99, 102, 241\\)|rgb\\(129, 140, 248\\)|rgb\\(14, 165, 233\\)|rgb\\(37, 99, 235\\)/i;
  const all = [...document.querySelectorAll('#view *, header.top *, #bottomNav *, .bottom-nav *, #gsOverlay *')];
  for (const el of all) {
    if (!vis(el)) continue;
    const s = getComputedStyle(el);
    const label = el.id ? ('#' + el.id) : ('.' + String(el.className || '').split(' ').slice(0, 2).join('.'));
    if (/gradient\\(/.test(s.backgroundImage)) badGrad.push(label + ' :: ' + s.backgroundImage.slice(0, 70));
    if (s.backdropFilter && s.backdropFilter !== 'none') badGlass.push(label + ' :: ' + s.backdropFilter);
    const paint = s.color + ' ' + s.backgroundColor + ' ' + s.borderColor;
    if (legacyBlueRe.test(paint)) legacyBlue.push(label + ' :: ' + paint.slice(0, 80));
    if (emojiRe.test(normTxt(el)) && el.matches('button, a, summary, h1, h2, h3, .rg-kicker, .rg-badge, .rg-badge-soft, .rg-badge-done, .rg-badge-next, [role="tab"]')) emoji.push(label + ' :: ' + normTxt(el).slice(0, 40));
  }
  return {
    badGrad: [...new Set(badGrad)].slice(0, 8),
    badGlass: [...new Set(badGlass)].slice(0, 8),
    emoji: [...new Set(emoji)].slice(0, 8),
    legacyBlue: [...new Set(legacyBlue)].slice(0, 8)
  };
}"""

AXE_JS = """async (tags) => {
  const res = await axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] });
  return res.violations.map(v => ({
    id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length,
    sample: v.nodes.slice(0, 2).map(n => (n.target || []).join(' ').slice(0, 100) + ' :: ' + String(n.failureSummary || '').replace(/\\n/g, ' ').slice(0, 160))
  }));
}"""

OVERFLOW_JS = """() => {
  const de = document.documentElement;
  const over = [];
  if (de.scrollWidth > de.clientWidth + 1) {
    document.querySelectorAll('#view *, #gsOverlay *, .top *, #bottomNav *').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.right > de.clientWidth + 1 && r.width > 0) over.push(el.tagName + '.' + (el.className && el.className.baseVal !== undefined ? '' : el.className) + ' right=' + Math.round(r.right));
    });
  }
  return { sw: de.scrollWidth, cw: de.clientWidth, over: over.slice(0, 8) };
}"""

TARGETS_JS = """() => {
  const out = [];
  const els = document.querySelectorAll('#view a, #view button, #view summary, #view select, #view textarea, #view label.rg-option, #view label.rg-check, #view label.rg-switch, #view label.rg-file-label');
  els.forEach(el => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || el.offsetParent === null) return;
    if (el.closest('.rg-lesson-rail') || el.classList.contains('sr-only')) return;
    if (el.matches('input[type=checkbox], input[type=radio]') && el.closest('label')) return;
    if (el.matches('a[href]') && el.closest('.rg-breadcrumb')) return;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    const inline = el.closest('p, li, .rg-muted, .rg-small, .rg-lesson-sub');
    if (el.tagName === 'A' && inline && !el.className) return;
    if (el.classList.contains('skip-link')) return;
    if (r.height < 43.5) out.push({ tag: el.tagName, cls: String(el.className || '').slice(0, 40), txt: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30), h: Math.round(r.height), w: Math.round(r.width) });
  });
  return out.slice(0, 14);
}"""

SEED_JS = """() => {
  const s = Storage.get();
  ['math-0-0', 'math-0-1'].forEach(id => { if (!s.done.includes(id)) s.done.push(id); });
  const today = Storage.isoDay ? Storage.isoDay() : new Date().toISOString().slice(0, 10);
  s.mistakes = Array.isArray(s.mistakes) ? s.mistakes : [];
  const add = (q, a, lesson) => {
    if (!s.mistakes.some(m => m && m.question === q)) {
      s.mistakes.push({ lesson, track: 'math', question: q, answer: a, nextReview: today, createdAt: new Date().toISOString(), category: 'E3' });
    }
  };
  add('Quanto é 7 × 8?', '56', 'math-0-0');
  add('Qual é a derivada de x²?', '2x', 'math-0-1');
  if (!s.xp) s.xp = 77;
  Storage.save();
  return {
    done: s.done.length, mistakes: s.mistakes.length, xp: Number(s.xp) || 0,
    keys: Object.keys(localStorage).filter(k => k.startsWith('forge.study.')).sort(),
    rawKeys: Object.keys(localStorage).sort()
  };
}"""


def norm(value):
    return re.sub(r"\s+", " ", str(value or "")).strip()


def find_chrome(explicit=None):
    candidates = [
        explicit, os.environ.get("FORGE_CHROME"), os.environ.get("PLAYWRIGHT_CHROME"),
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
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
        self.out_dir = Path(args.out)
        if not self.out_dir.is_absolute():
            self.out_dir = ROOT / self.out_dir
        self.out_dir.mkdir(parents=True, exist_ok=True)
        self.json_path = Path(args.json)
        if not self.json_path.is_absolute():
            self.json_path = ROOT / self.json_path
        self.json_path.parent.mkdir(parents=True, exist_ok=True)
        self.checks = []
        self.console_errors = []
        self.data = {
            "label": args.label, "base": self.home_url,
            "capturedAt": time.strftime("%Y-%m-%dT%H:%M:%S"),
            "counts": {}, "home": {}, "isolation": {}, "clicks": {},
            "lesson": {}, "lab": {}, "review": {}, "eu": {}, "search": {},
            "content": {}, "responsive": {"overflow": {}, "targets": {}, "axe": {"runs": 0, "violations": []}},
            "style": {"badGrad": [], "badGlass": [], "emoji": [], "legacyBlue": []},
            "sw": {}, "consoleErrors": [], "checks": self.checks,
        }
        self.browser = None
        self.pw = None
        self.chrome = None
        self.axe_path = None
        self.console_errors_local = []

    # ------------------------------------------------------------------ infra
    def check(self, name, ok, detail=None):
        ok = bool(ok)
        entry = {"name": name, "ok": ok}
        if detail is not None:
            entry["detail"] = detail if isinstance(detail, (str, int, float, bool)) else json.dumps(detail, ensure_ascii=False)[:900]
        self.checks.append(entry)
        print(("PASS " if ok else "FAIL ") + name + ("" if ok else " :: " + str(entry.get("detail", ""))[:600]))
        return ok

    def info(self, key, value):
        self.data[key] = value

    def add_console_error(self, where, text):
        heapq = {"where": where, "text": str(text)[:400]}
        if len(self.console_errors) < 100:
            self.console_errors.append(heapq)

    def watch(self, page, where):
        def on_console(m):
            if m.type == "error":
                self.add_console_error(where, m.text)
        def on_pageerror(e):
            self.add_console_error(where, "pageerror: " + str(e))
        page.on("console", on_console)
        page.on("pageerror", on_pageerror)

    def new_page(self, viewport=(1360, 900), theme=None, where="ctx", init_ready=True):
        ctx = self.browser.new_context(viewport={"width": viewport[0], "height": viewport[1]}, locale="pt-BR")
        page = ctx.new_page()
        self.watch(page, where)
        page.goto(self.home_url + "#/", wait_until="domcontentloaded")
        page.wait_for_function("window.__forgeReady === true", timeout=90000)
        page.wait_for_timeout(500)
        if theme:
            page.evaluate("(th) => { try { Storage.setTheme(th); } catch (e) { document.documentElement.dataset.theme = th; } }", theme)
            page.wait_for_timeout(200)
        return ctx, page

    def goto(self, page, route, ms=400, wait_selector=None):
        page.goto(self.home_url + route, wait_until="domcontentloaded")
        page.wait_for_function("window.__forgeReady === true", timeout=90000)
        if wait_selector:
            page.wait_for_selector(wait_selector, timeout=9000)
        page.wait_for_timeout(ms)

    def hash_to(self, page, route, ms=380, wait_selector=None):
        page.evaluate("(h) => { location.hash = h; }", route)
        if wait_selector:
            page.wait_for_selector(wait_selector, timeout=8000)
        page.wait_for_timeout(ms)

    def axe_run(self, page):
        page.add_script_tag(path=self.axe_path)
        return page.evaluate(AXE_JS, WCAG_TAGS)

    # ------------------------------------------------------------------ static
    def static_checks(self):
        print("\n== checagens estáticas ==")
        idx = (ROOT / "index.html").read_text(encoding="utf-8")
        sw = (ROOT / "sw.js").read_text(encoding="utf-8")
        rg = (ROOT / "js" / "reorg.js").read_text(encoding="utf-8")
        css = (ROOT / "css" / "forge-reorg.css").read_text(encoding="utf-8")

        self.check("estático: js/reorg.js e css/forge-reorg.css existem", (ROOT / "js" / "reorg.js").is_file() and (ROOT / "css" / "forge-reorg.css").is_file())
        css_ux = idx.find('href="css/forge-ux.css"')
        css_rg = idx.find('href="css/forge-reorg.css"')
        self.check("estático: forge-reorg.css carregado depois de forge-ux.css", css_ux != -1 and css_rg != -1 and css_rg > css_ux, (css_ux, css_rg))
        app_js = idx.find('src="js/app.js"')
        rg_js = idx.find('src="js/reorg.js"')
        close_body = idx.rfind("</body>")
        self.check("estático: reorg.js defer depois de app.js e antes de </body>", app_js != -1 and rg_js > app_js and rg_js < close_body and 'defer src="js/reorg.js"' in idx, (app_js, rg_js, close_body))
        for dest, label in (("materias", "Matérias"), ("continue", "Continuar"), ("review", "Revisão"), ("eu", "Eu")):
            self.check("estático: nav topo tem " + label, 'data-nav="' + dest + '"' in idx and (label in idx))
        self.check("estático: uma única busca global (searchBtn sem disabled/onclick)", idx.count('id="searchBtn"') == 1 and not re.search(r'<button[^>]*id="searchBtn"[^>]*\sdisabled', idx) and not re.search(r'<button[^>]*id="searchBtn"[^>]*onclick=', idx))
        ver = re.search(r'VERSION\s*=\s*["\']([^"\']+)["\']', sw)
        self.check("estático: sw.js com versão nova (>= forge-v141)", bool(ver and re.match(r"forge-v1(4[1-9]|[5-9]\d)", ver.group(1))), ver.group(1) if ver else None)
        self.check("estático: sw.js inclui css/forge-reorg.css e js/reorg.js no APP_SHELL", '"./css/forge-reorg.css"' in sw and '"./js/reorg.js"' in sw)
        nav_branch = sw[sw.find('if (req.mode === "navigate")'): sw.find('if (req.mode === "navigate")') + 700] if 'if (req.mode === "navigate")' in sw else ""
        self.check("estático: sw.js network-first na navegação (revalidate usa fetch antes do cache)", "revalidate(req" in nav_branch and "return fetch(req)" in sw and sw.find("return fetch(req)") < sw.find("caches.match(cacheKey || req)"))
        self.check("estático: reorg.js usa America/Sao_Paulo nas datas", rg.count("America/Sao_Paulo") >= 2)
        self.check("estático: reorg.js sem fetch/XHR/backend/pagamento/contas", not re.search(r"fetch\(|XMLHttpRequest|stripe|checkout|supabase|firebase|axios|/login|/signup", rg, re.I))
        self.check("estático: CSS sem gradiente funcional", "linear-gradient(" not in css and "radial-gradient(" not in css and "conic-gradient(" not in css)
        self.check("estático: CSS cobre foco visível, alto contraste e reduced-motion", ":focus-visible" in css and "prefers-reduced-motion" in css and "high-contrast" in css)
        css_nocomment = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
        bf_vals = re.findall(r"backdrop-filter\s*:\s*([^;]+)", css_nocomment)
        self.check("estático: CSS sem glass/glow/neon (backdrop-filter só none)", all(v.strip().startswith("none") for v in bf_vals) and "text-shadow" not in css_nocomment, bf_vals[:4])
        self.info("content", {"reorgLines": len(rg.splitlines()), "cssLines": len(css.splitlines()), "swVersion": ver.group(1) if ver else "", "shaReorg": __import__("hashlib").sha256(rg.encode("utf-8")).hexdigest()[:16], "shaCss": __import__("hashlib").sha256(css.encode("utf-8")).hexdigest()[:16]})

    # ------------------------------------------------------------------ fresh core
    def run_core_screens(self):
        print("\n== home, continuar, revisão vazia, matéria, telas antigas ==")
        ctx, page = self.new_page(where="core")
        try:
            snap = page.evaluate(SNAPSHOT_JS)
            order = snap["order"]
            tracks = snap["tracks"]
            tot_lessons = sum(len(tracks[k]["lessons"]) for k in order)
            tot_labs = sum(len(tracks[k]["labs"]) for k in order)
            all_lab_ids = [l["id"] for k in order for l in tracks[k]["labs"]]
            self.check("13 matérias na ordem canônica", order == TRACK_ORDER, order)
            self.check("contadores: 13 matérias / 563 aulas / 67 laboratórios", len(order) == 13 and tot_lessons == 563 and tot_labs == 67, (len(order), tot_lessons, tot_labs))
            self.check("67 labs únicos (zero repetição entre matérias)", len(all_lab_ids) == len(set(all_lab_ids)) and len(all_lab_ids) == 67, len(all_lab_ids) - len(set(all_lab_ids)))
            self.check("nomes pt-BR das 13 matérias", all(tracks[k]["name"] == TRACK_NAMES[k] for k in order), {k: tracks[k]["name"] for k in order})
            self.check("projetos: 12 únicos, sem duplicatas internas por matéria", snap["projectsUnique"] == 12 and all(len(set(p["idx"] for p in tracks[k]["projects"])) == len(tracks[k]["projects"]) and len(set(p["title"] for p in tracks[k]["projects"])) == len(tracks[k]["projects"]) for k in order), {k: tracks[k]["projects"] for k in order if tracks[k]["projects"]})
            self.check("ForgeReorg expõe 10 ferramentas em 3 grupos", sum(len(g["tools"]) for g in snap["tools"]) == 10 and [g["label"] for g in snap["tools"]] == ["Estudar", "Praticar", "Acompanhar"], snap["tools"])
            self.info("counts", {"tracks": len(order), "lessons": tot_lessons, "labs": tot_labs, "summaryBooks": snap["summaryBooks"], "analysesMapped": snap["analysesMapped"], "projectsUnique": snap["projectsUnique"]})
            self.info("tracksOrder", order)

            # ---- home ----
            home = page.evaluate(HOME_JS)
            self.check("home: URL real #/ e um único h1", home["hash"] == "#/" and len(home["h1s"]) == 1 and home["h1s"][0] != "", (home["hash"], home["h1s"]))
            self.check("home: 13 cards na ordem canônica com href de matéria", [c["track"] for c in home["cards"]] == TRACK_ORDER and all(c["href"] == "#/materia/" + c["track"] for c in home["cards"]), [(c["track"], c["href"]) for c in home["cards"][:3]])
            self.check("home: 13 cards com nomes pt-BR", all(home["cards"][i]["name"] == TRACK_NAMES[TRACK_ORDER[i]] for i in range(13)), [c["name"] for c in home["cards"]])
            ht = home["trackText"]
            self.check("home: contadores visíveis 13 matérias · 563 aulas · 67 laboratórios", "13 matérias · 563 aulas · 67 laboratórios" in ht)
            self.check("home: legenda única N1–N8 visível", len(home["levels"]) == 8 and all(n in " ".join(home["levels"]) for n in ["N1", "N2", "N3", "N4", "N5", "N6", "N7", "N8"]) and "Uma única escala (N1 a N8)" in ht, home["levels"])
            self.check("home: ordem das 13 explicada", "A ordem segue a trilha de aprendizado" in ht and all(("ETAPA %d DE 13" % (i + 1)) in home["cards"][i]["text"] for i in range(13)))
            self.check("home: pares parecidos explicados (Matemática, SO/Arquitetura, Segurança/Criptografia)", ht.count("Par parecido:") >= 6 and "Fundamentos de Matemática é a base escolar" in ht and "Sistemas Operacionais cuida do software" in ht and "Segurança da Informação é a trilha defensiva" in ht)
            self.check("home: 0% honesto (hero de início, sem 'Retomar' falso)", "Você ainda não concluiu nenhuma aula" in ht and "Retomar agora" not in ht and all("0% · 0 de " in c["text"] for c in home["cards"]), home["h1s"])
            self.check("home: uma única busca (nenhum input de busca na view; botão global ativo)", home["searchInputsInView"] == 0 and home["searchBtn"], home["searchInputsInView"])
            self.check("home: nav topo com 4 destinos e ativo em Matérias", home["navLabels"] == ["Matérias", "Continuar", "Revisão", "Eu"] and home["navActive"] == ["materias"], (home["navLabels"], home["navActive"]))

            # ---- continuar vazio ----
            self.hash_to(page, "#/continuar", 450)
            cont = page.evaluate("""() => ({
              h1: (document.querySelector('#view h1')||{}).innerText || '',
              text: document.getElementById('view').innerText || '',
              nextCard: !!document.querySelector('.rg-next-card'),
              nav: Array.from(document.querySelectorAll('#primaryNav [data-nav]')).filter(b => b.getAttribute('aria-current') === 'page' || b.classList.contains('is-active')).map(b => b.getAttribute('data-nav')),
              h1Count: document.querySelectorAll('#view h1').length
            })""")
            self.check("continuar 0%: honesto, sem cartão de retomada falso", "Você ainda não começou nenhuma matéria" in cont["text"] and "nada de “retomar”" in cont["text"] and not cont["nextCard"] and cont["nav"] == ["continue"] and cont["h1Count"] == 1, cont["h1"])
            self.check("continuar 0%: leva à primeira aula de Fundamentos de Matemática", "#/materia/mathfund/aula/mathfund-0-0" in page.evaluate("Array.from(document.querySelectorAll('#view a[href]')).map(a=>a.getAttribute('href')).join(' ')"))

            # ---- revisão vazia ----
            self.hash_to(page, "#/revisao", 450)
            rev0 = page.evaluate("""() => ({
              h1: (document.querySelector('#view h1')||{}).innerText || '',
              text: document.getElementById('view').innerText || '',
              cards: document.querySelectorAll('.rg-review-card').length,
              rates: document.querySelectorAll('.rg-rate-group').length,
              metric: document.querySelectorAll('.rg-review-metric').length,
              nav: Array.from(document.querySelectorAll('#primaryNav [data-nav]')).filter(b => b.getAttribute('aria-current') === 'page' || b.classList.contains('is-active')).map(b => b.getAttribute('data-nav')),
              h1Count: document.querySelectorAll('#view h1').length
            })""")
            self.check("revisão 0%: vazia honesta (sem cards, sem notas, sem métrica inflada)", "Você ainda não tem nada para revisar" in rev0["text"] and rev0["cards"] == 0 and rev0["rates"] == 0 and rev0["metric"] == 0 and rev0["nav"] == ["review"] and rev0["h1Count"] == 1, rev0["h1"])

            # ---- Eu (estado 0) ----
            self.hash_to(page, "#/eu", 450)
            eu0 = page.evaluate("""() => ({
              h1: (document.querySelector('#view h1')||{}).innerText || '',
              h1Count: document.querySelectorAll('#view h1').length,
              text: document.getElementById('view').innerText || '',
              nav: Array.from(document.querySelectorAll('#primaryNav [data-nav]')).filter(b => b.getAttribute('aria-current') === 'page' || b.classList.contains('is-active')).map(b => b.getAttribute('data-nav')),
              pw: document.querySelectorAll('#view input[type=password], #view form[action]').length
            })""")
            self.check("Eu: h1 único, nav ativo correto, sem login/pagamento", eu0["h1Count"] == 1 and eu0["nav"] == ["eu"] and eu0["pw"] == 0 and "sem conta e sem pagamento" in eu0["text"], (eu0["h1"], eu0["nav"], eu0["pw"]))

            # ---- matéria Redes: abas, módulos colapsáveis, busca, aprofundamento ----
            self.hash_to(page, "#/materia/networks", 500, '.rg-subject[data-subject="networks"]')
            red = page.evaluate(SUBJECT_AUDIT_JS, "networks")
            self.check("Redes: h1 único e isolada na própria matéria", red["h1"] == "Redes de Computadores" and red["h1Count"] == 1 and red["subjectAttr"] == "networks" and red["foreignLinks"] == [] and red["otherInternal"] == [], red["h1"])
            self.check("Redes: abas Aulas|Labs|Exercícios|Resumos|Projetos com URL própria", [t["label"].split(" ")[0] for t in red["tabLinks"]] == TAB_LABELS and [t["href"] for t in red["tabLinks"]] == ["#/materia/networks", "#/materia/networks/labs", "#/materia/networks/exercicios", "#/materia/networks/resumos", "#/materia/networks/projetos"] and red["tabLinks"][0]["active"], red["tabLinks"])
            self.check("Redes: 11 módulos colapsáveis (só 1 aberto por padrão) e Aprofundamento sinalizado", red["modules"] == 11 and red["modulesOpen"] == 1 and red["deepBadges"] >= 1 and "Aprofundamento" in red["text"], (red["modules"], red["modulesOpen"], red["deepBadges"]))
            page.fill("#lessonFilter", "ipv6")
            page.wait_for_timeout(350)
            filt = page.evaluate("""() => {
              const visLi = Array.from(document.querySelectorAll('.rg-subject details.rg-module li')).filter(li => !li.hidden);
              return { count: (document.getElementById('lessonFilterCount')||{}).innerText || '', vis: visLi.length, bad: visLi.filter(li => !/ipv6/i.test(li.innerText)).slice(0, 2).map(li => li.innerText.slice(0, 50)) };
            }""")
            self.check("Redes: busca de aulas filtra e mostra contagem", filt["vis"] > 0 and "/" not in filt["count"] and "aulas encontradas" in filt["count"] and filt["bad"] == [], filt)
            page.fill("#lessonFilter", "")
            page.wait_for_timeout(250)

            # ---- Redes / Resumos: fontes honestas, sem botões duplicados ----
            self.hash_to(page, "#/materia/networks/resumos", 450)
            res = page.evaluate("""() => {
              const view = document.getElementById('view');
              const links = Array.from(view.querySelectorAll('a[href]'));
              const ext = links.filter(a => /^https?:/.test(a.getAttribute('href') || ''));
              const counts = {};
              ext.forEach(a => { const k = (a.innerText || '').trim() + '|' + a.getAttribute('href'); counts[k] = (counts[k] || 0) + 1; });
              const duplicateHrefs = {};
              ext.forEach(a => { const h = a.getAttribute('href'); duplicateHrefs[h] = (duplicateHrefs[h] || 0) + 1; });
              return {
                text: view.innerText || '',
                analyses: view.querySelectorAll('.rg-analysis').length,
                summaryLinks: view.querySelectorAll('a[href*="/resumo/"]').length,
                extCount: ext.length,
                extUnique: new Set(ext.map(a => a.getAttribute('href'))).size,
                dupLabels: Object.entries(counts).filter(([k, v]) => v > 1),
                dupHrefs: Object.entries(duplicateHrefs).filter(([k, v]) => v > 1),
                blank: ext.every(a => a.getAttribute('target') === '_blank' && /noopener/.test(a.getAttribute('rel') || '')),
                tabActive: Array.from(view.querySelectorAll('.rg-tab.is-active')).map(a => a.innerText.replace(/\\s+/g, ' ').trim()),
                hasGuide: /Guia do Administrador de Rede Linux/.test(view.innerText || ''),
                scred: Array.from(view.querySelectorAll('.rg-tab')).filter(a => /Resumos/i.test(a.innerText)).length
              };
            }""")
            self.check("Redes/Resumos: fontes externas honestas (não são resumos), com guia + RFCs", "fontes externas" in res["text"] and "não como resumos" in res["text"] and res["analyses"] == 0 and res["summaryLinks"] == 0 and res["hasGuide"], res["text"][:150])
            self.check("Redes/Resumos: sem links/botões externos duplicados e todos abrem em nova aba com noopener", res["dupLabels"] == [] and res["dupHrefs"] == [] and res["blank"] and res["extCount"] >= 9 and res["extUnique"] == res["extCount"], {"n": res["extCount"], "dup": res["dupHrefs"], "lbl": res["dupLabels"]})
            self.check("Redes/Resumos: só uma aba Resumos (sem botões 'Livros' duplicados)", res["scred"] == 1 and [t.strip() for t in res["tabActive"]] == ["Resumos 23"], res["tabActive"])

            # ---- Projetos: sem códigos/duplicatas ----
            self.hash_to(page, "#/materia/networks/projetos", 450)
            proj = page.evaluate("""() => {
              const view = document.getElementById('view');
              return {
                titles: Array.from(view.querySelectorAll('.rg-project-title, .rg-proj-title, [data-project] h3')).map(e => e.innerText.trim()),
                projects: Array.from(view.querySelectorAll('[data-project]')).map(e => e.getAttribute('data-project')),
                text: view.innerText || ''
              };
            }""")
            self.check("Redes/Projetos: projetos da matéria sem duplicatas e sem códigos internos", len(proj["projects"]) == 2 and len(set(proj["projects"])) == 2 and not re.search(r"\bP[2459]\b|Integrador 4", proj["text"]), proj)

            # ---- URLs erradas / notfound / telas antigas ----
            self.hash_to(page, "#/materia/math/lab/cyber-logs", 500)
            nf1 = page.evaluate("() => ({ notFound: !!document.querySelector('#view .rg-notfound'), text: document.getElementById('view').innerText || '' })")
            self.check("lab de outra matéria na URL errada não abre (não encontrado)", nf1["notFound"] and "não encontrad" in nf1["text"].lower(), nf1["text"][:120])
            self.hash_to(page, "#/materia/linux/aula/networks-0-0", 500)
            nf2 = page.evaluate("() => ({ notFound: !!document.querySelector('#view .rg-notfound'), text: document.getElementById('view').innerText || '' })")
            self.check("aula de outra matéria na URL errada não abre (não encontrado)", nf2["notFound"], nf2["text"][:120])
            self.goto(page, "#/lab", 500)
            nf3 = page.evaluate("() => ({ hash: location.hash, notFound: !!document.querySelector('#view .rg-notfound'), text: document.getElementById('view').innerText || '', homeLink: !!document.querySelector('#view a[href=\"#/\"]'), legacy: !!document.querySelector('#view .lab-tool, #view #logicSimRoot') })")
            self.check("rota antiga #/lab morre: não encontrado com link 'Ver matérias' (sem página geral de labs)", nf3["notFound"] and nf3["homeLink"] and not nf3["legacy"] and "Ver matérias" in nf3["text"], nf3["text"][:120])
            self.goto(page, "#/nao-existe", 450)
            nf4 = page.evaluate("() => ({ notFound: !!document.querySelector('#view .rg-notfound'), text: document.getElementById('view').innerText || '' })")
            self.check("hash desconhecido mostra página não encontrada", nf4["notFound"] and "Página não encontrada" in nf4["text"], nf4["text"][:120])

            # legacy goToPage: mortas caem no início; destinos novos funcionam
            self.goto(page, "#/", 350)
            dead = ["lab", "labs10", "crypto", "catalog", "library", "richlib", "books", "summaries", "projects", "projects10", "domain", "graph", "whiteboard", "tracks", "adaptive", "mastery10", "spec", "porque", "protocol", "flix", "deep-lesson"]
            dead_results = {}
            for key in dead:
                page.evaluate("(k) => { location.hash = '#/'; }", key)
                page.wait_for_timeout(120)
                page.evaluate("(k) => { try { goToPage(k); } catch (e) {} }", key)
                page.wait_for_timeout(180)
                dead_results[key] = page.evaluate("location.hash")
            bad_dead = {k: v for k, v in dead_results.items() if v != "#/"}
            self.check("telas antigas (lab geral, catálogo, biblioteca, projetos, mapa, quadro etc.) morrem e caem em #/", bad_dead == {}, bad_dead)
            legacy_map = {}
            for key, route in (("continue", "#/continuar"), ("review", "#/revisao"), ("settings", "#/eu"), ("trilha13", "#/eu/trilha/13"), ("trilha14", "#/eu/trilha/14"), ("study", "#/eu/ferramenta/study")):
                page.evaluate("() => { location.hash = '#/'; }")
                page.wait_for_timeout(120)
                page.evaluate("(k) => goToPage(k)", key)
                page.wait_for_timeout(260)
                legacy_map[key] = page.evaluate("location.hash")
            bad_legacy = {k: (legacy_map.get(k), v) for k, v in (("continue", "#/continuar"), ("review", "#/revisao"), ("settings", "#/eu"), ("trilha13", "#/eu/trilha/13"), ("trilha14", "#/eu/trilha/14"), ("study", "#/eu/ferramenta/study")) if legacy_map.get(k) != v}
            self.check("goToPage legado mapeia destinos novos (Continuar/Revisão/Eu/trilhas/ferramenta)", bad_legacy == {}, bad_legacy)
            self.info("home", {"cards": len(home["cards"]), "levels": len(home["levels"]), "navActive": home["navActive"]})
        finally:
            ctx.close()

    # ------------------------------------------------------------------ isolation
    def run_isolation(self):
        print("\n== isolamento das 13 matérias (5 abas, 563 aulas, 67 labs, 13 resumos) ==")
        ctx, page = self.new_page(where="isolation")
        try:
            snap = page.evaluate(SNAPSHOT_JS)
            order = snap["order"]
            tracks = snap["tracks"]
            iso = {"tabs": 0, "lessons": 0, "labs": 0, "summaries": 0, "problems": []}
            for k in order:
                t = tracks[k]
                exp_lessons = [l["id"] for l in t["lessons"]]
                exp_labs = [l["id"] for l in t["labs"]]
                exp_projects = sorted(set(str(p["idx"]) for p in t["projects"]))
                exp_analyses = t["analyses"]
                tab_problems = []
                for tab in TABS:
                    route = "#/materia/" + k + ("/" + tab if tab != "aulas" else "")
                    active_href = route
                    page.evaluate("(h) => { location.hash = h; }", route)
                    try:
                        page.wait_for_function(
                            "(a) => { const s = document.querySelector('.rg-subject[data-subject=\"' + a.k + '\"]'); if (!s) return false; const t = s.querySelector('.rg-tab.is-active'); return t && t.getAttribute('href') === a.href; }",
                            arg={"k": k, "href": active_href}, timeout=6000)
                    except Exception:
                        tab_problems.append((tab, "não renderizou aba ativa"))
                        continue
                    page.wait_for_timeout(120)
                    a = page.evaluate(SUBJECT_AUDIT_JS, k)
                    iso["tabs"] += 1
                    exp_hrefs = ["#/materia/" + k, "#/materia/" + k + "/labs", "#/materia/" + k + "/exercicios", "#/materia/" + k + "/resumos", "#/materia/" + k + "/projetos"]
                    tab_hrefs = [x["href"] for x in a["tabLinks"]]
                    active = [x["href"] for x in a["tabLinks"] if x["active"]]
                    base_ok = (a["subjectAttr"] == k and a["foreignLinks"] == [] and a["otherInternal"] == [] and not a["toolMount"] and a["h1Count"] == 1 and a["navActive"] == ["materias"])
                    tabs_ok = (len(a["tabLinks"]) == 5 and tab_hrefs == exp_hrefs and active == [active_href] and [x["label"].split(" ")[0] for x in a["tabLinks"]] == TAB_LABELS)
                    if not base_ok:
                        tab_problems.append((tab, "isolamento", {"foreign": a["foreignLinks"], "other": a["otherInternal"], "tools": a["toolMount"], "h1": a["h1Count"], "nav": a["navActive"]}))
                    if not tabs_ok:
                        tab_problems.append((tab, "abas", {"hrefs": tab_hrefs, "active": active}))
                    if tab == "aulas":
                        if a["h1"] != TRACK_NAMES[k]:
                            tab_problems.append((tab, "h1", a["h1"]))
                        if sorted(a["lessons"]) != sorted(exp_lessons):
                            tab_problems.append((tab, "aulas", {"got": len(a["lessons"]), "exp": len(exp_lessons)}))
                        if a["labs"] or a["projects"] or a["summaries"] or a["analyses"]:
                            tab_problems.append((tab, "conteúdo de outra aba"))
                        bad = [h for h in a["lessonHrefs"] if not h.startswith("#/materia/" + k + "/aula/")]
                        if bad:
                            tab_problems.append((tab, "links de aula", bad[:3]))
                        if a["emptyHonest"]:
                            tab_problems.append((tab, "vazio inesperado"))
                    elif tab == "labs":
                        if sorted(a["labs"]) != sorted(exp_labs):
                            tab_problems.append((tab, "labs", {"got": a["labs"], "exp": exp_labs}))
                        bad = [h for h in a["labHrefs"] if not h.startswith("#/materia/" + k + "/lab/")]
                        if bad:
                            tab_problems.append((tab, "links de lab", bad[:3]))
                        if not exp_labs and not a["emptyHonest"]:
                            tab_problems.append((tab, "sem estado vazio honesto"))
                        if a["lessons"] or a["projects"]:
                            tab_problems.append((tab, "conteúdo de outra aba"))
                    elif tab == "exercicios":
                        if sorted(a["lessons"]) != sorted(exp_lessons):
                            tab_problems.append((tab, "exercicios", {"got": len(a["lessons"]), "exp": len(exp_lessons)}))
                        bad = [h for h in a["practiceHrefs"] if not (h.startswith("#/materia/" + k + "/aula/") and "etapa=exercicios" in h)]
                        if bad or len(a["practiceHrefs"]) != len(exp_lessons):
                            tab_problems.append((tab, "links de prática", {"bad": bad[:3], "got": len(a["practiceHrefs"]), "exp": len(exp_lessons)}))
                        if a["labs"] or a["projects"]:
                            tab_problems.append((tab, "conteúdo de outra aba"))
                    elif tab == "resumos":
                        if sorted(a["analyses"]) != sorted(exp_analyses):
                            tab_problems.append((tab, "analises", {"got": a["analyses"], "exp": exp_analyses}))
                        bad = [h for h in a["summaryHrefs"] if not h.startswith("#/materia/" + k + "/resumo/")]
                        if bad:
                            tab_problems.append((tab, "links de resumo", bad[:3]))
                        if a["lessons"] or a["labs"] or a["projects"]:
                            tab_problems.append((tab, "conteúdo de outra aba"))
                        if not t["summaries"] and not exp_analyses and not a["emptyHonest"] and "fontes" not in a["text"]:
                            tab_problems.append((tab, "sem aviso honesto"))
                    elif tab == "projetos":
                        if sorted(set(a["projects"])) != exp_projects:
                            tab_problems.append((tab, "projetos", {"got": a["projects"], "exp": exp_projects}))
                        if not exp_projects and not a["emptyHonest"]:
                            tab_problems.append((tab, "sem estado vazio honesto"))
                        if a["lessons"] or a["labs"]:
                            tab_problems.append((tab, "conteúdo de outra aba"))
                self.check(f"{k}: 5 abas isoladas, URLs próprias, aba ativa correta e sem ferramentas globais", tab_problems == [], tab_problems[:6])
                if tab_problems:
                    iso["problems"].append({"track": k, "problems": tab_problems[:8]})

            # ---- 563 aulas: render + prev/next só da matéria ----
            lesson_fail = []
            n_lessons = 0
            for k in order:
                ls = tracks[k]["lessons"]
                for i, l in enumerate(ls):
                    lid = l["id"]
                    n_lessons += 1
                    page.evaluate("(h) => { location.hash = h; }", "#/materia/" + k + "/aula/" + lid)
                    try:
                        page.wait_for_selector('.rg-lesson-page[data-lesson-id="' + lid + '"]', timeout=6000)
                    except Exception:
                        lesson_fail.append((lid, "não renderizou"))
                        continue
                    a = page.evaluate(LESSON_AUDIT_JS)
                    exp_prev = ls[i - 1]["id"] if i > 0 else ""
                    exp_next = ls[i + 1]["id"] if i < len(ls) - 1 else ""
                    problems = []
                    if a.get("missing"):
                        problems.append("missing")
                    else:
                        if a["track"] != k or a["id"] != lid:
                            problems.append("track/id")
                        if a["h1"] != l["title"] or a["h1Count"] != 1:
                            problems.append("h1")
                        if (a["prev"] or "") != exp_prev:
                            problems.append("prev=" + repr(a["prev"]) + " exp=" + repr(exp_prev))
                        if (a["next"] or "") != exp_next:
                            problems.append("next=" + repr(a["next"]) + " exp=" + repr(exp_next))
                        if a["prev"] and not a["prevHref"].startswith("#/materia/" + k + "/aula/"):
                            problems.append("prevHref")
                        if a["next"] and not a["nextHref"].startswith("#/materia/" + k + "/aula/"):
                            problems.append("nextHref")
                        if not a["prev"] and a["prevHref"] != "#/materia/" + k:
                            problems.append("inicioHref=" + str(a["prevHref"]))
                        if not a["next"] and a["nextHref"] != "#/materia/" + k:
                            problems.append("fimHref=" + str(a["nextHref"]))
                        badlinks = [h for h in a["materialLinks"] if not h.startswith("#/materia/" + k + "/") and h != "#/materia/" + k]
                        if badlinks:
                            problems.append("links=" + str(badlinks[:3]))
                        if a["qCount"] != 10:
                            problems.append("q=" + str(a["qCount"]))
                        if not all(x in a["steps"] for x in ("lesson-step-exercises", "lesson-step-feynman", "lesson-complete-card")):
                            problems.append("steps=" + str(a["steps"]))
                        if a["toolMount"]:
                            problems.append("tools")
                        if a["navActive"] != ["materias"]:
                            problems.append("nav=" + str(a["navActive"]))
                    if problems:
                        lesson_fail.append((lid, problems))
            iso["lessons"] = n_lessons
            for k in order:
                ls = tracks[k]["lessons"]
                ids = [l["id"] for l in ls]
                self.check(f"{k}: {len(ls)} aulas renderizam com prev/next só da matéria", not any(f[0] in ids for f in lesson_fail), [f for f in lesson_fail if f[0] in ids][:4])
            self.check(f"todas as {n_lessons} aulas (563) renderizam isoladas com 10 questões, passos e prev/next internos", n_lessons == 563 and not lesson_fail, lesson_fail[:6])

            # ---- 67 labs ----
            lab_fail = []
            n_labs = 0
            for k in order:
                for lab in tracks[k]["labs"]:
                    lid = lab["id"]
                    n_labs += 1
                    page.evaluate("(h) => { location.hash = h; }", "#/materia/" + k + "/lab/" + lid)
                    try:
                        page.wait_for_selector('.rg-lab-page[data-lab-id="' + lid + '"]', timeout=6000)
                    except Exception:
                        lab_fail.append((lid, k, "não renderizou"))
                        continue
                    a = page.evaluate(LAB_AUDIT_JS)
                    problems = []
                    if a.get("missing"):
                        problems.append("missing")
                    else:
                        if a["track"] != k or a["id"] != lid:
                            problems.append("track/id")
                        if a["h1Count"] != 1 or not a["h1"]:
                            problems.append("h1")
                        if not all(a["sections"]):
                            problems.append("sections=" + str(a["sections"]))
                        if not a["safety"]:
                            problems.append("sem segurança")
                        if not a["evidence"]:
                            problems.append("sem evidência")
                        if a["toolMount"]:
                            problems.append("ferramentas globais")
                        badlinks = [h for h in a["materialLinks"] if not h.startswith("#/materia/" + k + "/") and h != "#/materia/" + k]
                        if badlinks:
                            problems.append("links=" + str(badlinks[:3]))
                        if a["navActive"] != ["materias"]:
                            problems.append("nav=" + str(a["navActive"]))
                    if problems:
                        lab_fail.append((lid, k, problems))
            iso["labs"] = n_labs
            for k in order:
                ids = [l["id"] for l in tracks[k]["labs"]]
                if ids:
                    self.check(f"{k}: {len(ids)} labs renderizam isolados (5 seções, segurança, evidência, sem ferramentas globais)", not any(f[1] == k for f in lab_fail), [f for f in lab_fail if f[1] == k][:4])
            self.check(f"todos os {n_labs} labs (67) renderizam isolados na própria matéria", n_labs == 67 and not lab_fail, lab_fail[:6])

            # ---- 13 livros de resumo + capítulos ----
            sum_fail = []
            n_books = 0
            for k in order:
                for slug in tracks[k]["summaries"]:
                    n_books += 1
                    page.evaluate("(h) => { location.hash = h; }", "#/materia/" + k + "/resumo/" + slug)
                    try:
                        page.wait_for_selector('.rg-reader-page[data-summary-book="' + slug + '"]', timeout=6000)
                    except Exception:
                        sum_fail.append((k, slug, "não renderizou"))
                        continue
                    a = page.evaluate("""(k) => {
                      const view = document.getElementById('view');
                      const links = Array.from(view.querySelectorAll('a[href]')).map(x => x.getAttribute('href') || '');
                      const internal = links.filter(h => h.indexOf('#/materia/') === 0);
                      const foreign = internal.filter(h => h.indexOf('#/materia/' + k + '/') !== 0);
                      const chapters = Array.from(view.querySelectorAll('a.rg-chapter-link')).map(x => x.getAttribute('href'));
                      return { foreign, chapters, h1: Array.from(view.querySelectorAll('h1')).length,
                               tools: !!view.querySelector('#reorgToolMount, .rg-tools, #moreTools'),
                               nav: Array.from(document.querySelectorAll('#primaryNav [data-nav]')).filter(b => b.getAttribute('aria-current') === 'page' || b.classList.contains('is-active')).map(b => b.getAttribute('data-nav')) };
                    }""", k)
                    if a["foreign"] or a["h1"] != 1 or a["tools"] or a["nav"] != ["materias"] or not a["chapters"]:
                        sum_fail.append((k, slug, a))
                        continue
                    ch_href = a["chapters"][0]
                    page.evaluate("(h) => { location.hash = h; }", ch_href)
                    try:
                        page.wait_for_function("(h) => location.hash === h", arg=ch_href, timeout=4000)
                    except Exception:
                        sum_fail.append((k, slug, "capítulo não abriu"))
                        continue
                    page.wait_for_timeout(200)
                    ch = page.evaluate("""(k) => {
                      const view = document.getElementById('view');
                      const links = Array.from(view.querySelectorAll('a[href]')).map(x => x.getAttribute('href') || '');
                      const foreign = links.filter(h => h.indexOf('#/materia/') === 0 && h.indexOf('#/materia/' + k + '/') !== 0);
                      return { foreign, h1: view.querySelectorAll('h1').length, text: view.innerText.length,
                               tools: !!view.querySelector('#reorgToolMount, .rg-tools, #moreTools') };
                    }""", k)
                    if ch["foreign"] or ch["h1"] != 1 or ch["tools"] or ch["text"] < 150:
                        sum_fail.append((k, slug, "capítulo", ch))
            iso["summaries"] = n_books
            self.check(f"todos os {n_books} livros de resumo (13) e seus capítulos abrem isolados na matéria", n_books == 13 and not sum_fail, sum_fail[:5])
            self.info("isolation", {"routes": 65, "tabs": iso["tabs"], "lessons": iso["lessons"], "labs": iso["labs"], "summaries": iso["summaries"], "problems": iso["problems"], "lessonFailures": lesson_fail[:8], "labFailures": lab_fail[:8], "summaryFailures": sum_fail[:4]})
        finally:
            ctx.close()

    # ------------------------------------------------------------------ clicks, lesson, lab
    def run_flows(self):
        print("\n== cliques, deep links, aula e laboratório ==")
        ctx, page = self.new_page(where="flows")
        try:
            clicks = {}
            for key, first_lesson in (("networks", "networks-0-0"), ("math", None), ("linux", None)):
                page.evaluate("() => { location.hash = '#/'; }")
                page.wait_for_timeout(300)
                page.click(f'a.rg-track-card[data-track="{key}"]')
                page.wait_for_function("(k) => location.hash === '#/materia/' + k", arg=key, timeout=5000)
                page.wait_for_timeout(250)
                href = page.evaluate("() => { const a = document.querySelector('a.rg-lesson:not(.is-locked)'); return a ? a.getAttribute('href') : null; }")
                self.check(f"cliques {key}: 1º clique abre a matéria", page.evaluate("location.hash") == "#/materia/" + key and bool(href), href)
                if href:
                    page.click("a.rg-lesson:not(.is-locked)")
                    page.wait_for_function("(k) => location.hash.indexOf('#/materia/' + k + '/aula/') === 0", arg=key, timeout=5000)
                    page.wait_for_timeout(300)
                    h = page.evaluate("location.hash")
                    ctx_text = page.evaluate("(document.querySelector('.rg-lesson-context')||{}).innerText || ''")
                    nexts = page.evaluate("Array.from(document.querySelectorAll('#lessonPrevNext a')).map(a => a.getAttribute('href') || '')")
                    ok = h.startswith("#/materia/" + key + "/aula/") and page.evaluate("(document.querySelector('.rg-lesson-page')||{dataset:{}}).dataset.track") == key and ctx_text.startswith(TRACK_NAMES[key]) and all(x.startswith("#/materia/" + key) for x in nexts) and page.evaluate("document.getElementById('view').innerText.indexOf('" + TRACK_NAMES[key].replace("'", "") + "') !== -1")
                    if first_lesson:
                        ok = ok and h == "#/materia/" + key + "/aula/" + first_lesson
                    self.check(f"cliques {key}: 2º clique abre aula só da matéria (≤2 cliques)", ok, {"hash": h, "href": href, "nexts": nexts, "ctx": ctx_text})
                    clicks[key] = {"clicks": 2, "hash": h, "lesson": h.split("/aula/")[-1]}
                else:
                    clicks[key] = {"clicks": None}
            self.info("clicks", clicks)

            # voltar do navegador
            page.evaluate("() => { location.hash = '#/'; }")
            page.wait_for_timeout(300)
            page.click('a.rg-track-card[data-track="linux"]')
            page.wait_for_timeout(300)
            page.click("a.rg-lesson:not(.is-locked)")
            page.wait_for_timeout(350)
            lesson_hash = page.evaluate("location.hash")
            page.go_back()
            page.wait_for_timeout(350)
            back1 = page.evaluate("location.hash")
            page.go_back()
            page.wait_for_timeout(350)
            back2 = page.evaluate("location.hash")
            self.check("voltar do navegador: aula → matéria → início", back1 == "#/materia/linux" and back2 == "#/", (back1, back2))

            # deep links diretos + voltar
            linux_lesson = lesson_hash.split("/aula/")[-1]
            self.goto(page, "#/materia/linux/aula/" + linux_lesson, 500)
            deep_lesson = page.evaluate("(document.querySelector('.rg-lesson-page')||{dataset:{}}).dataset.lessonId")
            self.check("deep link direto de aula renderiza a aula da matéria", deep_lesson == linux_lesson, deep_lesson)
            page.click(".rg-exit")
            page.wait_for_timeout(350)
            exited = page.evaluate("location.hash")
            page.go_back()
            page.wait_for_timeout(450)
            back_lesson = page.evaluate("({h: location.hash, id: (document.querySelector('.rg-lesson-page')||{dataset:{}}).dataset.lessonId})")
            self.check("voltar do navegador após deep link reabre a aula", exited == "#/materia/linux" and back_lesson["h"] == "#/materia/linux/aula/" + linux_lesson and back_lesson["id"] == linux_lesson, (exited, back_lesson))
            self.goto(page, "#/materia/networks", 450)
            self.check("deep link direto de matéria renderiza a matéria certa", page.evaluate("(document.querySelector('.rg-subject')||{dataset:{}}).dataset.subject") == "networks")
            self.goto(page, "#/materia/networks/lab/net-encapsulamento", 500)
            self.check("deep link direto de laboratório renderiza o lab certo", page.evaluate("(document.querySelector('.rg-lab-page')||{dataset:{}}).dataset.labId") == "net-encapsulamento")

            # ---- aula: regra única, nota, feynman, conclusão ----
            print("== aula: regra única, nota, feynman, conclusão ==")
            self.goto(page, "#/materia/networks/aula/networks-0-0", 550)
            rail = page.evaluate("Array.from(document.querySelectorAll('.rg-lesson-rail .rg-rail-link')).map(b => b.innerText.replace(/\\s+/g, ' ').trim())")
            kickers = page.evaluate("Array.from(document.querySelectorAll('.rg-lesson-step .rg-step-kicker')).map(e => e.innerText.replace(/\\s+/g, ' ').trim())")
            self.check("aula: 8 passos numerados 1..8, com Exercícios (7) e Explicação (8)", len(rail) == 8 and all((" " + str(i)) in (" " + r) or r.startswith(str(i) + " ") for i, r in enumerate(rail, 1)) and any("Exercícios" in r for r in rail) and any("Explique" in r for r in rail) and all(("passo %d de 8" % i) in [k.lower() for k in kickers] for i in range(1, 9)), {"rail": rail, "kickers": kickers})
            self.check("aula: meta '8 passos' confere com a numeração", "8 passos" in page.inner_text(".rg-lesson-meta"))
            self.check("aula: sem rubrica burocrática e sem bloco de ferramentas globais", page.evaluate("!document.querySelector('.rg-lesson-page .rubric, .rg-lesson-page #masteryBox, .rg-lesson-page [class*=rubric], .rg-lesson-page #toolMount, .rg-lesson-page .tools-grid, .rg-lesson-page [id*=tool]')"))
            rule_text = page.inner_text("#lesson-complete-card")
            self.check("aula: regra única visível (≥8/10 + explicação ≥30 caracteres)", "acertar pelo menos 8 das 10 questões" in rule_text and "30 caracteres ou mais" in rule_text, rule_text[:160])
            nq = page.evaluate("document.querySelectorAll('.rg-q').length")
            self.check("aula: 10 questões", nq == 10, nq)
            page.click("#btnCompleteLesson")
            page.wait_for_timeout(250)
            fb0 = page.inner_text("#lessonCompleteFeedback")
            self.check("aula: tentar concluir sem requisitos avisa o que falta", "Ainda falta" in fb0, fb0)
            sh = page.evaluate("window._lessonShuffles")
            for i in range(nq):
                sq = sh["networks-0-0|%d" % i]
                ci = sq["correctIndex"]
                pick = ci if i != 0 else (ci + 1) % len(sq["options"])
                page.check('input[name="q%d"][value="%d"]' % (i, pick))
            xp_before_grade = page.evaluate("Number(Storage.get().xp) || 0")
            page.click('[data-act="grade-lesson"]')
            page.wait_for_timeout(400)
            score9 = page.inner_text("#scoreBox")
            rule_grade = page.get_attribute("#ruleGrade", "class") or ""
            s_after_grade = page.evaluate("({xp: Number(Storage.get().xp) || 0, log: (Storage.get().xpLog || []).map(x => String(x.reason || ''))})")
            self.check("aula: corrigir mostra 9/10 e atinge a regra (mínimo 8)", "9/10" in score9 and "is-ok" in rule_grade, (score9[:80], rule_grade))
            self.check("aula: XP +40 ao atingir ≥8/10 e registra no log", s_after_grade["xp"] - xp_before_grade == 40 and any(r.startswith("Exercícios") and "networks-0-0" in r for r in s_after_grade["log"]), (xp_before_grade, s_after_grade["xp"], s_after_grade["log"][-3:]))
            for i in range(nq):
                ci = sh["networks-0-0|%d" % i]["correctIndex"]
                page.check('input[name="q%d"][value="%d"]' % (i, ci))
            page.click('[data-act="grade-lesson"]')
            page.wait_for_timeout(400)
            self.check("aula: 10/10 atinge a regra", "10/10" in page.inner_text("#scoreBox") and "is-ok" in (page.get_attribute("#ruleGrade", "class") or ""))
            page.fill("#feynmanText", "Uma rede de computadores conecta dispositivos para compartilhar dados seguindo protocolos em camadas.")
            page.wait_for_timeout(800)
            feyn_saved = page.evaluate("Storage.get().feynman['networks-0-0'] || ''")
            self.check("aula: explicação salva automaticamente e atinge ≥30 caracteres", len(feyn_saved) >= 30 and "is-ok" in (page.get_attribute("#ruleFeynman", "class") or ""), len(feyn_saved))
            xp_before = page.evaluate("Number(Storage.get().xp) || 0")
            page.click("#btnCompleteLesson")
            page.wait_for_timeout(500)
            s = page.evaluate("({done: Storage.get().done, xp: Number(Storage.get().xp) || 0, decl: Storage.get().declared})")
            self.check("aula: concluir salva em done e mostra selo Concluída", "networks-0-0" in s["done"] and "Concluída" in page.inner_text("#lesson-complete-card"), s["done"][:5])
            self.check("aula: XP preservado ao concluir (sem XP duplicado)", s["xp"] >= xp_before, (xp_before, s["xp"]))
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_timeout(500)
            self.check("aula: conclusão e explicação persistem após reload", "networks-0-0" in page.evaluate("Storage.get().done") and len(page.evaluate("Storage.get().feynman['networks-0-0'] || ''")) >= 30)
            self.goto(page, "#/materia/networks", 500)
            unlocked = page.evaluate("""() => {
              const btn = document.querySelector('button.rg-lesson[data-lesson="networks-0-1"]');
              const a = document.querySelector('a.rg-lesson[data-lesson="networks-0-1"]');
              return { locked: !!btn, href: a ? a.getAttribute('href') : null };
            }""")
            self.check("aula: próxima aula da mesma matéria é liberada após concluir", not unlocked["locked"] and unlocked["href"] == "#/materia/networks/aula/networks-0-1", unlocked)
            self.info("lesson", {"steps": len(rail), "qCount": nq, "xpGrade": s_after_grade["xp"] - xp_before_grade, "xpAfterComplete": s["xp"], "done": len(s["done"])})

            # ---- laboratório: evidência + conclusão ----
            print("== laboratório: evidência e conclusão ==")
            self.goto(page, "#/materia/networks/lab/net-encapsulamento", 500)
            self.check("lab: 5 seções (objetivo, ambiente, passos, evidência, conclusão) em uma tela", all(page.evaluate(f"!!document.querySelector('{sel}')") for sel in ("#lab-objective", "#lab-environment", "#lab-steps", "#lab-evidence", "#lab-conclusion")))
            self.check("lab: sem 5 ferramentas globais e sem rubrica burocrática", page.evaluate("!document.querySelector('.rg-lab-page #toolMount, .rg-lab-page #toolsRoot, .rg-lab-page #reorgToolMount')") and not re.search(r"Rubrica 0|Cinco dimens", page.inner_text("#view")))
            page.click('[data-act="save-lab-evidence"]')
            page.wait_for_timeout(250)
            fb_empty = page.inner_text("#labEvidenceFeedback")
            self.check("lab: evidência vazia mostra exigência de 20 caracteres", "pelo menos 20 caracteres" in fb_empty, fb_empty)
            lab_text = "Simulei o encapsulamento de uma mensagem TCP/IP e conferi os cabeçalhos no resultado."
            page.fill("#labEvidenceText", lab_text)
            page.check("#labEvidenceSafety")
            xp_before_lab = page.evaluate("Number(Storage.get().xp) || 0")
            page.click('[data-act="save-lab-evidence"]')
            page.wait_for_timeout(500)
            lab_state = page.evaluate("({labDone: Storage.get().labDone, ev: Storage.get().labEvidence || {}, xp: Number(Storage.get().xp) || 0, done: Storage.get().done})")
            ev = lab_state["ev"].get("net-encapsulamento") or {}
            self.check("lab: registrar evidência conclui o lab e guarda texto + segurança", "net-encapsulamento" in lab_state["labDone"] and ev.get("text") == lab_text and ev.get("safetyAccepted") is True and bool(ev.get("at")), ev)
            self.check("lab: +60 XP na primeira entrega", lab_state["xp"] - xp_before_lab == 60, (xp_before_lab, lab_state["xp"]))
            self.check("lab: feedback de conclusão visível", "Evidência registrada" in page.inner_text("#labEvidenceFeedback"), page.inner_text("#labEvidenceFeedback"))
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_timeout(500)
            self.check("lab: conclusão e evidência persistem após reload", "net-encapsulamento" in page.evaluate("Storage.get().labDone") and page.evaluate("(Storage.get().labEvidence || {})['net-encapsulamento'].text") == lab_text)
            self.info("lab", {"evidence": ev, "xpDelta": lab_state["xp"] - xp_before_lab, "labDone": len(lab_state["labDone"])})
        finally:
            ctx.close()

    # ------------------------------------------------------------------ global search
    def run_search(self):
        print("\n== busca global Ctrl+K agrupada ==")
        ctx, page = self.new_page(where="search")
        try:
            snap = page.evaluate(SNAPSHOT_JS)
            page.keyboard.press("Control+k")
            page.wait_for_selector("#gsOverlay:not([hidden])", timeout=5000)
            page.wait_for_timeout(250)
            self.check("busca: Ctrl+K abre overlay e foca o campo", page.evaluate("!document.getElementById('gsOverlay').hidden && document.activeElement && document.activeElement.id === 'gsInput'"))
            page.keyboard.type("encapsulamento")
            page.wait_for_timeout(350)
            groups = page.evaluate("Array.from(document.querySelectorAll('#gsResults .rg-gs-group-title')).map(h => h.innerText.replace(/\\s+/g, ' ').trim())")
            self.check("busca: resultados agrupados por tipo (Aulas/Laboratórios)", any("AULAS" in g.upper() for g in groups) and any("LABORAT" in g.upper() for g in groups), groups)
            counts = page.evaluate("Array.from(document.querySelectorAll('#gsResults .rg-gs-group')).map(g => g.querySelectorAll('a.rg-gs-link, a[data-gs-link]').length)")
            self.check("busca: cada grupo tem no máximo 8 resultados", bool(counts) and all(c <= 8 for c in counts), counts)
            first_href = page.evaluate("() => { const a = document.querySelector('#gsResults a[data-gs-link], #gsResults a'); return a ? a.getAttribute('href') : null; }")
            page.keyboard.press("Enter")
            page.wait_for_timeout(500)
            after_enter = page.evaluate("({hidden: document.getElementById('gsOverlay').hidden, hash: location.hash})")
            self.check("busca: Enter abre o 1º resultado, fecha o overlay e vai para URL real", after_enter["hidden"] and after_enter["hash"] != "#/" and after_enter["hash"].startswith("#/materia/"), (first_href, after_enter))
            # Escape + botão Buscar
            page.keyboard.press("Control+k")
            page.wait_for_timeout(200)
            page.keyboard.press("Escape")
            page.wait_for_timeout(180)
            self.check("busca: Esc fecha o overlay", page.evaluate("document.getElementById('gsOverlay').hidden"))
            page.evaluate("() => { location.hash = '#/'; }")
            page.wait_for_timeout(350)
            page.click("#searchBtn")
            page.wait_for_timeout(250)
            self.check("busca: botão Buscar no topo abre o overlay", page.evaluate("!document.getElementById('gsOverlay').hidden"))
            page.keyboard.press("Escape")
            page.wait_for_timeout(150)

            def search_for(term, wait=280):
                page.keyboard.press("Control+k")
                page.wait_for_timeout(160)
                page.fill("#gsInput", term)
                page.wait_for_timeout(wait)
                return page.evaluate("""() => Array.from(document.querySelectorAll('#gsResults .rg-gs-group')).map(g => ({
                  title: (g.querySelector('.rg-gs-group-title') || {}).innerText || '',
                  links: Array.from(g.querySelectorAll('a[href]')).map(a => ({ href: a.getAttribute('href'), text: (a.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 80) }))
                }))""")

            g_mat = search_for("matem")
            mat_groups = [g["title"] for g in g_mat]
            self.check("busca: acha matérias e agrupa por tipo", any("MATÉRIA" in t.upper() for t in mat_groups) and any(any(l["href"] == "#/materia/math" for l in g["links"]) for g in g_mat), g_mat[:2])
            page.keyboard.press("Escape")
            page.wait_for_timeout(150)
            g_liv = search_for("O Algebrista")
            self.check("busca: acha livro/resumo", any("LIVROS E RESUMOS" in g["title"].upper() and any("resumo/O_Algebrista" in l["href"] for l in g["links"]) for g in g_liv), g_liv)
            page.keyboard.press("Escape")
            page.wait_for_timeout(150)
            # todas as 10 ferramentas acháveis pela busca
            all_tools = [t for g in snap["tools"] for t in g["tools"]]
            missing_tools = []
            for t in all_tools:
                gs = search_for(t["name"])
                href = "#/eu/ferramenta/" + t["key"]
                found = any(any(l["href"] == href for l in g["links"]) for g in gs)
                if not found:
                    missing_tools.append(t["key"])
                page.keyboard.press("Escape")
                page.wait_for_timeout(120)
            self.check("busca: todas as 10 ferramentas do Eu são acháveis e levam à URL da ferramenta", missing_tools == [], missing_tools)
            self.info("search", {"groups": groups, "toolsFound": len(all_tools) - len(missing_tools), "matGroups": mat_groups[:4]})
        finally:
            ctx.close()

    # ------------------------------------------------------------------ Eu (progresso, backup, config, 10 ferramentas, trilhas)
    def run_eu(self):
        print("\n== Eu: 10 ferramentas em 3 grupos, configurações, backup, referências gerais, trilhas ==")
        ctx, page = self.new_page(where="eu")
        try:
            self.hash_to(page, "#/eu", 450)
            snap = page.evaluate(SNAPSHOT_JS)
            top = page.evaluate("""() => {
              const eu = document.querySelector('.rg-eu');
              const links = Array.from(eu.querySelectorAll('.rg-tool-link')).filter(a => !a.closest('#moreTools'));
              const groups = Array.from(eu.querySelectorAll('.rg-tools-group')).map(g => ({
                title: (g.querySelector('.rg-sub-title') || {}).innerText || '',
                keys: Array.from(g.querySelectorAll('.rg-tool-link')).map(a => a.getAttribute('data-tool-link'))
              }));
              const more = document.getElementById('moreTools');
              return {
                groups,
                links: links.map(a => ({
                  key: a.getAttribute('data-tool-link'), href: a.getAttribute('href'),
                  name: ((a.querySelector('.rg-tool-link-name') || {}).innerText || '').trim(),
                  desc: ((a.querySelector('.rg-tool-link-desc') || {}).innerText || '').trim()
                })),
                moreExists: !!more, moreOpen: !!(more && more.open),
                moreLinks: more ? Array.from(more.querySelectorAll('a[href]')).map(a => a.getAttribute('href')) : []
              };
            }""")
            self.check("Eu: ≤10 ferramentas (exatamente 10) em 3 grupos Estudar/Praticar/Acompanhar", len(top["links"]) == 10 and [g["title"].strip().upper() for g in top["groups"]] == ["ESTUDAR", "PRATICAR", "ACOMPANHAR"], top["groups"])
            self.check("Eu: cada ferramenta tem 1 frase de descrição e URL real da ferramenta", all(len(l["desc"]) > 10 and l["name"] and l["href"] == "#/eu/ferramenta/" + l["key"] for l in top["links"]), top["links"])
            self.check("Eu: 'Mais ferramentas' (estudo complementar) fechado por padrão com 2 trilhas", top["moreExists"] and not top["moreOpen"] and sorted(top["moreLinks"]) == ["#/eu/trilha/13", "#/eu/trilha/14"], top["moreLinks"])
            # estado lembrado: mais ferramentas
            page.click("#moreTools > summary")
            page.wait_for_timeout(200)
            self.hash_to(page, "#/", 350)
            self.hash_to(page, "#/eu", 450)
            self.check("Eu: 'Mais ferramentas' lembra o estado aberto ao navegar", page.evaluate("document.getElementById('moreTools').open === true"))
            page.click("#moreTools > summary")
            page.wait_for_timeout(200)

            # configurações: tema, fonte, contraste, meta semanal
            page.click('[data-act="set-theme"][data-theme-choice="light"]')
            page.wait_for_timeout(350)
            self.check("Eu: tema claro aplica e salva", page.evaluate("document.documentElement.dataset.theme === 'light' && Storage.get().theme === 'light'"))
            page.click('[data-act="set-theme"][data-theme-choice="dark"]')
            page.wait_for_timeout(350)
            self.check("Eu: tema escuro aplica e salva", page.evaluate("document.documentElement.dataset.theme === 'dark' && Storage.get().theme === 'dark'"))
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_timeout(450)
            self.check("Eu: tema escolhido sobrevive ao reload", page.evaluate("document.documentElement.dataset.theme === 'dark' && Storage.get().theme === 'dark'"))
            page.select_option("#euFontScale", "17")
            page.wait_for_timeout(400)
            self.check("Eu: tamanho do texto 17px aplica", page.evaluate("document.documentElement.style.fontSize === '17px'"))
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_timeout(450)
            fs_persist = page.evaluate("({px: document.documentElement.style.fontSize, val: document.getElementById('euFontScale').value})")
            self.check("Eu: tamanho do texto sobrevive ao reload", fs_persist["px"] == "17px" and fs_persist["val"] == "17", fs_persist)
            page.select_option("#euFontScale", "15")
            page.wait_for_timeout(300)
            page.check("#euHighContrast")
            page.wait_for_timeout(350)
            self.check("Eu: alto contraste aplica", page.evaluate("document.documentElement.classList.contains('high-contrast') || document.body.classList.contains('high-contrast')"))
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_timeout(450)
            self.check("Eu: alto contraste sobrevive ao reload", page.evaluate("document.getElementById('euHighContrast').checked && (document.documentElement.classList.contains('high-contrast') || document.body.classList.contains('high-contrast'))"))
            page.uncheck("#euHighContrast")
            page.wait_for_timeout(300)
            page.fill("#euWeeklyGoal", "9")
            page.click('[data-act="save-goal"]')
            page.wait_for_timeout(350)
            self.check("Eu: meta semanal salva", "9" in page.inner_text("#euStatus") and page.evaluate("Number(Storage.get().weeklyGoal) === 9"), page.inner_text("#euStatus"))
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_timeout(450)
            self.check("Eu: meta semanal sobrevive ao reload", page.evaluate("Number(Storage.get().weeklyGoal) === 9 && document.getElementById('euWeeklyGoal').value === '9'"))

            # 10 ferramentas montam via URL real
            all_tools = [t for g in snap["tools"] for t in g["tools"]]
            mount_fail = []
            for t in all_tools:
                route = "#/eu/ferramenta/" + t["key"]
                self.goto(page, route, 650)
                info = page.evaluate("""() => ({
                  hash: location.hash, mount: !!document.getElementById('reorgToolMount'),
                  kids: (document.getElementById('reorgToolMount') || {children: []}).children.length,
                  h1: ((document.querySelector('#view h1') || {}).innerText || '').trim(),
                  h1Count: document.querySelectorAll('#view h1').length,
                  err: !!document.querySelector('.rg-error')
                })""")
                if not (info["mount"] and info["kids"] > 0 and info["h1"] and not info["err"] and info["hash"] == route):
                    mount_fail.append((t["key"], info))
            self.check("Eu: todas as 10 ferramentas montam em URL própria, com h1 e sem erro", mount_fail == [], mount_fail[:4])
            # estudo/Referências gerais + conteúdo real preservado
            self.goto(page, "#/eu/ferramenta/study", 750)
            refs = page.evaluate("""() => {
              const R = window.ForgeReorg, order = R.trackOrder;
              const refs = document.getElementById('reorgGeneralRefs');
              const refsText = refs ? (refs.textContent || '') : '';
              const books = Array.isArray(window.BOOKS) ? window.BOOKS : [];
              const resources = (window.LibraryRich && LibraryRich.resources) ? LibraryRich.resources() : [];
              const analyses = (window.FORGE_BOOK_SUMMARIES && FORGE_BOOK_SUMMARIES.books) || [];
              const idx = window.FORGE_SUMMARIES_INDEX || { books: [] };
              const shownBooks = new Set(); order.forEach(k => R.booksOf(k).forEach(b => shownBooks.add(b.title + '|' + (b.url || ''))));
              const shownRes = new Set(); order.forEach(k => R.sourcesOf(k).forEach(r => shownRes.add(r.title + '|' + (r.url || ''))));
              const shownAn = new Set(); order.forEach(k => R.analysesOf(k).forEach(b => shownAn.add(b.id)));
              const shownSum = new Set(); order.forEach(k => R.summariesOf(k).forEach(b => shownSum.add(b.slug)));
              const projIds = new Set(); order.forEach(k => R.projectsOf(k).forEach(p => projIds.add(String(p.idx))));
              const byId = {}; order.forEach(k => R.projectsOf(k).forEach(p => { byId[String(p.idx)] = p.title; }));
              const refsLinks = refs ? Array.from(refs.querySelectorAll('a[href]')).map(a => a.getAttribute('href')) : [];
              return {
                exists: !!refs,
                text: refsText,
                classics: refs ? refs.querySelectorAll('details.rg-analysis').length : 0,
                refsLinksUnique: new Set(refsLinks).size, refsLinks: refsLinks.length,
                booksTotal: books.length,
                missingBooks: books.filter(b => !shownBooks.has(b.title + '|' + (b.url || '')) && refsText.indexOf(b.title || '') === -1).map(b => b.title),
                resourcesTotal: resources.length,
                missingResources: resources.filter(r => !shownRes.has(r.title + '|' + (r.url || '')) && refsText.indexOf(r.title || '') === -1).map(r => r.title),
                analysesTotal: analyses.length,
                missingAnalyses: analyses.filter(b => !shownAn.has(b.id) && refsText.indexOf(b.title || '') === -1).map(b => b.title || b.id),
                summariesTotal: (idx.books || []).length,
                missingSummaries: (idx.books || []).filter(b => !shownSum.has(b.slug)).map(b => b.slug),
                projectIds: Array.from(projIds).sort((a, b) => Number(a) - Number(b)),
                projectsTotal: projIds.size
              };
            }""")
            self.check("Eu/Aprenda a estudar: Referências gerais presentes (clássicos + fontes de apoio + PDFs)", refs["exists"] and refs["classics"] == 5 and "Análises de clássicos" in refs["text"] and "Dom Casmurro" in refs["text"] and "Princípios de Economia" in refs["text"], {"classics": refs["classics"], "len": len(refs["text"])})
            self.check("conteúdo real nunca apagado: todos os livros, resumos, análises, fontes e projetos acessíveis", refs["missingBooks"] == [] and refs["missingResources"] == [] and refs["missingAnalyses"] == [] and refs["missingSummaries"] == [] and len(refs["projectIds"]) == 12, {"books": refs["missingBooks"], "res": refs["missingResources"][:4], "an": refs["missingAnalyses"], "sum": refs["missingSummaries"], "projects": refs["projectIds"]})
            self.info("eu", {"groups": top["groups"], "tools": len(top["links"]), "toolsMounted": len(all_tools) - len(mount_fail), "generalRefsClassics": refs["classics"]})
            self.info("content", dict(self.data.get("content", {}), booksTotal=refs["booksTotal"], resourcesTotal=refs["resourcesTotal"], analysesTotal=refs["analysesTotal"], summariesTotal=refs["summariesTotal"], projectsTotal=refs["projectsTotal"], projectIdsUsed=refs["projectIds"], missing={"books": refs["missingBooks"], "resources": refs["missingResources"], "analyses": refs["missingAnalyses"], "summaries": refs["missingSummaries"]}))

            # trilhas complementares 13/14 dentro de Eu
            for tid, expected_cards in (("13", 6), ("14", 4)):
                self.goto(page, "#/eu/trilha/" + tid, 650)
                info = page.evaluate("""() => {
                  const mount = document.getElementById('reorgTrilhaMount');
                  return {
                    cards: document.querySelectorAll('#reorgTrilhaMount .f9-card').length,
                    h1: !!document.querySelector('#view h1'),
                    header: !!document.querySelector('.rg-trilha-page'),
                    nav: Array.from(document.querySelectorAll('#primaryNav [data-nav]')).filter(b => b.getAttribute('aria-current') === 'page' || b.classList.contains('is-active')).map(b => b.getAttribute('data-nav')),
                    text: document.getElementById('view').innerText || ''
                  };
                }""")
                self.check(f"trilha {tid}: estudo complementar dentro de Eu com {expected_cards} módulos e sem 'Trilha {tid}'", info["cards"] == expected_cards and info["h1"] and info["nav"] == ["eu"] and not re.search(r"Trilha\s+" + tid, info["text"]) and "Módulo " + tid + "." not in info["text"], (info["cards"], info["nav"]))
                page.click("#reorgTrilhaMount .f9-card")
                page.wait_for_timeout(650)
                after = page.evaluate("""(tid) => ({
                  stillHeader: !!document.querySelector('.rg-trilha-page'),
                  modHtml: (document.getElementById('f9LessonRoot') || {}).innerHTML ? document.getElementById('f9LessonRoot').innerHTML.length : 0,
                  text: document.getElementById('view').innerText || ''
                })""", tid)
                self.check(f"trilha {tid}: abrir módulo mantém cabeçalho e sanitiza 'Trilha 13/14'", after["stillHeader"] and after["modHtml"] > 100 and not re.search(r"Trilha\s+(?:13|14)\b|Módulo\s+(?:13|14)\.", after["text"]), {"header": after["stillHeader"], "html": after["modHtml"]})

            # backup: exportar e importar (formato forge.study.* intacto)
            self.goto(page, "#/eu", 500)
            downloads = []
            page.on("download", lambda d: downloads.append(d))
            page.click('[data-act="export-state"]')
            page.wait_for_timeout(700)
            exp_txt = page.inner_text("#euStatus")
            export_ok = "Backup exportado" in exp_txt
            export_file = None
            if downloads:
                try:
                    export_file = downloads[-1].path()
                    with open(export_file, "r", encoding="utf-8") as fp:
                        exp_data = json.load(fp)
                    exp_state = exp_data.get("state", exp_data) if isinstance(exp_data, dict) else None
                    export_ok = export_ok and isinstance(exp_state, dict) and "done" in exp_state and "mistakes" in exp_state
                except Exception as exc:
                    export_ok = False
                    exp_txt += " :: " + str(exc)
            self.check("Eu: exportar backup responde e gera arquivo com o estado", export_ok, exp_txt)
            good_state = page.evaluate("() => { const s = Storage.get(); if (s.done.indexOf('c-0-0') === -1) s.done.push('c-0-0'); s.xp = 123; return s; }")
            tmp = os.path.join(tempfile.gettempdir(), "forge_reorg_import_test.json")
            with open(tmp, "w", encoding="utf-8") as fp:
                json.dump(good_state, fp, ensure_ascii=False)
            page.set_input_files("#importStateFile", tmp)
            page.wait_for_timeout(900)
            imp_txt = page.inner_text("#euStatus")
            imp_state = page.evaluate("({done: Storage.get().done, xp: Number(Storage.get().xp) || 0})")
            self.check("Eu: importar backup responde e restaura os dados", ("Backup" in imp_txt and ("importado" in imp_txt or "restaurado" in imp_txt or "carregado" in imp_txt)) and "c-0-0" in imp_state["done"] and imp_state["xp"] == 123, (imp_txt, imp_state["xp"]))
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_timeout(550)
            storage = page.evaluate("""() => {
              const keys = Object.keys(localStorage).sort();
              const raw = localStorage.getItem('forge.study.v10');
              let parsed = null; try { parsed = JSON.parse(raw || 'null'); } catch (e) {}
              const s = Storage.get();
              return {
                keys, studyKeys: keys.filter(k => k.indexOf('forge.study.') === 0),
                hasV10: !!raw, parsedKeys: parsed ? Object.keys(parsed).sort() : [],
                parsedDone: parsed && Array.isArray(parsed.done) ? parsed.done.indexOf('c-0-0') !== -1 : false,
                parsedXp: parsed ? Number(parsed.xp) : null,
                stateKeys: Object.keys(s).sort(),
                persisted: s.done.indexOf('c-0-0') !== -1 && Number(s.xp) === 123
              };
            }""")
            required_state = {"done", "mistakes", "labDone", "labEvidence", "feynman", "declared", "xp", "xpLog", "assessments", "theme", "weeklyGoal", "study"}
            self.check("Eu: progresso importado sobrevive ao reload", storage["persisted"], storage["parsedXp"])
            self.check("Eu: chaves e formato forge.study.* intactos (forge.study.v10 + lastGood; estado completo)", storage["hasV10"] and "forge.study.v10" in storage["studyKeys"] and all(k.startswith("forge.study.") for k in storage["studyKeys"]) and required_state.issubset(set(storage["parsedKeys"])) and storage["parsedDone"] and storage["parsedXp"] == 123, {"keys": storage["keys"], "parsedKeys": storage["parsedKeys"][:8]})
            self.info("eu", dict(self.data.get("eu", {}), backupExport=export_ok, backupImport=storage["persisted"]))
        finally:
            ctx.close()

    # ------------------------------------------------------------------ seeded progress: continuar/revisão
    def run_seeded_review(self):
        print("\n== progresso real: Continuar e Revisão (seed + reload) ==")
        ctx, page = self.new_page(where="seeded")
        try:
            seeded = page.evaluate(SEED_JS)
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_timeout(600)
            loaded = page.evaluate("({done: Storage.get().done.slice(-6), mistakes: (Storage.get().mistakes || []).length, xp: Number(Storage.get().xp) || 0})")
            self.check("seed de progresso sobrevive ao reload (done=2, mistakes=2, xp=77)", "math-0-0" in loaded["done"] and "math-0-1" in loaded["done"] and loaded["mistakes"] >= 2 and loaded["xp"] == 77, loaded)
            # home com progresso
            home_txt = page.inner_text("#view")
            self.check("home com progresso: hero 'Continue de onde parou' e 2 de 563 (sem 0% falso)", "Continue de onde parou" in home_txt and "Você já concluiu 2 de 563 aulas" in home_txt and "2% · 2 de 83 aulas" in home_txt, home_txt[:240])
            # continuar com progresso
            self.hash_to(page, "#/continuar", 500)
            cont = page.evaluate("""() => ({
              text: document.getElementById('view').innerText || '',
              next: !!document.querySelector('.rg-next-card'),
              nextHref: ((document.querySelector('.rg-next-card a.rg-btn-primary') || {}).getAttribute ? document.querySelector('.rg-next-card a.rg-btn-primary').getAttribute('href') : ''),
              rows: Array.from(document.querySelectorAll('.rg-continue-row')).map(r => ({ track: r.getAttribute('data-track'), text: (r.innerText || '').replace(/\\s+/g, ' ').trim() })),
              nav: Array.from(document.querySelectorAll('#primaryNav [data-nav]')).filter(b => b.getAttribute('aria-current') === 'page' || b.classList.contains('is-active')).map(b => b.getAttribute('data-nav'))
            })""")
            self.check("continuar com progresso: cartão real da próxima aula de Matemática e só matéria iniciada", cont["next"] and cont["nextHref"].startswith("#/materia/math/aula/") and len(cont["rows"]) == 1 and cont["rows"][0]["track"] == "math" and "2% · 2 de 83 aulas" in cont["rows"][0]["text"] and cont["nav"] == ["continue"], cont["rows"])
            self.info("eu", dict(self.data.get("eu", {}), seededContinue=cont["nextHref"]))

            # revisao com seed
            self.hash_to(page, "#/revisao/math", 550, ".rg-review")
            rev = page.evaluate("""() => {
              const view = document.getElementById('view');
              const metric = Array.from(view.querySelectorAll('.rg-review-metric')).map(e => e.innerText.replace(/\\s+/g, ' ').trim());
              const chips = Array.from(view.querySelectorAll('.rg-review-filters a')).map(a => ({ text: (a.innerText || '').replace(/\\s+/g, ' ').trim(), href: a.getAttribute('href'), active: a.getAttribute('aria-current') === 'page' || a.classList.contains('is-active') }));
              const card = view.querySelector('.rg-review-card');
              return {
                h1Count: view.querySelectorAll('h1').length,
                nav: Array.from(document.querySelectorAll('#primaryNav [data-nav]')).filter(b => b.getAttribute('aria-current') === 'page' || b.classList.contains('is-active')).map(b => b.getAttribute('data-nav')),
                metric, chips,
                card: !!card,
                position: ((view.querySelector('.rg-review-pos') || {}).innerText || '').trim(),
                question: ((view.querySelector('.rg-review-q') || {}).innerText || '').trim(),
                rateGroups: view.querySelectorAll('.rg-rate-group').length,
                answer: !!view.querySelector('#reviewAnswer'),
                revealBtn: !!view.querySelector('[data-act="review-reveal"]'),
                skipBtn: !!view.querySelector('[data-act="review-skip"]'),
                text: view.innerText || ''
              };
            }""")
            expected_n = page.evaluate("() => { try { return Storage.getReviewQueue().items.filter(it => it && it.track === 'math').length; } catch (e) { return 0; } }")
            self.check("revisão: fila de Matemática = 6 itens (2 erros do seed + 4 cartões espaçados)", expected_n == 6, expected_n)
            self.check("revisão: filtro por matéria (chips Todas + só matéria iniciada) e URL da matéria", any(c["text"].startswith("Todas") for c in rev["chips"]) and any(c["text"].startswith("Matemática") for c in rev["chips"]) and all("Redes" not in c["text"] for c in rev["chips"]) and sum(1 for c in rev["chips"] if c["active"]) == 1 and rev["chips"][-1]["active"], rev["chips"])
            self.check("revisão: métrica única e posição na fila (Item 1 de N)", len(rev["metric"]) == 1 and rev["metric"][0] == f"{expected_n} itens na fila" and rev["position"] == f"Item 1 de {expected_n}", (rev["metric"], rev["position"]))
            self.check("revisão: revelar antes de avaliar (sem notas e sem resposta antes de revelar)", rev["card"] and rev["rateGroups"] == 0 and not rev["answer"] and rev["revealBtn"] and rev["skipBtn"], {"rates": rev["rateGroups"], "answer": rev["answer"]})
            self.check("revisão: h1 único, nav ativo Revisão", rev["h1Count"] == 1 and rev["nav"] == ["review"], rev["nav"])
            first_q = rev["question"]
            page.click('[data-act="review-skip"]')
            page.wait_for_timeout(400)
            skipped = page.evaluate("""() => ({
              position: ((document.querySelector('.rg-review-pos') || {}).innerText || '').trim(),
              question: ((document.querySelector('.rg-review-q') || {}).innerText || '').trim(),
              metric: Array.from(document.querySelectorAll('.rg-review-metric')).map(e => e.innerText.replace(/\\s+/g, ' ').trim()),
              rateGroups: document.querySelectorAll('.rg-rate-group').length,
              revealed: !!document.querySelector('#reviewAnswer')
            })""")
            self.check("revisão: pular avança a posição sem revelar", skipped["position"] == f"Item 2 de {expected_n}" and skipped["question"] != first_q and skipped["metric"] == [f"{expected_n} itens na fila"] and skipped["rateGroups"] == 0 and not skipped["revealed"], skipped)
            page.click('[data-act="review-reveal"]')
            page.wait_for_timeout(400)
            revealed = page.evaluate("() => ({ answer: !!document.querySelector('#reviewAnswer'), answerText: ((document.querySelector('#reviewAnswer') || {}).innerText || '').trim(), rates: Array.from(document.querySelectorAll('.rg-rate-group button')).map(b => b.innerText.trim()) })")
            self.check("revisão: revelar mostra resposta e botões de avaliação (Errei/Difícil/Bom/Fácil)", revealed["answer"] and len(revealed["answerText"]) > 5 and revealed["rates"] == ["Errei", "Difícil", "Bom", "Fácil"], revealed)
            before_rate = page.evaluate("() => JSON.parse(JSON.stringify(Storage.get().mistakes || []))")
            page.click('[data-act="review-rate"][data-rating="good"]')
            page.wait_for_timeout(500)
            after_rate = page.evaluate("""() => ({
              metric: Array.from(document.querySelectorAll('.rg-review-metric')).map(e => e.innerText.replace(/\\s+/g, ' ').trim()),
              position: ((document.querySelector('.rg-review-pos') || {}).innerText || '').trim(),
              question: ((document.querySelector('.rg-review-q') || {}).innerText || '').trim(),
              revealed: !!document.querySelector('#reviewAnswer'),
              rates: document.querySelectorAll('.rg-rate-group').length,
              mistakes: Storage.get().mistakes || []
            })""")
            today = page.evaluate("Storage.isoDay ? Storage.isoDay() : new Date().toISOString().slice(0, 10)")
            future = [m for m in after_rate["mistakes"] if m and m.get("nextReview") and str(m["nextReview"])[:10] > today]
            self.check("revisão: avaliar 'Bom' reduz a fila (N→N-1) e reagenda o erro para o futuro", after_rate["metric"] == [f"{expected_n - 1} itens na fila"] and after_rate["position"] == f"Item 2 de {expected_n - 1}" and not after_rate["revealed"] and after_rate["rates"] == 0 and len(future) >= 1, {"metric": after_rate["metric"], "pos": after_rate["position"], "future": len(future)})
            # conclui o restante da fila (4 cartões + erro pulado) para provar o estado vazio honesto
            remaining = 0
            while remaining < 12:
                now_state = page.evaluate("() => ({ card: !!document.querySelector('.rg-review-card'), rate: !!document.querySelector('.rg-rate-group') })")
                if not now_state["card"]:
                    break
                if not now_state["rate"]:
                    page.click('[data-act="review-reveal"]')
                    page.wait_for_timeout(280)
                page.click('[data-act="review-rate"][data-rating="good"]')
                page.wait_for_timeout(380)
                remaining += 1
            done_queue = page.evaluate("""() => ({
              text: document.getElementById('view').innerText || '',
              cards: document.querySelectorAll('.rg-review-card').length,
              metric: document.querySelectorAll('.rg-review-metric').length,
              rates: document.querySelectorAll('.rg-rate-group').length
            })""")
            self.check("revisão: fila zerada mostra estado honesto 'Nada vencido hoje' com próxima data pt-BR", remaining == expected_n - 1 and "Nada vencido hoje" in done_queue["text"] and "Próxima revisão prevista para" in done_queue["text"] and re.search(r"\d{2}/\d{2}/\d{4}", done_queue["text"]) is not None and done_queue["cards"] == 0 and done_queue["metric"] == 0 and done_queue["rates"] == 0, (done_queue["text"][:200], remaining))
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_timeout(500)
            self.check("revisão: avaliação persiste após reload", len(page.evaluate("Storage.get().mistakes || []")) >= 2 and page.evaluate("Storage.get().mistakes.some(m => m && m.nextReview && String(m.nextReview).slice(0,10) > (Storage.isoDay ? Storage.isoDay() : new Date().toISOString().slice(0,10)))"))
            # filtro de matéria não iniciada: vazio honesto
            self.hash_to(page, "#/revisao/networks", 500)
            nst = page.evaluate("({text: document.getElementById('view').innerText || '', cards: document.querySelectorAll('.rg-review-card').length, nav: Array.from(document.querySelectorAll('#primaryNav [data-nav]')).filter(b => b.getAttribute('aria-current') === 'page' || b.classList.contains('is-active')).map(b => b.getAttribute('data-nav'))})")
            self.check("revisão: matéria não iniciada mostra vazio honesto e link para a matéria", "Você ainda não iniciou Redes de Computadores" in nst["text"] and nst["cards"] == 0 and nst["nav"] == ["review"] and "#/materia/networks" in page.evaluate("Array.from(document.querySelectorAll('#view a[href]')).map(a=>a.getAttribute('href')).join(' ')"), nst["text"][:160])
            self.info("review", {"seededFirst": first_q, "afterGoodMetric": after_rate["metric"], "emptyQueue": "Nada vencido hoje" in done_queue["text"], "nextDueShown": bool(re.search(r"\d{2}/\d{2}/\d{4}", done_queue["text"]))})
        finally:
            ctx.close()

    # ------------------------------------------------------------------ jargon / pt-BR
    def run_jargon(self):
        print("\n== jargão dev, códigos internos e pt-BR (32 rotas) ==")
        chrome_js = """() => {
          const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 1 && r.height > 1 && s.display !== 'none' && s.visibility !== 'hidden'; };
          const out = [];
          document.querySelectorAll('#view h1, #view h2, #view h3, #view h4, #view button, #view summary, #view .rg-tab, #view .rg-kicker, #view .rg-btn, #view label.rg-setting-name, #view .rg-step-kicker, #primaryNav button, #bottomNav button, .bottom-nav button').forEach(el => {
            if (!vis(el)) return;
            const t = (el.innerText || el.getAttribute('aria-label') || '').replace(/\\s+/g, ' ').trim();
            if (t) out.push(t);
          });
          return out;
        }"""
        pt_unaccented = re.compile(r"\b(?:Configuracoes|Revisao|Conteudo|Exercicios|Concluida|Concluido|Proximo|Proxima|Historico|Nao|Voce|Tambem|Porem|Titulo|Metodo|Criterios|Laboratorios|Laboratorio|Sumarios|Seguranca|Inteligencia|Matematica|Portugues|Basico|Unico|Ultimo|Analise|Analises|Pagina|Midia|Noticias|Cientifico|Publicacao|Explicacao|Conclusao|Descricao|Informacao|Configuracao)\b", re.I)
        ctx, page = self.new_page(where="jargon")
        try:
            hits = []
            lang_hits = []
            scanned = 0
            for name, route in JARGON_ROUTES:
                page.evaluate("(h) => { location.hash = h; }", route)
                page.wait_for_timeout(380)
                txt = page.evaluate("() => (document.getElementById('view').innerText || '')")
                if not txt.strip():
                    hits.append({"route": name, "label": "vazio", "match": "", "ctx": ""})
                scanned += 1
                for label, pat in JARGON_PATTERNS:
                    m = re.search(pat, txt)
                    if m:
                        s = max(0, m.start() - 45)
                        e = min(len(txt), m.end() + 45)
                        hits.append({"route": name, "label": label, "match": m.group(0), "ctx": norm(txt[s:e])})
                for snippet in page.evaluate(chrome_js):
                    m = pt_unaccented.search(snippet)
                    if m:
                        lang_hits.append({"route": name, "word": m.group(0), "ctx": snippet[:90]})
            self.check(f"jargão/código interno proibido: 0 ocorrências em {scanned} rotas (27 padrões)", hits == [], hits[:6])
            self.check("pt-BR com acento nos títulos, botões, abas e navegação (0 palavras sem acento obrigatório)", lang_hits == [], lang_hits[:6])
            self.info("jargon", {"routes": scanned, "patterns": len(JARGON_PATTERNS), "hits": hits[:10], "langHits": lang_hits[:10]})
        finally:
            ctx.close()

    # ------------------------------------------------------------------ responsive / a11y
    def run_responsive_a11y(self):
        print("\n== 375px sem overflow, alvos 44px, axe AA, estilo e console ==")
        self.axe_path = find_axe(self.args.axe)
        chrome_targets_js = """() => {
          const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 1 && r.height > 1 && s.display !== 'none' && s.visibility !== 'hidden' && Number(s.opacity) > 0.05; };
          const small = [];
          document.querySelectorAll('header.top button, header.top a, #searchBtn, .top button, .top a, #bottomNav button, .bottom-nav button, #bottomNav a, .bottom-nav a').forEach(el => {
            if (!vis(el)) return;
            const r = el.getBoundingClientRect();
            if (r.height < 43.5 || r.width < 43.5) small.push({ tag: el.tagName, id: el.id, cls: String(el.className).slice(0, 40), t: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 22), w: Math.round(r.width), h: Math.round(r.height) });
          });
          return small;
        }"""
        overflow = {}
        ctx, page = self.new_page(viewport=(375, 812), where="overflow")
        try:
            for name, route in CORE_ROUTES:
                page.goto(self.home_url + route, wait_until="domcontentloaded")
                page.wait_for_function("window.__forgeReady === true", timeout=90000)
                page.wait_for_timeout(420)
                if name == "busca":
                    page.keyboard.press("Control+k")
                    page.wait_for_timeout(200)
                    page.keyboard.type("rede")
                    page.wait_for_timeout(320)
                overflow[name] = page.evaluate(OVERFLOW_JS)
                if name == "busca":
                    page.keyboard.press("Escape")
                    page.wait_for_timeout(150)
            bad_ov = {k: v for k, v in overflow.items() if v["sw"] > v["cw"] + 1}
            self.check("375px: zero overflow horizontal em 11 telas (inclui busca aberta)", bad_ov == {}, {k: (v["sw"], v["cw"], v["over"][:2]) for k, v in bad_ov.items()})
            self.data["responsive"]["overflow"] = {k: {"sw": v["sw"], "cw": v["cw"], "over": v["over"]} for k, v in overflow.items()}
        finally:
            ctx.close()

        target_bad = {}
        ctx, page = self.new_page(viewport=(375, 812), where="targets")
        try:
            for name, route in CORE_ROUTES:
                if name == "busca":
                    continue
                page.goto(self.home_url + route, wait_until="domcontentloaded")
                page.wait_for_function("window.__forgeReady === true", timeout=90000)
                page.wait_for_timeout(420)
                small = page.evaluate(TARGETS_JS)
                small_chrome = page.evaluate(chrome_targets_js)
                if small:
                    target_bad[name + ":view"] = small[:6]
                if small_chrome:
                    target_bad[name + ":chrome"] = small_chrome[:6]
            self.check("alvos de toque ≥44px em 10 telas a 375px (conteúdo, abas, botões, cabeçalho e navegação)", target_bad == {}, target_bad)
            self.data["responsive"]["targets"] = target_bad
        finally:
            ctx.close()

        # ---- axe AA: claro/escuro × 1360/375 ----
        axe_by_state = {}
        violations = []
        for theme in ("light", "dark"):
            for vw, vh, vname in ((1360, 900, "desktop"), (375, 812, "mobile")):
                ctx, pg = self.new_page(viewport=(vw, vh), where="axe-%s-%s" % (theme, vname))
                try:
                    pg.evaluate("(th) => { const s = Storage.get(); s.theme = th; Storage.save(); document.documentElement.dataset.theme = th; }", theme)
                    for name, route in CORE_ROUTES:
                        if vname == "mobile" and name in ("redes_labs", "redes_resumos", "redes_projetos"):
                            continue
                        if name == "busca" and theme == "dark":
                            continue
                        pg.goto(self.home_url + route, wait_until="domcontentloaded")
                        pg.wait_for_function("window.__forgeReady === true", timeout=90000)
                        pg.wait_for_timeout(420)
                        if name == "busca":
                            pg.keyboard.press("Control+k")
                            pg.wait_for_timeout(180)
                            pg.keyboard.type("rede")
                            pg.wait_for_timeout(320)
                        if not pg.evaluate("typeof window.axe !== 'undefined'"):
                            pg.add_script_tag(path=self.axe_path)
                        vs = pg.evaluate(AXE_JS, WCAG_TAGS + ["best-practice"])
                        key = f"{theme}-{vname}-{name}"
                        axe_by_state[key] = len(vs)
                        if vs:
                            violations.extend([dict(v, key=key) for v in vs])
                            print(f"  AXE [{key}] {len(vs)} violações :: {vs[:1]}")
                finally:
                    ctx.close()
        runs = len(axe_by_state)
        self.check(f"axe-core WCAG 2.2 AA + boas práticas: 0 violações em {runs} estados (claro/escuro × 1360/375)", runs == 36 and not violations, violations[:4])
        self.data["responsive"]["axe"] = {"runs": runs, "violations": violations[:12], "totalViolations": len(violations), "states": axe_by_state}

        # ---- estilo (claro/escuro) ----
        style_agg = {"badGrad": [], "badGlass": [], "emoji": [], "legacyBlue": []}
        for theme in ("light", "dark"):
            ctx, pg = self.new_page(viewport=(1360, 900), where="style")
            try:
                pg.evaluate("(th) => { const s = Storage.get(); s.theme = th; Storage.save(); document.documentElement.dataset.theme = th; }", theme)
                for name, route in CORE_ROUTES[:10]:
                    pg.goto(self.home_url + route, wait_until="domcontentloaded")
                    pg.wait_for_function("window.__forgeReady === true", timeout=90000)
                    pg.wait_for_timeout(380)
                    res = pg.evaluate(STYLE_AUDIT_JS)
                    for k in style_agg:
                        for item in res.get(k, []):
                            tag = f"{theme}:{name}:{item}"
                            if tag not in style_agg[k]:
                                style_agg[k].append(tag)
            finally:
                ctx.close()
        self.data["style"] = {k: v[:12] for k, v in style_agg.items()}
        self.check("visual: sem gradiente, glass, glow, neon, emoji-ícone nem azul legado (10 telas × claro/escuro)", all(len(v) == 0 for v in style_agg.values()), {k: v[:4] for k, v in style_agg.items() if v})

    # ------------------------------------------------------------------ SW / offline
    def run_sw_offline(self):
        print("\n== Service Worker, cache e offline ==")
        idx = (ROOT / "sw.js").read_text(encoding="utf-8")
        expected = re.search(r'const VERSION = "([^"]+)"', idx).group(1)
        sw = {"expected": expected}
        ctx, page = self.new_page(where="sw")
        try:
            r = page.request.get(self.site + "/sw.js?cb=" + str(int(time.time())))
            served = re.search(r'const VERSION = "([^"]+)"', r.text()).group(1) if r.ok else f"HTTP {r.status}"
            sw["served"] = served
            self.check(f"SW servido na versão esperada ({expected})", served == expected, served)
            self.check("SW servido inclui css/forge-reorg.css e js/reorg.js no shell", r.ok and "./css/forge-reorg.css" in r.text() and "./js/reorg.js" in r.text())
            reg = page.evaluate("""async () => {
              if (!('serviceWorker' in navigator)) return { supported: false };
              const reg = await navigator.serviceWorker.ready;
              return { supported: true, scope: reg.scope, active: reg.active ? reg.active.state : null, script: reg.active ? reg.active.scriptURL : null };
            }""")
            cache_info = {}
            for _ in range(30):
                info = page.evaluate("""async () => {
                  const reg = await navigator.serviceWorker.ready;
                  const out = { active: reg.active ? reg.active.state : null, caches: {} };
                  for (const n of await caches.keys()) {
                    const c = await caches.open(n);
                    const keys = await c.keys();
                    const urls = keys.map(k => k.url);
                    out.caches[n] = {
                      count: urls.length,
                      hasReorg: urls.some(u => u.includes('js/reorg.js')),
                      hasCss: urls.some(u => u.includes('css/forge-reorg.css')),
                      hasIndex: urls.some(u => /index\\.html$/.test(u))
                    };
                  }
                  return out;
                }""")
                cache_info = info["caches"]
                reg = dict(reg, active=info["active"])
                root = cache_info.get(expected + "-cache") or {}
                if reg.get("active") == "activated" and root.get("hasReorg") and root.get("hasCss") and root.get("hasIndex"):
                    break
                page.wait_for_timeout(400)
            sw["registration"] = reg
            sw["caches"] = cache_info
            root = cache_info.get(expected + "-cache") or {}
            self.check(f"SW registrado e cache {expected}-cache contém index, css/forge-reorg.css e js/reorg.js", reg.get("supported") and reg.get("active") == "activated" and root.get("hasReorg") and root.get("hasCss") and root.get("hasIndex"), root)
            page.evaluate("""() => {
              const s = Storage.get();
              if (s.done.indexOf('math-0-0') === -1) s.done.push('math-0-0');
              if (s.done.indexOf('math-0-1') === -1) s.done.push('math-0-1');
              s.xp = 77;
              Storage.save();
            }""")
            page.wait_for_timeout(400)
            ctx.set_offline(True)
            page.reload(wait_until="domcontentloaded", timeout=60000)
            page.wait_for_function("window.__forgeReady === true", timeout=60000)
            page.wait_for_timeout(650)
            off = page.evaluate("""() => ({
              hash: location.hash,
              cards: document.querySelectorAll('#view .rg-track-card').length,
              count: (document.getElementById('view').innerText || '').includes('13 matérias · 563 aulas · 67 laboratórios'),
              nav: Array.from(document.querySelectorAll('#primaryNav [data-nav]')).map(b => b.innerText.replace(/\\s+/g, ' ').trim()),
              done: Storage.get().done.filter(x => x === 'math-0-0' || x === 'math-0-1').length,
              xp: Number(Storage.get().xp) || 0,
              lastGood: !!localStorage.getItem('forge.study.v10.lastGood'),
              overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
            })""")
            page.evaluate("() => { location.hash = '#/materia/networks'; }")
            page.wait_for_selector('.rg-subject[data-subject="networks"]', timeout=8000)
            page.wait_for_timeout(300)
            off["modules"] = page.evaluate("document.querySelectorAll('.rg-subject details.rg-module').length")
            off["hasSearch"] = page.evaluate("!!document.getElementById('searchBtn')")
            sw["offline"] = off
            self.check("offline: reload pelo SW mantém 13 matérias, 4 destinos, contadores e progresso intacto", off["cards"] == 13 and off["count"] and off["nav"] == ["Matérias", "Continuar", "Revisão", "Eu"] and off["done"] == 2 and off["xp"] == 77 and off["lastGood"] and off["overflow"] <= 1, off)
            self.check("offline: SPA continua funcionando (abre Redes com 11 módulos e busca disponível)", off["modules"] == 11 and off["hasSearch"], {"modules": off["modules"], "search": off["hasSearch"]})
            ctx.set_offline(False)
        finally:
            ctx.close()
        sw_errs = [e for e in self.console_errors if e["where"] == "sw"]
        sw["consoleErrors"] = sw_errs[:8]
        self.console_errors = [e for e in self.console_errors if e["where"] != "sw"]
        self.info("sw", sw)

    # ------------------------------------------------------------------ launch / finish
    def launch(self):
        self.chrome = find_chrome(self.args.chrome)
        self.pw = sync_playwright().start()
        kwargs = {"headless": True, "args": ["--disable-dev-shm-usage"]}
        if self.chrome:
            kwargs["executable_path"] = self.chrome
        self.browser = self.pw.chromium.launch(**kwargs)
        self.data["chrome"] = self.chrome or "playwright-chromium"

    def close(self):
        try:
            if self.browser:
                self.browser.close()
        finally:
            if self.pw:
                self.pw.stop()

    def finish(self):
        print("\n== fechamento ==")
        self.check("console limpo (zero erros JS/rede em todas as telas e provas)", len(self.console_errors) == 0, self.console_errors[:6])
        self.data["consoleErrors"] = self.console_errors[:40]
        passed = sum(1 for c in self.checks if c["ok"])
        failed = [c for c in self.checks if not c["ok"]]
        self.data["summary"] = {"passed": passed, "failed": len(failed), "total": len(self.checks)}
        self.data["failed"] = [c["name"] for c in failed]
        self.json_path.write_text(json.dumps(self.data, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"\nRESULTADO {self.data['label']}: {passed}/{len(self.checks)} checagens passaram; {len(failed)} falharam.")
        if failed:
            print("FALHAS:", [c["name"] for c in failed][:14])
        print("JSON:", self.json_path)
        return 0 if not failed else 1


def main():
    ap = argparse.ArgumentParser(description="Prova da Reorganização Total do Forge")
    ap.add_argument("--base", default=DEFAULT_BASE)
    ap.add_argument("--label", default="local")
    ap.add_argument("--out", default="docs/premium-proof/reorg")
    ap.add_argument("--json", default=None)
    ap.add_argument("--axe", default=None)
    ap.add_argument("--chrome", default=None)
    args = ap.parse_args()
    if not args.json:
        args.json = f"docs/premium-proof/reorg/prova-{args.label}.json"
    proof = Proof(args)
    proof.launch()
    try:
        proof.static_checks()
        proof.run_core_screens()
        proof.run_isolation()
        proof.run_flows()
        proof.run_search()
        proof.run_eu()
        proof.run_seeded_review()
        proof.run_jargon()
        proof.run_responsive_a11y()
        proof.run_sw_offline()
    finally:
        proof.close()
    return proof.finish()


if __name__ == "__main__":
    sys.exit(main())




