/* ============================================================
   FORGE — js/forja-dados.js
   Catálogo único da interface nova: 13 matérias, 563 aulas,
   67 labs, resumos, análises, livros, fontes e projetos.
   Só dados e funções puras; nenhuma interface antiga é carregada.
   ============================================================ */
(function () {
  "use strict";

  var root = window;

  var TRILHA_KEYS = [
    "mathfund", "math", "c", "linux", "systems", "arch",
    "assembly", "networks", "databases", "software", "cs", "security", "ai"
  ];

  var TRILHAS = {
    mathfund: {
      chave: "mathfund",
      nome: "Matemática — Fundamentos",
      frase: "A base escolar da matemática — números, operações, frações, porcentagem, potências e divisibilidade — para quem precisa firmar o terreno antes da álgebra e do cálculo.",
      saberFazer: "Resolver problemas com números, frações, porcentagem e potências, explicando cada passo com clareza.",
      porque: "Etapa 1: firma a base escolar que sustenta a álgebra, o cálculo e a matemática discreta.",
      par: "Matemática — Fundamentos firma a base escolar (números, frações, porcentagem). Matemática é o curso seguinte, com álgebra, cálculo e tópicos avançados.",
      tom: "#9a6b2f",
      icone: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 17.5h7M17.5 14v7"/>'
    },
    math: {
      chave: "math",
      nome: "Matemática",
      frase: "A formação matemática completa — álgebra, geometria, funções, cálculo, probabilidade e matemática discreta — para quem quer pensar com rigor e resolver problemas.",
      saberFazer: "Modelar e resolver problemas de álgebra, funções, cálculo, probabilidade e matemática discreta.",
      porque: "Etapa 2: aprofunda a matemática depois da base escolar e alimenta programação, dados, segurança e IA.",
      par: "Matemática aprofunda álgebra, cálculo e tópicos avançados. Se você ainda precisa da base escolar, comece por Matemática — Fundamentos.",
      tom: "#8a4b3a",
      icone: '<path d="M4 19c4-1 6-4 7-8s3-7 9-7"/><path d="M4 5v14h16"/>'
    },
    c: {
      chave: "c",
      nome: "Programação em C",
      frase: "Programação em C do primeiro programa a ponteiros, memória, arquivos e sistemas POSIX, para quem quer entender como o software fala com a máquina.",
      saberFazer: "Escrever programas em C corretos e seguros, usando ponteiros, memória, arquivos e chamadas do sistema.",
      porque: "Etapa 3: primeira linguagem da trilha; ensina o computador a executar algoritmos e abre caminho para Linux e sistemas.",
      par: "",
      tom: "#4f6b56",
      icone: '<path d="M8 6 3 12l5 6"/><path d="M16 6l5 6-5 6"/><path d="M13.5 4l-3 16"/>'
    },
    linux: {
      chave: "linux",
      nome: "Linux e Terminal",
      frase: "O terminal e o sistema Linux no dia a dia — arquivos, processos, permissões, serviços, redes e shell scripting — para quem quer operar máquinas com confiança.",
      saberFazer: "Usar o terminal com segurança para navegar em arquivos, controlar processos, permissões, serviços e escrever scripts de shell.",
      porque: "Etapa 4: é o ambiente real onde programas em C rodam; terminal e processos tornam o aprendizado operável.",
      par: "",
      tom: "#6b5b3e",
      icone: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3"/><path d="M13 15h4"/>'
    },
    systems: {
      chave: "systems",
      nome: "Sistemas e Arquitetura",
      frase: "Como o sistema operacional gerencia processos, memória, arquivos e chamadas de sistema, para quem quer entender o software que dá vida ao computador.",
      saberFazer: "Explicar e usar processos, threads, memória virtual, arquivos e chamadas de sistema em um sistema operacional real.",
      porque: "Etapa 5: mostra como o sistema operacional coordena os recursos que a programação em C utiliza.",
      par: "Sistemas e Arquitetura cuida do software que gerencia o computador (processos, memória, arquivos). Arquitetura de Computadores cuida do hardware e do processador.",
      tom: "#5b6470",
      icone: '<rect x="4" y="3" width="16" height="6" rx="1"/><rect x="4" y="15" width="16" height="6" rx="1"/><path d="M8 6h.01M8 18h.01M12 9v6"/>'
    },
    arch: {
      chave: "arch",
      nome: "Arquitetura de Computadores",
      frase: "Do transistor e das portas lógicas ao processador, pipeline, caches e paralelismo, para quem quer entender o hardware por dentro.",
      saberFazer: "Acompanhar o caminho de uma instrução pelo processador e explicar o papel de portas lógicas, registradores, cache e pipeline.",
      porque: "Etapa 6: desce ao hardware que executa as instruções coordenadas pelo sistema operacional.",
      par: "Arquitetura de Computadores estuda o hardware (portas, CPU, cache). Sistemas e Arquitetura estuda o software que gerencia esses recursos.",
      tom: "#7a5b46",
      icone: '<rect x="7" y="7" width="10" height="10" rx="1"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>'
    },
    assembly: {
      chave: "assembly",
      nome: "Assembly",
      frase: "Registradores, pilha, chamadas de sistema e leitura de binários em Assembly, para quem quer enxergar o que o processador executa de verdade.",
      saberFazer: "Ler e escrever rotinas simples em Assembly, entendendo registradores, pilha, chamadas de sistema e o formato dos binários.",
      porque: "Etapa 7: liga software e máquina depois de arquitetura e sistemas, mostrando a instrução que o processador realmente executa.",
      par: "",
      tom: "#6c6250",
      icone: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h3M12 10h5M7 14h5M15 14h2"/>'
    },
    networks: {
      chave: "networks",
      nome: "Redes de Computadores",
      frase: "Como os dados viajam entre máquinas — camadas, TCP/IP, IPv6, DNS, HTTP, TLS, roteamento e sockets — para quem quer projetar e diagnosticar redes.",
      saberFazer: "Explicar e diagnosticar o caminho dos dados entre máquinas, de cabos e endereços IP a TCP, DNS, HTTP, TLS e sockets.",
      porque: "Etapa 8: depois de entender cada máquina, mostra como elas se comunicam e trocam dados.",
      par: "",
      tom: "#3f6b66",
      icone: '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M12 7v4M12 11l-5.5 5.5M12 11l5.5 5.5"/>'
    },
    databases: {
      chave: "databases",
      nome: "Banco de Dados e SQL",
      frase: "Modelagem relacional, SQL, índices, transações e projeto de banco, para quem quer guardar e consultar dados com confiança.",
      saberFazer: "Modelar um banco relacional, escrever consultas SQL corretas e explicar índices, transações e integridade dos dados.",
      porque: "Etapa 9: organiza e consulta os dados que as aplicações e os sistemas produzem.",
      par: "",
      tom: "#6d5944",
      icone: '<ellipse cx="12" cy="5" rx="7" ry="3"/><path d="M5 5v6c0 1.7 3.1 3 7 3s7-1.3 7-3V5"/><path d="M5 11v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>'
    },
    software: {
      chave: "software",
      nome: "Engenharia de Software",
      frase: "Requisitos, testes, arquitetura, revisão e entrega contínua, para quem quer construir software que dura e pode ser mantido por outras pessoas.",
      saberFazer: "Transformar requisitos em software testável, com arquitetura clara, revisão de código e entrega confiável.",
      porque: "Etapa 10: reúne práticas para construir e manter sistemas que usam programação, dados e infraestrutura.",
      par: "",
      tom: "#7b4f5c",
      icone: '<rect x="3" y="4" width="6" height="6" rx="1"/><rect x="15" y="14" width="6" height="6" rx="1"/><path d="M9 7h4a2 2 0 0 1 2 2v5"/>'
    },
    cs: {
      chave: "cs",
      nome: "Cybersecurity",
      frase: "A trilha defensiva da segurança — ameaças, riscos, hardening, monitoramento, resposta a incidentes e forense — para quem quer proteger sistemas e investigar ataques.",
      saberFazer: "Identificar ameaças e riscos, aplicar defesas em profundidade, monitorar, responder a incidentes e investigar evidências.",
      porque: "Etapa 11: aplica proteção e resposta a incidentes depois de conhecer sistemas, redes, dados e software.",
      par: "Cybersecurity é a trilha defensiva (ameaças, hardening, detecção, resposta, forense). Segurança e Criptografia constrói sistemas seguros (criptografia, TLS, autenticação, confiabilidade).",
      tom: "#8a4a33",
      icone: '<path d="M12 3 20 6v6c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'
    },
    security: {
      chave: "security",
      nome: "Segurança e Criptografia",
      frase: "Criptografia aplicada, TLS, autenticação, segurança de software e sistemas confiáveis, para quem quer construir sistemas seguros e resilientes.",
      saberFazer: "Aplicar criptografia, TLS, autenticação e boas práticas de segurança para construir e avaliar sistemas confiáveis.",
      porque: "Etapa 12: entra na construção criptográfica e confiável depois da base defensiva de Cybersecurity.",
      par: "Segurança e Criptografia foca em criptografia, TLS, autenticação e confiabilidade. Cybersecurity é a trilha defensiva de ameaças, detecção e resposta.",
      tom: "#3f5f4a",
      icone: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><path d="M12 15v2"/>'
    },
    ai: {
      chave: "ai",
      nome: "Inteligência Artificial e LLMs",
      frase: "Aprendizado de máquina, redes neurais, atenção, representações vetoriais, treinamento e ética, para quem quer entender modelos de linguagem e IA por dentro.",
      saberFazer: "Explicar como modelos de linguagem e redes neurais aprendem, avaliam respostas e podem ser usados com responsabilidade.",
      porque: "Etapa 13: fecha a trilha aplicando matemática, programação, dados e sistemas em inteligência artificial.",
      par: "",
      tom: "#755a34",
      icone: '<circle cx="12" cy="12" r="2"/><circle cx="5" cy="6" r="1.5"/><circle cx="19" cy="6" r="1.5"/><circle cx="5" cy="18" r="1.5"/><circle cx="19" cy="18" r="1.5"/><path d="M10.2 10.8 6.2 7.1M13.8 10.8l4-3.7M10.2 13.2l-4 3.7M13.8 13.2l4 3.7"/>'
    }
  };

  var ESCALA_DOMINIO = [
    { nivel: 0, nome: "não começado" },
    { nivel: 1, nome: "tentado" },
    { nivel: 2, nome: "familiar" },
    { nivel: 3, nome: "proficiente" },
    { nivel: 4, nome: "dominado" }
  ];

  var TABS = ["aulas", "labs", "exercicios", "resumos", "projetos"];
  var TAB_LABEL = { aulas: "Aulas", labs: "Labs", exercicios: "Exercícios", resumos: "Resumos", projetos: "Projetos" };

  var FERRAMENTAS = [
    {
      chave: "foco",
      nome: "Sessão de foco",
      grupo: "Estudar",
      descricao: "Estude em blocos de 25 minutos com pausa e registre o tempo na matéria escolhida.",
      href: "#/eu/ferramenta/foco"
    },
    {
      chave: "meta",
      nome: "Meta semanal",
      grupo: "Estudar",
      descricao: "Defina quantas horas quer estudar por semana e acompanhe o total registrado.",
      href: "#/eu/ferramenta/meta"
    },
    {
      chave: "mental",
      nome: "Treino mental",
      grupo: "Praticar",
      descricao: "Resolva cinco contas simples e acompanhe seus acertos ao longo do tempo.",
      href: "#/eu/ferramenta/mental"
    }
  ];

  /* ---------- utilidades de texto e formato ---------- */

  function fold(v) {
    return String(v == null ? "" : v).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  }
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function capFirst(s) {
    s = String(s == null ? "" : s);
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
  }
  function unique(arr) {
    var seen = Object.create(null), out = [];
    (arr || []).forEach(function (x) { var k = String(x); if (!seen[k]) { seen[k] = 1; out.push(x); } });
    return out;
  }
  function plural(n, um, varios) { return Number(n) === 1 ? um : varios; }
  function fmtDuracao(min) {
    var m = Math.max(0, Math.round(Number(min) || 0));
    var h = Math.floor(m / 60), r = m % 60;
    if (h && r) return h + " h " + r + " min";
    if (h) return h + " h";
    return r + " min";
  }
  function fmtHoras(valor) {
    var n = Number(valor) || 0;
    try {
      return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1, minimumFractionDigits: Number.isInteger(n) ? 0 : 1 }).format(n);
    } catch (e) { return String(Math.round(n * 10) / 10).replace(".", ","); }
  }
  function fmtMinutosComoHoras(min) {
    var m = Math.max(0, Math.round(Number(min) || 0));
    if (m < 60) return m + " min";
    return fmtDuracao(m);
  }
  function fmtDataSP(valor) {
    if (!valor) return "";
    var d;
    if (typeof valor === "string" && /^\d{4}-\d{2}-\d{2}$/.test(valor)) d = new Date(valor + "T12:00:00-03:00");
    else d = valor instanceof Date ? valor : new Date(valor);
    if (isNaN(d.getTime())) return "";
    try {
      return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric" }).format(d);
    } catch (e) { return d.toLocaleDateString("pt-BR"); }
  }
  function fmtDataCurtaSP(valor) {
    if (!valor) return "";
    var d = (typeof valor === "string" && /^\d{4}-\d{2}-\d{2}$/.test(valor)) ? new Date(valor + "T12:00:00-03:00") : (valor instanceof Date ? valor : new Date(valor));
    if (isNaN(d.getTime())) return "";
    try {
      return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "short" }).format(d);
    } catch (e) { return fmtDataSP(valor); }
  }
  function horaSP() {
    try {
      var parts = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
      var h = parts.filter(function (p) { return p.type === "hour"; })[0];
      return h ? Number(h.value) : new Date().getHours();
    } catch (e) { return new Date().getHours(); }
  }
  function saudacaoSP() {
    var h = horaSP();
    if (h < 12) return "Bom dia";
    if (h < 18) return "Boa tarde";
    return "Boa noite";
  }
  function urlSegura(u) {
    var s = String(u || "").trim();
    return /^https?:\/\//i.test(s) ? s : "";
  }

  /* ---------- currículo, módulos e aulas ---------- */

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

  var CURRICULUM = (root.CURRICULUM && typeof root.CURRICULUM === "object") ? root.CURRICULUM : {};

  var MODULOS_POR_TRILHA = {};
  var AULAS = [];
  var AULAS_POR_TRILHA = {};
  var AULAS_POR_ID = {};

  TRILHA_KEYS.forEach(function (k) {
    var t = CURRICULUM[k] || { modules: [] };
    var modsRaw = Array.isArray(t.modules) ? t.modules : [];
    var vistos = Object.create(null);
    var mods = modsRaw.map(function (m, mi) {
      var nome = cleanModuleName(k, mi, m && m.name);
      var repetido = false;
      if (vistos[nome]) { nome = nome + " — complemento"; repetido = true; }
      vistos[nome] = true;
      var total = modsRaw.length;
      var estagio;
      if (repetido || /complemento/i.test(nome)) estagio = "Revisão e aprofundamento";
      else if (k === "networks") estagio = mi < 2 ? "Base" : "Aprofundamento";
      else estagio = mi < Math.ceil(total / 2) ? "Base" : "Aprofundamento";
      var lessonsRaw = (m && Array.isArray(m.lessons)) ? m.lessons : [];
      var aulas = lessonsRaw.map(function (l, li) {
        var id = k + "-" + mi + "-" + li;
        var aula = Object.assign({}, l, {
          id: id,
          track: k,
          mi: mi,
          li: li,
          moduleName: nome,
          moduleNameRaw: (m && m.name) || nome,
          moduleStage: estagio,
          estimatedEffort: Number(l && l.estimatedEffort) || 0
        });
        AULAS.push(aula);
        AULAS_POR_ID[id] = aula;
        return aula;
      });
      return {
        k: k, mi: mi, nome: nome, nomeRaw: (m && m.name) || nome,
        estagio: estagio, aulas: aulas
      };
    });
    mods.forEach(function (mod) {
      mod.minutos = mod.aulas.reduce(function (s, a) { return s + (Number(a.estimatedEffort) || 0); }, 0);
    });
    MODULOS_POR_TRILHA[k] = mods;
    AULAS_POR_TRILHA[k] = [];
    mods.forEach(function (mod) { mod.aulas.forEach(function (a) { AULAS_POR_TRILHA[k].push(a); }); });
  });

  function moduloDaAula(aula) {
    if (!aula) return null;
    var mods = MODULOS_POR_TRILHA[aula.track] || [];
    return mods[aula.mi] || null;
  }

  /* ---------- laboratórios (67), cada um na sua matéria ---------- */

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

  function labTrackOf(lab) {
    if (!lab) return "";
    var a = String(lab.area || ""), id = String(lab.id || "");
    if (a === "Matemática") return MATHFUND_LABS.indexOf(id) !== -1 ? "mathfund" : "math";
    if (a === "C") return "c";
    if (a === "Redes") return "networks";
    if (a === "Linux") return "linux";
    if (a === "Engenharia") return "software";
    if (a === "Cybersecurity") return SECURITY_LABS.indexOf(id) !== -1 ? "security" : "cs";
    return "";
  }
  function prettifyLabTitle(t) {
    var s = String(t == null ? "" : t).replace(/`/g, "").replace(/\s+/g, " ").trim();
    return capFirst(s);
  }

  var LABS = ((root.LAB_CATALOG && Array.isArray(root.LAB_CATALOG)) ? root.LAB_CATALOG : []).map(function (raw) {
    var passos = Array.isArray(raw.steps) ? raw.steps.map(String) : [];
    var estimativa = Math.max(15, Math.min(45, passos.length * 5));
    return {
      id: raw.id,
      track: labTrackOf(raw),
      titulo: prettifyLabTitle(raw.title),
      area: raw.area || "",
      level: raw.level || "",
      prerequisites: Array.isArray(raw.prerequisites) ? raw.prerequisites.map(String) : [],
      objective: raw.objective || "",
      concepts: Array.isArray(raw.concepts) ? raw.concepts.map(String) : [],
      environment: raw.environment || "",
      safety: raw.safety || "",
      steps: passos,
      expectedResult: raw.expectedResult || "",
      evidence: raw.evidence || "",
      commonErrors: Array.isArray(raw.commonErrors) ? raw.commonErrors.map(String) : (Array.isArray(raw.commonMistakes) ? raw.commonMistakes.map(String) : []),
      reflection: Array.isArray(raw.reflection) ? raw.reflection.map(String) : [],
      extensions: Array.isArray(raw.extensions) ? raw.extensions.map(String) : [],
      executionType: raw.executionType || "simulado",
      executionLabel: LAB_TYPE_LABEL[raw.executionType] || "Simulado",
      executionNote: LAB_TYPE_NOTE[raw.executionType] || LAB_TYPE_NOTE.simulado,
      duracaoMin: estimativa,
      duracaoNota: "estimativa de 5 min por passo"
    };
  });
  var LABS_POR_TRILHA = {};
  var LABS_POR_ID = {};
  LABS.forEach(function (lab) {
    if (!LABS_POR_TRILHA[lab.track]) LABS_POR_TRILHA[lab.track] = [];
    LABS_POR_TRILHA[lab.track].push(lab);
    LABS_POR_ID[lab.id] = lab;
  });

  /* ---------- projetos (12 únicos, sem códigos internos) ---------- */

  var PROJECT_IDS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 14];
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
    12: ["linux", "c", "systems"],
    14: ["software"]
  };
  function cleanProjectTitle(t) {
    return String(t == null ? "" : t).replace(/^Integrador\s+\d+\s*[—–-]\s*/i, "").trim();
  }
  var PROJECTS_RAW = [];
  try {
    if (typeof PROJECTS !== "undefined" && Array.isArray(PROJECTS)) PROJECTS_RAW = PROJECTS;
    else if (Array.isArray(root.PROJECTS)) PROJECTS_RAW = root.PROJECTS;
  } catch (e) { PROJECTS_RAW = []; }
  var PROJETOS = PROJECT_IDS.map(function (idx) {
    var p = PROJECTS_RAW[idx] || [];
    return {
      idx: idx,
      tracks: (PROJECT_TRACKS[idx] || []).slice(),
      titulo: cleanProjectTitle(p[0] || ""),
      descricao: p[1] || "",
      entregaveis: Array.isArray(p[2]) ? p[2].map(String) : [],
      nivel: p[3] || "Projeto"
    };
  }).filter(function (p) { return p.titulo; });
  var PROJETOS_POR_TRILHA = {};
  TRILHA_KEYS.forEach(function (k) { PROJETOS_POR_TRILHA[k] = []; });
  PROJETOS.forEach(function (p) {
    p.tracks.forEach(function (k) { if (PROJETOS_POR_TRILHA[k]) PROJETOS_POR_TRILHA[k].push(p); });
  });

  /* ---------- resumos de livros, análises, livros e fontes ---------- */

  var SUMMARY_INDEX = root.FORGE_SUMMARIES_INDEX && Array.isArray(root.FORGE_SUMMARIES_INDEX.books) ? root.FORGE_SUMMARIES_INDEX : { books: [] };

  function summaryTrackOfSlug(slug) {
    return (slug === "O_Algebrista" || slug === "TQM_Fundamental") ? "mathfund" : "math";
  }
  function summaryBooksForTrack(k) {
    if (k !== "math" && k !== "mathfund") return [];
    return SUMMARY_INDEX.books.filter(function (b) { return summaryTrackOfSlug(b.slug) === k; });
  }
  function summaryBookBySlug(k, slug) {
    var list = summaryBooksForTrack(k);
    for (var i = 0; i < list.length; i++) if (list[i].slug === slug) return list[i];
    return null;
  }
  function chapterSlug(ch) {
    var id = String(ch && ch.id || "");
    var parts = id.split("/");
    return parts[parts.length - 1] || String((ch && ch.n) || "");
  }
  function findChapter(book, capParam) {
    if (!book || !Array.isArray(book.chapters)) return null;
    var p = String(capParam || "");
    if (!p) return null;
    for (var i = 0; i < book.chapters.length; i++) {
      var c = book.chapters[i];
      if (String(c.id) === p || chapterSlug(c) === p || String(c.n) === p) return c;
    }
    return null;
  }

  var ACCENT_FIX = {
    numericos: "numéricos", numeros: "números", funcoes: "funções", funcao: "função",
    equacoes: "equações", equacao: "equação", potencias: "potências", raizes: "raízes",
    angulos: "ângulos", poligonos: "polígonos", algebra: "álgebra", analitica: "analítica",
    progressoes: "progressões", combinatoria: "combinatória", piramides: "pirâmides",
    areas: "áreas", sequencias: "sequências", series: "séries", revisao: "revisão",
    introducao: "introdução", definicao: "definição", proposicional: "proposicional",
    logica: "lógica", aritmetica: "aritmética", geometrica: "geométrica",
    trigonometria: "trigonometria", matrizes: "matrizes", determinantes: "determinantes",
    probabilidade: "probabilidade", estatistica: "estatística", grandezas: "grandezas",
    medidas: "medidas", razoes: "razões", proporcoes: "proporções", financas: "finanças",
    circunferencia: "circunferência", triangulo: "triângulo", retangulo: "retângulo",
    relacoes: "relações", notacoes: "notações", operacoes: "operações",
    conjuntos: "conjuntos", inteiros: "inteiros", racionais: "racionais",
    expressoes: "expressões", produtos: "produtos", fatoracao: "fatoração",
    fracoes: "frações", inequacoes: "inequações", redutiveis: "redutíveis",
    topicos: "tópicos", metodo: "método", metodos: "métodos", exemplos: "exemplos",
    exercicios: "exercícios", exercicio: "exercício", capitulo: "capítulo",
    dominio: "domínio", resumo: "resumo"
  };
  function fixAccentsWords(s) {
    return String(s || "").replace(/\b([A-Za-zÀ-ÿ]+)\b/g, function (w) {
      var low = w.toLowerCase();
      var fix = ACCENT_FIX[low];
      if (!fix) return w;
      return w[0] === w[0].toUpperCase() ? fix.charAt(0).toUpperCase() + fix.slice(1) : fix;
    });
  }
  function tituloCapitulo(ch) {
    if (!ch) return "Capítulo";
    if (ch.kind === "overview") return "Visão geral do livro";
    var n = ch.n || "";
    var raw = String(ch.title || "").replace(/_/g, " ").replace(/\s+/g, " ").trim();
    var s = raw.replace(/^[—–-]\s*/, "").replace(/^Cap[ií]tulo\s+\d+\s*[—–:-]\s*/i, "").replace(/\s+\d{1,4}\s*$/, "").trim();
    s = s.replace(/operacoes\s+inteiros/i, "operações com inteiros");
    var letters = s.replace(/[^A-Za-zÀ-ÿ]/g, "");
    if (letters && letters === letters.toUpperCase()) {
      var temTema = /L[OÓ]GICA|GEOMETRIA|TRIGONOMETRIA|SEQU[ÊE]NCIAS|COMBINAT[ÓO]RIA|CONJUNTOS|FUN[ÇC][ÕO]ES|POLIN[ÔO]MIOS|PROBABILIDADE|ESTAT[ÍI]STICA|PROGRESS[ÃA]O|MATRIZES|DETERMINANTES|AN[ÁA]LISE|C[ÔO]NICAS|N[ÚU]MEROS|EQUA[ÇC][ÕO]ES/i;
      if ((/FUNDAMENTOS|ELEMENTAR|MATEM[AÁ]TICA/i.test(s) && !temTema) || /GELSON|IEZZI|MURAKAMI|DOLCE|HAZZAN|VASCONCELOS|LA[EÉ]RCIO|SAMUEL|OSVALDO|PIRES/i.test(s)) return "Capítulo " + n;
      s = s.toLowerCase();
    }
    s = fixAccentsWords(s);
    s = s.replace(/^cap[ií]tulo\s+\d+\s*[—–:-]\s*/i, "").trim();
    s = s.replace(/\s+—\s+exerc[ií]cios\s*$/i, "").trim();
    if (/^(gelson|iezzi|murakami|osvaldo|dolce|hazzan|samuel|pires|la[eé]rcio|vasconcelos)(\s|$)/i.test(s)) return "Capítulo " + n;
    if (/^fundamentos?\b/i.test(s) || /^elementar$/i.test(s) || /^matem[aá]tica(\s+elementar)?$/i.test(s) || /^exerc[ií]cios?$/i.test(s) || /^revis[aã]o$/i.test(s)) return "Capítulo " + n;
    s = s.replace(/\s+exerc[ií]cios?\s*$/i, " — exercícios").replace(/\s{2,}/g, " ").trim();
    if (!s) return "Capítulo " + n;
    s = s.charAt(0).toUpperCase() + s.slice(1);
    return s;
  }
  function rotuloCapitulo(ch) {
    if (!ch) return "";
    if (ch.kind === "overview") return "Visão geral do livro";
    var t = tituloCapitulo(ch);
    return /^Cap[íi]tulo\b/.test(t) ? t : "Capítulo " + ch.n + " — " + t;
  }

  var BOOK_SUMMARY_TRACKS = {
    "sicp": ["software", "cs"],
    "pragmatic-programmer": ["software"],
    "taocp-vol1": ["software", "math", "cs"],
    "design-patterns": ["software"],
    "clean-code": ["software"],
    "resumao-combinatoria": ["math", "mathfund"],
    "resumao-calculo-diferencial": ["math"],
    "resumao-grafos": ["math", "cs", "software"],
    "caderno-logica-proposicional": ["math", "mathfund", "cs"]
  };
  var ANALISES_RAW = (root.FORGE_BOOK_SUMMARIES && Array.isArray(root.FORGE_BOOK_SUMMARIES.books)) ? root.FORGE_BOOK_SUMMARIES.books : [];
  function analysesForTrack(k) {
    return ANALISES_RAW.filter(function (b) {
      var tr = BOOK_SUMMARY_TRACKS[b.id];
      return Array.isArray(tr) && tr.indexOf(k) !== -1;
    });
  }
  var ANALISES_POR_ID = {};
  ANALISES_RAW.forEach(function (b) { ANALISES_POR_ID[b.id] = b; });

  var BOOKS_RAW = (root.BOOKS && Array.isArray(root.BOOKS)) ? root.BOOKS : [];
  function booksForTrack(k) {
    return BOOKS_RAW.filter(function (b) {
      if (!b || b.track !== k) return false;
      if (b.area === "Ciências") return false;
      if (k === "math" || k === "mathfund") return b.area === "Matemática";
      return true;
    });
  }

  /* Fontes: LIBRARY_BASE + LIBRARY_EXTRA, deduplicadas por título normalizado (extra vence). */
  function normTitle(s) {
    return fold(s).replace(/\s+/g, " ").trim();
  }
  var FONTES_MAP = new Map();
  var libraryBase = [];
  try {
    if (typeof LIBRARY_BASE !== "undefined" && Array.isArray(LIBRARY_BASE)) libraryBase = LIBRARY_BASE;
    else if (Array.isArray(root.LIBRARY_BASE)) libraryBase = root.LIBRARY_BASE;
  } catch (e) { libraryBase = []; }
  libraryBase.forEach(function (x) {
    if (!Array.isArray(x)) return;
    var area = String(x[0] || ""), title = String(x[1] || ""), note = String(x[2] || ""), url = String(x[3] || ""), level = String(x[4] || "Todos");
    if (!title) return;
    FONTES_MAP.set(normTitle(title), {
      title: title, author: "", type: "referência", area: area, level: level,
      language: /[À-ÿ]/.test(title + note) || /pt\.|\.com\.br|\.org\.br|khanacademy/i.test(url) ? "pt-BR" : "en",
      free: false, license: "", url: url, note: note, priority: 2
    });
  });
  var libraryExtra = (root.LIBRARY_EXTRA && Array.isArray(root.LIBRARY_EXTRA)) ? root.LIBRARY_EXTRA : [];
  libraryExtra.forEach(function (r) {
    if (!r || !r.title) return;
    FONTES_MAP.set(normTitle(r.title), Object.assign({}, r));
  });
  var FONTES = Array.from(FONTES_MAP.values());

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
  var FONTES_POR_TRILHA = {};
  TRILHA_KEYS.forEach(function (k) { FONTES_POR_TRILHA[k] = []; });
  FONTES.forEach(function (r) {
    var k = resourceTrack(r);
    if (k && FONTES_POR_TRILHA[k]) FONTES_POR_TRILHA[k].push(r);
  });
  /* A base escolar compartilhafontes de matemática elementar com Matemática. */
  FONTES_POR_TRILHA.mathfund = FONTES_POR_TRILHA.math.filter(function (r) {
    return /Khan Academy|Ensino M[ée]dio|Prealgebra|Precalculus|Pr[ée]-c[áa]lculo|Pre?c[áa]lculo|Algebra and Trigonometry|[ÁA]lgebra e Trigonometria|Fundamentos de Matem[áa]tica Elementar|3Blue1Brown/i.test(r.title);
  });

  /* ---------- contadores e estatísticas por matéria ---------- */

  function totalExercicios(lista) {
    return (lista || []).reduce(function (s, a) { return s + (Array.isArray(a.exercises) ? a.exercises.length : 0); }, 0);
  }
  function contadores() {
    return {
      materias: TRILHA_KEYS.length,
      aulas: AULAS.length,
      labs: LABS.length,
      exercicios: totalExercicios(AULAS),
      projetos: PROJETOS.length,
      resumoLivros: SUMMARY_INDEX.books.length,
      capitulosResumo: SUMMARY_INDEX.books.reduce(function (s, b) { return s + (Array.isArray(b.chapters) ? b.chapters.length : 0); }, 0),
      analises: ANALISES_RAW.length,
      fontes: FONTES.length
    };
  }
  function resumoMateria(k) {
    var t = TRILHAS[k];
    var aulas = AULAS_POR_TRILHA[k] || [];
    var labs = LABS_POR_TRILHA[k] || [];
    return {
      chave: k,
      nome: t ? t.nome : k,
      aulas: aulas.length,
      minutos: aulas.reduce(function (s, a) { return s + (Number(a.estimatedEffort) || 0); }, 0),
      labs: labs.length,
      exercicios: totalExercicios(aulas),
      projetos: (PROJETOS_POR_TRILHA[k] || []).length,
      resumoLivros: summaryBooksForTrack(k).length,
      analises: analysesForTrack(k).length,
      livros: booksForTrack(k).length,
      fontes: (FONTES_POR_TRILHA[k] || []).length
    };
  }

  /* ---------- escala única de domínio (subindo só por prática certa) ---------- */

  function forjaDe(state, lessonId) {
    var st = state || {};
    var entry = st.progress && st.progress.lessons && st.progress.lessons[lessonId];
    return entry && entry.forja && typeof entry.forja === "object" ? entry.forja : null;
  }
  function sessaoDaAula(state, lessonId) {
    var f = forjaDe(state, lessonId);
    return f && f.sessao && typeof f.sessao === "object" ? f.sessao : null;
  }
  function aulaConcluida(state, lessonId) {
    return !!(state && Array.isArray(state.done) && state.done.indexOf(lessonId) !== -1);
  }
  function nivelAula(lessonId, state) {
    var st = state || {};
    if (aulaConcluida(st, lessonId)) return 4;
    var entry = st.progress && st.progress.lessons && st.progress.lessons[lessonId];
    if (entry && typeof entry === "object") {
      if (entry.mastered === true) return 4;
      var legacyScore = Number(entry.score);
      if (Number.isFinite(legacyScore) && legacyScore >= 8) return 4;
      var f = entry.forja && typeof entry.forja === "object" ? entry.forja : null;
      if (f) {
        if (Number(f.bestScore) >= 8) return 4;
        var tent = Number(f.tentativas) || 0, ac = Number(f.acertos) || 0;
        if (!tent && !ac) return 0;
        if (ac >= 6 && ac / Math.max(1, tent) >= 0.6) return 3;
        if (ac >= 3) return 2;
        return 1;
      }
      if (entry.feynman_synthesis || entry.last_reviewed_at || entry.sm2_card || (Number.isFinite(legacyScore) && legacyScore > 0)) {
        return Number.isFinite(legacyScore) && legacyScore >= 6 ? 3 : 2;
      }
    }
    return 0;
  }
  function resumoDominioMateria(k, state) {
    var aulas = AULAS_POR_TRILHA[k] || [];
    var n = aulas.length;
    var niveis = aulas.map(function (a) { return nivelAula(a.id, state); });
    var ativos = niveis.filter(function (x) { return x > 0; }).length;
    if (!n || !ativos) return { nivel: 0, nome: ESCALA_DOMINIO[0].nome, ativos: 0, total: n, distribucao: [n, 0, 0, 0, 0] };
    var dist = [0, 0, 0, 0, 0];
    niveis.forEach(function (x) { dist[x] += 1; });
    var familiar = dist[2] + dist[3] + dist[4];
    var proficiente = dist[3] + dist[4];
    var dominado = dist[4];
    function minimo(pct) { return Math.max(1, Math.ceil(n * pct)); }
    var nivel = 1;
    if (familiar >= minimo(0.15)) nivel = 2;
    if (proficiente >= minimo(0.35)) nivel = 3;
    if (dominado >= minimo(0.65)) nivel = 4;
    return { nivel: nivel, nome: ESCALA_DOMINIO[nivel].nome, ativos: ativos, total: n, distribucao: dist };
  }
  function minutosEstudados(k, state) {
    var st = state || {};
    var sessoes = Array.isArray(st.timerSessions) ? st.timerSessions : [];
    return sessoes.reduce(function (s, x) {
      if (!x || x.track !== k) return s;
      return s + (Number(x.duration) || 0);
    }, 0);
  }
  function diasComEstudo(state) {
    var st = state || {};
    var dias = Object.create(null);
    Object.keys(st.dayLog || {}).forEach(function (d) {
      if (Number(st.dayLog[d]) > 0) dias[String(d).slice(0, 10)] = true;
    });
    (Array.isArray(st.timerSessions) ? st.timerSessions : []).forEach(function (x) {
      if (x && x.date) dias[String(x.date).slice(0, 10)] = true;
    });
    return Object.keys(dias).length;
  }
  function conquistas(state) {
    var st = state || {};
    var doneKnown = (Array.isArray(st.done) ? st.done : []).filter(function (id) { return !!AULAS_POR_ID[id]; });
    var labsDone = (Array.isArray(st.labDone) ? st.labDone : []).filter(function (id) { return !!LABS_POR_ID[id]; });
    var materiasAtivas = TRILHA_KEYS.filter(function (k) { return resumoDominioMateria(k, st).ativos > 0; }).length;
    var dias = diasComEstudo(st);
    var lista = [
      { id: "primeiro-passo", titulo: "Primeiro passo", descricao: "Concluir a primeira aula.", valor: doneKnown.length, meta: 1, unidade: "aula concluída", unidadePlural: "aulas concluídas" },
      { id: "laboratorio-aberto", titulo: "Laboratório aberto", descricao: "Concluir o primeiro laboratório.", valor: labsDone.length, meta: 1, unidade: "lab concluído", unidadePlural: "labs concluídos" },
      { id: "rotina", titulo: "Ritmo de estudo", descricao: "Concluir 5 aulas.", valor: doneKnown.length, meta: 5, unidade: "aula concluída", unidadePlural: "aulas concluídas" },
      { id: "explorador", titulo: "Explorador", descricao: "Estudar pelo menos uma aula em 3 matérias diferentes.", valor: materiasAtivas, meta: 3, unidade: "matéria iniciada", unidadePlural: "matérias iniciadas" },
      { id: "base-solida", titulo: "Base sólida", descricao: "Concluir 20 aulas.", valor: doneKnown.length, meta: 20, unidade: "aula concluída", unidadePlural: "aulas concluídas" },
      { id: "constancia", titulo: "Constância", descricao: "Registrar estudo em 7 dias diferentes.", valor: dias, meta: 7, unidade: "dia com estudo", unidadePlural: "dias com estudo" },
      { id: "meio-caminho", titulo: "Meio caminho", descricao: "Concluir 50 aulas.", valor: doneKnown.length, meta: 50, unidade: "aula concluída", unidadePlural: "aulas concluídas" },
      { id: "todas-materias", titulo: "Trilha inteira", descricao: "Começar pelo menos uma aula em cada uma das 13 matérias.", valor: materiasAtivas, meta: TRILHA_KEYS.length, unidade: "matéria iniciada", unidadePlural: "matérias iniciadas" }
    ];
    return lista.map(function (c) {
      var alcancada = c.valor >= c.meta;
      return {
        id: c.id, titulo: c.titulo, descricao: c.descricao, alcancada: alcancada,
        progresso: Math.min(c.valor, c.meta), meta: c.meta, valor: c.valor,
        textoProgresso: alcancada ? "Conquistada" : (Math.min(c.valor, c.meta) + " de " + c.meta)
      };
    });
  }

  /* ---------- aulas: sequência de passos, sessão e continuação ---------- */

  function montarPassosAula(aula) {
    var passos = [{ tipo: "ideia" }];
    var exs = Array.isArray(aula.workedExamples) ? aula.workedExamples.filter(function (x) { return String(x == null ? "" : x).trim(); }) : [];
    exs.slice(0, 4).forEach(function (ex, i) { passos.push({ tipo: "exemplo", indice: i, exemplo: ex }); });
    var exercicios = Array.isArray(aula.exercises) ? aula.exercises : [];
    exercicios.forEach(function (_, i) { passos.push({ tipo: "exercicio", indice: i }); });
    passos.push({ tipo: "conclusao" });
    return passos;
  }
  function primeiroPassoExercicio(aula) {
    var passos = montarPassosAula(aula);
    for (var i = 0; i < passos.length; i++) if (passos[i].tipo === "exercicio") return i;
    return 0;
  }
  function normalizarSessao(sessao, aula, state) {
    var passos = montarPassosAula(aula);
    var nEx = Array.isArray(aula.exercises) ? aula.exercises.length : 0;
    var s = (sessao && typeof sessao === "object") ? Object.assign({}, sessao) : {};
    var passo = Number(s.passo);
    if (!Number.isFinite(passo)) passo = 0;
    passo = Math.max(0, Math.min(passos.length - 1, Math.floor(passo)));
    var respostas = Array.isArray(s.respostas) ? s.respostas.slice(0, nEx) : [];
    while (respostas.length < nEx) respostas.push(null);
    var dicas = Array.isArray(s.dicas) ? s.dicas.slice(0, nEx) : [];
    while (dicas.length < nEx) dicas.push(0);
    var agora = new Date().toISOString();
    return {
      passo: passo,
      respostas: respostas,
      dicas: dicas.map(function (n) { return Math.max(0, Math.min(2, Number(n) || 0)); }),
      iniciadaEm: s.iniciadaEm || agora,
      atualizadaEm: s.atualizadaEm || agora,
      concluida: !!s.concluida,
      concluidaEm: s.concluidaEm || null
    };
  }
  function sessaoEmAndamento(state) {
    var st = state || {};
    var lessons = st.progress && st.progress.lessons ? st.progress.lessons : {};
    var melhor = null;
    Object.keys(lessons).forEach(function (id) {
      var aula = AULAS_POR_ID[id];
      if (!aula) return;
      var s = lessons[id] && lessons[id].forja && lessons[id].forja.sessao;
      if (!s || typeof s !== "object" || s.concluida) return;
      var quando = String(s.atualizadaEm || s.iniciadaEm || "");
      if (!melhor || quando > melhor.quando) melhor = { id: id, aula: aula, sessao: s, quando: quando };
    });
    return melhor;
  }
  function sessaoEmAndamentoDaMateria(k, state) {
    var st = state || {};
    var lessons = st.progress && st.progress.lessons ? st.progress.lessons : {};
    var melhor = null;
    (AULAS_POR_TRILHA[k] || []).forEach(function (aula) {
      var entry = lessons[aula.id];
      var s = entry && entry.forja && entry.forja.sessao;
      if (!s || typeof s !== "object" || s.concluida) return;
      var quando = String(s.atualizadaEm || s.iniciadaEm || "");
      if (!melhor || quando > melhor.quando) melhor = { id: aula.id, aula: aula, sessao: s, quando: quando };
    });
    return melhor;
  }
  function proximaAulaPendente(k, state) {
    var aulas = AULAS_POR_TRILHA[k] || [];
    for (var i = 0; i < aulas.length; i++) if (!aulaConcluida(state, aulas[i].id)) return aulas[i];
    return null;
  }
  function indiceAulaNaTrilha(aula) {
    if (!aula) return -1;
    var aulas = AULAS_POR_TRILHA[aula.track] || [];
    for (var i = 0; i < aulas.length; i++) if (aulas[i].id === aula.id) return i;
    return -1;
  }
  function aulasConcluidas(state) {
    return (Array.isArray(state && state.done) ? state.done : []).filter(function (id) { return !!AULAS_POR_ID[id]; });
  }
  function ultimaAulaConcluida(state) {
    var done = Array.isArray(state && state.done) ? state.done : [];
    for (var i = done.length - 1; i >= 0; i--) if (AULAS_POR_ID[done[i]]) return AULAS_POR_ID[done[i]];
    return null;
  }
  function primeiraAulaPendenteGeral(state) {
    for (var i = 0; i < TRILHA_KEYS.length; i++) {
      var a = proximaAulaPendente(TRILHA_KEYS[i], state);
      if (a) return a;
    }
    return null;
  }
  function alvoContinuar(state) {
    var st = state || {};
    var emAndamento = sessaoEmAndamento(st);
    if (emAndamento) {
      return { tipo: "continuar", aula: emAndamento.aula, sessao: emAndamento.sessao, motivo: "sessao" };
    }
    var total = AULAS.length;
    var concluidas = aulasConcluidas(st).length;
    if (concluidas >= total) return { tipo: "revisao", aula: null, sessao: null, motivo: "tudo-concluido" };
    if (concluidas > 0) {
      var ultima = ultimaAulaConcluida(st);
      var prox = ultima ? proximaAulaPendente(ultima.track, st) : null;
      if (prox) return { tipo: "continuar", aula: prox, sessao: null, motivo: "proxima" };
    }
    var primeira = (proximaAulaPendente("mathfund", st) || primeiraAulaPendenteGeral(st)) || (AULAS_POR_TRILHA.mathfund && AULAS_POR_TRILHA.mathfund[0]) || AULAS[0];
    return { tipo: "comecar", aula: primeira, sessao: null, motivo: "inicio" };
  }
  function alvoMateria(k, state) {
    var st = state || {};
    var sessao = sessaoEmAndamentoDaMateria(k, st);
    if (sessao) return { aula: sessao.aula, sessao: sessao.sessao, tipo: "continuar" };
    var pendente = proximaAulaPendente(k, st);
    if (pendente) {
      var iniciou = resumoDominioMateria(k, st).ativos > 0 || aulasConcluidas(st).some(function (id) { return AULAS_POR_ID[id] && AULAS_POR_ID[id].track === k; });
      return { aula: pendente, sessao: null, tipo: iniciou ? "continuar" : "comecar" };
    }
    var aulas = AULAS_POR_TRILHA[k] || [];
    return { aula: aulas[0] || null, sessao: null, tipo: "rever" };
  }

  /* ---------- busca global única (agrupada por tipo, com a matéria em cada item) ---------- */

  var INDICE_BUSCA = null;
  var TIPO_ORDEM = ["Matérias", "Aulas", "Labs", "Resumos", "Projetos", "Ferramentas"];

  function construirIndiceBusca() {
    if (INDICE_BUSCA) return INDICE_BUSCA;
    var idx = [];
    function add(tipo, titulo, subtitulo, descricao, href, trackKey, extra) {
      var texto = fold([titulo, subtitulo, descricao, extra || ""].join(" "));
      idx.push({ tipo: tipo, titulo: titulo, subtitulo: subtitulo, descricao: descricao || "", href: href, track: trackKey || "", texto: texto, _ordem: idx.length });
    }
    TRILHA_KEYS.forEach(function (k, i) {
      var t = TRILHAS[k];
      add("Matérias", t.nome, "Etapa " + (i + 1) + " de 13", t.frase, "#/materia/" + k, k, t.saberFazer + " " + t.par);
    });
    AULAS.forEach(function (a) {
      var tn = TRILHAS[a.track] ? TRILHAS[a.track].nome : a.track;
      add("Aulas", a.title, tn + " · " + a.moduleName, a.objective || "", "#/materia/" + a.track + "/aula/" + a.id, a.track, a.intuition || "");
    });
    LABS.forEach(function (l) {
      var tn = TRILHAS[l.track] ? TRILHAS[l.track].nome : l.area;
      add("Labs", l.titulo, tn + " · " + l.level, l.objective || "", "#/materia/" + l.track + "/lab/" + l.id, l.track, l.concepts.join(" "));
    });
    SUMMARY_INDEX.books.forEach(function (b) {
      var k = summaryTrackOfSlug(b.slug), tn = TRILHAS[k].nome;
      add("Resumos", b.title + " — resumo do livro", tn + " · " + (b.author || ""), (b.chapters || []).length + " capítulos", "#/materia/" + k + "/resumo/" + b.slug, k, "");
      (b.chapters || []).forEach(function (c) {
        add("Resumos", tituloCapitulo(c) + " — " + b.title, tn + " · " + b.title, "Resumo de livro", "#/materia/" + k + "/resumo/" + b.slug + "/" + chapterSlug(c), k, c.theme || "");
      });
    });
    ANALISES_RAW.forEach(function (b) {
      (BOOK_SUMMARY_TRACKS[b.id] || []).forEach(function (k) {
        if (!TRILHAS[k]) return;
        add("Resumos", b.title + " — análise", TRILHAS[k].nome + " · " + (b.author || ""), (b.summary && b.summary[0]) || "", "#/materia/" + k + "/resumos", k, (b.keyIdeas || []).join(" "));
      });
    });
    BOOKS_RAW.forEach(function (b) {
      if (!b || !b.track || !TRILHAS[b.track]) return;
      if (booksForTrack(b.track).indexOf(b) === -1) return;
      add("Resumos", b.title + " — livro", TRILHAS[b.track].nome + " · " + (b.author || "Livro aberto"), b.note || "", "#/materia/" + b.track + "/resumos", b.track, b.area || "");
    });
    PROJETOS.forEach(function (p) {
      p.tracks.forEach(function (k) {
        if (!TRILHAS[k]) return;
        add("Projetos", p.titulo, TRILHAS[k].nome + " · " + p.nivel, p.descricao, "#/materia/" + k + "/projetos", k, p.entregaveis.join(" "));
      });
    });
    FERRAMENTAS.forEach(function (f) {
      add("Ferramentas", f.nome, "Eu · " + f.grupo, f.descricao, f.href, "", "ferramenta " + f.chave);
    });
    INDICE_BUSCA = idx;
    return idx;
  }

  function buscar(consulta, limitePorGrupo, escopo) {
    var termos = fold(consulta).split(/\s+/).filter(Boolean);
    var limite = limitePorGrupo || 6;
    var idx = construirIndiceBusca();
    if (escopo) idx = idx.filter(function (item) { return item.track === escopo && item.tipo !== "Matérias"; });
    if (!termos.length) return { grupos: [], total: 0, termos: [] };
    var achados = [];
    idx.forEach(function (item) {
      var ok = true, score = 0;
      var tituloFold = fold(item.titulo);
      for (var i = 0; i < termos.length; i++) {
        var term = termos[i];
        if (item.texto.indexOf(term) === -1) { ok = false; break; }
        if (tituloFold === term) score += 12;
        else if (tituloFold.indexOf(term) === 0) score += 8;
        else if (tituloFold.indexOf(term) !== -1) score += 6;
        else score += 2;
        if (fold(item.subtitulo).indexOf(term) !== -1) score += 1;
      }
      if (ok) achados.push({ item: item, score: score });
    });
    achados.sort(function (a, b) {
      return (b.score - a.score) || (TIPO_ORDEM.indexOf(a.item.tipo) - TIPO_ORDEM.indexOf(b.item.tipo)) || (a.item._ordem - b.item._ordem);
    });
    var porTipo = {};
    TIPO_ORDEM.forEach(function (t) { porTipo[t] = []; });
    achados.forEach(function (x) { (porTipo[x.item.tipo] = porTipo[x.item.tipo] || []).push(x.item); });
    var grupos = [];
    TIPO_ORDEM.forEach(function (t) {
      var arr = porTipo[t] || [];
      if (!arr.length) return;
      grupos.push({ tipo: t, total: arr.length, itens: arr.slice(0, limite), ocultos: Math.max(0, arr.length - limite) });
    });
    return { grupos: grupos, total: achados.length, termos: termos };
  }

  function urlResumo(k, livro, cap) {
    return "#/materia/" + encodeURIComponent(k) + "/resumo/" + encodeURIComponent(livro.slug) + (cap ? "/" + encodeURIComponent(chapterSlug(cap)) : "");
  }

  root.ForjaDados = {
    TRILHA_KEYS: TRILHA_KEYS,
    TRILHAS: TRILHAS,
    ESCALA_DOMINIO: ESCALA_DOMINIO,
    TABS: TABS,
    TAB_LABEL: TAB_LABEL,
    FERRAMENTAS: FERRAMENTAS,
    MODULOS_POR_TRILHA: MODULOS_POR_TRILHA,
    AULAS: AULAS,
    AULAS_POR_TRILHA: AULAS_POR_TRILHA,
    AULAS_POR_ID: AULAS_POR_ID,
    LABS: LABS,
    LABS_POR_TRILHA: LABS_POR_TRILHA,
    LABS_POR_ID: LABS_POR_ID,
    LAB_TYPE_NOTE: LAB_TYPE_NOTE,
    PROJETOS: PROJETOS,
    PROJETOS_POR_TRILHA: PROJETOS_POR_TRILHA,
    ANALISES_POR_ID: ANALISES_POR_ID,
    FONTES: FONTES,
    FONTES_POR_TRILHA: FONTES_POR_TRILHA,
    fold: fold, esc: esc, capFirst: capFirst, unique: unique, plural: plural,
    fmtDuracao: fmtDuracao, fmtHoras: fmtHoras, fmtMinutosComoHoras: fmtMinutosComoHoras,
    fmtDataSP: fmtDataSP, fmtDataCurtaSP: fmtDataCurtaSP, horaSP: horaSP, saudacaoSP: saudacaoSP, urlSegura: urlSegura,
    cleanModuleName: cleanModuleName, moduloDaAula: moduloDaAula,
    labTrackOf: labTrackOf, prettifyLabTitle: prettifyLabTitle,
    summaryTrackOfSlug: summaryTrackOfSlug, summaryBooksForTrack: summaryBooksForTrack,
    summaryBookBySlug: summaryBookBySlug, chapterSlug: chapterSlug, findChapter: findChapter,
    tituloCapitulo: tituloCapitulo, rotuloCapitulo: rotuloCapitulo, analysesForTrack: analysesForTrack, booksForTrack: booksForTrack,
    resourceTrack: resourceTrack, urlResumo: urlResumo,
    contadores: contadores, resumoMateria: resumoMateria,
    sessaoDaAula: sessaoDaAula, aulaConcluida: aulaConcluida,
    nivelAula: nivelAula, resumoDominioMateria: resumoDominioMateria, minutosEstudados: minutosEstudados,
    diasComEstudo: diasComEstudo, conquistas: conquistas,
    montarPassosAula: montarPassosAula, primeiroPassoExercicio: primeiroPassoExercicio,
    normalizarSessao: normalizarSessao, sessaoEmAndamento: sessaoEmAndamento,
    sessaoEmAndamentoDaMateria: sessaoEmAndamentoDaMateria, proximaAulaPendente: proximaAulaPendente,
    indiceAulaNaTrilha: indiceAulaNaTrilha, aulasConcluidas: aulasConcluidas,
    ultimaAulaConcluida: ultimaAulaConcluida, primeiraAulaPendenteGeral: primeiraAulaPendenteGeral,
    alvoContinuar: alvoContinuar, alvoMateria: alvoMateria,
    construirIndiceBusca: construirIndiceBusca, buscar: buscar,
    totalExercicios: totalExercicios
  };
})();
