/* ============================================================
   FORGE — storage.js
   Gerenciamento de estado, localStorage, export/import
   ============================================================ */

// FORGE 10.0 — namespace v10. As chaves v2/v3/v4/v5/v7/v8/v9 continuam
// legíveis e são preservadas (nunca apagadas) para garantir retrocompatibilidade
// total. A cadeia termina em v9 e só então promove para v10.
const STORE_KEY_V5 = "forge.study.v5";
const V7_KEY = "forge.study.v7";
const V8_KEY = "forge.study.v8";
const V9_KEY = "forge.study.v9";
const STORE_KEY = "forge.study.v10";
const V4_KEY = "forge.study.v4";
const LEGACY_KEYS = ["forge.study.v2", "forge.study.v3", V4_KEY, STORE_KEY_V5, V7_KEY, V8_KEY, V9_KEY];
const CURRENT_VERSION = 10;
// Cópia de segurança automática antes de qualquer migração/importação.
// A chave antiga é mantida por compatibilidade com backups já existentes;
// cada migração v4→v5 grava forge.study.v4.bak_[TIMESTAMP], v5→v7 grava
// forge.study.v5.bak_[TIMESTAMP], v7→v8 grava forge.study.v7.bak_[TIMESTAMP],
// v8→v9 grava forge.study.v8.bak_[TIMESTAMP] e v9→v10 grava
// forge_backup_v10_from_v9_[TIMESTAMP] (nome exigido pelo Volume 11).
const BACKUP_KEY = "forge.study.v2.lastBackup";
const V4_BACKUP_PREFIX = "forge.study.v4.bak_";
const V5_BACKUP_PREFIX = "forge.study.v5.bak_";
const V7_BACKUP_PREFIX = "forge.study.v7.bak_";
const V8_BACKUP_PREFIX = "forge.study.v8.bak_";
const V9_BACKUP_PREFIX = "forge.study.v9.bak_";
const V10_BACKUP_PREFIX = "forge_backup_v10_from_v9_";
const MIGRATION_KEY = "forge.study.v5.migration";
const V7_MIGRATION_KEY = "forge.study.v7.migration";
const V8_MIGRATION_KEY = "forge.study.v8.migration";
const V9_MIGRATION_KEY = "forge.study.v9.migration";
const V10_MIGRATION_KEY = "forge.study.v10.migration";
const V7_TMP_KEY = "forge.study.v7.tmp";
const V8_TMP_KEY = "forge.study.v8.tmp";
const V9_TMP_KEY = "forge.study.v9.tmp";
const V10_TMP_KEY = "forge.study.v10.tmp";
// Aditivo (funda??o de dados): metadados de escrita para multi-aba/indicador.
const LAST_GOOD_KEY = "forge.study.v10.lastGood";
const CORRUPT_BACKUP_PREFIX = "forge.study.corrupt.";
const TAB_ID = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : ('tab_' + Math.random().toString(36).slice(2));
let lastSeenRaw = null;
let lastSaveStatus = { state: 'idle', at: null, message: '' };
let saveStatusListener = null;

/* JSON Schema (subconjunto: type/required/properties/items/enum/min/max) usado
   para validar o estado antes de gravar e após a leitura. Nenhuma dependência
   externa: o validador roda no navegador e no Node/vm dos testes. */
const FORGE_V8_SCHEMA = {
  type: "object",
  required: ["version", "userId", "done", "mistakes", "cards", "progress", "settings", "forge4", "forge7", "forge8"],
  properties: {
    version: { type: "number", minimum: 1 },
    versionString: { type: "string" },
    userId: { type: "string" },
    created_at: { type: "number" },
    updated_at: { type: "number" },
    done: { type: "array", items: { type: "string" } },
    declared: { type: "array", items: { type: "string" } },
    mistakes: { type: "array", items: { type: "object" } },
    cards: { type: "object" },
    assessments: { type: "object" },
    mastery: { type: "object" },
    feynman: { type: "object" },
    notes: { type: "object" },
    hours: { type: "number", minimum: 0 },
    streak: { type: "number", minimum: 0 },
    xp: { type: "number", minimum: 0 },
    level: { type: "number", minimum: 1 },
    theme: { type: "string", enum: ["dark", "light"] },
    progress: { type: "object", required: ["tracks", "lessons"], properties: { tracks: { type: "object" }, lessons: { type: "object" } } },
    settings: { type: "object" },
    plan: { type: "object" },
    focus: { type: "object" },
    study: { type: "object" },
    forge4: { type: "object", required: ["masteryInvariant"], properties: { masteryInvariant: { type: "object" } } },
    forge7: { type: "object", required: ["schema", "masteryInvariant", "lc"], properties: { schema: { type: "string" }, masteryInvariant: { type: "object" }, lc: { type: "object" } } },
    forge8: { type: "object", required: ["schema", "masteryInvariant", "lc"], properties: { schema: { type: "string" }, masteryInvariant: { type: "object" }, lc: { type: "object" } } },
    isFirstVisit: { type: "boolean" },
    simLogs: { type: "array" }
  }
};

function validateAgainstSchema(value, schema, path = "$", errors = []) {
  if (!schema || typeof schema !== "object") return errors;
  const type = schema.type;
  const ok = type === "array" ? Array.isArray(value)
    : type === "object" ? (value !== null && typeof value === "object" && !Array.isArray(value))
    : type === "null" ? value === null
    : type === "number" ? (typeof value === "number" && Number.isFinite(value))
    : type === "integer" ? Number.isInteger(value)
    : typeof value === type;
  if (type && !ok) {
    errors.push(`${path}: esperado ${type}, recebido ${value === null ? "null" : typeof value}`);
    return errors;
  }
  if (schema.enum && !schema.enum.includes(value)) errors.push(`${path}: valor fora do enum permitido`);
  if (typeof value === "number") {
    if (Number.isFinite(schema.minimum) && value < schema.minimum) errors.push(`${path}: abaixo do mínimo ${schema.minimum}`);
    if (Number.isFinite(schema.maximum) && value > schema.maximum) errors.push(`${path}: acima do máximo ${schema.maximum}`);
  }
  if (Array.isArray(schema.required) && ok) {
    schema.required.forEach(key => {
      if (!(key in value)) errors.push(`${path}.${key}: campo obrigatório ausente`);
    });
  }
  if (schema.properties && ok && value && typeof value === "object") {
    Object.entries(schema.properties).forEach(([key, sub]) => {
      if (Object.prototype.hasOwnProperty.call(value, key)) {
        validateAgainstSchema(value[key], sub, `${path}.${key}`, errors);
      }
    });
  }
  if (schema.items && Array.isArray(value)) {
    value.forEach((item, i) => validateAgainstSchema(item, schema.items, `${path}[${i}]`, errors));
  }
  return errors;
}

function validateStateV8(state) {
  return validateAgainstSchema(state, FORGE_V8_SCHEMA);
}
/* FORGE 9.0 — o schema é estritamente aditivo: tudo que é válido no v8
   continua válido, com a exigência adicional do espaço forge9. */
const FORGE_V9_SCHEMA = {
  ...FORGE_V8_SCHEMA,
  required: [...FORGE_V8_SCHEMA.required, "forge9"],
  properties: {
    ...FORGE_V8_SCHEMA.properties,
    forge9: {
      type: "object",
      required: ["schema", "masteryInvariant", "lc"],
      properties: {
        schema: { type: "string" },
        masteryInvariant: { type: "object" },
        lc: { type: "object" },
        userSeed: { type: "number" },
        pwaVersion: { type: "number" }
      }
    }
  }
};
function validateStateV9(state) {
  return validateAgainstSchema(state, FORGE_V9_SCHEMA);
}
/* FORGE 10.0 — schema aditivo sobre o v9. Os campos canônicos do Mastery
   Engine ficam na raiz (conforme Volume 11); forge10 guarda apenas metadados
   de migração, invariantes e escalas — nunca uma segunda cópia dos dados. */
const FORGE_V10_SCHEMA = {
  ...FORGE_V9_SCHEMA,
  required: [...FORGE_V9_SCHEMA.required, "forge10", "masteryMap", "sm2PlusData",
    "errorLog10Cat", "whiteboardSnapshots", "onboardingCompleted"],
  properties: {
    ...FORGE_V9_SCHEMA.properties,
    schemaVersion: { type: "string" },
    masteryMap: { type: "object" },
    sm2PlusData: { type: "object" },
    errorLog10Cat: { type: "array", items: { type: "object" } },
    whiteboardSnapshots: { type: "object" },
    dailyGoal: { type: "number", minimum: 1 },
    onboardingCompleted: { type: "boolean" },
    forge10: {
      type: "object",
      required: ["schema", "masteryInvariant", "lc", "masteryScale", "errorTaxonomy", "hintLadder"],
      properties: {
        schema: { type: "string" },
        migratedAt: { type: "string" },
        sourceVersion: { type: "number", minimum: 1 },
        sourceChecksum: { type: "string" },
        userSeed: { type: "number" },
        pwaVersion: { type: "number" },
        masteryInvariant: { type: "object" },
        lc: { type: "object" },
        masteryScale: { type: "array", items: { type: "string" } },
        errorTaxonomy: { type: "array", items: { type: "string" } },
        hintLadder: { type: "array", items: { type: "number" } }
      }
    }
  }
};
function validateStateV10(state) {
  return validateAgainstSchema(state, FORGE_V10_SCHEMA);
}
// Alias histórico: módulos e testes antigos continuam chamando validateStateV7.
const validateStateV7 = validateStateV8;
const validateStateV6 = validateStateV8;

// FNV-1a 32-bit: usa a implementação compartilhada quando disponível e mantém
// uma cópia idêntica como fallback (storage.js também roda isolado em Node/vm).
function fnv1a32(value) {
  if (typeof window !== "undefined" && window.ForgeMathUtils?.fnv1a32) {
    return window.ForgeMathUtils.fnv1a32(value) >>> 0;
  }
  let h = 2166136261 >>> 0;
  const str = String(value == null ? "" : value);
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

// Serialização canônica: o checksum não depende da ordem das chaves do JSON.
function stableStringify(value) {
  if (value === null || typeof value !== "object") {
    const raw = JSON.stringify(value);
    return raw === undefined ? "null" : raw;
  }
  if (Array.isArray(value)) return "[" + value.map(stableStringify).join(",") + "]";
  return "{" + Object.keys(value).sort().map(k =>
    JSON.stringify(k) + ":" + stableStringify(value[k])
  ).join(",") + "}";
}

function checksumState(value) {
  return fnv1a32(stableStringify(value)).toString(16).padStart(8, "0");
}

function backupTimestamp() {
  return new Date().toISOString().replace(/[-:.TZ]/g, "");
}

// Critério invariante de domínio (schema v5): nota ≥ 8.0 e Feynman ≥ 30 chars.
function isLessonMastered(score, feynman) {
  const n = Number(score);
  return Number.isFinite(n) && n >= 8 && String(feynman || "").trim().length >= 30;
}

/* FORGE 10.0 — taxonomia de 10 categorias (Volume 9 §8). A ponte E1–E4 →
   10 categorias preserva a categoria legada em `legacyCategory`: nenhum
   registro histórico é reclassificado de forma destrutiva. */
const ERROR_CATEGORIES_10 = [
  "Erro Conceitual", "Erro de Procedimento", "Erro de Cálculo", "Erro de Interpretação",
  "Erro de Atenção", "Erro de Estratégia", "Pré-Requisito Ausente", "Resposta Incompleta",
  "Falha de Recuperação", "Aplicação Inadequada"
];
const LEGACY_ERROR_BRIDGE = { E1: 7, E2: 1, E3: 2, E4: 5 };
function mapLegacyErrorCategory(category, detail = "") {
  const raw = String(category || "").trim();
  if (/^[1-9]$|^10$/.test(raw)) return Number(raw);
  if (LEGACY_ERROR_BRIDGE[raw]) return LEGACY_ERROR_BRIDGE[raw];
  const text = String(detail || "").toLowerCase();
  if (/pr[ée]-?requisito|base/.test(text)) return 7;
  if (/aten[cç][aã]o|tdah|distra/.test(text)) return 5;
  if (/conceit/.test(text)) return 1;
  if (/interpreta|enunciado/.test(text)) return 4;
  if (/c[áa]lculo|conta/.test(text)) return 3;
  if (/estrat[ée]gia|m[ée]todo/.test(text)) return 6;
  return 0;
}

// Chave determinística do usuário: alimenta os embaralhamentos (FNV-1a + LCG).
// O prefixo v5 é preservado para que embaralhamentos antigos não mudem de ordem.
function userSeed(userId) {
  return fnv1a32(`forge-v5|${String(userId || "")}`) >>> 0;
}

/* FORGE 7.0 — LCG determinístico (a=1664525, c=1013904223, m=2^32).
   Math.imul + >>>0 implementa a aritmética modular de 32 bits sem perda. */
const V7_LCG = { a: 1664525, c: 1013904223, m: 4294967296 };
function lcgNext(seed) {
  return (Math.imul(seed >>> 0, V7_LCG.a) + V7_LCG.c) >>> 0;
}
function lcgFloat(seed) {
  return lcgNext(seed) / V7_LCG.m;
}
function lcgShuffle(items, seed) {
  const out = Array.isArray(items) ? items.slice() : [];
  let s = (seed >>> 0) || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = lcgNext(s);
    const j = s % (i + 1);
    const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
  }
  return out;
}

// Identificador local estável: usado como semente do embaralhamento
// determinístico (FNV-1a + LCG) junto com o ID da aula. Não é dado pessoal
// nem é enviado a qualquer serviço externo.
function makeUserId() {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch (e) { /* ambiente sem Web Crypto: usa o fallback abaixo */ }
  return "local-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}

function defaultState() {
  return {
    version: CURRENT_VERSION,
    versionString: "10.0.0",
    schemaVersion: "10.0",
    // Onboarding visual: apenas estados recém-criados começam com a flag ativa.
    isFirstVisit: true,
    userId: makeUserId(),
    created_at: Date.now(),
    updated_at: Date.now(),
    user_profile: {
      name: "Estudante Mestre",
      target_pace: "intensive",
      daily_goal_minutes: 90
    },
    // Projeção didática do schema v5. Os arrays/objetos planos (done, mastery,
    // cards, feynman...) permanecem intactos: progress é espelho aditivo.
    progress: { tracks: {}, lessons: {} },
    oral_exam_history: [],
    bug_hunt_history: [],
    crypto_lab_state: {},
    done: [],
    // Conclusão sem evidência: guardada separadamente, sem selo de domínio.
    declared: [],
    mistakes: [],
    cards: {},
    hours: 0,
    weeklyGoal: 7,
    sessionDate: null,
    streak: 0,
    dayLog: {},
    feynman: {},
    notes: {},
    // Novo padrão FORGE 3.0: OLED escuro. Usuários antigos mantêm o tema salvo.
    theme: "dark",
    labDone: [],
    lastVisit: isoDay(),
    placementDone: false,
    placementResult: null,
    timerSessions: [],
    mentalMathHistory: [],
    focus: {
      sessions: [],
      progress: {},
      goals: { dailyMinutes: 25, weeklyMinutes: 150 },
      lastSession: null
    },
    plan: {
      goal: null,
      weeklyHours: 5,
      deadline: null,
      enrolled: [],
      milestones: {},
      custom: []
    },
    assessments: {},
    // Enciclopédia (Fase 1) — domínio, evidências e metadados de recursos.
    mastery: {},
    /* FORGE 10.0 — campos canônicos do Science-Based Mastery Engine. */
    masteryMap: {},
    sm2PlusData: {},
    errorLog10Cat: [],
    whiteboardSnapshots: {},
    dailyGoal: 30,
    onboardingCompleted: false,
    labEvidence: {},
    resourceMeta: {},
    assessmentLog: [],
    // Evolução — estudo guiado, tutor local, fichas de artigo e diagnóstico de lacunas.
    // Espaço aditivo dentro do schema v3: nenhum dado antigo é sobrescrito.
    study: {
      sessions: {},
      tutor: {},
      articles: {},
      gaps: [],
      lastSessionKey: "",
      // Aditivo (fila de revis?o): revis?es futuras de aulas conclu?das (por lessonId).
      lessonReviews: {}
    },
    // Seção 11 — TDAH e gamificação.
    xp: 0,
    level: 1,
    xpLog: [],
    feynmanAwarded: {},
    shieldUsedWeek: null,
    tmvDoneToday: false,
    tmvDate: null,
    pomodoros: 0,
    pomodoroLog: [],
    redoStreak: 0,
    rewards: { daily: "", weekly: "", monthly: "" },
    settings: {
      animations: true,
      sound: false,
      compactMode: false,
      autoSave: true,
      fontScale: 15,
      highContrast: false
    },
    // FORGE 3.0 — espaços aditivos do schema v4. Nenhum campo antigo é sobrescrito.
    forge3: {
      trails: {},
      simulators: {
        logic: { runs: 0, lastRun: null },
        cpu: { runs: 0, lastRun: null },
        ai: { runs: 0, lastRun: null }
      },
      pwaVersion: 6,
      migratedAt: null
    },
    // FORGE 4.0 — espaços aditivos do schema v5. Nada do v4 é reestruturado.
    forge4: {
      migratedAt: null,
      sourceVersion: null,
      sourceChecksum: null,
      userSeed: 0,
      pwaVersion: 7,
      pedagogy: "7-degraus",
      masteryInvariant: { minScore: 8, minFeynmanChars: 30 },
      cryptoVersion: 1,
      booksIndex: null
    },
    // FORGE 7.0 — espaços aditivos do schema v7. Nenhum dado v5 é reestruturado.
    forge7: {
      schema: "forge.study.v7",
      migratedAt: null,
      sourceVersion: 5,
      sourceChecksum: null,
      userSeed: 0,
      pwaVersion: 8,
      masteryInvariant: { minScore: 8, minFeynmanChars: 30 },
      lc: { a: 1664525, c: 1013904223, m: 4294967296 },
      pedagogy: {
        didacticSteps: 7,
        historicalAutopsies: 10,
        curriculum: { math: ["M1", "M2", "M3", "M4", "M5", "M6"], computing: ["C1", "C2", "C3", "C4", "C5", "C6"] }
      },
      studyProtocol: { steps: [], activeStep: 0, bookKey: null, errorTaxonomy: ["E1", "E2", "E3", "E4"] },
      learningScience: { retrieval: 0, interleaving: 0, deliberate: 0, cognitiveLoad: 0, sleepHygiene: 0, implementationIntentions: [] },
      radar: { history: [] },
      masterSummaries: {},
      libraryVerified: []
    },
    // FORGE 8.0 — navegação unificada, micro-cards e didática de 12 regras.
    // Espaço aditivo: nada do v7 é reestruturado.
    forge8: {
      schema: "forge.study.v8",
      migratedAt: null,
      sourceVersion: 7,
      sourceChecksum: null,
      userSeed: 0,
      pwaVersion: 9,
      masteryInvariant: { minScore: 8, minFeynmanChars: 30 },
      lc: { a: 1664525, c: 1013904223, m: 4294967296 },
      nav: { groups: 6, subtitles: true, activeGroup: "painel" },
      onboarding: { step: 0, entryPoint: null, dailyGoal: "consistente", completedAt: null },
      home: { cycle: true, singlePrimaryAction: true },
      pedagogy: { rules: 12, template: "universo-narrado", tooltips: true },
      library: { tabs: ["livros", "pdfs", "resumos", "catalogo"], activeTab: "livros" },
      advancedRevealed: false,
      glossarySeen: []
    },
    // FORGE 9.0 — OMEGA / AssaadFlix. Catálogo em 4 abas, academia de cálculo
    // mental, simulador oral, caça-bug diária e trilhas 13/14. Espaço
    // aditivo: nenhum campo v8 é reestruturado.
    forge9: {
      schema: "forge.study.v9",
      migratedAt: null,
      sourceVersion: 8,
      sourceChecksum: null,
      userSeed: 0,
      pwaVersion: 10,
      masteryInvariant: { minScore: 8, minFeynmanChars: 30 },
      lc: { a: 1664525, c: 1013904223, m: 4294967296 },
      catalog: {
        libraryTabs: ["tecnicos", "classicos", "resumoes", "exercicios"],
        activeTab: "tecnicos",
        activeGroup: "painel",
        unified: true
      },
      onboarding: { step: 0, route: null, pace: "consistente", completedAt: null },
      mentalGym: { history: [], activeType: "addLR" },
      oralSim: { lastScore: null, passes: 0 },
      bugHunt: { streak: 0, lastDay: null },
      trilhas: { mental: false, humanas: false },
      bookSummaries: { activeBook: null, seen: [] }
    },
    // FORGE 10.0 — metadados do Mastery Engine. Os dados do motor (masteryMap,
    // sm2PlusData, errorLog10Cat, whiteboardSnapshots) vivem na raiz; aqui só
    // há proveniência da migração, invariantes e escalas normativas.
    forge10: {
      schema: "forge.study.v10",
      migratedAt: "",
      sourceVersion: 9,
      sourceChecksum: "",
      userSeed: 0,
      pwaVersion: 11,
      masteryInvariant: { minScore: 8, minFeynmanChars: 30, scaleMin: 0, scaleMax: 8 },
      lc: { a: 1664525, c: 1013904223, m: 4294967296 },
      masteryScale: [
        "N0 Não diagnosticado", "N1 Exposição inicial", "N2 Compreensão conceitual",
        "N3 Aplicação guiada", "N4 Aplicação independente", "N5 Domínio consolidado",
        "N6 Transferência", "N7 Sob pressão", "N8 Ensino / especialização"
      ],
      errorTaxonomy: ERROR_CATEGORIES_10.slice(),
      hintLadder: [1.0, 0.8, 0.6, 0.3, 0.0],
      evidenceDois: [
        "10.1111/j.1539-6053.2013.01316.x", "10.1186/s41235-017-0087-y",
        "10.1038/s44159-022-00089-1", "10.3389/feduc.2021.581216"
      ]
    },
    simLogs: []
  };
}

let state = null;

/* ---------- Utilitários de data (usados por erros, TMV e escudo) ---------- */

function isoDay(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return isoDay(new Date());
  try {
    const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' });
    const parts = fmt.formatToParts(d);
    const get = (type) => parts.find(p => p.type === type)?.value;
    const y = get('year'); const m = get('month'); const day = get('day');
    if (y && m && day) return y + '-' + m + '-' + day;
  } catch (e) { /* fallback */ }
  // Fallback: UTC (nunca deve acontecer em navegadores modernos).
  return d.toISOString().slice(0, 10);
}

function _isoDayFromYMD(y, m, d) {
  const dt = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d), 12, 0, 0));
  return dt.getUTCFullYear() + '-' + String(dt.getUTCMonth() + 1).padStart(2, '0') + '-' + String(dt.getUTCDate()).padStart(2, '0');
}

function addDaysISO(iso, days) {
  const base = String(iso || isoDay()).slice(0, 10);
  const m = base.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const dt = m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12, 0, 0)) : new Date();
  dt.setUTCDate(dt.getUTCDate() + Number(days || 0));
  return _isoDayFromYMD(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

// Chave da semana ISO (segunda-feira como in?cio). Usada para o escudo semanal.
function weekKey(date = new Date()) {
  const base = (date instanceof Date) ? isoDay(date) : String(date || isoDay()).slice(0, 10);
  const m = base.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const d = m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12, 0, 0)) : new Date();
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return d.getUTCFullYear() + '-W' + String(week).padStart(2, '0');
}

function levelFromXP(xp) {
  const n = Math.max(0, Number(xp) || 0);
  if (n < 300) return 1;
  if (n < 700) return 2;
  if (n < 1200) return 3;
  if (n < 2000) return 4;
  return 5 + Math.floor((n - 2000) / 1000);
}

function levelFloor(level) {
  const n = Math.max(1, Number(level) || 1);
  if (n === 1) return 0;
  if (n === 2) return 300;
  if (n === 3) return 700;
  if (n === 4) return 1200;
  if (n === 5) return 2000;
  return 2000 + (n - 5) * 1000;
}

// Normaliza estados antigos e incompletos sem descartar dados já salvos.
function _migrateDayPointersToLocalTZ(out) {
  // Migra??o aditiva/segura (sem apagar hist?rico): corrige apenas ponteiros de
  // "dia corrente" gravados no crit?rio UTC antigo (virada ?s 21h no Brasil).
  // dayLog/mistakes/xpLog/timerSessions permanecem intactos.
  try {
    if (!out || typeof out !== 'object') return out;
    if (!out.settings || typeof out.settings !== 'object' || Array.isArray(out.settings)) out.settings = { ...(defaultState().settings || {}) };
    if (out.settings.dayTzMigrationV1 === 'America/Sao_Paulo') return out;
    const now = new Date();
    const todayLocal = isoDay(now);
    const todayUTC = now.toISOString().slice(0, 10);
    // S? ajusta quando h? diverg?ncia real UTC x local (janela cr?tica).
    if (todayLocal !== todayUTC) {
      if (String(out.lastVisit || '').slice(0,10) === todayUTC) out.lastVisit = todayLocal;
      if (String(out.tmvDate || '').slice(0,10) === todayUTC) out.tmvDate = todayLocal;
    }
    // Marca??o aditiva documentada (campo novo dentro de settings existente).
    out.settings.dayTzMigrationV1 = 'America/Sao_Paulo';
  } catch (e) { /* nunca derruba */ }
  return out;
}

function normalizeState(raw) {
  const fresh = defaultState();
  // `Number(null)` é 0 (finito): uma semente ausente precisa ser tratada
  // explicitamente, senão o schema v9 rejeita a gravação com `null`.
  const validSeed = value => value !== null && value !== undefined && value !== ""
    && Number.isFinite(Number(value));
  // Versões posteriores à atual nunca são rebaixadas: preservamos o número original.
  const future = Number(raw && raw.version) > CURRENT_VERSION;
  const out = { ...fresh, ...(raw || {}), version: future ? Number(raw.version) : CURRENT_VERSION };
  if (typeof out.userId !== "string" || !out.userId) out.userId = fresh.userId;
  // FORGE 4.0: normalização aditiva — nenhum campo v4 é sobrescrito.
  if (!Number.isFinite(Number(out.created_at))) out.created_at = fresh.created_at;
  if (!Number.isFinite(Number(out.updated_at))) out.updated_at = Date.now();
  out.versionString = Number(out.version) >= 10 ? "10.0.0"
    : Number(out.version) >= 9 ? "9.0.0"
    : Number(out.version) >= 8 ? "8.0.0"
    : Number(out.version) >= 7 ? "7.0.0" : "5.0.0";
  // Flag de onboarding: somente um valor booleano explícito é preservado.
  if (typeof out.isFirstVisit !== "boolean") out.isFirstVisit = fresh.isFirstVisit;
  const profileRaw = out.user_profile && typeof out.user_profile === "object" && !Array.isArray(out.user_profile) ? out.user_profile : {};
  out.user_profile = { ...fresh.user_profile, ...profileRaw };
  const progressRaw = out.progress && typeof out.progress === "object" && !Array.isArray(out.progress) ? out.progress : {};
  out.progress = { ...fresh.progress, ...progressRaw };
  for (const key of ["tracks", "lessons"]) {
    const bucket = out.progress[key];
    out.progress[key] = bucket && typeof bucket === "object" && !Array.isArray(bucket) ? bucket : {};
  }

  // Migra??o aditiva dia local (America/Sao_Paulo) ? preserva hist?rico.
  _migrateDayPointersToLocalTZ(out);
  for (const key of ["oral_exam_history", "bug_hunt_history"]) {
    out[key] = Array.isArray(out[key]) ? out[key].slice(-200) : [];
  }
  const cryptoRaw = out.crypto_lab_state && typeof out.crypto_lab_state === "object" && !Array.isArray(out.crypto_lab_state) ? out.crypto_lab_state : {};
  out.crypto_lab_state = cryptoRaw;
  const forge4Raw = out.forge4 && typeof out.forge4 === "object" && !Array.isArray(out.forge4) ? out.forge4 : {};
  out.forge4 = { ...fresh.forge4, ...forge4Raw };
  out.forge4.masteryInvariant = { ...fresh.forge4.masteryInvariant, ...(forge4Raw.masteryInvariant || {}) };
  if (!Number.isFinite(Number(out.forge4.userSeed))) out.forge4.userSeed = userSeed(out.userId);
  // FORGE 7.0: mescla espaços aditivos sem apagar avaliações, radar ou notas já salvas.
  const forge7Raw = out.forge7 && typeof out.forge7 === "object" && !Array.isArray(out.forge7) ? out.forge7 : {};
  out.forge7 = { ...fresh.forge7, ...forge7Raw };
  out.forge7.schema = "forge.study.v7";
  // Invariante de domínio inalterado: nota ≥ 8 e Feynman ≥ 30 caracteres.
  out.forge7.masteryInvariant = { ...fresh.forge7.masteryInvariant };
  out.forge7.lc = { ...fresh.forge7.lc, ...(forge7Raw.lc || {}) };
  out.forge7.pedagogy = {
    ...fresh.forge7.pedagogy,
    ...(forge7Raw.pedagogy || {}),
    curriculum: {
      ...fresh.forge7.pedagogy.curriculum,
      ...((forge7Raw.pedagogy && forge7Raw.pedagogy.curriculum) || {})
    }
  };
  out.forge7.studyProtocol = { ...fresh.forge7.studyProtocol, ...(forge7Raw.studyProtocol || {}) };
  if (!Array.isArray(out.forge7.studyProtocol.steps)) out.forge7.studyProtocol.steps = [];
  out.forge7.learningScience = { ...fresh.forge7.learningScience, ...(forge7Raw.learningScience || {}) };
  if (!Array.isArray(out.forge7.learningScience.implementationIntentions)) out.forge7.learningScience.implementationIntentions = [];
  out.forge7.radar = { ...fresh.forge7.radar, ...(forge7Raw.radar || {}) };
  if (!Array.isArray(out.forge7.radar.history)) out.forge7.radar.history = [];
  for (const key of ["masterSummaries", "libraryVerified"]) {
    const bucket = out.forge7[key];
    out.forge7[key] = bucket && typeof bucket === "object" && !Array.isArray(bucket) ? bucket : (key === "libraryVerified" ? [] : {});
  }
  if (!Number.isFinite(Number(out.forge7.userSeed))) out.forge7.userSeed = lcgNext(userSeed(out.userId));
  // FORGE 8.0: mescla aditiva; o invariante permanece o mesmo do v5/v7.
  const forge8Raw = out.forge8 && typeof out.forge8 === "object" && !Array.isArray(out.forge8) ? out.forge8 : {};
  out.forge8 = { ...fresh.forge8, ...forge8Raw };
  out.forge8.schema = "forge.study.v8";
  out.forge8.masteryInvariant = { ...fresh.forge8.masteryInvariant };
  out.forge8.lc = { ...fresh.forge8.lc, ...(forge8Raw.lc || {}) };
  out.forge8.nav = { ...fresh.forge8.nav, ...(forge8Raw.nav || {}) };
  out.forge8.onboarding = { ...fresh.forge8.onboarding, ...(forge8Raw.onboarding || {}) };
  out.forge8.home = { ...fresh.forge8.home, ...(forge8Raw.home || {}) };
  out.forge8.pedagogy = { ...fresh.forge8.pedagogy, ...(forge8Raw.pedagogy || {}) };
  out.forge8.library = { ...fresh.forge8.library, ...(forge8Raw.library || {}) };
  if (!Array.isArray(out.forge8.library.tabs) || !out.forge8.library.tabs.length) {
    out.forge8.library.tabs = [...fresh.forge8.library.tabs];
  }
  if (!Array.isArray(out.forge8.glossarySeen)) out.forge8.glossarySeen = [];
  if (!validSeed(out.forge8.userSeed)) {
    out.forge8.userSeed = lcgNext(Number(out.forge7.userSeed) || userSeed(out.userId));
  }
  // FORGE 9.0: mescla aditiva; o invariante de domínio permanece idêntico.
  const forge9Raw = out.forge9 && typeof out.forge9 === "object" && !Array.isArray(out.forge9) ? out.forge9 : {};
  out.forge9 = { ...fresh.forge9, ...forge9Raw };
  out.forge9.schema = "forge.study.v9";
  out.forge9.masteryInvariant = { ...fresh.forge9.masteryInvariant };
  out.forge9.lc = { ...fresh.forge9.lc, ...(forge9Raw.lc || {}) };
  out.forge9.catalog = { ...fresh.forge9.catalog, ...(forge9Raw.catalog || {}) };
  if (!Array.isArray(out.forge9.catalog.libraryTabs) || !out.forge9.catalog.libraryTabs.length) {
    out.forge9.catalog.libraryTabs = [...fresh.forge9.catalog.libraryTabs];
  }
  out.forge9.onboarding = { ...fresh.forge9.onboarding, ...(forge9Raw.onboarding || {}) };
  const gymRaw = forge9Raw.mentalGym && typeof forge9Raw.mentalGym === "object" ? forge9Raw.mentalGym : {};
  out.forge9.mentalGym = { ...fresh.forge9.mentalGym, ...gymRaw };
  out.forge9.mentalGym.history = Array.isArray(out.forge9.mentalGym.history) ? out.forge9.mentalGym.history.slice(-500) : [];
  out.forge9.oralSim = { ...fresh.forge9.oralSim, ...(forge9Raw.oralSim || {}) };
  out.forge9.bugHunt = { ...fresh.forge9.bugHunt, ...(forge9Raw.bugHunt || {}) };
  out.forge9.trilhas = { ...fresh.forge9.trilhas, ...(forge9Raw.trilhas || {}) };
  out.forge9.bookSummaries = { ...fresh.forge9.bookSummaries, ...(forge9Raw.bookSummaries || {}) };
  if (!Array.isArray(out.forge9.bookSummaries.seen)) out.forge9.bookSummaries.seen = [];
  if (!validSeed(out.forge9.userSeed)) {
    out.forge9.userSeed = lcgNext(Number(out.forge8.userSeed) || Number(out.forge7.userSeed) || userSeed(out.userId));
  }
  // FORGE 10.0: mescla aditiva. O invariante e as escalas normativas são
  // reaplicados a cada leitura; os dados do motor na raiz nunca são apagados.
  const forge10Raw = out.forge10 && typeof out.forge10 === "object" && !Array.isArray(out.forge10) ? out.forge10 : {};
  out.forge10 = { ...fresh.forge10, ...forge10Raw };
  out.forge10.schema = "forge.study.v10";
  out.forge10.masteryInvariant = { ...fresh.forge10.masteryInvariant };
  out.forge10.lc = { ...fresh.forge10.lc, ...(forge10Raw.lc || {}) };
  out.forge10.masteryScale = [...fresh.forge10.masteryScale];
  out.forge10.errorTaxonomy = ERROR_CATEGORIES_10.slice();
  out.forge10.hintLadder = [1.0, 0.8, 0.6, 0.3, 0.0];
  if (!validSeed(out.forge10.userSeed)) {
    out.forge10.userSeed = lcgNext(Number(out.forge9.userSeed) || Number(out.forge8.userSeed)
      || Number(out.forge7.userSeed) || userSeed(out.userId));
  }
  for (const key of ["masteryMap", "sm2PlusData", "whiteboardSnapshots"]) {
    const bucket = out[key];
    out[key] = bucket && typeof bucket === "object" && !Array.isArray(bucket) ? bucket : {};
  }
  out.errorLog10Cat = Array.isArray(out.errorLog10Cat) ? out.errorLog10Cat.slice(-500) : [];
  out.dailyGoal = Number(out.dailyGoal) > 0 ? Number(out.dailyGoal) : fresh.dailyGoal;
  out.onboardingCompleted = Boolean(out.onboardingCompleted);
  if (typeof out.schemaVersion !== "string" || !out.schemaVersion) out.schemaVersion = "10.0";
  out.settings = { ...fresh.settings, ...((raw && raw.settings) || {}) };
  out.focus = { ...fresh.focus, ...((raw && raw.focus) || {}) };
  out.plan = { ...fresh.plan, ...((raw && raw.plan) || {}) };
  out.rewards = { ...fresh.rewards, ...((raw && raw.rewards) || {}) };
  // Espaços da Enciclopédia: objetos por chave, nunca substituídos por arrays/lixo.
  for (const key of ["mastery", "labEvidence", "resourceMeta"]) {
    out[key] = out[key] && typeof out[key] === "object" && !Array.isArray(out[key]) ? out[key] : {};
  }
  // Evolução: normaliza apenas o espaço novo, preservando o que já existir.
  const studyRaw = out.study && typeof out.study === "object" && !Array.isArray(out.study) ? out.study : {};
  out.study = { ...fresh.study, ...studyRaw };
  for (const key of ["sessions", "tutor", "articles"]) {
    const bucket = out.study[key];
    out.study[key] = bucket && typeof bucket === "object" && !Array.isArray(bucket) ? bucket : {};
  }
  out.study.gaps = Array.isArray(out.study.gaps) ? out.study.gaps.slice(-200) : [];
  out.study.lastSessionKey = typeof out.study.lastSessionKey === "string" ? out.study.lastSessionKey : "";
  // Aditivo (fila de revis?o): revis?es futuras de aulas conclu?das.
  // Chave: lessonId. N?o altera chaves/sem?ntica existentes de forge.study.*.
  const lr = out.study.lessonReviews;
  out.study.lessonReviews = (lr && typeof lr === 'object' && !Array.isArray(lr)) ? lr : {};
  out.assessmentLog = Array.isArray(out.assessmentLog) ? out.assessmentLog.slice(-300) : [];
  // FORGE 3.0: mescla os espaços aditivos sem descartar progresso de simuladores.
  const forge3Raw = out.forge3 && typeof out.forge3 === "object" && !Array.isArray(out.forge3) ? out.forge3 : {};
  out.forge3 = { ...fresh.forge3, ...forge3Raw };
  out.forge3.trails = forge3Raw.trails && typeof forge3Raw.trails === "object" && !Array.isArray(forge3Raw.trails) ? forge3Raw.trails : {};
  const simsRaw = forge3Raw.simulators && typeof forge3Raw.simulators === "object" && !Array.isArray(forge3Raw.simulators) ? forge3Raw.simulators : {};
  out.forge3.simulators = {};
  for (const key of ["logic", "cpu", "ai"]) {
    const sim = simsRaw[key] && typeof simsRaw[key] === "object" ? simsRaw[key] : {};
    out.forge3.simulators[key] = {
      runs: Number(sim.runs) || 0,
      lastRun: typeof sim.lastRun === "string" ? sim.lastRun : null
    };
  }
  out.simLogs = Array.isArray(out.simLogs) ? out.simLogs.slice(-200) : [];
  for (const key of ["done", "declared", "labDone", "timerSessions", "mentalMathHistory"]) {
    if (!Array.isArray(out[key])) out[key] = [];
  }
  out.xp = Number(out.xp) || 0;
  out.level = levelFromXP(out.xp);
  out.pomodoros = Number(out.pomodoros) || 0;
  out.xpLog = Array.isArray(out.xpLog) ? out.xpLog.slice(-200) : [];
  out.pomodoroLog = Array.isArray(out.pomodoroLog) ? out.pomodoroLog.slice(-200) : [];
  out.feynmanAwarded = out.feynmanAwarded && typeof out.feynmanAwarded === "object" ? out.feynmanAwarded : {};
  out.mistakes = Array.isArray(out.mistakes) ? out.mistakes.map(m => {
    const fixed = { ...m };
    fixed.category = ["E1", "E2", "E3", "E4"].includes(m.category) ? m.category : "";
    // Ponte E1–E4 → 10 categorias: o valor legado permanece intacto.
    if (fixed.category) {
      fixed.legacyCategory = fixed.legacyCategory || fixed.category;
      if (!fixed.category10) fixed.category10 = mapLegacyErrorCategory(fixed.category);
    }
    const cat10 = Number(fixed.category10);
    fixed.category10 = cat10 >= 1 && cat10 <= 10 ? cat10 : 0;
    fixed.date = m.date || isoDay();
    fixed.nextReview = m.nextReview || addDaysISO(fixed.date, 7);
    fixed.redoCount = Number(m.redoCount) || 0;
    fixed.corrected = Boolean(m.corrected);
    return fixed;
  }) : [];
  if (out.tmvDate !== isoDay()) {
    out.tmvDoneToday = false;
    out.tmvDate = null;
  }
  return out;
}

function _emitSaveStatus(stateName, message = '') {
  lastSaveStatus = { state: stateName, at: Date.now(), message };
  try { if (typeof saveStatusListener === 'function') saveStatusListener(lastSaveStatus); } catch (e) { /* indicador n?o deve quebrar app */ }
}

function getSaveStatus() { return { ...lastSaveStatus }; }
function onSaveStatus(fn) { saveStatusListener = typeof fn === 'function' ? fn : null; return lastSaveStatus; }

function _writeLastGood(raw, sourceKey) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const payload = JSON.stringify({ savedAt: new Date().toISOString(), sourceKey: sourceKey || STORE_KEY, raw });
    localStorage.setItem(LAST_GOOD_KEY, payload);
    return LAST_GOOD_KEY;
  } catch (e) { return null; }
}

function _readLastGood() {
  try {
    const envelope = localStorage.getItem(LAST_GOOD_KEY);
    if (!envelope) return null;
    const parsed = JSON.parse(envelope);
    if (!parsed || typeof parsed.raw !== 'string') return null;
    const stateParsed = JSON.parse(parsed.raw);
    if (!stateParsed || typeof stateParsed !== 'object') return null;
    return { raw: parsed.raw, state: stateParsed, sourceKey: parsed.sourceKey || STORE_KEY };
  } catch (e) { return null; }
}

function _backupCorruptRaw(raw, sourceKey) {
  if (!raw) return null;
  try {
    const key = CORRUPT_BACKUP_PREFIX + backupTimestamp();
    localStorage.setItem(key, JSON.stringify({
      savedAt: new Date().toISOString(),
      sourceKey: sourceKey || null,
      raw: typeof raw === 'string' ? raw : JSON.stringify(raw),
      reason: 'corrupt_or_migration_failure'
    }));
    return key;
  } catch (e) { return null; }
}

function getStateSummary(s) {
  const st = s && typeof s === 'object' ? s : {};
  return {
    version: Number(st.version) || 0,
    done: Array.isArray(st.done) ? st.done.length : 0,
    declared: Array.isArray(st.declared) ? st.declared.length : 0,
    xp: Number(st.xp) || 0,
    mistakes: Array.isArray(st.mistakes) ? st.mistakes.length : 0,
    hours: Number(st.hours) || 0,
    streak: Number(st.streak) || 0,
    cards: st.cards && typeof st.cards === 'object' ? Object.keys(st.cards).length : 0
  };
}

function mergeStates(remote, local) {
  // Merge conservador para multi-aba: nunca perde conclus?o/progresso j? salvo.
  const base = normalizeState(remote || {});
  const inc = normalizeState(local || {});
  const merged = { ...base, ...inc };
  const uniq = (a, b) => Array.from(new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])]));
  merged.done = uniq(base.done, inc.done);
  merged.declared = uniq(base.declared, inc.declared).filter(id => !merged.done.includes(id));
  merged.labDone = uniq(base.labDone, inc.labDone);
  merged.xp = Math.max(Number(base.xp) || 0, Number(inc.xp) || 0);
  merged.level = Math.max(Number(base.level) || 1, Number(inc.level) || 1, levelFromXP(merged.xp));
  merged.hours = Math.max(Number(base.hours) || 0, Number(inc.hours) || 0);
  merged.pomodoros = Math.max(Number(base.pomodoros) || 0, Number(inc.pomodoros) || 0);
  merged.streak = Math.max(Number(base.streak) || 0, Number(inc.streak) || 0);
  merged.lastVisit = [base.lastVisit, inc.lastVisit].filter(Boolean).sort().slice(-1)[0] || base.lastVisit || inc.lastVisit;
  merged.updated_at = Math.max(Number(base.updated_at) || 0, Number(inc.updated_at) || 0, Date.now());
  merged.dayLog = { ...(base.dayLog || {}), ...(inc.dayLog || {}) };
  for (const k of Object.keys(merged.dayLog)) merged.dayLog[k] = Math.max(Number((base.dayLog || {})[k]) || 0, Number((inc.dayLog || {})[k]) || 0, Number(merged.dayLog[k]) || 0);
  merged.notes = { ...(base.notes || {}), ...(inc.notes || {}) };
  merged.feynman = { ...(base.feynman || {}), ...(inc.feynman || {}) };
  merged.feynmanAwarded = { ...(base.feynmanAwarded || {}), ...(inc.feynmanAwarded || {}) };
  merged.cards = { ...(base.cards || {}), ...(inc.cards || {}) };
  merged.mastery = { ...(base.mastery || {}), ...(inc.mastery || {}) };
  merged.assessments = { ...(base.assessments || {}), ...(inc.assessments || {}) };
  merged.progress = { ...(base.progress || {}), ...(inc.progress || {}) };
  merged.progress.tracks = { ...(((base.progress || {}).tracks) || {}), ...(((inc.progress || {}).tracks) || {}) };
  merged.progress.lessons = { ...(((base.progress || {}).lessons) || {}), ...(((inc.progress || {}).lessons) || {}) };
  const byKey = (arr, keyFn) => {
    const out = []; const seen = new Set();
    for (const item of (Array.isArray(arr) ? arr : [])) { const k = keyFn(item); if (seen.has(k)) continue; seen.add(k); out.push(item); }
    return out;
  };
  merged.xpLog = byKey([...(Array.isArray(base.xpLog) ? base.xpLog : []), ...(Array.isArray(inc.xpLog) ? inc.xpLog : [])], x => JSON.stringify([x && x.date, x && x.amount, x && x.reason])).slice(-200);
  merged.pomodoroLog = byKey([...(Array.isArray(base.pomodoroLog) ? base.pomodoroLog : []), ...(Array.isArray(inc.pomodoroLog) ? inc.pomodoroLog : [])], x => JSON.stringify([x && x.date, x && x.minutes, x && x.type])).slice(-200);
  merged.timerSessions = byKey([...(Array.isArray(base.timerSessions) ? base.timerSessions : []), ...(Array.isArray(inc.timerSessions) ? inc.timerSessions : [])], x => JSON.stringify([x && x.date, x && x.duration, x && x.track, x && x.type])).slice(-500);
  merged.mistakes = byKey([...(Array.isArray(base.mistakes) ? base.mistakes : []), ...(Array.isArray(inc.mistakes) ? inc.mistakes : [])], x => (x && x.lesson || '') + '|' + (x && x.question || '') + '|' + (x && x.date || '')).slice(-500);
  merged.mentalMathHistory = byKey([...(Array.isArray(base.mentalMathHistory) ? base.mentalMathHistory : []), ...(Array.isArray(inc.mentalMathHistory) ? inc.mentalMathHistory : [])], x => JSON.stringify([x && x.date, x && x.correct, x && x.timeMs, x && x.difficulty])).slice(-500);
  merged.simLogs = byKey([...(Array.isArray(base.simLogs) ? base.simLogs : []), ...(Array.isArray(inc.simLogs) ? inc.simLogs : [])], x => JSON.stringify([x && x.at, x && x.simulator, x && x.detail])).slice(-200);
  // lessonReviews (aditivo): uni?o conservadora por lessonId (nunca perde revis?o futura).
  try {
    const blr = (((base.study || {}).lessonReviews) && typeof (base.study || {}).lessonReviews === 'object' && !Array.isArray((base.study || {}).lessonReviews)) ? (base.study || {}).lessonReviews : {};
    const ilr = (((inc.study || {}).lessonReviews) && typeof (inc.study || {}).lessonReviews === 'object' && !Array.isArray((inc.study || {}).lessonReviews)) ? (inc.study || {}).lessonReviews : {};
    const mlr = { ...blr, ...ilr };
    const allLrKeys = new Set([...Object.keys(blr), ...Object.keys(ilr)]);
    for (const k of allLrKeys) {
      const a = blr[k] && typeof blr[k] === 'object' && !Array.isArray(blr[k]) ? blr[k] : null;
      const b = ilr[k] && typeof ilr[k] === 'object' && !Array.isArray(ilr[k]) ? ilr[k] : null;
      if (a && b) {
        const an = String(a.nextReview || '').slice(0,10);
        const bn = String(b.nextReview || '').slice(0,10);
        if (bn > an) mlr[k] = { ...a, ...b };
        else if (an > bn) mlr[k] = { ...b, ...a };
        else {
          const arc = Number(a.reviewedCount)||0, brc = Number(b.reviewedCount)||0;
          mlr[k] = brc >= arc ? { ...a, ...b } : { ...b, ...a };
        }
      } else { mlr[k] = b || a || mlr[k]; }
    }
    if (!merged.study || typeof merged.study !== 'object') merged.study = {};
    merged.study.lessonReviews = mlr;
  } catch (e) { /* aditivo: nunca derruba merge */ }
  merged.version = CURRENT_VERSION;
  return normalizeState(merged);
}

function loadState() {
  let stored = null;
  let storedKey = null;
  let recovered = false;
  try {
    // v10 ? a fonte can??nica. Se ainda n?o existir, as chaves v9/v8/v7/v5/v4/v3/v2
    // s?o lidas em ordem e migradas ??" nenhuma delas ? apagada.
    stored = localStorage.getItem(STORE_KEY);
    if (stored) storedKey = STORE_KEY;
    if (!stored) {
      for (const legacyKey of LEGACY_KEYS) {
        const legacyRaw = localStorage.getItem(legacyKey);
        if (legacyRaw) {
          stored = legacyRaw;
          storedKey = legacyKey;
          break;
        }
      }
    }
    if (stored) {
      const parsed = JSON.parse(stored);
      const version = Number(parsed.version);
      if (version > CURRENT_VERSION) {
        // Estado de vers?o futura: usar sem rebaixar nem sobrescrever.
        state = normalizeState(parsed);
        lastSeenRaw = typeof stored === 'string' ? stored : JSON.stringify(state);
      } else if (version !== CURRENT_VERSION) {
        // Migra??o segura: migrateState/migrateV* j? fazem backup antes de mutar.
        // Aqui s? garantimos fallback sem derrubar o app.
        try {
          state = migrateState(parsed, false, stored, storedKey);
          lastSeenRaw = localStorage.getItem(STORE_KEY) || JSON.stringify(state);
          _writeLastGood(lastSeenRaw, STORE_KEY);
        } catch (migErr) {
          console.error('Erro na migra??o; preservando original e usando fallback seguro:', migErr);
          _backupCorruptRaw(stored, storedKey);
          recovered = true;
          const lastGood = _readLastGood();
          if (lastGood && Number(lastGood.state && lastGood.state.version) === CURRENT_VERSION) {
            state = normalizeState(lastGood.state);
            lastSeenRaw = lastGood.raw;
            try { if (typeof toast === 'function') toast('N?o foi poss?vel migrar seus dados com seguran?a. Carregamos o ?ltimo backup seguro.'); } catch (e) {}
          } else {
            // Fallback seguro: preserva o que for poss?vel, mas N?O sobrescreve a chave can?nica.
            state = normalizeState(parsed);
            lastSeenRaw = localStorage.getItem(STORE_KEY) || null;
            try { if (typeof toast === 'function') toast('N?o foi poss?vel migrar seus dados com seguran?a. Seu original foi preservado em backup; o app abriu em modo seguro.'); } catch (e) {}
          }
        }
      } else {
        state = normalizeState(parsed);
        lastSeenRaw = typeof stored === 'string' ? stored : JSON.stringify(state);
        _writeLastGood(lastSeenRaw, storedKey || STORE_KEY);
      }
    } else {
      state = defaultState();
      lastSeenRaw = null;
    }
  } catch (e) {
    console.error("Erro ao carregar estado:", e);
    // Preserva a string corrompida antes de qualquer substitui???o em mem??ria.
    try { backupState(stored); } catch (e2) {}
    try { backupRawSnapshot(stored, storedKey); } catch (e2) {}
    try { _backupCorruptRaw(stored, storedKey); } catch (e2) {}
    recovered = true;
    const lastGood = _readLastGood();
    if (lastGood && Number(lastGood.state && lastGood.state.version) === CURRENT_VERSION) {
      state = normalizeState(lastGood.state);
      lastSeenRaw = lastGood.raw;
      try { if (typeof toast === 'function') toast('Detectamos um problema nos dados salvos. Carregamos o ?ltimo backup seguro.'); } catch (e2) {}
    } else {
      state = defaultState();
      lastSeenRaw = localStorage.getItem(STORE_KEY) || null;
      try { if (typeof toast === 'function') toast('Detectamos um problema nos dados salvos. Um backup foi preservado e o app abriu em modo seguro.'); } catch (e2) {}
    }
  }
  try { if (!recovered) updateStreak(); } catch (e) { console.warn('Falha ao atualizar streak (n?o bloqueante):', e); }
  _emitSaveStatus('idle', '');
  return state;
}

// Backup com timestamp por versão de origem (v4→v5, v5→v7, v7→v8, v8→v9 e
// v9→v10 conforme a especificação). O destino é explícito em cada chamada.
function backupRawSnapshot(raw, sourceKey = V4_KEY, forcedPrefix = null, toKey = V9_KEY) {
  if (!raw) return null;
  const version = sourceKey === V4_KEY ? 4
    : sourceKey === STORE_KEY_V5 ? 5
    : sourceKey === V7_KEY ? 7
    : sourceKey === V8_KEY ? 8
    : sourceKey === V9_KEY ? 9
    : sourceKey === STORE_KEY ? 10
    : Number(safeParse(raw)?.version) || 4;
  const prefix = forcedPrefix || (version >= 10 ? V10_BACKUP_PREFIX
    : version >= 9 ? V9_BACKUP_PREFIX
    : version >= 8 ? V8_BACKUP_PREFIX
    : version >= 7 ? V7_BACKUP_PREFIX
    : version >= 5 ? V5_BACKUP_PREFIX : V4_BACKUP_PREFIX);
  const key = `${prefix}${backupTimestamp()}`;
  const parsed = safeParse(raw);
  try {
    localStorage.setItem(key, JSON.stringify({
      savedAt: new Date().toISOString(),
      from: `forge.study.v${version}`,
      to: toKey,
      version,
      checksum: checksumState(parsed),
      algorithm: "FNV-1a-32",
      state: typeof parsed === "string" ? raw : parsed
    }));
    return key;
  } catch (e) {
    console.warn("Não foi possível criar backup versionado:", e);
    return null;
  }
}

function safeParse(raw) {
  try { return JSON.parse(raw); } catch (e) { return raw; }
}

// Guarda o estado original antes de qualquer migração. Nunca apaga um backup anterior
// se a gravação falhar, e não tenta salvar novamente durante a importação.
function backupState(raw) {
  if (!raw) return false;
  const isRawText = typeof raw === "string";
  try {
    localStorage.setItem(BACKUP_KEY, JSON.stringify({
      savedAt: new Date().toISOString(),
      version: isRawText ? CURRENT_VERSION : (Number(raw.version) || 1),
      state: raw,
      ...(isRawText ? { corrupted: true } : {})
    }));
    return true;
  } catch (e) {
    console.warn("Não foi possível criar backup automático:", e);
    return false;
  }
}

// v4 → v5: transformação aditiva, com backup antes de qualquer mutação e
// verificação da gravação. Retorna o estado migrado; em caso de falha de
// integridade, o payload original é restaurado e o erro é sinalizado.
function migrateV4ToV5(oldState, rawText = null, skipBackup = false) {
  const sourceVersion = Number(oldState?.version) || 4;
  const raw = rawText || JSON.stringify(oldState);
  const checksum = checksumState(oldState);
  const declared = oldState?.forge4?.sourceChecksum || oldState?.forge4?.migration?.sourceChecksum || null;
  if (declared && declared !== checksum) {
    const err = new Error(`Checksum divergente (${declared} ≠ ${checksum}): migração abortada`);
    err.code = "CHECKSUM_MISMATCH";
    err.declared = declared;
    err.checksum = checksum;
    throw err;
  }
  let backupKey = null;
  if (!skipBackup) {
    backupState(oldState);
    backupKey = backupRawSnapshot(raw, V4_KEY, null, STORE_KEY_V5);
  }
  const migrated = normalizeState(oldState);
  if (!migrated.placementDone) migrated.placementDone = false;
  if (!Array.isArray(migrated.plan.enrolled)) migrated.plan.enrolled = [];
  if (!Array.isArray(migrated.plan.custom)) migrated.plan.custom = [];
  if (!migrated.plan.milestones || typeof migrated.plan.milestones !== "object") migrated.plan.milestones = {};
  if (!migrated.assessments || typeof migrated.assessments !== "object") migrated.assessments = {};
  if (!migrated.focus || typeof migrated.focus !== "object") migrated.focus = defaultState().focus;
  if (!migrated.focus.goals || typeof migrated.focus.goals !== "object") migrated.focus.goals = defaultState().focus.goals;
  if (!migrated.forge3.migratedAt) migrated.forge3.migratedAt = new Date().toISOString();

  migrated.version = 5;
  migrated.versionString = "5.0.0";
  migrated.updated_at = Date.now();
  migrated.forge4 = {
    ...migrated.forge4,
    migratedAt: new Date().toISOString(),
    sourceVersion,
    sourceChecksum: checksum,
    userSeed: userSeed(migrated.userId),
    pwaVersion: 7
  };
  rebuildProgress(migrated);

  // Atomicidade: backup já gravado; a escrita v5 só é confirmada após leitura.
  // O namespace v5 continua sendo gravado — a promoção para v7 é feita à parte.
  let written = false;
  try {
    localStorage.setItem(STORE_KEY_V5, JSON.stringify(migrated));
    written = true;
  } catch (e) { console.warn("Não foi possível gravar o namespace v5:", e); }
  let verified = false;
  if (written) {
    try {
      const check = JSON.parse(localStorage.getItem(STORE_KEY_V5) || "null");
      verified = Boolean(check && check.version === 5 && check.userId === migrated.userId &&
        check.forge4?.sourceChecksum === checksum && check.done?.length === (migrated.done || []).length);
    } catch (e) { verified = false; }
  }
  if (!verified) {
    // Rollback: devolve o payload v4 original e mantém o backup intacto.
    try { localStorage.setItem(V4_KEY, raw); } catch (e) { /* sem espaço: backup preservado */ }
    state = normalizeState(safeParse(raw));
    const err = new Error("Falha na verificação pós-gravação da migração v5");
    err.code = "MIGRATION_WRITE_FAILED";
    throw err;
  }
  try {
    localStorage.setItem(MIGRATION_KEY, JSON.stringify({
      at: migrated.forge4.migratedAt,
      from: sourceVersion,
      to: 5,
      backupKey,
      checksum,
      userId: migrated.userId,
      status: "complete"
    }));
  } catch (e) { console.warn("Marcador de migração não gravado:", e); }
  return migrated;
}

// v5 → v7: promoção atômica, validada por JSON Schema e com backup versionado.
// Nenhum dado do v5 é reestruturado; userId e o invariante de domínio são preservados.
function migrateV5ToV7(oldState, rawText = null, skipBackup = false) {
  const sourceVersion = Number(oldState?.version) || 5;
  if (sourceVersion >= 7) return normalizeState(oldState);
  const raw = rawText || JSON.stringify(oldState);
  const checksum = checksumState(oldState);
  let backupKey = null;
  if (!skipBackup) {
    backupState(oldState);
    backupKey = backupRawSnapshot(raw, STORE_KEY_V5, V5_BACKUP_PREFIX, V7_KEY);
  }
  const migrated = normalizeState(oldState);
  migrated.version = 7;
  migrated.versionString = "7.0.0";
  migrated.updated_at = Date.now();
  migrated.forge7 = {
    ...(migrated.forge7 || {}),
    schema: "forge.study.v7",
    migratedAt: new Date().toISOString(),
    sourceVersion,
    sourceChecksum: checksum,
    userSeed: lcgNext(userSeed(migrated.userId)),
    pwaVersion: 8,
    masteryInvariant: { minScore: 8, minFeynmanChars: 30 },
    lc: { ...V7_LCG }
  };
  // v7 é um degrau intermediário: o onboarding 8.0 não é imposto a quem já
  // usava a versão anterior, mesmo que ainda não tenha aulas concluídas.
  migrated.isFirstVisit = false;
  rebuildProgress(migrated);

  const errors = validateStateV8(migrated);
  if (errors.length) {
    const err = new Error(`Validação de schema v7 falhou: ${errors.slice(0, 3).join("; ")}`);
    err.code = "SCHEMA_VALIDATION_FAILED";
    err.errors = errors;
    throw err;
  }

  // Escrita atômica: grava em temporário, verifica, promove e só então limpa.
  let tmpWritten = false;
  try {
    localStorage.setItem(V7_TMP_KEY, JSON.stringify(migrated));
    tmpWritten = true;
  } catch (e) { console.warn("Não foi possível gravar o staging v7:", e); }
  let verified = false;
  if (tmpWritten) {
    try {
      const staged = JSON.parse(localStorage.getItem(V7_TMP_KEY) || "null");
      verified = Boolean(staged && validateStateV8(staged).length === 0 &&
        staged.version === 7 && staged.userId === migrated.userId &&
        staged.forge7?.sourceChecksum === checksum &&
        (staged.done || []).length === (migrated.done || []).length &&
        checksumState(staged) === checksumState(migrated));
      if (verified) localStorage.setItem(V7_KEY, JSON.stringify(staged));
    } catch (e) { verified = false; }
  }
  if (verified) {
    try {
      const finalCheck = JSON.parse(localStorage.getItem(V7_KEY) || "null");
      verified = Boolean(finalCheck && finalCheck.version === 7 &&
        finalCheck.userId === migrated.userId && checksumState(finalCheck) === checksumState(migrated));
    } catch (e) { verified = false; }
  }
  if (!verified) {
    // Rollback: o payload v5 original volta ao seu namespace; backup permanece.
    try { localStorage.setItem(STORE_KEY_V5, raw); } catch (e) { /* sem espaço */ }
    state = normalizeState(safeParse(raw));
    const err = new Error("Falha na verificação pós-gravação da migração v7");
    err.code = "MIGRATION_WRITE_FAILED";
    throw err;
  }
  try { localStorage.removeItem(V7_TMP_KEY); } catch (e) { /* staging órfão é inofensivo */ }
  try {
    localStorage.setItem(V7_MIGRATION_KEY, JSON.stringify({
      at: migrated.forge7.migratedAt,
      from: sourceVersion,
      to: 7,
      backupKey,
      checksum,
      userId: migrated.userId,
      status: "complete"
    }));
  } catch (e) { console.warn("Marcador de migração v7 não gravado:", e); }
  return migrated;
}

// v7 → v8: promoção atômica para o namespace forge.study.v8. O userId, o
// histórico e o invariante de domínio (≥8/10 + Feynman ≥30) são preservados.
// O backup forge.study.v7.bak_[TIMESTAMP] é gravado ANTES de qualquer mutação.
function migrateV7ToV8(oldState, rawText = null, skipBackup = false) {
  const sourceVersion = Number(oldState?.version) || 7;
  if (sourceVersion >= 8) return normalizeState(oldState);
  const raw = rawText || JSON.stringify(oldState);
  const checksum = checksumState(oldState);
  let backupKey = null;
  if (!skipBackup) {
    backupState(oldState);
    backupKey = backupRawSnapshot(raw, V7_KEY, V7_BACKUP_PREFIX, V8_KEY);
  }
  const migrated = normalizeState(oldState);
  migrated.version = 8;
  migrated.versionString = "8.0.0";
  migrated.updated_at = Date.now();
  migrated.isFirstVisit = (migrated.done || []).length === 0 && migrated.placementDone === false
    && Boolean(skipBackup);
  migrated.forge8 = {
    ...(migrated.forge8 || {}),
    schema: "forge.study.v8",
    migratedAt: new Date().toISOString(),
    sourceVersion,
    sourceChecksum: checksum,
    userSeed: lcgNext(Number(migrated.forge7?.userSeed) || userSeed(migrated.userId)),
    pwaVersion: 9,
    masteryInvariant: { minScore: 8, minFeynmanChars: 30 },
    lc: { ...V7_LCG },
    advancedRevealed: (migrated.done || []).length >= 1
  };
  rebuildProgress(migrated);

  const errors = validateStateV8(migrated);
  if (errors.length) {
    const err = new Error(`Validação de schema v8 falhou: ${errors.slice(0, 3).join("; ")}`);
    err.code = "SCHEMA_VALIDATION_FAILED";
    err.errors = errors;
    throw err;
  }

  let tmpWritten = false;
  try {
    localStorage.setItem(V8_TMP_KEY, JSON.stringify(migrated));
    tmpWritten = true;
  } catch (e) { console.warn("Não foi possível gravar o staging v8:", e); }
  let verified = false;
  if (tmpWritten) {
    try {
      const staged = JSON.parse(localStorage.getItem(V8_TMP_KEY) || "null");
      verified = Boolean(staged && validateStateV8(staged).length === 0 &&
        staged.version === 8 && staged.userId === migrated.userId &&
        staged.forge8?.sourceChecksum === checksum &&
        (staged.done || []).length === (migrated.done || []).length &&
        checksumState(staged) === checksumState(migrated));
      if (verified) localStorage.setItem(V8_KEY, JSON.stringify(staged));
    } catch (e) { verified = false; }
  }
  if (verified) {
    try {
      const finalCheck = JSON.parse(localStorage.getItem(V8_KEY) || "null");
      verified = Boolean(finalCheck && finalCheck.version === 8 &&
        finalCheck.userId === migrated.userId && checksumState(finalCheck) === checksumState(migrated));
    } catch (e) { verified = false; }
  }
  if (!verified) {
    try { localStorage.setItem(V7_KEY, raw); } catch (e) { /* sem espaço */ }
    state = normalizeState(safeParse(raw));
    const err = new Error("Falha na verificação pós-gravação da migração v8");
    err.code = "MIGRATION_WRITE_FAILED";
    throw err;
  }
  try { localStorage.removeItem(V8_TMP_KEY); } catch (e) { /* staging órfão é inofensivo */ }
  try {
    localStorage.setItem(V8_MIGRATION_KEY, JSON.stringify({
      at: migrated.forge8.migratedAt,
      from: sourceVersion,
      to: 8,
      backupKey,
      checksum,
      userId: migrated.userId,
      status: "complete"
    }));
  } catch (e) { console.warn("Marcador de migração v8 não gravado:", e); }
  return migrated;
}

// v8 → v9: promoção atômica para o namespace forge.study.v9 (OMEGA). Nenhum
// campo antigo é removido: userId, done, mistakes, feynman, mastery, SM-2,
// mentalMathHistory e o invariante (≥8/10 + Feynman ≥30) são preservados.
// O backup forge.study.v8.bak_[TIMESTAMP] é gravado ANTES de qualquer mutação.
function migrateV8ToV9(oldState, rawText = null, skipBackup = false) {
  const sourceVersion = Number(oldState?.version) || 8;
  if (sourceVersion >= 9) return normalizeState(oldState);
  const raw = rawText || JSON.stringify(oldState);
  const checksum = checksumState(oldState);
  let backupKey = null;
  if (!skipBackup) {
    backupState(oldState);
    backupKey = backupRawSnapshot(raw, V8_KEY, V8_BACKUP_PREFIX, V9_KEY);
  }
  const migrated = normalizeState(oldState);
  migrated.version = 9;
  migrated.versionString = "9.0.0";
  migrated.updated_at = Date.now();
  migrated.forge9 = {
    ...(migrated.forge9 || {}),
    schema: "forge.study.v9",
    migratedAt: new Date().toISOString(),
    sourceVersion,
    sourceChecksum: checksum,
    userSeed: lcgNext(Number(migrated.forge8?.userSeed) || Number(migrated.forge7?.userSeed) || userSeed(migrated.userId)),
    pwaVersion: 10,
    masteryInvariant: { minScore: 8, minFeynmanChars: 30 },
    lc: { ...V7_LCG },
    advancedRevealed: (migrated.done || []).length >= 1
  };
  rebuildProgress(migrated);

  const errors = validateStateV9(migrated);
  if (errors.length) {
    const err = new Error(`Validação de schema v9 falhou: ${errors.slice(0, 3).join("; ")}`);
    err.code = "SCHEMA_VALIDATION_FAILED";
    err.errors = errors;
    throw err;
  }

  let tmpWritten = false;
  try {
    localStorage.setItem(V9_TMP_KEY, JSON.stringify(migrated));
    tmpWritten = true;
  } catch (e) { console.warn("Não foi possível gravar o staging v9:", e); }
  let verified = false;
  if (tmpWritten) {
    try {
      const staged = JSON.parse(localStorage.getItem(V9_TMP_KEY) || "null");
      verified = Boolean(staged && validateStateV9(staged).length === 0 &&
        staged.version === 9 && staged.userId === migrated.userId &&
        staged.forge9?.sourceChecksum === checksum &&
        (staged.done || []).length === (migrated.done || []).length &&
        checksumState(staged) === checksumState(migrated));
      if (verified) localStorage.setItem(V9_KEY, JSON.stringify(staged));
    } catch (e) { verified = false; }
  }
  if (verified) {
    try {
      const finalCheck = JSON.parse(localStorage.getItem(V9_KEY) || "null");
      verified = Boolean(finalCheck && finalCheck.version === 9 &&
        finalCheck.userId === migrated.userId && checksumState(finalCheck) === checksumState(migrated));
    } catch (e) { verified = false; }
  }
  if (!verified) {
    // Rollback: o payload v8 original volta ao seu namespace; backup permanece.
    try { localStorage.setItem(V8_KEY, raw); } catch (e) { /* sem espaço */ }
    state = normalizeState(safeParse(raw));
    const err = new Error("Falha na verificação pós-gravação da migração v9");
    err.code = "MIGRATION_WRITE_FAILED";
    throw err;
  }
  try { localStorage.removeItem(V9_TMP_KEY); } catch (e) { /* staging órfão é inofensivo */ }
  try {
    localStorage.setItem(V9_MIGRATION_KEY, JSON.stringify({
      at: migrated.forge9.migratedAt,
      from: sourceVersion,
      to: 9,
      backupKey,
      checksum,
      userId: migrated.userId,
      status: "complete"
    }));
  } catch (e) { console.warn("Marcador de migração v9 não gravado:", e); }
  return migrated;
}

// v9 → v10: promoção atômica para o namespace forge.study.v10 (Mastery Engine).
// Nenhum campo antigo é removido: userId, done, mistakes (com ponte E1–E4),
// feynman, mastery, SM-2, mentalMathHistory, catálogo, trilhas e resumos são
// preservados. O backup forge_backup_v10_from_v9_[TIMESTAMP] é gravado ANTES
// de qualquer mutação e a chave forge.study.v9 permanece intacta.
function migrateV9ToV10(oldState, rawText = null, skipBackup = false) {
  const sourceVersion = Number(oldState?.version) || 9;
  if (sourceVersion >= 10) return normalizeState(oldState);
  const raw = rawText || JSON.stringify(oldState);
  const checksum = checksumState(oldState);
  let backupKey = null;
  if (!skipBackup) {
    backupState(oldState);
    backupKey = backupRawSnapshot(raw, V9_KEY, V10_BACKUP_PREFIX, STORE_KEY);
  }
  const migrated = normalizeState(oldState);
  migrated.version = 10;
  migrated.versionString = "10.0.0";
  migrated.updated_at = Date.now();
  migrated.forge10 = {
    ...(migrated.forge10 || {}),
    schema: "forge.study.v10",
    migratedAt: new Date().toISOString(),
    sourceVersion: 9,
    sourceChecksum: checksum,
    userSeed: lcgNext(Number(migrated.forge9?.userSeed) || Number(migrated.forge8?.userSeed)
      || Number(migrated.forge7?.userSeed) || userSeed(migrated.userId)),
    pwaVersion: 11,
    masteryInvariant: { minScore: 8, minFeynmanChars: 30, scaleMin: 0, scaleMax: 8 },
    lc: { ...V7_LCG },
    masteryScale: [
      "N0 Não diagnosticado", "N1 Exposição inicial", "N2 Compreensão conceitual",
      "N3 Aplicação guiada", "N4 Aplicação independente", "N5 Domínio consolidado",
      "N6 Transferência", "N7 Sob pressão", "N8 Ensino / especialização"
    ],
    errorTaxonomy: ERROR_CATEGORIES_10.slice(),
    hintLadder: [1.0, 0.8, 0.6, 0.3, 0.0]
  };

  // SM-2+ herda os cartões SM-2 existentes sem recalcular intervalos: o motor
  // 10.0 acrescenta dimensões, nunca reescreve histórico.
  const sm2Plus = migrated.sm2PlusData && typeof migrated.sm2PlusData === "object" ? { ...migrated.sm2PlusData } : {};
  const lessons = migrated.progress?.lessons && typeof migrated.progress.lessons === "object" ? migrated.progress.lessons : {};
  const legacyCards = migrated.cards && typeof migrated.cards === "object" ? migrated.cards : {};
  for (const [id, card] of Object.entries(legacyCards)) {
    if (!card || typeof card !== "object" || sm2Plus[id]) continue;
    sm2Plus[id] = {
      interval: Number(card.interval) || 0,
      repetition: Number(card.repetition) || 0,
      easeFactor: Number(card.easeFactor ?? card.efactor) || 2.5,
      nextReview: Number(card.next_review) || 0,
      migratedFrom: "v9.sm2"
    };
  }
  for (const [id, entry] of Object.entries(lessons)) {
    const card = entry?.sm2_card;
    if (!card || typeof card !== "object") continue;
    sm2Plus[id] = sm2Plus[id] || {
      interval: Number(card.interval) || 0,
      repetition: Number(card.repetition) || 0,
      easeFactor: Number(card.easeFactor ?? card.efactor) || 2.5,
      nextReview: Number(card.next_review) || 0,
      migratedFrom: "v9.sm2"
    };
  }
  migrated.sm2PlusData = sm2Plus;

  // Caderno de 10 categorias: espelha os erros legados sem apagar `mistakes`.
  if (!Array.isArray(migrated.errorLog10Cat) || migrated.errorLog10Cat.length === 0) {
    migrated.errorLog10Cat = (Array.isArray(migrated.mistakes) ? migrated.mistakes : []).map((m, index) => ({
      id: m.id || `legacy-${index}`,
      lessonId: m.lessonId || m.track || "",
      legacyCategory: m.legacyCategory || m.category || "",
      category10: Number(m.category10) || 0,
      text: String(m.text || ""),
      date: m.date || isoDay(),
      corrected: Boolean(m.corrected),
      redoCount: Number(m.redoCount) || 0,
      source: "v9.mistakes"
    }));
  }

  const errors = validateStateV10(migrated);
  if (errors.length) {
    const err = new Error(`Validação de schema v10 falhou: ${errors.slice(0, 3).join("; ")}`);
    err.code = "SCHEMA_VALIDATION_FAILED";
    err.errors = errors;
    throw err;
  }

  let tmpWritten = false;
  try {
    localStorage.setItem(V10_TMP_KEY, JSON.stringify(migrated));
    tmpWritten = true;
  } catch (e) { console.warn("Não foi possível gravar o staging v10:", e); }
  let verified = false;
  if (tmpWritten) {
    try {
      const staged = JSON.parse(localStorage.getItem(V10_TMP_KEY) || "null");
      verified = Boolean(staged && validateStateV10(staged).length === 0 &&
        staged.version === 10 && staged.userId === migrated.userId &&
        staged.forge10?.sourceChecksum === checksum &&
        (staged.done || []).length === (migrated.done || []).length &&
        checksumState(staged) === checksumState(migrated));
      if (verified) localStorage.setItem(STORE_KEY, JSON.stringify(staged));
    } catch (e) { verified = false; }
  }
  if (verified) {
    try {
      const finalCheck = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      verified = Boolean(finalCheck && finalCheck.version === 10 &&
        finalCheck.userId === migrated.userId && checksumState(finalCheck) === checksumState(migrated));
    } catch (e) { verified = false; }
  }
  if (!verified) {
    // Rollback: o payload v9 original permanece intacto em seu namespace.
    try { localStorage.setItem(V9_KEY, raw); } catch (e) { /* sem espaço */ }
    state = normalizeState(safeParse(raw));
    const err = new Error("Falha na verificação pós-gravação da migração v10");
    err.code = "MIGRATION_WRITE_FAILED";
    throw err;
  }
  try { localStorage.removeItem(V10_TMP_KEY); } catch (e) { /* staging órfão é inofensivo */ }
  try {
    localStorage.setItem(V10_MIGRATION_KEY, JSON.stringify({
      at: migrated.forge10.migratedAt,
      from: 9,
      to: 10,
      backupKey,
      checksum,
      userId: migrated.userId,
      status: "complete"
    }));
  } catch (e) { console.warn("Marcador de migração v10 não gravado:", e); }
  return migrated;
}

// v2/v3 → v5 → v7 → v8 → v9 → v10 e v4 → v5 → v7 → v8 → v9 → v10:
// cadeia aditiva; nenhum campo antigo é removido.
function migrateState(oldState, skipBackup = false, rawText = null, sourceKey = null) {
  const sourceVersion = Number(oldState?.version) || 1;
  if (sourceVersion >= CURRENT_VERSION) return normalizeState(oldState);
  if (sourceVersion === 9) return migrateV9ToV10(oldState, rawText, skipBackup);
  if (sourceVersion === 8) {
    const v9 = migrateV8ToV9(oldState, rawText, skipBackup);
    return migrateV9ToV10(v9, JSON.stringify(v9), skipBackup);
  }
  if (sourceVersion === 7) {
    const v8 = migrateV7ToV8(oldState, rawText, skipBackup);
    const v9 = migrateV8ToV9(v8, JSON.stringify(v8), skipBackup);
    return migrateV9ToV10(v9, JSON.stringify(v9), skipBackup);
  }
  if (sourceVersion === 5) {
    const v7 = migrateV5ToV7(oldState, rawText, skipBackup);
    const v8 = migrateV7ToV8(v7, JSON.stringify(v7), skipBackup);
    const v9 = migrateV8ToV9(v8, JSON.stringify(v8), skipBackup);
    return migrateV9ToV10(v9, JSON.stringify(v9), skipBackup);
  }
  if (sourceVersion === 4) {
    const v5 = migrateV4ToV5(oldState, rawText, skipBackup);
    const v7 = migrateV5ToV7(v5, JSON.stringify(v5), skipBackup);
    const v8 = migrateV7ToV8(v7, JSON.stringify(v7), skipBackup);
    const v9 = migrateV8ToV9(v8, JSON.stringify(v8), skipBackup);
    return migrateV9ToV10(v9, JSON.stringify(v9), skipBackup);
  }
  if (!skipBackup) {
    backupState(oldState);
    backupRawSnapshot(rawText || JSON.stringify(oldState), sourceKey || `forge.study.v${sourceVersion}`, null, STORE_KEY_V5);
  }
  const migrated = normalizeState(oldState);
  if (!migrated.placementDone) migrated.placementDone = false;
  if (!Array.isArray(migrated.plan.enrolled)) migrated.plan.enrolled = [];
  if (!Array.isArray(migrated.plan.custom)) migrated.plan.custom = [];
  if (!migrated.plan.milestones || typeof migrated.plan.milestones !== "object") migrated.plan.milestones = {};
  if (!migrated.assessments || typeof migrated.assessments !== "object") migrated.assessments = {};
  if (!migrated.focus || typeof migrated.focus !== "object") migrated.focus = defaultState().focus;
  if (!migrated.focus.goals || typeof migrated.focus.goals !== "object") migrated.focus.goals = defaultState().focus.goals;
  if (!migrated.forge3.migratedAt) migrated.forge3.migratedAt = new Date().toISOString();
  migrated.version = 5;
  migrated.versionString = "5.0.0";
  migrated.updated_at = Date.now();
  migrated.forge4 = {
    ...migrated.forge4,
    migratedAt: new Date().toISOString(),
    sourceVersion,
    sourceChecksum: checksumState(oldState),
    userSeed: userSeed(migrated.userId),
    pwaVersion: 7
  };
  rebuildProgress(migrated);
  try { localStorage.setItem(STORE_KEY_V5, JSON.stringify(migrated)); } catch (e) { console.warn(e); }
  const v7 = migrateV5ToV7(migrated, JSON.stringify(migrated), skipBackup);
  const v8 = migrateV7ToV8(v7, JSON.stringify(v7), skipBackup);
  const v9 = migrateV8ToV9(v8, JSON.stringify(v8), skipBackup);
  return migrateV9ToV10(v9, JSON.stringify(v9), skipBackup);
}

// Projeta o progresso plano (v4) no formato didático do schema v5 sem apagar
// nenhum dado: mastery/done/cards/feynman continuam sendo a fonte canônica.
function rebuildProgress(target = state) {
  if (!target || typeof target !== "object") return null;
  const tracks = target.progress?.tracks && typeof target.progress.tracks === "object" ? { ...target.progress.tracks } : {};
  const lessons = target.progress?.lessons && typeof target.progress.lessons === "object" ? { ...target.progress.lessons } : {};
  const mastery = target.mastery && typeof target.mastery === "object" ? target.mastery : {};

  for (const [id, raw] of Object.entries(mastery)) {
    const m = raw && typeof raw === "object" ? raw : { mastered: Boolean(raw) };
    const entry = { ...(lessons[id] || {}) };
    const score = Number(m.score ?? m.grade ?? m.nota ?? entry.score);
    const feynman = String(m.feynman_synthesis ?? m.feynman ?? target.feynman?.[id] ?? entry.feynman_synthesis ?? "");
    if (Number.isFinite(score)) entry.score = score;
    if (feynman) entry.feynman_synthesis = feynman;
    if (m.last_reviewed_at) entry.last_reviewed_at = m.last_reviewed_at;
    const card = m.sm2_card || target.cards?.[id] || entry.sm2_card;
    if (card && typeof card === "object") {
      entry.sm2_card = {
        interval: Number(card.interval) || 0,
        repetition: Number(card.repetition) || 0,
        efactor: Number(card.efactor) || 2.5,
        next_review: Number(card.next_review) || 0
      };
    }
    const invariant = Number.isFinite(score) ? isLessonMastered(score, feynman) : false;
    entry.mastered = Boolean(m.mastered || m.dominada || entry.mastered || invariant);
    lessons[id] = entry;
  }

  const ids = new Set([...Object.keys(lessons), ...(Array.isArray(target.done) ? target.done : []), ...Object.keys(target.cards || {})]);
  for (const id of ids) {
    const entry = { ...(lessons[id] || {}) };
    const card = target.cards?.[id];
    if (card && typeof card === "object" && !entry.sm2_card) {
      entry.sm2_card = {
        interval: Number(card.interval) || 0,
        repetition: Number(card.repetition) || 0,
        efactor: Number(card.efactor) || 2.5,
        next_review: Number(card.next_review) || 0
      };
    }
    const feynman = String(target.feynman?.[id] ?? entry.feynman_synthesis ?? "");
    if (feynman && !entry.feynman_synthesis) entry.feynman_synthesis = feynman;
    if (!("mastered" in entry)) entry.mastered = false;
    lessons[id] = entry;
  }

  const trails = target.forge3?.trails && typeof target.forge3.trails === "object" ? target.forge3.trails : {};
  for (const [key, val] of Object.entries(trails)) {
    if (!tracks[key]) {
      tracks[key] = {
        status: (val && val.status) || "in_progress",
        mastery_percentage: Number(val?.mastery_percentage) || 0
      };
    }
  }
  target.progress = { ...(target.progress || {}), tracks, lessons };
  return target.progress;
}

// Idempotente: garante que o namespace v9 exista e esteja normalizado mesmo
// quando o app.js é carregado depois do storage.js. Retorna o estado atual.
function ensureV9() {
  if (!state) return loadState();
  // Verifica o que já estava persistido antes de normalizar: um userId recém
  // gerado precisa ser gravado uma única vez para que a semente seja estável.
  let persistedUserId = null;
  let persisted = null;
  try {
    const raw = localStorage.getItem(STORE_KEY) || localStorage.getItem(V9_KEY)
      || localStorage.getItem(V8_KEY) || localStorage.getItem(V7_KEY)
      || localStorage.getItem(STORE_KEY_V5) || localStorage.getItem(V4_KEY);
    if (raw) {
      persisted = JSON.parse(raw);
      persistedUserId = persisted && persisted.userId;
    }
  } catch (e) { persistedUserId = null; persisted = null; }
  if (Number(state.version) !== CURRENT_VERSION) {
    state = migrateState(state);
  } else {
    state = normalizeState(state);
  }
  if (!state.forge4?.userSeed) state.forge4 = { ...(state.forge4 || {}), userSeed: userSeed(state.userId) };
  if (!state.forge7?.userSeed) state.forge7 = { ...(state.forge7 || {}), userSeed: lcgNext(userSeed(state.userId)) };
  if (!state.forge8?.userSeed) state.forge8 = { ...(state.forge8 || {}), userSeed: lcgNext(Number(state.forge7?.userSeed) || userSeed(state.userId)) };
  if (!state.forge9?.userSeed) state.forge9 = { ...(state.forge9 || {}), userSeed: lcgNext(Number(state.forge8?.userSeed) || userSeed(state.userId)) };
  if (!state.forge10?.userSeed) state.forge10 = { ...(state.forge10 || {}), userSeed: lcgNext(Number(state.forge9?.userSeed) || userSeed(state.userId)) };
  // Quem já usava o app não revê o onboarding; estado novo mantém a flag ativa.
  if (persistedUserId && persisted && typeof persisted === "object") {
    const usedBefore = persisted.isFirstVisit === false
      || Boolean(persisted.forge8?.onboarding?.completedAt)
      || Boolean(persisted.forge9?.onboarding?.completedAt)
      || (Array.isArray(persisted.done) && persisted.done.length > 0)
      || Boolean(persisted.placementDone);
    if (usedBefore) state.isFirstVisit = false;
  }
  if (!persistedUserId) saveState(state);
  return state;
}
// Aliases históricos: módulos externos que chamavam ensureV4/ensureV5/ensureV7/ensureV8 continuam funcionando.
const ensureV8 = ensureV9;
const ensureV7 = ensureV9;
const ensureV5 = ensureV9;
const ensureV4 = ensureV9;

// Ponto de entrada público usado no topo de app.js (Fase 2).
function migrateStorage() {
  return ensureV9();
}

function getMigrationInfo() {
  try {
    const raw = localStorage.getItem(V10_MIGRATION_KEY) || localStorage.getItem(V9_MIGRATION_KEY)
      || localStorage.getItem(V8_MIGRATION_KEY) || localStorage.getItem(V7_MIGRATION_KEY)
      || localStorage.getItem(MIGRATION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

function _safeReadRaw(key = STORE_KEY) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}

function _safeParseState(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parsed;
  } catch (e) { return null; }
}

function saveState(newState = state, opts = {}) {
  const options = opts && typeof opts === 'object' ? opts : {};
  const silent = options.silent === true;
  const force = options.force === true;
  try {
    _emitSaveStatus('saving', '');
    if (newState) state = newState;
    if (!state) { _emitSaveStatus('error', 'sem estado'); return false; }

    // Multi-aba: se outro contexto escreveu no storage desde a ?ltima leitura/grava??o,
    // faz merge conservador (nunca perde progresso) antes de gravar.
    const currentRaw = _safeReadRaw(STORE_KEY);
    if (!force && currentRaw && lastSeenRaw && currentRaw !== lastSeenRaw) {
      const remote = _safeParseState(currentRaw);
      if (remote) state = mergeStates(remote, state);
    } else if (!force && currentRaw && !lastSeenRaw) {
      // Primeira grava??o desta aba mas j? existe estado can?nico: mesclar para n?o sobrescrever.
      const remote = _safeParseState(currentRaw);
      if (remote) state = mergeStates(remote, state);
    }

    state.updated_at = Date.now();
    // Preserva estados de vers?o futura (n?o rebaixar); vers?es antigas migram para atual.
    if (!(Number(state.version) > CURRENT_VERSION)) state.version = CURRENT_VERSION;
    // Valida???o de schema antes de gravar: um estado corrompido em mem??ria nunca
    // substitui um backup ??ntegro no localStorage.
    const errors = (Number(state.version) === CURRENT_VERSION)
      ? validateStateV10(state) : (Number(state.version) < CURRENT_VERSION ? validateStateV7(state) : []);
    if (errors.length && Number(state.version) === CURRENT_VERSION) {
      console.warn("Estado v10 inv?lido n?o gravado:", errors.slice(0, 5));
      _emitSaveStatus('error', 'estado inv?lido');
      return false;
    }
    const serialized = JSON.stringify(state);
    localStorage.setItem(STORE_KEY, serialized);
    // Confirma??o de leitura: s? marca salvo se o que est? no storage bate com o que gravamos.
    const verify = localStorage.getItem(STORE_KEY);
    if (verify !== serialized) {
      _emitSaveStatus('error', 'falha ao confirmar grava??o');
      return false;
    }
    lastSeenRaw = serialized;
    _writeLastGood(serialized, STORE_KEY);
    _emitSaveStatus('saved', '');
    return true;
  } catch (e) {
    console.error("Erro ao salvar:", e);
    _emitSaveStatus('error', e && e.name === 'QuotaExceededError' ? 'armazenamento cheio' : 'erro ao salvar');
    if (!silent && typeof toast === "function") {
      toast("N?o foi poss??vel salvar. Verifique espa??o do navegador.");
    }
    return false;
  }
}

function flushSave(reason = '') {
  try {
    if (!state) loadState();
    if (!state) return false;
    return saveState(state, { silent: true, reason });
  } catch (e) {
    return false;
  }
}

function getState() {
  if (!state) loadState();
  return state;
}

function handleExternalStorageUpdate(newRaw) {
  try {
    if (!newRaw || typeof newRaw !== 'string') return false;
    if (newRaw === lastSeenRaw) return false;
    const remote = _safeParseState(newRaw);
    if (!remote) return false;
    if (!state) {
      state = normalizeState(remote);
      lastSeenRaw = newRaw;
      return true;
    }
    // Mescla conservadora: preserva progresso local ainda n?o salvo e o remoto de outra aba.
    state = mergeStates(remote, state);
    lastSeenRaw = newRaw;
    _emitSaveStatus('saved', 'sincronizado');
    return true;
  } catch (e) {
    console.warn('Falha ao sincronizar estado de outra aba:', e);
    return false;
  }
}

function updateStreak() {
  const today = isoDay();
  const yesterday = addDaysISO(today, -1);
  const twoDaysAgo = addDaysISO(today, -2);
  if (state.tmvDate !== today) {
    state.tmvDoneToday = false;
    state.tmvDate = null;
  }
  if (state.lastVisit !== today) {
    const hadShield = state.shieldUsedWeek === weekKey();
    if (state.lastVisit === yesterday) {
      state.streak = (state.streak || 0) + 1;
    } else if (state.lastVisit === twoDaysAgo && !hadShield) {
      // Um dia perdido não zera a sequência: consome o escudo da semana.
      state.shieldUsedWeek = weekKey();
    } else {
      state.streak = 1;
    }
    state.lastVisit = today;
    saveState();
  }
}

function resetState() {
  state = defaultState();
  saveState();
  return state;
}

function exportData() {
  const data = {
    version: CURRENT_VERSION,
    exportedAt: new Date().toISOString(),
    state: { ...state }
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `forge-backup-${isoDay()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  toast("Backup exportado com sucesso!");
}

function _validateImportEnvelope(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Formato inv?lido');
  const importedState = (parsed.state && typeof parsed.state === 'object' && !Array.isArray(parsed.state)) ? parsed.state : parsed;
  if (!importedState || typeof importedState !== 'object' || Array.isArray(importedState)) throw new Error('Formato inv?lido');
  if (!Array.isArray(importedState.done)) throw new Error('Formato inv?lido: campo done ausente');
  // valida??es leves para evitar lixo ?bvio sem quebrar compatibilidade de campos aditivos
  const arrayFields = ['done','declared','mistakes','xpLog','pomodoroLog','timerSessions','mentalMathHistory','simLogs','labDone','oral_exam_history','bug_hunt_history'];
  for (const f of arrayFields) {
    if (f in importedState && !Array.isArray(importedState[f])) throw new Error('Formato inv?lido: ' + f);
  }
  const objectFields = ['cards','dayLog','feynman','notes','mastery','assessments','progress','settings','plan','focus','study','forge3','forge4','forge7','forge8','forge9','forge10'];
  for (const f of objectFields) {
    if (f in importedState && (typeof importedState[f] !== 'object' || importedState[f] === null || Array.isArray(importedState[f]))) {
      throw new Error('Formato inv?lido: ' + f);
    }
  }
  const importedVersion = Number(importedState.version || parsed.version || 1);
  if (!Number.isFinite(importedVersion) || importedVersion < 1) {
    throw new Error('Vers?o ' + importedVersion + ' inv?lida (esperado 1 a ' + CURRENT_VERSION + ')');
  }
  if (importedVersion > CURRENT_VERSION) {
    const err = new Error('Vers?o ' + importedVersion + ' incompat?vel (esperado 1 a ' + CURRENT_VERSION + ')');
    err.code = "FUTURE_VERSION";
    err.version = importedVersion;
    throw err;
  }
  return { importedState, importedVersion };
}

function importData(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      let backupKey = null;
      const before = getStateSummary(getState());
      try {
        const parsed = JSON.parse(reader.result);
        const { importedState, importedVersion } = _validateImportEnvelope(parsed);

        // Pr?-valida??o/migra??o SEM tocar no estado atual.
        const migrated = normalizeState(migrateState(importedState, true));
        const errs = validateStateV10(migrated);
        if (errs.length) throw new Error('Arquivo inv?lido para este esquema: ' + errs.slice(0, 3).join('; '));

        // Backup do estado atual (raw can?nico) antes de qualquer substitui??o.
        const currentRaw = _safeReadRaw(STORE_KEY) || JSON.stringify(getState() || {});
        backupKey = _backupCorruptRaw(currentRaw, STORE_KEY);
        try { backupState({ ...(state || {}), version: (state && state.version) || CURRENT_VERSION }); } catch (e) {}

        // Commit at?mico: grava + confirma leitura antes de trocar o estado em mem?ria.
        const serialized = JSON.stringify(migrated);
        localStorage.setItem(STORE_KEY, serialized);
        const verify = localStorage.getItem(STORE_KEY);
        if (verify !== serialized) throw new Error('Falha ao confirmar grava??o da importa??o');

        state = migrated;
        lastSeenRaw = serialized;
        _writeLastGood(serialized, STORE_KEY);
        _emitSaveStatus('saved', '');
        const after = getStateSummary(state);
        toast('Progresso importado com sucesso' + (importedVersion < CURRENT_VERSION ? ' (v' + importedVersion + ' \u2192 v' + CURRENT_VERSION + ')' : '') + '!');
        resolve({ ok: true, before, after, versionFrom: importedVersion, versionTo: CURRENT_VERSION, backupKey });
      } catch (err) {
        // N?o tocar no estado atual em caso de erro.
        if (err && err.code === "FUTURE_VERSION") {
          console.warn("Importa??o cancelada:", err.message);
          toast('Importa??o cancelada: arquivo v' + err.version + ' ? mais novo que este aplicativo (v' + CURRENT_VERSION + '). Seus dados atuais foram preservados.');
        } else {
          console.error("Erro ao importar:", err);
          toast("Arquivo inv?lido ou incompat?vel. Nada foi alterado.");
        }
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error("Erro ao ler arquivo"));
    reader.readAsText(file);
  });
}

function addHours(hours, date = isoDay()) {
  const n = Number(hours);
  if (!(n > 0 && n <= 12) || !Number.isFinite(n)) return false;
  const day = String(date || isoDay()).slice(0, 10);
  state.hours = (Number(state.hours) || 0) + n;
  state.dayLog[day] = (Number(state.dayLog[day]) || 0) + n;
  updateStreak();
  saveState();
  return true;
}

function _startOfWeekISO(todayIso) {
  const m = String(todayIso || isoDay()).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const dt = m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12, 0, 0)) : new Date();
  const day = dt.getUTCDay() || 7; // 1..7 (seg..dom)
  dt.setUTCDate(dt.getUTCDate() - (day - 1));
  return _isoDayFromYMD(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

function getWeeklyHours() {
  // Semana local (seg-dom) baseada no dia local (America/Sao_Paulo).
  const startStr = _startOfWeekISO(isoDay());
  return Object.entries(state.dayLog || {})
    .filter(([d]) => String(d || '').slice(0,10) >= startStr)
    .reduce((sum, [, h]) => sum + (Number(h) || 0), 0);
}

function markLessonDone(lessonId) {
  if (!state.done.includes(lessonId)) {
    state.done.push(lessonId);
    saveState();
    return true;
  }
  return false;
}

function _xpAwardedForReason(reason) {
  const r = String(reason || '');
  if (!r) return false;
  const log = (state && state.xpLog) || [];
  if (log.some(x => String(x && x.reason || '') === r)) return true;
  // Regra de neg?cio: exerc?cio d? XP 1x por aula (repetir n?o duplica).
  if (r.startsWith('Exerc?cios ') ) {
    const m = r.match(/ em ([^s]+)s*$/);
    const lessonId = m ? m[1] : null;
    if (lessonId) return log.some(x => {
      const rr = String(x && x.reason || '');
      return rr.startsWith('Exerc?cios ') && rr.includes(' ' + lessonId);
    });
  }
  return false;
}

function awardXP(amount, reason) {
  const gain = Math.max(0, Math.round(Number(amount) || 0));
  const reasonKey = String(reason || "Atividade");
  if (!gain) return { gained: 0, level: (state && state.level) || 1, leveledUp: false, skipped: true };
  // Idempot?ncia por motivo: evita dupla contagem ao repetir exerc?cio/a??o.
  if (_xpAwardedForReason(reasonKey)) {
    return { gained: 0, level: (state && state.level) || 1, leveledUp: false, skipped: true, reason: reasonKey };
  }
  const before = levelFromXP((state && state.xp) || 0);
  state.xp = ((state && state.xp) || 0) + gain;
  state.level = levelFromXP(state.xp);
  state.xpLog.push({ date: new Date().toISOString(), amount: gain, reason: reasonKey });
  if (state.xpLog.length > 200) state.xpLog = state.xpLog.slice(-200);
  saveState();
  const leveledUp = state.level > before;
  if (typeof Gamification !== "undefined" && Gamification.refreshUI) Gamification.refreshUI();
  return { gained: gain, level: state.level, leveledUp, skipped: false };
}

function addMistake(lessonId, track, question, answer, category = "") {
  const key = `${lessonId}|${question}`;
  if (!state.mistakes.some(m => `${m.lesson}|${m.question}` === key)) {
    const date = new Date().toISOString();
    const todayLocal = isoDay();
    state.mistakes.push({
      lesson: lessonId,
      track,
      question,
      answer,
      date,
      category: ["E1", "E2", "E3", "E4"].includes(category) ? category : "",
      // Ponte 10.0: legado preservado; categoria nova derivada sem apagar a antiga.
      legacyCategory: ["E1", "E2", "E3", "E4"].includes(category) ? category : "",
      category10: mapLegacyErrorCategory(category, question),
      // Erro recente entra na fila do dia (dia local) para revis?o acion?vel.
      nextReview: todayLocal,
      redoCount: 0,
      corrected: false
    });
    saveState();
  }
}

function setMistakeCategory(index, category) {
  const m = state.mistakes[index];
  if (!m || !["E1", "E2", "E3", "E4", ""].includes(category)) return false;
  m.category = category;
  m.legacyCategory = category;
  m.category10 = mapLegacyErrorCategory(category, m.question);
  saveState();
  return true;
}

// FORGE 10.0 — classificação direta na taxonomia de 10 categorias. O campo
// legado `category` não é sobrescrito quando já existe.
function setMistakeCategory10(index, category10, note = "") {
  const m = state.mistakes[index];
  const n = Number(category10);
  if (!m || !Number.isInteger(n) || n < 0 || n > 10) return false;
  if (!m.category) m.legacyCategory = m.legacyCategory || "";
  m.category10 = n;
  if (note) m.category10Note = String(note).slice(0, 500);
  saveState();
  return true;
}

// Refazer com acerto: +7 dias; após 2 acertos sem consulta, +30 dias e dominado.
// Escalas de repeti??o espa?ada (dias) ? aditivas, usadas pela fila de revis?o.
const REVIEW_INTERVALS = [1, 3, 7, 14, 30];

function _reviewLessonTitle(lessonId) {
  try {
    if (typeof lessons !== 'undefined' && Array.isArray(lessons)) {
      const l = lessons.find(x => x && x.id === lessonId);
      if (l) return { title: l.title || lessonId, track: l.track || '', moduleName: l.moduleName || '' };
    }
  } catch (e) {}
  try {
    if (typeof CURRICULUM !== 'undefined' && CURRICULUM && typeof lessonId === 'string') {
      const parts = lessonId.split('-'); // track-mi-li
      const track = parts[0];
      const mi = Number(parts[1]); const li = Number(parts[2]);
      const t = CURRICULUM[track];
      const mod = t && t.modules && t.modules[mi];
      const les = mod && mod.lessons && mod.lessons[li];
      if (les) return { title: les.title || lessonId, track, moduleName: (mod && mod.name) || '' };
    }
  } catch (e) {}
  return { title: String(lessonId || ''), track: '', moduleName: '' };
}

// Agenda revis?o futura de uma aula conclu?da (idempotente: n?o rebaixa revis?o j? agendada).
function scheduleLessonReview(lessonId, opts) {
  const id = String(lessonId || '');
  if (!id) return null;
  const study = getStudyState();
  if (!study.lessonReviews || typeof study.lessonReviews !== 'object' || Array.isArray(study.lessonReviews)) study.lessonReviews = {};
  const existing = study.lessonReviews[id] && typeof study.lessonReviews[id] === 'object' ? study.lessonReviews[id] : null;
  const today = isoDay();
  const days = (opts && Number.isFinite(Number(opts.days))) ? Number(opts.days) : 1;
  const due = addDaysISO(today, Math.max(1, days));
  // N?o sobrescreve se j? existe uma revis?o futura (conservador / sem reset indevido).
  if (existing && String(existing.nextReview || '') >= today) return existing;
  const meta = _reviewLessonTitle(id);
  study.lessonReviews[id] = {
    lessonId: id,
    title: meta.title,
    track: meta.track,
    moduleName: meta.moduleName,
    level: 0,
    nextReview: due,
    lastReviewed: null,
    reviewedCount: Number(existing && existing.reviewedCount) || 0,
    queuedAt: (existing && existing.queuedAt) || new Date().toISOString(),
    source: (opts && opts.source) || 'lesson-complete'
  };
  saveState();
  return study.lessonReviews[id];
}

// Reagenda uma revis?o de aula (resultado: 'again'|'hard'|'good'|'easy').
function rateLessonReview(lessonId, rating) {
  const id = String(lessonId || '');
  if (!id) return null;
  const study = getStudyState();
  if (!study.lessonReviews || typeof study.lessonReviews !== 'object' || Array.isArray(study.lessonReviews)) study.lessonReviews = {};
  const rec = (study.lessonReviews[id] && typeof study.lessonReviews[id] === 'object') ? { ...study.lessonReviews[id] } : { lessonId: id, level: 0, reviewedCount: 0 };
  const today = isoDay();
  let level = Math.max(0, Math.min(REVIEW_INTERVALS.length - 1, Number(rec.level) || 0));
  if (rating === 'again') {
    level = 0;
  } else if (rating === 'hard') {
    level = Math.max(0, level); // repete no menor intervalo (sem subir)
  } else if (rating === 'good') {
    level = Math.min(REVIEW_INTERVALS.length - 1, level + 1);
  } else if (rating === 'easy') {
    level = Math.min(REVIEW_INTERVALS.length - 1, level + 2);
  } else {
    return rec;
  }
  const days = REVIEW_INTERVALS[level] || 1;
  rec.level = level;
  rec.lastReviewed = today;
  rec.nextReview = addDaysISO(today, days);
  rec.reviewedCount = (Number(rec.reviewedCount) || 0) + 1;
  if (!rec.title || !rec.track) { const meta = _reviewLessonTitle(id); rec.title = rec.title || meta.title; rec.track = rec.track || meta.track; rec.moduleName = rec.moduleName || meta.moduleName; }
  study.lessonReviews[id] = rec;
  saveState();
  return rec;
}

// Avalia um erro da fila (again/hard/good/easy) reaproveitando reviewMistake.
function rateMistakeReview(index, rating) {
  const idx = Number(index);
  const m = (state && state.mistakes || [])[idx];
  if (!m) return null;
  if (rating === 'again' || rating === 'hard') {
    return { kind: 'mistake', index: idx, result: reviewMistake(idx, false), item: (state.mistakes||[])[idx] };
  }
  // good/easy = acerto (escala SM de erro j? existente: +7d, e 2 acertos => +30d/dominado)
  return { kind: 'mistake', index: idx, result: reviewMistake(idx, true), item: (state.mistakes||[])[idx] };
}

// Fila real do dia (dia local): cart?es vencidos/hoje + erros vencidos/hoje + revis?es de aula vencidas/hoje.
function getReviewQueue(now) {
  const today = isoDay(now instanceof Date ? now : new Date());
  const st = getState() || {};
  const items = [];

  // Cart?es (flashcards) ? fonte existente (spaced).
  try {
    const cards = (typeof Exercises !== 'undefined' && Exercises.getSpacedCards) ? Exercises.getSpacedCards() : [];
    for (const c of cards) {
      items.push({
        kind: 'card',
        key: c.key,
        due: today,
        title: c.q || 'Cart?o',
        subtitle: (typeof CURRICULUM !== 'undefined' && CURRICULUM[c.track] ? CURRICULUM[c.track].name : c.track) || 'Revis?o',
        track: c.track,
        level: Number(c.level) || 0,
        payload: c
      });
    }
  } catch (e) { /* n?o derruba fila */ }

  // Erros vencidos/hoje.
  const mistakes = Array.isArray(st.mistakes) ? st.mistakes : [];
  mistakes.forEach((m, idx) => {
    if (!m || m.corrected) return;
    const due = String(m.nextReview || '').slice(0,10);
    if (!due || due > today) return; // s? vencidos/hoje
    items.push({
      kind: 'mistake',
      index: idx,
      key: 'mistake:' + idx + ':' + (m.lesson || '') + ':' + String(m.question || '').slice(0,40),
      due,
      title: m.question || 'Erro para refazer',
      subtitle: (typeof CURRICULUM !== 'undefined' && CURRICULUM[m.track] ? CURRICULUM[m.track].name : (m.track || 'Erro')),
      track: m.track,
      lessonId: m.lesson,
      answer: m.answer,
      level: 0,
      payload: m
    });
  });

  // Revis?es de aula conclu?da vencidas/hoje.
  const lessonReviews = (st.study && st.study.lessonReviews && typeof st.study.lessonReviews === 'object') ? st.study.lessonReviews : {};
  for (const [lessonId, rec] of Object.entries(lessonReviews)) {
    if (!rec || typeof rec !== 'object') continue;
    const due = String(rec.nextReview || '').slice(0,10);
    if (!due || due > today) continue;
    const meta = _reviewLessonTitle(lessonId);
    items.push({
      kind: 'lesson',
      key: 'lesson:' + lessonId,
      lessonId,
      due,
      title: rec.title || meta.title || lessonId,
      subtitle: (meta.moduleName ? (meta.moduleName + ' ? ') : '') + ((typeof CURRICULUM !== 'undefined' && CURRICULUM[meta.track] ? CURRICULUM[meta.track].name : meta.track) || 'Aula conclu?da'),
      track: meta.track || rec.track || '',
      level: Number(rec.level) || 0,
      payload: rec
    });
  }

  // Ordena por vencimento (mais antigo primeiro), depois tipo est?vel.
  const kindOrder = { mistake: 0, card: 1, lesson: 2 };
  items.sort((a, b) => (String(a.due||'').localeCompare(String(b.due||''))) || ((kindOrder[a.kind]??9) - (kindOrder[b.kind]??9)) || String(a.title||'').localeCompare(String(b.title||'')));

  const cardsDue = items.filter(x => x.kind === 'card').length;
  const mistakesDue = items.filter(x => x.kind === 'mistake').length;
  const lessonsDue = items.filter(x => x.kind === 'lesson').length;

  // Pr?xima data futura (quando n?o h? nada hoje) ? honesta.
  let nextDue = null;
  for (const m of mistakes) {
    if (!m || m.corrected) continue;
    const due = String(m.nextReview || '').slice(0,10);
    if (due && due > today && (!nextDue || due < nextDue)) nextDue = due;
  }
  for (const rec of Object.values(lessonReviews)) {
    if (!rec || typeof rec !== 'object') continue;
    const due = String(rec.nextReview || '').slice(0,10);
    if (due && due > today && (!nextDue || due < nextDue)) nextDue = due;
  }
  try {
    const totalCards = (typeof Exercises !== 'undefined' && Exercises.getCardStats) ? (Exercises.getCardStats().total || 0) : 0;
    if (!nextDue && totalCards > cardsDue) nextDue = addDaysISO(today, 1);
  } catch (e) {}

  return { today, total: items.length, cardsDue, mistakesDue, lessonsDue, items, nextDue };
}

// Refazer com acerto: +7 dias; ap?s 2 acertos sem consulta, +30 dias e dominado.
function reviewMistake(index, success = true) {
  const m = state.mistakes[index];
  if (!m) return null;
  m.redoCount = Number(m.redoCount) || 0;
  if (success) {
    m.redoCount += 1;
    m.corrected = m.redoCount >= 2;
    m.nextReview = addDaysISO(isoDay(), m.corrected ? 30 : 7);
  } else {
    m.corrected = false;
    m.nextReview = addDaysISO(isoDay(), 1);
  }
  saveState();
  return { corrected: m.corrected, redoCount: m.redoCount, nextReview: m.nextReview };
}

function removeMistake(index) {
  if (index >= 0 && index < state.mistakes.length) {
    state.mistakes.splice(index, 1);
    saveState();
  }
}

function saveFeynman(lessonId, text) {
  const isNew = !state.feynmanAwarded[lessonId] && String(text || "").trim().length >= 80;
  state.feynman[lessonId] = text;
  if (isNew) {
    state.feynmanAwarded[lessonId] = true;
    awardXP(30, "Explicação Feynman completa");
  }
  saveState();
}

function saveGeneralNote(topic, text) {
  state.notes[topic] = text;
  saveState();
}

function toggleLab(id, on) {
  const had = state.labDone.includes(id);
  state.labDone = state.labDone.filter(x => x !== id);
  if (on) state.labDone.push(id);
  saveState();
  if (on && !had) awardXP(60, `Laboratório entregue: ${id}`);
}

function isLabDone(id) {
  return state.labDone.includes(id);
}

function setTheme(theme) {
  state.theme = theme;
  saveState();
  document.documentElement.dataset.theme = theme;
}

function getTheme() {
  return state.theme || "dark";
}

function setSetting(key, value) {
  if (!state.settings) state.settings = defaultState().settings;
  state.settings[key] = value;
  saveState();
}

function getSetting(key) {
  return state.settings?.[key] ?? defaultState().settings[key];
}

function recordTimerSession(minutes, track, type = "study") {
  const mins = Math.max(0, Math.round(Number(minutes) || 0));
  if (!mins) return false;
  const day = isoDay();
  state.timerSessions.push({
    date: new Date().toISOString(),
    duration: mins,
    track,
    type
  });
  // Timer conta nas estat?sticas (fonte: dayLog/hours) sem dupla contagem manual:
  // registra horas no mesmo dia local.
  state.hours = (Number(state.hours) || 0) + (mins / 60);
  state.dayLog[day] = (Number(state.dayLog[day]) || 0) + (mins / 60);
  updateStreak();
  saveState();
  return true;
}

function recordMentalMath(correct, timeMs, difficulty) {
  state.mentalMathHistory.push({
    date: new Date().toISOString(),
    correct,
    timeMs,
    difficulty
  });
  if (state.mentalMathHistory.length > 500) {
    state.mentalMathHistory = state.mentalMathHistory.slice(-500);
  }
  saveState();
}

function getMentalMathStats() {
  const h = state.mentalMathHistory || [];
  const total = h.length;
  const correct = h.filter(x => x.correct).length;
  const avgTime = total > 0 ? h.reduce((s, x) => s + x.timeMs, 0) / total : 0;
  return { total, correct, accuracy: total ? (correct / total * 100).toFixed(1) : 0, avgTime: Math.round(avgTime) };
}

function setPlacementResult(result) {
  state.placementDone = true;
  state.placementResult = result;
  saveState();
}

function getPlacementResult() {
  return state.placementResult;
}

/* ---------- FORGE 4.0 — históricos e estado dos novos módulos ---------- */

function recordOralExam(entry) {
  const s = getState();
  if (!Array.isArray(s.oral_exam_history)) s.oral_exam_history = [];
  const record = { at: new Date().toISOString(), ...(entry || {}) };
  s.oral_exam_history.push(record);
  s.oral_exam_history = s.oral_exam_history.slice(-200);
  s.updated_at = Date.now();
  saveState(s);
  return record;
}

function getOralExamStats() {
  const history = getState().oral_exam_history || [];
  const scored = history.filter(h => Number.isFinite(Number(h.score)));
  const avg = scored.length
    ? scored.reduce((sum, h) => sum + Number(h.score), 0) / scored.length
    : 0;
  return { total: history.length, scored: scored.length, avg: Number(avg.toFixed(2)), consecutivePasses: (() => {
    let n = 0;
    for (let i = scored.length - 1; i >= 0 && Number(scored[i].score) >= 8; i--) n++;
    return n;
  })() };
}

function recordBugHunt(entry) {
  const s = getState();
  if (!Array.isArray(s.bug_hunt_history)) s.bug_hunt_history = [];
  const record = { at: new Date().toISOString(), ...(entry || {}) };
  s.bug_hunt_history.push(record);
  s.bug_hunt_history = s.bug_hunt_history.slice(-200);
  s.updated_at = Date.now();
  saveState(s);
  return record;
}

function updateCryptoLabState(patch) {
  const s = getState();
  s.crypto_lab_state = { ...(s.crypto_lab_state || {}), ...(patch || {}) };
  s.updated_at = Date.now();
  saveState(s);
  return s.crypto_lab_state;
}

function getCryptoLabState() {
  return getState().crypto_lab_state || {};
}

/* ---------- Espaço de estudo guiado (schema v3, aditivo) ---------- */

function getStudyState() {
  const s = getState();
  if (!s.study || typeof s.study !== "object") s.study = defaultState().study;
  return s.study;
}

function getStudySession(key) {
  const k = String(key || "");
  return getStudyState().sessions[k] || null;
}

function saveStudySession(key, patch) {
  const study = getStudyState();
  const k = String(key || "");
  const previous = study.sessions[k] && typeof study.sessions[k] === "object" ? study.sessions[k] : {};
  study.sessions[k] = { ...previous, ...(patch || {}), updatedAt: new Date().toISOString() };
  if (!study.sessions[k].createdAt) study.sessions[k].createdAt = study.sessions[k].updatedAt;
  study.lastSessionKey = k;
  saveState();
  return study.sessions[k];
}

function saveStudyArticle(key, article) {
  const study = getStudyState();
  study.articles[String(key)] = { ...(article || {}), savedAt: new Date().toISOString() };
  saveState();
  return study.articles[String(key)];
}

function addStudyGap(gap) {
  const study = getStudyState();
  study.gaps.push({ ...(gap || {}), date: new Date().toISOString() });
  if (study.gaps.length > 200) study.gaps = study.gaps.slice(-200);
  saveState();
  return study.gaps[study.gaps.length - 1];
}

// FORGE 3.0 — registra uma execução de simulador sem apagar o histórico de
// progresso. O log é limitado a 200 entradas para não inflar o localStorage.
function logSimulator(name, detail) {
  const s = getState();
  const key = ["logic", "cpu", "ai"].includes(name) ? name : "logic";
  if (!s.forge3 || typeof s.forge3 !== "object") s.forge3 = defaultState().forge3;
  if (!s.forge3.simulators || typeof s.forge3.simulators !== "object") s.forge3.simulators = {};
  const rec = s.forge3.simulators[key] || { runs: 0, lastRun: null };
  rec.runs = (Number(rec.runs) || 0) + 1;
  rec.lastRun = new Date().toISOString();
  s.forge3.simulators[key] = rec;
  if (!Array.isArray(s.simLogs)) s.simLogs = [];
  s.simLogs.push({
    at: rec.lastRun,
    simulator: key,
    detail: typeof detail === "string" ? detail.slice(0, 240) : ""
  });
  s.simLogs = s.simLogs.slice(-200);
  saveState(s);
  return rec;
}

/* ---------- FORGE 7.0 — espaços aditivos do schema v7 ---------- */

function getForge7State() {
  const s = getState();
  if (!s.forge7 || typeof s.forge7 !== "object") s.forge7 = defaultState().forge7;
  return s.forge7;
}

// Protocolo de estudo em 5 passos: inspeção estrutural → leitura em blocos →
// reconstrução ativa → exercícios escalonados + caderno de erros → Feynman.
function setStudyProtocolStep(index, patch = {}) {
  const f7 = getForge7State();
  const step = Math.max(0, Math.min(4, Number(index) || 0));
  const entry = { ...(f7.studyProtocol.steps[step] || {}), ...(patch || {}), at: new Date().toISOString() };
  f7.studyProtocol.steps[step] = entry;
  f7.studyProtocol.activeStep = step;
  if (patch && patch.bookKey) f7.studyProtocol.bookKey = String(patch.bookKey);
  saveState();
  return entry;
}

// Radar SM-2: histórico leve de avaliações (nota, domínio, revisões).
function recordRadar(entry) {
  const f7 = getForge7State();
  f7.radar.history.push({ at: new Date().toISOString(), ...(entry || {}) });
  f7.radar.history = f7.radar.history.slice(-200);
  saveState();
  return f7.radar.history[f7.radar.history.length - 1];
}

// Ciência do estudo: contadores de recuperação, intercalação, prática deliberada,
// carga cognitiva, higiene do sono e intenções de implementação.
function recordLearningScience(kind, payload = {}) {
  const f7 = getForge7State();
  const keys = ["retrieval", "interleaving", "deliberate", "cognitiveLoad", "sleepHygiene"];
  if (keys.includes(kind)) {
    f7.learningScience[kind] = (Number(f7.learningScience[kind]) || 0) + 1;
  } else if (kind === "implementationIntentions") {
    const list = f7.learningScience.implementationIntentions;
    list.push({ at: new Date().toISOString(), ...(payload || {}) });
    if (list.length > 100) list.splice(0, list.length - 100);
  }
  saveState();
  return f7.learningScience;
}

function setMasterSummary(bookKey, meta = {}) {
  const f7 = getForge7State();
  f7.masterSummaries[String(bookKey)] = {
    ...(f7.masterSummaries[String(bookKey)] || {}),
    ...(meta || {}),
    updatedAt: new Date().toISOString()
  };
  saveState();
  return f7.masterSummaries[String(bookKey)];
}

function setLibraryVerified(links) {
  const f7 = getForge7State();
  f7.libraryVerified = Array.isArray(links) ? links.slice(0, 200) : [];
  saveState();
  return f7.libraryVerified;
}

/* ---------- FORGE 8.0 — onboarding, home e revelação progressiva ---------- */

function getForge8State() {
  const s = getState();
  if (!s.forge8 || typeof s.forge8 !== "object") s.forge8 = defaultState().forge8;
  return s.forge8;
}

function setOnboardingStep(step) {
  const s = getState();
  const f8 = getForge8State();
  f8.onboarding.step = Math.max(0, Math.min(2, Number(step) || 0));
  saveState();
  return f8.onboarding.step;
}

function setOnboardingChoice(key, value) {
  const s = getState();
  const f8 = getForge8State();
  const allowed = new Set(["zero", "placement", "free"]);
  const goals = new Set(["leve", "consistente", "intensivo"]);
  if (key === "entryPoint") f8.onboarding.entryPoint = allowed.has(value) ? value : "zero";
  if (key === "dailyGoal") {
    f8.onboarding.dailyGoal = goals.has(value) ? value : "consistente";
    s.user_profile = { ...(s.user_profile || {}), daily_goal_minutes: f8.onboarding.dailyGoal === "leve" ? 30 : f8.onboarding.dailyGoal === "intensivo" ? 180 : 90 };
  }
  saveState();
  return f8.onboarding;
}

function finishOnboarding() {
  const s = getState();
  const f8 = getForge8State();
  s.isFirstVisit = false;
  f8.onboarding.completedAt = new Date().toISOString();
  f8.onboarding.step = 2;
  f8.advancedRevealed = (s.done || []).length >= 1;
  saveState();
  return s;
}

function revealAdvancedTools() {
  const s = getState();
  const f8 = getForge8State();
  if ((s.done || []).length < 1) return false;
  f8.advancedRevealed = true;
  s.isFirstVisit = false;
  saveState();
  return true;
}

/* ---------- FORGE 9.0 — OMEGA / AssaadFlix ---------- */

function getForge9State() {
  const s = getState();
  if (!s.forge9 || typeof s.forge9 !== "object") s.forge9 = { ...defaultState().forge9 };
  // A semente precisa existir antes de qualquer saveState(): o validador v9
  // exige number e `null` seria silenciosamente aceito por Number(null) === 0.
  if (!Number(s.forge9.userSeed) || !Number.isFinite(Number(s.forge9.userSeed))) {
    s.forge9.userSeed = lcgNext(Number(s.forge8?.userSeed) || Number(s.forge7?.userSeed) || userSeed(s.userId));
  }
  return s.forge9;
}

/* FORGE 10.0 — metadados normativos do Mastery Engine. Dados de domínio vivem
   na raiz (masteryMap, sm2PlusData, errorLog10Cat, whiteboardSnapshots). */
function getForge10State() {
  const s = getState();
  if (!s.forge10 || typeof s.forge10 !== "object") s.forge10 = { ...defaultState().forge10 };
  if (!Number(s.forge10.userSeed) || !Number.isFinite(Number(s.forge10.userSeed))) {
    s.forge10.userSeed = lcgNext(Number(s.forge9?.userSeed) || userSeed(s.userId));
  }
  return s.forge10;
}

// Registro da Academia Mental. Funciona com o log legado de cálculo mental e
// mantém um histórico propio com semente determinística por resposta.
function recordMentalGym(entry) {
  const s = getState();
  const f9 = getForge9State();
  const record = { at: new Date().toISOString(), ...(entry || {}) };
  f9.mentalGym.history.push(record);
  f9.mentalGym.history = f9.mentalGym.history.slice(-500);
  s.updated_at = Date.now();
  saveState(s);
  return record;
}

function getMentalGymStats(type = null) {
  const history = getForge9State().mentalGym.history || [];
  const scoped = type ? history.filter(x => x.type === type) : history;
  const total = scoped.length;
  const correct = scoped.filter(x => x.correct).length;
  const times = scoped.map(x => Number(x.timeMs) || 0);
  const avgTime = total ? Math.round(times.reduce((a, b) => a + b, 0) / total) : 0;
  let streak = 0;
  for (let i = scoped.length - 1; i >= 0 && scoped[i].correct; i--) streak++;
  return { total, correct, accuracy: total ? Number((correct / total * 100).toFixed(1)) : 0, avgTime, streak };
}

function setCatalogTab(tab) {
  const allowed = getForge9State().catalog.libraryTabs;
  const f9 = getForge9State();
  f9.catalog.activeTab = allowed.includes(tab) ? tab : allowed[0];
  saveState();
  return f9.catalog.activeTab;
}

function setCatalogGroup(group) {
  const f9 = getForge9State();
  f9.catalog.activeGroup = typeof group === "string" && group ? group : "painel";
  saveState();
  return f9.catalog.activeGroup;
}

function unlockTrilha(id) {
  const f9 = getForge9State();
  if (id !== "mental" && id !== "humanas") return false;
  f9.trilhas[id] = true;
  saveState();
  return true;
}

function finishV9Onboarding() {
  finishOnboarding();
  const f9 = getForge9State();
  f9.onboarding.completedAt = new Date().toISOString();
  f9.onboarding.step = 2;
  saveState();
  return getState();
}

window.Storage = {
  load: loadState,
  getSaveStatus,
  onSaveStatus,
  flushSave,
  mergeStates,
  getStateSummary,
  handleExternalStorageUpdate,
  logSimulator,
  migrate: migrateStorage,
  ensureV4,
  ensureV5,
  ensureV7,
  ensureV8,
  ensureV9,
  ensureV10: ensureV9,
  migrateV4ToV5,
  migrateV5ToV7,
  migrateV7ToV8,
  migrateV8ToV9,
  migrateV9ToV10,
  validateStateV7,
  validateStateV8,
  validateStateV9,
  validateStateV10,
  FORGE_V10_SCHEMA,
  ERROR_CATEGORIES_10,
  mapLegacyErrorCategory,
  getForge8State,
  getForge9State,
  getForge10State,
  recordMentalGym,
  getMentalGymStats,
  setCatalogTab,
  setCatalogGroup,
  unlockTrilha,
  finishV9Onboarding,
  setOnboardingStep,
  setOnboardingChoice,
  finishOnboarding,
  revealAdvancedTools,
  lcgNext,
  lcgFloat,
  lcgShuffle,
  V7_LCG,
  STORE_KEY,
  STORE_KEY_V5,
  V7_KEY,
  V8_KEY,
  V9_KEY,
  CURRENT_VERSION,
  getForge7State,
  setStudyProtocolStep,
  recordRadar,
  recordLearningScience,
  setMasterSummary,
  setLibraryVerified,
  fnv1a32,
  stableStringify,
  checksumState,
  userSeed,
  isLessonMastered,
  rebuildProgress,
  migrateV4ToV5,
  getMigrationInfo,
  save: saveState,
  updateStreak,
  get: getState,
  reset: resetState,
  export: exportData,
  import: importData,
  addHours,
  getWeeklyHours,
  markLessonDone,
  addMistake,
  setMistakeCategory,
  setMistakeCategory10,
  reviewMistake,
  removeMistake,
  awardXP,
  levelFromXP,
  levelFloor,
  weekKey,
  isoDay,
  addDaysISO,
  saveFeynman,
  saveGeneralNote,
  toggleLab,
  isLabDone,
  setTheme,
  getTheme,
  setSetting,
  getSetting,
  recordTimerSession,
  recordMentalMath,
  getMentalMathStats,
  setPlacementResult,
  getPlacementResult,
  recordOralExam,
  getOralExamStats,
  recordBugHunt,
  updateCryptoLabState,
  getCryptoLabState,
  getStudyState,
  getStudySession,
  saveStudySession,
  saveStudyArticle,
  addStudyGap,
  scheduleLessonReview,
  rateLessonReview,
  rateMistakeReview,
  getReviewQueue,
  defaultState
};

loadState();