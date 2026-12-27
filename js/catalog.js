/* ============================================================
   FORGE — catalog.js
   Catálogo de matérias na home + página própria de cada matéria.
   Aditivo: não altera chaves de progresso (forge.study.*) nem o
   roteador legado. Depende apenas de APIs globais carregadas por
   app.js e pelos módulos de dados.
   ============================================================ */

(function (root) {
  "use strict";

  var ORDER = ["math", "mathfund", "c", "linux", "networks", "databases", "software", "systems", "arch", "assembly", "ai", "cs", "security"];
  var TABS = ["aulas", "labs", "exercicios", "resumos", "projetos"];
  var TAB_LABELS = { aulas: "Aulas", labs: "Labs", exercicios: "Exercícios", resumos: "Resumos", projetos: "Projetos" };

  /* Ferramentas contextuais de cada aba: mantêm as rotas legadas acessíveis
     dentro da matéria, sem virarem destinos soltos na navegação principal. */
  var TOOL_LINKS = {
    aulas: [["choose", "Escolher minha aula"], ["adaptive", "Aprendizado adaptativo"], ["tracks", "Trilhas e aulas"], ["plan", "Meu plano"], ["study", "Aprenda a estudar"], ["studio", "Sala unificada"], ["deep-lesson", "Aula do Universo Narrado"]],
    labs: [["lab", "Laboratórios"], ["labs10", "Laboratórios interativos"], ["crypto", "Laboratório crypto"], ["catalog", "Catálogo de labs"]],
    exercicios: [["mistakes", "Caderno de erros"], ["feynman", "Técnica Feynman"], ["whiteboard", "Quadro branco"], ["mental", "Treino mental"], ["mastery10", "Domínio N0–N8"], ["master-exam", "Simulado Master"], ["oral", "Prova oral"], ["bugs", "Caça-bugs"]],
    resumos: [["library", "Biblioteca unificada"], ["richlib", "Biblioteca rica"], ["books", "Livros em PDF"], ["summaries", "Livros & Resumos"], ["flix", "Catálogo AssaadFlix"], ["glossary", "Glossário"], ["porque", "O Porquê de Tudo"], ["protocol", "Protocolo de estudo"]],
    projetos: [["projects", "Projetos integradores"], ["projects10", "Portfólio FORGE 10"], ["spec", "Método FORGE"], ["graph", "Grafo de conhecimento"], ["domain", "Mapa de domínio"], ["trilha13", "Trilha 13"], ["trilha14", "Trilha 14"], ["stellar", "Mapa estelar"], ["tools", "Ferramentas"], ["focus", "Modo foco"]]
  };

  function toolsFooter(tabKey) {
    var links = TOOL_LINKS[tabKey] || [];
    if (!links.length) return "";
    return '<aside class="fc-tools" aria-label="Ferramentas de ' + esc(tabKey) + '">' +
      '<p class="fc-tools-title">Ferramentas</p>' +
      '<div class="fc-tools-links">' +
      links.map(function (l) {
        return '<button type="button" class="ghost fc-tool-link" data-tool="' + l[0] + '" onclick="goToPage(\'' + l[0] + '\')">' + l[1] + '</button>';
      }).join("") +
      '</div></aside>';
  }

  var META = {
    math: {
      mono: "M",
      desc: "Cálculo, álgebra, funções e resolução de problemas, do fundamento à aplicação.",
      keywords: "matemática cálculo álgebra funções derivada integral limite trigonometria"
    },
    mathfund: {
      mono: "MF",
      desc: "A base da matemática: aritmética, álgebra, proporção e leitura de gráficos.",
      keywords: "matemática fundamentos aritmética frações porcentagem equações básica"
    },
    c: {
      mono: "C",
      desc: "Programação em C de verdade: memória, ponteiros, compilação e sistemas.",
      keywords: "c programação ponteiros memória structs compilação"
    },
    linux: {
      mono: "LX",
      desc: "Terminal, processos, arquivos e administração do sistema no dia a dia.",
      keywords: "linux terminal shell processos arquivos permissões bash"
    },
    networks: {
      mono: "RC",
      desc: "Como os dados viajam entre máquinas: camadas, TCP/IP, DNS, HTTP e TLS.",
      keywords: "redes tcp ip dns http tls sockets protocolos"
    },
    databases: {
      mono: "BD",
      desc: "Modelagem relacional, SQL, índices e transações para guardar dados com confiança.",
      keywords: "banco de dados sql postgres modelagem índices transações"
    },
    software: {
      mono: "ES",
      desc: "Como construir software que dura: requisitos, testes, arquitetura e entrega.",
      keywords: "engenharia software git testes arquitetura requisitos qualidade"
    },
    systems: {
      mono: "SA",
      desc: "O que acontece por baixo do programa: processos, memória, arquivos e sistema operacional.",
      keywords: "sistemas operacionais processos memória arquivos kernel"
    },
    arch: {
      mono: "AC",
      desc: "Portas lógicas, processador, memória e o caminho de uma instrução até o hardware.",
      keywords: "arquitetura computadores portas lógicas processador cpu memória"
    },
    assembly: {
      mono: "AE",
      desc: "Leitura e escrita em baixo nível, binários, convenções de chamada e engenharia reversa.",
      keywords: "assembly engenharia reversa binário elf registradores sysv"
    },
    ai: {
      mono: "IA",
      desc: "Fundamentos de aprendizado de máquina e como modelos de linguagem funcionam por dentro.",
      keywords: "inteligência artificial ia llms machine learning redes neurais"
    },
    cs: {
      mono: "CS",
      desc: "Defesa em profundidade: ameaças, hardening, detecção, resposta e forense.",
      keywords: "cybersecurity segurança defensiva ameaças hardening detecção forense"
    },
    security: {
      mono: "SC",
      desc: "Segurança aplicada, criptografia e sistemas confiáveis no mundo real.",
      keywords: "segurança criptografia confiabilidade autenticação tls"
    }
  };

  /* Cor-assinatura discreta de cada matéria (usada apenas na arte dos cards
     e no cabeçalho da matéria; a única cor de ação do app segue sendo --primary). */
  var SIG = {
    math: "#A23B3B", mathfund: "#A9772B", c: "#2E7D7B", linux: "#4D7A3F",
    networks: "#356D96", databases: "#6E5A9E", software: "#B05E2A",
    systems: "#5F7051", arch: "#8B6B45", assembly: "#5C6779",
    ai: "#965078", cs: "#A44A5E", security: "#8A573C"
  };

  /* Motivos geométricos próprios por matéria (viewBox 240×120, traço herdado). */
  var ART = {
    math:
      '<path d="M16 102h208M44 14v92" opacity=".32" stroke-dasharray="2 6"/>' +
      '<path d="M40 102h196M44 102V18" stroke-width="1.4" opacity=".75"/>' +
      '<path d="M58 92c14-2 22-44 44-44s28 30 46 30 26-40 48-40 24 22 38 22" stroke-width="2"/>' +
      '<path d="M58 102c18 0 24-22 44-22s26 10 44 10 28-16 48-16 24 4 36 4" opacity=".5"/>' +
      '<circle cx="102" cy="48" r="4.2" fill="currentColor" stroke="none"/>' +
      '<circle cx="178" cy="42" r="4.2" fill="currentColor" stroke="none"/>' +
      '<circle cx="140" cy="78" r="3.2" fill="currentColor" stroke="none"/>' +
      '<path d="M102 48 140 78 178 42" opacity=".45"/>' +
      '<circle cx="63" cy="42" r="3" opacity=".55"/><circle cx="186" cy="84" r="3" opacity=".55"/>',
    mathfund:
      '<g fill="currentColor" stroke="none">' +
        '<circle cx="34" cy="36" r="3.6"/><circle cx="56" cy="36" r="3.6"/><circle cx="78" cy="36" r="3.6"/><circle cx="100" cy="36" r="3.6"/>' +
        '<circle cx="34" cy="56" r="3.6"/><circle cx="56" cy="56" r="3.6"/><circle cx="78" cy="56" r="3.6"/><circle cx="100" cy="56" r="3.6"/>' +
        '<circle cx="34" cy="76" r="3.6"/><circle cx="56" cy="76" r="3.6"/><circle cx="78" cy="76" r="3.6"/><circle cx="100" cy="76" r="3.6"/>' +
        '<circle cx="34" cy="96" r="3.6"/><circle cx="56" cy="96" r="3.6"/><circle cx="78" cy="96" r="3.6"/><circle cx="100" cy="96" r="3.6"/>' +
      '</g>' +
      '<path d="M30 40h76" opacity=".3" stroke-dasharray="1 7"/>' +
      '<path d="M140 96c4-38 28-64 64-64" stroke-width="2"/>' +
      '<path d="M140 96h76" stroke-width="1.4" opacity=".6"/>' +
      '<path d="M172 44 204 32" opacity=".5"/>' +
      '<circle cx="172" cy="64" r="13" fill="currentColor" fill-opacity=".12"/>' +
      '<circle cx="190" cy="86" r="4" fill="currentColor" stroke="none"/>' +
      '<path d="M154 32h20M154 40h12" opacity=".5"/>',
    c:
      '<rect x="20" y="24" width="40" height="25" rx="6"/>' +
      '<rect x="20" y="62" width="40" height="25" rx="6"/>' +
      '<rect x="76" y="43" width="42" height="25" rx="6" fill="currentColor" fill-opacity=".13"/>' +
      '<path d="M60 36c8 0 8 4 8 10v2c0 5 3 7 8 7M60 74c8 0 8-4 8-10v-2c0-5 3-7 8-7" opacity=".7"/>' +
      '<path d="M118 55h24" stroke-width="2"/><path d="m134 47 8 8-8 8" stroke-width="2"/>' +
      '<path d="M176 22c-12 0-15 6-15 15v12c0 6-3 9-9 9 6 0 9 3 9 9v12c0 9 3 15 15 15" stroke-width="1.8"/>' +
      '<path d="M190 42h22M190 58h16M190 74h22" opacity=".5"/>' +
      '<circle cx="34" cy="36" r="3" fill="currentColor" stroke="none"/><circle cx="34" cy="74" r="3" fill="currentColor" stroke="none"/>',
    linux:
      '<rect x="24" y="14" width="192" height="92" rx="11"/>' +
      '<path d="M24 34h192"/>' +
      '<circle cx="40" cy="24" r="2.8" fill="currentColor" stroke="none"/>' +
      '<circle cx="51" cy="24" r="2.8" fill="currentColor" stroke="none"/>' +
      '<circle cx="62" cy="24" r="2.8" fill="currentColor" stroke="none"/>' +
      '<path d="m44 52 10 8-10 8" stroke-width="2"/><path d="M62 68h22" stroke-width="2"/>' +
      '<path d="M104 52h68M104 66h46M104 80h56" opacity=".45"/>' +
      '<path d="M186 50v32" opacity=".3"/>' +
      '<path d="M44 86h10" opacity=".55"/>',
    networks:
      '<g opacity=".45" stroke-width="1.3">' +
        '<path d="M48 30 120 24M48 30 120 60M48 60 120 24M48 60 120 60M48 60 120 96M48 90 120 60M48 90 120 96"/>' +
        '<path d="M120 24 196 40M120 24 196 80M120 60 196 40M120 60 196 80M120 96 196 40M120 96 196 80"/>' +
      '</g>' +
      '<circle cx="48" cy="30" r="5.5"/><circle cx="48" cy="60" r="5.5" fill="currentColor" fill-opacity=".18"/>' +
      '<circle cx="48" cy="90" r="5.5"/><circle cx="120" cy="24" r="5.5"/><circle cx="120" cy="60" r="5.5"/>' +
      '<circle cx="120" cy="96" r="5.5" fill="currentColor" fill-opacity=".18"/><circle cx="196" cy="40" r="5.5"/>' +
      '<circle cx="196" cy="80" r="5.5"/><path d="M168 22h38M168 98h14" opacity=".4" stroke-dasharray="2 5"/>' +
      '<circle cx="48" cy="60" r="11" opacity=".45"/><circle cx="196" cy="80" r="11" opacity=".45"/>',
    databases:
      '<ellipse cx="74" cy="32" rx="40" ry="13" fill="currentColor" fill-opacity=".14"/>' +
      '<path d="M34 32v40c0 7.2 17.9 13 40 13s40-5.8 40-13V32"/>' +
      '<path d="M34 52c0 7.2 17.9 13 40 13s40-5.8 40-13"/>' +
      '<path d="M34 32c0 7.2 17.9 13 40 13s40-5.8 40-13"/>' +
      '<rect x="136" y="22" width="80" height="78" rx="9"/>' +
      '<path d="M136 44h80M136 64h80M136 82h80M168 22v78M196 22v78" opacity=".5"/>' +
      '<rect x="136" y="22" width="80" height="22" rx="9" fill="currentColor" fill-opacity=".12" stroke="none"/>' +
      '<circle cx="150" cy="54" r="2.6" fill="currentColor" stroke="none"/><circle cx="150" cy="73" r="2.6" fill="currentColor" stroke="none"/>',
    software:
      '<rect x="34" y="20" width="68" height="36" rx="9"/>' +
      '<rect x="138" y="20" width="68" height="36" rx="9"/>' +
      '<rect x="86" y="68" width="68" height="36" rx="9" fill="currentColor" fill-opacity=".13"/>' +
      '<path d="M68 56v10c0 7 4 10 10 10h8M172 56v10c0 7-4 10-10 10h-8" opacity=".65"/>' +
      '<path d="M52 38h24M156 38h24" opacity=".45"/>' +
      '<path d="m108 84 7 7 15-16" stroke-width="2"/>' +
      '<circle cx="182" cy="76" r="4" fill="currentColor" stroke="none"/><path d="M162 92h14" opacity=".5"/>',
    systems:
      '<circle cx="78" cy="60" r="29"/>' +
      '<circle cx="78" cy="60" r="12" fill="currentColor" fill-opacity=".14"/>' +
      '<path d="M78 19v10M78 91v10M37 60h10M109 60h10M49 31l7 7M100 82l7 7M107 31l-7 7M56 82l-7 7" stroke-width="2.4"/>' +
      '<rect x="140" y="24" width="72" height="16" rx="6" fill="currentColor" fill-opacity=".12"/>' +
      '<rect x="140" y="52" width="72" height="16" rx="6"/>' +
      '<rect x="140" y="80" width="72" height="16" rx="6"/>' +
      '<circle cx="154" cy="32" r="2.6" fill="currentColor" stroke="none"/><circle cx="154" cy="60" r="2.6" fill="currentColor" stroke="none"/>' +
      '<circle cx="154" cy="88" r="2.6" fill="currentColor" stroke="none"/>' +
      '<path d="M166 32h28M166 60h36M166 88h20" opacity=".45"/>',
    arch:
      '<rect x="78" y="34" width="84" height="52" rx="9" fill="currentColor" fill-opacity=".12"/>' +
      '<rect x="93" y="45" width="54" height="30" rx="5"/>' +
      '<path d="M96 34V20M110 34V20M124 34V20M138 34V20M152 34V20M96 86v14M110 86v14M124 86v14M138 86v14M152 86v14" opacity=".75"/>' +
      '<path d="M78 46H62M78 60H62M78 74H62M162 46h16M162 60h16M162 74h16" opacity=".75"/>' +
      '<path d="M62 46H36v18M62 74H44v12M178 46h26v22M178 74h18v16" opacity=".45"/>' +
      '<circle cx="36" cy="64" r="3" fill="currentColor" stroke="none"/><circle cx="204" cy="68" r="3" fill="currentColor" stroke="none"/>' +
      '<path d="M108 60h24M124 54l6 6-6 6" stroke-width="1.8"/>',
    assembly:
      '<rect x="26" y="20" width="128" height="18" rx="6" fill="currentColor" fill-opacity=".12"/>' +
      '<rect x="26" y="51" width="128" height="18" rx="6"/>' +
      '<rect x="26" y="82" width="128" height="18" rx="6"/>' +
      '<path d="M52 20v18M78 20v18M104 20v18M130 20v18M52 51v18M78 51v18M104 51v18M130 51v18M52 82v18M78 82v18M104 82v18M130 82v18" opacity=".4"/>' +
      '<path d="M176 29h34m-8-5 8 5-8 5M176 60h34m-8-5 8 5-8 5M176 91h34m-8-5 8 5-8 5" stroke-width="1.8"/>' +
      '<circle cx="38" cy="29" r="2.6" fill="currentColor" stroke="none"/><circle cx="38" cy="60" r="2.6" fill="currentColor" stroke="none"/><circle cx="38" cy="91" r="2.6" fill="currentColor" stroke="none"/>',
    ai:
      '<g opacity=".4" stroke-width="1.3">' +
        '<path d="M46 30 116 26M46 30 116 50M46 30 116 74M46 30 116 96"/>' +
        '<path d="M46 60 116 26M46 60 116 50M46 60 116 74M46 60 116 96"/>' +
        '<path d="M46 90 116 26M46 90 116 50M46 90 116 74M46 90 116 96"/>' +
        '<path d="M116 26 190 34M116 26 190 60M116 26 190 86"/>' +
        '<path d="M116 50 190 34M116 50 190 60M116 50 190 86"/>' +
        '<path d="M116 74 190 34M116 74 190 60M116 74 190 86"/>' +
        '<path d="M116 96 190 34M116 96 190 60M116 96 190 86"/>' +
      '</g>' +
      '<circle cx="46" cy="30" r="5.5"/><circle cx="46" cy="60" r="5.5"/><circle cx="46" cy="90" r="5.5"/>' +
      '<circle cx="116" cy="26" r="5.5" fill="currentColor" fill-opacity=".16"/><circle cx="116" cy="50" r="5.5"/>' +
      '<circle cx="116" cy="74" r="5.5" fill="currentColor" fill-opacity=".16"/><circle cx="116" cy="96" r="5.5"/>' +
      '<circle cx="190" cy="34" r="5.5"/><circle cx="190" cy="60" r="5.5" fill="currentColor" fill-opacity=".16"/><circle cx="190" cy="86" r="5.5"/>',
    cs:
      '<path d="M120 12 180 30v34c0 28-26 46-60 54-34-8-60-26-60-54V30z" fill="currentColor" fill-opacity=".1"/>' +
      '<path d="M120 30v78M84 38h72M84 60h72M84 82h72" opacity=".28"/>' +
      '<path d="m94 62 18 18 36-40" stroke-width="2.4"/>' +
      '<path d="M30 30h20M30 30v20M210 30h-20M210 30v20M30 92h20M30 92V72M210 92h-20M210 92V72" opacity=".4"/>',
    security:
      '<circle cx="66" cy="60" r="26"/>' +
      '<circle cx="66" cy="60" r="13" fill="currentColor" fill-opacity=".14"/>' +
      '<circle cx="66" cy="60" r="4.5" fill="currentColor" stroke="none"/>' +
      '<path d="M92 60h100M160 60v17M178 60v11" stroke-width="2.2"/>' +
      '<path d="M34 96c10-6 18-6 26 0M196 24c-8 4-14 4-22 0" opacity=".45"/>' +
      '<path d="M150 34h34M150 42h20" opacity=".35" stroke-dasharray="2 5"/>'
  };

  function sigColor(key) {
    return SIG[key] || "#9C1F2E";
  }

  function artHTML(key) {
    var inner = ART[key] || ART.math;
    return '<svg class="fc-art" viewBox="0 0 240 120" aria-hidden="true" focusable="false" ' +
      'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
      inner + '</svg>';
  }

  /* Áreas do catálogo de labs (LAB_CATALOG) por matéria. */
  var LAB_AREA = {
    math: "Matemática", mathfund: "Matemática", c: "C", linux: "Linux",
    networks: "Redes", software: "Engenharia", databases: "Engenharia",
    security: "Cybersecurity", cs: "Cybersecurity", systems: "Linux"
  };

  /* Aba de laboratórios interativos (app.js / ForgeLabTab) por matéria. */
  var LAB_TAB = {
    linux: "linux", c: "c", math: "math", mathfund: "math", software: "eng",
    networks: "net", databases: "db", arch: "cpu", assembly: "cpu", ai: "ai"
  };

  /* Resumos/análises de livros (FORGE_BOOK_SUMMARIES) ligados a cada matéria. */
  var BOOK_SUMMARY_TRACKS = {
    sicp: ["software", "cs"],
    "pragmatic-programmer": ["software"],
    "taocp-vol1": ["software", "math", "cs"],
    "design-patterns": ["software"],
    "clean-code": ["software"],
    "resumao-combinatoria": ["math", "mathfund"],
    "resumao-calculo-diferencial": ["math"],
    "resumao-grafos": ["math", "cs", "software"],
    "caderno-logica-proposicional": ["math", "mathfund", "cs"]
  };

  /* Projetos integradores (PROJECTS, índices 0–14) por matéria. */
  var PROJECT_TRACKS = {
    0: ["c"],
    1: ["linux", "systems", "c"],
    2: ["c", "software", "math"],
    3: ["software", "databases"],
    4: ["math", "mathfund"],
    5: ["networks"],
    6: ["databases"],
    7: ["systems", "linux"],
    8: ["software"],
    9: ["c", "networks"],
    10: ["c", "software"],
    11: ["linux", "systems", "c"],
    12: ["linux", "c", "systems"],
    13: ["c", "networks"],
    14: ["software"]
  };

  var BOOK_CATEGORY_LABELS = {
    tecnicos: "Técnico",
    classicos: "Clássico",
    resumoes: "Resumão",
    exercicios: "Exercícios"
  };

  var currentQuery = "";
  var pendingSubject = {};

  /* ---------- Utilidades ---------- */

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function norm(value) {
    return String(value == null ? "" : value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  }

  function cleanText(value) {
    return String(value == null ? "" : value)
      .replace(/â€”/g, "—").replace(/â€“/g, "–")
      .replace(/â€™/g, "’").replace(/â€œ/g, "“").replace(/â€\x9d/g, "”")
      .replace(/â€¦/g, "…");
  }

  function storageState() {
    try {
      if (root.Storage && typeof root.Storage.get === "function") return root.Storage.get() || {};
    } catch (e) {}
    return {};
  }

  function isReady() {
    return !!root.__forgeReady;
  }

  function canonicalTracks() {
    try {
      if (typeof FORGE_CANONICAL_TRACKS !== "undefined" && Array.isArray(FORGE_CANONICAL_TRACKS)) return FORGE_CANONICAL_TRACKS;
    } catch (e) {}
    return [];
  }

  function findTrack(key) {
    var list = canonicalTracks();
    for (var i = 0; i < list.length; i++) if (list[i].k === key) return list[i];
    return null;
  }

  function getCurriculumTrack(key) {
    try {
      var cur = root.CURRICULUM || {};
      return cur[key] || null;
    } catch (e) { return null; }
  }

  function getLessons() {
    try {
      if (typeof lessons !== "undefined" && Array.isArray(lessons) && lessons.length) return lessons;
    } catch (e) {}
    var out = [];
    try {
      var cur = root.CURRICULUM || {};
      Object.keys(cur).forEach(function (k) {
        var t = cur[k];
        (t && Array.isArray(t.modules) ? t.modules : []).forEach(function (m, mi) {
          (m.lessons || []).forEach(function (l, li) {
            out.push({ id: k + "-" + mi + "-" + li, track: k, title: l.title || "", moduleIndex: mi, moduleName: m.name || "" });
          });
        });
      });
    } catch (e2) {}
    return out;
  }

  function doneCount(state, key, total) {
    var done = Array.isArray(state.done) ? state.done : [];
    var n = 0;
    for (var i = 0; i < done.length; i++) {
      var id = String(done[i]);
      if (id === key || id.indexOf(key + "-") === 0) n++;
    }
    return Math.max(0, Math.min(Number(total) || 0, n));
  }

  function pctOf(done, total) {
    if (!total) return 0;
    return Math.max(0, Math.min(100, Math.round((done / total) * 100)));
  }

  function levelIdFor(key, moduleIndex) {
    try {
      if (root.ForgeLevels && typeof root.ForgeLevels.levelFor === "function") {
        return root.ForgeLevels.levelFor(key, Number(moduleIndex) || 0) || "N1";
      }
    } catch (e) {}
    return "N1";
  }

  function levelLabel(id) {
    try {
      if (root.ForgeLevels && typeof root.ForgeLevels.levelName === "function") {
        var name = root.ForgeLevels.levelName(id);
        if (name) return String(name);
      }
    } catch (e) {}
    return String(id || "N1");
  }

  function levelShort(label) {
    var text = String(label || "");
    var m = text.match(/^N\d+\s*[—–-]\s*(.+)$/);
    return m ? m[1] : text;
  }

  function modulesOf(key) {
    var t = getCurriculumTrack(key);
    return (t && Array.isArray(t.modules)) ? t.modules : [];
  }

  function currentModuleIndex(key) {
    var mods = modulesOf(key);
    var done = Array.isArray(storageState().done) ? storageState().done : [];
    for (var mi = 0; mi < mods.length; mi++) {
      var ls = mods[mi].lessons || [];
      for (var li = 0; li < ls.length; li++) {
        if (done.indexOf(key + "-" + mi + "-" + li) === -1) return mi;
      }
    }
    return mods.length ? mods.length - 1 : 0;
  }

  function greeting() {
    var hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Bom dia";
    if (hour >= 12 && hour < 18) return "Boa tarde";
    return "Boa noite";
  }

  function levelSpan(id, label, extraClass) {
    return '<span class="fc-level' + (extraClass ? " " + extraClass : "") + '" data-level="' + esc(id) + '" title="' + esc(label) + '">' +
      esc(id) + '<span class="sr-only"> — ' + esc(label) + '</span></span>';
  }

  /* ---------- Alvo de "Continuar estudando" ---------- */

  function continueTarget() {
    var list = getLessons();
    if (!list.length) return null;
    var state = storageState();
    var done = Array.isArray(state.done) ? state.done : [];
    var byId = {};
    list.forEach(function (l) { byId[l.id] = l; });
    var focus = state.focus && typeof state.focus === "object" ? state.focus : {};

    var last = focus.lastSession;
    if (last && last.lessonId && byId[last.lessonId] && done.indexOf(last.lessonId) === -1) return byId[last.lessonId];

    var progress = focus.progress && typeof focus.progress === "object" ? focus.progress : {};
    var bestId = null;
    var bestAt = "";
    Object.keys(progress).forEach(function (id) {
      var rec = progress[id];
      if (!rec || !byId[id] || done.indexOf(id) !== -1) return;
      var at = String(rec.updatedAt || "");
      if (!bestId || at > bestAt) { bestId = id; bestAt = at; }
    });
    if (bestId) return byId[bestId];

    for (var i = list.length - 1; i >= 0; i--) {
      if (done.indexOf(list[i].id) !== -1) {
        var current = list[i];
        for (var j = i + 1; j < list.length; j++) {
          if (list[j].track === current.track) {
            if (done.indexOf(list[j].id) === -1) return list[j];
            break;
          }
        }
        break;
      }
    }

    var order = ORDER.slice();
    canonicalTracks().forEach(function (t) { if (order.indexOf(t.k) === -1) order.push(t.k); });
    for (var oi = 0; oi < order.length; oi++) {
      var key = order[oi];
      for (var li = 0; li < list.length; li++) {
        if (list[li].track === key && done.indexOf(list[li].id) === -1) return list[li];
      }
    }
    return list[0] || null;
  }

  function continueStudy() {
    function openTarget() {
      var target = continueTarget();
      if (target && typeof root.openLesson === "function") root.openLesson(target.id);
    }
    if (!isReady()) {
      if (root.forgeReady && typeof root.forgeReady.then === "function") root.forgeReady.then(openTarget);
      else openTarget();
      return;
    }
    openTarget();
  }

  function subjectContinue(key) {
    var list = getLessons().filter(function (l) { return l.track === key; });
    if (!list.length) return null;
    var done = Array.isArray(storageState().done) ? storageState().done : [];
    for (var i = 0; i < list.length; i++) {
      if (done.indexOf(list[i].id) === -1) return list[i];
    }
    return list[0];
  }

  function continueSubject(key) {
    function openTarget() {
      var target = subjectContinue(key);
      if (target && typeof root.openLesson === "function") root.openLesson(target.id);
    }
    if (!isReady()) {
      if (root.forgeReady && typeof root.forgeReady.then === "function") root.forgeReady.then(openTarget);
      else openTarget();
      return;
    }
    openTarget();
  }

  /* ---------- Home: catálogo de matérias ---------- */

  function orderedTracks() {
    var list = canonicalTracks();
    var byKey = {};
    list.forEach(function (t) { byKey[t.k] = t; });
    var ordered = [];
    ORDER.forEach(function (key) { if (byKey[key]) ordered.push(byKey[key]); });
    list.forEach(function (t) { if (ORDER.indexOf(t.k) === -1) ordered.push(t); });
    return ordered;
  }

  function cardHTML(track, state) {
    var key = track.k;
    var meta = META[key] || {};
    var name = track.name || key;
    var total = Number(track.lessons) || 0;
    var done = doneCount(state, key, total);
    var pct = pctOf(done, total);
    var lvl = levelIdFor(key, currentModuleIndex(key));
    var lvlLabel = levelLabel(lvl);
    var desc = meta.desc || "";
    var hay = norm(name + " " + (meta.keywords || "") + " " + desc);
    return '' +
'<article class="fc-card" data-fc-subject data-k="' + esc(key) + '" data-lessons="' + total + '" data-search="' + esc(hay) + '" style="--fc-sig:' + esc(sigColor(key)) + '">' +
  '<div class="fc-card-art" aria-hidden="true">' + artHTML(key) + '</div>' +
  '<div class="fc-card-top">' +
    '<span class="fc-mono" aria-hidden="true">' + esc(meta.mono || name.slice(0, 2).toUpperCase()) + '</span>' +
    levelSpan(lvl, lvlLabel) +
  '</div>' +
  '<h3 class="fc-card-title"><button type="button" class="fc-card-open" onclick="openSubject(\'' + esc(key) + '\')">' +
    esc(name) + '<span class="sr-only"> — abrir matéria</span></button></h3>' +
  '<p class="fc-card-desc">' + esc(desc) + '</p>' +
  '<div class="fc-card-progress">' +
    '<div class="fc-bar" role="progressbar" aria-label="Progresso em ' + esc(name) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-valuetext="' + done + ' de ' + total + ' aulas concluídas (' + pct + '%)"><i style="width:' + pct + '%"></i></div>' +
    '<div class="fc-card-meta"><span>' + total + ' aulas</span><span>' + done + ' concluídas · ' + pct + '%</span></div>' +
  '</div>' +
'</article>';
  }

  function renderHome(v) {
    if (!v) return;
    var state = storageState();
    var tracks = orderedTracks();
    var byKey = {};
    tracks.forEach(function (t) { byKey[t.k] = t; });
    var totalLessons = tracks.reduce(function (sum, t) { return sum + (Number(t.lessons) || 0); }, 0);
    var target = continueTarget();
    var targetTrack = target && byKey[target.track] ? byKey[target.track] : null;
    var hint = target ? ((targetTrack ? targetTrack.name : target.track) + " · " + target.title) : "Comece pela primeira aula do catálogo";
    var cards = tracks.map(function (t) { return cardHTML(t, state); }).join("");

    v.innerHTML = '' +
'<div class="fc-home">' +
  '<header class="fc-home-head">' +
    '<h1 class="fc-title">' + greeting() + '.</h1>' +
    '<p class="fc-sub">Escolha uma matéria para abrir aulas, labs, exercícios, resumos e projetos.</p>' +
    '<div class="fc-continue">' +
      '<div class="fc-continue-copy">' +
        '<p class="fc-continue-label">Retomar de onde parou</p>' +
        '<p class="fc-continue-hint">' + esc(hint) + '</p>' +
      '</div>' +
      '<button type="button" class="fc-cta" onclick="CatalogHome.continueStudy()">Continuar estudando</button>' +
    '</div>' +
  '</header>' +
  '<section class="fc-catalog" aria-labelledby="fcCatalogTitle">' +
    '<div class="fc-catalog-head">' +
      '<h2 id="fcCatalogTitle" class="fc-catalog-title">Matérias</h2>' +
      '<div class="fc-search-row">' +
        '<label class="sr-only" for="fcSearch">Buscar matéria por nome ou assunto</label>' +
        '<input id="fcSearch" class="fc-search-input" type="search" placeholder="Buscar matéria..." autocomplete="off" oninput="CatalogHome.onSearch(this.value)">' +
        '<p class="fc-count" id="fcCatalogCount" aria-live="polite">' + tracks.length + ' matérias · ' + totalLessons + ' aulas</p>' +
      '</div>' +
    '</div>' +
    '<div class="fc-grid" id="fcGrid">' + cards + '</div>' +
    '<p class="fc-empty" id="fcEmpty" hidden></p>' +
  '</section>' +
'</div>';
  }

  function render(v) {
    currentQuery = "";
    renderHome(v);
  }

  function applyFilter(raw) {
    var tokens = norm(raw).split(/\s+/).filter(Boolean);
    var cards = document.querySelectorAll("#fcGrid .fc-card");
    var shown = 0;
    var totalLessons = 0;
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      totalLessons += Number(card.getAttribute("data-lessons")) || 0;
      var hay = norm(card.getAttribute("data-search") || "");
      var ok = !tokens.length || tokens.every(function (tok) { return hay.indexOf(tok) !== -1; });
      card.hidden = !ok;
      if (ok) shown++;
    }
    var countEl = document.getElementById("fcCatalogCount");
    if (countEl) {
      countEl.textContent = tokens.length
        ? shown + " de " + cards.length + " matérias"
        : cards.length + " matérias · " + totalLessons + " aulas";
    }
    var empty = document.getElementById("fcEmpty");
    if (empty) {
      var noResults = tokens.length > 0 && shown === 0;
      empty.hidden = !noResults;
      if (noResults) empty.textContent = 'Nenhuma matéria encontrada para "' + String(raw || "").trim() + '". Tente outro termo.';
    }
  }

  function onSearch(value) {
    currentQuery = String(value || "");
    applyFilter(currentQuery);
  }

  function refresh() {
    var v = document.getElementById("view");
    if (!v || v.dataset.fcHome !== "1") return;
    var q = currentQuery;
    renderHome(v);
    if (q) {
      var input = document.getElementById("fcSearch");
      if (input) input.value = q;
      applyFilter(q);
    }
  }

  /* ---------- Página da matéria ---------- */

  function subjectLoadingHTML(track) {
    var meta = META[track.k] || {};
    return '' +
'<div class="fc-subject" style="--fc-sig:' + esc(sigColor(track.k)) + '">' +
  '<header class="fc-subject-head">' +
    '<button type="button" class="ghost fc-back" onclick="goToPage(\'dashboard\')">← Início</button>' +
    '<div class="fc-subject-titles">' +
      '<p class="fc-kicker">Matéria</p>' +
      '<h1 class="fc-subject-title">' + esc(track.name || track.k) + '</h1>' +
      '<p class="fc-subject-desc">' + esc(meta.desc || "") + '</p>' +
    '</div>' +
  '</header>' +
  '<p class="fc-loading" role="status">Carregando matéria…</p>' +
'</div>';
  }

  function emptyBox(message, actionsHtml) {
    return '<div class="fc-empty-box"><p>' + esc(message) + '</p>' + (actionsHtml || "") + '</div>';
  }

  function panelHead(title, lead) {
    return '<h2 class="fc-panel-title">' + esc(title) + '</h2>' + (lead ? '<p class="fc-panel-lead">' + esc(lead) + '</p>' : '');
  }

  function panelAulas(key, track, state) {
    var mods = modulesOf(key);
    var done = Array.isArray(state.done) ? state.done : [];
    var html = panelHead("Aulas", "Módulos em ordem de estudo. A próxima aula é liberada quando a anterior é concluída.");
    if (!mods.length) return html + emptyBox("Nenhum módulo disponível para esta matéria.");

    html += mods.map(function (m, mi) {
      var lvl = levelIdFor(key, mi);
      var lvlLabel = levelLabel(lvl);
      var modLessons = Array.isArray(m.lessons) ? m.lessons : [];
      var doneInModule = 0;
      var lessonsHTML = modLessons.map(function (l, li) {
        var id = key + "-" + mi + "-" + li;
        var prevId = null;
        if (li > 0) prevId = key + "-" + mi + "-" + (li - 1);
        else if (mi > 0) {
          var prevMods = mods[mi - 1].lessons || [];
          if (prevMods.length) prevId = key + "-" + (mi - 1) + "-" + (prevMods.length - 1);
        }
        var isDone = done.indexOf(id) !== -1;
        if (isDone) doneInModule++;
        var locked = !isDone && !!prevId && done.indexOf(prevId) === -1;
        var status = isDone ? "Concluída" : (locked ? "Bloqueada" : "Disponível");
        var statusClass = isDone ? "is-done" : (locked ? "is-locked" : "is-open");
        var title = l.title || ("Aula " + (li + 1));
        return '' +
'<article class="fc-lesson ' + statusClass + '" data-fc-lesson="' + esc(id) + '">' +
  '<div class="fc-lesson-main">' +
    '<h3 class="fc-lesson-title">' + esc(title) + '</h3>' +
    (l.objective ? '<p class="fc-lesson-obj">' + esc(l.objective) + '</p>' : '') +
    '<span class="fc-status ' + statusClass + '">' + status + '</span>' +
  '</div>' +
  '<div class="fc-lesson-actions">' +
    (locked
      ? '<span class="fc-locked-note">Conclua a aula anterior para liberar</span>'
      : '<button type="button" class="secondary" onclick="openLesson(\'' + esc(id) + '\')">' + (isDone ? "Revisar aula" : "Abrir aula") + '</button>' +
        '<button type="button" class="ghost" onclick="Focus.open(\'' + esc(id) + '\',\'subject\')" aria-label="Estudar ' + esc(title) + ' no modo foco">Foco</button>') +
  '</div>' +
'</article>';
      }).join("");

      return '' +
'<details class="fc-module" open>' +
  '<summary class="fc-module-sum">' +
    '<span class="fc-module-head">' +
      '<span class="fc-module-name"><span class="fc-module-num">' + (mi + 1) + '.</span> ' + esc(m.name || ("Módulo " + (mi + 1))) + '</span>' +
      '<span class="fc-module-meta">' + doneInModule + '/' + modLessons.length + ' aulas</span>' +
    '</span>' +
    '<span class="fc-module-level">' + levelSpan(lvl, lvlLabel) + '<span class="fc-level-name">' + esc(levelShort(lvlLabel)) + '</span></span>' +
  '</summary>' +
  '<div class="fc-module-body">' + (lessonsHTML || '<p class="muted small">Sem aulas neste módulo.</p>') + '</div>' +
'</details>';
    }).join("");
    html += toolsFooter("aulas");
    return html;
  }

  function labsForSubject(key) {
    var area = LAB_AREA[key];
    var catalog = Array.isArray(root.LAB_CATALOG) ? root.LAB_CATALOG : [];
    if (!area) return { area: "", labs: [] };
    return { area: area, labs: catalog.filter(function (lab) { return lab && lab.area === area; }) };
  }

  function panelLabs(key, track, state) {
    var info = labsForSubject(key);
    var tab = LAB_TAB[key];
    var html = panelHead("Labs", "Pratique os conceitos desta matéria em ambientes didáticos e laboratórios guiados.");
    var hasAny = false;

    if (tab) {
      hasAny = true;
      html += '' +
'<div class="fc-subcard">' +
  '<h3 class="fc-subcard-title">Laboratórios interativos</h3>' +
  '<p class="fc-small">Simulações e ambientes locais da plataforma, sem instalar nada.</p>' +
  '<div class="fc-actions">' +
    '<button type="button" class="secondary" onclick="CatalogSubject.openInteractiveLab(\'' + esc(key) + '\')">Abrir laboratório interativo</button>' +
  '</div>' +
'</div>';
    }

    if (!info.labs.length && !info.area) {
      html += emptyBox("Ainda não há labs do catálogo dedicados a esta matéria. Use os laboratórios interativos ou explore o catálogo completo.");
    }

    if (info.labs.length) {
      hasAny = true;
      html += '<div class="fc-subcard"><h3 class="fc-subcard-title">Labs do catálogo · ' + esc(info.area) + '</h3><ul class="fc-list">' +
        info.labs.map(function (lab) {
          return '' +
'<li class="fc-lab">' +
  '<div class="fc-lab-main">' +
    '<h4 class="fc-lab-title">' + esc(lab.title || lab.id) + '</h4>' +
    '<p class="fc-small muted">' + esc(lab.objective || "") + '</p>' +
  '</div>' +
  '<div class="fc-lab-actions">' +
    '<span class="fc-tag">' + esc(lab.level || "Base") + '</span>' +
    '<button type="button" class="secondary" onclick="LabCatalog.openDetails(\'' + esc(lab.id) + '\')">Ver detalhes</button>' +
  '</div>' +
'</li>';
        }).join("") +
      '</ul></div>';
    } else if (info.area) {
      hasAny = true;
      html += emptyBox("Os labs do catálogo da área de " + info.area + " ainda não estão disponíveis para esta matéria.");
    }

    if (!hasAny) {
      html += emptyBox("Ainda não há laboratórios dedicados a esta matéria no catálogo. Você pode explorar os laboratórios interativos e o catálogo completo.");
    }

    html += '<div class="fc-actions fc-actions-end">' +
      '<button type="button" class="secondary" onclick="goToPage(\'lab\')">Abrir laboratórios</button>' +
      '<button type="button" class="ghost" onclick="goToPage(\'catalog\')">Catálogo completo de labs</button>' +
    '</div>';
    html += toolsFooter("labs");
    return html;
  }

  function panelExercicios(key, track, state) {
    var mods = modulesOf(key);
    var total = 0;
    var lessonCount = 0;
    var html = panelHead("Exercícios", "Pratique por aula. Cada aula tem 10 questões com correção e explicação.");
    if (!mods.length) return html + emptyBox("Nenhum exercício disponível para esta matéria.");

    var groups = mods.map(function (m, mi) {
      var rows = (m.lessons || []).map(function (l, li) {
        var id = key + "-" + mi + "-" + li;
        var count = Array.isArray(l.exercises) ? l.exercises.length : 0;
        total += count;
        lessonCount++;
        return '' +
'<li class="fc-ex-row">' +
  '<span class="fc-ex-title">' + esc(l.title || ("Aula " + (li + 1))) + '</span>' +
  '<span class="fc-ex-count">' + count + ' questões</span>' +
  '<button type="button" class="secondary" onclick="CatalogSubject.practice(\'' + esc(id) + '\')" aria-label="Praticar exercícios de ' + esc(l.title || "aula") + '">Praticar</button>' +
'</li>';
      }).join("");
      if (!rows) return "";
      return '<section class="fc-ex-group"><h3 class="fc-ex-module">' + (mi + 1) + '. ' + esc(m.name || ("Módulo " + (mi + 1))) + '</h3><ul class="fc-ex-list">' + rows + '</ul></section>';
    }).join("");

    html += '<p class="fc-panel-lead"><strong>' + total + ' questões</strong> em ' + lessonCount + ' aulas.</p>' + groups;
    html += toolsFooter("exercicios");
    return html;
  }

  function summaryIndexBooks() {
    try {
      var idx = root.FORGE_SUMMARIES_INDEX;
      return idx && Array.isArray(idx.books) ? idx.books : [];
    } catch (e) { return []; }
  }

  function bookSummaryList() {
    try {
      var data = root.FORGE_BOOK_SUMMARIES;
      return data && Array.isArray(data.books) ? data.books : [];
    } catch (e) { return []; }
  }

  function booksForTrack(key) {
    try {
      var books = root.BOOKS;
      if (!Array.isArray(books)) return [];
      return books.filter(function (b) { return b && b.track === key; });
    } catch (e) { return []; }
  }

  /* Livros do acervo de matemática por matéria: Fundamentos fica com os
     títulos de introdução; Matemática recebe o acervo completo. */
  function mathBooksFor(key) {
    var books = summaryIndexBooks();
    if (key === "mathfund") {
      var intro = books.filter(function (b) { return norm(b.level || "") === "introducao"; });
      return intro.length ? intro : books;
    }
    return books;
  }

  function mappedBookSummaries(key) {
    return bookSummaryList().filter(function (book) {
      var tracks = BOOK_SUMMARY_TRACKS[book.id];
      return tracks && tracks.indexOf(key) !== -1;
    });
  }

  function panelResumos(key, track, state) {
    var html = panelHead("Resumos", "Resumos de estudo, análises de livros e fontes em PDF ligadas a esta matéria.");
    var any = false;

    if (key === "math" || key === "mathfund") {
      var mathBooks = mathBooksFor(key);
      if (mathBooks.length) {
        any = true;
        html += '<section class="fc-subcard"><h3 class="fc-subcard-title">Resumos de matemática</h3>' +
          '<p class="fc-small muted">Capítulos resumidos do acervo de matemática.</p><ul class="fc-list">' +
          mathBooks.map(function (book) {
            var chapters = Array.isArray(book.chapters) ? book.chapters.length : 0;
            return '' +
'<li class="fc-res-row">' +
  '<div class="fc-res-main"><h4 class="fc-res-title">' + esc(book.title || book.slug) + '</h4>' +
  '<p class="fc-small muted">' + esc(book.author || "") + ' · ' + chapters + ' capítulos</p></div>' +
  '<button type="button" class="secondary" onclick="CatalogSubject.openMathSummaries(\'' + esc(book.slug) + '\')" aria-label="Abrir resumos de ' + esc(book.title || "livro") + '">Abrir resumos</button>' +
'</li>';
          }).join("") + '</ul></section>';
      }
    }

    var mappedSummaries = mappedBookSummaries(key);
    if (mappedSummaries.length) {
      any = true;
      html += '<section class="fc-subcard"><h3 class="fc-subcard-title">Análises de livros</h3><ul class="fc-list">' +
        mappedSummaries.map(function (book) {
          var category = BOOK_CATEGORY_LABELS[book.category] || book.category || "Resumo";
          return '' +
'<li class="fc-res-row">' +
  '<div class="fc-res-main"><h4 class="fc-res-title">' + esc(book.title || book.id) + '</h4>' +
  '<p class="fc-small muted">' + esc(book.author || "") + ' · ' + esc(category) + '</p></div>' +
  '<button type="button" class="secondary" onclick="CatalogSubject.openBookSummary(\'' + esc(book.id) + '\')" aria-label="Ler resumo de ' + esc(book.title || "livro") + '">Ler resumo</button>' +
'</li>';
        }).join("") + '</ul></section>';
    }

    var pdfs = booksForTrack(key);
    if (pdfs.length) {
      any = true;
      html += '<section class="fc-subcard"><h3 class="fc-subcard-title">Livros e fontes em PDF</h3><ul class="fc-list">' +
        pdfs.map(function (book) {
          var url = String(book.url || "");
          var link = /^https?:\/\//i.test(url)
            ? '<a class="fc-link" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">Fonte oficial<span class="sr-only"> de ' + esc(book.title || "livro") + '</span></a>'
            : "";
          return '' +
'<li class="fc-res-row">' +
  '<div class="fc-res-main"><h4 class="fc-res-title">' + esc(book.title || "") + '</h4>' +
  '<p class="fc-small muted">' + esc(book.author || "") + ' · ' + esc(book.level || "Todos") + ' · ' + esc(book.license || "") + '</p></div>' +
  (link ? '<div class="fc-res-actions">' + link + '</div>' : '') +
'</li>';
        }).join("") + '</ul></section>';
    }

    if (!any) {
      html += emptyBox("Ainda não há resumos cadastrados diretamente para esta matéria. O acervo completo continua disponível na biblioteca.");
    }

    html += '<div class="fc-actions fc-actions-end">' +
      '<button type="button" class="secondary" onclick="goToPage(\'summaries\')">Livros &amp; Resumos</button>' +
      '<button type="button" class="ghost" onclick="goToPage(\'books\')">Livros em PDF</button>' +
    '</div>';
    html += toolsFooter("resumos");
    return html;
  }

  function projectsData() {
    try {
      if (typeof PROJECTS !== "undefined" && Array.isArray(PROJECTS)) return PROJECTS;
    } catch (e) {}
    return [];
  }

  function portfolioData() {
    var list = [];
    try { if (typeof PORTFOLIO !== "undefined" && Array.isArray(PORTFOLIO)) list = PORTFOLIO; } catch (e) {}
    return list;
  }

  function portfolioEvidence() {
    var list = [];
    try { if (typeof PORTFOLIO_EVIDENCE !== "undefined" && Array.isArray(PORTFOLIO_EVIDENCE)) list = PORTFOLIO_EVIDENCE; } catch (e) {}
    return list;
  }

  function portfolioDone(state, code, index) {
    var meta = state.mastery && typeof state.mastery === "object" ? state.mastery : {};
    return Boolean(meta["portfolio-" + code + "-" + index]);
  }

  function subjectProjectIndexes(key) {
    var out = [];
    Object.keys(PROJECT_TRACKS).forEach(function (index) {
      var tracks = PROJECT_TRACKS[index];
      if (tracks && tracks.indexOf(key) !== -1) out.push(Number(index));
    });
    out.sort(function (a, b) { return a - b; });
    return out;
  }

  function panelProjetos(key, track, state) {
    var all = projectsData();
    var indexes = subjectProjectIndexes(key);
    var labDone = Array.isArray(state.labDone) ? state.labDone : [];
    var html = panelHead("Projetos", "Projetos integradores e portfólio ligados a esta matéria. Marque os entregáveis conforme concluir.");
    var hasProjects = false;

    if (indexes.length) {
      hasProjects = true;
      html += '<section class="fc-projects"><h3 class="fc-group-title">Projetos da matéria</h3>' +
        indexes.map(function (index) {
          var p = all[index];
          if (!p) return "";
          var deliverables = Array.isArray(p[2]) ? p[2] : [];
          var doneDeliverables = deliverables.filter(function (_, j) { return labDone.indexOf("proj" + index + "-" + j) !== -1; }).length;
          return '' +
'<article class="fc-project" data-fc-project="' + index + '">' +
  '<div class="fc-project-head">' +
    '<h4 class="fc-project-title">' + esc(cleanText(p[0])) + '</h4>' +
    '<span class="fc-tag">' + esc(cleanText(p[3] || "Projeto")) + '</span>' +
  '</div>' +
  '<p class="fc-project-desc">' + esc(cleanText(p[1])) + '</p>' +
  '<p class="fc-small muted">' + doneDeliverables + ' de ' + deliverables.length + ' entregáveis marcados</p>' +
  '<div class="fc-checks">' +
    deliverables.map(function (item, j) {
      var labKey = "proj" + index + "-" + j;
      return '<label class="fc-check"><input type="checkbox" onchange="Storage.toggleLab(\'' + esc(labKey) + '\', this.checked)"' +
        (labDone.indexOf(labKey) !== -1 ? ' checked' : '') + '><span>' + esc(cleanText(item)) + '</span></label>';
    }).join("") +
  '</div>' +
'</article>';
        }).join("") + '</section>';
    }

    var allPortfolio = portfolioData();
    var evidence = portfolioEvidence();
    var portfolioItems = allPortfolio.filter(function (p) { return indexes.indexOf(Number(p.index)) !== -1; });
    if (portfolioItems.length && evidence.length) {
      html += '<section class="fc-portfolio"><h3 class="fc-group-title">Portfólio canônico P0–P10</h3><p class="fc-small muted">A conclusão aqui depende de evidência documentada, não só da entrega.</p>' +
        portfolioItems.map(function (p) {
          var done = evidence.filter(function (_, j) { return portfolioDone(state, p.code, j); }).length;
          return '' +
'<article class="fc-project fc-portfolio-item">' +
  '<div class="fc-project-head">' +
    '<h4 class="fc-project-title">' + esc(p.code) + ' · ' + esc(cleanText(p.title)) + '</h4>' +
    '<span class="fc-tag">' + done + '/' + evidence.length + ' evidências</span>' +
  '</div>' +
  (p.equivalent ? '<p class="fc-small muted">Equivalente: ' + esc(p.equivalent) + '</p>' : '') +
  '<div class="fc-checks">' +
    evidence.map(function (item, j) {
      return '<label class="fc-check"><input type="checkbox" onchange="togglePortfolio(\'' + esc(p.code) + '\',' + j + ', this.checked)"' +
        (portfolioDone(state, p.code, j) ? ' checked' : '') + '><span>' + esc(item) + '</span></label>';
    }).join("") +
  '</div>' +
'</article>';
        }).join("") + '</section>';
    }

    if (!hasProjects && !portfolioItems.length) {
      html += emptyBox("Os projetos integradores ainda não têm um item dedicado a esta matéria. Veja o catálogo completo para escolher um projeto transversal.");
    }

    html += '<div class="fc-actions fc-actions-end">' +
      '<button type="button" class="secondary" onclick="goToPage(\'projects\')">Ver todos os projetos</button>' +
      '<button type="button" class="ghost" onclick="goToPage(\'projects10\')">Portfólio FORGE 10</button>' +
    '</div>';
    html += toolsFooter("projetos");
    return html;
  }

  function tabCounts(key) {
    var total = 0;
    var track = findTrack(key);
    if (track) total = Number(track.lessons) || 0;
    else {
      modulesOf(key).forEach(function (m) { total += (m.lessons || []).length; });
    }
    var labs = labsForSubject(key).labs.length;
    var exercises = 0;
    modulesOf(key).forEach(function (m) {
      (m.lessons || []).forEach(function (l) { exercises += Array.isArray(l.exercises) ? l.exercises.length : 0; });
    });
    var summaries = 0;
    if (key === "math" || key === "mathfund") summaries += mathBooksFor(key).length;
    summaries += mappedBookSummaries(key).length;
    summaries += booksForTrack(key).length;
    var projects = subjectProjectIndexes(key).length;
    return { aulas: total, labs: labs, exercicios: exercises, resumos: summaries, projetos: projects };
  }

  function renderSubject(v, key, tab) {
    if (!v) return;
    var track = findTrack(key);
    if (!track) {
      v.innerHTML = '<div class="fc-subject"><p class="muted">Matéria não encontrada.</p>' +
        '<div class="fc-actions"><button type="button" class="secondary" onclick="goToPage(\'dashboard\')">← Todas as matérias</button></div></div>';
      return;
    }
    var deferredReady = isReady();
    var cur = deferredReady ? getCurriculumTrack(key) : null;
    if (!deferredReady || !cur || !Array.isArray(cur.modules)) {
      v.innerHTML = subjectLoadingHTML(track);
      if (!pendingSubject[key]) {
        pendingSubject[key] = true;
        if (root.forgeReady && typeof root.forgeReady.then === "function") {
          root.forgeReady.then(function () {
            pendingSubject[key] = false;
            var view = document.getElementById("view");
            if (view && view.dataset.page === "subject" && view.dataset.fcSubject === key) {
              if (typeof root.openSubject === "function") root.openSubject(key);
              else if (typeof root.render === "function") root.render();
            }
          });
        }
      }
      return;
    }

    var state = storageState();
    var meta = META[key] || {};
    var total = Number(track.lessons) || 0;
    var done = doneCount(state, key, total);
    var pct = pctOf(done, total);
    var lvl = levelIdFor(key, currentModuleIndex(key));
    var lvlLabel = levelLabel(lvl);
    var active = TABS.indexOf(tab) !== -1 ? tab : "aulas";
    var counts = tabCounts(key);
    var next = subjectContinue(key);
    var nextHint = next ? esc(next.title || "") : "Matéria concluída · revisar aula";

    var panels = {
      aulas: panelAulas(key, track, state),
      labs: panelLabs(key, track, state),
      exercicios: panelExercicios(key, track, state),
      resumos: panelResumos(key, track, state),
      projetos: panelProjetos(key, track, state)
    };

    var tabsHTML = TABS.map(function (tabKey) {
      var on = tabKey === active;
      var count = counts[tabKey];
      return '<button type="button" role="tab" class="fc-tab' + (on ? " is-active" : "") + '" id="fc-tab-' + tabKey +
        '" data-fc-tab="' + tabKey + '" aria-selected="' + (on ? "true" : "false") +
        '" aria-controls="fc-panel-' + tabKey + '" tabindex="' + (on ? "0" : "-1") +
        '" onclick="CatalogSubject.setTab(\'' + tabKey + '\')">' + TAB_LABELS[tabKey] +
        (count > 0 ? ' <span class="fc-tab-count">' + count + '</span>' : '') + '</button>';
    }).join("");

    var panelsHTML = TABS.map(function (tabKey) {
      var on = tabKey === active;
      return '<section class="fc-panel" id="fc-panel-' + tabKey + '" role="tabpanel" aria-labelledby="fc-tab-' + tabKey +
        '" tabindex="0"' + (on ? '' : ' hidden') + '>' + panels[tabKey] + '</section>';
    }).join("");

    v.innerHTML = '' +
'<div class="fc-subject" style="--fc-sig:' + esc(sigColor(key)) + '">' +
  '<header class="fc-subject-head">' +
    '<button type="button" class="ghost fc-back" onclick="goToPage(\'dashboard\')">← Início</button>' +
    '<div class="fc-subject-titles">' +
      '<p class="fc-kicker">Matéria</p>' +
      '<h1 class="fc-subject-title">' + esc(track.name || key) + '</h1>' +
      '<p class="fc-subject-desc">' + esc(meta.desc || "") + '</p>' +
    '</div>' +
    '<div class="fc-subject-progress">' +
      '<div class="fc-progress-copy">' +
        levelSpan(lvl, lvlLabel) +
        '<span class="fc-progress-text">' + done + ' de ' + total + ' aulas concluídas · ' + pct + '%</span>' +
      '</div>' +
      '<div class="fc-bar fc-bar-lg" role="progressbar" aria-label="Progresso em ' + esc(track.name || key) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-valuetext="' + done + ' de ' + total + ' aulas concluídas (' + pct + '%)"><i style="width:' + pct + '%"></i></div>' +
    '</div>' +
    '<div class="fc-subject-actions">' +
      '<button type="button" class="fc-cta" onclick="CatalogSubject.continueSubject(\'' + esc(key) + '\')">Continuar estudando</button>' +
      '<span class="fc-continue-hint">' + nextHint + '</span>' +
    '</div>' +
  '</header>' +
  '<div class="fc-tabs" role="tablist" aria-label="Seções da matéria" onkeydown="CatalogSubject.onTabKey(event)">' + tabsHTML + '</div>' +
  '<div class="fc-panels">' + panelsHTML + '</div>' +
'</div>';
  }

  function setTab(tab, focus) {
    if (TABS.indexOf(tab) === -1) return;
    TABS.forEach(function (key) {
      var btn = document.getElementById("fc-tab-" + key);
      var panel = document.getElementById("fc-panel-" + key);
      var on = key === tab;
      if (btn) {
        btn.setAttribute("aria-selected", on ? "true" : "false");
        btn.tabIndex = on ? 0 : -1;
        btn.classList.toggle("is-active", on);
      }
      if (panel) panel.hidden = !on;
    });
    if (typeof root.setSubjectTab === "function") root.setSubjectTab(tab, true);
    if (focus) {
      var activeBtn = document.getElementById("fc-tab-" + tab);
      if (activeBtn && typeof activeBtn.focus === "function") activeBtn.focus();
    }
  }

  function onTabKey(ev) {
    if (!ev || !ev.key) return;
    var key = ev.key;
    if (key !== "ArrowRight" && key !== "ArrowLeft" && key !== "Home" && key !== "End") return;
    var target = ev.target && typeof ev.target.closest === "function" ? ev.target.closest("[data-fc-tab]") : null;
    if (!target) return;
    ev.preventDefault();
    var currentTab = target.getAttribute("data-fc-tab");
    var index = TABS.indexOf(currentTab);
    if (index < 0) index = 0;
    var nextIndex = index;
    if (key === "ArrowRight") nextIndex = (index + 1) % TABS.length;
    else if (key === "ArrowLeft") nextIndex = (index - 1 + TABS.length) % TABS.length;
    else if (key === "Home") nextIndex = 0;
    else if (key === "End") nextIndex = TABS.length - 1;
    setTab(TABS[nextIndex], true);
  }

  function practice(id) {
    function open() {
      if (typeof root.openLesson === "function") root.openLesson(id);
      var target = document.getElementById("lesson-step-exercises");
      if (target && typeof target.scrollIntoView === "function") target.scrollIntoView({ block: "start" });
    }
    if (!isReady()) {
      if (root.forgeReady && typeof root.forgeReady.then === "function") root.forgeReady.then(open);
      else open();
      return;
    }
    open();
  }

  function openInteractiveLab(key) {
    var tab = LAB_TAB[key];
    if (!tab) return;
    if (typeof root.ForgeLabTab === "function") root.ForgeLabTab(tab);
    if (typeof root.goToPage === "function") root.goToPage("lab");
  }

  function openMathSummaries(slug) {
    try {
      if (root.SummariesPage && root.SummariesPage.state) {
        root.SummariesPage.state.book = String(slug || "");
        root.SummariesPage.state.query = "";
      }
    } catch (e) {}
    if (typeof root.goToPage === "function") root.goToPage("summaries");
  }

  function openBookSummary(id) {
    try {
      if (root.Forge9UI && typeof root.Forge9UI.goToBook === "function") {
        root.Forge9UI.goToBook(id);
        return;
      }
    } catch (e) {}
    if (typeof root.goToPage === "function") root.goToPage("summaries");
  }

  root.CatalogHome = {
    render: render,
    refresh: refresh,
    onSearch: onSearch,
    continueStudy: continueStudy,
    continueTarget: continueTarget,
    _order: ORDER,
    _meta: META
  };

  root.CatalogSubject = {
    render: renderSubject,
    setTab: setTab,
    onTabKey: onTabKey,
    continueSubject: continueSubject,
    practice: practice,
    openInteractiveLab: openInteractiveLab,
    openMathSummaries: openMathSummaries,
    openBookSummary: openBookSummary,
    _tabs: TABS,
    _projectTracks: PROJECT_TRACKS,
    _bookSummaryTracks: BOOK_SUMMARY_TRACKS,
    _labArea: LAB_AREA,
    _labTab: LAB_TAB
  };
})(typeof window !== "undefined" ? window : globalThis);
