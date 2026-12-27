/* ============================================================
   FORGE — app.js
   Lógica principal da aplicação
   ============================================================ */

// FORGE 3.0 (Fase 2): migração idempotente para o namespace v4 antes de
// qualquer leitura de estado feita pelos renderizadores.
if (typeof Storage !== "undefined" && typeof Storage.migrate === "function") {
  Storage.migrate();
  document.documentElement.dataset.theme = Storage.get().theme || "dark";
}

function buildAllLessons() {
  let a = [];
  Object.entries(CURRICULUM).forEach(([track, t]) => {
    t.modules.forEach((m, mi) => {
      m.lessons.forEach((l, li) => {
        a.push({ ...l, track, module: mi, lesson: li, id: `${track}-${mi}-${li}`, moduleName: m.name });
      });
    });
  });
  return a;
}

let lessons = buildAllLessons();

function trackProgress(k) {
  const ids = lessons.filter(x => x.track === k).map(x => x.id);
  const done = ids.filter(id => Storage.get().done.includes(id)).length;
  return _safePct(done, ids.length);
}

const FORGE_CANONICAL_TRACKS = [
  {k:'linux',name:'Linux',icon:'🐧',lessons:34},
  {k:'c',name:'C',icon:'Ｃ',lessons:74},
  {k:'math',name:'Matemática',icon:'∑',lessons:83},
  {k:'software',name:'Engenharia de Software',icon:'⚙',lessons:29},
  {k:'arch',name:'Arquitetura de Computadores',icon:'🏗️',lessons:50},
  {k:'assembly',name:'Assembly e Engenharia Reversa',icon:'⚙️',lessons:35},
  {k:'ai',name:'Inteligência Artificial e LLMs',icon:'🧠',lessons:45},
  {k:'cs',name:'Cybersecurity (CS.N1–CS.N8)',icon:'🛡',lessons:48},
  {k:'mathfund',name:'Matemática — Fundamentos',icon:'🧮',lessons:25},
  {k:'systems',name:'Sistemas e Arquitetura',icon:'🖥️',lessons:31},
  {k:'networks',name:'Redes de Computadores',icon:'🌐',lessons:64},
  {k:'databases',name:'Banco de Dados',icon:'🗄️',lessons:18},
  {k:'security',name:'Segurança, Criptografia e Confiabilidade',icon:'🔒',lessons:27}
];
const FORGE_CANONICAL_TOTAL_LESSONS = 563;

function getForgeCounts() {
  // Fonte única: dados servidos/carregados no runtime.
  // Antes do carregamento diferido (scripts data-* ainda não prontos),
  // usa totais estáticos medidos para evitar flash de 244/2440 (parcial).
  // Após __forgeReady, usa contagem real calculada do CURRICULUM carregado.
  const deferredReady = !!window.__forgeReady;
  const tracks = (typeof CURRICULUM !== 'undefined' && CURRICULUM) ? Object.keys(CURRICULUM).length : 0;
  const lessonList = Array.isArray(lessons) ? lessons : [];
  const lessonCount = lessonList.length;
  let exerciseCount = 0;
  for (const l of lessonList) exerciseCount += Array.isArray(l.exercises) ? l.exercises.length : 0;
  const booksLoaded = Array.isArray(window.BOOKS);
  const books = booksLoaded ? window.BOOKS.length : null; // null = ainda não carregado
  const summaries = (() => {
    const idx = window.FORGE_SUMMARIES_INDEX;
    if (!idx) return null; // ainda não carregado
    if (Number.isFinite(Number(idx.totalSummaries))) return Number(idx.totalSummaries);
    if (Array.isArray(idx.items)) return idx.items.length;
    if (Array.isArray(idx.summaries)) return idx.summaries.length;
    if (Array.isArray(idx.books)) return idx.books.reduce((a,b)=>a + (Array.isArray(b.summaries)?b.summaries.length:0), 0);
    return 0;
  })();
  const pdfs = booksLoaded ? books : null; // PDFs do catálogo = livros/fontes com PDF
  const FALLBACK = { tracks: 13, lessons: 563, exercises: 5630, summaries: 233, books: 24 };
  const summariesCount = (summaries == null) ? FALLBACK.summaries : summaries;
  const booksCount = (books == null) ? FALLBACK.books : books;
  return {
    tracks: deferredReady ? tracks : Math.max(tracks, FALLBACK.tracks),
    lessons: deferredReady ? lessonCount : Math.max(lessonCount, FALLBACK.lessons),
    exercises: deferredReady ? exerciseCount : Math.max(exerciseCount, FALLBACK.exercises),
    books: booksCount,
    summaries: summariesCount,
    pdfs: (pdfs == null ? FALLBACK.books : pdfs),
    booksLoaded: !!booksLoaded, summariesLoaded: !!window.FORGE_SUMMARIES_INDEX,
    deferredReady
  };
}

function totalDone() {
  return lessons.filter(x => Storage.get().done.includes(x.id)).length;
}

function escHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function toast(s) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = s;
  el.classList.remove("hidden");
  setTimeout(() => el.classList.add("hidden"), 2600);
}

let lastFocusedBeforeModal = null;

function closeModal(overlay) {
  if (!overlay || !overlay.parentNode) return;
  overlay.parentNode.removeChild(overlay);
  document.removeEventListener("keydown", modalKeyHandler);
  if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === "function") {
    lastFocusedBeforeModal.focus();
  }
  lastFocusedBeforeModal = null;
}

function modalKeyHandler(e) {
  const overlay = document.querySelector(".modal-overlay");
  if (!overlay) return;
  if (e.key === "Escape") { e.preventDefault(); closeModal(overlay); return; }
  if (e.key !== "Tab") return;
  const focusable = Array.from(overlay.querySelectorAll(
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )).filter(el => el.offsetParent !== null);
  if (!focusable.length) { e.preventDefault(); return; }
  const first = focusable[0], last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

function openModal(html) {
  document.querySelector(".modal-overlay")?.remove();
  lastFocusedBeforeModal = document.activeElement;
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="Janela de diálogo">${html}<div class="actions" style="justify-content:flex-end"><button class="secondary modal-close" style="width:auto">Fechar</button></div></div>`;
  document.body.appendChild(overlay);
  overlay.querySelector(".modal-close").onclick = () => closeModal(overlay);
  overlay.onclick = e => { if (e.target === overlay) closeModal(overlay); };
  document.addEventListener("keydown", modalKeyHandler);
  const first = overlay.querySelector("button, input, select, textarea, [href]");
  if (first && typeof first.focus === "function") first.focus();
}

window.openModal = openModal;

/* PDF.js é carregado apenas quando o usuário abre um PDF. Mantê-lo fora do
   caminho crítico evita ~80ms de tarefa longa durante o carregamento inicial. */
const ForgePDF = {
  _promise: null,
  ensure() {
    if (window.pdfjsLib) return Promise.resolve();
    if (!this._promise) {
      this._promise = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "vendor/pdfjs/pdf.min.js";
        s.onload = () => resolve();
        s.onerror = () => { ForgePDF._promise = null; reject(new Error("Falha ao carregar o leitor de PDF.")); };
        (document.head || document.body || document.documentElement).appendChild(s);
      });
    }
    return this._promise;
  }
};
window.ForgePDF = ForgePDF;

/* KaTeX entra na rede somente quando a página exibe fórmulas. Carregar a CSS
   no carregamento inicial invalida o layout de todo o documento. */
const ForgeMath = {
  _promise: null,
  ensure() {
    if (typeof renderMathInElement === "function") return Promise.resolve();
    if (!this._promise) {
      this._promise = (async () => {
        if (!document.querySelector('link[data-forge-katex]')) {
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href = "vendor/katex/katex.min.css";
          link.dataset.forgeKatex = "1";
          (document.head || document.documentElement).appendChild(link);
        }
        const load = src => new Promise((resolve, reject) => {
          const s = document.createElement("script");
          s.src = src;
          s.onload = resolve;
          s.onerror = reject;
          (document.head || document.body || document.documentElement).appendChild(s);
        });
        await load("vendor/katex/katex.min.js");
        await load("vendor/katex/contrib/auto-render.min.js");
      })().catch(err => { ForgeMath._promise = null; throw err; });
    }
    return this._promise;
  }
};
window.ForgeMath = ForgeMath;

function renderMath() {
  const el = document.getElementById("view");
  if (!el) return;
  if (typeof renderMathInElement !== "function") {
    if (/\$|\\\(|\\\[/.test(el.textContent || "")) {
      /* O KaTeX é carregado sob demanda; a formatação real vai para o tempo
         ocioso para não virar uma tarefa longa no carregamento. */
      ForgeMath.ensure().then(() => scheduleRenderMath()).catch(() => {});
    }
    return;
  }
  try {
    renderMathInElement(el, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false },
        { left: "\\(", right: "\\)", display: false },
        { left: "\\[", right: "\\]", display: true }
      ],
      throwOnError: false
    });
  } catch (e) {
    console.warn("KaTeX render skipped:", e);
  }
  markWideMath(el);
}

/* Fórmula longa não pode estourar a largura da tela (375px): vira uma região
   que rola dentro do próprio bloco e recebe foco de teclado. A classe só é
   aplicada quando a fórmula realmente excede o parágrafo. */
function markWideMath(root) {
  const el = root || document.getElementById("view");
  if (!el || typeof el.querySelectorAll !== "function" || typeof getComputedStyle !== "function") return;
  el.querySelectorAll(".katex-display").forEach(box => {
    const scrolls = box.scrollWidth > box.clientWidth + 1;
    box.classList.toggle("katex-scroll", scrolls);
    if (scrolls) box.setAttribute("tabindex", "0");
    else box.removeAttribute("tabindex");
  });
  el.querySelectorAll(".katex").forEach(k => {
    if (k.closest(".katex-display")) return;
    if (k.classList.contains("katex-wide")) {
      if (k.scrollWidth > k.clientWidth + 1) return;
      k.classList.remove("katex-wide");
      k.removeAttribute("tabindex");
      return;
    }
    // o auto-render envolve a fórmula em spans inline; compara com o bloco que a contém
    let block = k.parentElement;
    while (block && getComputedStyle(block).display.indexOf("inline") === 0) block = block.parentElement;
    if (!block) return;
    const r = k.getBoundingClientRect();
    const pr = block.getBoundingClientRect();
    if (r.width > 0 && pr.width > 0 && (r.right > pr.right + 1 || r.left < pr.left - 1)) {
      k.classList.add("katex-wide");
      k.setAttribute("tabindex", "0");
    }
  });
}

/* Acordeões (details) revelam fórmulas que ainda não tinham layout no render;
   ao abrir, recalcula. O resize também reavalia sem precisar trocar de página. */
document.addEventListener("toggle", e => {
  if (e.target && e.target.tagName === "DETAILS") markWideMath(document.getElementById("view"));
}, true);
let _katexResizeTimer = 0;
if (typeof window.addEventListener === "function") {
  window.addEventListener("resize", () => {
    clearTimeout(_katexResizeTimer);
    _katexResizeTimer = setTimeout(() => markWideMath(document.getElementById("view")), 150);
  });
}

/* Mantém o KaTeX local e primário, mas tira a formatação do caminho crítico. */
function scheduleRenderMath() {
  const run = () => {
    try { renderMath(); } catch (e) { console.warn("KaTeX render skipped:", e); }
  };
  if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 3000 });
  else setTimeout(run, 600);
}

function applyComfortSettings() {
  const scale = Math.max(13, Math.min(19, Number(Storage.getSetting("fontScale")) || 15));
  document.documentElement.style.fontSize = `${scale}px`;
  document.documentElement.classList.toggle("high-contrast", Boolean(Storage.getSetting("highContrast")));
}

const ForgeComfort = {
  setFont(px) {
    Storage.setSetting("fontScale", Math.max(13, Math.min(19, Number(px) || 15)));
    render();
    toast(`Tamanho de texto: ${Storage.getSetting("fontScale")}px.`);
  },
  setContrast(on) {
    Storage.setSetting("highContrast", Boolean(on));
    render();
    toast(on ? "Alto contraste ativado." : "Alto contraste desativado.");
  }
};
window.ForgeComfort = ForgeComfort;

function render() {
  const s = Storage.get();
  document.documentElement.dataset.theme = s.theme;
  applyComfortSettings();
  const todayEl = document.getElementById("today");
  if (todayEl) todayEl.textContent = new Date().toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short" });

  const titleMap = {
    dashboard: "Início",
    tracks: "Trilhas e aulas",
    subject: "Matéria",
    lesson: "Aula",
    "deep-lesson": "Aula do Universo Narrado",
    focus: "Modo foco",
    plan: "Meu plano de formação",
    lab: "Laboratórios — Física, Química e Big-O",
    whiteboard: "Quadro branco vetorial",
    projects10: "Portfólio FORGE 10",
    mastery10: "Domínio N0–N8",
    "master-exam": "Simulado Master — 50 questões",
    spec: "Método FORGE — N0–N8",
    choose: "Escolher minha aula",
    adaptive: "Aprendizado adaptativo",
    study: "Aprenda a estudar",
    review: "Revisão",
    mistakes: "Caderno de erros",
    feynman: "Técnica Feynman",
    domain: "Mapa de domínio",
    library: "Biblioteca",
    richlib: "Biblioteca rica",
    book: "Livro",
    reader: "Leitor",
    questions: "Questões do livro",
    books: "Livros em PDF",
    flix: "Catálogo AssaadFlix",
    glossary: "Glossário",
    catalog: "Catálogo de laboratórios",
    graph: "Grafo de conhecimento",
    studio: "Sala unificada",
    labs10: "Laboratórios interativos",
    projects: "Projetos integradores",
    mental: "Academia mental",
    oral: "Prova oral",
    bugs: "Caça-bugs diário",
    crypto: "Laboratório crypto",
    trilha13: "Trilha 13 — Cálculo Mental",
    trilha14: "Trilha 14 — Letras e Fé",
    porque: "O Porquê de Tudo",
    protocol: "Protocolo de estudo",
    summaries: "Livros & Resumos",
    stellar: "Mapa estelar",
    tools: "Ferramentas",
    diagnostic: "Diagnóstico",
    "book-summary": "Resumo do livro",
    "linear-math": "Matemática linear",
    openclaw: "OpenClaw",
    settings: "Eu"
  };

  const pageTitle = document.getElementById("pageTitle");
  if (pageTitle && page) pageTitle.textContent = titleMap[page] || page;

  if (typeof ForgeNav !== "undefined") ForgeNav.sync();
  if (typeof Forge8UI !== "undefined" && typeof Forge8UI.syncNav === "function") Forge8UI.syncNav(page);

  const v = document.getElementById("view");
  if (!v) return;
  /* Permite estilos e otimizações específicos da página sem afetar as demais. */
  v.dataset.page = page;
  v.dataset.fcHome = page === "dashboard" ? "1" : "";
  v.dataset.fcSubject = page === "subject" ? (currentSubject || "") : "";
  if (document.body && document.body.classList) document.body.classList.toggle("ux-immersive", page === "lesson" || page === "deep-lesson");

  const renderers = {
    dashboard: v => (typeof CatalogHome !== "undefined" ? CatalogHome.render(v) : dashboardPage(v)),
    subject: v => {
      if (typeof CatalogSubject !== "undefined" && currentSubject) CatalogSubject.render(v, currentSubject, subjectTab);
      else v.innerHTML = '<p class="muted">Matéria indisponível.</p>';
    },
    tracks: tracksPage,
    lesson: renderLesson,
    "deep-lesson": v => {
      if (typeof Forge8UI !== "undefined") Forge8UI.mountLesson(v);
      else v.innerHTML = '<p class="muted">Aula indisponível no momento.</p>';
    },
    focus: v => { if (typeof Focus !== "undefined") Focus.renderPage(v); },
    plan: v => { if (typeof Plan !== "undefined") Plan.renderPage(v); },
    lab: labPage,
    review: reviewPage,
    mistakes: mistakesPage,
    feynman: feynmanPage,
    study: v => { if (typeof StudyPage !== "undefined") StudyPage.renderPage(v); else v.innerHTML = '<p class="muted">Módulo de estudo guiado indisponível.</p>'; },
    domain: v => { v.innerHTML = `<div class="eyebrow">Avaliação por evidência</div><h1 class="h1">Mapa de domínio</h1><p class="sub">Domínio não é XP: cada selo 8/10 exige explicação, exercícios, aplicação, laboratório e revisão posterior.</p>` + (typeof Mastery !== "undefined" ? Mastery.panelHTML() : '<p class="muted">Módulo de domínio indisponível.</p>'); },
    choose: v => {
      const renderChoose = () => {
        if (typeof ChooseLesson !== "undefined" && typeof ChooseLesson.render === "function") {
          ChooseLesson.render(v);
        } else {
          v.innerHTML = '<p class="muted">Carregando módulo "Escolher minha aula"…</p>';
          const s = document.createElement('script');
          s.src = 'js/choose-lesson.js';
          s.onload = () => { if (typeof ChooseLesson !== "undefined") ChooseLesson.render(v); else v.innerHTML = '<p class="muted">Não foi possível carregar o módulo "Escolher minha aula".</p>'; };
          s.onerror = () => { v.innerHTML = '<p class="muted">Não foi possível carregar o módulo "Escolher minha aula".</p>'; };
          document.head.appendChild(s);
        }
      };
      renderChoose();
    },
    adaptive: v => {
      const renderAdaptive = () => {
        const api = window.AdaptiveCenter || window.AdaptiveEngineV14;
        if (api && typeof api.render === "function") { api.render(v); return; }
        v.innerHTML = '<p class="muted">Carregando aprendizado adaptativo…</p>';
        const s = document.createElement('script');
        s.src = 'js/adaptive-engine.js';
        s.onload = () => {
          const a = window.AdaptiveCenter || window.AdaptiveEngineV14;
          if (a && typeof a.render === "function") a.render(v);
          else v.innerHTML = '<p class="muted">Não foi possível carregar o módulo de aprendizado adaptativo.</p>';
        };
        s.onerror = () => { v.innerHTML = '<p class="muted">Não foi possível carregar o módulo de aprendizado adaptativo.</p>'; };
        document.head.appendChild(s);
      };
      renderAdaptive();
    },
    mental: v => { if (typeof MentalGym !== "undefined") MentalGym.renderPage(v); else v.innerHTML = '<p class="muted">Academia mental indisponível.</p>'; },
    trilha13: v => { if (typeof Forge9UI !== "undefined") Forge9UI.renderTrilha(v, "13"); else v.innerHTML = '<p class="muted">Trilha 13 indisponível.</p>'; },
    trilha14: v => { if (typeof Forge9UI !== "undefined") Forge9UI.renderTrilha(v, "14"); else v.innerHTML = '<p class="muted">Trilha 14 indisponível.</p>'; },
    porque: v => { if (typeof Forge7UI !== "undefined") Forge7UI.porquePage(v); else v.innerHTML = '<p class="muted">Conteúdo didático indisponível.</p>'; },
    protocol: v => { if (typeof Forge7UI !== "undefined") Forge7UI.protocolPage(v); else v.innerHTML = '<p class="muted">Protocolo indisponível.</p>'; },
    stellar: v => { if (typeof Forge7UI !== "undefined") Forge7UI.stellarPage(v); else v.innerHTML = '<p class="muted">Mapa estelar indisponível.</p>'; },
    tools: v => { if (typeof Forge7UI !== "undefined") Forge7UI.toolsPage(v); else v.innerHTML = '<p class="muted">Hub de ferramentas indisponível.</p>'; },
    oral: v => { if (typeof OralSim !== "undefined") OralSim.renderPage(v); else v.innerHTML = '<p class="muted">Módulo de prova oral indisponível.</p>'; },
    bugs: v => {
      v.innerHTML = `<div class="eyebrow">Depuração deliberada</div><h1 class="h1">Caça-bugs diário</h1>
        <p class="sub">Um defeito por dia. Reproduza, hipotetize e só depois abra a autópsia.</p><div id="bugsRoot"></div>`;
      const holder = document.getElementById("bugsRoot");
      if (holder && typeof ForgeWidgets4 !== "undefined") {
        holder.innerHTML = ForgeWidgets4.bugHuntHTML();
      }
    },
    crypto: v => { if (typeof CryptoSim !== "undefined") CryptoSim.renderPage(v); else v.innerHTML = '<p class="muted">Módulo de criptografia indisponível.</p>'; },
    library: v => { if (typeof Forge8UI !== "undefined" && typeof Forge8UI.renderLibrary === "function") Forge8UI.renderLibrary(v); else if (typeof window.libraryPage === "function") window.libraryPage(v); else v.innerHTML = '<p class="muted">Biblioteca indisponível.</p>'; },
    richlib: v => { if (typeof LibraryRich !== "undefined" && typeof LibraryRich.page === "function") LibraryRich.page(v); else if (typeof window.libraryPage === "function") window.libraryPage(v); else v.innerHTML = '<p class="muted">Biblioteca rica indisponível.</p>'; },
    flix: v => { if (typeof Forge9UI !== "undefined" && typeof Forge9UI.renderCatalog === "function") Forge9UI.renderCatalog(v); else v.innerHTML = '<p class="muted">Catálogo AssaadFlix indisponível.</p>'; },
    book: v => { if (typeof BookReader !== "undefined") BookReader.renderDetail(v); else v.innerHTML = '<p class="muted">Biblioteca indisponível.</p>'; },
    reader: v => { if (typeof BookReader !== "undefined") BookReader.renderReader(v); else v.innerHTML = '<p class="muted">Leitor indisponível.</p>'; },
    questions: v => { if (typeof BookReader !== "undefined") BookReader.renderQuestions(v); else v.innerHTML = '<p class="muted">Questões indisponíveis.</p>'; },
    books: v => { if (typeof BooksPage !== "undefined" && typeof BooksPage.renderPage === "function") { BooksPage.renderPage(v); } else { v.innerHTML = '<p class="muted">Livros indisponíveis no momento.</p>'; } },
    summaries: v => { if (typeof SummariesPage !== "undefined") SummariesPage.renderPage(v); else v.innerHTML = '<p class="muted">Resumos indisponíveis.</p>'; },
    "book-summary": v => {
      if (typeof Forge9UI !== "undefined" && typeof Forge9UI.renderBook === "function") {
        const b = typeof Forge9UI.currentBook === "function" ? Forge9UI.currentBook() : null;
        if (b) Forge9UI.renderBook(v, b.id);
        else v.innerHTML = '<p class="muted">Escolha um livro no catálogo de resumos.</p>';
      } else v.innerHTML = '<p class="muted">Resumos de livros indisponíveis.</p>';
    },
    glossary: v => { if (typeof Glossary !== "undefined") v.innerHTML = Glossary.pageHTML(); },
    catalog: v => { if (typeof LabCatalog !== "undefined") v.innerHTML = LabCatalog.pageHTML(); },
    projects: projectsPage,
    settings: settingsPage,
    /* FORGE 10.0 — Mastery Engine e oito áreas. Cada renderer verifica a
       presença do módulo para que uma falha de carregamento nunca apague a
       página anterior nem interrompa o roteador. */
    graph: v => { if (typeof Forge10UI !== "undefined") Forge10UI.renderGraph(v); else v.innerHTML = '<p class="muted">Grafo indisponível.</p>'; },
    studio: v => { if (typeof Forge10UI !== "undefined") Forge10UI.renderStudio(v); else v.innerHTML = '<p class="muted">Sala de estudo indisponível.</p>'; },
    labs10: v => { if (typeof Forge10UI !== "undefined") Forge10UI.renderLabs(v); else v.innerHTML = '<p class="muted">Laboratórios indisponíveis.</p>'; },
    whiteboard: v => { if (typeof Forge10UI !== "undefined") Forge10UI.renderWhiteboard(v); else v.innerHTML = '<p class="muted">Quadro indisponível.</p>'; },
    projects10: v => { if (typeof Forge10UI !== "undefined") Forge10UI.renderProjects(v); else v.innerHTML = '<p class="muted">Portfólio indisponível.</p>'; },
    mastery10: v => { if (typeof Forge10UI !== "undefined") Forge10UI.renderMastery(v); else v.innerHTML = '<p class="muted">Painel de domínio indisponível.</p>'; },
    "master-exam": v => { if (typeof Forge10UI !== "undefined") Forge10UI.renderExam(v); else v.innerHTML = '<p class="muted">Simulado indisponível.</p>'; },
    /* FORGE 12.0 — fallback textual se o módulo diferido ainda não carregou. */
    spec: v => { if (typeof ForgeSpecUI !== "undefined") ForgeSpecUI.renderPage(v); else v.innerHTML = '<p class="muted">Carregando o Método FORGE…</p>'; }
  };

  if (renderers[page]) renderers[page](v);
  if (page !== "oral" && typeof OralSim !== "undefined") OralSim.stop();
  if (page !== "mental" && typeof MentalGym !== "undefined") MentalGym.stop();
  if (page === "crypto" && typeof CryptoSim !== "undefined") CryptoSim.refresh();
  /* FORGE 10.0 — libera canvas e temporizadores ao sair das páginas aditivas. */
  if (page !== "whiteboard" && typeof Forge10UI !== "undefined" && typeof Forge10UI.stopWhiteboard === "function") {
    Forge10UI.stopWhiteboard();
  }
  if (page !== "labs10" && typeof Forge10UI !== "undefined" && typeof Forge10UI.stopLabs === "function") {
    Forge10UI.stopLabs();
  }
  if (page === "lab") {
    if (labTab === "logic" && typeof LogicSim !== "undefined") LogicSim.mount();
    if (labTab === "cpu" && typeof CpuSim !== "undefined") CpuSim.mount();
    if (labTab === "ai" && typeof AiSim !== "undefined") AiSim.mount();
  }
  if (v && typeof v.querySelectorAll === "function") {
    v.querySelectorAll("pre:not([tabindex])").forEach(pre => pre.setAttribute("tabindex", "0"));
  }
  /* O painel é textual: não carregar/formatar KaTeX nele mantém o TBT limpo.
     Nas páginas de conteúdo matemático a formatação continua local e primária. */
  if (page !== "dashboard") renderMath();
  if (typeof Gamification !== "undefined") Gamification.afterRender();
  if (typeof Focus !== "undefined") Focus.afterRender();
  if (page === "lab" && labTab === "math" && typeof Features !== "undefined" && typeof mentalGame !== "undefined" && !mentalGame.running) {
    Features.startMentalQuestion();
  }
  if (typeof Features !== "undefined") Features.updateTimerUI();
}

let page = "dashboard";
const INTERNAL_PAGES = ["book", "reader", "questions", "stellar", "tools", "deep-lesson", "book-summary"];
let currentLesson = null;
let currentSubject = null;
let subjectTab = "aulas";
let labTab = "linux";
let reviewIndex = 0;

function _safePct(done, total) {
  const t = Number(total) || 0;
  const d = Number(done) || 0;
  if (t <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((d / t) * 100)));
}

function dashboardPage(v) {
  const s = Storage.get();
  const wkRaw = (window.Storage && typeof Storage.getWeeklyHours === 'function')
    ? Storage.getWeeklyHours()
    : Object.entries(s.dayLog || {}).reduce((acc, [, h]) => acc + (Number(h) || 0), 0);
  const wk = Number.isFinite(Number(wkRaw)) ? Number(wkRaw) : 0;
  const weeklyGoal = (Number(s.weeklyGoal) > 0) ? Number(s.weeklyGoal) : 7;
  const counts = getForgeCounts();
  const deferredReady = !!window.__forgeReady;
  // Anti-regressão: antes do currículo completo (__forgeReady), nunca exibir número parcial (8/244).
  const totalLessons = deferredReady ? lessons.length : FORGE_CANONICAL_TOTAL_LESSONS;
  // Antes do ready, usa contagem bruta do storage para não subcontar aulas de trilhas ainda não carregadas.
  const doneLessons = deferredReady ? totalDone() : (Array.isArray(s.done) ? s.done.length : 0);
  const overallPct = _safePct(doneLessons, totalLessons);
  const showTracks = deferredReady ? counts.tracks : 13;
  const showExercises = deferredReady ? counts.exercises : 5630;
  const showSummaries = (deferredReady && counts.summaries != null) ? counts.summaries : 233;
  const showBooks = (deferredReady && counts.books != null) ? counts.books : 24;
  const canonicalTrackCardsHTML = () => FORGE_CANONICAL_TRACKS.map(t => {
    const doneCount = (s.done || []).filter(id => id === t.k || String(id).startsWith(t.k + '-')).length;
    const pct = _safePct(doneCount, t.lessons);
    return `
      <div class="card" data-track="${t.k}" data-canonical="1">
        <div class="row">
          <strong>${t.icon} ${t.name}</strong><span class="pill" data-dash="pct">${pct}%</span>
        </div>
        <div class="bar"><i data-dash="bar" style="width:${pct}%"></i></div>
        <div class="small muted" data-dash="count">${doneCount} de ${t.lessons} aulas concluídas</div>
        <button class="secondary" style="margin-top:12px" onclick="openTrack('${t.k}')">Continuar trilha</button>
      </div>
    `;
  }).join('');

  /* FORGE 7.0/8.0 — ciclo, herói, mapa e hub vêm antes do painel legado.
     O herói já está no HTML inicial (LCP no primeiro paint). Nas voltas ao
     painel ele é recriado sem substituir o restante da página, para que nada
     do FORGE 7.0 seja perdido. */
  if (!v.querySelector("#f7HeroRoot")) {
    v.insertAdjacentHTML("afterbegin", `
<div class="f8-cycle" role="region" aria-label="Ciclo de aprendizagem FORGE">
  <strong>Ciclo FORGE</strong>
  <ol><li>Estudar aula</li><li>Praticar em lab/quiz</li><li>Registrar erros</li><li>Revisar no momento exato</li></ol>
</div>
<div id="f7HeroRoot">
  <section class="f8-hero-card focus-hero" aria-labelledby="f7HeroTitle">
    <div>
      <p class="f8-kicker">Continuar de onde você parou</p>
      <h1 id="f7HeroTitle">Sua próxima aula</h1>
      <p data-resume-desc>A etapa salva será retomada quando você entrar no modo foco.</p>
      <div class="f8-actions"><button type="button" class="f8-primary" data-resume-cta>Retomar aula</button></div>
    </div>
    <div class="f7-hero-ring" data-value="0%" style="--f7-progress:0" role="img" aria-label="Progresso geral: 0%">
      <svg viewBox="0 0 92 92" aria-hidden="true" focusable="false">
        <circle class="f7-ring-track" cx="46" cy="46" r="40"></circle>
        <circle class="f7-ring-value" cx="46" cy="46" r="40"></circle>
      </svg>
    </div>
  </section>
</div><div id="f7MapRoot"></div><div id="f7HubRoot"></div>`);
  }
  if (typeof Forge7UI !== "undefined") Forge7UI.mountDashboard(v);
  if (typeof Forge8UI !== "undefined") {
    Forge8UI.mountDashboard(v);
    Forge8UI.mountOnboarding(v);
  }
  // FORGE 9.0 — prateleiras do AssaadFlix no horário nobre do painel.
  if (typeof Forge9UI !== "undefined" && typeof Forge9UI.mountDashboard === "function") {
    Forge9UI.mountDashboard(v);
  }
  v.insertAdjacentHTML("beforeend", `
<details class="section" id="homeGamification"><summary class="card" style="cursor:pointer;font-weight:700;list-style:none">Progresso, recompensas e domínio <span class="small muted">(opcional)</span></summary>
<div style="margin-top:12px">
${typeof Gamification !== "undefined" ? Gamification.dashboardWidgets() : ""}

${typeof Mastery !== "undefined" ? Mastery.panelHTML() : ""}
</div></details>

<details class="card section" id="homeTools"><summary style="cursor:pointer;font-weight:700">Ferramentas e testes <span class="small muted">(opcional)</span></summary>
<div class="actions" style="margin-top:12px;flex-wrap:wrap">
  <button class="secondary" onclick="Features.openPlacementTest()">Teste de nivelamento</button>
  <button class="secondary" onclick="Features.openPeriodicExam()">Prova periódica</button>
  <button class="secondary" onclick="Features.openTrackExam()">Prova por disciplina</button>
  <button class="secondary" onclick="Features.openMixedTraining()">Treino intercalado</button>
  ${s.placementDone ? `<span class="pill">Nivelamento concluído · ${s.placementResult?.percentage ?? 0}%</span>` : ""}
  ${(() => { try { const rq = (typeof Storage !== 'undefined' && Storage.getReviewQueue) ? Storage.getReviewQueue() : null; const n = rq ? (Number(rq.total)||0) : 0; const next = rq && rq.nextDue ? rq.nextDue : null; return n > 0
    ? `<button class="secondary" id="reviewQueueBtn" onclick="goToPage('review')">Revisar hoje: ${n}</button>`
    : `<span class="pill" id="reviewQueuePill" title="${next ? `Próxima revisão: ${next}` : 'Sem revisões agendadas'}">Revisão em dia${next ? ` · próxima: ${next}` : ''}</span>`; } catch(e){ return ''; } })()}
</div></details>

<details class="card section" id="homeRhythm"><summary style="cursor:pointer;font-weight:700">Seu ritmo e foco (opcional)</summary>
<div class="grid2" style="margin-top:12px">
  ${typeof Features !== "undefined" ? Features.timerWidget() : ""}
  <div class="card">
    <h3>Seu ritmo</h3>
    <p class="muted">Use o cronômetro para registrar sessões de estudo. O tempo aparece nas estatísticas abaixo.</p>
    <canvas id="hoursChart" role="img" aria-label="Gráfico das horas de estudo dos últimos 14 dias" style="width:100%;height:200px"></canvas>
  </div>
</div></details>

<div class="grid">
  <div class="card">
    <div class="muted small">Aulas concluídas</div>
    <div class="stat"><span data-dash="done">${doneLessons}</span> <span class="muted small">/ <span data-dash="total">${totalLessons}</span></span></div>
    <div class="bar"><i data-dash="done-bar" style="width:${overallPct}%"></i></div>
  </div>
  <div class="card">
    <div class="muted small">Sequência atual</div>
    <div class="stat">${Number(s.streak)||0} <span class="small muted">dias</span></div>
    <div class="small muted">Registre uma sessão por dia.</div>
  </div>
  <div class="card">
    <div class="muted small">Horas registradas</div>
    <div class="stat">${(Number(s.hours)||0).toFixed(1)}h</div>
    <div class="small muted">Tempo total de estudo.</div>
  </div>
  <div class="card">
    <div class="muted small">Meta semanal</div>
    <div class="stat">${(Number.isFinite(wk)?wk:0).toFixed(1)}<span class="small muted"> / ${weeklyGoal}h</span></div>
    <div class="bar"><i style="width:${Math.max(0, Math.min(100, weeklyGoal > 0 ? (wk / weeklyGoal * 100) : 0))}%"></i></div>
  </div>
</div>

<details class="card section" id="forgeCountsCard"><summary style="cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center">
    <h2 style="margin:0">Números do conteúdo</h2>
    <span class="pill" id="forgeCountsTracks">${showTracks} matérias</span>
  </summary>
  <div class="grid" style="margin-top:12px">
    <div class="card"><div class="muted small">Aulas</div><div class="stat" id="forgeCountLessons">${totalLessons}</div></div>
    <div class="card"><div class="muted small">Exercícios</div><div class="stat" id="forgeCountExercises">${showExercises}</div></div>
    <div class="card"><div class="muted small">Resumos</div><div class="stat" id="forgeCountSummaries">${showSummaries}</div></div>
    <div class="card"><div class="muted small">Livros / PDFs</div><div class="stat" id="forgeCountBooks">${showBooks}</div></div>
  </div>
</details>

<div class="section" id="dashTrackProgress">
  <div class="row" style="justify-content:space-between;gap:12px;flex-wrap:wrap">
    <h2 style="margin:0">Progresso por matéria</h2>
    <span class="pill" data-dash="track-summary">${deferredReady ? `${Object.keys(CURRICULUM).length} matérias · ${doneLessons}/${totalLessons} aulas concluídas` : `13 matérias · ${doneLessons}/${FORGE_CANONICAL_TOTAL_LESSONS} aulas concluídas`}</span>
  </div>
  <div class="grid" id="dashTrackGrid">
    ${deferredReady ? Object.entries(CURRICULUM).map(([k, t]) => `
      <div class="card" data-track="${k}">
        <div class="row">
          <strong>${t.icon} ${t.name}</strong><span class="pill" data-dash="pct">${trackProgress(k)}%</span>
        </div>
        <div class="bar"><i data-dash="bar" style="width:${trackProgress(k)}%"></i></div>
        <div class="small muted" data-dash="count">${lessons.filter(x => x.track === k && s.done.includes(x.id)).length} de ${lessons.filter(x => x.track === k).length} aulas concluídas</div>
        <button class="secondary" style="margin-top:12px" onclick="openTrack('${k}')">Continuar trilha</button>
      </div>
    `).join("") : canonicalTrackCardsHTML()}
  </div>
</div>

<details class="card section" id="homePlanDetails"><summary style="cursor:pointer;font-weight:700">Plano e próxima aula <span class="small muted">(opcional)</span></summary>
<div class="grid2" style="margin-top:12px">
  <div class="card">
    <div class="row"><h3 style="margin:0">Próxima aula</h3><span class="pill">Recomendado</span></div>
    ${nextLessonHTML()}
  </div>
  <div class="card">
    <h3>Plano para hoje</h3>
    <p class="muted">Rotina sugerida: 10 min revisão, 25 min teoria, 20 min prática, 5 min registro.</p>
    <label class="small muted" for="hoursInput">Quanto tempo estudou hoje (horas)</label>
    <input class="field" id="hoursInput" type="number" min="0.1" max="12" step="0.1" value="1" aria-label="Horas estudadas hoje">
    <button class="secondary" style="margin-top:9px" onclick="logHours()">Registrar sessão</button>
  </div>
</div></details>

<div class="card section">
  <h2>Progresso por trilha</h2>
  <canvas id="progressChart" role="img" aria-label="Gráfico de progresso percentual por trilha" style="width:100%;height:260px"></canvas>
</div>`);
  if (typeof refreshCharts === "function") setTimeout(refreshCharts, 0);
  if (typeof ForgeWidgets4 !== "undefined") ForgeWidgets4.mount(v);
  syncResumeHero();
}

/* Atualiza apenas os contadores do painel depois que os módulos avançados
   terminam de carregar. Evita um segundo render completo (tarefa longa). */
function refreshDashboardCounts() {
  if (page !== "dashboard") return;
  const v = document.getElementById("view");
  if (!v) return;
  const ready = !!window.__forgeReady;
  const done = totalDone();
  const total = ready ? lessons.length : FORGE_CANONICAL_TOTAL_LESSONS;
  const overallPct = _safePct(done, total);
  const setText = (sel, value) => {
    const el = v.querySelector(sel);
    if (el) el.textContent = value;
  };
  setText('[data-dash="done"]', String(done));
  setText('[data-dash="total"]', String(total));
  const doneBar = v.querySelector('[data-dash="done-bar"]');
  if (doneBar) doneBar.style.width = overallPct + '%';
  const doneIds = Storage.get().done;
  Object.keys(CURRICULUM).forEach(k => {
    const card = v.querySelector('[data-track="' + k + '"]');
    if (!card) return;
    const pct = trackProgress(k);
    const pctEl = card.querySelector('[data-dash="pct"]');
    if (pctEl) pctEl.textContent = pct + '%';
    const bar = card.querySelector('[data-dash="bar"]');
    if (bar) bar.style.width = Math.max(0, Math.min(100, pct)) + '%';
    const countEl = card.querySelector('[data-dash="count"]');
    if (countEl) countEl.textContent = lessons.filter(x => x.track === k && doneIds.includes(x.id)).length + ' de ' + lessons.filter(x => x.track === k).length + ' aulas concluídas';
  });
  // Contadores de conteúdo (fonte única) — atualiza após scripts diferidos.
  // Anti-regressão: antes do currículo completo (__forgeReady), nunca exibir número parcial (8/244).
  const counts = getForgeCounts();
  const showTracks = ready ? counts.tracks : 13;
  const showLessons = ready ? counts.lessons : 563;
  const showExercises = ready ? counts.exercises : 5630;
  const showSummaries = (ready && counts.summaries != null) ? counts.summaries : 233;
  const showBooks = (ready && counts.books != null) ? counts.books : 24;
  const setCount = (id, value) => { const el = v.querySelector('#' + id); if (el && value != null) el.textContent = String(value); };
  setCount('forgeCountsTracks', showTracks + ' matérias');
  setCount('forgeCountLessons', showLessons);
  setCount('forgeCountExercises', showExercises);
  setCount('forgeCountSummaries', showSummaries);
  setCount('forgeCountBooks', showBooks);
  const loading = v.querySelector('[data-track-loading="1"]');
  const canonical = v.querySelector('[data-canonical="1"]');
  const section = (loading || canonical) ? (loading || canonical).closest('.section') : v.querySelector('#dashTrackProgress');
  if (ready && section) {
    const grid = section.querySelector('.grid');
    if (grid && (loading || canonical)) {
      grid.innerHTML = Object.entries(CURRICULUM).map(([k, t]) => `
      <div class="card" data-track="${k}">
        <div class="row">
          <strong>${t.icon} ${t.name}</strong><span class="pill" data-dash="pct">${trackProgress(k)}%</span>
        </div>
        <div class="bar"><i data-dash="bar" style="width:${trackProgress(k)}%"></i></div>
        <div class="small muted" data-dash="count">${lessons.filter(x => x.track === k && doneIds.includes(x.id)).length} de ${lessons.filter(x => x.track === k).length} aulas concluídas</div>
        <button class="secondary" style="margin-top:12px" onclick="openTrack('${k}')">Continuar trilha</button>
      </div>
    `).join("");
    }
    const pill = section.querySelector('[data-dash="track-summary"]') || section.querySelector('.pill');
    if (pill) pill.textContent = `${Object.keys(CURRICULUM).length} matérias · ${done}/${lessons.length} aulas concluídas`;
  } else if (section) {
    // mantém canônico estável (13/563) e apenas atualiza contagens de concluídas sem recalcular totais parciais
    const pill = section.querySelector('[data-dash="track-summary"]') || section.querySelector('.pill');
    if (pill) pill.textContent = `13 matérias · ${done}/${FORGE_CANONICAL_TOTAL_LESSONS} aulas concluídas`;
    if (canonical) {
      const totalByTrack = {linux:34,c:74,math:83,software:29,arch:50,assembly:35,ai:45,cs:48,mathfund:25,systems:31,networks:64,databases:18,security:27};
      section.querySelectorAll('[data-track][data-canonical="1"]').forEach(card => {
        const k = card.getAttribute('data-track');
        const tot = totalByTrack[k] || 0;
        const doneCount = (doneIds || []).filter(id => id === k || String(id).startsWith(k + '-')).length;
        const pct = _safePct(doneCount, tot);
        const pctEl = card.querySelector('[data-dash="pct"]'); if (pctEl) pctEl.textContent = pct + '%';
        const bar = card.querySelector('[data-dash="bar"]'); if (bar) bar.style.width = Math.max(0, Math.min(100, pct)) + '%';
        const countEl = card.querySelector('[data-dash="count"]'); if (countEl) countEl.textContent = doneCount + ' de ' + tot + ' aulas concluídas';
      });
    }
  }
}

function nextLessonId() {
  const s = Storage.get();
  const l = lessons.find(x => !s.done.includes(x.id));
  return l ? l.id : (lessons[0] ? lessons[0].id : null);
}

function nextLessonHTML() {
  const s = Storage.get();
  let l = lessons.find(x => !s.done.includes(x.id));
  if (l) {
    return `<p><strong>${CURRICULUM[l.track].name} · ${l.moduleName}</strong></p>
      <p>${l.title}</p>
      <button class="secondary" onclick="openLesson('${l.id}')">Abrir aula</button>`;
  }
  return "<p>Trilhas concluídas! Continue com os projetos integradores.</p>";
}

/* Dois cartões, dois papéis: este retoma a aula salva; o herói de
   ForgeWidgets4 mostra a próxima ação calculada por priorityAction().
   Manter papéis distintos evita duas recomendações concorrentes no painel. */
function syncResumeHero() {
  const v = document.getElementById("view");
  const hero = v && v.querySelector("#f7HeroRoot .f8-hero-card");
  if (!hero) return;
  const id = nextLessonId();
  const lesson = lessons.find(x => x.id === id);
  const title = hero.querySelector("#f7HeroTitle");
  const desc = hero.querySelector("[data-resume-desc]");
  if (title) title.textContent = lesson ? lesson.title : "Retomar minha trilha";
  if (desc) {
    desc.textContent = lesson && CURRICULUM[lesson.track]
      ? `${CURRICULUM[lesson.track].name} · ${lesson.moduleName} · etapa salva pronta para continuar.`
      : "Sua próxima etapa será retomada quando você entrar no modo foco.";
  }
  const ring = hero.querySelector(".f7-hero-ring");
  if (ring) {
    const pct = lessons.length ? Math.round(totalDone() / lessons.length * 100) : 0;
    ring.dataset.value = `${pct}%`;
    if (ring.style && typeof ring.style.setProperty === "function") {
      ring.style.setProperty("--f7-progress", String(pct));
    }
    if (typeof ring.setAttribute === "function") {
      ring.setAttribute("aria-label", `Progresso geral: ${pct}%`);
    }
  }
  const cta = hero.querySelector("[data-resume-cta]");
  if (cta && !cta.dataset.bound) {
    cta.dataset.bound = "1";
    cta.addEventListener("click", () => {
      const next = nextLessonId();
      if (next && window.Focus && typeof window.Focus.open === "function") window.Focus.open(next, "dashboard");
      else if (typeof ForgeNav !== "undefined") ForgeNav.go("study");
    });
  }
}

function logHours() {
  const n = Number(document.getElementById("hoursInput").value);
  if (!(n > 0 && n <= 12)) return toast("Informe entre 0,1 e 12 horas.");
  if (!Storage.addHours(n)) return toast("Não foi possível registrar a sessão.");
  toast("Sessão registrada.");
  render();
}

function openSubject(k, keepTab) {
  const key = String(k || "");
  const known = typeof FORGE_CANONICAL_TRACKS !== "undefined" && FORGE_CANONICAL_TRACKS.some(t => t.k === key);
  if (!known) { toast("Matéria não encontrada."); return; }
  try { if (window.page === 'lesson' && window.currentLesson) flushLessonSave('lesson-switch'); } catch (e) {}
  const sameSubject = currentSubject === key;
  currentSubject = key;
  if (!keepTab || !sameSubject) subjectTab = "aulas";
  page = "subject";
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
window.openSubject = openSubject;

function openTrack(k) {
  if (typeof k === "string" && k) return openSubject(k);
  page = "tracks";
  render();
}

function tracksPage(v) {
  const s = Storage.get();
  const doneSet = new Set(Array.isArray(s.done) ? s.done : []);
  v.innerHTML = `
<div class="eyebrow">Currículo progressivo</div>
<h1 class="h1">Trilhas e aulas</h1>
<p class="sub">Escolha uma trilha e dê o próximo passo. A próxima aula fica disponível ao concluir a anterior.</p>
<div class="actions tracks-actions">
  <label class="sr-only" for="lessonSearch">Buscar aula, assunto ou matéria</label>
  <input class="field" id="lessonSearch" placeholder="Buscar aula, assunto ou matéria..." oninput="filterLessons(this.value)">
  <button onclick="cumulativeExam()">Prova cumulativa</button>
  <button class="secondary" onclick="Features.openTrackExam()">Prova por disciplina</button>
</div>
<div id="lessonList" class="tracks-list">
  ${Object.entries(CURRICULUM).map(([k, t]) => {
    const trackLessons = lessons.filter(x => x.track === k);
    const doneCount = trackLessons.filter(x => doneSet.has(x.id)).length;
    const pct = trackProgress(k);
    return `
    <details class="section track-card" id="track-${k}" data-track="${k}" ${pct > 0 && pct < 100 ? "open" : ""}>
      <summary class="track-summary">
        <span class="track-icon" aria-hidden="true">${t.icon || "??"}</span>
        <span class="track-summary-main">
          <span class="track-summary-title">${t.name}</span>
          <span class="track-summary-meta"><strong>${pct}%</strong> concluído — ${doneCount}/${trackLessons.length} aulas</span>
        </span>
        <span class="track-summary-chevron" aria-hidden="true">?</span>
      </summary>
      <div class="track-body">
        <div class="bar track-bar" role="progressbar" aria-label="Progresso da trilha ${escHtml(t.name)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>
        ${t.modules.map((m, mi) => `
          <h3 class="muted track-module-title">${mi + 1}. ${m.name}</h3>
          <div class="track-lessons">
          ${m.lessons.map((l, li) => {
            const id = `${k}-${mi}-${li}`;
            const idx = lessons.findIndex(x => x.id === id);
            const prevDone = idx === 0 || lessons[idx - 1].track !== k || doneSet.has(lessons[idx - 1].id);
            const done = doneSet.has(id);
            const locked = !prevDone && !done;
            const status = done ? "Concluída" : (locked ? "Bloqueada" : "Disponível");
            return `
            <article class="lesson ${locked ? "locked" : ""} ${done ? "is-done" : ""}" data-search="${(t.name + " " + m.name + " " + l.title).toLowerCase()}">
              <div class="icon" aria-hidden="true">${done ? "✓" : (locked ? "🔒" : "→")}</div>
              <div class="grow">
                <h3 class="lesson-title"><span class="lesson-num">${idx + 1}.</span> ${l.title}</h3>
                <p class="lesson-objective">${l.objective}</p>
                <span class="pill lesson-status ${done ? "success" : (locked ? "" : "info")}">${status}</span>
              </div>
              <div class="lesson-actions">
                ${locked
                  ? `<span class="small muted">Conclua a aula anterior para liberar</span>`
                  : `<button onclick="openLesson('${id}')">${done ? "Revisar aula" : "Abrir aula"}</button>
                     <button class="ghost" onclick="Focus.open('${id}','tracks')" aria-label="Estudar no modo foco">Foco</button>`}
              </div>
            </article>`;
          }).join("")}
          </div>
        `).join("")}
      </div>
    </details>`;
  }).join("")}
</div>`;
}

function _normSearch(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}
function filterLessons(q) {
  const tokens = _normSearch(q).split(/\s+/).filter(Boolean);
  const items = Array.from(document.querySelectorAll(".lesson"));
  let shown = 0;
  items.forEach(el => {
    const hay = _normSearch(el.dataset.search || el.textContent || '');
    const ok = tokens.length === 0 || tokens.every(tok => hay.includes(tok));
    el.classList.toggle("hidden", !ok);
    if (ok) shown++;
  });
  let empty = document.getElementById('lessonSearchEmpty');
  if (!empty) {
    const anchor = document.getElementById('lessonSearch');
    if (anchor && anchor.parentElement) {
      empty = document.createElement('p');
      empty.id = 'lessonSearchEmpty';
      empty.className = 'small muted';
      empty.style.marginTop = '8px';
      empty.setAttribute('aria-live', 'polite');
      anchor.parentElement.appendChild(empty);
    }
  }
  if (empty) {
    empty.textContent = (tokens.length > 0 && shown === 0)
      ? 'Nenhuma aula encontrada. Tente: "linux", "ponteiros c", "derivada", "redes tcp".'
      : '';
    empty.hidden = !(tokens.length > 0 && shown === 0);
  }
}

function cumulativeExam() {
  return Features.openPeriodicExam();
}

function legacyCumulativeExam() {
  const s = Storage.get();
  const pool = lessons.filter(x => s.done.includes(x.id));
  if (pool.length < 4) {
    toast("Conclua pelo menos 4 aulas para liberar a prova cumulativa.");
    return;
  }

  const qs = [];
  pool.slice(-5).forEach(l => {
    l.exercises.slice(7, 10).forEach(q => {
      qs.push({ q: q[0], a: q[1], opts: q.slice(1), lesson: l.id });
    });
  });

  qs.sort(() => Math.random() - 0.5).slice(0, 5);

  let score = 0;
  for (let i = 0; i < qs.length; i++) {
    const ans = prompt(`Prova cumulativa ${i + 1}/${qs.length}: ${qs[i].q}\nA) ${qs[i].opts[0]}\nB) ${qs[i].opts[1]}\n\nDigite A ou B:`);
    if (ans && ans.trim().toUpperCase() === "A") score++;
  }

  toast(`Prova concluída: ${score}/${qs.length}.`);
  if (score < 4) {
    qs.forEach(q => {
      if (!s.mistakes.some(m => m.question === q.q)) {
        s.mistakes.push({ lesson: q.lesson, track: q.lesson.split("-")[0], question: q.q, answer: q.a, date: new Date().toISOString() });
      }
    });
    Storage.save();
  }
}

function flushLessonSave(reason) {
  try {
    if (window.Storage && typeof Storage.flushSave === 'function') Storage.flushSave(reason || 'lesson-exit');
    else if (window.Storage && typeof Storage.save === 'function') Storage.save();
  } catch (e) { /* não bloquear navegação */ }
}

function openLesson(id) {
  try { if (window.page === 'lesson' && window.currentLesson) flushLessonSave('lesson-switch'); } catch (e) {}
  const l = lessons.find(x => x.id === id);
  if (!l) return;
  currentLesson = l;
  page = "lesson";
  renderLesson();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function getLessonNav(id) {
  const idx = lessons.findIndex(x => x.id === id);
  if (idx < 0) return { prev: null, next: null, idx: -1, total: lessons.length };
  const cur = lessons[idx];
  const prev = idx > 0 ? lessons[idx - 1] : null;
  const next = idx < lessons.length - 1 ? lessons[idx + 1] : null;
  const sameTrackNext = next && next.track === cur.track ? next : null;
  return { prev, next, idx, total: lessons.length, sameTrackNext };
}

function renderLesson() {
  const l = currentLesson;
  const s = Storage.get();
  const done = s.done.includes(l.id);
  const declared = Array.isArray(s.declared) && s.declared.includes(l.id);
  const nav = getLessonNav(l.id);
  document.getElementById("pageTitle").textContent = "Aula";
  const v = document.getElementById("view");
  if (v) {
    v.dataset.page = "lesson";
    v.dataset.fcHome = "";
    v.dataset.fcSubject = "";
  }
  if (document.body && document.body.classList) document.body.classList.toggle("ux-immersive", true);
  if (typeof ForgeNav !== "undefined") ForgeNav.sync();

  // Ordem das alternativas é estável por aula/questão; a correção usa o mesmo mapa.
  window._lessonShuffles = window._lessonShuffles || {};
  const shuffled = l.exercises.map((q, i) => {
    const sq = window.Exercises ? Exercises.shuffle(q, `${l.id}|lesson|${i}`)
      : { question: q[0], options: q.slice(1), correctIndex: 0 };
    window._lessonShuffles[`${l.id}|${i}`] = sq;
    return sq;
  });

  const lessonSteps = l.genesis
    ? l.genesis.map(g => ({ n: g.step, label: g.label, id: "lesson-step-" + g.step })).concat([{ n: 6, label: "Erros e laboratório", id: "lesson-step-6" }])
    : [
        { n: 1, label: "Intuição", id: "lesson-step-1" },
        { n: 2, label: "Explicação", id: "lesson-step-2" },
        { n: 3, label: "Exemplos", id: "lesson-step-3" },
        { n: 4, label: "Erros comuns", id: "lesson-step-4" },
        { n: 5, label: "Laboratório", id: "lesson-step-5" },
        { n: 6, label: "Referência", id: "lesson-step-6" }
      ];
  const lessonTotalSteps = lessonSteps.length + 2; // + exercícios + Feynman
  const lessonTrackName = (typeof CURRICULUM !== "undefined" && CURRICULUM[l.track] && CURRICULUM[l.track].name) ? CURRICULUM[l.track].name : l.track;
  v.innerHTML = `
<div class="lesson-immersive" data-lesson-id="${escHtml(l.id)}">
<header class="lesson-bar">
  ${l.track ? `<button type="button" class="ghost lesson-exit" onclick="openSubject('${l.track}', true)">← Sair da aula</button>` : `<button type="button" class="ghost lesson-exit" onclick="goToPage('dashboard')">← Sair da aula</button>`}
  <span class="lesson-bar-context">${escHtml(lessonTrackName)}${l.moduleName ? ` · ${escHtml(l.moduleName)}` : ""}</span>
  <button type="button" class="secondary lesson-focus-btn" onclick="Focus.open('${l.id}','lesson')">Modo foco</button>
</header>
<article class="lesson-sheet">
<header class="lesson-head">
  <p class="lesson-kicker">${escHtml(l.moduleName || lessonTrackName)}</p>
  <h1 class="h1 lesson-title">${escHtml(l.title)}</h1>
  <p class="lesson-lead">${escHtml(l.objective || "")}</p>
  <p class="lesson-meta">
    <span class="pill ${done ? "success" : declared ? "info" : ""}">${done ? "Concluída" : declared ? "Em estudo" : "Não iniciada"}</span>
    <span class="small muted">${lessonTotalSteps} passos · 10 exercícios</span>
  </p>
  ${l.prereq ? `<p class="lesson-prereq small muted"><strong>Pré-requisito:</strong> ${escHtml(l.prereq)}</p>` : ""}
</header>

<nav class="lesson-steps lesson-progress" aria-label="Progresso da aula">
  <p class="lesson-steps-title">Nesta aula</p>
  <ol class="lesson-steps-list">
    ${lessonSteps.map(s => `<li><a class="lesson-step-link" href="#${s.id}"><span class="lesson-step-num">${s.n}</span><span class="lesson-step-label">${escHtml(s.label)}</span></a></li>`).join("")}
    <li><a class="lesson-step-link" href="#lesson-step-exercises"><span class="lesson-step-num">${lessonSteps.length + 1}</span><span class="lesson-step-label">Exercícios</span></a></li>
    <li><a class="lesson-step-link" href="#lesson-step-feynman"><span class="lesson-step-num">${lessonSteps.length + 2}</span><span class="lesson-step-label">Explicar</span></a></li>
  </ol>
</nav>

${l.genesis ? `
<div class="lesson-content prose genesis" aria-label="Conteúdo da aula">
  <p class="eyebrow">Conteúdo da aula</p>
  ${l.genesis.map(g => `<section class="genesis-step" id="lesson-step-${g.step}" data-step="${g.step}">
    <p class="lesson-step-kicker">Passo ${g.step} de ${lessonTotalSteps}</p>
    <h2>${g.step}. ${g.label}</h2>
    <p>${escHtml(g.text).replace(/\n/g, "<br>")}</p>
  </section>`).join("")}
  <section class="genesis-step" id="lesson-step-6" data-step="6">
    <p class="lesson-step-kicker">Passo 6 de ${lessonTotalSteps}</p>
    <h2>6. Erros comuns e laboratório</h2>
    <ul>${l.errors.map(e => `<li>${escHtml(e)}</li>`).join("") || "<li>Não há erros registrados para esta aula.</li>"}</ul>
    <div class="callout">${escHtml(l.lab)}</div>
    <p class="small muted">${escHtml(l.reference)}</p>
  </section>
  ${(l.derivation || (l.workedExamples&&l.workedExamples.length) || (l.recallQuestions&&l.recallQuestions.length) || (l.masteryCriteria&&l.masteryCriteria.length) || (l.mustKnowCommands&&l.mustKnowCommands.length) || (l.pitfalls&&l.pitfalls.length) || (l.tdahTips&&l.tdahTips.length)) ? `
  <details class="genesis-step" id="lesson-step-deep" data-step="7">
    <summary style="cursor:pointer;list-style:none">
      <p class="lesson-step-kicker">Aprofundamento (opcional)</p>
      <h2 style="margin:0">7. Aprofundamento</h2>
      <p class="small muted" style="margin-top:6px">Abra só se quiser ir além do caminho principal.</p>
    </summary>
    <div style="margin-top:12px">
    ${l.derivation ? `<h3>Por que funciona</h3><p>${escHtml(l.derivation)}</p>` : ''}
    ${(l.workedExamples && l.workedExamples.length) ? `<h3>Exemplos resolvidos</h3>${l.workedExamples.map((e,i)=>`<div class="callout"><b>Exemplo ${i+1}</b><p>${escHtml(String(e)).replace(/\n/g,'<br>')}</p></div>`).join('')}` : ''}
    ${(l.recallQuestions && l.recallQuestions.length) ? `<h3>Perguntas de recall</h3><ul>${l.recallQuestions.map(q=>`<li>${escHtml(String(q))}</li>`).join('')}</ul>` : ''}
    ${(l.masteryCriteria && l.masteryCriteria.length) ? `<h3>Critério de domínio</h3><ul>${l.masteryCriteria.map(q=>`<li>${escHtml(String(q))}</li>`).join('')}</ul>` : ''}
    ${(l.mustKnowCommands && l.mustKnowCommands.length) ? `<h3>Comandos de cabeça</h3><p>${l.mustKnowCommands.map(c=>`<code>${escHtml(String(c))}</code>`).join(' &nbsp; ')}</p>` : ''}
    ${(l.pitfalls && l.pitfalls.length) ? `<h3>Armadilhas comuns</h3><ul>${l.pitfalls.map(q=>`<li>${escHtml(String(q))}</li>`).join('')}</ul>` : ''}
    ${(l.tdahTips && l.tdahTips.length) ? `<h3>Dica TDAH (foco e execução)</h3><ul>${l.tdahTips.map(q=>`<li>${escHtml(String(q))}</li>`).join('')}</ul>` : ''}
    ${(l.tags && l.tags.length) ? `<p class="small muted">Tags: ${l.tags.map(t=>escHtml(String(t))).join(', ')}${l.estimatedEffort ? ` · esforço estimado: ${l.estimatedEffort} min` : ''}</p>` : (l.estimatedEffort ? `<p class="small muted">Esforço estimado: ${l.estimatedEffort} min</p>` : '')}
    </div>
  </details>` : ''}
</div>` : `
<div class="lesson-content prose">
  <section class="genesis-step" id="lesson-step-1" data-step="1"><p class="lesson-step-kicker">Passo 1 de ${lessonTotalSteps}</p><h2>1. Intuição</h2><p>${l.intuition}</p></section>
  <section class="genesis-step" id="lesson-step-2" data-step="2"><p class="lesson-step-kicker">Passo 2 de ${lessonTotalSteps}</p><h2>2. Explicação</h2><p>${l.explain}</p></section>
  <section class="genesis-step" id="lesson-step-3" data-step="3"><p class="lesson-step-kicker">Passo 3 de ${lessonTotalSteps}</p><h2>3. Exemplos resolvidos</h2>
  ${l.examples.map((e, i) => `<div class="callout"><b>Exemplo ${i + 1}: ${e[0]}</b><p>${e[1]}</p></div>`).join("")}</section>
  <section class="genesis-step" id="lesson-step-4" data-step="4"><p class="lesson-step-kicker">Passo 4 de ${lessonTotalSteps}</p><h2>4. Erros comuns</h2>
  <ul>${(l.errors||[]).map(e => `<li>${e}</li>`).join("")}</ul></section>
  <section class="genesis-step" id="lesson-step-5" data-step="5"><p class="lesson-step-kicker">Passo 5 de ${lessonTotalSteps}</p><h2>5. Mini-laboratório</h2><div class="callout">${l.lab}</div></section>
  <section class="genesis-step" id="lesson-step-6" data-step="6"><p class="lesson-step-kicker">Passo 6 de ${lessonTotalSteps}</p><h2>6. Referência</h2><p>${l.reference}</p></section>

  ${(l.derivation || (l.workedExamples&&l.workedExamples.length) || (l.recallQuestions&&l.recallQuestions.length) || (l.masteryCriteria&&l.masteryCriteria.length) || (l.mustKnowCommands&&l.mustKnowCommands.length) || (l.pitfalls&&l.pitfalls.length) || (l.tdahTips&&l.tdahTips.length)) ? `
  <details class="genesis-step" id="lesson-step-deep" data-step="7">
    <summary style="cursor:pointer;list-style:none">
      <p class="lesson-step-kicker">Aprofundamento (opcional)</p>
      <h2 style="margin:0">7. Aprofundamento</h2>
      <p class="small muted" style="margin-top:6px">Abra só se quiser ir além do caminho principal.</p>
    </summary>
    <div style="margin-top:12px">
    ${l.derivation ? `<h3>Por que funciona</h3><p>${escHtml(l.derivation)}</p>` : ''}
    ${(l.workedExamples && l.workedExamples.length) ? `<h3>Exemplos resolvidos</h3>${l.workedExamples.map((e,i)=>`<div class="callout"><b>Exemplo ${i+1}</b><p>${escHtml(String(e)).replace(/\n/g,'<br>')}</p></div>`).join('')}` : ''}
    ${(l.recallQuestions && l.recallQuestions.length) ? `<h3>Perguntas de recall</h3><ul>${l.recallQuestions.map(q=>`<li>${escHtml(String(q))}</li>`).join('')}</ul>` : ''}
    ${(l.masteryCriteria && l.masteryCriteria.length) ? `<h3>Critério de domínio</h3><ul>${l.masteryCriteria.map(q=>`<li>${escHtml(String(q))}</li>`).join('')}</ul>` : ''}
    ${(l.mustKnowCommands && l.mustKnowCommands.length) ? `<h3>Comandos de cabeça</h3><p>${l.mustKnowCommands.map(c=>`<code>${escHtml(String(c))}</code>`).join(' &nbsp; ')}</p>` : ''}
    ${(l.pitfalls && l.pitfalls.length) ? `<h3>Armadilhas comuns</h3><ul>${l.pitfalls.map(q=>`<li>${escHtml(String(q))}</li>`).join('')}</ul>` : ''}
    ${(l.tdahTips && l.tdahTips.length) ? `<h3>Dica TDAH (foco e execução)</h3><ul>${l.tdahTips.map(q=>`<li>${escHtml(String(q))}</li>`).join('')}</ul>` : ''}
    ${(l.tags && l.tags.length) ? `<p class="small muted">Tags: ${l.tags.map(t=>escHtml(String(t))).join(', ')}${l.estimatedEffort ? ` · esforço estimado: ${l.estimatedEffort} min` : ''}</p>` : (l.estimatedEffort ? `<p class="small muted">Esforço estimado: ${l.estimatedEffort} min</p>` : '')}
    </div>
  </details>` : ''}</div>`}

<section class="lesson-block" id="lesson-step-exercises">
  <p class="lesson-step-kicker">Passo ${lessonSteps.length + 1} de ${lessonTotalSteps}</p>
  <h2>Exercícios — 10 questões</h2>
  <p class="muted small">Responda antes de revelar a solução. Questões erradas entram no caderno de erros.</p>
  <div id="exerciseList">
    ${shuffled.map((sq, i) => `
      <div class="q" id="q-${i}">
        <p><span class="pill">${i < 3 ? "Nível 1 — Fundamentos" : i < 7 ? "Nível 2 — Aplicação" : "Nível 3 — Desafio"}</span> ${i + 1}. ${sq.question}</p>
        <div class="row" style="justify-content:flex-start;flex-wrap:wrap">
          ${sq.options.map((a, j) => `<label class="check"><input type="radio" name="q${i}" value="${j}"> ${a}</label>`).join("")}
        </div>
        <div class="feedback" id="fb-${i}"></div>
      </div>
    `).join("")}
  </div>
  <div class="actions">
    <button onclick="gradeLesson()">Corrigir exercícios</button>
    <button class="secondary" onclick="revealAnswers()">Revelar soluções</button>
  </div>
  <div id="scoreBox" aria-live="polite"></div>
</section>

<section class="lesson-block" id="lesson-step-feynman">
  <p class="lesson-step-kicker">Passo ${lessonSteps.length + 2} de ${lessonTotalSteps}</p>
  <h2>Explique com suas palavras</h2>
  <p class="muted">Explique o conceito principal como se estivesse ensinando alguém que está começando.</p>
  <label class="sr-only" for="feynmanText">Sua explicação</label>
  <textarea class="field" id="feynmanText" placeholder="Minha explicação...">${(s.feynman[l.id] || "").replace(/</g, "&lt;")}</textarea>
  <div class="actions"><button class="secondary" onclick="saveFeynman('${l.id}')">Salvar explicação</button></div>
</section>

${typeof Mastery !== "undefined" ? Mastery.lessonBlockHTML(l.id) : ""}

<section class="lesson-block lesson-complete-card" id="lesson-complete-card">
  <h2>Concluir esta aula</h2>
  <p class="muted">${done ? "Você já concluiu esta aula. Pode revisar quando quiser." : "Para concluir, acerte 8 de 10 exercícios e escreva uma explicação com pelo menos 30 caracteres. Seu progresso é salvo antes disso."}</p>
  <div id="lessonCompleteFeedback" class="lesson-complete-feedback ${done ? "is-done" : ""}" aria-live="polite">${done ? "Aula concluída. Bom trabalho." : ""}</div>
  <div class="actions">
    <button type="button" id="btnCompleteLesson" onclick="completeLesson('${l.id}')">${done ? "Aula concluída" : "Marcar aula como concluída"}</button>
    <button type="button" class="secondary" onclick="addStudyCards('${l.track}')">Adicionar flashcards da matéria</button>
  </div>
</section>

<nav class="lesson-prevnext" id="lessonPrevNext" aria-label="Navegação da aula">
  ${nav.prev ? `<button type="button" class="secondary" onclick="openLesson('${nav.prev.id}')">← Anterior: ${escHtml(nav.prev.title)}</button>` : `<span class="small muted">Início da trilha</span>`}
  ${nav.next ? `<button type="button" onclick="openLesson('${nav.next.id}')">Próxima: ${escHtml(nav.next.title)} →</button>` : `<button type="button" onclick="goToPage('dashboard')">Voltar ao início</button>`}
</nav>
</article>
</div>`;
  renderMath();
}

function gradeLesson() {
  const l = currentLesson;
  const s = Storage.get();
  let score = 0;

  l.exercises.forEach((q, i) => {
    const sel = document.querySelector(`input[name="q${i}"]:checked`);
    const fb = document.getElementById("fb-" + i);
    const sq = (window._lessonShuffles || {})[`${l.id}|${i}`]
      || { question: q[0], options: q.slice(1), correctIndex: 0 };
    const correctText = sq.options[sq.correctIndex];
    if (!sel) {
      fb.textContent = "Não respondida. Resposta correta: " + correctText;
      fb.className = "feedback muted";
      return;
    }
    const ok = Number(sel.value) === sq.correctIndex;
    if (ok) {
      score++;
      fb.textContent = "Correto. " + correctText;
      fb.className = "feedback good";
    } else {
      fb.textContent = "Ainda não. Resposta esperada: " + correctText + ". Revise a explicação.";
      fb.className = "feedback bad";
      Storage.addMistake(l.id, l.track, q[0], correctText);
    }
  });

  if (!s.assessments || typeof s.assessments !== "object") s.assessments = {};
  const rec = s.assessments[l.id] || { best: 0, attempts: 0, lastAt: null };
  rec.attempts = (Number(rec.attempts) || 0) + 1;
  rec.best = Math.max(Number(rec.best) || 0, score);
  rec.lastAt = new Date().toISOString();
  s.assessments[l.id] = rec;

  document.getElementById("scoreBox").innerHTML = `
    <div class="callout"><b>Resultado: ${score}/10</b><p>${score >= 8 ? "Bom domínio inicial. Explique o raciocínio sem consultar o texto." : "Revise os conceitos e tente novamente."}</p>
    <p class="small muted">Melhor resultado nesta aula: ${rec.best}/10 · ${rec.attempts} ${rec.attempts === 1 ? "tentativa" : "tentativas"} registrada${rec.attempts === 1 ? "" : "s"}.</p></div>`;
  Storage.save();
  const alreadyAwarded = (s.xpLog || []).some(x => String(x.reason).startsWith("Exercícios") && String(x.reason).includes(l.id));
  if (score >= 8 && !alreadyAwarded) {
    const result = Storage.awardXP(40, `Exercícios ${score}/10 sem consulta em ${l.id}`);
    toast(result.leveledUp ? `+40 XP · Nível ${result.level} alcançado.` : "+40 XP por domínio ≥ 80%.");
  }
}

function revealAnswers() {
  const l = currentLesson;
  l.exercises.forEach((q, i) => {
    const fb = document.getElementById("fb-" + i);
    const sq = (window._lessonShuffles || {})[`${l.id}|${i}`]
      || { question: q[0], options: q.slice(1), correctIndex: 0 };
    fb.textContent = "Resposta: " + sq.options[sq.correctIndex] + " | Justificativa: " + l.explain;
    fb.className = "feedback muted";
  });
}

function completeLesson(id) {
  const s = Storage.get();
  if (!s.done.includes(id)) {
    if (!Array.isArray(s.declared)) s.declared = [];
    if (!s.assessments || typeof s.assessments !== "object") s.assessments = {};
    if (!s.feynman || typeof s.feynman !== "object") s.feynman = {};
    const best = Number((s.assessments[id] || {}).best) || 0;
    const explanation = String(s.feynman[id] || "").trim();
    const missing = [];
    if (best < 8) missing.push(`nota >= 8/10 (melhor atual: ${best}/10)`);
    if (explanation.length < 30) missing.push(`explicação com pelo menos 30 caracteres (atual: ${explanation.length})`);

    if (missing.length) {
      // XP de esforço preservado; selo de domínio depende de evidência.
      if (!s.declared.includes(id)) s.declared.push(id);
      Storage.save();
      const msg = "Progresso salvo. Para concluir, falta: " + missing.join(" e ") + ".";
      toast("Quase lá — veja o que falta para concluir.");
      const fb = document.getElementById("lessonCompleteFeedback");
      if (fb) { fb.className = "lesson-complete-feedback is-warn"; fb.textContent = msg; }
      const btn = document.getElementById("btnCompleteLesson");
      if (btn) btn.textContent = "Tentar concluir de novo";
      return;
    }
    s.done.push(id);
    // Missão noturna: onboarding some após primeira aula concluída.
    if ((s.done || []).length >= 1 && s.isFirstVisit === true && window.Storage && typeof window.Storage.finishOnboarding === 'function') {
      window.Storage.finishOnboarding();
    }
    s.declared = s.declared.filter(x => x !== id);
    // Agenda revisão futura da aula concluída (aditivo, sem resetar revisão já agendada).
    try { if (typeof Storage.scheduleLessonReview === 'function') Storage.scheduleLessonReview(id, { days: 1, source: 'lesson-complete' }); } catch (e) { /* não bloqueia conclusão */ }
    Storage.save();
    toast("Aula concluída! Próxima aula liberada. Revisão agendada.");
    render();
    const fb = document.getElementById("lessonCompleteFeedback");
    if (fb) { fb.className = "lesson-complete-feedback is-done"; fb.textContent = "Aula concluída. Bom trabalho! A próxima aula foi liberada."; }
    return;
  }
  const fb = document.getElementById("lessonCompleteFeedback");
  if (fb) { fb.className = "lesson-complete-feedback is-done"; fb.textContent = "✓ Esta aula já está concluída. Você pode revisar quando quiser."; }
  toast("Esta aula já está concluída.");
}

function proofUnlock(id) {
  const l = lessons.find(x => x.id === id);
  const ans = prompt("Prova de avanço: explique em pelo menos 2 frases o que você já sabe sobre: " + l.title);
  if (ans && ans.trim().length >= 80) {
    const s = Storage.get();
    if (!s.feynman || typeof s.feynman !== "object") s.feynman = {};
    s.feynman[id] = ans.trim();
    Storage.save();
    completeLesson(id);
  } else {
    toast("Resposta muito curta. Escreva pelo menos 80 caracteres.");
  }
}

function saveFeynman(id) {
  const s = Storage.get();
  s.feynman[id] = document.getElementById("feynmanText").value;
  Storage.save();
  toast("Explicação salva.");
}

function addStudyCards(k) {
  toast("Flashcards de " + CURRICULUM[k].name + " estão na revisão espaçada.");
  page = "review";
  render();
}

/* Lista canônica de páginas: rotas legadas (registro inerte em #legacyNav) +
   páginas internas + destinos do roteador. Alimenta goToPage e "Mais ferramentas". */
let _canonicalPagesCache = null;
function canonicalPages() {
  if (_canonicalPagesCache) return _canonicalPagesCache;
  const set = new Set(["dashboard", "subject", "settings", "review"].concat(INTERNAL_PAGES));
  const tpl = document.getElementById("legacyNav");
  if (tpl && tpl.content) {
    tpl.content.querySelectorAll("#nav button[data-page]").forEach(b => {
      if (b.dataset.page) set.add(b.dataset.page);
    });
  }
  _canonicalPagesCache = Array.from(set);
  return _canonicalPagesCache;
}

// Navegação programática usada pelos módulos de estudo (mesmo roteador da navbar).
function goToPage(nextPage) {
  try { if (window.page === 'lesson' && window.currentLesson) flushLessonSave('lesson-nav'); } catch (e) {}
  const requested = String(nextPage || "dashboard");
  const legacyNav = document.getElementById("legacyNav");
  const hasLegacyNav = !!(legacyNav && legacyNav.content && legacyNav.content.querySelectorAll("#nav button[data-page]").length);
  const allowed = !hasLegacyNav || canonicalPages().includes(requested) || INTERNAL_PAGES.includes(requested);
  page = allowed ? requested : "dashboard";
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
window.goToPage = goToPage;

/* Atualiza a aba ativa da página da matéria sem re-render global quando
   chamado pelo CatalogSubject (silent=true). */
window.setSubjectTab = function setSubjectTab(tab, silent) {
  const allowed = ["aulas", "labs", "exercicios", "resumos", "projetos"];
  if (!allowed.includes(String(tab))) return;
  subjectTab = String(tab);
  if (!silent) render();
};

/* Permite que o hub 7.0 abra um laboratório específico antes de navegar. */
window.ForgeLabTab = function ForgeLabTab(tab) {
  const allowed = ["linux", "c", "math", "eng", "net", "db", "logic", "cpu", "ai", "crypto"];
  if (allowed.includes(String(tab))) labTab = String(tab);
};

/* Navegação principal: 4 destinos (Início, Continuar, Revisão, Eu).
   Rotas legadas continuam no roteador e ficam dentro das abas da matéria
   e de "Mais ferramentas" em Eu. */
const ForgeNav = {
  go(nextPage) {
    const dest = String(nextPage || "dashboard");
    if (dest === "continue") {
      if (typeof CatalogHome !== "undefined" && typeof CatalogHome.continueStudy === "function") {
        CatalogHome.continueStudy();
      } else {
        goToPage("dashboard");
      }
      return;
    }
    goToPage(dest);
    ForgeNav.sync();
  },
  more() {
    /* Compatibilidade: "Mais páginas" virou a seção recolhida em Eu. */
    if (page !== "settings") goToPage("settings");
    const details = document.getElementById("moreTools");
    if (details) {
      details.open = true;
      if (typeof details.scrollIntoView === "function") details.scrollIntoView({ block: "start" });
    }
  },
  sync() {
    const active = page === "review" ? "review"
      : page === "settings" ? "settings"
      : (page === "lesson" || page === "deep-lesson" || page === "focus") ? "continue"
      : "dashboard";
    document.querySelectorAll("#primaryNav [data-nav], #bottomNav [data-nav]").forEach(b => {
      const isCurrent = b.dataset.nav === active;
      b.classList.toggle("active", isCurrent);
      if (isCurrent && b.dataset.nav !== "continue") b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
    if (document.body && document.body.classList) document.body.classList.toggle("ux-immersive", page === "lesson" || page === "deep-lesson");
  }
};
window.ForgeNav = ForgeNav;

// Navigation handlers
const themeBtn = document.getElementById("themeBtn");
if (themeBtn) {
  themeBtn.onclick = () => {
    const s = Storage.get();
    const theme = s.theme === "dark" ? "light" : "dark";
    Storage.setTheme(theme);
    render();
  };
}

function labPage(v) {
  const s = Storage.get();
  v.innerHTML = `
<div class="eyebrow">Aprender fazendo</div>
<h1 class="h1">Laboratórios</h1>
<p class="sub">Ambientes didáticos locais. O terminal é uma simulação segura; o código C pode ser compilado no seu Linux real.</p>
<div class="tabs">
  <button class="${labTab === "linux" ? "active" : ""}" onclick="labTab='linux';render()">Linux</button>
  <button class="${labTab === "c" ? "active" : ""}" onclick="labTab='c';render()">C</button>
  <button class="${labTab === "math" ? "active" : ""}" onclick="labTab='math';render()">Matemática</button>
  <button class="${labTab === "eng" ? "active" : ""}" onclick="labTab='eng';render()">Engenharia</button>
  <button class="${labTab === "net" ? "active" : ""}" onclick="labTab='net';render()">Redes</button>
  <button class="${labTab === "db" ? "active" : ""}" onclick="labTab='db';render()">Banco de dados</button>
   <button class="${labTab === "logic" ? "active" : ""}" onclick="labTab='logic';render()">Lógica (T10)</button>
   <button class="${labTab === "cpu" ? "active" : ""}" onclick="labTab='cpu';render()">CPU (T11)</button>
   <button class="${labTab === "ai" ? "active" : ""}" onclick="labTab='ai';render()">IA (T12)</button>
  <button class="${labTab === "cat" ? "active" : ""}" onclick="labTab='cat';render()">Catálogo (${typeof LabCatalog !== "undefined" ? LabCatalog.stats().total : 0})</button>
</div>
<div id="logicSimRoot"></div><div id="cpuSimRoot"></div><div id="aiSimRoot"></div>
${labTab === "cat" && typeof LabCatalog !== "undefined" ? LabCatalog.pageHTML()
  : labTab === "linux" ? linuxLab()
  : labTab === "c" ? cLab()
  : labTab === "math" ? mathLab()
  : labTab === "eng" ? engLab()
  : labTab === "net" && typeof ExtraLabs !== "undefined" ? ExtraLabs.networkLab()
  : labTab === "db" && typeof ExtraLabs !== "undefined" ? ExtraLabs.dbLab()
  : labTab === "logic" || labTab === "cpu" || labTab === "ai" ? ""
  : engLab()}`;
}

function linuxLab() {
  return `
<div class="grid2">
  <div class="card">
    <h2>Terminal simulado</h2>
    <p class="small muted">Sistema de arquivos falso. Não acessa seu computador.</p>
    <div class="terminal" id="termOut">${terminalOutput.join("\n")}</div>
    <div class="termline"><span aria-hidden="true">aluno@forge:${terminalCwd}$</span><label class="sr-only" for="termInput">Digite um comando no terminal simulado</label><input id="termInput" placeholder="Digite um comando..." onkeydown="if(event.key==='Enter')runTerm()"></div>
    <div class="actions"><button onclick="runTerm()">Executar</button><button class="secondary" onclick="terminalOutput=[];render()">Limpar</button></div>
  </div>
  <div class="card">
    <h2>Desafio Bandit 0</h2>
    <p>Objetivo: encontrar a mensagem de boas-vindas na pasta pessoal.</p>
    <ol><li>Descubra onde você está.</li><li>Liste os arquivos.</li><li>Leia boas-vindas.txt.</li></ol>
    <p class="small muted">Validação automática: o comando cat /home/aluno/boas-vindas.txt ou a sequência pwd, ls, cat.</p>
    <button onclick="checkLinuxChallenge()">Validar desafio</button>
    <div id="linuxFeedback" class="small"></div>
    <h3>Comandos para praticar</h3>
    <code>pwd · ls -la · cd documentos · cat tarefas.txt · grep Linux linux.txt · wc -l notas.txt</code>
  </div>
</div>`;
}

let terminalCwd = "/home/aluno";
let terminalOutput = ["Forge Linux Lab v1.0", "Ambiente simulado e isolado. Digite help para comandos."];

const fs = {
  "/": { type: "dir", items: ["home", "etc", "var"] },
  "/home": { type: "dir", items: ["aluno"] },
  "/home/aluno": { type: "dir", items: ["documentos", "notas.txt", "boas-vindas.txt", "relatorio.txt"] },
  "/home/aluno/documentos": { type: "dir", items: ["tarefas.txt", "linux.txt"] },
  "/home/aluno/notas.txt": { type: "file", content: "Estudar Linux\nPraticar C\nRevisar matemática\nConstruir software" },
  "/home/aluno/boas-vindas.txt": { type: "file", content: "Bem-vindo ao laboratório Linux!\nUse ls, cd, cat, grep, pwd, mkdir, touch e help." },
  "/home/aluno/relatorio.txt": { type: "file", content: "Status: em andamento\nPrioridade: alta\nAssunto: Linux" },
  "/home/aluno/documentos/tarefas.txt": { type: "file", content: "1. Aprender terminal\n2. Praticar pipes\n3. Revisar permissões" },
  "/home/aluno/documentos/linux.txt": { type: "file", content: "Linux usa kernel, processos, arquivos e permissões." },
  "/etc": { type: "dir", items: ["hostname", "os-release"] },
  "/etc/hostname": { type: "file", content: "forge-lab" },
  "/etc/os-release": { type: "file", content: "NAME=Forge Linux Lab\nVERSION=1.0" },
  "/var": { type: "dir", items: ["log"] },
  "/var/log": { type: "dir", items: ["syslog"] },
  "/var/log/syslog": { type: "file", content: "INFO boot complete\nWARN disk usage normal\nINFO ssh service ready\nERROR sample demonstration only" }
};

function norm(p) {
  if (!p) return terminalCwd;
  let s = p.startsWith("/") ? p : terminalCwd + "/" + p;
  let parts = [];
  s.split("/").forEach(x => {
    if (!x || x === ".") return;
    if (x === "..") parts.pop();
    else parts.push(x);
  });
  return "/" + parts.join("/");
}

function term(cmd) {
  const raw = cmd.trim();
  if (!raw) return "";
  let parts = raw.match(/"[^"]*"|'[^']*'|\S+/g) || [];
  parts = parts.map(x => x.replace(/^["']|["']$/g, ""));
  let [c, ...args] = parts;
  const path = x => norm(x || terminalCwd);
  let out = "";

  if (raw.includes("|")) {
    const ps = raw.split("|").map(x => x.trim());
    let data = "";
    for (let j = 0; j < ps.length; j++) {
      let pp = ps[j].match(/"[^"]*"|'[^']*'|\S+/g) || [];
      pp = pp.map(x => x.replace(/^["']|["']$/g, ""));
      let cc = pp[0], aa = pp.slice(1);
      if (j === 0) {
        if (cc === "cat") {
          let f = fs[path(aa[0])];
          data = f?.type === "file" ? f.content : "cat: arquivo não encontrado";
        } else if (cc === "echo") data = aa.join(" ");
        else data = term(ps[j]);
      } else if (cc === "grep") {
        let pat = aa[0] || "";
        data = data.split("\n").filter(x => x.toLowerCase().includes(pat.toLowerCase())).join("\n");
      } else if (cc === "wc" && aa[0] === "-l") data = String(data ? data.split("\n").length : 0);
      else if (cc === "sort") data = data.split("\n").sort().join("\n");
      else data = "Pipe: filtro não suportado: " + cc;
    }
    return data;
  }

  if (c === "help") out = `Comandos disponíveis no simulador:
  Arquivos: pwd, ls [-la], cd, cat, mkdir, touch, rm, rmdir, cp, mv, chmod, chown, find, stat, file, ln, tee, uniq, rev
  Texto: grep, head, tail, nl, wc, sort, seq
  Processos: ps, top, pgrep, kill, systemctl, journalctl
  Rede: ip, ss, ping, ssh, getent
  Sistema: whoami, id, uname [-a], date, uptime, free, df, du, env, which, man, sudo
  Utilitários: echo, tar, gzip, gunzip, expr, bc, basename, dirname, history, clear, help
  Pipe suportado: cat arquivo | grep termo`;
  else if (c === "pwd") out = terminalCwd;
  else if (c === "clear") { terminalOutput = []; return ""; }
  else if (c === "ls") {
    let p = args.find(x => !x.startsWith("-")) || ".";
    let n = path(p), f = fs[n];
    if (!f || f.type !== "dir") out = "ls: não é um diretório";
    else out = f.items.filter(x => args.includes("-a") || args.includes("-la") || !x.startsWith(".")).join("  ");
  }
  else if (c === "cd") {
    let n = path(args[0] || "/home/aluno");
    if (fs[n]?.type === "dir") terminalCwd = n;
    else out = "cd: diretório não encontrado: " + (args[0] || "");
  }
  else if (c === "cat") {
    let f = fs[path(args[0])];
    out = f?.type === "file" ? f.content : "cat: arquivo não encontrado";
  }
  else if (c === "grep") {
    let pat = args[0] || "", f = fs[path(args[1])];
    out = f?.type === "file" ? f.content.split("\n").filter(x => x.toLowerCase().includes(pat.toLowerCase())).join("\n") : "grep: arquivo não encontrado";
  }
  else if (c === "wc" && args[0] === "-l") {
    let f = fs[path(args[1])];
    out = f?.type === "file" ? String(f.content.split("\n").length) : "wc: arquivo não encontrado";
  }
  else if (c === "mkdir") {
    let n = path(args[0]);
    if (fs[n]) out = "mkdir: já existe";
    else {
      fs[n] = { type: "dir", items: [] };
      let par = fs[n.slice(0, n.lastIndexOf("/")) || "/"];
      if (par?.type === "dir") par.items.push(n.split("/").pop());
      out = "Diretório criado: " + n;
    }
  }
  else if (c === "touch") {
    let n = path(args[0]);
    if (!fs[n]) {
      fs[n] = { type: "file", content: "" };
      let par = fs[n.slice(0, n.lastIndexOf("/")) || "/"];
      if (par?.type === "dir") par.items.push(n.split("/").pop());
    }
    out = "";
  }
  else if (c === "chmod") {
    let n = path(args[1]);
    if (args.length < 2) out = "uso: chmod MODO ARQUIVO";
    else if (!fs[n]) out = "chmod: arquivo não encontrado";
    else { fs[n].mode = args[0]; out = "Permissões simuladas atualizadas: " + args[0] + " " + args[1]; }
  }
  else if (c === "chown") {
    if (args.length < 2) out = "uso: chown USUARIO:GRUPO ARQUIVO";
    else if (!fs[path(args[1])]) out = "chown: arquivo não encontrado";
    else { fs[path(args[1])].owner = args[0]; out = "Proprietário simulado alterado: " + args[0]; }
  }
  else if (c === "whoami") out = "aluno";
  else if (c === "id") out = "uid=1000(aluno) gid=1000(aluno) groups=1000(aluno),27(sudo)";
  else if (c === "uname") out = args.includes("-a") ? "Linux forge-lab 6.1.0-forge #1 SMP x86_64 GNU/Linux" : "Linux";
  else if (c === "date") out = new Date().toLocaleString("pt-BR");
  else if (c === "uptime") out = " 10:32:01 up 2 days,  3:14,  1 user,  load average: 0.12, 0.08, 0.03";
  else if (c === "echo") out = args.join(" ");
  else if (c === "head" || c === "tail") {
    let f = fs[path(args[args.length - 1])];
    if (f?.type !== "file") out = `${c}: arquivo não encontrado`;
    else {
      let lines = f.content.split("\n");
      let n = 10;
      let ni = args.findIndex(x => x === "-n");
      if (ni >= 0) n = Number(args[ni + 1]) || 10;
      out = c === "head" ? lines.slice(0, n).join("\n") : lines.slice(-n).join("\n");
    }
  }
  else if (c === "nl") {
    let f = fs[path(args[0])];
    out = f?.type === "file" ? f.content.split("\n").map((l, i) => `${String(i + 1).padStart(6)}  ${l}`).join("\n") : "nl: arquivo não encontrado";
  }
  else if (c === "wc") {
    let f = fs[path(args[args.length - 1])];
    out = f?.type === "file" ? `${f.content.split("\n").length} ${f.content.split(/\s+/).filter(Boolean).length} ${f.content.length}` : "wc: arquivo não encontrado";
  }
  else if (c === "find") {
    let base = args.find(x => !x.startsWith("-")) || ".";
    let pat = args.find(x => x.startsWith("-name")) ? args[args.indexOf("-name") + 1] : null;
    let root = path(base);
    let found = [];
    const walk = p => {
      const d = fs[p];
      if (!d) return;
      if (d.type === "dir") d.items.forEach(n => walk(p === "/" ? "/" + n : p + "/" + n));
      else if (!pat || n_match(p.split("/").pop(), pat)) found.push(p);
    };
    function n_match(s, p) { const re = new RegExp("^" + p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$", "i"); return re.test(s); }
    walk(root);
    out = found.join("\n") || "(nenhum resultado)";
  }
  else if (c === "du" || c === "df") {
    out = c === "df"
      ? "Sistema de arquivos  Tamanho  Usado  Disp.  Uso%  Montado em\n/dev/sda1            20G      7,4G   12G   39%   /\ntmpfs                 1,9G     0      1,9G   0%    /dev/shm"
      : "4,0K\t/home/aluno/documentos\n4,0K\t/home/aluno\n8,0K\t/";
  }
  else if (c === "free") out = "              total        used        free      shared  buff/cache   available\nMem:           7,7Gi       1,2Gi       4,1Gi       120Mi       2,4Gi       6,0Gi\nSwap:          2,0Gi          0B       2,0Gi";
  else if (c === "ps") out = "  PID TTY          TIME CMD\n    1 ?        00:00:03 systemd\n  412 pts/0    00:00:00 bash\n  889 pts/0    00:00:00 ps\n 1204 ?        00:01:12 sshd";
  else if (c === "top") out = "top - 10:32:01 up  2:03,  1 user,  load average: 0,12, 0,08, 0,03\nTarefas: 128 total,  1 em execução, 127 dormindo\n%Cpu(s):  2,3 us,  0,7 sy,  0,0 ni, 96,8 id\n  PID USER      PR  NI  %CPU %MEM    TEMPO+ COMANDO\n 1204 root      20   0  0,7  1,2   1:12.44 sshd\n  412 aluno     20   0  0,1  0,4   0:00.21 bash";
  else if (c === "pgrep") out = args[0] === "sshd" ? "1204" : "(nenhum processo encontrado)";
  else if (c === "kill") out = args[0] === "-9" ? "Sinal SIGKILL enviado (simulação)." : "Sinal SIGTERM enviado (simulação).";
  else if (c === "systemctl") {
    if (args[0] === "status") out = `● ${args[1] || "ssh"}.service - Serviço simulado\n   Carregado: loaded (/etc/systemd/system/${args[1] || "ssh"}.service)\n   Ativo: active (running) desde Seg 2026-11-24 08:00:00 UTC\n   PID: 1204`;
    else if (args[0] === "list-units") out = "ssh.service       active running\ncron.service      active running\nnginx.service     inactive dead";
    else out = `systemctl: operação '${args[0] || ""}' simulada para ${args[1] || "serviço"}.`;
  }
  else if (c === "journalctl") out = "nov 24 08:00:01 forge-lab systemd[1]: Iniciando ssh.service.\nnov 24 08:00:02 forge-lab sshd[1204]: Server listening on 0.0.0.0 port 22.\nnov 24 09:14:33 forge-lab cron[330]: (aluno) CMD (/usr/bin/backup.sh)";
  else if (c === "ip") out = args[0] === "addr" ? "2: enp0s3: <BROADCAST,MULTICAST,UP> mtu 1500\n    inet 192.168.1.42/24 brd 192.168.1.255 scope global enp0s3\n    link/ether 08:00:27:aa:bb:cc" : "default via 192.168.1.1 dev enp0s3";
  else if (c === "ss") out = "State    Recv-Q Send-Q  Local Address:Port   Peer Address:Port\nLISTEN   0      128     0.0.0.0:22            0.0.0.0:*\nLISTEN   0      128     127.0.0.1:5432        0.0.0.0:*";
  else if (c === "ping") out = `PING ${args[0] || "8.8.8.8"} (${args[0] || "8.8.8.8"}) 56(84) bytes of data.\n64 bytes from ${args[0] || "8.8.8.8"}: icmp_seq=1 ttl=117 time=18.4 ms\n64 bytes from ${args[0] || "8.8.8.8"}: icmp_seq=2 ttl=117 time=17.9 ms\n--- ${args[0] || "8.8.8.8"} ping statistics ---\n2 packets transmitted, 2 received, 0% packet loss`;
  else if (c === "getent") out = args[0] === "passwd" ? "root:x:0:0:root:/root:/bin/bash\naluno:x:1000:1000:Aluno:/home/aluno:/bin/bash" : "forge-lab";
  else if (c === "ssh") out = `Conectando a ${args[0] || "servidor"}... (simulação)\nAutenticação concluída. Sessão remota simulada.`;
  else if (c === "sudo") out = args.length ? term(args.join(" ")) : "uso: sudo COMANDO";
  else if (c === "tar") out = "Arquivo tar simulado criado/extraído: " + (args[args.length - 1] || "arquivo.tar");
  else if (c === "gzip" || c === "gunzip") out = "Compactação simulada concluída: " + (args[0] || "arquivo");
  else if (c === "env" || c === "printenv") out = "HOME=/home/aluno\nUSER=aluno\nSHELL=/bin/bash\nPATH=/usr/local/bin:/usr/bin:/bin\nPWD=" + terminalCwd;
  else if (c === "which") out = ["pwd","ls","cd","cat","grep","wc","mkdir","touch","chmod","ps","ssh","sudo","tar"].includes(args[0]) ? "/usr/bin/" + args[0] : args[0] + " não encontrado";
  else if (c === "man") out = `Manual simulado: ${args[0] || "comando"}\nNOME\n    ${args[0] || "comando"} - use "help" para a lista de comandos do simulador.`;
  else if (c === "history") out = terminalOutput.filter(x => x.includes("$ ")).map((x, i) => `${i + 1}  ${x.split("$ ")[1]}`).join("\n") || "(histórico vazio)";
  else if (c === "rm" || c === "rmdir") {
    let n = path(args.find(x => !x.startsWith("-")));
    if (!fs[n]) out = `${c}: arquivo não encontrado`;
    else {
      delete fs[n];
      let par = fs[n.slice(0, n.lastIndexOf("/")) || "/"];
      if (par?.items) par.items = par.items.filter(x => x !== n.split("/").pop());
      out = `${c}: removido ${n}`;
    }
  }
  else if (c === "cp" || c === "mv") {
    let src = path(args[0]), dst = path(args[1]);
    if (!fs[src]) out = `${c}: origem não encontrada`;
    else {
      fs[dst] = JSON.parse(JSON.stringify(fs[src]));
      if (c === "mv") { delete fs[src]; let par = fs[src.slice(0, src.lastIndexOf("/")) || "/"]; if (par?.items) par.items = par.items.filter(x => x !== src.split("/").pop()); }
      let dp = fs[dst.slice(0, dst.lastIndexOf("/")) || "/"];
      if (dp?.items && !dp.items.includes(dst.split("/").pop())) dp.items.push(dst.split("/").pop());
      out = `${c}: ${src} -> ${dst}`;
    }
  }
  else if (c === "sort") {
    let f = fs[path(args[args.length - 1])];
    out = f?.type === "file" ? f.content.split("\n").sort().join("\n") : "sort: arquivo não encontrado";
  }
  else if (c === "seq") {
    let a, b = 1, z;
    if (args.length === 1) { a = 1; z = Number(args[0]); }
    else if (args.length === 2) { a = Number(args[0]); z = Number(args[1]); }
    else { a = Number(args[0]); b = Number(args[1]); z = Number(args[2]); }
    if (args.length < 3 && z < a) b = -1;
    let arr = [];
    if (b > 0) for (let i = a; i <= z; i += b) arr.push(i);
    else if (b < 0) for (let i = a; i >= z; i += b) arr.push(i);
    out = arr.join("\n");
  }
  else if (c === "expr" || c === "bc") {
    try { out = String(calcEvaluate(args.join(" "))); } catch (e) { out = "expressão inválida"; }
  }
  else if (c === "basename") out = (args[0] || "").split("/").pop();
  else if (c === "dirname") out = (args[0] || "").slice(0, (args[0] || "").lastIndexOf("/")) || ".";
  else if (c === "stat") { let f = fs[path(args[0])]; out = f ? `  Arquivo: ${args[0]}\n  Tamanho: ${f.content?.length || 0}\n  Tipo: ${f.type}\n  Modo: ${f.mode || "0644"}` : "stat: não encontrado"; }
  else if (c === "file") { let f = fs[path(args[0])]; out = f?.type === "file" ? `${args[0]}: texto ASCII` : `${args[0]}: diretório`; }
  else if (c === "ln") out = "Link simbólico simulado criado: " + args.join(" -> ");
  else if (c === "tee") { let f = fs[path(args[0])]; if (f?.type === "file") f.content = args.slice(1).join(" "); out = args.slice(1).join(" "); }
  else if (c === "uniq") { let f = fs[path(args[0])]; out = f?.type === "file" ? [...new Set(f.content.split("\n"))].join("\n") : "uniq: arquivo não encontrado"; }
  else if (c === "rev") { let f = fs[path(args[0])]; out = f?.type === "file" ? f.content.split("\n").map(l => l.split("").reverse().join("")).join("\n") : "rev: arquivo não encontrado"; }
  else out = "Comando não implementado no simulador: " + c + ". Digite help.";
  return out;
}

function runTerm() {
  let inp = document.getElementById("termInput");
  let cmd = inp.value;
  let out = term(cmd);
  terminalOutput.push("aluno@forge:" + terminalCwd + "$ " + cmd);
  if (out) terminalOutput.push(out);
  if (terminalOutput.length > 80) terminalOutput = terminalOutput.slice(-80);
  document.getElementById("termOut").textContent = terminalOutput.join("\n");
  inp.value = "";
  document.querySelector(".termline span").textContent = "aluno@forge:" + terminalCwd + "$";
}

function checkLinuxChallenge() {
  let ok = terminalOutput.some(x => x.includes("Bem-vindo ao laboratório Linux!"));
  if (ok) {
    Storage.toggleLab("linux-bandit-0", true);
    document.getElementById("linuxFeedback").innerHTML = '<span class="good">Desafio validado!</span>';
  } else {
    document.getElementById("linuxFeedback").innerHTML = '<span class="bad">Ainda não. Leia boas-vindas.txt usando cat.</span>';
  }
}

function cLab() {
  return `
<div class="grid2">
  <div class="card">
    <h2>Editor C — rascunho local</h2>
    <textarea class="field" id="cCode" aria-label="Editor de código C" style="min-height:300px;font-family:monospace">#include <stdio.h>

int main(void) {
    int a = 7;
    int b = 5;
    printf("Soma: %d\\n", a + b);
    return 0;
}</textarea>
    <div class="actions"><button onclick="openGodbolt()">Abrir no Compiler Explorer ↗</button><button class="secondary" onclick="copyCode()">Copiar código</button></div>
    <p class="small muted">Este editor não compila C dentro do HTML. Godbolt executa compiladores no serviço externo; não envie dados secretos.</p>
  </div>
  <div class="card">
    <h2>Compile no Linux</h2>
    <div class="code" tabindex="0" role="region" aria-label="Bloco de código">gcc -std=c17 -Wall -Wextra -Wpedantic -g main.c -o app\n./app\n\n# Depuração\ngdb ./app\n\n# Verificação de memória\nvalgrind --leak-check=full ./app</div>
    <h3>Guias rápidos</h3>
    <ul>
      <li><b>GCC:</b> compilador; warnings ajudam a encontrar problemas.</li>
      <li><b>GDB:</b> depurador; use break, run, next, step, print e backtrace.</li>
      <li><b>Valgrind:</b> detecta acessos inválidos e vazamentos em programas compatíveis.</li>
    </ul>
    <button class="secondary" onclick="window.open('https://gcc.gnu.org/onlinedocs/','_blank')">Manual GCC ↗</button>
    <button class="secondary" onclick="window.open('https://sourceware.org/gdb/documentation/','_blank')">Manual GDB ↗</button>
  </div>
</div>
<div class="card section">
  <h2>Desafio: soma segura</h2>
  <p>Modifique o código para ler dois inteiros, verificar se scanf conseguiu ler ambos e imprimir a soma. Teste entradas válidas e inválidas no seu compilador local.</p>
  <label class="check"><input type="checkbox" onchange="Storage.toggleLab('c-soma',this.checked)" ${Storage.isLabDone("c-soma") ? "checked" : ""}> Concluí o desafio e testei entradas válidas/inválidas.</label>
</div>`;
}

function openGodbolt() {
  let code = document.getElementById("cCode").value;
  let url = "https://godbolt.org/";
  window.open(url, "_blank");
  try {
    navigator.clipboard.writeText(code);
    toast("Código copiado. Cole no editor do Compiler Explorer.");
  } catch (e) {
    toast("Cole seu código no Compiler Explorer.");
  }
}

function copyCode() {
  navigator.clipboard?.writeText(document.getElementById("cCode").value).then(() => toast("Código copiado."), () => toast("Selecione e copie manualmente."));
}

function mathLab() {
  return `
<div class="grid2">
  <div class="card">
    <h2>Fórmula e conceito</h2>
    <p>Regra da potência:</p>
    <div id="formula" style="font-size:22px;margin:20px 0">$\\frac{d}{dx}x^n = n x^{n-1}$</div>
    <p class="muted small">As expressões são renderizadas com KaTeX quando disponível.</p>
    <p><b>Exemplo:</b> se $f(x)=x^3$, então $f'(x)=3x^2$. Em $x=2$, a derivada vale 12.</p>
  </div>
  <div class="card">
    <h2>Desafio de frações</h2>
    <p>Resolva $\\frac{1}{2} + \\frac{1}{3}$. Encontre um denominador comum e explique o procedimento.</p>
    <input class="field" id="fractionAnswer" placeholder="Ex.: 5/6">
    <button style="margin-top:9px" onclick="checkFraction()">Verificar</button>
    <div id="fractionFeedback"></div>
  </div>
</div>
${Features.mentalWidget()}
${Features.calculatorWidget()}`;
}

let mental = { a: 48, b: 25, op: "×", answer: 1200 };

function newMental() {
  let pairs = [[48, 25, "×", 1200], [99, 48, "+", 147], [125, 8, "×", 1000], [360, 9, "÷", 40], [97, 48, "−", 49], [19, 7, "×", 133], [15, 200, "% de", 30], [250, 4, "÷", 62.5]];
  mental = pairs[Math.floor(Math.random() * pairs.length)];
  document.getElementById("mentalQuestion").textContent = mental.a + " " + mental.op + " " + mental.b + " = ?";
  document.getElementById("mentalAnswer").value = "";
  document.getElementById("mentalFeedback").textContent = "";
}

function checkMental() {
  let x = Number(document.getElementById("mentalAnswer").value);
  let el = document.getElementById("mentalFeedback");
  if (x === mental.answer) {
    el.innerHTML = '<p class="good">Correto! Agora explique qual estratégia mental usou.</p>';
  } else {
    el.innerHTML = '<p class="bad">Tente novamente. Uma estimativa ou decomposição pode ajudar.</p>';
  }
}

function checkFraction() {
  let s = document.getElementById("fractionAnswer").value.replace(/\s/g, "");
  document.getElementById("fractionFeedback").innerHTML = ["5/6", "10/12"].includes(s) ? '<p class="good">Correto: 1/2=3/6 e 1/3=2/6; total 5/6.</p>' : '<p class="bad">Dica: MMC de 2 e 3 é 6. Reescreva as duas frações com denominador 6.</p>';
}

function engLab() {
  return `
<div class="grid2">
  <div class="card">
    <h2>Desafio Git</h2>
    <p>Ordene mentalmente o fluxo: iniciar repositório, criar arquivo, verificar estado, preparar, registrar commit.</p>
    <div class="code" tabindex="0" role="region" aria-label="Bloco de código">git init\ngit status\ngit add README.md\ngit commit -m "Adiciona README"\ngit log --oneline</div>
    <label class="check"><input type="checkbox" onchange="Storage.toggleLab('git-flow',this.checked)" ${Storage.isLabDone("git-flow") ? "checked" : ""}> Entendi e executei o fluxo em um repositório de treino.</label>
  </div>
  <div class="card">
    <h2>Quiz de padrões e qualidade</h2>
    <p>Qual princípio recomenda que um módulo tenha uma razão principal para mudar?</p>
    <label class="check"><input type="radio" name="solid" value="a"> Responsabilidade única (SRP)</label>
    <label class="check"><input type="radio" name="solid" value="b"> Substituição de Liskov</label>
    <button onclick="checkSolid()">Responder</button>
    <div id="solidFeedback"></div>
  </div>
</div>
<div class="card section">
  <h2>Checklist de projeto</h2>
  ${["Problema e escopo definidos", "Requisitos funcionais e não funcionais", "Arquitetura e decisões documentadas", "Código versionado com commits coerentes", "Testes automatizados relevantes", "CI executa build e testes", "README explica instalação e uso", "Riscos e limitações registrados"].map((x, i) => `
    <label class="check"><input type="checkbox" onchange="Storage.toggleLab('project-${i}',this.checked)" ${Storage.isLabDone("project-" + i) ? "checked" : ""}> ${x}</label>
  `).join("")}
</div>`;
}

function checkSolid() {
  let val = document.querySelector('input[name="solid"]:checked')?.value;
  document.getElementById("solidFeedback").innerHTML = val === "a" ? '<p class="good">Correto. SRP é o princípio da responsabilidade única.</p>' : '<p class="bad">Revise SRP: responsabilidade única.</p>';
  if (val === "a") Storage.toggleLab("solid-quiz", true);
}

function reviewPage(v) {
  const queue = (typeof Storage !== 'undefined' && Storage.getReviewQueue) ? Storage.getReviewQueue() : { today: (Storage && Storage.isoDay ? Storage.isoDay() : ''), total: 0, cardsDue: 0, mistakesDue: 0, lessonsDue: 0, items: [], nextDue: null };
  const items = Array.isArray(queue.items) ? queue.items : [];
  const total = items.length;
  const safe = (total > 0) ? ((Number(reviewIndex) || 0) % total) : 0;
  reviewIndex = safe;
  const item = items[safe] || null;

  const kindLabel = (k) => k === 'mistake' ? 'Erro para refazer' : (k === 'lesson' ? 'Revisão de aula' : 'Cartão');
  const dueLabel = (due) => {
    if (!due) return '';
    if (due < queue.today) return `vencido (${due})`;
    if (due === queue.today) return 'vence hoje';
    return `vence em ${due}`;
  };

  function renderItem(it) {
    if (!it) return `
      <div class="card section review-empty" id="reviewEmpty">
        <h2>Nada para revisar agora.</h2>
        <p class="muted">Você está em dia. ${queue.nextDue ? `A próxima revisão está agendada para <strong>${escHtml(String(queue.nextDue))}</strong>.` : 'Quando houver cartões, erros ou aulas para rever, eles aparecem aqui.'}</p>
        <div class="actions">
          <button type="button" onclick="goToPage('dashboard')">Voltar ao início</button>
          <button type="button" class="secondary" onclick="goToPage('choose')">Escolher uma aula</button>
        </div>
      </div>`;

    const meta = `${kindLabel(it.kind)} · ${dueLabel(it.due)}`;
    let body = '';
    let actions = '';
    if (it.kind === 'card') {
      body = `
        <div class="flash" id="flashCard" role="button" tabindex="0" aria-expanded="false" aria-label="Cartão: ${escHtml(it.title)}. Ative para revelar a resposta." onclick="toggleFlashCard()" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleFlashCard()}"><strong>${escHtml(it.title)}</strong><span class="muted small">Clique ou pressione Enter para revelar a resposta</span></div>
        <div id="flashAnswer" class="callout hidden">${escHtml((it.payload && it.payload.a) || '')}</div>`;
      actions = `
        <button class="secondary" data-review-action="again" onclick="rateReviewItem('again')">Errei</button>
        <button class="secondary" data-review-action="hard" onclick="rateReviewItem('hard')">Difícil</button>
        <button class="secondary" data-review-action="good" onclick="rateReviewItem('good')">Bom</button>
        <button data-review-action="easy" onclick="rateReviewItem('easy')">Fácil</button>`;
    } else if (it.kind === 'mistake') {
      body = `
        <p class="muted" style="margin-top:8px"><strong>Pergunta:</strong> ${escHtml(it.title)}</p>
        <div class="callout"><strong>Resposta de referência:</strong> ${escHtml(it.answer || '(sem resposta registrada)')}</div>
        <p class="small muted">Dica: tente lembrar/explicar antes de marcar. Honestidade melhora a próxima revisão.</p>`;
      actions = `
        <button class="secondary" data-review-action="again" onclick="rateReviewItem('again')">Errei</button>
        <button class="secondary" data-review-action="hard" onclick="rateReviewItem('hard')">Difícil</button>
        <button class="secondary" data-review-action="good" onclick="rateReviewItem('good')">Bom</button>
        <button data-review-action="easy" onclick="rateReviewItem('easy')">Fácil</button>`;
    } else { // lesson
      body = `
        <p class="muted" style="margin-top:8px">Revisão agendada da aula concluída. Tente lembrar o ponto principal antes de marcar.</p>
        <div class="callout"><strong>Aula:</strong> ${escHtml(it.title)}${it.subtitle ? `<div class="small muted" style="margin-top:4px">${escHtml(it.subtitle)}</div>` : ''}</div>`;
      actions = `
        <button class="secondary" data-review-action="again" onclick="rateReviewItem('again')">Errei</button>
        <button class="secondary" data-review-action="hard" onclick="rateReviewItem('hard')">Difícil</button>
        <button class="secondary" data-review-action="good" onclick="rateReviewItem('good')">Bom</button>
        <button data-review-action="easy" onclick="rateReviewItem('easy')">Fácil</button>
        <button class="ghost" onclick="openLesson('${escHtml(it.lessonId || '')}')">Abrir aula</button>`;
    }

    return `
      <div class="card section" id="reviewCard" data-review-kind="${escHtml(it.kind)}" data-review-key="${escHtml(it.key || '')}">
        <div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap">
          <span class="pill">${escHtml(it.subtitle || kindLabel(it.kind))}</span>
          <span class="muted small">${escHtml(meta)}</span>
        </div>
        <h2 style="margin:10px 0 6px">${escHtml(it.title)}</h2>
        ${body}
        <div class="actions" style="margin-top:12px;flex-wrap:wrap">
          ${actions}
          <button class="ghost" onclick="skipReviewItem()">Pular</button>
        </div>
        <p class="small muted" id="reviewFeedback" aria-live="polite" style="margin-top:10px"></p>
      </div>`;
  }

  v.innerHTML = `
<div class="ux-page review-page">
  <header class="ux-page-head">
    <p class="eyebrow">Revisão</p>
    <h1 class="h1">Revisão espaçada</h1>
    <p class="sub">O que pede revisão hoje, em um lugar só. Marque com honestidade: isso define a próxima data.</p>
  </header>
  <dl class="review-stats" aria-label="Resumo da fila de revisão">
    <div><dt>Para revisar agora</dt><dd id="reviewDueCount">${queue.total}</dd></div>
    <div><dt>Cartões</dt><dd>${queue.cardsDue}</dd></div>
    <div><dt>Erros</dt><dd>${queue.mistakesDue}</dd></div>
    <div><dt>Aulas para rever</dt><dd>${queue.lessonsDue || 0}</dd></div>
  </dl>
  ${renderItem(item)}
</div>`;
}

function toggleFlashCard() {
  const card = document.getElementById("flashCard");
  const answer = document.getElementById("flashAnswer");
  if (!card || !answer) return;
  const open = card.getAttribute("aria-expanded") === "true";
  card.setAttribute("aria-expanded", String(!open));
  answer.classList.toggle("hidden", open);
}

function _currentReviewQueue() {
  return (typeof Storage !== 'undefined' && Storage.getReviewQueue) ? Storage.getReviewQueue() : { total: 0, items: [], nextDue: null, today: '' };
}

function rateReviewItem(rating) {
  const q = _currentReviewQueue();
  const items = Array.isArray(q.items) ? q.items : [];
  const it = items[(Number(reviewIndex) || 0) % Math.max(1, items.length)];
  if (!it) return;
  let result = null;
  try {
    if (it.kind === 'card' && typeof Exercises !== 'undefined' && Exercises.rateCard) {
      const map = { again: 0, hard: 0, good: 1, easy: 2 };
      result = Exercises.rateCard(it.key, map[rating] ?? 1);
    } else if (it.kind === 'mistake' && typeof Storage !== 'undefined' && Storage.rateMistakeReview) {
      result = Storage.rateMistakeReview(it.index, rating);
    } else if (it.kind === 'lesson' && typeof Storage !== 'undefined' && Storage.rateLessonReview) {
      result = Storage.rateLessonReview(it.lessonId, rating);
    }
  } catch (e) {
    console.error('rateReviewItem error', e);
    try { toast('Não foi possível salvar esta revisão.'); } catch (_) {}
    return;
  }

  // Feedback honesto + próxima data.
  const fb = document.getElementById('reviewFeedback');
  let next = '';
  if (it.kind === 'card' && result && result.due) {
    next = Storage && Storage.isoDay ? Storage.isoDay(new Date(result.due)) : '';
  } else if (it.kind === 'lesson' && result && result.nextReview) {
    next = String(result.nextReview).slice(0,10);
  } else if (it.kind === 'mistake' && result && result.result && result.result.nextReview) {
    next = String(result.result.nextReview).slice(0,10);
  } else {
    const q2 = _currentReviewQueue();
    next = q2.nextDue || '';
  }
  if (fb) fb.innerHTML = `<span class="good">Revisão salva.</span> ${next ? `Próxima revisão: <strong>${escHtml(next)}</strong>.` : ''}`;

  // Avança para o próximo item da fila (recalcula fila real).
  const q2 = _currentReviewQueue();
  const total = (q2.items || []).length;
  if (total <= 0) {
    reviewIndex = 0;
  } else {
    // mantém índice estável; se o item saiu da fila (foi para o futuro), o mesmo índice aponta para o próximo.
    reviewIndex = ((Number(reviewIndex) || 0) % total);
  }
  // Re-renderiza a própria tela (fica no Adaptativo/Revisão).
  render();
}

function skipReviewItem() {
  const q = _currentReviewQueue();
  const total = (q.items || []).length;
  if (total > 0) reviewIndex = ((Number(reviewIndex) || 0) + 1) % total;
  render();
}

const ERROR_TAXONOMY = {
  E1: "E1 — Lacuna de base: voltar um nível e cobrir o pré-requisito.",
  E2: "E2 — Erro conceitual: explicar na Técnica Feynman e criar 2 flashcards.",
  E3: "E3 — Execução: incluir o ponto no checklist de revisão rápida.",
  E4: "E4 — Atenção/TDAH: marcar dados-chave e reduzir o bloco para 15/3."
};

function mistakesPage(v) {
  const s = Storage.get();
  const today = Storage.isoDay();
  const counts = { E1: 0, E2: 0, E3: 0, E4: 0, "": 0 };
  let due = 0;
  s.mistakes.forEach(m => {
    counts[m.category || ""] = (counts[m.category || ""] || 0) + 1;
    if (!m.corrected && m.nextReview && m.nextReview <= today) due++;
  });
  const labels = { "": "Sem classificar", E1: "E1 Base", E2: "E2 Conceito", E3: "E3 Execução", E4: "E4 Atenção/TDAH" };

  v.innerHTML = `
<div class="eyebrow">Aprender com o erro</div>
<h1 class="h1">Caderno de erros</h1>
<p class="sub">Todo erro recebe uma categoria (E1–E4) e uma data de refazer: +7 dias, ou +30 dias após dois acertos sem consulta. Classificar é obrigatório antes de marcar como dominado.</p>

<div class="grid section">
  <div class="card"><div class="muted small">Erros abertos</div><div class="stat">${s.mistakes.filter(m => !m.corrected).length}</div></div>
  <div class="card"><div class="muted small">Revisões vencidas</div><div class="stat">${due}</div><div class="small muted">Data de hoje: ${today}</div></div>
  <div class="card"><div class="muted small">Dominados (2 acertos)</div><div class="stat">${s.mistakes.filter(m => m.corrected).length}</div></div>
  <div class="card"><div class="muted small">Distribuição E1–E4</div><div class="small">${["E1","E2","E3","E4"].map(k => `${k}: ${counts[k] || 0}`).join(" · ")}</div></div>
</div>

<div class="card section">
  <h2>Taxonomia obrigatória</h2>
  <div class="grid2">
    ${Object.entries(ERROR_TAXONOMY).map(([k, text]) => `<p class="small"><span class="pill ${k ? "info" : "warn"}">${k || "—"}</span> ${escHtml(text)}</p>`).join("")}
  </div>
  <p class="small muted">Se mais de 40% dos erros forem E1, recue para os fundamentos. Se mais de 40% forem E4, encurte o Pomodoro e reforce o bloqueio de distrações.</p>
</div>

<div class="actions section" style="flex-wrap:wrap" role="group" aria-label="Filtrar erros por categoria">
  ${Object.keys(labels).map(k => `<button class="secondary" onclick="filterMistakes('${k}',this)" data-mcat="${k}" aria-pressed="${k === "" ? "true" : "false"}">${labels[k]} (${counts[k] || 0})</button>`).join("")}
</div>

<div id="mistakeList">
${s.mistakes.length ? s.mistakes.map((m, i) => {
  const overdue = !m.corrected && m.nextReview && m.nextReview <= today;
  return `
<div class="card section mistake-item" data-mcat="${m.category || ""}">
  <div class="row">
    <b>${escHtml(m.question)}</b>
    <span class="pill ${overdue ? "warn" : ""}">${escHtml(CURRICULUM[m.track]?.name || m.track)}</span>
  </div>
  <p class="muted small">Resposta de referência: ${escHtml(m.answer)}</p>
  <p class="small muted">Registrado em ${escHtml(m.date)} · Refazer em <b>${escHtml(m.nextReview)}</b> · ${m.redoCount || 0} refeito(s) · ${m.corrected ? "Dominado" : "Em revisão"}</p>
  <label class="small" for="mcat-${i}">Categoria do erro</label>
  <select class="field" id="mcat-${i}" onchange="Gamification.setMistakeCategory(${i},this.value)">
    ${Object.keys(labels).map(k => `<option value="${k}" ${m.category === k ? "selected" : ""}>${labels[k]}</option>`).join("")}
  </select>
  ${m.category ? `<p class="small muted">Ação: ${escHtml(ERROR_TAXONOMY[m.category])}</p>` : ""}
  <div class="actions">
    ${m.lesson === "estudo-guiado" ? "" : `<button class="secondary" onclick="openLesson('${m.lesson}')">Revisar aula</button>`}
    <button class="secondary" onclick="Gamification.redoMistake(${i},true)">Refazer e acertei</button>
    <button class="ghost" onclick="Gamification.redoMistake(${i},false)">Errei de novo</button>
    <button class="ghost" onclick="removeMistake(${i})">Remover</button>
  </div>
</div>`;
}).join("") : "<div class='card'>Ainda não há erros registrados. Faça exercícios nas aulas; errar é parte do processo.</div>"}
</div>`;
}

function filterMistakes(cat, btn) {
  document.querySelectorAll("#mistakeList .mistake-item").forEach(el => {
    el.classList.toggle("hidden", cat !== "" && el.dataset.mcat !== cat);
  });
  if (btn) {
    document.querySelectorAll("[data-mcat]").forEach(b => {
      if (b !== btn && b.closest("#mistakeList")) return;
      if (b.dataset.mcat !== undefined && b.tagName === "BUTTON") {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      }
    });
  }
}

function removeMistake(i) {
  const s = Storage.get();
  s.mistakes.splice(i, 1);
  Storage.save();
  render();
}

function feynmanPage(v) {
  const s = Storage.get();
  v.innerHTML = `
<div class="eyebrow">Aprendizagem profunda</div>
<h1 class="h1">Técnica Feynman</h1>
<p class="sub">Escolha um conceito e explique como se ensinasse a alguém sem conhecimento prévio.</p>
<div class="card">
  <label for="fTopic">Conceito</label>
  <input class="field" id="fTopic" placeholder="Ex.: ponteiros em C, derivada, pipe Linux">
  <label for="fText" style="display:block;margin-top:12px">Sua explicação</label>
  <textarea class="field" id="fText" placeholder="Explique com suas palavras, use uma analogia e um exemplo."></textarea>
  <h3>Checklist de autoavaliação</h3>
  ${["Expliquei sem copiar a definição do livro.", "Usei uma analogia correta e indiquei seus limites.", "Dei um exemplo concreto resolvido.", "Expliquei por que o conceito funciona.", "Identifiquei uma dúvida que ainda tenho.", "Consegui explicar sem jargão desnecessário."].map((x, i) => `<label class="check"><input type="checkbox" id="fc${i}"> ${x}</label>`).join("")}
  <button onclick="saveGeneralFeynman()">Salvar no caderno</button>
  <div id="fSaved"></div>
</div>
<div class="card section">
  <h2>Explicações salvas</h2>
  ${Object.entries(s.notes || {}).map(([k, x]) => `<div class="q"><b>${k}</b><p>${x}</p></div>`).join("") || '<p class="muted">Nenhuma ainda.</p>'}
</div>`;
}

function saveGeneralFeynman() {
  let t = document.getElementById("fTopic").value.trim();
  let x = document.getElementById("fText").value.trim();
  if (!t || !x) return toast("Preencha conceito e explicação.");
  Storage.saveGeneralNote(t, x);
  document.getElementById("fSaved").innerHTML = '<p class="good">Explicação salva.</p>';
}

function libraryPage(v) {
  const cats = Array.from(new Set(LIBRARY.map(x => x[0])));
  const levels = Array.from(new Set(LIBRARY.map(x => x[4] || "Todos")));
  v.innerHTML = `
<div class="eyebrow">Fontes confiáveis</div>
<h1 class="h1">Biblioteca universitária</h1>
<p class="sub">Livros, artigos científicos, cursos abertos e documentação oficial com filtro por área e nível. Regra anti-paralisia: no máximo 1 livro principal e 1 fonte prática por trilha de cada vez.</p>
<input class="field" id="libSearch" placeholder="Buscar por título, autor ou assunto..." oninput="filterLibrary()" aria-label="Buscar na biblioteca">
<div class="tabs" id="libCats" role="group" aria-label="Filtrar por área">
  <button class="active" data-cat="all" onclick="filterLibrary(undefined,this)" aria-pressed="true">Todas</button>
  ${cats.map(c => `<button data-cat="${escHtml(c)}" onclick="filterLibrary(undefined,this)" aria-pressed="false">${escHtml(c)}</button>`).join("")}
</div>
<div class="tabs" id="libLevels" role="group" aria-label="Filtrar por nível">
  <button class="active" data-level="all" onclick="filterLibrary(undefined,this)" aria-pressed="true">Todos os níveis</button>
  ${levels.map(l => `<button data-level="${escHtml(l)}" onclick="filterLibrary(undefined,this)" aria-pressed="false">${escHtml(l)}</button>`).join("")}
</div>
<div class="grid2 section" id="libGrid">
  ${LIBRARY.map(x => `
    <div class="card" data-lib="${escHtml((x[0] + " " + x[1] + " " + x[2]).toLowerCase())}" data-cat="${escHtml(x[0])}" data-level="${escHtml(x[4] || "Todos")}">
      <div class="row"><span class="pill">${escHtml(x[0])}</span><span class="pill info">${escHtml(x[4] || "Todos")}</span></div>
      <h3>${escHtml(x[1])}</h3>
      <p class="muted">${escHtml(x[2])}</p>
      <a class="resource-link" href="${escHtml(x[3])}" target="_blank" rel="noopener">Abrir recurso →</a>
    </div>
  `).join("")}
</div>
<div class="card section">
  <div class="row"><h2>Rotas de leitura</h2><span class="pill">${READING_ROUTES.length} percursos</span></div>
  <p class="muted">Sequências curtas: comece pelo material introdutório, consulte a referência e só depois avance para a especificação técnica.</p>
  <div class="grid2">
    ${READING_ROUTES.map((r, i) => `
      <div class="card route-card">
        <h3>${r.name}</h3>
        <p class="muted">${r.desc}</p>
        <p class="small">${r.steps.length} etapas · <button class="linklike" onclick="openReadingRoute(${i})">Ver rota →</button></p>
      </div>`).join("")}
  </div>
</div>`;
}

function filterLibrary(cat, btn) {
  const q = (document.getElementById("libSearch")?.value || "").toLowerCase();
  if (btn) {
    const group = btn.closest(".tabs");
    group?.querySelectorAll("button").forEach(b => {
      b.classList.toggle("active", b === btn);
      b.setAttribute("aria-pressed", String(b === btn));
    });
  }
  const activeCat = cat || document.querySelector("#libCats button.active")?.dataset.cat || "all";
  const activeLevel = document.querySelector("#libLevels button.active")?.dataset.level || "all";
  document.querySelectorAll("#libGrid .card").forEach(el => {
    const okCat = activeCat === "all" || el.dataset.cat === activeCat;
    const okLevel = activeLevel === "all" || el.dataset.level === activeLevel;
    const okText = (el.dataset.lib || "").includes(q);
    el.classList.toggle("hidden", !(okCat && okLevel && okText));
  });
}

function openReadingRoute(i) {
  const r = READING_ROUTES[i];
  if (!r) return;
  const html = `<h2>${r.name}</h2><p class="muted">${r.desc}</p>
    <ol class="route-steps">${r.steps.map((s, j) => `<li>
      <span class="pill">${j + 1}. ${s[0]}</span>
      <h3>${s[1]}</h3>
      <p>${s[2]}</p>
    </li>`).join("")}</ol>
    <div class="callout">Leia com uma pergunta em mente. Ao terminar, explique a ideia central sem consultar o texto e registre no caderno Feynman.</div>`;
  openModal(html);
}

function projectsPage(v) {
  const s = Storage.get();
  const tiers = ["Integrador", "Fundamentos", "Intermediário", "Avançado"];
  const card = (p, i) => `
<div class="card section">
  <div class="row"><h2>${i + 1}. ${p[0]}</h2><span class="pill">${p[3] || "Projeto"} · ${p[2].filter((_, j) => s.labDone.includes("proj" + i + "-" + j)).length}/${p[2].length}</span></div>
  <p>${p[1]}</p>
  ${p[2].map((x, j) => `<label class="check"><input type="checkbox" onchange="Storage.toggleLab('proj${i}-${j}',this.checked)" ${s.labDone.includes("proj" + i + "-" + j) ? "checked" : ""}> ${x}</label>`).join("")}
</div>`;
  v.innerHTML = `
<div class="eyebrow">Construir para aprender</div>
<h1 class="h1">Projetos integradores</h1>
<p class="sub">Projetos conectam teoria e prática em três níveis. Comece pelos fundamentos, avance para integrações e termine com decisões de arquitetura. Marque os entregáveis à medida que forem concluídos.</p>
${tiers.map(tier => {
  const items = PROJECTS.map((p, i) => ({ p, i })).filter(x => (x.p[3] || "Intermediário") === tier);
  return items.length ? `<h2 class="section-title">${tier}</h2>${items.map(x => card(x.p, x.i)).join("")}` : "";
}).join("")}
${portfolioHTML()}`;
}

/* Portfólio P0–P10 (D6): preserva os índices dos 15 projetos acima e registra
   as evidências exigidas pela Enciclopédia sem apagar labDone existente. */
const PORTFOLIO = [
  { code: "P0", title: "Calculadora científica em C", index: 0, equivalent: "" },
  { code: "P1", title: "Monitor de processos Linux", index: 1, equivalent: "Integrador 2 (índice 11)" },
  { code: "P2", title: "Interpretador de expressões", index: 2, equivalent: "Integrador 1 (índice 10)" },
  { code: "P3", title: "Sistema de biblioteca", index: 3, equivalent: "" },
  { code: "P4", title: "Plano financeiro com frações", index: 4, equivalent: "" },
  { code: "P5", title: "Planejador de endereçamento IPv4", index: 5, equivalent: "" },
  { code: "P6", title: "Modelo relacional e consultas SQL", index: 6, equivalent: "" },
  { code: "P7", title: "Monitor de sistema com observabilidade", index: 7, equivalent: "" },
  { code: "P8", title: "Pipeline de qualidade e entrega", index: 8, equivalent: "" },
  { code: "P9", title: "Serviço HTTP didático em C", index: 9, equivalent: "Integrador 4 (índice 13)" },
  { code: "P10", title: "Sistema completo documentado no Git", index: 14, equivalent: "Integrador 5 (índice 14)" }
];

const PORTFOLIO_EVIDENCE = [
  "Repositório com histórico e commits coerentes",
  "README com instalação, execução e requisitos",
  "Testes automatizados relevantes e saída registrada",
  "Evidência de execução (saída, captura ou relatório)",
  "Limitações conhecidas documentadas",
  "Retrospectiva com decisões e próximos passos"
];

function portfolioKey(code, j) {
  return `portfolio-${code}-${j}`;
}

function portfolioHTML() {
  const s = Storage.get();
  const meta = s.mastery || {};
  return `
<section class="section" aria-labelledby="portfolioTitle">
  <h2 id="portfolioTitle">Portfólio canônico P0–P10</h2>
  <p class="muted">Cada projeto canônico reúne os 15 itens anteriores e os 5 integradores (D6), sem apagar o progresso já salvo. A conclusão aqui depende de evidência documentada, não apenas de checkboxes de entrega.</p>
  <div class="domain-grid">
    ${PORTFOLIO.map(p => {
      const done = PORTFOLIO_EVIDENCE.filter((_, j) => meta[portfolioKey(p.code, j)]).length;
      return `
      <div class="card">
        <div class="row"><strong>${p.code} · ${escHtml(p.title)}</strong><span class="pill ${done === PORTFOLIO_EVIDENCE.length ? "success" : "info"}">${done}/${PORTFOLIO_EVIDENCE.length}</span></div>
        ${p.equivalent ? `<p class="small muted">Equivalente: ${escHtml(p.equivalent)}</p>` : ""}
        <button class="linklike" onclick="openProject('${p.index}')">Ver entregáveis do projeto</button>
        ${PORTFOLIO_EVIDENCE.map((e, j) => `
          <label class="check"><input type="checkbox" ${meta[portfolioKey(p.code, j)] ? "checked" : ""} onchange="togglePortfolio('${p.code}',${j},this.checked)"> ${escHtml(e)}</label>
        `).join("")}
      </div>`;
    }).join("")}
  </div>
</section>`;
}

function togglePortfolio(code, j, on) {
  const s = Storage.get();
  if (!s.mastery || typeof s.mastery !== "object") s.mastery = {};
  const key = portfolioKey(code, j);
  if (on) s.mastery[key] = { at: new Date().toISOString(), evidence: true };
  else delete s.mastery[key];
  Storage.save();
  toast(on ? "Evidência de portfólio registrada." : "Evidência removida.");
}

function openProject(index) {
  page = "projects";
  render();
  setTimeout(() => {
    const cards = document.querySelectorAll(".card.section");
    cards[index]?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 50);
}

/* Ferramentas secundárias: tudo que não é destino principal vive aqui,
   recolhido em "Eu", além de aparecer dentro das abas de cada matéria. */
const MORE_TOOLS_GROUPS = [
  { label: "Estudo", pages: [["choose", "Escolher minha aula"], ["adaptive", "Aprendizado adaptativo"], ["tracks", "Trilhas e aulas"], ["plan", "Meu plano de formação"], ["study", "Aprenda a estudar"], ["focus", "Modo foco"]] },
  { label: "Trilhas e grafo", pages: [["graph", "Grafo de conhecimento"], ["domain", "Mapa de domínio"], ["trilha13", "Trilha 13 · Cálculo mental"], ["trilha14", "Trilha 14 · Literatura e fé"]] },
  { label: "Laboratórios", pages: [["lab", "Laboratórios"], ["labs10", "Laboratórios interativos 10.0"], ["crypto", "Laboratório crypto"], ["catalog", "Catálogo de labs"]] },
  { label: "Treino", pages: [["mental", "Academia mental"], ["whiteboard", "Quadro branco"], ["feynman", "Técnica Feynman"], ["mistakes", "Caderno de erros"]] },
  { label: "Projetos e avaliação", pages: [["projects", "Projetos integradores"], ["projects10", "Portfólio FORGE 10"], ["bugs", "Caça-bugs diário"], ["oral", "Prova oral"], ["mastery10", "Domínio N0–N8"], ["master-exam", "Simulado Master · 50 questões"]] },
  { label: "Método e referência", pages: [["spec", "Método FORGE N0–N8"], ["porque", "O Porquê de Tudo"], ["protocol", "Protocolo de estudo"], ["deep-lesson", "Aula do Universo Narrado"], ["stellar", "Mapa estelar"], ["tools", "Ferramentas"]] },
  { label: "Biblioteca", pages: [["library", "Biblioteca unificada"], ["richlib", "Biblioteca rica"], ["books", "Livros em PDF"], ["summaries", "Livros & Resumos"], ["flix", "Catálogo AssaadFlix"], ["glossary", "Glossário"]] }
];

function settingsPage(v) {
  const s = Storage.get();
  const fontSize = Number(Storage.getSetting("fontScale")) || 15;
  const moreToolsHTML = MORE_TOOLS_GROUPS.map(group => `
      <div class="me-tools-group">
        <h3>${escHtml(group.label)}</h3>
        <div class="me-tools-grid">
          ${group.pages.map(([key, label]) => `<button type="button" class="secondary" data-more-tool="${key}" onclick="ForgeNav.go('${key}')">${escHtml(label)}</button>`).join("")}
        </div>
      </div>`).join("");
  const moreToolsCount = MORE_TOOLS_GROUPS.reduce((n, g) => n + g.pages.length, 0);

  v.innerHTML = `
<div class="ux-page me-page">
  <header class="ux-page-head">
    <p class="eyebrow">Eu</p>
    <h1 class="h1">Progresso e backup</h1>
    <p class="sub">Os dados ficam no localStorage deste navegador e deste dispositivo. Exporte backups regularmente.</p>
  </header>

  <dl class="me-stats" aria-label="Resumo do seu progresso">
    <div><dt>Aulas concluídas</dt><dd>${totalDone()}/${lessons.length}</dd></div>
    <div><dt>Horas estudadas</dt><dd>${s.hours.toFixed(1)}</dd></div>
    <div><dt>Erros registrados</dt><dd>${s.mistakes.length}</dd></div>
    <div><dt>Desafios concluídos</dt><dd>${s.labDone.length}</dd></div>
  </dl>

  <section class="me-section" aria-labelledby="meGoalTitle">
    <h2 id="meGoalTitle">Meta semanal</h2>
    <p class="muted small">Quantas horas por semana você pretende estudar.</p>
    <div class="me-inline">
      <label class="sr-only" for="goal">Horas por semana</label>
      <input class="field" id="goal" type="number" min="1" max="80" value="${s.weeklyGoal}" aria-label="Meta de horas de estudo por semana">
      <button type="button" class="secondary" onclick="Storage.get().weeklyGoal=Number(document.getElementById('goal').value)||7;Storage.save();toast('Meta atualizada.');render()">Salvar meta</button>
    </div>
  </section>

  <section class="me-section" aria-labelledby="meComfortTitle">
    <h2 id="meComfortTitle">Conforto de leitura</h2>
    <p class="muted small">Texto em ${fontSize}px. Use A- / A+ para ajustar sem quebrar o layout.</p>
    <div class="me-inline me-comfort">
      <button type="button" class="secondary" onclick="ForgeComfort.setFont(${fontSize - 1})" aria-label="A- (diminuir tamanho do texto)">A-</button>
      <button type="button" class="secondary" onclick="ForgeComfort.setFont(15)" aria-label="A (restaurar tamanho do texto)">A</button>
      <button type="button" class="secondary" onclick="ForgeComfort.setFont(${fontSize + 1})" aria-label="A+ (aumentar tamanho do texto)">A+</button>
      <label class="check me-check"><input type="checkbox" ${Storage.getSetting("highContrast") ? "checked" : ""} onchange="ForgeComfort.setContrast(this.checked)"> Alto contraste</label>
    </div>
  </section>

  <section class="me-section" aria-labelledby="meBackupTitle">
    <h2 id="meBackupTitle">Backup dos seus dados</h2>
    <p class="muted small">Exporte um arquivo JSON para guardar ou levar o progresso a outro navegador.</p>
    <div class="actions">
      <button type="button" onclick="Storage.export()">Exportar progresso</button>
      <label class="secondary me-file-btn">Importar JSON<input type="file" accept="application/json,.json" hidden onchange="Storage.import(event.target.files[0]).then(()=>render())"></label>
    </div>
    <p class="muted small">Importar substitui o progresso atual. Faça uma exportação antes. Não compartilhe o backup se ele contiver anotações pessoais.</p>
  </section>

  <details class="me-section me-more" id="moreTools">
    <summary><span>Mais ferramentas</span><span class="me-more-count">${moreToolsCount}</span></summary>
    <p class="muted small">Recursos avançados por área. As matérias, aulas, labs, exercícios, resumos e projetos continuam no caminho principal.</p>
    ${moreToolsHTML}
    <p class="me-tools-external"><a class="secondary" href="./focus/index.html">Abrir app Foco adaptativo</a></p>
  </details>

  <section class="me-section me-danger" aria-labelledby="meResetTitle">
    <h2 id="meResetTitle">Limpar dados</h2>
    <p class="muted small">Esta ação apaga o progresso salvo neste navegador. Não há como desfazer.</p>
    <button type="button" class="danger" onclick="if(confirm('Tem certeza? Exporte um backup antes.')){Storage.reset();render();}">Apagar todo o progresso</button>
  </section>
</div>`;
}

/* Atalhos de teclado. Nunca intercepta teclas digitadas em campos. */
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    if (typeof page !== "undefined" && page === "focus" && typeof Focus !== "undefined") {
      Focus.exit();
      return;
    }
    return;
  }

  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
  if (typing) return;

  if (e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
    const seq = ["dashboard", "continue", "review", "settings"];
    const current = page === "lesson" || page === "deep-lesson" ? "continue" : page;
    const i = Math.max(0, seq.indexOf(current));
    const next = seq[(i + (e.key === "ArrowRight" ? 1 : -1) + seq.length) % seq.length];
    e.preventDefault();
    if (next === "continue") ForgeNav.go("continue");
    else ForgeNav.go(next);
    return;
  }

  if (e.ctrlKey || e.metaKey || document.querySelector(".modal-overlay")) return;

  if ((e.key === "f" || e.key === "F") && page !== "focus" && typeof Focus !== "undefined") {
    e.preventDefault();
    Focus.open(nextLessonId(), page);
    return;
  }

  if (e.key === "?") {
    e.preventDefault();
    openModal(`
      <h2>Atalhos de teclado</h2>
      <ul class="small">
        <li><b>Tab / Shift+Tab</b> — navegar entre controles</li>
        <li><b>Enter / Espaço</b> — ativar botões e cartões</li>
        <li><b>Alt + ← / →</b> — percorrer os quatro destinos</li>
        <li><b>Esc</b> — sair do modo foco ou fechar diálogo</li>
        <li><b>F</b> — entrar no modo foco na próxima aula</li>
        <li><b>Ctrl/⌘ + K</b> — busca global</li>
        <li><b>?</b> — abrir esta ajuda</li>
      </ul>`);
  }
});

/* Renderiza assim que o último script defer termina de executar. Esperar
   window.onload atrasava o LCP porque o navegador aguarda todas as fontes,
   imagens e o service worker antes de disparar esse evento. */
/* Storage.migrate() já rodou no topo do arquivo; repeti-lo aqui custava uma
   segunda validação de schema inteira dentro do mesmo long task do TTI. */
render();

/* FORGE 3.0 — carregamento diferido em tempo ocioso.
   Os módulos abaixo não participam do primeiro paint: arquivos de currículo
   avançado, simuladores, leitor de PDF e KaTeX. A ordem é preservada porque
   alguns arquivos estendem estruturas criadas pelos anteriores. */
/* Sinal determinístico de que todos os módulos diferidos terminaram de
   carregar. Ferramentas de teste e integrações podem aguardar forgeReady em
   vez de depender de um intervalo fixo. */
let resolveForgeReady;
window.forgeReady = new Promise(resolve => { resolveForgeReady = resolve; });

const DEFERRED_SCRIPTS = [
  "js/mastery.js",
  "js/focus.js",
  "js/plan.js",
  "js/labs-catalog.js",
  "js/library-rich.js",
  /* books.js captura BOOKS no carregamento, então os dados vêm antes. */
  "js/data-books.js",
  "js/data-books-meta.js",
  "js/books.js",
  "js/books-store.js",
  "js/book-questions.js",
  "js/book-reader.js",
  "js/labs-extra.js",
  "js/study.js",
  "js/data-math-a.js",
  "js/data-math-discrete.js",
  "js/data-software-extra.js",
  "js/data-algorithms.js",
  "js/data-systems.js",
  "js/data-networks.js",
  "js/data-db.js",
  "js/data-labs-a.js",
  "js/data-labs-b.js",
  "js/data-labs-cyber.js",
  "js/data-library-extra.js",
  "js/data-linux-advanced.js",
  "js/data-security-systems.js",
  "js/data-math-advanced.js",
  "js/data-networks-advanced.js",
  "js/data-c-advanced.js",
  "js/sim-logic.js",
  "js/sim-cpu.js",
  "js/sim-ai.js",
  "js/sim-cyber.js",
  /* FORGE 4.0 — widgets e novos simuladores (fora do caminho crítico). */
  "js/dashboard-widgets.js",
  "js/sim-oral.js",
  "js/sim-crypto.js",
  /* ETAPA 4 — acervo: dados gerados, índice de busca e leitor. */
  "js/data-summaries-index.js",
  "js/books-summaries-index.js",
  "js/summaries-page.js",
  /* FORGE 10.0 — Mastery Engine, DAG, tutor, quadro e controlador aditivo.
     Fora do caminho crítico: o paint inicial é o dashboard e nenhum destes
     módulos é referenciado antes de uma navegação para as 7 páginas novas.
     Cada um carrega em sua própria tarefa (yield abaixo), evitando um long
     task de parse/compile que derrubava o TBT de 90ms para 100ms. */
  "js/mastery-engine.js",
  "js/knowledge-graph.js",
  "js/adaptive-tutor.js",
  "js/adaptive-engine.js",
  "js/choose-lesson.js",
  "js/whiteboard.js",
  "js/forge10-ui.js",
  /* Treinamento Master (módulos A/B/C + 50 questões). */
  "js/data-master.js",
  /* FORGE 12.0 — especificação pedagógica: dados primeiro, interface depois.
     Nenhum dos dois participa do primeiro paint. */
  "js/data-pedagogical-spec.js",
  "js/spec-page.js"
];

function loadDeferredScripts(list, index = 0) {
  if (index >= list.length) {
    /* FORGE 7.0: o fechamento do carregamento é repartido em etapas curtas.
       Uma única tarefa de ~150ms (buildAllLessons + widgets + Math) derrubava
       o TBT do Lighthouse de 100 para 99 mesmo com FCP/LCP/CLS perfeitos. */
    const steps = [
      // Os módulos diferidos acrescentam trilhas e aulas a CURRICULUM; sem
      // reconstruir a lista aqui, a página de trilhas encontra IDs órfãos.
      () => { lessons = buildAllLessons(); },
      () => { refreshDashboardCounts(); },
      () => {
        // Sincroniza contadores respeitando regra anti-regressão (sem números parciais).
        refreshDashboardCounts();
      },
      () => {
        const view = document.getElementById("view");
        if (page === "dashboard" && typeof ForgeWidgets4 !== "undefined" && view && view.dataset.fcHome !== "1") {
          ForgeWidgets4.mount(view);
        }
      },
      () => {
        if (typeof Gamification !== "undefined") Gamification.afterRender();
        if (typeof Features !== "undefined") Features.updateTimerUI();
      },
      () => {
        const searchBtn = document.getElementById("searchBtn");
        if (searchBtn) {
          searchBtn.disabled = false;
          searchBtn.title = "Buscar (Ctrl+K)";
        }
      },
      () => {
        // Marca pronto SOMENTE quando tudo carregou e então atualiza a home uma vez (grade real 13/563).
        window.__forgeReady = true;
        refreshDashboardCounts();
        if (typeof CatalogHome !== "undefined" && typeof CatalogHome.refresh === "function") CatalogHome.refresh();
        resolveForgeReady();
      }
    ];
    return new Promise(resolve => {
      const next = i => {
        if (i >= steps.length) { resolve(); return; }
        try { steps[i](); } catch (err) { console.error("Etapa final de inicialização:", err); }
        setTimeout(() => next(i + 1), 0);
      };
      next(0);
    });
  }
  return new Promise(resolve => {
    const script = document.createElement("script");
    script.src = list[index];
    script.async = false;
    script.onload = script.onerror = () => {
      /* Cada módulo executa em uma tarefa separada. Sem esse intervalo, os
         scripts vindos do cache encadeiam todos em uma única tarefa longa de
         ~180ms, o que penaliza o Total Blocking Time. */
      setTimeout(() => loadDeferredScripts(list, index + 1).then(resolve), 0);
    };
    (document.head || document.body || document.documentElement).appendChild(script);
  });
}

if ("requestIdleCallback" in window) {
  requestIdleCallback(() => loadDeferredScripts(DEFERRED_SCRIPTS), { timeout: 2000 });
} else {
  setTimeout(() => loadDeferredScripts(DEFERRED_SCRIPTS), 300);
}

/* Habilita uso offline quando servido por HTTP(S). Em file:// o navegador
   bloqueia service workers, então a aplicação segue funcionando normalmente. */
/* Fundação de dados: indicador honesto de salvamento + flush multi-aba/saída */
const ForgeSaveIndicator = {
  _el: null,
  _timer: null,
  init() {
    this._el = document.getElementById("saveIndicator");
    if (window.Storage && typeof Storage.onSaveStatus === "function") {
      Storage.onSaveStatus((st) => this.render(st));
      if (typeof Storage.getSaveStatus === "function") this.render(Storage.getSaveStatus());
    } else {
      this.render({ state: "idle" });
    }
  },
  render(st) {
    const el = this._el || document.getElementById("saveIndicator");
    if (!el) return;
    this._el = el;
    const state = (st && st.state) || "idle";
    const labels = { idle: "Salvo", saving: "Salvando...", saved: "Salvo", error: "Não salvo" };
    const titles = { idle: "Progresso salvo neste navegador", saving: "Salvando progresso neste navegador?", saved: "Progresso salvo neste navegador", error: "Não foi possível confirmar o salvamento" };
    el.dataset.state = state;
    el.textContent = labels[state] || "Salvo";
    el.title = titles[state] || titles.idle;
    if (this._timer) { clearTimeout(this._timer); this._timer = null; }
    if (state === "saved") {
      this._timer = setTimeout(() => {
        if (el.dataset.state === "saved") { el.dataset.state = "idle"; el.textContent = "Salvo"; el.title = titles.idle; }
      }, 1800);
    }
  }
};

if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("storage", (e) => {
    try {
      if (!e || e.key !== "forge.study.v10") return;
      if (window.Storage && typeof Storage.handleExternalStorageUpdate === "function") {
        const changed = Storage.handleExternalStorageUpdate(e.newValue);
        if (changed && typeof render === "function") render();
      }
    } catch (err) { console.warn("Sync multi-aba falhou:", err); }
  });
}

function _forgeFlushOnExit(reason) {
  try { if (window.page === "lesson" && window.currentLesson) flushLessonSave(reason); } catch (e) {}
  try { if (window.Storage && typeof Storage.flushSave === "function") Storage.flushSave(reason); } catch (e) {}
}
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("pagehide", () => _forgeFlushOnExit("pagehide"));
  window.addEventListener("beforeunload", () => _forgeFlushOnExit("beforeunload"));
}
if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") _forgeFlushOnExit("hidden"); });
}

if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => ForgeSaveIndicator.init(), { once: true });
  } else {
    ForgeSaveIndicator.init();
  }
}

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(err => {
      console.info("Service worker indisponível:", err.message);
    });
  });
}