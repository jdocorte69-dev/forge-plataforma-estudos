#!/usr/bin/env python3
"""FORGE Catálogo — prova ponta a ponta em browser real.

Cobre a home em formato de catálogo de matérias e a página própria de cada
matéria (Aulas, Labs, Exercícios, Resumos, Projetos), contadores 13/563,
progresso preservado em forge.study.*, continuar estudando, modo foco,
navegação por teclado, responsividade 375px, axe-core AA e screenshots.

Uso (com o servidor local de testes ativo):
    python tests/serve_prod.py 8765
    python -X utf8 tests/forge_catalogo_proof.py

Variáveis opcionais:
    FORGE_BASE       URL da home (padrão http://127.0.0.1:8765/index.html)
    FORGE_AXE_PATH   caminho do axe.min.js (padrão procura no cache local)
"""

import glob
import os
import sys

sys.stdout.reconfigure(encoding="utf-8")

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROOF_DIR = os.path.join(ROOT, "docs", "catalog-proof")
BASE = os.environ.get("FORGE_BASE", "http://127.0.0.1:8765/index.html")

ORDER = [
    "math", "mathfund", "c", "linux", "networks", "databases", "software",
    "systems", "arch", "assembly", "ai", "cs", "security",
]
LESSONS = {
    "math": 83, "mathfund": 25, "c": 74, "linux": 34, "networks": 64,
    "databases": 18, "software": 29, "systems": 31, "arch": 50,
    "assembly": 35, "ai": 45, "cs": 48, "security": 27,
}
MODULES = {
    "math": 14, "mathfund": 3, "c": 13, "linux": 8, "networks": 11,
    "databases": 2, "software": 6, "systems": 6, "arch": 6,
    "assembly": 7, "ai": 8, "cs": 8, "security": 8,
}
LABS = {
    "math": 15, "mathfund": 15, "c": 14, "linux": 10, "networks": 9,
    "databases": 8, "software": 8, "systems": 10, "arch": 0,
    "assembly": 0, "ai": 0, "cs": 11, "security": 11,
}
PROJECTS = {
    "math": 2, "mathfund": 1, "c": 8, "linux": 4, "networks": 3,
    "databases": 2, "software": 5, "systems": 4, "arch": 0,
    "assembly": 0, "ai": 0, "cs": 0, "security": 0,
}
TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
STORAGE_KEYS = ["forge.study.v10", "forge.study.v10.lastGood"]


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
    page.wait_for_function("window.__forgeReady === true", timeout=30000)
    page.wait_for_timeout(250)


def go_home(page):
    page.evaluate("goToPage('dashboard')")
    page.wait_for_timeout(220)


def open_subject(page, key, tab=None):
    page.evaluate("k => openSubject(k)", key)
    page.wait_for_timeout(200)
    if tab:
        page.evaluate("t => CatalogSubject.setTab(t)", tab)
        page.wait_for_timeout(130)


def read_home(page):
    return page.evaluate(
        """() => {
      const cards = Array.from(document.querySelectorAll('#fcGrid .fc-card'));
      const rect = el => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom) }; };
      return {
        page: document.getElementById('view').dataset.page,
        fcHome: document.getElementById('view').dataset.fcHome,
        title: document.getElementById('pageTitle').textContent,
        cards: cards.map(c => ({
          k: c.dataset.k,
          lessons: Number(c.dataset.lessons),
          name: c.querySelector('.fc-card-title').innerText.replace(/\\s+/g, ' ').trim(),
          desc: (c.querySelector('.fc-card-desc') || {}).textContent || '',
          mono: (c.querySelector('.fc-mono') || {}).textContent || '',
          level: (() => { const el = c.querySelector('.fc-card-top .fc-level'); return el ? (el.getAttribute('data-level') || '') : ''; })(),
          progress: (() => { const b = c.querySelector('[role=progressbar]'); return b ? { now: b.getAttribute('aria-valuenow'), min: b.getAttribute('aria-valuemin'), max: b.getAttribute('aria-valuemax'), text: b.getAttribute('aria-valuetext'), label: b.getAttribute('aria-label'), width: b.querySelector('i').style.width } : null; })(),
          meta: c.querySelector('.fc-card-meta').innerText.replace(/\\s+/g, ' ').trim()
        })),
        countText: document.getElementById('fcCatalogCount').textContent,
        secondary: Array.from(document.querySelectorAll('.fc-secondary .fc-quick strong')).map(x => x.textContent.trim()),
        cta: Array.from(document.querySelectorAll('#view .fc-cta')).map(b => b.textContent.trim()),
        old: ['f7HeroRoot', 'f7MapRoot', 'f7HubRoot', 'f8Onboard', 'f9HomeRoot', 'forge4Widgets'].filter(id => document.getElementById(id)),
        homeSections: Array.from(document.querySelectorAll('#view .fc-home > *')).map(x => x.className),
        overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        gradients: Array.from(document.querySelectorAll('#view .fc-card, #view .fc-cta, #view .fc-quick, #view .fc-tab')).map(el => getComputedStyle(el).backgroundImage).filter(v => v && v !== 'none'),
        rects: {
          cta: Array.from(document.querySelectorAll('#view .fc-cta')).map(rect),
          cards: cards.slice(0, 2).map(rect),
          search: rect(document.getElementById('fcSearch')),
          quicks: Array.from(document.querySelectorAll('.fc-secondary .fc-quick')).map(rect)
        },
        fontSize: {
          desc: getComputedStyle(document.querySelector('.fc-card-desc')).fontSize,
          title: getComputedStyle(document.querySelector('.fc-card-title')).fontSize
        }
      };
    }"""
    )


def read_subject(page):
    return page.evaluate(
        """() => {
      const v = document.getElementById('view');
      const mods = Array.from(document.querySelectorAll('#fc-panel-aulas .fc-module'));
      const tabs = {};
      for (const t of ['aulas', 'labs', 'exercicios', 'resumos', 'projetos']) {
        const btn = document.getElementById('fc-tab-' + t);
        const panel = document.getElementById('fc-panel-' + t);
        const count = btn ? btn.querySelector('.fc-tab-count') : null;
        tabs[t] = {
          label: btn ? btn.textContent.replace(/\\s+/g, ' ').trim() : '',
          selected: btn ? btn.getAttribute('aria-selected') : null,
          tabIndex: btn ? btn.getAttribute('tabindex') : null,
          hidden: panel ? panel.hidden : null,
          count: count ? count.textContent.trim() : '',
          textLen: panel ? panel.innerText.trim().length : 0,
          emptyBoxes: panel ? panel.querySelectorAll('.fc-empty-box').length : 0,
          labs: panel ? panel.querySelectorAll('.fc-lab').length : 0,
          exRows: panel ? panel.querySelectorAll('.fc-ex-row').length : 0,
          resRows: panel ? panel.querySelectorAll('.fc-res-row').length : 0,
          projectCards: panel ? panel.querySelectorAll('.fc-project[data-fc-project]').length : 0,
          portfolio: panel ? panel.querySelectorAll('.fc-portfolio-item').length : 0
        };
      }
      return {
        page: v.dataset.page,
        subject: v.dataset.fcSubject,
        pageTitle: document.getElementById('pageTitle').textContent,
        title: (document.querySelector('.fc-subject-title') || {}).textContent || '',
        desc: (document.querySelector('.fc-subject-desc') || {}).textContent || '',
        hasBack: !!document.querySelector('.fc-subject .fc-back'),
        ctaText: (document.querySelector('.fc-subject-actions .fc-cta') || {}).textContent || '',
        progressText: (document.querySelector('.fc-progress-text') || {}).textContent || '',
        headerLevel: (document.querySelector('.fc-subject-progress .fc-level') || {}).textContent || '',
        progressBar: (() => { const b = document.querySelector('.fc-subject-progress [role=progressbar]'); return b ? { now: b.getAttribute('aria-valuenow'), text: b.getAttribute('aria-valuetext') } : null; })(),
        tabs,
        panels: document.querySelectorAll('.fc-panels > .fc-panel').length,
        modules: mods.length,
        moduleNames: mods.map(m => (m.querySelector('.fc-module-name') || {}).textContent.trim()),
        moduleLevels: mods.map(m => { const el = m.querySelector('.fc-module-sum .fc-level'); return el ? (el.getAttribute('data-level') || '') : ''; }),
        moduleLevelNames: mods.map(m => (m.querySelector('.fc-level-name') || {}).textContent.trim()),
        moduleCounts: mods.map(m => (m.querySelector('.fc-module-meta') || {}).textContent.trim()),
        lessons: document.querySelectorAll('#fc-panel-aulas .fc-lesson').length,
        lessonStatuses: Array.from(document.querySelectorAll('#fc-panel-aulas .fc-lesson')).slice(0, 4).map(l => (l.querySelector('.fc-status') || {}).textContent.trim()),
        lessonActions: Array.from(document.querySelectorAll('#fc-panel-aulas .fc-lesson')).slice(0, 4).map(l => (l.querySelector('.fc-lesson-actions') || {}).innerText.replace(/\\n/g, ' / ')),
        openModules: mods.filter(m => m.open).length,
        overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth
      };
    }"""
    )


def main():
    proof = Proof()
    axe = find_axe()
    os.makedirs(PROOF_DIR, exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1360, "height": 900}, locale="pt-BR")
        page = context.new_page()
        errors = []

        def on_console(msg):
            if msg.type != "error":
                return
            loc = (msg.location or {}).get("url", "")
            if "fonts.googleapis.com" in loc or "fonts.gstatic.com" in loc:
                return  # fonte externa opcional; o app tem fallback local
            errors.append(msg.text)

        page.on("console", on_console)
        page.on("pageerror", lambda exc: errors.append("PAGEERROR: " + str(exc)))
        page.goto(BASE, wait_until="domcontentloaded")
        wait_ready(page)

        # ---------------------------------------------------------------
        # 1. Home = catálogo de 13 matérias
        # ---------------------------------------------------------------
        home = {}

        def c_home_catalog():
            home.update(read_home(page))
            assert home["page"] == "dashboard" and home["fcHome"] == "1", (home["page"], home["fcHome"])
            keys = [c["k"] for c in home["cards"]]
            assert keys == ORDER, keys
            assert home["old"] == [], home["old"]
            assert home["homeSections"] == ["fc-home-head", "fc-catalog", "fc-secondary"], home["homeSections"]
            assert home["secondary"] == ["Revisão do dia", "Labs", "Projetos", "Resumos e livros"], home["secondary"]
            assert home["cta"] == ["Continuar estudando"], home["cta"]
            assert all(c["level"].startswith("N") for c in home["cards"]), [c["level"] for c in home["cards"]]
            for c in home["cards"]:
                assert len(c["desc"]) > 20, c["k"]
                assert c["mono"] and len(c["mono"]) <= 2, (c["k"], c["mono"])
                assert c["name"], c["k"]
                assert c["progress"] is not None, c["k"]
                for attr in ("now", "min", "max", "text", "label", "width"):
                    assert c["progress"][attr] not in (None, ""), (c["k"], attr)
            return f"13 cards, ordem canônica, sem resíduos da home antiga"

        proof.check("home: só catálogo, 13 cards na ordem canônica", c_home_catalog)

        def c_home_counts():
            cards = home["cards"]
            assert len(cards) == 13, len(cards)
            got = {c["k"]: c["lessons"] for c in cards}
            assert got == LESSONS, got
            assert sum(got.values()) == 563, sum(got.values())
            assert home["countText"] == "13 matérias · 563 aulas", home["countText"]
            assert all(c["progress"]["width"] == "0%" for c in cards), [c["progress"]["width"] for c in cards]
            return "13 matérias · 563 aulas"

        proof.check("home: contadores fecham 13 matérias / 563 aulas", c_home_counts)

        def c_home_no_gradient():
            assert home["gradients"] == [], home["gradients"]
            return "sem gradientes nos componentes do catálogo"

        proof.check("home: 1 cor de destaque, sem gradiente roxo/azul", c_home_no_gradient)

        def c_search():
            try:
                page.fill("#fcSearch", "linux")
                page.wait_for_timeout(120)
                vis = page.evaluate("Array.from(document.querySelectorAll('#fcGrid .fc-card')).filter(c => !c.hidden).map(c => c.dataset.k)")
                assert vis == ["linux"], vis
                assert page.inner_text("#fcCatalogCount") == "1 de 13 matérias", page.inner_text("#fcCatalogCount")
                page.fill("#fcSearch", "matematica")
                page.wait_for_timeout(120)
                vis = page.evaluate("Array.from(document.querySelectorAll('#fcGrid .fc-card')).filter(c => !c.hidden).map(c => c.dataset.k)")
                assert sorted(vis) == ["math", "mathfund"], vis
                page.fill("#fcSearch", "xyzabc")
                page.wait_for_timeout(120)
                vis = page.evaluate("Array.from(document.querySelectorAll('#fcGrid .fc-card')).filter(c => !c.hidden).length")
                assert vis == 0, vis
                assert page.locator("#fcEmpty").is_visible(), "mensagem vazia deveria aparecer"
                assert "Nenhuma matéria encontrada" in page.inner_text("#fcEmpty")
                page.fill("#fcSearch", "redes")
                page.wait_for_timeout(120)
                page.evaluate("CatalogHome.refresh()")
                page.wait_for_timeout(120)
                assert page.input_value("#fcSearch") == "redes", "refresh deve preservar a busca"
                vis = page.evaluate("Array.from(document.querySelectorAll('#fcGrid .fc-card')).filter(c => !c.hidden).map(c => c.dataset.k)")
                assert sorted(vis) == ["ai", "networks"], vis
                page.fill("#fcSearch", "")
                page.wait_for_timeout(120)
                vis = page.evaluate("Array.from(document.querySelectorAll('#fcGrid .fc-card')).filter(c => !c.hidden).length")
                assert vis == 13, vis
                assert page.inner_text("#fcCatalogCount") == "13 matérias · 563 aulas"
                assert not page.locator("#fcEmpty").is_visible()
                return "filtra sem acento (matematica → 2), estado vazio, refresh preserva a busca"
            finally:
                page.fill("#fcSearch", "")
                page.wait_for_timeout(120)
                page.evaluate("document.activeElement && document.activeElement.blur && document.activeElement.blur()")

        proof.check("home: busca local no catálogo", c_search)

        # Screenshots desktop (estado limpo)
        page.screenshot(path=os.path.join(PROOF_DIR, "depois-home-desktop.png"))
        page.screenshot(path=os.path.join(PROOF_DIR, "depois-home-desktop-full.png"), full_page=True)

        # ---------------------------------------------------------------
        # 2. Celular 375px: home
        # ---------------------------------------------------------------
        page.set_viewport_size({"width": 375, "height": 812})
        page.wait_for_timeout(300)
        mobile_home = {}

        def c_mobile_home():
            mobile_home.update(read_home(page))
            assert mobile_home["overflowX"] == 0, mobile_home["overflowX"]
            assert len(mobile_home["cards"]) == 13
            r = mobile_home["rects"]
            assert r["cards"][0]["x"] == r["cards"][1]["x"], r["cards"]
            assert r["cards"][1]["top"] > r["cards"][0]["bottom"], r["cards"]
            assert r["cards"][0]["right"] <= 375 and r["cards"][0]["w"] >= 300, r["cards"][0]
            assert r["cta"][0]["h"] >= 44 and r["cta"][0]["right"] <= 375, r["cta"][0]
            assert r["search"]["h"] >= 44 and r["search"]["right"] <= 375, r["search"]
            for q in r["quicks"]:
                assert q["h"] >= 44 and q["right"] <= 375, q
            assert all(c["progress"]["width"] == "0%" for c in mobile_home["cards"])
            return f"1 coluna, CTA {r['cta'][0]['h']}px, cartão {r['cards'][0]['w']}px, sem overflow"

        proof.check("375px: home sem overflow, 1 coluna, alvos ≥44px", c_mobile_home)
        page.screenshot(path=os.path.join(PROOF_DIR, "depois-home-375.png"))
        page.screenshot(path=os.path.join(PROOF_DIR, "depois-home-375-full.png"), full_page=True)

        # Clicar de verdade no card de Matemática (mobile)
        page.locator("#fcGrid .fc-card[data-k='math'] .fc-card-open").click()
        page.wait_for_timeout(350)
        mobile_subject = {}

        def c_mobile_subject():
            mobile_subject.update(read_subject(page))
            assert mobile_subject["page"] == "subject" and mobile_subject["subject"] == "math", (mobile_subject["page"], mobile_subject["subject"])
            assert mobile_subject["title"] == "Matemática"
            assert mobile_subject["overflowX"] == 0, mobile_subject["overflowX"]
            tabs = page.evaluate(
                """() => Array.from(document.querySelectorAll('.fc-tabs .fc-tab')).map(b => {
                  const r = b.getBoundingClientRect();
                  return { t: b.dataset.fcTab, w: Math.round(r.width), h: Math.round(r.height), left: Math.round(r.left), right: Math.round(r.right) };
                })"""
            )
            assert len(tabs) == 5, tabs
            for t in tabs:
                assert t["h"] >= 44, t
                assert t["left"] >= 0 and t["right"] <= 375, t
            bar = page.evaluate("(() => { const el = document.querySelector('.fc-tabs'); return el.scrollWidth - el.clientWidth; })()")
            assert bar == 0, bar
            worst = page.evaluate(
                """() => {
                  let maxRight = 0, culprit = '';
                  document.querySelectorAll('.fc-subject *').forEach(el => {
                    if (el.offsetParent === null) return;
                    const r = el.getBoundingClientRect();
                    if (r.width > 0 && r.right > maxRight) { maxRight = r.right; culprit = el.tagName + '.' + el.className; }
                  });
                  return { maxRight: Math.round(maxRight), culprit };
                }"""
            )
            assert worst["maxRight"] <= 375, worst
            cta = page.evaluate("(() => { const r = document.querySelector('.fc-subject-actions .fc-cta').getBoundingClientRect(); return { h: Math.round(r.height), w: Math.round(r.width), right: Math.round(r.right) }; })()")
            assert cta["h"] >= 44 and cta["right"] <= 375, cta
            first_actions = page.evaluate("Array.from(document.querySelectorAll('#fc-panel-aulas .fc-lesson .fc-lesson-actions button')).slice(0, 2).map(b => Math.round(b.getBoundingClientRect().height))")
            assert first_actions and all(h >= 44 for h in first_actions), first_actions
            return f"abas visíveis em grade ({tabs[0]['h']}px), CTA {cta['h']}px, sem overflow"

        proof.check("375px: página de Matemática sem overflow e abas visíveis", c_mobile_subject)
        page.screenshot(path=os.path.join(PROOF_DIR, "depois-materia-375.png"))

        # Volta para desktop mantendo a página de Matemática aberta
        page.set_viewport_size({"width": 1360, "height": 900})
        page.wait_for_timeout(300)
        subject = {}

        def c_subject_open():
            subject.update(read_subject(page))
            assert subject["page"] == "subject" and subject["subject"] == "math"
            assert subject["pageTitle"] == "Matéria", subject["pageTitle"]
            assert subject["title"] == "Matemática"
            assert len(subject["desc"]) > 20
            assert subject["hasBack"] and subject["ctaText"] == "Continuar estudando"
            assert len(subject["tabs"]) == 5
            assert [t for t, d in subject["tabs"].items() if d["selected"] == "true"] == ["aulas"], subject["tabs"]
            assert subject["tabs"]["aulas"]["hidden"] is False
            for t in ("labs", "exercicios", "resumos", "projetos"):
                assert subject["tabs"][t]["hidden"] is True, t
            assert subject["panels"] == 5 and subject["overflowX"] == 0
            assert subject["modules"] == MODULES["math"] == 14, subject["modules"]
            assert subject["lessons"] == 83, subject["lessons"]
            assert subject["moduleNames"][0].endswith("Aritmética e números"), subject["moduleNames"][0]
            assert all(lv.startswith("N") for lv in subject["moduleLevels"]), subject["moduleLevels"]
            assert subject["moduleLevels"][0] == "N1", subject["moduleLevels"][0]
            assert all(subject["moduleLevelNames"]), subject["moduleLevelNames"]
            assert subject["moduleCounts"][0] == "0/5 aulas", subject["moduleCounts"][0]
            assert subject["openModules"] == 14
            assert subject["lessonStatuses"] == ["Disponível", "Bloqueada", "Bloqueada", "Bloqueada"], subject["lessonStatuses"]
            assert "Abrir aula" in subject["lessonActions"][0]
            assert "Conclua a aula anterior" in subject["lessonActions"][1]
            return "cabeçalho, abas, 14 módulos, 83 aulas, N1, bloqueio sequencial"

        proof.check("matemática: página própria com Aulas, Labs, Exercícios, Resumos, Projetos", c_subject_open)
        page.screenshot(path=os.path.join(PROOF_DIR, "depois-materia-desktop.png"))

        def c_tab_counts():
            counts = {t: d["count"] for t, d in subject["tabs"].items()}
            assert counts == {"aulas": "83", "labs": "15", "exercicios": "830", "resumos": "21", "projetos": "2"}, counts
            return counts

        proof.check("matemática: contadores das abas", c_tab_counts)

        def c_keyboard():
            page.locator("#fc-tab-aulas").focus()
            page.keyboard.press("ArrowRight")
            page.wait_for_timeout(80)
            assert page.get_attribute("#fc-tab-labs", "aria-selected") == "true"
            assert page.evaluate("document.activeElement.id") == "fc-tab-labs"
            assert page.evaluate("document.getElementById('fc-panel-labs').hidden") is False
            page.keyboard.press("End")
            page.wait_for_timeout(80)
            assert page.get_attribute("#fc-tab-projetos", "aria-selected") == "true"
            page.keyboard.press("Home")
            page.wait_for_timeout(80)
            assert page.get_attribute("#fc-tab-aulas", "aria-selected") == "true"
            page.keyboard.press("ArrowLeft")
            page.wait_for_timeout(80)
            assert page.get_attribute("#fc-tab-projetos", "aria-selected") == "true"
            page.locator("#fc-tab-aulas").click()
            page.wait_for_timeout(100)
            assert page.get_attribute("#fc-tab-aulas", "aria-selected") == "true"
            return "setas, Home/End e clique"

        proof.check("matemática: abas acessíveis por teclado", c_keyboard)

        def c_labs():
            open_subject(page, "math", "labs")
            data = read_subject(page)
            assert data["tabs"]["labs"]["hidden"] is False
            assert data["tabs"]["labs"]["labs"] == 15, data["tabs"]["labs"]
            txt = page.inner_text("#fc-panel-labs")
            assert "Laboratórios interativos" in txt and "Labs do catálogo · Matemática" in txt
            page.locator("#fc-panel-labs .fc-lab button", has_text="Ver detalhes").first.click()
            page.wait_for_timeout(200)
            try:
                assert page.locator(".modal-overlay").count() == 1, "modal de detalhes não abriu"
                assert page.locator(".modal-overlay h2").inner_text().strip() != ""
            finally:
                page.keyboard.press("Escape")
                page.wait_for_timeout(150)
            assert page.locator(".modal-overlay").count() == 0, "Escape deve fechar o modal"
            return "15 labs de Matemática + modal de detalhes"

        proof.check("matemática › Labs: lista da matéria e detalhes", c_labs)

        def c_exercises():
            open_subject(page, "math", "exercicios")
            data = read_subject(page)
            assert data["tabs"]["exercicios"]["exRows"] == 83, data["tabs"]["exercicios"]["exRows"]
            txt = page.inner_text("#fc-panel-exercicios")
            assert "830 questões em 83 aulas." in txt
            page.locator("#fc-panel-exercicios .fc-ex-row button").first.click()
            page.wait_for_timeout(650)
            lesson = page.evaluate(
                """() => {
                  const el = document.getElementById('lesson-step-exercises');
                  const r = el ? el.getBoundingClientRect() : null;
                  return { page: document.getElementById('view').dataset.page, top: r ? Math.round(r.top) : null, scrollY: Math.round(window.scrollY) };
                }"""
            )
            assert lesson["page"] == "lesson", lesson
            assert lesson["scrollY"] > 400 and lesson["top"] is not None and 0 <= lesson["top"] <= 400, lesson
            page.locator("#view button", has_text="Voltar à matéria").click()
            page.wait_for_timeout(280)
            back = page.evaluate("(() => ({ page: document.getElementById('view').dataset.page, subj: document.getElementById('view').dataset.fcSubject, tab: document.getElementById('fc-tab-exercicios').getAttribute('aria-selected'), hidden: document.getElementById('fc-panel-exercicios').hidden }))()")
            assert back == {"page": "subject", "subj": "math", "tab": "true", "hidden": False}, back
            return "83 linhas, Praticar rola até #lesson-step-exercises e voltar mantém a aba"

        proof.check("matemática › Exercícios: Praticar abre a aula no bloco certo", c_exercises)

        def c_summaries_math():
            open_subject(page, "math", "resumos")
            data = read_subject(page)
            assert data["tabs"]["resumos"]["resRows"] == 21, data["tabs"]["resumos"]["resRows"]
            txt = page.inner_text("#fc-panel-resumos")
            for head in ("Resumos de matemática", "Análises de livros", "Livros e fontes em PDF"):
                assert head in txt, head
            page.locator("#fc-panel-resumos .fc-res-row button", has_text="Abrir resumos").first.click()
            page.wait_for_timeout(500)
            res = page.evaluate("(() => ({ page: document.getElementById('view').dataset.page, book: SummariesPage.state.book, len: document.getElementById('view').innerText.length }))()")
            assert res["page"] == "summaries" and res["book"] == "O_Algebrista" and res["len"] > 500, res
            return "13 livros de matemática + 5 análises + 3 PDFs; abre resumo do livro"

        proof.check("matemática › Resumos: acervo, análises e fontes", c_summaries_math)

        def c_summaries_mathfund():
            open_subject(page, "mathfund", "resumos")
            rows = page.evaluate(
                """() => {
                  const cards = Array.from(document.querySelectorAll('#fc-panel-resumos .fc-subcard'));
                  const first = cards[0] ? Array.from(cards[0].querySelectorAll('.fc-res-title')).map(x => x.textContent) : [];
                  return { total: document.querySelectorAll('#fc-panel-resumos .fc-res-row').length, first };
                }"""
            )
            assert rows["total"] == 11, rows["total"]
            assert len(rows["first"]) == 2 and not any("FME" in t for t in rows["first"]), rows["first"]
            return f"2 livros de introdução + 2 análises + 7 PDFs = {rows['total']}"

        proof.check("matemática — fundamentos › Resumos: só títulos de introdução", c_summaries_mathfund)

        def c_book_summary():
            open_subject(page, "software", "resumos")
            data = read_subject(page)
            assert data["tabs"]["resumos"]["resRows"] == 7, data["tabs"]["resumos"]["resRows"]
            txt = page.inner_text("#fc-panel-resumos")
            assert "Resumos de matemática" not in txt and "Análises de livros" in txt
            page.locator("#fc-panel-resumos .fc-res-row button", has_text="Ler resumo").first.click()
            page.wait_for_timeout(500)
            res = page.evaluate("(() => ({ page: document.getElementById('view').dataset.page, len: document.getElementById('view').innerText.length, h: (document.querySelector('#view h1, #view h2') || {}).textContent || '' }))()")
            assert res["page"] == "book-summary" and res["len"] > 500 and res["h"], res
            assert "Structure and Interpretation" in res["h"], res["h"]
            return "abre a página book-summary via Forge9UI.goToBook"

        proof.check("software › Resumos: análise de livro abre em book-summary", c_book_summary)

        def c_projects_math():
            open_subject(page, "math", "projetos")
            data = read_subject(page)
            assert data["tabs"]["projetos"]["projectCards"] == 2, data["tabs"]["projetos"]
            assert data["tabs"]["projetos"]["portfolio"] == 2, data["tabs"]["projetos"]
            txt = page.inner_text("#fc-panel-projetos")
            assert "P2" in txt and "P4" in txt and "â€”" not in txt
            first_check = page.locator("#fc-panel-projetos .fc-project[data-fc-project] .fc-check input").first
            first_check.check()
            page.wait_for_timeout(150)
            assert page.evaluate("Storage.isLabDone('proj2-0')") is True, "entregável do projeto não foi salvo"
            first_port = page.locator("#fc-panel-projetos .fc-portfolio-item .fc-check input").first
            first_port.check()
            page.wait_for_timeout(150)
            assert page.evaluate("Boolean((Storage.get().mastery || {})['portfolio-P2-0'])") is True, "evidência de portfólio não foi salva"
            page.locator("#fc-panel-projetos button", has_text="Ver todos os projetos").click()
            page.wait_for_timeout(300)
            assert page.evaluate("document.getElementById('view').dataset.page") == "projects"
            assert "Projetos integradores" in page.inner_text("#view h1")
            return "2 projetos + 2 do portfólio P0–P10; checks persistem em labDone/mastery"

        proof.check("matemática › Projetos: ligados à matéria e com progresso salvo", c_projects_math)

        # ---------------------------------------------------------------
        # 3. Progresso preservado + continuar estudando
        # ---------------------------------------------------------------
        go_home(page)
        def c_storage_keys():
            keys = page.evaluate("Object.keys(localStorage).sort()")
            keys = [k for k in keys if not k.startswith("forge.study.")]
            assert keys == [], keys
            study = sorted(k for k in page.evaluate("Object.keys(localStorage)") if k.startswith("forge.study."))
            assert study == STORAGE_KEYS, study
            assert page.evaluate("Boolean((Storage.get().mastery || {})['portfolio-P2-0']) && Storage.isLabDone('proj2-0')") is True
            return "chaves forge.study.* intactas; nenhuma chave nova"

        proof.check("progresso: chaves forge.study.* preservadas", c_storage_keys)

        seeded = {}

        def c_seed_progress():
            seeded.update(page.evaluate(
                """() => {
              const s = Storage.get();
              s.done.push('math-0-0', 'math-0-1');
              Storage.save();
              goToPage('dashboard');
              return { keys: Object.keys(localStorage).sort() };
            }"""
            ))
            page.wait_for_timeout(280)
            seeded.update(read_home(page))
            card = next(c for c in seeded["cards"] if c["k"] == "math")
            assert card["meta"] == "83 aulas 2 concluídas · 2%", card["meta"]
            assert card["progress"]["now"] == "2" and card["progress"]["width"] == "2%", card["progress"]
            assert card["progress"]["text"] == "2 de 83 aulas concluídas (2%)", card["progress"]["text"]
            assert sum(c["lessons"] for c in seeded["cards"]) == 563
            assert seeded["countText"] == "13 matérias · 563 aulas"
            assert seeded["keys"] == STORAGE_KEYS, seeded["keys"]
            assert page.evaluate("CatalogHome.continueTarget().id") == "math-0-2"
            assert page.inner_text(".fc-continue-hint") == "Matemática · Porcentagem e juros", page.inner_text(".fc-continue-hint")
            return "card Matemática 2/83 (2%) e alvo da continuação = math-0-2"

        proof.check("progresso: semear 2 aulas atualiza card, barra e continuação", c_seed_progress)

        def c_reload_persists():
            wait_ready(page, reload=True)
            data = read_home(page)
            card = next(c for c in data["cards"] if c["k"] == "math")
            assert card["progress"]["now"] == "2" and card["meta"].endswith("2 concluídas · 2%"), card
            assert data["countText"] == "13 matérias · 563 aulas"
            assert page.evaluate("Storage.get().done.includes('math-0-0') && Storage.get().done.includes('math-0-1')")
            return "recarregou e manteve 2 aulas concluídas e 13/563"

        proof.check("progresso: sobrevive a reload sem perder nada", c_reload_persists)

        def c_continue_and_lesson():
            page.locator(".fc-continue .fc-cta").click()
            page.wait_for_timeout(450)
            info = page.evaluate(
                """() => {
                  const deep = document.getElementById('lesson-step-deep');
                  const btns = Array.from(document.querySelectorAll('#view button')).map(b => b.textContent.trim());
                  return {
                    page: document.getElementById('view').dataset.page,
                    h1: (document.querySelector('#view h1.h1') || {}).textContent || '',
                    prevNext: !!document.getElementById('lessonPrevNext'),
                    deepExists: !!deep, deepOpen: deep ? deep.open : null,
                    hasFocus: btns.some(t => /modo foco/i.test(t)),
                    backSubject: btns.some(t => /Voltar à matéria/.test(t)),
                    prevNextText: (document.getElementById('lessonPrevNext') || {}).innerText || ''
                  };
                }"""
            )
            assert info["page"] == "lesson" and info["h1"] == "Porcentagem e juros", info
            assert info["prevNext"] and info["prevNextText"].strip() != "", info
            assert info["deepExists"] and info["deepOpen"] is False, info
            assert info["hasFocus"] and info["backSubject"], info
            page.locator("#view button", has_text="Voltar à matéria").click()
            page.wait_for_timeout(300)
            subj = read_subject(page)
            assert subj["subject"] == "math" and subj["tabs"]["aulas"]["selected"] == "true", subj["subject"]
            assert subj["progressText"] == "2 de 83 aulas concluídas · 2%", subj["progressText"]
            assert subj["progressBar"]["now"] == "2"
            assert subj["moduleCounts"][0] == "2/5 aulas", subj["moduleCounts"][0]
            assert subj["lessonStatuses"] == ["Concluída", "Concluída", "Disponível", "Bloqueada"], subj["lessonStatuses"]
            assert subj["lessonActions"][0].startswith("Revisar aula") and subj["lessonActions"][2].startswith("Abrir aula"), subj["lessonActions"]
            return "aula com anterior/próxima, foco, aprofundamento fechado e volta à matéria"

        proof.check("aula: Continuar estudando abre a próxima e a aula mantém acessibilidade", c_continue_and_lesson)

        def c_focus():
            page.locator("#fc-panel-aulas .fc-lesson[data-fc-lesson='math-0-2'] button", has_text="Foco").click()
            page.wait_for_timeout(350)
            f1 = page.evaluate("(() => ({ page: document.getElementById('view').dataset.page, shell: !!document.querySelector('.focus-shell'), text: (document.querySelector('#view') || {}).innerText || '' }))()")
            assert f1["page"] == "focus" and f1["shell"], f1
            assert "Porcentagem e juros" in f1["text"]
            page.evaluate("Focus.exit()")
            page.wait_for_timeout(300)
            back = page.evaluate("(() => ({ page: document.getElementById('view').dataset.page, subj: document.getElementById('view').dataset.fcSubject, title: (document.querySelector('.fc-subject-title') || {}).textContent || '' }))()")
            assert back == {"page": "subject", "subj": "math", "title": "Matemática"}, back
            return "Foco a partir da matéria volta para a matéria"

        proof.check("foco: Focus.exit devolve para a página da matéria", c_focus)

        def c_last_session():
            first_c = page.evaluate("(() => { const l = lessons.find(x => x.id === 'c-0-0'); return { title: l.title }; })()")
            page.evaluate(
                """() => {
              const s = Storage.get();
              s.focus.lastSession = { lessonId: 'c-0-0', step: 0, blockMinutes: 25, remaining: 1500, savedAt: new Date().toISOString() };
              Storage.save();
              goToPage('dashboard');
            }"""
            )
            page.wait_for_timeout(300)
            assert page.evaluate("CatalogHome.continueTarget().id") == "c-0-0"
            hint = page.inner_text(".fc-continue-hint")
            assert hint == "C · " + first_c["title"], (hint, first_c)
            page.locator(".fc-continue .fc-cta").click()
            page.wait_for_timeout(420)
            h1 = page.evaluate("(document.querySelector('#view h1.h1') || {}).textContent || ''")
            assert h1 == first_c["title"], (h1, first_c)
            page.evaluate("(() => { const s = Storage.get(); delete s.focus.lastSession; Storage.save(); goToPage('dashboard'); })()")
            page.wait_for_timeout(250)
            return "última aula do modo foco tem prioridade em Continuar estudando"

        proof.check("continuar estudando: prioridade para a última aula/foco", c_last_session)

        # ---------------------------------------------------------------
        # 4. Todas as 13 matérias e todas as abas
        # ---------------------------------------------------------------
        all_subjects = []

        def c_all_subjects():
            data = page.evaluate(
                """keys => {
              const out = [];
              for (const k of keys) {
                openSubject(k);
                const tabs = {};
                for (const t of ['aulas', 'labs', 'exercicios', 'resumos', 'projetos']) {
                  CatalogSubject.setTab(t);
                  const panel = document.getElementById('fc-panel-' + t);
                  const countEl = document.querySelector('#fc-tab-' + t + ' .fc-tab-count');
                  tabs[t] = {
                    hidden: panel.hidden,
                    text: panel.innerText,
                    textLen: panel.innerText.trim().length,
                    count: countEl ? countEl.textContent.trim() : '',
                    emptyBoxes: panel.querySelectorAll('.fc-empty-box').length,
                    labs: panel.querySelectorAll('.fc-lab').length,
                    exRows: panel.querySelectorAll('.fc-ex-row').length,
                    resRows: panel.querySelectorAll('.fc-res-row').length,
                    projectCards: panel.querySelectorAll('.fc-project[data-fc-project]').length,
                    portfolio: panel.querySelectorAll('.fc-portfolio-item').length
                  };
                }
                CatalogSubject.setTab('aulas');
                const mods = Array.from(document.querySelectorAll('#fc-panel-aulas .fc-module'));
                out.push({
                  k,
                  page: document.getElementById('view').dataset.page,
                  subject: document.getElementById('view').dataset.fcSubject,
                  title: (document.querySelector('.fc-subject-title') || {}).textContent || '',
                  modules: mods.length,
                  lessons: document.querySelectorAll('#fc-panel-aulas .fc-lesson').length,
                  moduleLevels: mods.map(m => { const el = m.querySelector('.fc-module-sum .fc-level'); return el ? (el.getAttribute('data-level') || '') : ''; }),
                  tabs
                });
              }
              return out;
            }""",
                ORDER,
            )
            all_subjects.extend(data)
            canon_levels = page.evaluate(
                """keys => {
              const out = {};
              for (const k of keys) out[k] = ((CURRICULUM[k] || {}).modules || []).map((_, mi) => ForgeLevels.levelFor(k, mi));
              return out;
            }""",
                ORDER,
            )
            assert len(data) == 13, len(data)
            assert [d["k"] for d in data] == ORDER
            assert all(d["page"] == "subject" and d["subject"] == d["k"] for d in data)
            assert all(d["title"] for d in data)
            assert sum(d["lessons"] for d in data) == 563, sum(d["lessons"] for d in data)
            assert sum(d["tabs"]["exercicios"]["exRows"] for d in data) == 563, "uma linha de exercícios por aula"
            assert sum(int(d["tabs"]["exercicios"]["count"]) for d in data) == 5630, sum(int(d["tabs"]["exercicios"]["count"]) for d in data)
            for d in data:
                k = d["k"]
                assert d["modules"] == MODULES[k], (k, d["modules"], MODULES[k])
                assert d["lessons"] == LESSONS[k], (k, d["lessons"], LESSONS[k])
                assert d["moduleLevels"] == canon_levels[k], (k, d["moduleLevels"], canon_levels[k])
                assert all(lv.startswith("N") for lv in d["moduleLevels"]), (k, d["moduleLevels"])
                for t, tab in d["tabs"].items():
                    assert tab["hidden"] is False, (k, t)
                    assert tab["textLen"] > 80, (k, t, tab["textLen"])
                    for bad in ("undefined", "NaN", "â€”", "Ã©", "Ã£"):
                        assert bad not in tab["text"], (k, t, bad)
                assert d["tabs"]["aulas"]["count"] == str(LESSONS[k]), (k, d["tabs"]["aulas"]["count"])
                assert d["tabs"]["exercicios"]["count"] == str(LESSONS[k] * 10), (k, d["tabs"]["exercicios"]["count"])
                assert d["tabs"]["labs"]["labs"] == LABS[k], (k, d["tabs"]["labs"]["labs"], LABS[k])
                assert d["tabs"]["projetos"]["projectCards"] == PROJECTS[k], (k, d["tabs"]["projetos"]["projectCards"], PROJECTS[k])
            by = {d["k"]: d for d in data}
            assert by["math"]["tabs"]["resumos"]["resRows"] == 21
            assert by["mathfund"]["tabs"]["resumos"]["resRows"] == 11
            assert by["software"]["tabs"]["resumos"]["resRows"] == 7
            for k in ("arch", "assembly", "ai"):
                assert by[k]["tabs"]["labs"]["emptyBoxes"] >= 1, k
                assert by[k]["tabs"]["projetos"]["emptyBoxes"] >= 1, k
                assert "Ver todos os projetos" in by[k]["tabs"]["projetos"]["text"], k
            return f"13 matérias, 563 aulas, 5630 exercícios, 100 módulos, todas as 65 abas com conteúdo"

        proof.check("13 matérias: todas as abas renderizam sem vazio falso ou quebra", c_all_subjects)

        # ---------------------------------------------------------------
        # 5. axe-core (WCAG 2.2 AA) — home e página da matéria
        # ---------------------------------------------------------------
        def axe_scan(label):
            page.wait_for_timeout(380)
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
            page.add_script_tag(path=axe)

            def c_axe_desktop():
                page.set_viewport_size({"width": 1360, "height": 900})
                go_home(page)
                done = [axe_scan("home")]
                for subj, tabs in [("math", ["aulas", "labs", "exercicios", "resumos", "projetos"]),
                                   ("software", ["resumos", "projetos"]), ("arch", ["labs", "projetos"])]:
                    open_subject(page, subj)
                    for t in tabs:
                        page.evaluate("t => CatalogSubject.setTab(t)", t)
                        done.append(axe_scan(f"{subj}/{t}"))
                return f"{len(done)} telas sem violações (tema escuro)"

            proof.check("axe AA desktop: home + abas de Matemática, Software e Arquitetura", c_axe_desktop)

            def c_axe_mobile():
                page.set_viewport_size({"width": 375, "height": 812})
                go_home(page)
                done = [axe_scan("home")]
                for t in ("aulas", "resumos", "projetos"):
                    open_subject(page, "math", t)
                    done.append(axe_scan(f"math/{t}"))
                return f"{len(done)} telas sem violações (375px, tema escuro)"

            proof.check("axe AA mobile 375px: home + abas de Matemática", c_axe_mobile)

            def c_axe_light():
                page.set_viewport_size({"width": 1360, "height": 900})
                cur = page.evaluate("document.documentElement.dataset.theme")
                if cur != "light":
                    page.evaluate("document.getElementById('themeBtn').click()")
                page.wait_for_timeout(250)
                assert page.evaluate("document.documentElement.dataset.theme") == "light"
                try:
                    go_home(page)
                    done = [axe_scan("home-light")]
                    open_subject(page, "math")
                    done.append(axe_scan("math/aulas-light"))
                    page.evaluate("t => CatalogSubject.setTab(t)", "projetos")
                    done.append(axe_scan("math/projetos-light"))
                finally:
                    page.evaluate("document.getElementById('themeBtn').click()")
                    page.wait_for_timeout(200)
                return f"{len(done)} telas sem violações (tema claro)"

            proof.check("axe AA tema claro: home + Matemática", c_axe_light)

        import re as _re

        with open(os.path.join(ROOT, "sw.js"), encoding="utf-8") as sw_fh:
            sw_version = _re.search(r'const VERSION = "([^"]+)"', sw_fh.read()).group(1)
        assert _re.fullmatch(r"forge-v\d+", sw_version), sw_version
        required_sw_assets = [
            "/css/forge-catalogo.css",
            "/js/catalog.js",
            "/css/forge-premium.css",
            "/fonts/fraunces-latin.woff2",
            "/fonts/fraunces-italic-latin.woff2",
            "/fonts/manrope-latin.woff2",
            "/fonts/jetbrains-mono-latin.woff2",
        ]

        def c_sw_offline():
            info = page.evaluate(
                """async ({ version, required }) => {
              const reg = await navigator.serviceWorker.ready;
              const keys = await caches.keys();
              const key = keys.find(k => k === version + '-cache');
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
                {"version": sw_version, "required": required_sw_assets},
            )
            assert info["active"] and info["key"] == sw_version + "-cache", info
            assert info["missing"] == [] and info["count"] > 100, info
            assert info["controlled"] is True, info
            try:
                context.set_offline(True)
                wait_ready(page, reload=True)
                off = read_home(page)
                assert len(off["cards"]) == 13 and off["countText"] == "13 matérias · 563 aulas", off["countText"]
                assert off["fcHome"] == "1"
            finally:
                context.set_offline(False)
            return f"SW {info['key']} ativo ({info['count']} assets, css/js novos + fontes em cache) + reload offline com 13 cards"

        proof.check(f"PWA: service worker {sw_version} registra os novos assets e abre offline", c_sw_offline)

        def c_console():
            assert errors == [], errors[:8]
            return "console e pageerror limpos em toda a sessão"

        proof.check("console: sem erros", c_console)

        context.close()
        browser.close()

    ok = proof.summary()
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
