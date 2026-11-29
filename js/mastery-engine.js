/* ============================================================
   FORGE 10.0 — mastery-engine.js
   Science-Based Mastery Engine: ciclo de 12 etapas, escala N0–N8,
   SM-2+ multidimensional, escada de 5 pistas, taxonomia de 10 erros,
   Feynman (10 etapas + 8 critérios) e calibração metacognitiva.

   Camada aditiva: não concede XP, não rebaixa dados v9 e não envia
   nada para fora do navegador. Toda evidência vem de Storage/argumentos.
   ============================================================ */

(function (global) {
  "use strict";

  const STORAGE = () => global.Storage || null;
  const HINT_WEIGHTS = [1.0, 0.8, 0.6, 0.3, 0.0];
  const FEYNMAN_STEPS = [
    "Escolher conceito", "Explicar com próprias palavras", "Identificar partes incompreendidas",
    "Consultar material para as lacunas", "Reescrever a explicação", "Criar analogia",
    "Criar exemplo original", "Testar com perguntas inesperadas", "Aplicar o conceito",
    "Registrar nível e salvar no histórico"
  ];
  const FEYNMAN_CRITERIA = [
    "precisao", "clareza", "profundidade", "simplificacao",
    "exemplos", "conexoes", "aplicacao", "limitacoes"
  ];
  const CYCLE_12 = [
    "Diagnostico inicial", "Mapeamento do conhecimento", "Aprendizagem ativa",
    "Recuperacao ativa", "Aplicacao pratica", "Feedback pedagogico imediato",
    "Diagnostico de erros", "Remediacao direcionada", "Pratica deliberada na ZDP",
    "Transferencia de conhecimento", "Avaliacao rigorosa de dominio",
    "Revisao espacada adaptativa"
  ];
  const ERROR_CATEGORIES = [
    "Erro Conceitual", "Erro de Procedimento", "Erro de Cálculo", "Erro de Interpretação",
    "Erro de Atenção", "Erro de Estratégia", "Pré-Requisito Ausente", "Resposta Incompleta",
    "Falha de Recuperação", "Aplicação Inadequada"
  ];
  const ERROR_REMEDIATION = [
    "Rever a definição e reconstruir a explicação com a técnica Feynman.",
    "Refazer o procedimento em voz alta, etapa por etapa, sem consulta.",
    "Treinar a conta com números menores e verificar por estimativa.",
    "Sublinhar os dados do enunciado e reescrever a pergunta com outras palavras.",
    "Reduzir o bloco a 15/3 e marcar os dados-chave antes de responder.",
    "Comparar duas estratégias e justificar a escolha antes de executar.",
    "Recuar um nó no DAG e cobrir o pré-requisito antes de avançar.",
    "Completar a resposta com justificativa, unidade e condição de validade.",
    "Agendar recuperação sem consulta em 1, 3 e 7 dias.",
    "Resolver o mesmo conceito em contexto inédito e interdisciplinar."
  ];
  const MASTERY_SCALE = [
    "N0 Não diagnosticado", "N1 Exposição inicial", "N2 Compreensão conceitual",
    "N3 Aplicação guiada", "N4 Aplicação independente", "N5 Domínio consolidado",
    "N6 Transferência", "N7 Sob pressão", "N8 Ensino / especialização"
  ];

  function clamp(value, min, max) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
  }

  function safeText(value, max = 2000) {
    return String(value == null ? "" : value).slice(0, max);
  }

  function timestamp() {
    return new Date().toISOString();
  }

  /* ---------- SM-2+ ---------- */

  /* Mantém a fórmula canônica do Volume 11 e acrescenta dimensões apenas como
     moderadores explícitos: dificuldade, confiança, tempo decorrido, histórico
     de erros e relevância no grafo. Nenhum desses fatores pode zerar o intervalo. */
  function calculateSM2Plus(previousData, performance) {
    const prev = previousData && typeof previousData === "object" ? previousData : {};
    let interval = Math.max(1, Number(prev.interval) || 1);
    let repetition = Math.max(0, Number(prev.repetition) || 0);
    let easeFactor = Number(prev.easeFactor ?? prev.efactor) || 2.5;
    const p = performance && typeof performance === "object" ? performance : {};
    const rawScore = Number(p.score);
    const q = clamp(Number.isFinite(rawScore) ? rawScore : (p.correct ? 5 : 0), 0, 5);
    const hintLevel = clamp(Number(p.hintLevel) || 0, 0, 4);
    const confidenceDelta = clamp(Number(p.confidenceDelta) || 0, -2, 2);
    const isKeyConcept = Boolean(p.isKeyConcept);
    const difficulty = clamp(Number(p.difficulty) || 5, 1, 10);

    easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
    if (easeFactor < 1.3) easeFactor = 1.3;
    if (q < 3) {
      repetition = 0;
      interval = 1;
    } else {
      if (repetition === 0) interval = 1;
      else if (repetition === 1) interval = 6;
      else interval = Math.round(interval * easeFactor);
      repetition += 1;
    }

    // Dimensões adicionais (Volume 9 §8): ponderadas, jamais inventadas.
    const hintPenalty = 1 - hintLevel * 0.15;
    const keyWeight = isKeyConcept ? 0.85 : 1.0;
    const difficultyWeight = 1.15 - difficulty * 0.03; // 1.12 … 0.85
    const confidenceWeight = 1 + confidenceDelta * 0.05;
    const elapsed = Number(p.elapsedDays);
    const elapsedWeight = Number.isFinite(elapsed) && elapsed >= 0
      ? clamp(0.85 + Math.min(elapsed, 30) * 0.01, 0.85, 1.15) : 1;
    const errors = Math.max(0, Number(p.recentErrors) || 0);
    const errorWeight = clamp(1 - errors * 0.05, 0.7, 1);
    const graphWeight = isKeyConcept ? 1.05 : 1;

    interval = Math.max(1, Math.round(interval * hintPenalty * keyWeight * difficultyWeight
      * confidenceWeight * elapsedWeight * errorWeight * graphWeight));

    return {
      interval,
      repetition,
      easeFactor: Number(easeFactor.toFixed(3)),
      nextReview: Date.now() + interval * 86400000,
      nextReviewISO: new Date(Date.now() + interval * 86400000).toISOString(),
      quality: q,
      hintLevel,
      dimensions: {
        difficulty, confidenceDelta, elapsedDays: Number.isFinite(elapsed) ? elapsed : null,
        recentErrors: errors, isKeyConcept, graphRelevance: isKeyConcept ? "alta" : "padrão"
      }
    };
  }

  function evaluateHintLevel(requestedLevel) {
    const level = clamp(Number(requestedLevel) || 1, 1, 5);
    const texts = {
      1: "Nível 1 (Direcionamento): Revise o conceito fundamental e os termos principais envolvidos.",
      2: "Nível 2 (Estratégia): Identifique a fórmula ou método de resolução recomendado para este tipo de problema.",
      3: "Nível 3 (Etapa Específica): Comece isolando a variável principal no lado esquerdo da equação.",
      4: "Nível 4 (Demonstração Parcial): Passos 1 e 2 executados. Complete o passo 3 de substituição.",
      5: "Nível 5 (Resolução Completa): Solução integral comentada com todos os passos algébricos e justificativas."
    };
    return { level, weight: HINT_WEIGHTS[level - 1], text: texts[level] };
  }

  /* ---------- Taxonomia de 10 erros ---------- */

  function classifyError(errorData) {
    const d = errorData && typeof errorData === "object" ? errorData : {};
    let categoryId = clamp(Number(d.typeId ?? d.category10), 0, 10);
    if (!categoryId) {
      const bridge = STORAGE();
      categoryId = bridge && typeof bridge.mapLegacyErrorCategory === "function"
        ? clamp(Number(bridge.mapLegacyErrorCategory(d.category, d.detail || d.text)), 0, 10)
        : 0;
    }
    return {
      categoryId,
      label: ERROR_CATEGORIES[categoryId - 1] || "Erro Não Classificado",
      legacyCategory: safeText(d.legacyCategory || d.category, 8),
      remediation: ERROR_REMEDIATION[categoryId - 1] || "Classifique o erro antes de agendar a revisão.",
      cycle: ["Erro", "Diagnóstico", "Explicação", "Exercício direcionado", "Nova tentativa", "Revisão agendada"]
    };
  }

  function recordError10(lessonId, errorData) {
    const storage = STORAGE();
    const s = storage && storage.get ? storage.get() : null;
    if (!s) return null;
    const classification = classifyError(errorData);
    const d = errorData && typeof errorData === "object" ? errorData : {};
    const entry = {
      id: String(d.id || `err-${Date.now()}-${Math.floor(Math.random() * 1e6)}`),
      lessonId: safeText(lessonId, 160),
      category10: classification.categoryId,
      legacyCategory: classification.legacyCategory,
      label: classification.label,
      text: safeText(d.text || d.detail || "", 500),
      date: timestamp(),
      corrected: false,
      redoCount: 0,
      source: "mastery-engine"
    };
    s.errorLog10Cat = Array.isArray(s.errorLog10Cat) ? s.errorLog10Cat : [];
    s.errorLog10Cat.push(entry);
    s.errorLog10Cat = s.errorLog10Cat.slice(-500);
    if (storage.save) storage.save(s);
    return entry;
  }

  /* ---------- Feynman 10 etapas + 8 critérios ---------- */

  function evaluateFeynman(payload) {
    const p = payload && typeof payload === "object" ? payload : {};
    const text = safeText(p.explanation || p.text || "", 12000);
    const scores = {};
    for (const key of FEYNMAN_CRITERIA) scores[key] = clamp(Number(p.scores?.[key]), 0, 2);
    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
    const derived = {
      precisao: wordCount >= 40 && /porque|pois|logo|portanto|se|então/i.test(text) ? 2 : 1,
      clareza: wordCount >= 60 ? 2 : 1,
      profundidade: wordCount >= 100 ? 2 : 1,
      simplificacao: /analogia|como se|pense em|equivale/i.test(text) ? 2 : 1,
      exemplos: /exemplo|por exemplo|caso/i.test(text) ? 2 : 1,
      conexoes: /conecta|relaciona|depende|leva a/i.test(text) ? 2 : 1,
      aplicacao: /aplic|resolv|usar|calcular/i.test(text) ? 2 : 1,
      limitacoes: /limitação|limite|não vale|suponha|ressalva/i.test(text) ? 2 : 1
    };
    const effective = {};
    FEYNMAN_CRITERIA.forEach(key => { effective[key] = scores[key] || derived[key]; });
    const total = FEYNMAN_CRITERIA.reduce((sum, key) => sum + effective[key], 0);
    const stepsDone = Array.isArray(p.stepsDone) ? p.stepsDone.filter(s => FEYNMAN_STEPS.includes(s)) : [];
    return {
      text,
      wordCount,
      criteria: effective,
      score10: Number((total / 16 * 10).toFixed(2)),
      approved: total / 16 * 10 >= 8 && text.trim().length >= 80 && stepsDone.length >= 6,
      steps: FEYNMAN_STEPS.slice(),
      stepsDone,
      missingSteps: FEYNMAN_STEPS.filter(step => !stepsDone.includes(step))
    };
  }

  /* ---------- Escala N0–N8 ---------- */

  function evaluateMastery(evidence) {
    const e = evidence && typeof evidence === "object" ? evidence : {};
    const score = clamp(Number(e.score), 0, 10);
    const feynman = e.feynmanResult && typeof e.feynmanResult === "object"
      ? e.feynmanResult : evaluateFeynman({ explanation: e.feynman, scores: e.feynmanScores, stepsDone: e.feynmanSteps });
    const hintLevel = clamp(Number(e.hintLevel) || 0, 0, 5);
    const attempts = Math.max(0, Number(e.attempts) || 0);
    const errors = Math.max(0, Number(e.errors) || 0);
    const recentErrors = Math.max(0, Number(e.recentErrors) || 0);
    const hasTransfer = Boolean(e.transferVerified);
    const hasPressure = Boolean(e.pressureVerified);
    const hasTeaching = Boolean(e.taughtVerified);
    const missing = [];
    let level = 0;

    if (e.diagnosed) {
      level = 1;
      if (score >= 6 || feynman.wordCount >= 30) level = 2;
      if (score >= 8 && hintLevel <= 2 && attempts >= 1) level = 3;
      if (score >= 8 && hintLevel === 0 && recentErrors === 0 && feynman.wordCount >= 80) level = 4;
      if (level === 4 && errors <= 1 && feynman.approved) level = 5;
      if (level >= 5 && hasTransfer) level = 6;
      if (level >= 6 && hasPressure) level = 7;
      if (level >= 7 && hasTeaching) level = 8;
    } else {
      missing.push("diagnóstico inicial");
    }
    if (level < 4 && !feynman.approved) missing.push("Feynman aprovado (≥8/10 e ≥80 caracteres)");
    if (level < 5 && recentErrors > 0) missing.push("sem erros recorrentes recentes");
    if (level < 6 && !hasTransfer) missing.push("transferência em contexto inédito");
    if (level < 7 && !hasPressure) missing.push("resolução sob pressão");
    if (level < 8 && !hasTeaching) missing.push("ensino verificados (modo Professor)");

    return {
      level,
      label: MASTERY_SCALE[level],
      scale: MASTERY_SCALE.slice(),
      score,
      feynman: feynman.score10,
      hintLevel,
      autonomyWeight: HINT_WEIGHTS[Math.min(4, hintLevel)],
      evidence: {
        diagnosed: Boolean(e.diagnosed), attempts, errors, recentErrors,
        transferVerified: hasTransfer, pressureVerified: hasPressure, taughtVerified: hasTeaching
      },
      missing,
      invariant: { minScore: 8, minFeynmanChars: 30, note: "XP e streaks não contam como domínio." }
    };
  }

  function saveMastery(lessonId, evidence) {
    const storage = STORAGE();
    const s = storage && storage.get ? storage.get() : null;
    if (!s) return null;
    const result = evaluateMastery(evidence);
    s.masteryMap = s.masteryMap && typeof s.masteryMap === "object" ? s.masteryMap : {};
    s.masteryMap[lessonId] = {
      ...result,
      updatedAt: timestamp(),
      previousLevel: Number(s.masteryMap[lessonId]?.level) || 0
    };
    if (storage.save) storage.save(s);
    return s.masteryMap[lessonId];
  }

  /* ---------- Metacognição ---------- */

  function calibrateConfidence(predicted, actualScore) {
    const prediction = clamp(Number(predicted), 0, 10);
    const actual = clamp(Number(actualScore), 0, 10);
    const delta = Number((actual - prediction).toFixed(2));
    const abs = Math.abs(delta);
    return {
      predicted, actual, delta,
      calibration: abs <= 1 ? "calibrado" : delta > 0 ? "subestimou" : "superestimou",
      gap: abs,
      note: abs > 2
        ? "Revise a previsão antes da próxima atividade: confiança alta sem evidência é viés Dunning-Kruger."
        : "Confiança e desempenho coerentes; registre a estratégia usada."
    };
  }

  function nextCycleStep(currentStep, context) {
    const idx = CYCLE_12.indexOf(currentStep);
    const c = context || {};
    if (idx < 0) return CYCLE_12[0];
    if (idx === 6 && Number(c.errors) > 0) return CYCLE_12[7];
    if (idx === 8 && !c.zdpCalibrated) return CYCLE_12[6];
    if (idx === 10 && c.level < 5) return CYCLE_12[3];
    return CYCLE_12[Math.min(idx + 1, CYCLE_12.length - 1)];
  }

  const api = {
    HINT_WEIGHTS, FEYNMAN_STEPS, FEYNMAN_CRITERIA, CYCLE_12, ERROR_CATEGORIES, MASTERY_SCALE,
    calculateSM2Plus, evaluateHintLevel, classifyError, recordError10,
    evaluateFeynman, evaluateMastery, saveMastery, calibrateConfidence, nextCycleStep
  };
  global.MasteryEngineV10 = api;
  global.MasteryEngine = global.MasteryEngine || api;
})(typeof window !== "undefined" ? window : globalThis);
