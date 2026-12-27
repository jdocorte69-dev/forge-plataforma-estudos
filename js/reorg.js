/* ============================================================
   FORGE — js/reorg.js
   Reorganização total: 4 destinos (Matérias, Continuar, Revisão, Eu),
   matéria isolada nas 13 áreas, aula e laboratório imersivos, URL real
   por tela, busca global única e ferramentas agrupadas em Eu.
   Não altera chaves nem formato de forge.study.* (usa apenas Storage).
   ============================================================ */
(function () {
  "use strict";

  var root = window;
  var doc = document;
  var ST = root.Storage;

  /* ---------- utilitários básicos ---------- */

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function norm(v) {
    return String(v == null ? "" : v).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function $(id) { return doc.getElementById(id); }
  function notify(msg) { if (typeof root.toast === "function") root.toast(msg); }
  function listOf(v) {
    if (v == null || v === "") return [];
    if (Array.isArray(v)) return v.map(function (x) { return String(x); }).filter(Boolean);
    return [String(v)];
  }
  function capFirst(s) {
    s = String(s == null ? "" : s);
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
  }
  function unique(arr) {
    var seen = {}, out = [];
    arr.forEach(function (x) { if (!seen[x]) { seen[x] = 1; out.push(x); } });
    return out;
  }
  function fmtDateSP(iso) {
    try {
      return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso || Date.now()));
    } catch (e) { return ""; }
  }
  function fmtDateTimeSP(iso) {
    try {
      return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso || Date.now()));
    } catch (e) { return ""; }
  }
  function fmtTodaySP() {
    try {
      return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "short", day: "2-digit", month: "short" }).format(new Date());
    } catch (e) { return ""; }
  }
  function pct(done, total) {
    var t = Number(total) || 0, d = Number(done) || 0;
    if (!t) return 0;
    return Math.max(0, Math.min(100, Math.round(d / t * 100)));
  }
  function osHref(path) {
    try {
      var u = new URL(path, location.href);
      if (u.origin === location.origin) return u.pathname + u.search + u.hash;
    } catch (e) {}
    return path;
  }
  function safeDecode(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }

  /* ---------- catálogo das 13 matérias (ordem canônica única) ---------- */

  var TRACK_ORDER = [
    "mathfund", "math", "c", "linux", "systems", "arch",
    "assembly", "networks", "databases", "software", "cs", "security", "ai"
  ];

  var TRACK_INFO = {
    mathfund: {
      name: "Fundamentos de Matemática",
      desc: "Base escolar da matemática: números, operações, frações, porcentagem, potências e divisibilidade. Para quem precisa firmar a base antes de álgebra e cálculo.",
      pairNote: "Fundamentos de Matemática é a base escolar (números, frações, porcentagem). Matemática é o curso seguinte, com álgebra, cálculo e tópicos avançados."
    },
    math: {
      name: "Matemática",
      desc: "Aritmética, álgebra, geometria, cálculo, álgebra linear, probabilidade, estatística e matemática discreta. Para quem quer a formação matemática completa de nível superior.",
      pairNote: "Matemática aprofunda álgebra, cálculo e tópicos avançados. Se você ainda precisa da base escolar, comece por Fundamentos de Matemática."
    },
    c: {
      name: "Linguagem C",
      desc: "Sintaxe, ponteiros, memória, estruturas de dados, sistemas POSIX, depuração e qualidade em C. Para quem já tem base de lógica e quer programar perto do sistema."
    },
    linux: {
      name: "Linux e Terminal",
      desc: "Terminal, arquivos, processos, permissões, serviços, redes e shell scripting. Para quem quer operar Linux com segurança no dia a dia."
    },
    systems: {
      name: "Sistemas Operacionais",
      desc: "Processos, memória, arquivos, chamadas de sistema e embarcados. Para quem quer entender como o sistema operacional gerencia o computador.",
      pairNote: "Sistemas Operacionais cuida do software que gerencia o computador (processos, memória, arquivos). Arquitetura de Computadores cuida do hardware e do processador."
    },
    arch: {
      name: "Arquitetura de Computadores",
      desc: "Portas lógicas, representação de dados, processador, pipeline, caches e paralelismo. Para quem quer entender o caminho da instrução até o hardware.",
      pairNote: "Arquitetura de Computadores estuda o hardware (portas, CPU, cache). Sistemas Operacionais estuda o software que gerencia esses recursos."
    },
    assembly: {
      name: "Assembly e Engenharia Reversa",
      desc: "Registradores, modos de endereçamento, stack, chamadas de sistema e análise de binários. Para quem quer ler e escrever código de baixo nível."
    },
    networks: {
      name: "Redes de Computadores",
      desc: "Camadas, TCP/IP, IPv6, roteamento, DNS, HTTP, TLS, Wireshark e sockets em C. Para quem quer entender como os dados viajam entre máquinas."
    },
    databases: {
      name: "Banco de Dados",
      desc: "Modelagem relacional, SQL, índices, transações e projeto de banco. Para quem quer guardar e consultar dados com confiança."
    },
    software: {
      name: "Engenharia de Software",
      desc: "Requisitos, testes, arquitetura, revisão, operação e entrega contínua. Para quem quer construir software que dura e pode ser mantido."
    },
    cs: {
      name: "Segurança da Informação",
      desc: "Defesa em profundidade: ameaças, hardening, detecção, resposta a incidentes e forense. Para quem quer proteger sistemas e investigar ataques.",
      pairNote: "Segurança da Informação é a trilha defensiva (ameaças, hardening, detecção, resposta, forense). Criptografia e Sistemas Confiáveis estuda a criptografia aplicada, TLS, autenticação e confiabilidade."
    },
    security: {
      name: "Criptografia e Sistemas Confiáveis",
      desc: "Criptografia aplicada, TLS, autenticação, segurança de software e sistemas distribuídos confiáveis. Para quem quer construir sistemas seguros e resilientes.",
      pairNote: "Criptografia e Sistemas Confiáveis foca em criptografia, TLS, autenticação e confiabilidade. Segurança da Informação é a trilha defensiva de ameaças, detecção e resposta."
    },
    ai: {
      name: "Inteligência Artificial e LLMs",
      desc: "Machine learning, redes neurais, NLP, embeddings, atenção, treinamento e ética. Para quem quer entender modelos de linguagem e IA por dentro."
    }
  };

  /* Escala única de níveis (N1–N8), com nomes limpos e legenda visível. */
  var LEVEL_NAMES = {
    N1: "Fundamentos Universais",
    N2: "C, Linux e Syscalls",
    N3: "Arquitetura, Assembly e ELF",
    N4: "Redes, Sockets e TLS",
    N5: "Engenharia, Dados e Segurança de Aplicações",
    N6: "Segurança da Informação",
    N7: "Especializações Técnicas Paralelas",
    N8: "Pesquisa, Ensino e Liderança Técnica"
  };
  var TRACK_LEVEL = {
    mathfund: "N1", math: "N1", software: "N1",
    linux: "N2", c: "N2",
    arch: "N3", assembly: "N3", systems: "N3",
    networks: "N4",
    databases: "N5", security: "N5",
    cs: "N6",
    ai: "N7"
  };
  function levelLabel(k) {
    var id = TRACK_LEVEL[k] || "N1";
    return "Nível " + id + " · " + (LEVEL_NAMES[id] || "");
  }

  var NETWORK_MODULES = [
    "Fundamentos e modelos",
    "Protocolos e aplicações",
    "IPv6",
    "Roteamento",
    "UDP e TCP",
    "DNS",
    "HTTP e TLS",
    "Ferramentas Linux para redes",
    "Wireshark",
    "Sockets em C",
    "Segurança de rede"
  ];

  /* ---------- acesso ao currículo e progresso ---------- */

  function allLessons() {
    try { return (typeof lessons !== "undefined" && Array.isArray(lessons)) ? lessons : []; }
    catch (e) { return []; }
  }
  function curriculum() {
    try { return (typeof CURRICULUM !== "undefined" && CURRICULUM) ? CURRICULUM : {}; }
    catch (e) { return {}; }
  }
  function lessonById(id) {
    var key = String(id || "");
    var list = allLessons();
    for (var i = 0; i < list.length; i++) if (list[i].id === key) return list[i];
    return null;
  }
  function trackLessons(k) {
    return allLessons().filter(function (l) { return l.track === k; });
  }
  function getState() { try { return ST.get() || {}; } catch (e) { return {}; } }
  function doneList() { var s = getState(); return Array.isArray(s.done) ? s.done : []; }
  function isDone(id) { return doneList().indexOf(id) !== -1; }
  function trackStats(k) {
    var ls = trackLessons(k);
    var done = doneList();
    var n = 0;
    ls.forEach(function (l) { if (done.indexOf(l.id) !== -1) n++; });
    return { total: ls.length, done: n, pct: pct(n, ls.length), lessons: ls };
  }
  function firstLesson(k) { return trackLessons(k)[0] || null; }
  function nextPending(k) {
    var done = doneList();
    var ls = trackLessons(k);
    for (var i = 0; i < ls.length; i++) if (done.indexOf(ls[i].id) === -1) return ls[i];
    return null;
  }
  function totalDoneCount() {
    var done = doneList();
    var n = 0;
    allLessons().forEach(function (l) { if (done.indexOf(l.id) !== -1) n++; });
    return n;
  }
  function lastDoneLesson() {
    var done = doneList();
    for (var i = done.length - 1; i >= 0; i--) {
      var l = lessonById(done[i]);
      if (l) return l;
    }
    return null;
  }
  function nextAfterLesson(l) {
    if (!l) return null;
    var ls = trackLessons(l.track);
    var idx = -1;
    for (var i = 0; i < ls.length; i++) if (ls[i].id === l.id) { idx = i; break; }
    var done = doneList();
    for (var j = idx + 1; j < ls.length; j++) if (done.indexOf(ls[j].id) === -1) return ls[j];
    return nextPending(l.track);
  }
  function firstPendingAny() {
    for (var i = 0; i < TRACK_ORDER.length; i++) {
      var p = nextPending(TRACK_ORDER[i]);
      if (p) return p;
    }
    return null;
  }

  function cleanModuleName(k, mi, raw) {
    if (k === "networks" && NETWORK_MODULES[mi]) return NETWORK_MODULES[mi];
    var s = String(raw == null ? "" : raw).trim();
    s = s.replace(/^R\d+\s*[—–-]\s*/i, "")
         .replace(/^C\d+\s*[—–-]\s*/i, "")
         .replace(/^CS\.N\d+\s*[—–-]\s*/i, "")
         .replace(/^\d+\.\d+\s*[—–-]\s*/i, "")
         .replace(/\s*\((?:M\d+|\d+\.\d+)\)\s*$/i, "")
         .trim();
    if (!s) s = "Módulo " + (mi + 1);
    return s;
  }
  function trackModules(k) {
    var cur = curriculum();
    var t = cur[k];
    if (!t || !Array.isArray(t.modules)) return [];
    var seen = {};
    var out = [];
    t.modules.forEach(function (m, mi) {
      var name = cleanModuleName(k, mi, m && m.name);
      if (seen[name]) name = name + " — complemento";
      seen[name] = true;
      var ids = [];
      (m && Array.isArray(m.lessons) ? m.lessons : []).forEach(function (_, li) { ids.push(k + "-" + mi + "-" + li); });
      out.push({
        mi: mi,
        name: name,
        ids: ids,
        stage: k === "networks" ? (mi < 2 ? "Base" : "Aprofundamento") : ""
      });
    });
    return out;
  }
  function moduleOfLesson(l) {
    if (!l) return "";
    var mods = trackModules(l.track);
    var m = mods[Math.floor(Number(String(l.id).split("-")[1]))] || null;
    return m ? m.name : cleanModuleName(l.track, 0, l.moduleName || "");
  }

  /* ---------- laboratórios: cada área só enxerga os seus ---------- */

  var MATHFUND_LABS = ["math-reta-numerica-interativa", "math-fracoes-visuais", "math-balanca-de-equacoes"];
  var SECURITY_LABS = ["cyber-hash-integridade", "cyber-tls"];
  var CS_LABS = [
    "cyber-permissoes", "cyber-logs", "cyber-firewall", "cyber-phishing", "cyber-riscos",
    "cyber-threat-modeling", "cyber-incidentes", "cyber-hardening", "cyber-ctf-defensivo"
  ];
  var LAB_TYPE_LABEL = { "simulado": "Simulado", "execucao-real": "Execução real", "analise-captura": "Análise de captura" };
  var LAB_TYPE_NOTE = {
    "simulado": "Ambiente simulado: nada é executado nem enviado à rede real.",
    "execucao-real": "Execução real: siga as regras de segurança no seu ambiente.",
    "analise-captura": "Análise de captura de exemplo fornecida pelo material."
  };

  function allLabs() {
    try { return (root.LabCatalog && typeof root.LabCatalog.all === "function") ? root.LabCatalog.all() : []; }
    catch (e) { return []; }
  }
  function labTrackOf(lab) {
    if (!lab) return "";
    var a = String(lab.area || ""), id = String(lab.id || "");
    if (a === "Matemática") return MATHFUND_LABS.indexOf(id) !== -1 ? "mathfund" : "math";
    if (a === "C") return "c";
    if (a === "Redes") return "networks";
    if (a === "Linux") return "linux";
    if (a === "Engenharia") return "software";
    if (a === "Cybersecurity") return SECURITY_LABS.indexOf(id) !== -1 ? "security" : (CS_LABS.indexOf(id) !== -1 ? "cs" : "cs");
    return "";
  }
  function labsForTrack(k) {
    return allLabs().filter(function (l) { return labTrackOf(l) === k; });
  }
  function labInTrack(k, id) {
    var list = labsForTrack(k);
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function prettyLabTitle(t) {
    return capFirst(String(t == null ? "" : t).replace(/`/g, "").trim());
  }

  /* ---------- resumos, análises, PDFs e fontes por matéria ---------- */

  var CLASSIC_IDS = ["dom-casmurro", "memorias-postumas-bras-cubas", "irmos-karamazov", "divina-comedia", "guerra-e-paz"];
  var BOOK_SUMMARY_CATEGORY = { tecnicos: "Técnico", classicos: "Clássico", resumoes: "Resumão", exercicios: "Exercícios" };

  function summaryBooksAll() {
    try {
      var idx = root.FORGE_SUMMARIES_INDEX;
      return idx && Array.isArray(idx.books) ? idx.books : [];
    } catch (e) { return []; }
  }
  function summariesForTrack(k) {
    if (k !== "math" && k !== "mathfund") return [];
    return summaryBooksAll().filter(function (b) {
      if (k === "mathfund") return b.slug === "O_Algebrista" || b.slug === "TQM_Fundamental";
      return b.slug !== "O_Algebrista" && b.slug !== "TQM_Fundamental";
    });
  }
  function summaryBookBySlug(k, slug) {
    var list = summariesForTrack(k);
    for (var i = 0; i < list.length; i++) if (list[i].slug === slug) return list[i];
    return null;
  }
  function analysesAll() {
    try {
      var d = root.FORGE_BOOK_SUMMARIES;
      return d && Array.isArray(d.books) ? d.books : [];
    } catch (e) { return []; }
  }
  function bookSummaryTracks() {
    try {
      if (root.CatalogSubject && root.CatalogSubject._bookSummaryTracks) return root.CatalogSubject._bookSummaryTracks;
    } catch (e) {}
    return {};
  }
  function analysesForTrack(k) {
    var map = bookSummaryTracks();
    return analysesAll().filter(function (b) {
      var tr = map[b.id];
      return Array.isArray(tr) && tr.indexOf(k) !== -1;
    });
  }
  function classicAnalyses() {
    return analysesAll().filter(function (b) { return CLASSIC_IDS.indexOf(b.id) !== -1; });
  }
  function booksAll() {
    try { return Array.isArray(root.BOOKS) ? root.BOOKS : []; }
    catch (e) { return []; }
  }
  function booksForTrack(k) {
    return booksAll().filter(function (b) { return b && b.track === k && (k === "math" || k === "mathfund" || k === "c" || k === "linux" || b.area !== "Ciências"); });
  }
  function generalBooks() {
    return booksAll().filter(function (b) { return b && (b.track === "geral" || b.area === "Ciências" || (b.track === "mathfund" && b.area === "Ciências")); });
  }
  function resourcesAll() {
    try { return (root.LibraryRich && typeof root.LibraryRich.resources === "function") ? root.LibraryRich.resources() : []; }
    catch (e) { return []; }
  }
  function resourceTrack(r) {
    var a = String(r && r.area || ""), title = String(r && r.title || "");
    if (a === "Matemática" || a === "Cálculo") return "math";
    if (a === "Algoritmos" || a === "Algoritmos/C/Linguagens" || a === "C") return "c";
    if (a === "Engenharia") return "software";
    if (a === "Linux") return "linux";
    if (a === "Redes") return "networks";
    if (a === "Redes/Cripto") return /RFC\s*793/i.test(title) ? "networks" : "security";
    if (a === "Banco de dados") return "databases";
    if (a === "Arquitetura/SO" || a === "Sistemas") return /Intel|Arm|CS:APP|Computer Systems/i.test(title) ? "arch" : "systems";
    if (a === "IA/ML") return "ai";
    return "";
  }
  function generalResources() {
    var areas = { "Aprendizagem": 1, "TDAH": 1, "Ferramenta": 1, "Física/ITA": 1 };
    return resourcesAll().filter(function (r) { return areas[String(r.area || "")] === 1; });
  }
  function sourcesForTrack(k) {
    return resourcesAll().filter(function (r) { return resourceTrack(r) === k; });
  }

  /* ---------- projetos unificados (12, sem códigos internos) ---------- */

  var PROJECT_IDS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 14];
  function projectsArr() {
    try { return (typeof PROJECTS !== "undefined" && Array.isArray(PROJECTS)) ? PROJECTS : []; }
    catch (e) { return []; }
  }
  function projectTracksMap() {
    try {
      if (root.CatalogSubject && root.CatalogSubject._projectTracks) return root.CatalogSubject._projectTracks;
    } catch (e) {}
    return {};
  }
  function portfolioEvidence() {
    try { return (typeof PORTFOLIO_EVIDENCE !== "undefined" && Array.isArray(PORTFOLIO_EVIDENCE)) ? PORTFOLIO_EVIDENCE : []; }
    catch (e) { return []; }
  }
  function cleanProjectTitle(t) {
    return String(t == null ? "" : t).replace(/^Integrador\s+\d+\s*[—–-]\s*/i, "").trim();
  }
  function projectsForTrack(k) {
    var arr = projectsArr();
    var map = projectTracksMap();
    var out = [];
    PROJECT_IDS.forEach(function (idx) {
      var tracks = map[idx];
      if (!Array.isArray(tracks) || tracks.indexOf(k) === -1) return;
      var p = arr[idx];
      if (!p) return;
      out.push({
        idx: idx,
        title: cleanProjectTitle(p[0] || ""),
        desc: p[1] || "",
        items: Array.isArray(p[2]) ? p[2] : [],
        tier: p[3] || "Projeto"
      });
    });
    return out;
  }

  /* ---------- ferramentas (10, agrupadas) e estudo complementar ---------- */

  var TOOL_GROUPS = [
    {
      label: "Estudar",
      tools: [
        { key: "study", name: "Aprenda a estudar", desc: "Métodos de estudo, rotina e referências gerais de aprendizagem." },
        { key: "plan", name: "Meu plano de estudo", desc: "Monte um cronograma realista com horas por semana e metas por matéria." },
        { key: "choose", name: "Escolher a próxima aula", desc: "Receba uma sugestão de aula conforme o seu progresso e o seu tempo." }
      ]
    },
    {
      label: "Praticar",
      tools: [
        { key: "mistakes", name: "Caderno de erros", desc: "Revise as questões que você errou e acompanhe as que já corrigiu." },
        { key: "master-exam", name: "Simulado geral", desc: "Faça um simulado de 50 questões de várias matérias e veja o seu desempenho." },
        { key: "oral", name: "Prova oral", desc: "Treine explicar conceitos em voz alta com tempo e critérios claros." },
        { key: "bugs", name: "Caça-bugs", desc: "Encontre um defeito por dia em um trecho de código e compare sua hipótese." },
        { key: "mental", name: "Treino mental", desc: "Pratique cálculo mental com seis tipos de operação e feedback imediato." }
      ]
    },
    {
      label: "Acompanhar",
      tools: [
        { key: "glossary", name: "Glossário", desc: "Consulte definições curtas de termos de todas as matérias." },
        { key: "focus", name: "Sessão de foco", desc: "Estude em blocos cronometrados, uma etapa por vez, sem distrações." }
      ]
    }
  ];
  var TOOL_MAP = {};
  TOOL_GROUPS.forEach(function (g) {
    g.tools.forEach(function (t) { t.group = g.label; TOOL_MAP[t.key] = t; });
  });
  var EXTRA_TRACKS = [
    { key: "13", name: "Cálculo mental", desc: "Treino guiado de cálculo mental para o dia a dia." },
    { key: "14", name: "Literatura, Filosofia e Fé", desc: "Leituras complementares de literatura, filosofia e fé." }
  ];

  /* ---------- rotas reais (hash) por tela ---------- */

  var TABS = ["aulas", "labs", "exercicios", "resumos", "projetos"];
  var TAB_LABEL = { aulas: "Aulas", labs: "Labs", exercicios: "Exercícios", resumos: "Resumos", projetos: "Projetos" };

  function hrefHome() { return "#/"; }
  function hrefContinue() { return "#/continuar"; }
  function hrefSubject(k, tab) { return "#/materia/" + encodeURIComponent(k) + (tab && tab !== "aulas" ? "/" + tab : ""); }
  function hrefLesson(k, id, etapa) { return "#/materia/" + encodeURIComponent(k) + "/aula/" + encodeURIComponent(id) + (etapa ? "?etapa=" + encodeURIComponent(etapa) : ""); }
  function hrefLab(k, id) { return "#/materia/" + encodeURIComponent(k) + "/lab/" + encodeURIComponent(id); }
  function hrefSummary(k, slug, capId) {
    var u = "#/materia/" + encodeURIComponent(k) + "/resumo/" + encodeURIComponent(slug);
    if (capId) u += "/" + encodeURIComponent(capId);
    return u;
  }
  function hrefReview(k) { return "#/revisao" + (k ? "/" + encodeURIComponent(k) : ""); }
  function hrefEu() { return "#/eu"; }
  function hrefTool(key) { return "#/eu/ferramenta/" + encodeURIComponent(key); }
  function hrefTrilha(id) { return "#/eu/trilha/" + encodeURIComponent(String(id)); }

  function parseHash() {
    var raw = String(location.hash || "");
    if (raw.indexOf("#/") !== 0) return { name: "home" };
    var body = raw.slice(2), qs = "";
    var qi = body.indexOf("?");
    if (qi >= 0) { qs = body.slice(qi + 1); body = body.slice(0, qi); }
    var parts = body.split("/").filter(function (x) { return x !== ""; }).map(safeDecode);
    var query = {};
    qs.split("&").forEach(function (kv) {
      if (!kv) return;
      var p = kv.split("=");
      query[safeDecode(p[0] || "")] = safeDecode(p.slice(1).join("=") || "");
    });
    if (!parts.length || (parts.length === 1 && parts[0] === "materias")) return { name: "home" };
    if (parts[0] === "continuar") return { name: "continue" };
    if (parts[0] === "eu") {
      if (parts[1] === "ferramenta" && parts[2]) return { name: "eu", tool: parts[2] };
      if (parts[1] === "trilha" && (parts[2] === "13" || parts[2] === "14")) return { name: "trilha", id: parts[2] };
      return { name: "eu", tool: "" };
    }
    if (parts[0] === "trilha" && (parts[1] === "13" || parts[1] === "14")) return { name: "trilha", id: parts[1] };
    if (parts[0] === "revisao") {
      var rt = (parts[1] && TRACK_INFO[parts[1]]) ? parts[1] : "";
      return { name: "review", track: rt };
    }
    if (parts[0] === "materia") {
      var k = parts[1];
      if (!k || !TRACK_INFO[k]) return { name: "notfound" };
      if (!parts[2]) return { name: "subject", track: k, tab: "aulas" };
      if (parts[2] === "aula" && parts[3]) return { name: "lesson", track: k, lessonId: parts[3], query: query };
      if (parts[2] === "lab" && parts[3]) return { name: "lab", track: k, labId: parts[3] };
      if (parts[2] === "resumo" && parts[3]) {
        var slug = parts[3];
        var capId = "";
        if (parts.length > 4) {
          capId = parts.slice(4).join("/");
          if (capId.indexOf("/") === -1) capId = slug + "/" + capId;
        }
        return { name: "summary", track: k, slug: slug, capId: capId };
      }
      if (TABS.indexOf(parts[2]) !== -1) return { name: "subject", track: k, tab: parts[2] };
      return { name: "notfound" };
    }
    return { name: "notfound" };
  }

  function routeKey(r) {
    if (!r) return "";
    if (r.name === "subject") return "subject|" + r.track + "|" + r.tab;
    if (r.name === "lesson") return "lesson|" + r.track + "|" + r.lessonId;
    if (r.name === "lab") return "lab|" + r.track + "|" + r.labId;
    if (r.name === "summary") return "summary|" + r.track + "|" + r.slug + "|" + (r.capId || "");
    if (r.name === "review") return "review|" + (r.track || "");
    if (r.name === "eu") return "eu|" + (r.tool || "");
    if (r.name === "trilha") return "trilha|" + r.id;
    return r.name;
  }

  var state = {
    lastLocHash: null,
    lastRouteKey: "",
    lastReviewFilter: "",
    reviewRevealed: false,
    summaryToken: 0,
    toolKey: "",
    trilhaId: "",
    searchActive: -1,
    searchItems: [],
    lastFocusBeforeSearch: null,
    lastFeynmanTimer: null
  };

  function navigate(hash) {
    var h = String(hash || "#/");
    if (h.charAt(0) !== "#") h = "#/" + h.replace(/^\/+/, "");
    if (location.hash === h) { renderNow(); return; }
    location.hash = h;
  }

  function setLexical(r) {
    var pg = "dashboard", cl = null, cs = null, stab = "aulas";
    if (r.name === "home" || r.name === "notfound") pg = "dashboard";
    else if (r.name === "continue") pg = "continue";
    else if (r.name === "subject") { pg = "subject"; cs = r.track; stab = r.tab; }
    else if (r.name === "lesson") { pg = "lesson"; cs = r.track; cl = lessonById(r.lessonId); }
    else if (r.name === "lab") { pg = "lab"; cs = r.track; }
    else if (r.name === "summary") { pg = "subject"; cs = r.track; stab = "resumos"; }
    else if (r.name === "review") pg = "review";
    else if (r.name === "eu") pg = "settings";
    else if (r.name === "trilha") pg = "settings";
    try { page = pg; currentLesson = cl; currentSubject = cs; subjectTab = stab; } catch (e) {}
    root.page = pg;
    root.currentLesson = cl;
    root.currentSubject = cs;
    root.subjectTab = stab;
    root.pageTool = (r.name === "eu") ? (r.tool || "") : (r.name === "trilha" ? "trilha" + r.id : "");
  }

  function navKey(r) {
    if (r.name === "home" || r.name === "subject" || r.name === "lesson" || r.name === "lab" || r.name === "summary") return "materias";
    if (r.name === "continue") return "continue";
    if (r.name === "review") return "review";
    if (r.name === "eu" || r.name === "trilha") return "eu";
    return "";
  }

  function syncNav(r) {
    var k = navKey(r);
    var btns = doc.querySelectorAll("#primaryNav [data-nav], #bottomNav [data-nav]");
    Array.prototype.forEach.call(btns, function (b) {
      var on = b.getAttribute("data-nav") === k;
      b.classList.toggle("active", on);
      if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
  }

  function setTitle(r) {
    var t = "Forge";
    if (r.name === "home") t = "Matérias";
    else if (r.name === "continue") t = "Continuar";
    else if (r.name === "subject") t = TRACK_INFO[r.track].name;
    else if (r.name === "lesson") { var l = lessonById(r.lessonId); t = l ? l.title : "Aula"; }
    else if (r.name === "lab") { var lb = labInTrack(r.track, r.labId); t = lb ? prettyLabTitle(lb.title) : "Laboratório"; }
    else if (r.name === "summary") { var sb = summaryBookBySlug(r.track, r.slug); t = sb ? sb.title : "Resumo"; }
    else if (r.name === "review") t = "Revisão";
    else if (r.name === "eu") t = r.tool ? (TOOL_MAP[r.tool] ? TOOL_MAP[r.tool].name : "Ferramenta") : "Eu";
    else if (r.name === "trilha") { var tr = EXTRA_TRACKS.filter(function (x) { return x.key === r.id; })[0]; t = tr ? tr.name : "Estudo complementar"; }
    else if (r.name === "notfound") t = "Página não encontrada";
    var pt = $("pageTitle");
    if (pt) pt.textContent = t;
    doc.title = t + " — Forge";
  }

  function cleanupTools(nextTool, nextTrilha) {
    if (state.toolKey === "oral" && nextTool !== "oral") { try { if (root.OralSim && root.OralSim.stop) root.OralSim.stop(); } catch (e) {} }
    if (state.toolKey === "mental" && nextTool !== "mental") { try { if (root.MentalGym && root.MentalGym.stop) root.MentalGym.stop(); } catch (e) {} }
    state.toolKey = nextTool || "";
    state.trilhaId = nextTrilha || "";
  }

  var lastLocHash = null;

  function renderNow() {
    if (!ST) return;
    var r = parseHash();
    lastLocHash = location.hash;
    ensureSearchOverlay();
    patchGlobalSearch();
    ensureSearchButton();
    setLexical(r);
    syncNav(r);

    var st = getState();
    try { doc.documentElement.dataset.theme = st.theme || "dark"; } catch (e) {}
    try { if (typeof root.applyComfortSettings === "function") root.applyComfortSettings(); } catch (e) {}
    var todayEl = $("today");
    if (todayEl) todayEl.textContent = fmtTodaySP();
    var view = $("view");
    if (!view) return;
    view.dataset.fcHome = "1";
    doc.body.classList.remove("ux-immersive");
    doc.body.classList.toggle("reorg-focus", r.name === "lesson" || r.name === "lab");
    if (isSearchOpen()) closeSearch();

    if (!root.__forgeReady) {
      view.dataset.page = "loading";
      view.innerHTML = '<div class="reorg-app" data-route="loading"><section class="rg-empty rg-loading" aria-busy="true"><p class="rg-kicker">Forge</p><h1 class="rg-h1">Carregando seu material…</h1><p class="rg-lead">Preparando as 13 matérias, as aulas e os laboratórios.</p></section></div>';
      var pt0 = $("pageTitle");
      if (pt0) pt0.textContent = "Carregando";
      doc.title = "Carregando — Forge";
      return;
    }

    var key = routeKey(r);
    var changed = state.lastRouteKey !== key;
    cleanupTools(r.name === "eu" ? (r.tool || "") : "", r.name === "trilha" ? r.id : "");
    if (changed && r.name === "review") { state.reviewIdx = 0; state.reviewRevealed = false; }

    view.dataset.page = r.name === "home" ? "dashboard" : (r.name === "subject" ? "subject" : (r.name === "lesson" ? "lesson" : (r.name === "eu" ? "settings" : r.name)));
    doc.body.classList.remove("reorg-tool-" + (state.toolKey || "none"));

    var html;
    if (r.name === "home") html = renderHome();
    else if (r.name === "continue") html = renderContinue();
    else if (r.name === "subject") html = renderSubject(r);
    else if (r.name === "lesson") html = renderLessonPage(r);
    else if (r.name === "lab") html = renderLabPage(r);
    else if (r.name === "summary") html = renderSummaryPage(r);
    else if (r.name === "review") html = renderReview(r);
    else if (r.name === "eu") html = r.tool ? renderToolPage(r) : renderEu();
    else if (r.name === "trilha") html = renderTrilhaPage(r);
    else html = notFoundHTML("Página não encontrada", "Este endereço não existe ou foi reorganizado. Use a navegação para continuar.", "Ver matérias", hrefHome());

    view.innerHTML = '<div class="reorg-app" data-route="' + esc(key) + '">' + html + "</div>";
    setTitle(r);
    if (r.name !== "review") state.reviewRevealed = false;
    doc.body.classList.add("reorg-tool-" + (r.name === "eu" && r.tool ? r.tool : (r.name === "trilha" ? "trilha" : "none")));

    state.lastRouteKey = key;
    if (changed) { try { root.scrollTo(0, 0); } catch (e) {} }

    afterRenderRoute(r);
  }

  function afterRenderRoute(r) {
    if (r.name === "summary" && r.slug) {
      if (r.capId) loadSummaryChapter(r.track, r.slug, r.capId);
    }
    if (r.name === "lesson" && r.query && r.query.etapa === "exercicios") {
      setTimeout(function () {
        var ex = $("lesson-step-exercises");
        if (ex && typeof ex.scrollIntoView === "function") ex.scrollIntoView({ block: "start" });
      }, 30);
    }
    if (r.name === "eu" && r.tool) mountTool(r.tool);
    if (r.name === "trilha") mountTrilha(r.id);
  }

  function onLocationChange() {
    if (location.hash === lastLocHash) return;
    renderNow();
  }

  /* ---------- blocos de interface reutilizáveis ---------- */

  function progressBarHTML(d, total, label) {
    var p = pct(d, total);
    return '<div class="rg-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + p + '" aria-label="' + esc(label) + '">' +
      '<span class="rg-progress-fill" style="width:' + p + '%"></span></div>';
  }

  function pageHeadHTML(o) {
    return '<header class="rg-page-head">' +
      (o.kicker ? '<p class="rg-kicker">' + esc(o.kicker) + '</p>' : '') +
      '<h1 class="rg-h1">' + esc(o.title) + '</h1>' +
      (o.lead ? '<p class="rg-lead">' + esc(o.lead) + '</p>' : '') +
      (o.extra || '') +
      '</header>';
  }

  function notFoundHTML(title, msg, ctaLabel, ctaHref) {
    return '<section class="rg-empty rg-notfound">' +
      '<p class="rg-kicker">Forge</p>' +
      '<h1 class="rg-h1">' + esc(title) + '</h1>' +
      '<p class="rg-lead">' + esc(msg) + '</p>' +
      '<p><a class="rg-btn rg-btn-primary" href="' + esc(ctaHref || hrefHome()) + '">' + esc(ctaLabel || "Ver matérias") + '</a></p>' +
      '</section>';
  }

  function statLine(k) {
    var ts = trackStats(k);
    var nl = labsForTrack(k).length;
    return ts.total + " aulas · " + nl + (nl === 1 ? " laboratório" : " laboratórios");
  }

  /* ---------- home: continuar/começar honesto + grade das 13 ---------- */

  function trackCardHTML(k, idx) {
    var info = TRACK_INFO[k];
    var ts = trackStats(k);
    var nl = labsForTrack(k).length;
    return '<a class="rg-track-card" href="' + hrefSubject(k) + '" data-track="' + k + '">' +
      '<div class="rg-card-top">' +
        '<span class="rg-step">Etapa ' + (idx + 1) + ' de 13</span>' +
        '<span class="rg-level-pill">' + esc(levelLabel(k)) + '</span>' +
      '</div>' +
      '<h3 class="rg-card-title">' + esc(info.name) + '</h3>' +
      '<p class="rg-card-desc">' + esc(info.desc) + '</p>' +
      (info.pairNote ? '<p class="rg-pair-note"><span class="rg-pair-label">Par parecido:</span> ' + esc(info.pairNote) + '</p>' : '') +
      '<p class="rg-card-meta"><span>' + ts.total + ' aulas · ' + nl + (nl === 1 ? ' laboratório' : ' laboratórios') + '</span></p>' +
      progressBarHTML(ts.done, ts.total, 'Progresso em ' + info.name) +
      '<p class="rg-card-progress">' + ts.pct + '% · ' + ts.done + ' de ' + ts.total + ' aulas</p>' +
      '</a>';
  }

  function renderHome() {
    var totalDone = totalDoneCount();
    var totalLessons = allLessons().length;
    var totalLabs = allLabs().length;
    var heroHref, heroLabel, heroLead, heroTitle;
    if (totalDone === 0) {
      var first = firstLesson("mathfund") || firstPendingAny();
      heroTitle = "Estude uma matéria por vez, do começo ao fim.";
      heroLead = "Você ainda não concluiu nenhuma aula. Comece pela base com Fundamentos de Matemática ou escolha outra matéria na grade abaixo.";
      heroLabel = "Começar por Fundamentos de Matemática";
      heroHref = first ? hrefLesson(first.track, first.id) : hrefSubject("mathfund");
    } else if (totalDone >= totalLessons) {
      heroTitle = "Você concluiu todas as aulas.";
      heroLead = "São " + totalDone + " aulas concluídas em 13 matérias. Revise o que aprendeu ou volte a uma matéria na grade.";
      heroLabel = "Ir para a revisão";
      heroHref = hrefReview();
    } else {
      var last = lastDoneLesson();
      var next = (last && nextAfterLesson(last)) || firstPendingAny();
      var k = next ? next.track : "mathfund";
      heroTitle = "Continue de onde parou.";
      heroLead = "Você já concluiu " + totalDone + " de " + totalLessons + " aulas. A próxima parada é uma aula de " + TRACK_INFO[k].name + ".";
      heroLabel = "Continuar: " + TRACK_INFO[k].name + " — " + (next ? next.title : "");
      heroHref = next ? hrefLesson(k, next.id) : hrefHome();
    }
    var levels = ["N1", "N2", "N3", "N4", "N5", "N6", "N7", "N8"].map(function (id) {
      return '<li><b>' + id + '</b><span>' + esc(LEVEL_NAMES[id]) + '</span></li>';
    }).join("");
    var cards = TRACK_ORDER.map(trackCardHTML).join("");
    return '' +
      '<section class="rg-hero" aria-labelledby="rgHeroTitle">' +
        '<p class="rg-kicker">Forge · plataforma de estudos</p>' +
        '<h1 class="rg-h1" id="rgHeroTitle">' + esc(heroTitle) + '</h1>' +
        '<p class="rg-lead">' + esc(heroLead) + '</p>' +
        '<div class="rg-hero-actions"><a class="rg-btn rg-btn-primary rg-btn-lg" href="' + esc(heroHref) + '" data-hero-primary="1">' + esc(heroLabel) + '</a></div>' +
        '<p class="rg-stats-line">' + TRACK_ORDER.length + ' matérias · ' + totalLessons + ' aulas · ' + totalLabs + ' laboratórios</p>' +
      '</section>' +
      '<section class="rg-levels" aria-labelledby="rgLevelsTitle">' +
        '<h2 class="rg-section-title" id="rgLevelsTitle">Legenda dos níveis</h2>' +
        '<p class="rg-muted rg-small">Uma única escala (N1 a N8) vale para todas as matérias: é a profundidade recomendada de cada etapa, não uma nota sua.</p>' +
        '<ul class="rg-levels-list">' + levels + '</ul>' +
      '</section>' +
      '<section class="rg-subjects" aria-labelledby="rgSubjectsTitle">' +
        '<div class="rg-section-head">' +
          '<h2 class="rg-section-title" id="rgSubjectsTitle">As 13 matérias na ordem de estudo</h2>' +
          '<p class="rg-muted">A ordem segue a trilha de aprendizado: da base escolar de matemática até inteligência artificial. Cada matéria é independente para começar; a sequência ajuda quem está do zero.</p>' +
        '</div>' +
        '<div class="rg-track-grid">' + cards + '</div>' +
      '</section>';
  }

  /* ---------- continuar (honesto com o progresso real) ---------- */

  function continueTargetFor(k) {
    var next = nextPending(k);
    var ts = trackStats(k);
    if (next) return { lesson: next, allDone: false, ts: ts };
    return { lesson: firstLesson(k), allDone: true, ts: ts };
  }

  function renderContinue() {
    var totalDone = totalDoneCount();
    var totalLessons = allLessons().length;
    if (totalDone === 0) {
      var first = firstLesson("mathfund") || firstPendingAny();
      return '<section class="rg-empty rg-continue-empty">' +
        '<p class="rg-kicker">Continuar</p>' +
        '<h1 class="rg-h1">Você ainda não começou nenhuma matéria</h1>' +
        '<p class="rg-lead">Quando você concluir a primeira aula, este lugar mostra exatamente de onde continuar — nada de “retomar” uma matéria que ainda não começou.</p>' +
        '<div class="rg-empty-actions">' +
          '<a class="rg-btn rg-btn-primary" href="' + (first ? hrefLesson(first.track, first.id) : hrefSubject("mathfund")) + '">Começar por Fundamentos de Matemática</a>' +
          '<a class="rg-btn rg-btn-ghost" href="' + hrefHome() + '">Ver as 13 matérias</a>' +
        '</div>' +
      '</section>';
    }
    var last = lastDoneLesson();
    var next = (last && nextAfterLesson(last)) || firstPendingAny();
    if (!next) next = firstPendingAny();
    var nk = next ? next.track : "mathfund";
    var nts = trackStats(nk);
    var nls = trackLessons(nk);
    var nidx = next ? nls.findIndex(function (l) { return l.id === next.id; }) + 1 : 0;
    var nextCard = next ? '' +
      '<section class="rg-next-card" aria-labelledby="rgNextTitle">' +
        '<p class="rg-kicker">Retomar agora</p>' +
        '<h2 class="rg-next-title" id="rgNextTitle">' + esc(next.title) + '</h2>' +
        '<p class="rg-next-meta">' + esc(TRACK_INFO[nk].name) + ' · ' + esc(moduleOfLesson(next)) + ' · Aula ' + nidx + ' de ' + nts.total + ' · ' + nts.pct + '% da matéria</p>' +
        '<div class="rg-next-actions">' +
          '<a class="rg-btn rg-btn-primary" href="' + hrefLesson(nk, next.id) + '">Continuar aula</a>' +
          '<a class="rg-btn rg-btn-ghost" href="' + hrefSubject(nk) + '">Ver matéria</a>' +
        '</div>' +
      '</section>' : '';
    var rows = TRACK_ORDER.filter(function (k) { return trackStats(k).done > 0; }).map(function (k) {
      var ts = trackStats(k);
      var t = continueTargetFor(k);
      var info = TRACK_INFO[k];
      var target = t.lesson ? t.lesson : firstLesson(k);
      return '<li class="rg-continue-row" data-track="' + k + '">' +
        '<div class="rg-continue-main">' +
          '<h3 class="rg-continue-name">' + esc(info.name) + '</h3>' +
          '<p class="rg-small rg-muted">' + (t.allDone ? 'Todas as aulas concluídas' : 'Próxima: ' + esc(target ? target.title : '')) + '</p>' +
          progressBarHTML(ts.done, ts.total, 'Progresso em ' + info.name) +
          '<p class="rg-small rg-muted">' + ts.pct + '% · ' + ts.done + ' de ' + ts.total + ' aulas</p>' +
        '</div>' +
        '<div class="rg-continue-action">' +
          (t.allDone
            ? '<a class="rg-btn rg-btn-ghost" href="' + hrefSubject(k) + '">Revisar matéria</a>'
            : '<a class="rg-btn rg-btn-primary rg-btn-small" href="' + hrefLesson(k, target.id) + '">Continuar</a>') +
        '</div>' +
      '</li>';
    }).join("");
    return pageHeadHTML({
      kicker: "Continuar",
      title: "Continue de onde parou",
      lead: totalDone + " de " + totalLessons + " aulas concluídas. Retome a última matéria ou escolha uma das matérias iniciadas."
    }) + nextCard +
      '<section class="rg-continue-list" aria-labelledby="rgStartedTitle">' +
        '<h2 class="rg-section-title" id="rgStartedTitle">Matérias iniciadas</h2>' +
        '<ul class="rg-continue-rows">' + rows + '</ul>' +
      '</section>';
  }

  /* ---------- página da matéria (100% isolada por matéria) ---------- */

  function chapterPrettyTitle(t, n) {
    var s = String(t == null ? "" : t).replace(/_/g, " ").replace(/^[—–-]\s*/, "").replace(/\s+/g, " ").trim();
    if (!s) return "Capítulo " + n;
    var letters = s.replace(/[^A-Za-zÀ-ÿ]/g, "");
    if (letters && letters === letters.toUpperCase()) {
      if (/^FUNDAMENTOS/i.test(s) || s.length > 38) return "Capítulo " + n;
      s = s.toLowerCase();
    }
    s = fixAccentsWords(s);
    s = s.charAt(0).toUpperCase() + s.slice(1);
    return s;
  }

  var ACCENT_FIX = {
    numericos: "numéricos", numeros: "números", funcoes: "funções", funcao: "função",
    equacoes: "equações", equacao: "equação", potencias: "potências", raizes: "raízes",
    angulos: "ângulos", poligonos: "polígonos", algebra: "álgebra", analitica: "analítica",
    progressoes: "progressões", combinatoria: "combinatória", piramides: "pirâmides",
    areas: "áreas", sequencias: "sequências", series: "séries", revisao: "revisão",
    introducao: "introdução", definicao: "definição", aplicacoes: "aplicações",
    operacoes: "operações", fracoes: "frações", razao: "razão", proporcao: "proporção",
    tres: "três", polinomios: "polinômios", inequacoes: "inequações",
    estatistica: "estatística", medias: "médias", dominio: "domínio",
    quadratica: "quadrática", logaritmica: "logarítmica", aritmetica: "aritmética",
    progressao: "progressão", triangulo: "triângulo", retangulo: "retângulo",
    circunferencia: "circunferência", inscricao: "inscrição", rotacao: "rotação",
    reflexao: "reflexão", translacao: "translação", semelhanca: "semelhança",
    congruencia: "congruência", pitagoras: "Pitágoras", periodo: "período",
    modulo: "módulo", graficos: "gráficos", grafico: "gráfico", variacao: "variação",
    maximo: "máximo", minimo: "mínimo", assintotas: "assíntotas", medio: "médio",
    substituicao: "substituição", convergencia: "convergência", divergencia: "divergência",
    criterios: "critérios", diferenciais: "diferenciais", separaveis: "separáveis",
    homogeneas: "homogêneas", superficie: "superfície", superficies: "superfícies",
    diagonalizacao: "diagonalização", projecoes: "projeções", transformacoes: "transformações",
    nucleo: "núcleo", dimensao: "dimensão", espaco: "espaço", distancia: "distância",
    angulo: "ângulo", decomposicao: "decomposição", solucoes: "soluções",
    eliminacao: "eliminação", caracteristico: "característico", interpolacao: "interpolação",
    integracao: "integração", numerica: "numérica", trapezios: "trapézios",
    bissecao: "bisseção", ordenacao: "ordenação", binaria: "binária", arvores: "árvores",
    programacao: "programação", dinamica: "dinâmica", maquina: "máquina",
    automatos: "autômatos", gramaticas: "gramáticas", expressoes: "expressões",
    capitulo: "capítulo", exercicios: "exercícios", pratica: "prática",
    historico: "histórico", definicoes: "definições", propriedades: "propriedades",
    demonstracoes: "demonstrações", referencias: "referências", sumario: "sumário",
    prefacio: "prefácio", apendice: "apêndice", conclusao: "conclusão"
  };
  function fixAccentsWords(s) {
    return String(s || "").replace(/[A-Za-zÀ-ÿ]+/g, function (w) {
      var lw = w.toLowerCase();
      var fx = ACCENT_FIX[lw];
      if (!fx) return w;
      if (w.length > 1 && w === w.toUpperCase()) return fx.toUpperCase();
      if (w.charAt(0) === w.charAt(0).toUpperCase()) return fx.charAt(0).toUpperCase() + fx.slice(1);
      return fx;
    });
  }

  function subjectTabCounts(k) {
    var ls = trackLessons(k);
    return {
      aulas: ls.length,
      labs: labsForTrack(k).length,
      exercicios: ls.length,
      resumos: summariesForTrack(k).length + analysesForTrack(k).length + booksForTrack(k).length + sourcesForTrack(k).length,
      projetos: projectsForTrack(k).length
    };
  }

  function subjectTabsHTML(k, active) {
    var counts = subjectTabCounts(k);
    return '<nav class="rg-tabs" aria-label="Seções de ' + esc(TRACK_INFO[k].name) + '">' +
      TABS.map(function (t) {
        return '<a class="rg-tab' + (t === active ? ' is-active' : '') + '" href="' + hrefSubject(k, t) + '"' + (t === active ? ' aria-current="page"' : '') + '>' +
          '<span>' + TAB_LABEL[t] + '</span><span class="rg-tab-count">' + counts[t] + '</span></a>';
      }).join("") +
      '</nav>';
  }

  function subjectContinueCTA(k) {
    var ts = trackStats(k);
    var next = nextPending(k);
    if (ts.done === 0) {
      var f = firstLesson(k);
      return { href: f ? hrefLesson(k, f.id) : hrefSubject(k), label: "Começar pela primeira aula" };
    }
    if (next) return { href: hrefLesson(k, next.id), label: "Continuar: " + next.title };
    return { href: hrefSubject(k, "aulas"), label: "Revisar aulas" };
  }

  function renderSubject(r) {
    var k = r.track;
    var info = TRACK_INFO[k];
    var idx = TRACK_ORDER.indexOf(k);
    var ts = trackStats(k);
    var cta = subjectContinueCTA(k);
    var tab = TABS.indexOf(r.tab) !== -1 ? r.tab : "aulas";
    var header = '' +
      '<nav class="rg-breadcrumb" aria-label="Você está em"><a href="' + hrefHome() + '">Matérias</a><span aria-hidden="true">/</span><span>' + esc(info.name) + '</span></nav>' +
      '<header class="rg-subject-head">' +
        '<div class="rg-subject-head-main">' +
          '<p class="rg-kicker">Matéria · Etapa ' + (idx + 1) + ' de 13</p>' +
          '<h1 class="rg-h1">' + esc(info.name) + '</h1>' +
          '<p class="rg-lead">' + esc(info.desc) + '</p>' +
          (info.pairNote ? '<p class="rg-pair-box"><span class="rg-pair-label">Par parecido:</span> ' + esc(info.pairNote) + '</p>' : '') +
        '</div>' +
        '<div class="rg-subject-side">' +
          '<p class="rg-level-pill">' + esc(levelLabel(k)) + '</p>' +
          progressBarHTML(ts.done, ts.total, 'Progresso em ' + info.name) +
          '<p class="rg-small rg-muted">' + ts.pct + '% · ' + ts.done + ' de ' + ts.total + ' aulas · ' + labsForTrack(k).length + ' laboratórios</p>' +
          '<a class="rg-btn rg-btn-primary" href="' + esc(cta.href) + '">' + esc(cta.label) + '</a>' +
        '</div>' +
      '</header>' +
      subjectTabsHTML(k, tab);
    var panel = "";
    if (tab === "aulas") panel = lessonsPanelHTML(k);
    else if (tab === "labs") panel = labsPanelHTML(k);
    else if (tab === "exercicios") panel = exercisesPanelHTML(k);
    else if (tab === "resumos") panel = resumosPanelHTML(k);
    else if (tab === "projetos") panel = projectsPanelHTML(k);
    return '<div class="rg-subject" data-subject="' + k + '">' + header + panel + '</div>';
  }

  function lessonsPanelHTML(k) {
    var mods = trackModules(k);
    var ts = trackStats(k);
    var done = doneList();
    var pending = nextPending(k);
    var pendingMod = pending ? Number(String(pending.id).split("-")[1]) : -1;
    var byId = {};
    allLessons().forEach(function (l) { if (l.track === k) byId[l.id] = l; });
    var head = '<div class="rg-panel-head">' +
      '<h2 class="rg-section-title">Aulas de ' + esc(TRACK_INFO[k].name) + '</h2>' +
      '<p class="rg-muted">' + ts.done + ' de ' + ts.total + ' aulas concluídas. Os módulos são capítulos: abra só o que você vai estudar.</p>' +
      (k === "networks" ? '<p class="rg-note">Os módulos marcados como <b>Aprofundamento</b> retomam IPv6, roteamento, UDP/TCP, DNS e HTTP/TLS com mais profundidade: são revisão aplicada, não a mesma aula.</p>' : '') +
      '<label class="rg-search-field" for="lessonFilter"><span class="sr-only">Buscar aula nesta matéria</span><input type="search" id="lessonFilter" placeholder="Buscar aula nesta matéria" autocomplete="off" data-act="filter-lessons"></label>' +
      '<p class="rg-small rg-muted" id="lessonFilterCount" aria-live="polite"></p>' +
      '</div>';
    var modsHtml = mods.map(function (m) {
      var mdone = 0;
      m.ids.forEach(function (id) { if (done.indexOf(id) !== -1) mdone++; });
      var rows = m.ids.map(function (id) {
        var l = byId[id];
        if (!l) return "";
        var pos = ts.lessons.findIndex(function (x) { return x.id === l.id; });
        var prev = pos > 0 ? ts.lessons[pos - 1] : null;
        var isDoneRow = done.indexOf(l.id) !== -1;
        var unlocked = pos === 0 || (prev && done.indexOf(prev.id) !== -1);
        var isNext = pending && pending.id === l.id;
        if (!isDoneRow && !unlocked) {
          return '<li><button type="button" class="rg-lesson is-locked" data-act="locked-lesson" data-lesson="' + esc(l.id) + '" aria-label="Aula bloqueada: ' + esc(l.title) + '">' +
            '<span class="rg-lesson-main"><span class="rg-lesson-title">' + esc(l.title) + '</span></span>' +
            '<span class="rg-lesson-side"><svg class="rg-lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></span>' +
            '</button></li>';
        }
        return '<li><a class="rg-lesson' + (isDoneRow ? ' is-done' : '') + (isNext ? ' is-next' : '') + '" href="' + hrefLesson(k, l.id) + '" data-lesson="' + esc(l.id) + '">' +
          '<span class="rg-lesson-main"><span class="rg-lesson-title">' + esc(l.title) + '</span>' +
          (l.objective ? '<span class="rg-lesson-sub">' + esc(l.objective) + '</span>' : '') + '</span>' +
          '<span class="rg-lesson-side">' + (isDoneRow ? '<span class="rg-badge rg-badge-done">Concluída</span>' : isNext ? '<span class="rg-badge rg-badge-next">A seguir</span>' : '<span class="rg-lesson-open">Abrir</span>') + '</span>' +
          '</a></li>';
      }).join("");
      return '<details class="rg-module" data-module="' + m.mi + '"' + (m.mi === pendingMod ? ' open data-default-open="1"' : (pendingMod < 0 && m.mi === 0 ? ' open data-default-open="1"' : '')) + '>' +
        '<summary class="rg-module-summary">' +
          '<span class="rg-module-index">Módulo ' + (m.mi + 1) + '</span>' +
          '<span class="rg-module-name">' + esc(m.name) + '</span>' +
          (m.stage ? '<span class="rg-stage rg-stage-' + (m.stage === "Base" ? "base" : "deep") + '">' + esc(m.stage) + '</span>' : '') +
          '<span class="rg-module-meta">' + mdone + ' de ' + m.ids.length + ' aulas</span>' +
        '</summary>' +
        '<div class="rg-module-body"><ol class="rg-lessons">' + rows + '</ol></div>' +
      '</details>';
    }).join("");
    return head + modsHtml + '<p id="lessonFilterEmpty" class="rg-empty-inline" hidden>Nenhuma aula encontrada nesta matéria.</p>';
  }

  function labsPanelHTML(k) {
    var labs = labsForTrack(k);
    var st = getState();
    var labDone = Array.isArray(st.labDone) ? st.labDone : [];
    var doneCount = labs.filter(function (l) { return labDone.indexOf(l.id) !== -1; }).length;
    var head = '<div class="rg-panel-head">' +
      '<h2 class="rg-section-title">Laboratórios de ' + esc(TRACK_INFO[k].name) + '</h2>' +
      (labs.length
        ? '<p class="rg-muted">' + doneCount + ' de ' + labs.length + ' laboratórios concluídos. Cada laboratório abre em uma tela própria, com objetivo, passos e evidência.</p>'
        : '') +
      '</div>';
    if (!labs.length) {
      return head + '<div class="rg-empty-inline rg-empty-honest"><p>Esta matéria ainda não tem laboratório próprio.</p><p class="rg-small rg-muted">As aulas, os exercícios, os resumos e os projetos continuam disponíveis nas outras abas.</p></div>';
    }
    var cards = labs.map(function (l) {
      var isDoneLab = labDone.indexOf(l.id) !== -1;
      var type = LAB_TYPE_LABEL[l.executionType] || "Laboratório";
      var steps = Array.isArray(l.steps) ? l.steps.length : 0;
      return '<a class="rg-lab-card" href="' + hrefLab(k, l.id) + '" data-lab="' + esc(l.id) + '">' +
        '<div class="rg-lab-card-top">' +
          '<span class="rg-badge rg-badge-soft">' + esc(type) + '</span>' +
          (isDoneLab ? '<span class="rg-badge rg-badge-done">Concluído</span>' : '') +
        '</div>' +
        '<h3 class="rg-lab-card-title">' + esc(prettyLabTitle(l.title)) + '</h3>' +
        '<p class="rg-muted rg-lab-card-desc">' + esc(l.objective || "") + '</p>' +
        '<p class="rg-small rg-muted">Nível ' + esc(l.level || "Base") + ' · ' + steps + ' passos</p>' +
        '<span class="rg-linklike">Abrir laboratório →</span>' +
        '</a>';
    }).join("");
    return head + '<div class="rg-lab-grid">' + cards + '</div>';
  }

  /* ---------- aba Exercícios: aulas da própria matéria ---------- */

  function exercisesPanelHTML(k) {
    var mods = trackModules(k);
    var byId = {};
    allLessons().forEach(function (l) { if (l.track === k) byId[l.id] = l; });
    var pending = nextPending(k);
    var pendingMod = pending ? Number(String(pending.id).split("-")[1]) : 0;
    var head = '<div class="rg-panel-head">' +
      '<h2 class="rg-section-title">Exercícios de ' + esc(TRACK_INFO[k].name) + '</h2>' +
      '<p class="rg-muted">Cada aula tem 10 questões objetivas. Escolha uma aula para praticar; as questões erradas entram automaticamente na sua revisão.</p>' +
      '</div>';
    var modsHtml = mods.map(function (m) {
      var rows = m.ids.map(function (id) {
        var l = byId[id];
        if (!l) return "";
        var nq = Array.isArray(l.exercises) ? l.exercises.length : 10;
        return '<li class="rg-ex-row" data-lesson="' + esc(l.id) + '">' +
          '<span class="rg-ex-main"><span class="rg-ex-title">' + esc(l.title) + '</span></span>' +
          '<span class="rg-ex-actions"><span class="rg-small rg-muted">' + nq + ' questões</span>' +
          '<a class="rg-btn rg-btn-small rg-btn-ghost" href="' + hrefLesson(k, l.id, "exercicios") + '">Praticar</a></span>' +
          '</li>';
      }).join("");
      return '<details class="rg-module rg-module-compact" data-module="' + m.mi + '"' + (m.mi === pendingMod ? ' open data-default-open="1"' : '') + '>' +
        '<summary class="rg-module-summary">' +
          '<span class="rg-module-index">Módulo ' + (m.mi + 1) + '</span>' +
          '<span class="rg-module-name">' + esc(m.name) + '</span>' +
          '<span class="rg-module-meta">' + m.ids.length + ' aulas</span>' +
        '</summary>' +
        '<div class="rg-module-body"><ul class="rg-ex-list">' + rows + '</ul></div>' +
      '</details>';
    }).join("");
    return head + modsHtml;
  }

  /* ---------- aba Resumos: resumos, análises, PDFs e fontes da matéria ---------- */

  function resourceTypeLabel(t) {
    var map = { "referência": "Referência", "livro": "Livro", "curso": "Curso", "documentação": "Documentação", "exercícios": "Exercícios", "artigo": "Artigo", "video": "Vídeo", "vídeo": "Vídeo" };
    return map[String(t || "")] || capFirst(t || "Fonte");
  }

  function resourceListHTML(items) {
    var seen = {};
    items = items.filter(function (r) {
      var url = String(r.url || "").trim().replace(/\/+$/, "");
      var key = url || ("t:" + String(r.title || "").trim().toLowerCase());
      if (seen[key]) return false;
      seen[key] = true;
      return true;
    });
    return '<ul class="rg-res-list">' + items.map(function (r) {
      var url = String(r.url || "").trim();
      return '<li class="rg-res-row">' +
        '<div class="rg-res-main">' +
          '<p class="rg-res-title">' + esc(r.title || "") + '</p>' +
          (r.author ? '<p class="rg-small rg-muted">' + esc(r.author) + '</p>' : '') +
          '<p class="rg-small rg-muted">' + esc(resourceTypeLabel(r.type)) + (r.note ? ' · ' + esc(r.note) : '') + '</p>' +
        '</div>' +
        (url
          ? '<a class="rg-btn rg-btn-small rg-btn-ghost" href="' + esc(url) + '" target="_blank" rel="noopener">Abrir fonte ↗</a>'
          : '<span class="rg-small rg-muted">Sem link</span>') +
        '</li>';
    }).join("") + '</ul>';
  }

  function analysisHTML(b) {
    var forceOpen = !!(state.openAnalysis && state.openAnalysis === b.id);
    if (forceOpen) state.openAnalysis = "";
    var cat = BOOK_SUMMARY_CATEGORY[b.category] || b.category || "Análise";
    var paras = (Array.isArray(b.summary) ? b.summary : []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join("");
    var ideas = (Array.isArray(b.keyIdeas) ? b.keyIdeas : []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("");
    var ex = (Array.isArray(b.exercises) ? b.exercises : []).map(function (q, i) {
      var opts = (Array.isArray(q.options) ? q.options : []).map(function (o, j) {
        return '<li><span class="rg-opt-letter">' + String.fromCharCode(65 + j) + '</span> ' + esc(o) + '</li>';
      }).join("");
      var ans = (typeof q.answer === "number" && q.options && q.options[q.answer]) ? String.fromCharCode(65 + q.answer) + ") " + q.options[q.answer] : "";
      return '<li class="rg-analysis-ex"><p class="rg-ex-q">' + (i + 1) + '. ' + esc(q.q || "") + '</p>' +
        '<ol class="rg-analysis-opts">' + opts + '</ol>' +
        '<p class="rg-small rg-muted"><b>Resposta:</b> ' + esc(ans) + (q.explanation ? ' — ' + esc(q.explanation) : '') + '</p></li>';
    }).join("");
    var kws = Array.isArray(b.keywords) && b.keywords.length ? '<p class="rg-small rg-muted">Palavras-chave: ' + esc(b.keywords.join(' · ')) + '</p>' : '';
    return '<details class="rg-analysis" data-analysis="' + esc(b.id) + '"' + (forceOpen ? " open" : "") + '>' +
      '<summary class="rg-analysis-summary">' +
        '<span class="rg-analysis-title">' + esc(b.title || b.id) + '</span>' +
        '<span class="rg-small rg-muted">' + esc(b.author || "") + ' · ' + esc(cat) + (b.year ? ' · ' + esc(b.year) : '') + '</span>' +
      '</summary>' +
      '<div class="rg-analysis-body">' +
        paras +
        (ideas ? '<h4>Ideias principais</h4><ul>' + ideas + '</ul>' : '') +
        (ex ? '<h4>Perguntas para refletir</h4><ol class="rg-analysis-exs">' + ex + '</ol>' : '') +
        kws +
      '</div>' +
    '</details>';
  }

  function resumosPanelHTML(k) {
    var books = summariesForTrack(k);
    var analyses = analysesForTrack(k);
    var pdfs = booksForTrack(k);
    var srcs = sourcesForTrack(k);
    var html = '<div class="rg-panel-head">' +
      '<h2 class="rg-section-title">Resumos e fontes de ' + esc(TRACK_INFO[k].name) + '</h2>' +
      '<p class="rg-muted">Tudo aqui é desta matéria. Resumos de livros, análises, PDFs externos e fontes para consulta.</p>' +
      '</div>';
    if (k === "networks") {
      html += '<p class="rg-note">Redes ainda não tem resumos capítulo a capítulo nem análises de livros. As leituras abaixo são fontes externas (RFCs, guia de administração de rede e referências), identificadas como fontes — não como resumos.</p>';
    } else if (!books.length && !analyses.length && !pdfs.length && !srcs.length) {
      html += '<div class="rg-empty-inline rg-empty-honest"><p>Esta matéria ainda não tem resumos, livros ou fontes próprios.</p><p class="rg-small rg-muted">O conteúdo dela está nas aulas, nos exercícios e nos laboratórios.</p></div>';
      return html;
    } else if (!books.length && !analyses.length) {
      html += '<p class="rg-note">Ainda não há resumos capítulo a capítulo nem análises desta matéria; as leituras abaixo são fontes externas.</p>';
    }
    if (books.length) {
      html += '<section class="rg-res-section"><h3 class="rg-sub-title">Resumos de livros</h3>' +
        '<ul class="rg-res-list">' + books.map(function (b) {
          return '<li class="rg-res-row">' +
            '<div class="rg-res-main"><p class="rg-res-title">' + esc(b.title || b.slug) + '</p>' +
            '<p class="rg-small rg-muted">' + esc(b.author || "") + ' · ' + ((b.chapters || []).length) + ' capítulos</p></div>' +
            '<a class="rg-btn rg-btn-small rg-btn-ghost" href="' + hrefSummary(k, b.slug) + '">Ler resumos</a>' +
          '</li>';
        }).join("") + '</ul></section>';
    }
    if (analyses.length) {
      html += '<section class="rg-res-section"><h3 class="rg-sub-title">Análises de livros</h3>' +
        analyses.map(analysisHTML).join("") + '</section>';
    }
    if (pdfs.length) {
      html += '<section class="rg-res-section"><h3 class="rg-sub-title">Livros em PDF (fontes externas)</h3>' +
        '<p class="rg-small rg-muted">Os links abrem em uma nova aba no site de origem.</p>' +
        '<ul class="rg-res-list">' + pdfs.map(function (b) {
          return '<li class="rg-res-row">' +
            '<div class="rg-res-main"><p class="rg-res-title">' + esc(b.title || "") + '</p>' +
            '<p class="rg-small rg-muted">' + esc(b.author || "") + (b.level ? ' · ' + esc(b.level) : '') + (b.license ? ' · ' + esc(b.license) : '') + '</p></div>' +
            (b.url ? '<a class="rg-btn rg-btn-small rg-btn-ghost" href="' + esc(b.url) + '" target="_blank" rel="noopener">Abrir PDF ↗</a>' : '<span class="rg-small rg-muted">Sem link</span>') +
          '</li>';
        }).join("") + '</ul></section>';
    }
    if (srcs.length) {
      html += '<details class="rg-sources"><summary>Fontes e leituras (' + srcs.length + ')</summary>' + resourceListHTML(srcs) + '</details>';
    }
    return html;
  }

  /* ---------- aba Projetos: 12 únicos, sem códigos internos ---------- */

  function projectsPanelHTML(k) {
    var ps = projectsForTrack(k);
    var ev = portfolioEvidence();
    var head = '<div class="rg-panel-head">' +
      '<h2 class="rg-section-title">Projetos de ' + esc(TRACK_INFO[k].name) + '</h2>' +
      (ps.length ? '<p class="rg-muted">' + ps.length + (ps.length === 1 ? ' projeto desta matéria' : ' projetos desta matéria') + '. Marque os itens do checklist conforme concluir; o progresso fica salvo neste navegador.</p>' : '') +
      '</div>';
    if (!ps.length) {
      return head + '<div class="rg-empty-inline rg-empty-honest"><p>Esta matéria ainda não tem projeto próprio.</p><p class="rg-small rg-muted">Continue pelas aulas, exercícios e resumos — o conteúdo da matéria está todo nas outras abas.</p></div>';
    }
    var st = getState();
    var labDone = Array.isArray(st.labDone) ? st.labDone : [];
    var evHtml = ev.length ? '<details class="rg-evidence-criteria"><summary>Critérios de evidência para todos os projetos</summary><ul>' +
      ev.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul></details>' : '';
    var cards = ps.map(function (p) {
      var checkedCount = 0;
      var items = p.items.map(function (it, j) {
        var key = "proj" + p.idx + "-" + j;
        var on = labDone.indexOf(key) !== -1;
        if (on) checkedCount++;
        return '<li><label class="rg-check"><input type="checkbox" data-act="toggle-project" data-idx="' + p.idx + '" data-j="' + j + '"' + (on ? ' checked' : '') + '><span>' + esc(it) + '</span></label></li>';
      }).join("");
      return '<article class="rg-project" data-project="' + p.idx + '">' +
        '<p class="rg-kicker">Projeto · ' + esc(p.tier) + '</p>' +
        '<h3 class="rg-project-title">' + esc(p.title) + '</h3>' +
        '<p class="rg-muted">' + esc(p.desc) + '</p>' +
        '<h4 class="rg-sub-title">Checklist de entrega</h4>' +
        '<ul class="rg-checklist">' + items + '</ul>' +
        '<p class="rg-small rg-muted" id="projProg-' + p.idx + '">' + checkedCount + ' de ' + p.items.length + ' itens concluídos</p>' +
        '</article>';
    }).join("");
    return head + evHtml + '<div class="rg-project-grid">' + cards + '</div>';
  }

  /* ---------- leitor próprio de resumos (rota real por livro/capítulo) ---------- */

  function chapterDisplayTitle(ch) {
    var raw = String(ch && ch.title != null ? ch.title : "").replace(/_/g, " ").replace(/\s+/g, " ").trim();
    var n = ch && ch.n != null ? ch.n : "";
    var t = chapterPrettyTitle(raw, n);
    var stripped = t.replace(/^Cap[ií]tulo\s+\d+\s*(?:—|–|-|:)\s*/i, "").trim();
    if (!stripped || /^Cap[ií]tulo\s+\d+$/i.test(stripped)) return "Resumo do capítulo";
    return stripped;
  }

  function renderSummaryPage(r) {
    var k = r.track;
    var book = summaryBookBySlug(k, r.slug);
    if (!book) {
      return notFoundHTML("Resumo não encontrado", "Este resumo não pertence a " + TRACK_INFO[k].name + " ou não existe.", "Ver resumos de " + TRACK_INFO[k].name, hrefSubject(k, "resumos"));
    }
    var chapters = Array.isArray(book.chapters) ? book.chapters : [];
    var crumbs = '<nav class="rg-breadcrumb" aria-label="Você está em">' +
      '<a href="' + hrefSubject(k, "resumos") + '">Resumos de ' + esc(TRACK_INFO[k].name) + '</a><span aria-hidden="true">/</span>' +
      (r.capId ? '<a href="' + hrefSummary(k, r.slug) + '">' + esc(book.title) + '</a>' : '<span>' + esc(book.title) + '</span>') +
      '</nav>';
    if (!r.capId) {
      return '<div class="rg-reader-page" data-summary-book="' + esc(r.slug) + '">' + crumbs +
        '<header class="rg-reader-head">' +
          '<p class="rg-kicker">Resumo · ' + esc(TRACK_INFO[k].name) + '</p>' +
          '<h1 class="rg-h1">' + esc(book.title || r.slug) + '</h1>' +
          '<p class="rg-lead">' + esc(book.author || "") + ' · ' + chapters.length + ' capítulos</p>' +
        '</header>' +
        '<ol class="rg-chapters">' + chapters.map(function (ch) {
          return '<li><a class="rg-chapter-link" href="' + hrefSummary(k, r.slug, ch.id) + '">' +
            '<span class="rg-chapter-num">Capítulo ' + esc(ch.n || "") + '</span>' +
            '<span class="rg-chapter-title">' + esc(chapterDisplayTitle(ch)) + '</span>' +
            '<span class="rg-chapter-go" aria-hidden="true">→</span></a></li>';
        }).join("") + '</ol>' +
      '</div>';
    }
    var ch = null;
    for (var i = 0; i < chapters.length; i++) if (chapters[i].id === r.capId) { ch = chapters[i]; break; }
    if (!ch) {
      return notFoundHTML("Capítulo não encontrado", "Este capítulo não existe neste livro.", "Voltar ao livro", hrefSummary(k, r.slug));
    }
    var BS = root.BooksSummariesIndex;
    var prev = null, next = null;
    try {
      if (BS && typeof BS.sibling === "function") {
        prev = BS.sibling(ch.id, -1);
        next = BS.sibling(ch.id, 1);
      }
    } catch (e) {}
    var navTop = '<nav class="rg-chapter-nav" aria-label="Capítulos do livro">' +
      (prev ? '<a class="rg-chapter-prev" href="' + hrefSummary(k, r.slug, prev.id) + '">← ' + esc(chapterDisplayTitle(prev)) + '</a>' : '<span></span>') +
      (next ? '<a class="rg-chapter-next" href="' + hrefSummary(k, r.slug, next.id) + '">' + esc(chapterDisplayTitle(next)) + ' →</a>' : '<span></span>') +
      '</nav>';
    return '<div class="rg-reader-page" data-summary-book="' + esc(r.slug) + '" data-summary-chapter="' + esc(ch.id) + '">' + crumbs +
      '<header class="rg-reader-head">' +
        '<p class="rg-kicker">Capítulo ' + esc(ch.n || "") + ' · ' + esc(book.title || r.slug) + '</p>' +
        '<h1 class="rg-h1">' + esc(chapterDisplayTitle(ch)) + '</h1>' +
        '<p class="rg-lead">' + esc(book.author || "") + '</p>' +
      '</header>' +
      navTop +
      '<article id="summaryReaderBody" class="rg-reader-body prose" aria-live="polite"><p class="rg-muted">Carregando resumo…</p></article>' +
      navTop +
      '<p class="rg-reader-back"><a class="rg-btn rg-btn-ghost" href="' + hrefSummary(k, r.slug) + '">← Todos os capítulos de ' + esc(book.title || "") + '</a></p>' +
      '</div>';
  }

  function loadSummaryChapter(k, slug, capId) {
    var token = ++state.summaryToken;
    var BS = root.BooksSummariesIndex;
    if (!BS || typeof BS.load !== "function") {
      var b0 = $("summaryReaderBody");
      if (b0) b0.innerHTML = '<p class="rg-error-text">O leitor de resumos não está disponível neste carregamento.</p>';
      return;
    }
    BS.load(capId).then(function (md) {
      if (token !== state.summaryToken) return;
      var current = parseHash();
      if (current.name !== "summary" || current.capId !== capId) return;
      var el = $("summaryReaderBody");
      if (!el) return;
      var out;
      try {
        out = (root.SummariesPage && typeof root.SummariesPage.markdownToHTML === "function")
          ? root.SummariesPage.markdownToHTML(md)
          : '<pre>' + esc(md) + '</pre>';
      } catch (e) {
        out = '<pre>' + esc(md) + '</pre>';
      }
      el.innerHTML = out;
    }).catch(function () {
      if (token !== state.summaryToken) return;
      var el2 = $("summaryReaderBody");
      if (!el2) return;
      el2.innerHTML = '<div class="rg-error"><p><b>Não foi possível abrir este capítulo.</b></p>' +
        '<p class="rg-small rg-muted">Verifique a conexão e tente novamente.</p>' +
        '<button type="button" class="rg-btn rg-btn-ghost rg-btn-small" data-act="retry-summary" data-track="' + esc(k) + '" data-slug="' + esc(slug) + '" data-cap="' + esc(capId) + '">Tentar novamente</button></div>';
    });
  }

  /* ---------- aula imersiva (coluna de leitura, passos numerados) ---------- */

  function activeLesson() {
    return root.currentLesson || null;
  }

  function lessonStatusData(l) {
    var s = getState();
    var a = (s.assessments && s.assessments[l.id]) || {};
    return {
      done: isDone(l.id),
      declared: Array.isArray(s.declared) && s.declared.indexOf(l.id) !== -1,
      best: Number(a.best) || 0,
      attempts: Number(a.attempts) || 0,
      feyn: String((s.feynman && s.feynman[l.id]) || ""),
      feynLen: String((s.feynman && s.feynman[l.id]) || "").trim().length
    };
  }

  function stripTags(html) {
    return String(html == null ? "" : html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function buildLessonSteps(l) {
    var steps = [];
    if (Array.isArray(l.genesis) && l.genesis.length) {
      l.genesis.forEach(function (g) {
        var txt = esc(g.text || "").replace(/\n/g, "<br>");
        steps.push({ label: g.label || "Passo", html: '<p>' + txt + '</p>' });
      });
      var errs = (Array.isArray(l.errors) ? l.errors : []).map(function (e) { return '<li>' + esc(e) + '</li>'; }).join("") || '<li>Não há erros registrados para esta aula.</li>';
      steps.push({
        label: "Erros comuns e laboratório",
        html: '<h3>Erros comuns</h3><ul>' + errs + '</ul>' +
          (l.lab ? '<div class="rg-callout"><p class="rg-callout-title">Mini-laboratório</p><p>' + esc(l.lab) + '</p></div>' : '') +
          (l.reference ? '<p class="rg-small rg-muted">' + esc(l.reference) + '</p>' : '')
      });
    } else {
      steps.push({ label: "Intuição", html: '<p>' + (l.intuition || "") + '</p>' });
      steps.push({ label: "Explicação", html: '<p>' + (l.explain || "") + '</p>' });
      steps.push({
        label: "Exemplos resolvidos",
        html: (Array.isArray(l.examples) && l.examples.length)
          ? l.examples.map(function (e, i) {
              return '<div class="rg-callout"><p class="rg-callout-title">Exemplo ' + (i + 1) + ': ' + (e && e[0] ? e[0] : "") + '</p><p>' + (e && e[1] ? e[1] : "") + '</p></div>';
            }).join("")
          : '<p class="rg-muted">Sem exemplos registrados nesta aula.</p>'
      });
      steps.push({
        label: "Erros comuns",
        html: '<ul>' + ((Array.isArray(l.errors) ? l.errors : []).map(function (e) { return '<li>' + e + '</li>'; }).join("") || '<li>Sem erros registrados nesta aula.</li>') + '</ul>'
      });
      steps.push({ label: "Mini-laboratório", html: '<div class="rg-callout">' + (l.lab || "") + '</div>' });
      steps.push({ label: "Referência", html: '<p>' + (l.reference || "") + '</p>' });
    }
    return steps;
  }

  function deepDiveHTML(l) {
    var parts = [];
    if (l.derivation) parts.push('<h3>Por que funciona</h3><p>' + esc(l.derivation).replace(/\n/g, "<br>") + '</p>');
    if (Array.isArray(l.workedExamples) && l.workedExamples.length) {
      parts.push('<h3>Exemplos resolvidos</h3>' + l.workedExamples.map(function (e, i) {
        return '<div class="rg-callout"><p class="rg-callout-title">Exemplo ' + (i + 1) + '</p><p>' + esc(String(e)).replace(/\n/g, "<br>") + '</p></div>';
      }).join(""));
    }
    if (Array.isArray(l.recallQuestions) && l.recallQuestions.length) parts.push('<h3>Perguntas de recordação</h3><ul>' + l.recallQuestions.map(function (q) { return '<li>' + esc(String(q)) + '</li>'; }).join("") + '</ul>');
    if (Array.isArray(l.masteryCriteria) && l.masteryCriteria.length) parts.push('<h3>Critérios de domínio</h3><ul>' + l.masteryCriteria.map(function (q) { return '<li>' + esc(String(q)) + '</li>'; }).join("") + '</ul>');
    if (Array.isArray(l.mustKnowCommands) && l.mustKnowCommands.length) parts.push('<h3>Comandos para memorizar</h3><p>' + l.mustKnowCommands.map(function (c) { return '<code>' + esc(String(c)) + '</code>'; }).join(" ") + '</p>');
    if (Array.isArray(l.pitfalls) && l.pitfalls.length) parts.push('<h3>Armadilhas comuns</h3><ul>' + l.pitfalls.map(function (q) { return '<li>' + esc(String(q)) + '</li>'; }).join("") + '</ul>');
    if (Array.isArray(l.tdahTips) && l.tdahTips.length) parts.push('<h3>Dicas de foco</h3><ul>' + l.tdahTips.map(function (q) { return '<li>' + esc(String(q)) + '</li>'; }).join("") + '</ul>');
    if (Array.isArray(l.tags) && l.tags.length) parts.push('<p class="rg-small rg-muted">Temas: ' + esc(l.tags.join(", ")) + (l.estimatedEffort ? ' · esforço estimado: ' + esc(l.estimatedEffort) + ' min' : '') + '</p>');
    if (!parts.length) return "";
    return '<details class="rg-deep"><summary>Aprofundamento (opcional)</summary><div class="rg-deep-body">' + parts.join("") + '</div></details>';
  }

  function renderLessonPage(r) {
    var l = lessonById(r.lessonId);
    if (!l || l.track !== r.track) {
      return notFoundHTML("Aula não encontrada", "Esta aula não pertence a " + TRACK_INFO[r.track].name + " ou não existe.", "Ver aulas de " + TRACK_INFO[r.track].name, hrefSubject(r.track));
    }
    var k = l.track;
    var info = TRACK_INFO[k];
    var ls = trackLessons(k);
    var pos = -1;
    for (var i = 0; i < ls.length; i++) if (ls[i].id === l.id) { pos = i; break; }
    var prevL = pos > 0 ? ls[pos - 1] : null;
    var nextL = pos >= 0 && pos < ls.length - 1 ? ls[pos + 1] : null;
    var steps = buildLessonSteps(l);
    var totalSteps = steps.length + 2;
    var exNum = steps.length + 1;
    var feynNum = steps.length + 2;
    var st = lessonStatusData(l);

    root._lessonShuffles = root._lessonShuffles || {};
    var shuffled = (Array.isArray(l.exercises) ? l.exercises : []).map(function (q, idx) {
      var sq;
      try {
        sq = root.Exercises ? root.Exercises.shuffle(q, l.id + "|lesson|" + idx) : { question: q[0], options: q.slice(1), correctIndex: 0 };
      } catch (e) { sq = { question: q[0], options: q.slice(1), correctIndex: 0 }; }
      root._lessonShuffles[l.id + "|" + idx] = sq;
      return sq;
    });

    var rail = '<aside class="rg-lesson-rail" aria-label="Passos da aula">' +
      '<p class="rg-rail-title">Nesta aula</p>' +
      '<ol class="rg-rail-list">' +
      steps.map(function (s, idx) {
        var n = idx + 1;
        return '<li><button type="button" class="rg-rail-link" data-act="scroll-to" data-target="lesson-step-' + n + '"><span class="rg-rail-num">' + n + '</span><span>' + esc(s.label) + '</span></button></li>';
      }).join("") +
      '<li><button type="button" class="rg-rail-link" data-act="scroll-to" data-target="lesson-step-exercises"><span class="rg-rail-num">' + exNum + '</span><span>Exercícios</span></button></li>' +
      '<li><button type="button" class="rg-rail-link" data-act="scroll-to" data-target="lesson-step-feynman"><span class="rg-rail-num">' + feynNum + '</span><span>Explique com suas palavras</span></button></li>' +
      '</ol>' +
      '<p class="rg-rail-progress">Aula ' + (pos + 1) + ' de ' + ls.length + ' · ' + totalSteps + ' passos</p>' +
      '</aside>';

    var stepsHtml = steps.map(function (s, idx) {
      var n = idx + 1;
      return '<section class="rg-lesson-step" id="lesson-step-' + n + '" data-step="' + n + '">' +
        '<p class="rg-step-kicker">Passo ' + n + ' de ' + totalSteps + '</p>' +
        '<h2 class="rg-h2">' + n + '. ' + esc(s.label) + '</h2>' + s.html + '</section>';
    }).join("");

    var exHtml = '<section class="rg-lesson-step rg-exercises" id="lesson-step-exercises">' +
      '<p class="rg-step-kicker">Passo ' + exNum + ' de ' + totalSteps + '</p>' +
      '<h2 class="rg-h2">' + exNum + '. Exercícios</h2>' +
      '<p class="rg-muted">10 questões objetivas. Responda antes de revelar; as questões erradas entram na sua revisão.</p>' +
      '<div id="exerciseList" class="rg-question-list">' +
      shuffled.map(function (sq, qi) {
        return '<fieldset class="rg-q" id="q-' + qi + '">' +
          '<legend><span class="rg-q-num">' + (qi + 1) + '</span><span>' + esc(sq.question) + '</span></legend>' +
          '<div class="rg-options">' + sq.options.map(function (opt, oi) {
            return '<label class="rg-option"><input type="radio" name="q' + qi + '" value="' + oi + '"><span>' + esc(opt) + '</span></label>';
          }).join("") + '</div>' +
          '<div class="feedback" id="fb-' + qi + '" aria-live="polite"></div>' +
        '</fieldset>';
      }).join("") +
      '</div>' +
      '<div class="rg-ex-actions">' +
        '<button type="button" class="rg-btn rg-btn-primary" data-act="grade-lesson">Corrigir exercícios</button>' +
        '<button type="button" class="rg-btn rg-btn-ghost" data-act="reveal-answers">Revelar soluções</button>' +
      '</div>' +
      '<div id="scoreBox" aria-live="polite"></div>' +
      '</section>';

    var feynHtml = '<section class="rg-lesson-step rg-feynman" id="lesson-step-feynman">' +
      '<p class="rg-step-kicker">Passo ' + feynNum + ' de ' + totalSteps + '</p>' +
      '<h2 class="rg-h2">' + feynNum + '. Explique com suas palavras</h2>' +
      '<p class="rg-muted">Explique o conceito principal como se estivesse ensinando alguém que está começando.</p>' +
      '<label class="rg-field-label" for="feynmanText">Sua explicação</label>' +
      '<textarea class="field rg-feynman-text" id="feynmanText" rows="6" placeholder="Escreva com suas próprias palavras...">' + esc(st.feyn) + '</textarea>' +
      '<p class="rg-small rg-muted"><span id="feynmanCount">' + st.feynLen + '</span> caracteres (mínimo 30) · <span id="feynmanStatus">Salvo automaticamente</span></p>' +
      '<div class="rg-ex-actions"><button type="button" class="rg-btn rg-btn-ghost rg-btn-small" data-act="save-feynman" data-lesson="' + esc(l.id) + '">Salvar explicação</button></div>' +
      '</section>';

    var completeHtml = '<section class="rg-lesson-step rg-complete" id="lesson-complete-card">' +
      '<h2 class="rg-h2">Concluir esta aula</h2>' +
      (st.done
        ? '<p class="rg-done-note"><span class="rg-badge rg-badge-done">Concluída</span> Você já concluiu esta aula. Pode revisar o conteúdo quando quiser.</p>' +
          '<div id="lessonCompleteFeedback" class="lesson-complete-feedback is-done" role="status" aria-live="polite">Aula concluída. Bom trabalho!</div>' +
          '<button type="button" id="btnCompleteLesson" class="rg-btn rg-btn-primary" disabled>Aula concluída</button>'
        : '<p class="rg-rule-intro">Uma única regra para concluir: <b>acertar pelo menos 8 das 10 questões</b> e <b>escrever uma explicação com 30 caracteres ou mais</b>.</p>' +
          '<ul class="rg-rule-list">' +
            '<li id="ruleGrade" class="' + (st.best >= 8 ? 'is-ok' : '') + '">Questões: melhor resultado ' + st.best + '/10 (mínimo 8)</li>' +
            '<li id="ruleFeynman" class="' + (st.feynLen >= 30 ? 'is-ok' : '') + '">Explicação: ' + st.feynLen + ' caracteres (mínimo 30)</li>' +
          '</ul>' +
          '<div id="lessonCompleteFeedback" class="lesson-complete-feedback" role="status" aria-live="polite"></div>' +
          '<button type="button" id="btnCompleteLesson" class="rg-btn rg-btn-primary" data-act="complete-lesson" data-lesson="' + esc(l.id) + '">Marcar aula como concluída</button>') +
      '</section>';

    var statusBadge = st.done ? '<span class="rg-badge rg-badge-done">Concluída</span>' : (st.declared ? '<span class="rg-badge rg-badge-soft">Em estudo</span>' : '<span class="rg-badge rg-badge-soft">Não iniciada</span>');

    var prevNext = '<nav class="rg-lesson-nav" id="lessonPrevNext" aria-label="Navegação entre aulas de ' + esc(info.name) + '">' +
      (prevL
        ? '<a class="rg-btn rg-btn-ghost rg-prev" href="' + hrefLesson(k, prevL.id) + '" data-nav-prev="' + esc(prevL.id) + '">← Anterior: ' + esc(prevL.title) + '</a>'
        : '<a class="rg-btn rg-btn-ghost rg-prev" href="' + hrefSubject(k) + '" data-nav-prev="">← Início da matéria</a>') +
      (nextL
        ? '<a class="rg-btn rg-btn-primary rg-next" href="' + hrefLesson(k, nextL.id) + '" data-nav-next="' + esc(nextL.id) + '">Próxima: ' + esc(nextL.title) + ' →</a>'
        : '<a class="rg-btn rg-btn-primary rg-next" href="' + hrefSubject(k) + '" data-nav-next="">Voltar à matéria</a>') +
      '</nav>';

    return '<div class="rg-lesson-page" data-lesson-id="' + esc(l.id) + '" data-track="' + esc(k) + '">' +
      '<div class="rg-lesson-top"><a class="rg-exit" href="' + hrefSubject(k) + '">← Sair da aula</a>' +
      '<span class="rg-lesson-context">' + esc(info.name) + ' · ' + esc(moduleOfLesson(l)) + '</span></div>' +
      '<div class="rg-lesson-layout">' +
        rail +
        '<article class="rg-lesson-sheet">' +
          '<header class="rg-lesson-head">' +
            '<p class="rg-kicker">' + esc(moduleOfLesson(l)) + '</p>' +
            '<h1 class="rg-h1">' + esc(l.title) + '</h1>' +
            (l.objective ? '<p class="rg-lead">' + esc(l.objective) + '</p>' : '') +
            '<p class="rg-lesson-meta">' + statusBadge + ' <span>Aula ' + (pos + 1) + ' de ' + ls.length + ' em ' + esc(info.name) + '</span> <span>· ' + totalSteps + ' passos</span></p>' +
            (l.prereq ? '<p class="rg-small rg-muted"><b>Pré-requisito:</b> ' + esc(l.prereq) + '</p>' : '') +
          '</header>' +
          stepsHtml +
          deepDiveHTML(l) +
          exHtml +
          feynHtml +
          completeHtml +
          prevNext +
        '</article>' +
      '</div>' +
      '</div>';
  }

  function updateLessonRuleUI(l) {
    if (!l) return;
    var st = lessonStatusData(l);
    var g = $("ruleGrade"), f = $("ruleFeynman");
    if (g) { g.textContent = "Questões: melhor resultado " + st.best + "/10 (mínimo 8)"; g.classList.toggle("is-ok", st.best >= 8); }
    if (f) { f.textContent = "Explicação: " + st.feynLen + " caracteres (mínimo 30)"; f.classList.toggle("is-ok", st.feynLen >= 30); }
    var fc = $("feynmanCount");
    if (fc) fc.textContent = String(st.feynLen);
  }
  if (typeof window !== "undefined" && window.__forgeReorgHook !== "1") window.__forgeReorgHook = "1";

  function gradeLessonNow() {
    var l = activeLesson();
    if (!l || !Array.isArray(l.exercises)) return;
    var s = ST.get();
    var score = 0;
    l.exercises.forEach(function (q, i) {
      var sel = doc.querySelector('input[name="q' + i + '"]:checked');
      var fb = $("fb-" + i);
      var sq = (root._lessonShuffles || {})[l.id + "|" + i] || { question: q[0], options: q.slice(1), correctIndex: 0 };
      var correctText = sq.options[sq.correctIndex];
      if (!fb) return;
      if (!sel) {
        fb.textContent = "Não respondida. Resposta correta: " + correctText;
        fb.className = "feedback muted";
        return;
      }
      var ok = Number(sel.value) === sq.correctIndex;
      if (ok) {
        score++;
        fb.textContent = "Correto. " + correctText;
        fb.className = "feedback good";
      } else {
        fb.textContent = "Ainda não. Resposta esperada: " + correctText + ". Revise a explicação.";
        fb.className = "feedback bad";
        try { ST.addMistake(l.id, l.track, q[0], correctText); } catch (e) {}
      }
    });
    if (!s.assessments || typeof s.assessments !== "object") s.assessments = {};
    var rec = s.assessments[l.id] || { best: 0, attempts: 0, lastAt: null };
    rec.attempts = (Number(rec.attempts) || 0) + 1;
    rec.best = Math.max(Number(rec.best) || 0, score);
    rec.lastAt = new Date().toISOString();
    s.assessments[l.id] = rec;
    var box = $("scoreBox");
    if (box) {
      box.innerHTML = '<div class="rg-result"><p class="rg-result-title">Resultado: ' + score + '/10</p>' +
        '<p>' + (score >= 8 ? "Bom domínio inicial. Agora explique o raciocínio sem consultar o texto." : "Revise os conceitos e tente novamente.") + '</p>' +
        '<p class="rg-small rg-muted">Melhor resultado nesta aula: ' + rec.best + '/10 · ' + rec.attempts + (rec.attempts === 1 ? ' tentativa registrada.' : ' tentativas registradas.') + '</p></div>';
    }
    try { ST.save(); } catch (e) {}
    try {
      var already = (s.xpLog || []).some(function (x) { return String(x.reason).startsWith("Exercícios") && String(x.reason).indexOf(l.id) !== -1; });
      if (score >= 8 && !already && ST.awardXP) {
        var res = ST.awardXP(40, "Exercícios " + score + "/10 sem consulta em " + l.id);
        notify(res && res.leveledUp ? "+40 XP · Nível " + res.level + " alcançado." : "+40 XP por domínio ≥ 80%.");
      }
    } catch (e) {}
    updateLessonRuleUI(l);
  }

  function revealAnswersNow() {
    var l = activeLesson();
    if (!l || !Array.isArray(l.exercises)) return;
    l.exercises.forEach(function (q, i) {
      var fb = $("fb-" + i);
      if (!fb) return;
      var sq = (root._lessonShuffles || {})[l.id + "|" + i] || { question: q[0], options: q.slice(1), correctIndex: 0 };
      fb.textContent = "Resposta correta: " + sq.options[sq.correctIndex];
      fb.className = "feedback muted";
    });
  }

  function completeLessonNow(id) {
    var key = String(id || "");
    var s = ST.get();
    if (s.done.indexOf(key) === -1) {
      if (!Array.isArray(s.declared)) s.declared = [];
      if (!s.assessments || typeof s.assessments !== "object") s.assessments = {};
      if (!s.feynman || typeof s.feynman !== "object") s.feynman = {};
      var best = Number((s.assessments[key] || {}).best) || 0;
      var explanation = String(s.feynman[key] || "").trim();
      var missing = [];
      if (best < 8) missing.push("acertar pelo menos 8 das 10 questões (melhor resultado: " + best + "/10)");
      if (explanation.length < 30) missing.push("escrever a explicação com pelo menos 30 caracteres (atual: " + explanation.length + ")");
      if (missing.length) {
        if (s.declared.indexOf(key) === -1) s.declared.push(key);
        ST.save();
        var msg = "Ainda falta: " + missing.join(" e ") + ".";
        notify("Progresso salvo — veja o que falta para concluir.");
        var fb = $("lessonCompleteFeedback");
        if (fb) { fb.className = "lesson-complete-feedback is-warn"; fb.textContent = msg; }
        var btn = $("btnCompleteLesson");
        if (btn) btn.textContent = "Tentar concluir de novo";
        var l = activeLesson();
        if (l) updateLessonRuleUI(l);
        return;
      }
      s.done.push(key);
      if (s.done.length >= 1 && s.isFirstVisit === true && ST.finishOnboarding) {
        try { ST.finishOnboarding(); } catch (e) {}
      }
      s.declared = (s.declared || []).filter(function (x) { return x !== key; });
      try { if (ST.scheduleLessonReview) ST.scheduleLessonReview(key, { days: 1, source: "lesson-complete" }); } catch (e) {}
      ST.save();
      notify("Aula concluída! Próxima aula liberada.");
      renderNow();
      return;
    }
    var fb2 = $("lessonCompleteFeedback");
    if (fb2) { fb2.className = "lesson-complete-feedback is-done"; fb2.textContent = "Esta aula já está concluída. Você pode revisar quando quiser."; }
    notify("Esta aula já está concluída.");
  }

  function saveFeynmanNow(id) {
    var key = String(id || (activeLesson() ? activeLesson().id : ""));
    var ta = $("feynmanText");
    if (!key || !ta) return;
    var s = ST.get();
    if (!s.feynman || typeof s.feynman !== "object") s.feynman = {};
    s.feynman[key] = ta.value;
    ST.save();
    var l = lessonById(key);
    if (l) updateLessonRuleUI(l);
    var st = $("feynmanStatus");
    if (st) st.textContent = "Salvo";
    notify("Explicação salva.");
  }

  /* ---------- laboratório imersivo (uma tela, dentro da matéria) ---------- */

  function listHTML(items, ordered, cls) {
    var lis = listOf(items);
    if (!lis.length) return "";
    var tag = ordered ? "ol" : "ul";
    return "<" + tag + (cls ? ' class="' + cls + '"' : "") + ">" + lis.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</" + tag + ">";
  }

  function renderLabPage(r) {
    var k = r.track;
    var lab = labInTrack(k, r.labId);
    if (!lab) {
      return notFoundHTML("Laboratório não encontrado", "Este laboratório não pertence a " + TRACK_INFO[k].name + " ou não existe.", "Ver laboratórios de " + TRACK_INFO[k].name, hrefSubject(k, "labs"));
    }
    var s = getState();
    var evMap = (s.labEvidence && typeof s.labEvidence === "object" && !Array.isArray(s.labEvidence)) ? s.labEvidence : {};
    var ev = evMap[lab.id] || null;
    var evText = ev && typeof ev === "object" ? String(ev.text || "") : String(ev || "");
    var done = Array.isArray(s.labDone) && s.labDone.indexOf(lab.id) !== -1;
    var type = LAB_TYPE_LABEL[lab.executionType] || "Laboratório";
    var typeNote = LAB_TYPE_NOTE[lab.executionType] || "";
    var steps = listOf(lab.steps);
    var prereq = listOf(lab.prerequisites);
    var concepts = listOf(lab.concepts);
    var errors = listOf(lab.commonErrors);
    var reflection = listOf(lab.reflection);
    /* A rubrica de 0–2 em 5 dimensões é um esquema interno de correção (presente em
       todos os labs); não é critério acionável para quem está fazendo o lab. Some da tela. */
    var rubric = listOf(lab.rubric).filter(function (x) { return !/^(Rubrica 0|Cinco dimens[õo]es\b)/i.test(String(x).trim()); });
    var extensions = listOf(lab.extensions);
    var safety = String(lab.safety || "Não execute sem definir as regras de segurança.");

    var savedCard = evText
      ? '<div class="rg-evidence-saved"><p class="rg-small rg-muted">Evidência registrada em ' + esc(fmtDateTimeSP(ev && ev.at)) + '</p><p class="rg-evidence-text">' + esc(evText) + '</p></div>'
      : '<p class="rg-small rg-muted">Nenhuma evidência registrada ainda.</p>';

    var evidenceForm = '<section class="rg-lab-section rg-evidence" id="lab-evidence">' +
      '<h2 class="rg-h2">Evidência</h2>' +
      '<p class="rg-muted">O que entregar: ' + esc(String(lab.evidence || "Descreva o artefato produzido.")) + '</p>' +
      savedCard +
      '<label class="rg-field-label" for="labEvidenceText">Descreva o que você fez e cole o link do artefato (mínimo 20 caracteres)</label>' +
      '<textarea class="field" id="labEvidenceText" rows="5" placeholder="Ex.: criei o arquivo pedido, rodei o comando X e obtive Y. Link: ...">' + esc(evText) + '</textarea>' +
      '<p class="rg-small rg-muted"><span id="labEvidenceCount">' + evText.trim().length + '</span> caracteres</p>' +
      '<label class="rg-check" for="labEvidenceSafety"><input type="checkbox" id="labEvidenceSafety"><span>Confirmo que segui as regras de segurança e o tipo de execução declarado.</span></label>' +
      '<div id="labEvidenceFeedback" class="rg-feedback" role="alert"></div>' +
      '<button type="button" class="rg-btn rg-btn-primary" data-act="save-lab-evidence" data-lab="' + esc(lab.id) + '" data-track="' + esc(k) + '">' + (done ? "Atualizar evidência" : "Registrar evidência e concluir") + '</button>' +
      '</section>';

    var conclusion = '<section class="rg-lab-section rg-lab-conclusion" id="lab-conclusion">' +
      '<h2 class="rg-h2">Conclusão</h2>' +
      '<p class="rg-muted">' + (done ? "Laboratório concluído. Antes de seguir, consolide o que aprendeu:" : "Para concluir, registre a evidência acima. Antes de sair, consolide o que aprendeu:") + '</p>' +
      (reflection.length ? listHTML(reflection, false, "rg-reflection-list") : '<p>Explique em uma frase o que o resultado comprova e qual foi a maior dificuldade.</p>') +
      (rubric.length ? '<h3 class="rg-sub-title">Critérios de conclusão</h3>' + listHTML(rubric, false, "rg-criteria-list") : "") +
      ((errors.length || extensions.length)
        ? '<details class="rg-deep"><summary>Erros comuns e extensões</summary><div class="rg-deep-body">' +
            (errors.length ? '<h3>Erros comuns</h3>' + listHTML(errors, false) : "") +
            (extensions.length ? '<h3>Para ir além</h3>' + listHTML(extensions, false) : "") +
          '</div></details>'
        : "") +
      '</section>';

    var side = '<aside class="rg-lab-side" aria-label="Resumo do laboratório">' +
      '<div class="rg-side-card">' +
        '<p class="rg-kicker">Seu andamento</p>' +
        '<p class="rg-side-status">' + (done ? '<span class="rg-badge rg-badge-done">Laboratório concluído</span>' : '<span class="rg-badge rg-badge-soft">Evidência pendente</span>') + '</p>' +
        '<p class="rg-small rg-muted">Tipo: ' + esc(type) + ' · Nível: ' + esc(lab.level || "Base") + ' · ' + steps.length + ' passos</p>' +
        '<a class="rg-btn rg-btn-ghost rg-btn-small" href="' + hrefSubject(k, "labs") + '">← Todos os labs de ' + esc(TRACK_INFO[k].name) + '</a>' +
      '</div>' +
      (concepts.length ? '<div class="rg-side-card"><p class="rg-kicker">Conceitos</p><div class="rg-chip-row">' + concepts.map(function (c) { return '<span class="rg-chip">' + esc(c) + '</span>'; }).join("") + '</div></div>' : "") +
      (prereq.length ? '<div class="rg-side-card"><p class="rg-kicker">Pré-requisitos</p>' + listHTML(prereq, false, "rg-side-list") + '</div>' : "") +
      '</aside>';

    return '<div class="rg-lab-page" data-lab-id="' + esc(lab.id) + '" data-track="' + esc(k) + '">' +
      '<div class="rg-lesson-top"><a class="rg-exit" href="' + hrefSubject(k, "labs") + '">← Sair do laboratório</a>' +
      '<span class="rg-lesson-context">' + esc(TRACK_INFO[k].name) + ' · Laboratório</span></div>' +
      '<header class="rg-lab-head">' +
        '<p class="rg-kicker">Laboratório · ' + esc(TRACK_INFO[k].name) + '</p>' +
        '<h1 class="rg-h1">' + esc(prettyLabTitle(lab.title)) + '</h1>' +
        '<p class="rg-lead">' + esc(lab.objective || "") + '</p>' +
        '<p class="rg-lab-meta"><span class="rg-badge rg-badge-soft">' + esc(type) + '</span> <span class="rg-badge rg-badge-soft">Nível ' + esc(lab.level || "Base") + '</span>' + (done ? ' <span class="rg-badge rg-badge-done">Laboratório concluído</span>' : '') + '</p>' +
      '</header>' +
      '<div class="rg-lab-layout">' +
        '<div class="rg-lab-main">' +
          '<section class="rg-lab-section" id="lab-objective"><h2 class="rg-h2">Objetivo</h2><p>' + esc(lab.objective || "") + '</p>' + (typeNote ? '<p class="rg-small rg-muted">' + esc(typeNote) + '</p>' : '') + '</section>' +
          '<section class="rg-lab-section" id="lab-environment"><h2 class="rg-h2">Ambiente e ferramenta</h2><p>' + esc(lab.environment || "") + '</p>' +
            '<div class="rg-safety"><p class="rg-callout-title">Regras de segurança</p><p>' + esc(safety) + '</p></div>' +
          '</section>' +
          '<section class="rg-lab-section" id="lab-steps"><h2 class="rg-h2">Passos</h2>' + listHTML(steps, true, "rg-lab-steps") + '</section>' +
          (lab.expectedResult ? '<section class="rg-lab-section" id="lab-expected"><h2 class="rg-h2">Resultado esperado</h2><p>' + esc(lab.expectedResult) + '</p></section>' : "") +
          evidenceForm +
          conclusion +
        '</div>' +
        side +
      '</div>' +
      '</div>';
  }

  function saveLabEvidenceNow(labId) {
    var r = parseHash();
    if (r.name !== "lab") return;
    var lab = labInTrack(r.track, labId);
    if (!lab) return;
    var field = $("labEvidenceText"), check = $("labEvidenceSafety"), fb = $("labEvidenceFeedback");
    var val = field ? String(field.value || "").trim() : "";
    var msg = "";
    if (val.length < 20) msg = "Descreva a evidência com pelo menos 20 caracteres (texto e/ou link do artefato).";
    else if (!check || !check.checked) msg = "Confirme que a execução seguiu as regras de segurança antes de salvar.";
    if (msg) {
      if (fb) { fb.className = "rg-feedback is-error"; fb.textContent = msg; }
      if (field && field.focus) field.focus();
      return;
    }
    var s = ST.get();
    var ev = (s.labEvidence && typeof s.labEvidence === "object" && !Array.isArray(s.labEvidence)) ? s.labEvidence : {};
    ev[labId] = { text: val, at: new Date().toISOString(), safetyAccepted: true };
    s.labEvidence = ev;
    try { if (ST.toggleLab) ST.toggleLab(labId, true); } catch (e) {}
    try { if (ST.save) ST.save(s); } catch (e) {}
    renderNow();
    var fb2 = $("labEvidenceFeedback");
    if (fb2) { fb2.className = "rg-feedback is-ok"; fb2.textContent = "Evidência registrada. Laboratório concluído (+60 XP na primeira entrega)."; }
    notify("Evidência registrada. Laboratório concluído.");
  }

  /* ---------- revisão espaçada (fila real, sem métricas infladas) ---------- */

  function fmtDaySP(day) {
    var s = String(day || "");
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return fmtDateSP(s + "T12:00:00");
    return fmtDateSP(s || Date.now());
  }

  function startedTracksSet() {
    var set = {};
    TRACK_ORDER.forEach(function (k) { if (trackStats(k).done > 0) set[k] = true; });
    return set;
  }

  function reviewData(trackFilter) {
    var q = { items: [], total: 0, nextDue: null };
    try { if (ST && typeof ST.getReviewQueue === "function") q = ST.getReviewQueue() || q; } catch (e) {}
    var started = startedTracksSet();
    var raw = Array.isArray(q.items) ? q.items : [];
    var all = raw.filter(function (it) { return it && TRACK_INFO[it.track] && started[it.track]; });
    var items = trackFilter ? all.filter(function (it) { return it.track === trackFilter; }) : all;
    return { all: all, items: items, nextDue: q.nextDue || null, started: started };
  }

  function reviewKindLabel(kind) {
    return kind === "card" ? "Cartão de revisão" : kind === "mistake" ? "Erro para refazer" : "Revisão de aula";
  }

  function reviewRateButtonsHTML(kind) {
    var rates = kind === "card"
      ? [["again", "Errei"], ["good", "Bom"], ["easy", "Fácil"]]
      : [["again", "Errei"], ["hard", "Difícil"], ["good", "Bom"], ["easy", "Fácil"]];
    return '<div class="rg-rate-group" role="group" aria-label="Como você foi neste item?">' +
      rates.map(function (rr) {
        return '<button type="button" class="rg-btn ' + (rr[0] === "again" ? "rg-btn-ghost" : "rg-btn-primary") + '" data-act="review-rate" data-rating="' + rr[0] + '">' + rr[1] + '</button>';
      }).join("") + '</div>';
  }

  function renderReview(r) {
    var filter = r.track || "";
    state.lastReviewFilter = filter;
    var data = reviewData(filter);
    var items = data.items;
    var all = data.all;
    var countsByTrack = {};
    all.forEach(function (it) { countsByTrack[it.track] = (countsByTrack[it.track] || 0) + 1; });

    var head = pageHeadHTML({
      kicker: "Revisão",
      title: "Revisão espaçada",
      lead: "Tente lembrar antes de revelar. Depois de revelar, diga com sinceridade como você foi."
    });

    if (filter && !data.started[filter]) {
      return '<div class="rg-review" data-review-filter="' + esc(filter) + '">' + head +
        '<section class="rg-empty rg-empty-honest">' +
          '<h2 class="rg-h2">Você ainda não iniciou ' + esc(TRACK_INFO[filter].name) + '</h2>' +
          '<p class="rg-lead">A revisão desta matéria aparece depois que você conclui aulas e responde exercícios.</p>' +
          '<div class="rg-empty-actions">' +
            '<a class="rg-btn rg-btn-primary" href="' + hrefSubject(filter) + '">Ver ' + esc(TRACK_INFO[filter].name) + '</a>' +
            '<a class="rg-btn rg-btn-ghost" href="' + hrefReview() + '">Ver todas as matérias</a>' +
          '</div>' +
        '</section>' +
        '</div>';
    }

    var chips = '<nav class="rg-review-filters" aria-label="Filtrar revisão por matéria">' +
      '<a class="rg-chip-link' + (!filter ? ' is-active' : '') + '" href="' + hrefReview() + '"' + (!filter ? ' aria-current="page"' : '') + '>Todas <span class="rg-chip-count">' + all.length + '</span></a>';
    TRACK_ORDER.forEach(function (k) {
      if (!countsByTrack[k] && k !== filter) return;
      chips += '<a class="rg-chip-link' + (filter === k ? ' is-active' : '') + '" href="' + hrefReview(k) + '"' + (filter === k ? ' aria-current="page"' : '') + '>' +
        esc(TRACK_INFO[k].name) + ' <span class="rg-chip-count">' + (countsByTrack[k] || 0) + '</span></a>';
    });
    chips += '</nav>';

    if (!items.length) {
      var startedCount = Object.keys(data.started).length;
      if (startedCount === 0) {
        var first = firstLesson("mathfund") || firstPendingAny();
        return '<div class="rg-review" data-review-filter="' + esc(filter) + '">' + head +
          '<section class="rg-empty rg-empty-honest">' +
            '<h2 class="rg-h2">Você ainda não tem nada para revisar</h2>' +
            '<p class="rg-lead">A revisão aparece conforme você estuda: aulas concluídas, questões erradas e cartões entram na fila na data certa.</p>' +
            '<div class="rg-empty-actions">' +
              '<a class="rg-btn rg-btn-primary" href="' + (first ? hrefLesson(first.track, first.id) : hrefSubject("mathfund")) + '">Começar por Fundamentos de Matemática</a>' +
              '<a class="rg-btn rg-btn-ghost" href="' + hrefHome() + '">Ver as 13 matérias</a>' +
            '</div>' +
          '</section>' +
          '</div>';
      }
      var nextTxt = data.nextDue
        ? 'Próxima revisão prevista para ' + esc(fmtDaySP(data.nextDue)) + '.'
        : 'Quando houver erros ou aulas para revisar, eles aparecem aqui.';
      return '<div class="rg-review" data-review-filter="' + esc(filter) + '">' + head +
        chips +
        '<section class="rg-empty rg-empty-honest">' +
          '<h2 class="rg-h2">Nada vencido hoje' + (filter ? ' em ' + esc(TRACK_INFO[filter].name) : '') + '</h2>' +
          '<p class="rg-lead">' + nextTxt + '</p>' +
          '<div class="rg-empty-actions">' +
            '<a class="rg-btn rg-btn-primary" href="' + hrefContinue() + '">Continuar estudando</a>' +
            '<a class="rg-btn rg-btn-ghost" href="' + hrefHome() + '">Ver as 13 matérias</a>' +
          '</div>' +
        '</section>' +
        '</div>';
    }

    state.reviewIdx = Math.max(0, Math.min(Number(state.reviewIdx) || 0, items.length - 1));
    var idx = state.reviewIdx;
    root.reviewIndex = idx;
    try { reviewIndex = idx; } catch (e) {}
    var it = items[idx];
    var k = it.track;
    var info = TRACK_INFO[k];

    var bodyHtml;
    if (it.kind === "card") {
      bodyHtml = '<p class="rg-review-answer-text">' + esc((it.payload && it.payload.a) || "") + '</p>';
    } else if (it.kind === "mistake") {
      bodyHtml = '<p class="rg-review-answer-text">' + esc(it.answer || "") + '</p>' +
        (it.lessonId ? '<p class="rg-small"><a class="rg-link" href="' + hrefLesson(k, it.lessonId) + '">Abrir a aula de origem →</a></p>' : "");
    } else {
      var ll = lessonById(it.lessonId);
      bodyHtml = '<p class="rg-review-answer-text">' + esc(ll && ll.objective ? ll.objective : "Explique o objetivo principal desta aula em voz alta, sem consultar o texto.") + '</p>' +
        (ll ? '<p class="rg-small"><a class="rg-link" href="' + hrefLesson(ll.track, ll.id) + '">Abrir aula →</a></p>' : "");
    }
    var hint = it.kind === "card"
      ? "Pense na resposta antes de revelar."
      : it.kind === "mistake"
        ? "Tente refazer a questão e confira a resposta esperada."
        : "Explique o objetivo principal desta aula sem consultar o material.";

    var card = '<article class="rg-review-card" data-review-kind="' + esc(it.kind) + '" data-review-index="' + idx + '">' +
      '<div class="rg-review-card-top">' +
        '<p class="rg-kicker">' + esc(reviewKindLabel(it.kind)) + ' · ' + esc(info.name) + '</p>' +
        '<p class="rg-review-pos">Item ' + (idx + 1) + ' de ' + items.length + '</p>' +
      '</div>' +
      '<h2 class="rg-review-q">' + esc(it.title || "Item de revisão") + '</h2>' +
      '<p class="rg-muted">' + esc(hint) + '</p>' +
      (state.reviewRevealed
        ? '<div class="rg-review-answer" id="reviewAnswer"><p class="rg-kicker">Resposta</p>' + bodyHtml + '</div>' + reviewRateButtonsHTML(it.kind)
        : '<div class="rg-review-reveal"><button type="button" class="rg-btn rg-btn-primary rg-btn-lg" data-act="review-reveal">Revelar resposta</button></div>') +
      '<div class="rg-review-foot"><button type="button" class="rg-btn rg-btn-ghost rg-btn-small" data-act="review-skip">Pular por agora</button></div>' +
      '</article>';

    return '<div class="rg-review" data-review-filter="' + esc(filter) + '">' +
      head +
      '<div class="rg-review-bar">' +
        '<p class="rg-review-metric" aria-live="polite">' + items.length + (items.length === 1 ? ' item na fila' : ' itens na fila') + '</p>' +
      '</div>' +
      chips +
      card +
      '</div>';
  }

  /* ---------- Eu: progresso, backup, configurações e ferramentas ---------- */

  function euMoreToolsOpen() {
    try { return localStorage.getItem("forge.ui.moreToolsOpen") === "1"; } catch (e) { return false; }
  }

  function toolsGroupHTML(group) {
    return '<section class="rg-tools-group" aria-labelledby="rgToolGroup-' + norm(group.label).replace(/\s+/g, "-") + '">' +
      '<h3 class="rg-sub-title" id="rgToolGroup-' + norm(group.label).replace(/\s+/g, "-") + '">' + esc(group.label) + '</h3>' +
      '<ul class="rg-tool-list">' +
      group.tools.map(function (t) {
        return '<li><a class="rg-tool-link" href="' + hrefTool(t.key) + '" data-tool-link="' + esc(t.key) + '">' +
          '<span class="rg-tool-link-main"><span class="rg-tool-link-name">' + esc(t.name) + '</span>' +
          '<span class="rg-tool-link-desc">' + esc(t.desc) + '</span></span>' +
          '<span class="rg-tool-link-go" aria-hidden="true">→</span></a></li>';
      }).join("") +
      '</ul></section>';
  }

  function renderEu() {
    var s = getState();
    var doneTotal = totalDoneCount();
    var totalLessons = allLessons().length;
    var labs = allLabs();
    var labDone = Array.isArray(s.labDone) ? s.labDone : [];
    var labsDone = 0;
    labs.forEach(function (l) { if (labDone.indexOf(l.id) !== -1) labsDone++; });
    var hours = 0;
    var dl = (s.dayLog && typeof s.dayLog === "object") ? s.dayLog : {};
    Object.keys(dl).forEach(function (d) { hours += Number(dl[d]) || 0; });
    hours = Math.round(hours * 10) / 10;
    var mistakes = Array.isArray(s.mistakes) ? s.mistakes : [];
    var mistakesFixed = mistakes.filter(function (m) { return m && m.corrected; }).length;
    var xp = Number(s.xp) || 0;
    var lvl = Number(s.level) || 1;
    var theme = s.theme === "light" ? "light" : "dark";
    var fontScale = Math.max(13, Math.min(19, Number(ST.getSetting("fontScale")) || 15));
    var highContrast = Boolean(ST.getSetting("highContrast"));
    var weeklyGoal = Number(s.weeklyGoal) > 0 ? Number(s.weeklyGoal) : 7;

    var stats = '<section class="rg-eu-section" aria-labelledby="euProgressTitle">' +
      '<h2 class="rg-section-title" id="euProgressTitle">Progresso</h2>' +
      '<div class="rg-stat-grid">' +
        '<div class="rg-stat"><p class="rg-stat-num">' + doneTotal + '</p><p class="rg-stat-label">aulas concluídas de ' + totalLessons + '</p></div>' +
        '<div class="rg-stat"><p class="rg-stat-num">' + labsDone + '</p><p class="rg-stat-label">laboratórios entregues de ' + labs.length + '</p></div>' +
        '<div class="rg-stat"><p class="rg-stat-num">' + esc(hours) + ' h</p><p class="rg-stat-label">horas de estudo registradas</p></div>' +
        '<div class="rg-stat"><p class="rg-stat-num">' + mistakes.length + '</p><p class="rg-stat-label">erros no caderno (' + mistakesFixed + ' corrigidos)</p></div>' +
        '<div class="rg-stat"><p class="rg-stat-num">Nível ' + lvl + '</p><p class="rg-stat-label">' + xp + ' XP acumulados</p></div>' +
      '</div>' +
      progressBarHTML(doneTotal, totalLessons, "Progresso geral das aulas") +
      '<p class="rg-small rg-muted">' + pct(doneTotal, totalLessons) + '% das aulas concluídas em 13 matérias.</p>' +
      '<details class="rg-eu-details"><summary>Progresso por matéria</summary><ul class="rg-eu-track-list">' +
        TRACK_ORDER.map(function (k) {
          var ts = trackStats(k);
          var nl = labsForTrack(k).length;
          return '<li><a class="rg-eu-track-row" href="' + hrefSubject(k) + '">' +
            '<span class="rg-eu-track-name">' + esc(TRACK_INFO[k].name) + '</span>' +
            '<span class="rg-eu-track-bar">' + progressBarHTML(ts.done, ts.total, "Progresso em " + TRACK_INFO[k].name) + '</span>' +
            '<span class="rg-eu-track-num">' + ts.done + '/' + ts.total + ' aulas · ' + ts.pct + '%</span>' +
            '</a></li>';
        }).join("") +
      '</ul></details>' +
      '</section>';

    var backup = '<section class="rg-eu-section" aria-labelledby="euBackupTitle">' +
      '<h2 class="rg-section-title" id="euBackupTitle">Backup e dados</h2>' +
      '<p class="rg-muted">Seu progresso fica salvo apenas neste navegador. Exporte um arquivo de backup para guardar ou levar para outro computador.</p>' +
      '<div class="rg-eu-actions">' +
        '<button type="button" class="rg-btn rg-btn-primary" data-act="export-state">Exportar backup</button>' +
        '<label class="rg-btn rg-btn-ghost rg-file-label" for="importStateFile">Importar backup<input type="file" id="importStateFile" class="rg-file-input" accept="application/json,.json" data-act="import-state"></label>' +
      '</div>' +
      '<p id="euStatus" class="rg-small rg-feedback" role="status" aria-live="polite"></p>' +
      '</section>';

    var fontOpts = "";
    for (var fx = 13; fx <= 19; fx++) fontOpts += '<option value="' + fx + '"' + (fx === fontScale ? ' selected' : '') + '>' + fx + ' px</option>';

    var settings = '<section class="rg-eu-section" aria-labelledby="euSettingsTitle">' +
      '<h2 class="rg-section-title" id="euSettingsTitle">Configurações</h2>' +
      '<div class="rg-setting-row">' +
        '<div class="rg-setting-label"><p class="rg-setting-name" id="euThemeLabel">Tema</p><p class="rg-small rg-muted">Claro para ambientes iluminados, escuro para leitura à noite.</p></div>' +
        '<div class="rg-seg" role="group" aria-labelledby="euThemeLabel">' +
          '<button type="button" class="rg-seg-btn' + (theme === "light" ? " is-active" : "") + '" data-act="set-theme" data-theme-choice="light" aria-pressed="' + (theme === "light") + '">Claro</button>' +
          '<button type="button" class="rg-seg-btn' + (theme === "dark" ? " is-active" : "") + '" data-act="set-theme" data-theme-choice="dark" aria-pressed="' + (theme === "dark") + '">Escuro</button>' +
        '</div>' +
      '</div>' +
      '<div class="rg-setting-row">' +
        '<div class="rg-setting-label"><label class="rg-setting-name" for="euFontScale">Tamanho do texto</label><p class="rg-small rg-muted">Vale para todas as telas do Forge.</p></div>' +
        '<select id="euFontScale" class="rg-select" data-act="set-font">' + fontOpts + '</select>' +
      '</div>' +
      '<div class="rg-setting-row">' +
        '<div class="rg-setting-label"><label class="rg-setting-name" for="euHighContrast">Alto contraste</label><p class="rg-small rg-muted">Reforça bordas e contraste do texto.</p></div>' +
        '<label class="rg-switch"><input type="checkbox" id="euHighContrast" data-act="set-contrast"' + (highContrast ? ' checked' : '') + '><span>Ativado</span></label>' +
      '</div>' +
      '<div class="rg-setting-row">' +
        '<div class="rg-setting-label"><label class="rg-setting-name" for="euWeeklyGoal">Meta semanal de estudo (horas)</label><p class="rg-small rg-muted">Usada no seu plano de estudo.</p></div>' +
        '<div class="rg-inline-form"><input type="number" id="euWeeklyGoal" class="rg-input rg-input-sm" min="1" max="60" step="1" value="' + esc(weeklyGoal) + '" aria-label="Meta semanal em horas"><button type="button" class="rg-btn rg-btn-ghost rg-btn-small" data-act="save-goal">Salvar meta</button></div>' +
      '</div>' +
      '</section>';

    var tools = '<section class="rg-eu-section" aria-labelledby="euToolsTitle">' +
      '<h2 class="rg-section-title" id="euToolsTitle">Ferramentas</h2>' +
      '<p class="rg-muted">Dez ferramentas de apoio, agrupadas pelo que você quer fazer. Você também encontra todas pela busca (Ctrl+K).</p>' +
      TOOL_GROUPS.map(toolsGroupHTML).join("") +
      '<details class="rg-more-tools" id="moreTools"' + (euMoreToolsOpen() ? ' open' : '') + '>' +
        '<summary>Mais ferramentas — estudo complementar</summary>' +
        '<ul class="rg-tool-list rg-tool-list-compact">' +
          EXTRA_TRACKS.map(function (t) {
            return '<li><a class="rg-tool-link" href="' + hrefTrilha(t.key) + '" data-tool-link="trilha' + esc(t.key) + '">' +
              '<span class="rg-tool-link-main"><span class="rg-tool-link-name">' + esc(t.name) + '</span>' +
              '<span class="rg-tool-link-desc">' + esc(t.desc) + '</span></span>' +
              '<span class="rg-tool-link-go" aria-hidden="true">→</span></a></li>';
          }).join("") +
        '</ul>' +
      '</details>' +
      '</section>';

    return '<div class="rg-eu">' +
      pageHeadHTML({
        kicker: "Eu",
        title: "Seu progresso, seus dados",
        lead: "Tudo fica salvo neste navegador, sem conta e sem pagamento. Ajuste a leitura, exporte um backup ou abra uma ferramenta de apoio."
      }) +
      stats + backup + settings + tools +
      '</div>';
  }

  function saveGoalNow() {
    var inp = $("euWeeklyGoal");
    var v = Math.max(1, Math.min(60, Math.round(Number(inp && inp.value) || 7)));
    var s = ST.get();
    s.weeklyGoal = v;
    try { ST.save(); } catch (e) {}
    notify("Meta semanal salva: " + v + " h.");
    var st = $("euStatus");
    if (st) { st.className = "rg-small rg-feedback is-ok"; st.textContent = "Meta semanal salva: " + v + " horas."; }
  }

  function importBackupFile(file) {
    var st = $("euStatus");
    if (!file) return;
    if (!ST || typeof ST.import !== "function") {
      if (st) { st.className = "rg-small rg-feedback is-error"; st.textContent = "Importação indisponível neste carregamento."; }
      return;
    }
    if (st) { st.className = "rg-small rg-feedback"; st.textContent = "Importando backup…"; }
    Promise.resolve(ST.import(file)).then(function () {
      renderNow();
      var st2 = $("euStatus");
      if (st2) { st2.className = "rg-small rg-feedback is-ok"; st2.textContent = "Backup importado. Seu progresso foi restaurado."; }
      notify("Backup importado.");
    }).catch(function (err) {
      var st2 = $("euStatus");
      if (st2) { st2.className = "rg-small rg-feedback is-error"; st2.textContent = "Não foi possível importar: " + (err && err.message ? err.message : "arquivo inválido") + "."; }
    });
  }

  /* ---------- ferramentas em Eu (10) e estudo complementar ---------- */

  function generalRefsHTML() {
    var srcs = generalResources();
    var classics = classicAnalyses();
    var pdfs = generalBooks();
    var html = '<section class="rg-eu-section rg-general-refs" id="reorgGeneralRefs" aria-labelledby="rgGeneralRefsTitle">' +
      '<h2 class="rg-section-title" id="rgGeneralRefsTitle">Referências gerais</h2>' +
      '<p class="rg-muted">Materiais de apoio que não pertencem a uma única matéria: aprendizagem, foco, clássicos da literatura e leituras externas.</p>';
    if (classics.length) {
      html += '<h3 class="rg-sub-title">Análises de clássicos</h3>' + classics.map(analysisHTML).join("");
    }
    if (srcs.length) {
      html += '<details class="rg-sources"><summary>Fontes e leituras de apoio (' + srcs.length + ')</summary>' + resourceListHTML(srcs) + '</details>';
    }
    if (pdfs.length) {
      html += '<h3 class="rg-sub-title">Livros em PDF (fontes externas)</h3>' +
        '<ul class="rg-res-list">' + pdfs.map(function (b) {
          return '<li class="rg-res-row"><div class="rg-res-main"><p class="rg-res-title">' + esc(b.title || "") + '</p>' +
            '<p class="rg-small rg-muted">' + esc(b.author || "") + (b.level ? ' · ' + esc(b.level) : '') + (b.license ? ' · ' + esc(b.license) : '') + '</p></div>' +
            (b.url ? '<a class="rg-btn rg-btn-small rg-btn-ghost" href="' + esc(b.url) + '" target="_blank" rel="noopener">Abrir PDF ↗</a>' : '') + '</li>';
        }).join("") + '</ul>';
    }
    html += '</section>';
    return html;
  }

  function renderToolPage(r) {
    var tool = TOOL_MAP[r.tool];
    if (!tool) {
      return notFoundHTML("Ferramenta não encontrada", "Esta ferramenta não existe ou foi movida para outra área.", "Voltar para Eu", hrefEu());
    }
    return '<div class="rg-tool-page" data-tool="' + esc(tool.key) + '">' +
      '<div class="rg-lesson-top"><a class="rg-exit" href="' + hrefEu() + '">← Eu</a><span class="rg-lesson-context">Ferramenta · ' + esc(tool.group) + '</span></div>' +
      '<div id="reorgToolMount" class="rg-tool-mount"></div>' +
      (tool.key === "study" ? generalRefsHTML() : "") +
      '</div>';
  }

  var toolsPatched = false;
  function guardObject(obj) {
    if (!obj || typeof obj !== "object") return;
    Object.keys(obj).forEach(function (name) {
      var orig = obj[name];
      if (typeof orig !== "function" || orig.__rgGuarded) return;
      var wrapped = function () {
        var res = orig.apply(this, arguments);
        if (state.toolKey && !$("reorgToolMount")) renderNow();
        return res;
      };
      wrapped.__rgGuarded = true;
      try { obj[name] = wrapped; } catch (e) {}
    });
  }
  function patchTools() {
    if (toolsPatched) return;
    var F = root.Focus;
    var P = root.Plan;
    var C = root.ChooseLesson;
    if (!F || !P || !C) return;
    toolsPatched = true;
    try {
      F.exit = function () {
        try { if (F.state && F.state.running && typeof F.toggleTimer === "function") F.toggleTimer(); } catch (e) {}
        navigate(hrefEu());
      };
      var origOpen = F.open;
      if (typeof origOpen === "function") {
        F.open = function () {
          var res = origOpen.apply(F, arguments);
          navigate(hrefTool("focus"));
          return res;
        };
      }
      guardObject(F);
      guardObject(P);
      guardObject(C);
    } catch (e) {}
  }

  function mountTool(key) {
    var mount = $("reorgToolMount");
    if (!mount) return;
    patchTools();
    var tool = TOOL_MAP[key] || { name: key };
    try {
      if (key === "study" && root.StudyPage && typeof root.StudyPage.renderPage === "function") {
        root.StudyPage.renderPage(mount);
      } else if (key === "plan" && root.Plan && typeof root.Plan.renderPage === "function") {
        root.Plan.renderPage(mount);
      } else if (key === "choose" && root.ChooseLesson && typeof root.ChooseLesson.render === "function") {
        root.ChooseLesson.render(mount);
      } else if (key === "mistakes" && typeof root.mistakesPage === "function") {
        root.mistakesPage(mount);
      } else if (key === "master-exam" && root.Forge10UI && typeof root.Forge10UI.renderExam === "function") {
        root.Forge10UI.renderExam(mount);
      } else if (key === "oral" && root.OralSim && typeof root.OralSim.renderPage === "function") {
        root.OralSim.renderPage(mount);
      } else if (key === "bugs" && root.ForgeWidgets4 && typeof root.ForgeWidgets4.bugHuntHTML === "function") {
        mount.innerHTML = '<div id="bugsRoot">' + root.ForgeWidgets4.bugHuntHTML() + '</div>';
      } else if (key === "mental" && root.MentalGym && typeof root.MentalGym.renderPage === "function") {
        root.MentalGym.renderPage(mount);
      } else if (key === "glossary" && root.Glossary && typeof root.Glossary.pageHTML === "function") {
        mount.innerHTML = root.Glossary.pageHTML();
        if (typeof root.Glossary.filter === "function") root.Glossary.filter("");
        if (state.glossaryQuery) {
          var gq = state.glossaryQuery;
          state.glossaryQuery = "";
          var gi = $("glossarySearch");
          if (gi) { gi.value = gq; if (typeof root.Glossary.filter === "function") root.Glossary.filter(gq); }
        }
      } else if (key === "focus" && root.Focus && typeof root.Focus.renderPage === "function") {
        root.Focus.renderPage(mount);
        if (typeof root.Focus.afterRender === "function") root.Focus.afterRender();
      } else {
        mount.innerHTML = '<p class="rg-muted">Esta ferramenta não está disponível neste carregamento.</p>';
      }
    } catch (err) {
      mount.innerHTML = '<div class="rg-error"><p><b>Não foi possível abrir esta ferramenta.</b></p><button type="button" class="rg-btn rg-btn-ghost rg-btn-small" data-act="reload-tool">Tentar novamente</button></div>';
    }
    if (mount) {
      var h = mount.querySelector("h1");
      if (!h) {
        h = doc.createElement("h1");
        h.className = "rg-h1 rg-tool-h1";
        h.textContent = tool.name || "Ferramenta";
        mount.insertBefore(h, mount.firstChild);
      }
      if (tool.desc && !mount.querySelector(".rg-tool-lead")) {
        var lead = doc.createElement("p");
        lead.className = "rg-tool-lead";
        lead.textContent = tool.desc;
        if (h && h.parentNode) h.parentNode.insertBefore(lead, h.nextSibling);
      }
    }
  }

  /* ---------- estudo complementar (trilhas 13 e 14) ---------- */

  function renderTrilhaPage(r) {
    var tr = EXTRA_TRACKS.filter(function (x) { return x.key === r.id; })[0];
    return '<div class="rg-trilha-page" data-trilha="' + esc(r.id) + '">' +
      '<div class="rg-lesson-top"><a class="rg-exit" href="' + hrefEu() + '">← Eu</a><span class="rg-lesson-context">Estudo complementar</span></div>' +
      (tr ? '<p class="rg-kicker">' + esc(tr.name) + '</p>' : '') +
      '<div id="reorgTrilhaMount" class="rg-trilha-mount"></div>' +
      '</div>';
  }

  /* O Forge9UI legado ainda usa rótulos "FORGE OMEGA · Trilha 13/14" e "Módulo 13.1".
     Trocamos só o texto exibido por nomes humanos; o conteúdo e as chaves ficam intactos. */
  function sanitizeExtraTrackText(host) {
    if (!host) return;
    var walker = doc.createTreeWalker(host, 4, null, false);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var t = n.nodeValue;
      if (!t) return;
      var out = t
        .replace(/FORGE OMEGA\s*·\s*Trilha\s*1[34]/gi, "Estudo complementar")
        .replace(/Trilha\s*13\s*[—–-]\s*/gi, "")
        .replace(/Trilha\s*14\s*[—–-]\s*/gi, "")
        .replace(/Trilha\s*13\b/gi, "Cálculo mental")
        .replace(/Trilha\s*14\b/gi, "Literatura, Filosofia e Fé")
        .replace(/Módulo\s+1[34]\.(\d+)/g, "Módulo $1");
      if (out !== t) n.nodeValue = out;
    });
  }

  function mountTrilha(id) {
    var mount = $("reorgTrilhaMount");
    if (!mount) return;
    if (root.Forge9UI && typeof root.Forge9UI.renderTrilha === "function") {
      root.Forge9UI.renderTrilha(mount, id);
      sanitizeExtraTrackText(mount);
    } else {
      mount.innerHTML = '<p class="rg-muted">Conteúdo complementar indisponível neste carregamento.</p>';
    }
  }

  /* ---------- busca global única (Ctrl+K, agrupada por tipo) ---------- */

  var SEARCH_GROUPS = [
    ["materias", "Matérias"],
    ["aulas", "Aulas"],
    ["laboratorios", "Laboratórios"],
    ["livros", "Livros e resumos"],
    ["projetos", "Projetos"],
    ["ferramentas", "Ferramentas"],
    ["glossario", "Glossário"]
  ];
  var searchIndexCache = null;
  var searchIndexMeta = { lessons: -1, labs: -1 };

  function buildSearchIndex() {
    var lcount = allLessons().length, lbcount = allLabs().length;
    if (searchIndexCache && searchIndexMeta.lessons === lcount && searchIndexMeta.labs === lbcount) return searchIndexCache;
    var idx = [];
    TRACK_ORDER.forEach(function (k, ti) {
      var info = TRACK_INFO[k];
      idx.push({
        group: "materias", title: info.name,
        meta: "Matéria · Etapa " + (ti + 1) + " de 13 · " + levelLabel(k),
        hay: norm(info.name + " " + info.desc + " " + (info.pairNote || "") + " " + k + " " + levelLabel(k)),
        href: hrefSubject(k), titleNorm: norm(info.name)
      });
    });
    var idModule = {};
    TRACK_ORDER.forEach(function (k) {
      trackModules(k).forEach(function (m) { m.ids.forEach(function (id) { idModule[id] = m.name; }); });
    });
    allLessons().forEach(function (l) {
      if (!TRACK_INFO[l.track]) return;
      var mod = idModule[l.id] || cleanModuleName(l.track, 0, l.moduleName || "");
      var title = l.title || l.id;
      idx.push({
        group: "aulas", title: title,
        meta: TRACK_INFO[l.track].name + " · " + mod,
        hay: norm([title, l.objective, mod, listOf(l.tags).join(" "), TRACK_INFO[l.track].name].join(" ")),
        href: hrefLesson(l.track, l.id), titleNorm: norm(title)
      });
    });
    allLabs().forEach(function (lab) {
      var k = labTrackOf(lab);
      if (!k) return;
      var title = prettyLabTitle(lab.title);
      idx.push({
        group: "laboratorios", title: title,
        meta: TRACK_INFO[k].name + " · " + (LAB_TYPE_LABEL[lab.executionType] || "Laboratório"),
        hay: norm([title, lab.objective, listOf(lab.concepts).join(" "), listOf(lab.prerequisites).join(" "), TRACK_INFO[k].name].join(" ")),
        href: hrefLab(k, lab.id), titleNorm: norm(title)
      });
    });
    summaryBooksAll().forEach(function (b) {
      var k = (b.slug === "O_Algebrista" || b.slug === "TQM_Fundamental") ? "mathfund" : "math";
      var chs = Array.isArray(b.chapters) ? b.chapters : [];
      var title = b.title || b.slug;
      idx.push({
        group: "livros", title: title,
        meta: "Resumo · " + TRACK_INFO[k].name + " · " + chs.length + " capítulos",
        hay: norm([title, b.author, b.slug, TRACK_INFO[k].name, chs.map(function (c) { return c.title || ""; }).join(" ")].join(" ")),
        href: hrefSummary(k, b.slug), titleNorm: norm(title)
      });
    });
    var bst = bookSummaryTracks();
    analysesAll().forEach(function (b) {
      var tr = Array.isArray(bst[b.id]) ? bst[b.id] : [];
      var isClassic = CLASSIC_IDS.indexOf(b.id) !== -1;
      var k = tr.filter(function (x) { return TRACK_INFO[x]; })[0] || "";
      var href = isClassic ? hrefTool("study") : (k ? hrefSubject(k, "resumos") : hrefHome());
      var title = b.title || b.id;
      idx.push({
        group: "livros", title: title,
        meta: (isClassic ? "Clássico" : "Análise") + (k ? " · " + TRACK_INFO[k].name : ""),
        hay: norm([title, b.author, listOf(b.keywords).join(" "), listOf(b.summary).join(" "), b.category || ""].join(" ")),
        href: href, analysisId: b.id, titleNorm: norm(title)
      });
    });
    booksAll().forEach(function (b) {
      if (!b || !b.title || !b.url) return;
      var k = (b.track && TRACK_INFO[b.track]) ? b.track : "";
      var meta = "PDF externo" + (k ? " · " + TRACK_INFO[k].name : (b.area ? " · " + b.area : ""));
      idx.push({
        group: "livros", title: b.title, meta: meta,
        hay: norm([b.title, b.original, b.author, b.area, b.track].join(" ")),
        href: b.url, external: true, titleNorm: norm(b.title)
      });
    });
    var arr = projectsArr(), map = projectTracksMap();
    PROJECT_IDS.forEach(function (pi) {
      var p = arr[pi];
      if (!p) return;
      var tr = (Array.isArray(map[pi]) ? map[pi] : []).filter(function (x) { return TRACK_INFO[x]; });
      var k = tr[0] || "mathfund";
      var title = cleanProjectTitle(p[0] || "");
      idx.push({
        group: "projetos", title: title,
        meta: "Projeto · " + (tr.length ? tr.map(function (x) { return TRACK_INFO[x].name; }).join(", ") : TRACK_INFO[k].name),
        hay: norm([title, p[1] || "", Array.isArray(p[2]) ? p[2].join(" ") : "", p[3] || "", tr.map(function (x) { return TRACK_INFO[x].name + " " + x; }).join(" ")].join(" ")),
        href: hrefSubject(k, "projetos"), titleNorm: norm(title)
      });
    });
    TOOL_GROUPS.forEach(function (g) {
      g.tools.forEach(function (t) {
        idx.push({
          group: "ferramentas", title: t.name, meta: "Ferramenta · " + g.label,
          hay: norm(t.name + " " + t.desc + " " + g.label + " " + t.key),
          href: hrefTool(t.key), titleNorm: norm(t.name)
        });
      });
    });
    EXTRA_TRACKS.forEach(function (t) {
      idx.push({
        group: "ferramentas", title: t.name, meta: "Estudo complementar",
        hay: norm(t.name + " " + t.desc + " trilha " + t.key),
        href: hrefTrilha(t.key), titleNorm: norm(t.name)
      });
    });
    try {
      if (root.Glossary && typeof root.Glossary.terms === "function") {
        root.Glossary.terms().forEach(function (t) {
          idx.push({
            group: "glossario", title: t.term, meta: "Glossário · " + (t.area || ""),
            hay: norm(t.term + " " + (t.area || "") + " " + (t.definition || "")),
            href: hrefTool("glossary"), glossaryTerm: t.term, titleNorm: norm(t.term)
          });
        });
      }
    } catch (e) {}
    searchIndexCache = idx;
    searchIndexMeta = { lessons: lcount, labs: lbcount };
    return idx;
  }

  function runSearch(q) {
    var out = { materias: [], aulas: [], laboratorios: [], livros: [], projetos: [], ferramentas: [], glossario: [] };
    var tokens = norm(q || "").split(/\s+/).filter(Boolean);
    if (!tokens.length) return out;
    var idx = buildSearchIndex();
    var qn = tokens.join(" ");
    var scored = [];
    for (var i = 0; i < idx.length; i++) {
      var it = idx[i];
      var ok = true;
      for (var t = 0; t < tokens.length; t++) {
        if (it.hay.indexOf(tokens[t]) === -1) { ok = false; break; }
      }
      if (!ok) continue;
      var sc = 0;
      if (it.titleNorm === qn) sc += 100;
      else if (it.titleNorm.indexOf(qn) === 0) sc += 60;
      else if (it.titleNorm.indexOf(qn) !== -1) sc += 30;
      var allInTitle = tokens.every(function (tk) { return it.titleNorm.indexOf(tk) !== -1; });
      if (allInTitle) sc += 20;
      var pos = it.titleNorm.indexOf(tokens[0]);
      if (pos === 0) sc += 10; else if (pos > 0) sc += 4;
      sc -= Math.min(10, Math.floor(String(it.title || "").length / 40));
      scored.push({ it: it, sc: sc, o: i });
    }
    scored.sort(function (a, b) { return b.sc - a.sc || a.o - b.o; });
    scored.forEach(function (x) { if (out[x.it.group].length < 60) out[x.it.group].push(x.it); });
    return out;
  }

  function patchGlobalSearch() {
    var gs = root.GlobalSearch;
    if (!gs || gs.__rgPatched) return;
    gs.__rgPatched = true;
    gs.search = function (q) { return runSearch(q); };
    gs.open = function () { openSearch(); };
    gs.close = function () { closeSearch(); };
  }

  function ensureSearchOverlay() {
    if ($("gsOverlay")) return;
    var ov = doc.createElement("div");
    ov.id = "gsOverlay";
    ov.className = "rg-gs-overlay";
    ov.hidden = true;
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-labelledby", "gsTitle");
    ov.innerHTML = '<div class="rg-gs-dialog" role="document">' +
      '<h2 id="gsTitle" class="sr-only">Buscar em todo o conteúdo</h2>' +
      '<div class="rg-gs-row">' +
        '<label class="sr-only" for="gsInput">Buscar matéria, aula, laboratório, livro, projeto ou ferramenta</label>' +
        '<input id="gsInput" class="rg-gs-input" type="search" placeholder="Buscar matéria, aula, laboratório, livro, projeto ou ferramenta…" autocomplete="off" spellcheck="false" aria-controls="gsResults">' +
        '<button type="button" class="rg-gs-close" data-gs-close aria-label="Fechar busca">Fechar</button>' +
      '</div>' +
      '<div id="gsResults" class="rg-gs-results" aria-live="polite"></div>' +
      '</div>';
    doc.body.appendChild(ov);
    ov.addEventListener("mousedown", function (e) { if (e.target === ov) closeSearch(); });
    ov.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest("[data-gs-close]")) { closeSearch(); return; }
      var a = t.closest("a[data-gs-link]");
      if (a) {
        if (a.dataset.openAnalysis) state.openAnalysis = a.dataset.openAnalysis;
        if (a.dataset.glossaryTerm) state.glossaryQuery = a.dataset.glossaryTerm;
        var sameHash = !a.dataset.openAnalysis && !a.dataset.glossaryTerm && a.getAttribute("href") === location.hash;
        closeSearch();
        if (sameHash) { try { e.preventDefault(); renderNow(); } catch (err) {} }
      }
    });
    var inp = $("gsInput");
    if (inp) {
      inp.addEventListener("input", function () { state.searchActive = -1; renderSearchResults(inp.value); });
      inp.addEventListener("keydown", onSearchInputKey);
    }
  }

  function ensureSearchButton() {
    var b = $("searchBtn");
    if (!b) return;
    if (b.disabled) b.disabled = false;
    if (b.getAttribute("title") !== "Buscar (Ctrl+K)") b.setAttribute("title", "Buscar (Ctrl+K)");
    if (b.getAttribute("aria-label") !== "Buscar em todo o conteúdo (Ctrl+K)") b.setAttribute("aria-label", "Buscar em todo o conteúdo (Ctrl+K)");
    if (b.hasAttribute("onclick")) b.removeAttribute("onclick");
  }

  function searchResultLinkHTML(it) {
    var attrs = ' data-gs-link="1"';
    if (it.external) attrs += ' target="_blank" rel="noopener"';
    if (it.analysisId) attrs += ' data-open-analysis="' + esc(it.analysisId) + '"';
    if (it.glossaryTerm) attrs += ' data-glossary-term="' + esc(it.glossaryTerm) + '"';
    return '<li class="rg-gs-item"><a class="rg-gs-link" href="' + esc(it.href) + '"' + attrs + '>' +
      '<span class="rg-gs-item-title">' + esc(it.title) + '</span>' +
      '<span class="rg-gs-item-meta">' + esc(it.meta || "") + (it.external ? ' ↗' : '') + '</span></a></li>';
  }

  function renderSearchResults(q) {
    var box = $("gsResults");
    if (!box) return;
    var query = String(q || "").trim();
    state.searchItems = [];
    state.searchActive = -1;
    if (!query) {
      box.innerHTML = '<div class="rg-gs-hint">' +
        '<p class="rg-gs-hint-title">O que você quer estudar?</p>' +
        '<p class="rg-muted">Digite para buscar nas 13 matérias, nas 563 aulas, nos 67 laboratórios, nos livros e resumos, nos projetos, nas ferramentas e no glossário.</p>' +
        '<p class="rg-small rg-muted">Você também pode abrir Matérias, Continuar, Revisão ou Eu na navegação acima.</p>' +
        '</div>';
      return;
    }
    var groups = runSearch(query);
    var html = "";
    var total = 0;
    SEARCH_GROUPS.forEach(function (g) {
      var list = groups[g[0]] || [];
      if (!list.length) return;
      total += list.length;
      var shown = list.slice(0, 8);
      html += '<section class="rg-gs-group" aria-labelledby="gsg-' + g[0] + '">' +
        '<h3 class="rg-gs-group-title" id="gsg-' + g[0] + '">' + g[1] + ' <span class="rg-chip-count">' + list.length + '</span></h3>' +
        '<ul class="rg-gs-list">' + shown.map(searchResultLinkHTML).join("") + '</ul>' +
        (list.length > shown.length ? '<p class="rg-small rg-muted rg-gs-more">Mais ' + (list.length - shown.length) + ' resultados em ' + g[1] + '. Refine a busca para ver.</p>' : '') +
        '</section>';
    });
    if (!total) {
      box.innerHTML = '<div class="rg-gs-hint"><p class="rg-gs-hint-title">Nenhum resultado para “' + esc(query) + '”.</p><p class="rg-muted">Tente outra palavra, sem acento ou mais curta.</p></div>';
      return;
    }
    box.innerHTML = html;
    state.searchItems = Array.prototype.slice.call(box.querySelectorAll("a.rg-gs-link"));
  }

  function setSearchActive(n) {
    var items = state.searchItems || [];
    if (!items.length) return;
    state.searchActive = ((n % items.length) + items.length) % items.length;
    items.forEach(function (a, i) {
      var on = i === state.searchActive;
      a.classList.toggle("is-active", on);
      if (on && typeof a.scrollIntoView === "function") { try { a.scrollIntoView({ block: "nearest" }); } catch (e) {} }
    });
  }

  function onSearchInputKey(e) {
    if (e.key === "Escape") { e.preventDefault(); closeSearch(); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setSearchActive(state.searchActive + 1); return; }
    if (e.key === "ArrowUp") { e.preventDefault(); setSearchActive(state.searchActive <= 0 ? (state.searchItems || []).length - 1 : state.searchActive - 1); return; }
    if (e.key === "Enter") {
      var items = state.searchItems || [];
      if (!items.length) return;
      e.preventDefault();
      var target = items[state.searchActive >= 0 ? state.searchActive : 0];
      if (target) target.click();
      return;
    }
    if (e.key === "Tab") {
      var ov = $("gsOverlay");
      if (!ov) return;
      var focusables = Array.prototype.slice.call(ov.querySelectorAll("button, input, a[href]")).filter(function (el) { return el.offsetParent !== null; });
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  function isSearchOpen() {
    var ov = $("gsOverlay");
    return !!(ov && !ov.hidden);
  }

  function openSearch() {
    ensureSearchOverlay();
    patchGlobalSearch();
    var ov = $("gsOverlay");
    if (!ov) return;
    var inp = $("gsInput");
    if (!ov.hidden) {
      if (inp) { inp.focus(); if (inp.select) inp.select(); }
      return;
    }
    state.lastFocusBeforeSearch = doc.activeElement;
    ov.hidden = false;
    doc.body.classList.add("rg-search-open");
    if (inp) { inp.value = ""; renderSearchResults(""); inp.focus(); }
    else renderSearchResults("");
  }

  function closeSearch() {
    var ov = $("gsOverlay");
    if (!ov || ov.hidden) return;
    ov.hidden = true;
    doc.body.classList.remove("rg-search-open");
    var prev = state.lastFocusBeforeSearch;
    state.lastFocusBeforeSearch = null;
    if (prev && typeof prev.focus === "function" && doc.contains(prev)) { try { prev.focus(); } catch (e) {} }
  }

  /* ---------- overrides de compatibilidade (o resto do app chama estas funções) ---------- */

  function goLegacy(dest) {
    var d = String(dest || "dashboard");
    if (d === "dashboard" || d === "home" || d === "materias") return navigate(hrefHome());
    if (d === "continue") return navigate(hrefContinue());
    if (d === "review") return navigate(hrefReview(state.lastReviewFilter || ""));
    if (d === "settings" || d === "eu") return navigate(hrefEu());
    if (d === "trilha13") return navigate(hrefTrilha("13"));
    if (d === "trilha14") return navigate(hrefTrilha("14"));
    if (TOOL_MAP[d]) return navigate(hrefTool(d));
    if (d === "subject") {
      var sk = (root.currentSubject && TRACK_INFO[root.currentSubject]) ? root.currentSubject : "";
      return navigate(sk ? hrefSubject(sk, root.subjectTab || "aulas") : hrefHome());
    }
    if (d === "lesson") {
      var ll = root.currentLesson || activeLesson();
      if (ll && TRACK_INFO[ll.track]) return navigate(hrefLesson(ll.track, ll.id));
      return navigate(hrefHome());
    }
    if (TRACK_INFO[d]) return navigate(hrefSubject(d));
    notify("Esta área foi reorganizada. Use Matérias, Continuar, Revisão ou Eu.");
    return navigate(hrefHome());
  }

  function installOverrides() {
    root.render = renderNow;
    root.goToPage = function (p) { goLegacy(p); };
    root.openSubject = function (key) {
      var k = String(key || "");
      if (!TRACK_INFO[k]) { notify("Matéria não encontrada."); return navigate(hrefHome()); }
      root.currentSubject = k;
      try { currentSubject = k; } catch (e) {}
      navigate(hrefSubject(k));
    };
    root.openLesson = function (id) {
      var l = lessonById(id);
      if (!l) { notify("Aula não encontrada."); return; }
      navigate(hrefLesson(l.track, l.id));
    };
    root.setSubjectTab = function (tab, silent) {
      if (TABS.indexOf(tab) === -1) return;
      var r = parseHash();
      var k = "";
      if (r.name === "subject" || r.name === "lesson" || r.name === "lab" || r.name === "summary") k = r.track;
      else if (root.currentSubject && TRACK_INFO[root.currentSubject]) k = root.currentSubject;
      if (!k) k = "mathfund";
      navigate(hrefSubject(k, tab));
    };
    root.gradeLesson = gradeLessonNow;
    root.revealAnswers = revealAnswersNow;
    root.completeLesson = completeLessonNow;
    root.saveFeynman = saveFeynmanNow;
    root.addStudyCards = function (k) {
      var key = TRACK_INFO[k] ? k : "";
      notify("As questões erradas e os cartões desta matéria entram na revisão.");
      navigate(key ? hrefReview(key) : hrefReview());
    };
    root.reviewPage = function () { renderNow(); };
    root.settingsPage = function () { renderNow(); };

    var nav = root.ForgeNav;
    if (nav && !nav.__rgPatched) {
      nav.__rgPatched = true;
      nav.go = function (next) { goLegacy(next); };
      nav.sync = function () { syncNav(parseHash()); };
      nav.more = function () {
        try { localStorage.setItem("forge.ui.moreToolsOpen", "1"); } catch (e) {}
        if (location.hash === hrefEu()) renderNow(); else navigate(hrefEu());
        setTimeout(function () {
          var d = $("moreTools");
          if (d) { d.open = true; if (typeof d.scrollIntoView === "function") d.scrollIntoView({ block: "center" }); }
        }, 80);
      };
    }
    var ch = root.CatalogHome;
    if (ch && !ch.__rgPatched) {
      ch.__rgPatched = true;
      ch.render = function () { renderNow(); };
      ch.refresh = function () { renderNow(); };
      ch.continueStudy = function () { navigate(hrefContinue()); };
      ch.onSearch = function () {};
    }
    var cs = root.CatalogSubject;
    if (cs && !cs.__rgPatched) {
      cs.__rgPatched = true;
      cs.render = function () { renderNow(); };
      cs.setTab = function (tab) { root.setSubjectTab(tab); };
    }
  }

  /* ---------- interação: cliques, campos, teclado ---------- */

  function applyLessonFilter(q) {
    var query = norm(q || "").trim();
    var mods = doc.querySelectorAll(".rg-subject details.rg-module");
    var visibleTotal = 0, totalRows = 0;
    Array.prototype.forEach.call(mods, function (mod) {
      var rows = mod.querySelectorAll("li");
      var any = false;
      Array.prototype.forEach.call(rows, function (li) {
        var hit = !query || norm(li.textContent || "").indexOf(query) !== -1;
        li.hidden = !hit;
        totalRows++;
        if (hit) { any = true; visibleTotal++; }
      });
      mod.hidden = !any;
      if (query && any) mod.open = true;
    });
    var count = $("lessonFilterCount");
    if (count) count.textContent = query ? (visibleTotal + " de " + totalRows + " aulas encontradas") : "";
    var empty = $("lessonFilterEmpty");
    if (empty) empty.hidden = !(query && visibleTotal === 0);
  }

  function onFeynmanInput(ta) {
    var l = activeLesson();
    if (!l || !ta || ta.id !== "feynmanText") return;
    var id = l.id;
    var val = ta.value;
    var cnt = $("feynmanCount");
    if (cnt) cnt.textContent = String(val.trim().length);
    var stt = $("feynmanStatus");
    if (stt) stt.textContent = "Salvando…";
    if (state.lastFeynmanTimer) clearTimeout(state.lastFeynmanTimer);
    state.lastFeynmanTimer = setTimeout(function () {
      try {
        if (ST && typeof ST.saveFeynman === "function") ST.saveFeynman(id, val);
        else { var s = ST.get(); if (!s.feynman) s.feynman = {}; s.feynman[id] = val; ST.save(); }
      } catch (e) {}
      var st2 = $("feynmanStatus");
      if (st2) st2.textContent = "Salvo automaticamente";
      var ll = lessonById(id);
      if (ll) updateLessonRuleUI(ll);
    }, 350);
  }

  function rateReviewItem(rating) {
    var r = parseHash();
    if (r.name !== "review") return;
    var data = reviewData(r.track || "");
    var items = data.items;
    if (!items.length) { renderNow(); return; }
    var idx = Math.max(0, Math.min(Number(state.reviewIdx) || 0, items.length - 1));
    var it = items[idx];
    if (!it) return;
    if (it.kind === "card") {
      var rv = rating === "again" ? 0 : rating === "easy" ? 2 : 1;
      try { if (root.Exercises && typeof root.Exercises.rateCard === "function") root.Exercises.rateCard(it.key, rv); } catch (e) {}
    } else if (it.kind === "mistake") {
      try { if (ST && typeof ST.rateMistakeReview === "function") ST.rateMistakeReview(it.index, rating); } catch (e) {}
    } else if (it.kind === "lesson") {
      try { if (ST && typeof ST.rateLessonReview === "function") ST.rateLessonReview(it.lessonId, rating); } catch (e) {}
    }
    state.reviewRevealed = false;
    state.reviewIdx = idx;
    renderNow();
    notify("Revisão registrada.");
  }

  function skipReviewItem() {
    var r = parseHash();
    if (r.name !== "review") return;
    var data = reviewData(r.track || "");
    var items = data.items;
    if (items.length <= 1) { notify("Você chegou ao fim da fila de hoje."); return; }
    var idx = Math.max(0, Math.min(Number(state.reviewIdx) || 0, items.length - 1));
    if (idx >= items.length - 1) { notify("Você chegou ao fim da fila de hoje."); return; }
    state.reviewIdx = idx + 1;
    state.reviewRevealed = false;
    renderNow();
  }

  function onDocClick(e) {
    var t = e.target;
    if (!(t && t.closest)) return;
    if (t.closest("#searchBtn")) { e.preventDefault(); openSearch(); return; }
    var el = t.closest("[data-act]");
    if (!el) return;
    var act = el.dataset.act;
    if (act === "scroll-to") {
      e.preventDefault();
      var target = $(el.dataset.target || "");
      if (target && typeof target.scrollIntoView === "function") target.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (act === "locked-lesson") {
      e.preventDefault();
      notify("Conclua a aula anterior para liberar.");
    } else if (act === "grade-lesson") {
      e.preventDefault();
      gradeLessonNow();
    } else if (act === "reveal-answers") {
      e.preventDefault();
      revealAnswersNow();
    } else if (act === "complete-lesson") {
      e.preventDefault();
      completeLessonNow(el.dataset.lesson);
    } else if (act === "save-feynman") {
      e.preventDefault();
      saveFeynmanNow(el.dataset.lesson);
    } else if (act === "save-lab-evidence") {
      e.preventDefault();
      saveLabEvidenceNow(el.dataset.lab);
    } else if (act === "retry-summary") {
      e.preventDefault();
      var body = $("summaryReaderBody");
      if (body) body.innerHTML = '<p class="rg-muted">Carregando resumo…</p>';
      loadSummaryChapter(el.dataset.track, el.dataset.slug, el.dataset.cap);
    } else if (act === "reload-tool") {
      e.preventDefault();
      renderNow();
    } else if (act === "export-state") {
      e.preventDefault();
      var st = $("euStatus");
      try {
        ST.export();
        if (st) { st.className = "rg-small rg-feedback is-ok"; st.textContent = "Backup exportado para o seu computador."; }
      } catch (err) {
        if (st) { st.className = "rg-small rg-feedback is-error"; st.textContent = "Não foi possível exportar o backup."; }
      }
    } else if (act === "save-goal") {
      e.preventDefault();
      saveGoalNow();
    } else if (act === "set-theme") {
      e.preventDefault();
      var th = el.dataset.themeChoice === "light" ? "light" : "dark";
      try { ST.setTheme(th); } catch (err) { var s0 = ST.get(); s0.theme = th; ST.save(); }
      renderNow();
      notify(th === "light" ? "Tema claro ativado." : "Tema escuro ativado.");
    } else if (act === "review-reveal") {
      e.preventDefault();
      state.reviewRevealed = true;
      renderNow();
    } else if (act === "review-rate") {
      e.preventDefault();
      rateReviewItem(el.dataset.rating || "good");
    } else if (act === "review-skip") {
      e.preventDefault();
      skipReviewItem();
    }
  }

  /* Trilhas 13/14: os botões de módulo do Forge9UI chamariam mountLesson(#view),
     o que apagaria o cabeçalho do Eu. Interceptamos e montamos dentro do mount. */
  function onTrilhaCaptureClick(e) {
    var t = e.target;
    if (!(t && t.closest)) return;
    var btn = t.closest("[data-f9-module]");
    if (!btn) return;
    var host = $("reorgTrilhaMount");
    if (!host || !host.contains(btn)) return;
    e.preventDefault();
    e.stopPropagation();
    if (root.Forge9UI && typeof root.Forge9UI.mountLesson === "function") {
      try {
        root.Forge9UI.mountLesson(host, btn.dataset.f9Module, btn.dataset.f9ModuleId);
        sanitizeExtraTrackText(host);
      } catch (err) {}
    }
  }

  function onDocInput(e) {
    var el = e.target;
    if (!el || !el.dataset) return;
    var act = el.dataset.act;
    if (act === "filter-lessons") { applyLessonFilter(el.value); return; }
    if (el.id === "feynmanText") { onFeynmanInput(el); return; }
    if (el.id === "labEvidenceText") {
      var c = $("labEvidenceCount");
      if (c) c.textContent = String(String(el.value || "").trim().length);
      return;
    }
  }

  function onDocChange(e) {
    var el = e.target;
    if (!el || !el.dataset) return;
    var act = el.dataset.act;
    if (act === "toggle-project") {
      var idx = Number(el.dataset.idx), j = Number(el.dataset.j);
      var key = "proj" + idx + "-" + j;
      try { if (ST && typeof ST.toggleLab === "function") ST.toggleLab(key, Boolean(el.checked)); } catch (err) {}
      var card = el.closest ? el.closest(".rg-project") : null;
      if (card) {
        var boxes = card.querySelectorAll('input[data-act="toggle-project"]');
        var done = 0;
        Array.prototype.forEach.call(boxes, function (b) { if (b.checked) done++; });
        var prog = $("projProg-" + idx);
        if (prog) prog.textContent = done + " de " + boxes.length + " itens concluídos";
      }
      return;
    }
    if (act === "import-state") {
      importBackupFile(el.files && el.files[0]);
      return;
    }
    if (act === "set-font") {
      var px = Math.max(13, Math.min(19, Number(el.value) || 15));
      try {
        if (root.ForgeComfort && typeof root.ForgeComfort.setFont === "function") root.ForgeComfort.setFont(px);
        else { ST.setSetting("fontScale", px); if (typeof root.applyComfortSettings === "function") root.applyComfortSettings(); renderNow(); }
      } catch (err) {}
      return;
    }
    if (act === "set-contrast") {
      var on = Boolean(el.checked);
      try {
        if (root.ForgeComfort && typeof root.ForgeComfort.setContrast === "function") root.ForgeComfort.setContrast(on);
        else { ST.setSetting("highContrast", on); if (typeof root.applyComfortSettings === "function") root.applyComfortSettings(); renderNow(); }
      } catch (err) {}
      return;
    }
  }

  function onGlobalKeydown(e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && String(e.key || "").toLowerCase() === "k") {
      e.preventDefault();
      e.stopPropagation();
      openSearch();
      return;
    }
    if (e.key === "Escape" && isSearchOpen()) {
      e.preventDefault();
      closeSearch();
    }
  }

  /* Diagnóstico somente leitura usado pela prova automatizada e por inspeção do console. */
  root.ForgeReorg = {
    version: "1.0",
    trackOrder: TRACK_ORDER.slice(),
    trackInfo: TRACK_INFO,
    parseHash: parseHash,
    lessonsOf: trackLessons,
    labsOf: labsForTrack,
    summariesOf: summariesForTrack,
    analysesOf: analysesForTrack,
    booksOf: booksForTrack,
    sourcesOf: sourcesForTrack,
    projectsOf: projectsForTrack,
    allLabs: allLabs,
    tools: TOOL_GROUPS,
    extraTracks: EXTRA_TRACKS
  };

  function init() {
    ensureSearchOverlay();
    ensureSearchButton();
    installOverrides();
    patchGlobalSearch();
    doc.addEventListener("click", onDocClick, false);
    doc.addEventListener("click", onTrilhaCaptureClick, true);
    doc.addEventListener("input", onDocInput, false);
    doc.addEventListener("change", onDocChange, false);
    doc.addEventListener("keydown", onGlobalKeydown, true);
    doc.addEventListener("toggle", function (e) {
      var t = e.target;
      if (t && t.id === "moreTools") {
        try { localStorage.setItem("forge.ui.moreToolsOpen", t.open ? "1" : "0"); } catch (err) {}
      }
    }, true);
    window.addEventListener("hashchange", onLocationChange);
    window.addEventListener("popstate", onLocationChange);
    try {
      if (!/^#\//.test(location.hash)) history.replaceState(null, "", location.pathname + location.search + "#/");
    } catch (e) {}
    renderNow();
    if (root.forgeReady && typeof root.forgeReady.then === "function") {
      root.forgeReady.then(function () {
        patchTools();
        patchGlobalSearch();
        renderNow();
      });
    }
  }

  init();
})();
