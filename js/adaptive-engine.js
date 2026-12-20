/* ============================================================
   FORGE 14.0 — adaptive-engine.js
   Motor de aprendizagem adaptativa determinístico, explicável e 100% local.

   Regras de projeto:
   - Nenhum fetch, CDN, framework, IA externa ou Math.random().
   - Nenhum sistema paralelo de progresso: lê done/declared/mistakes/cards/
     feynman/assessments/masteryMap/sm2PlusData/errorLog10Cat/focus/dayLog/
     timerSessions/study.sessions — todos já existentes em forge.study.v10.
   - recommendations são sugestões; nunca bloqueiam a escolha livre.
   - namespace aditivo: forge14 (dismissed / lastRecommendation / updatedAt).
   - funções puras em `analyze`/`recommend`: estado entra por argumento.
   ============================================================ */

(function (global) {
  "use strict";

  const NS = "forge14";
  const DAY_MS = 86400000;
  const MAX_HISTORY = 30;
  const MAX_DAILY_MINUTES = 600;

  const STRATEGIES = {
    short_session: {
      label: "Sessão curta",
      icon: "◔",
      description: "Reduz a carga da sessão quando o volume recente de estudo é alto.",
      action: "Abrir uma micro-sessão de foco"
    },
    resume: {
      label: "Retomar aula",
      icon: "↻",
      description: "Volta ao ponto exato de uma aula interrompida.",
      action: "Continuar de onde parei"
    },
    reinforce: {
      label: "Reforçar pré-requisito",
      icon: "⬟",
      description: "Recua para um pré-requisito sem evidência suficiente.",
      action: "Estudar o pré-requisito"
    },
    practice: {
      label: "Praticar conceito",
      icon: "◎",
      description: "Refazer exercícios de um conceito com erros recorrentes.",
      action: "Refazer exercícios"
    },
    review: {
      label: "Revisar conteúdo",
      icon: "◷",
      description: "Recuperação espaçada de revisões vencidas.",
      action: "Abrir revisão espaçada"
    },
    assess: {
      label: "Avaliar domínio",
      icon: "✓",
      description: "Concluído não é dominado: verifica a evidência de domínio.",
      action: "Fazer avaliação de domínio"
    },
    advance: {
      label: "Avançar",
      icon: "→",
      description: "Domínio demonstrado: segue para o próximo conteúdo real.",
      action: "Abrir a próxima aula"
    },
    learn: {
      label: "Aprender conteúdo novo",
      icon: "✦",
      description: "Próximo passo do currículo quando não há evidência contrária.",
      action: "Abrir a aula"
    }
  };

  /* Ordem de precedência pedaggica. Nao e ordem de score: score so desempata
     candidatos da MESMA estrategia. */
  const PRIORITY = {
    short_session: 100, resume: 92, reinforce: 86, practice: 82,
    review: 76, assess: 70, advance: 64, learn: 50
  };

  function clamp(value, min, max) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
  }

  function text(value, max = 500) {
    return String(value == null ? "" : value).slice(0, max);
  }

  function dayOf(value, now) {
    const n = Number(value);
    const ms = Number.isFinite(n) && n > 0
      ? n : (value ? Date.parse(String(value)) : NaN);
    if (!Number.isFinite(ms)) return "";
    return new Date(ms).toISOString().slice(0, 10);
  }

  function emptyNamespace() {
    return {
      schema: "forge.adaptive.v1",
      version: 1,
      migratedAt: "",
      dismissed: [],
      lastRecommendation: null,
      updatedAt: null
    };
  }

  function normalizeNamespace(raw) {
    const out = emptyNamespace();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
    out.schema = "forge.adaptive.v1";
    out.version = 1;
    if (typeof raw.migratedAt === "string") out.migratedAt = raw.migratedAt;
    if (raw.lastRecommendation && typeof raw.lastRecommendation === "object") {
      out.lastRecommendation = {
        lessonId: text(raw.lastRecommendation.lessonId, 160),
        strategy: text(raw.lastRecommendation.strategy, 40),
        at: Number(raw.lastRecommendation.at) || 0
      };
    }
    out.dismissed = (Array.isArray(raw.dismissed) ? raw.dismissed : [])
      .filter(entry => entry && typeof entry === "object")
      .slice(-MAX_HISTORY)
      .map(entry => ({
        lessonId: text(entry.lessonId, 160),
        strategy: text(entry.strategy, 40),
        at: Number(entry.at) || 0
      }));
    out.updatedAt = Number(raw.updatedAt) || null;
    return out;
  }

  function persist(state, patch) {
    if (!state || typeof state !== "object") return false;
    const current = normalizeNamespace(state[NS]);
    state[NS] = { ...current, ...patch, updatedAt: Date.now() };
    const store = global.Storage;
    if (store && typeof store.save === "function") return store.save(state) !== false;
    return true;
  }

  function sourceLessons(lessons) {
    if (Array.isArray(lessons) && lessons.length) return lessons.filter(Boolean);
    if (Array.isArray(global.lessons)) return global.lessons.filter(Boolean);
    const out = [];
    const curriculum = global.CURRICULUM || {};
    Object.keys(curriculum).forEach(track => {
      (curriculum[track].modules || []).forEach((module, mi) => {
        (module.lessons || []).forEach((lesson, li) => {
          out.push({ ...lesson, track, module: mi, lesson: li, id: `${track}-${mi}-${li}`, moduleName: module.name });
        });
      });
    });
    return out;
  }

  function groupBy(items, keyOf) {
    const map = new Map();
    (Array.isArray(items) ? items : []).forEach(item => {
      const key = keyOf(item);
      if (!key) return;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    });
    return map;
  }

  /* ---------- evidência real (somente leitura) ---------- */

  function buildContext(state, lessons, options) {
    const s = state && typeof state === "object" ? state : {};
    const now = Number(options && options.now);
    const reference = Number.isFinite(now) && now > 0 ? now : Date.now();
    const list = sourceLessons(lessons);
    const position = new Map(list.map((lesson, index) => [lesson.id, index]));
    const mistakes = groupBy(s.mistakes, m => m && m.lesson);
    const errors = groupBy(s.errorLog10Cat, e => e && e.lessonId);
    const mastery = s.masteryMap && typeof s.masteryMap === "object" ? s.masteryMap : {};
    const sm2 = s.sm2PlusData && typeof s.sm2PlusData === "object" ? s.sm2PlusData : {};
    const assessments = s.assessments && typeof s.assessments === "object" ? s.assessments : {};
    const feynman = s.feynman && typeof s.feynman === "object" ? s.feynman : {};
    const focus = s.focus && typeof s.focus === "object" ? s.focus : {};
    const focusProgress = focus.progress && typeof focus.progress === "object" ? focus.progress : {};
    const done = new Set(Array.isArray(s.done) ? s.done : []);
    const declared = new Set(Array.isArray(s.declared) ? s.declared : []);
    const dismissed = normalizeNamespace(s[NS]).dismissed;
    const today = new Date(reference).toISOString().slice(0, 10);

    const sessions = Array.isArray(s.timerSessions) ? s.timerSessions : [];
    const dayMinutes = sessions
      .filter(entry => dayOf(entry.date, reference) === today)
      .reduce((sum, entry) => sum + clamp(entry.duration, 0, MAX_DAILY_MINUTES), 0);
    const goalRaw = Number(s.user_profile && s.user_profile.daily_goal_minutes);
    const goal = Number.isFinite(goalRaw) && goalRaw > 0 ? clamp(goalRaw, 1, 600) : 90;

    return {
      state: s, list, position, mistakes, errors, mastery, sm2, assessments, feynman,
      focusProgress, focusLast: focus.lastSession || null, done, declared, dismissed,
      now: reference, today, dayMinutes, goal, ns: normalizeNamespace(s[NS])
    };
  }

  function levelOf(ctx, id) {
    const entry = ctx.mastery[id];
    return entry ? clamp(entry.level, 0, 8) : 0;
  }

  function hasMasteryEvidence(ctx, id) {
    return Boolean(ctx.mastery[id] && Object.prototype.hasOwnProperty.call(ctx.mastery[id], "level"));
  }

  function assessmentOf(ctx, id) {
    const rec = ctx.assessments[id];
    return rec && typeof rec === "object" ? rec : null;
  }

  function errorStats(ctx, id) {
    const mistakes = (ctx.mistakes.get(id) || []).filter(Boolean);
    const errors = (ctx.errors.get(id) || []).filter(Boolean);
    const openMistakes = mistakes.filter(m => !m.corrected);
    const openErrors = errors.filter(e => !e.corrected);
    const prereqGaps = openErrors.filter(e => Number(e.category10) === 7).length
      + mistakes.filter(m => !m.corrected && Number(m.category10) === 7).length;
    return {
      mistakes, errors, openMistakes, openErrors,
      openCount: openMistakes.length + openErrors.length,
      prereqGaps
    };
  }

  function dueStats(ctx, id) {
    const sm = ctx.sm2[id];
    const smDue = Boolean(sm) && (
      (Number(sm.nextReview) > 0 && Number(sm.nextReview) <= ctx.now)
      || (typeof sm.nextReviewISO === "string" && sm.nextReviewISO && Date.parse(sm.nextReviewISO) <= ctx.now)
    );
    const mistakeDue = (ctx.mistakes.get(id) || []).filter(m => {
      if (!m || m.corrected) return false;
      const due = String(m.nextReview || "").slice(0, 10);
      return Boolean(due) && due <= ctx.today;
    }).length;
    return { smDue, mistakeDue, count: (smDue ? 1 : 0) + mistakeDue };
  }

  function isDismissed(ctx, lessonId, strategy) {
    return ctx.dismissed.some(entry => entry.lessonId === lessonId
      && entry.strategy === strategy
      && ctx.now - entry.at < 7 * DAY_MS);
  }

  function nextLesson(ctx, lesson) {
    const idx = ctx.position.get(lesson.id);
    if (idx == null) return null;
    for (let i = idx + 1; i < ctx.list.length; i += 1) {
      const candidate = ctx.list[i];
      if (candidate.track !== lesson.track) return null; // não cruza trilhas
      if (!ctx.done.has(candidate.id)) return candidate;
    }
    return null;
  }

  /* Mesmas fontes de aresta do KnowledgeGraphV10 (js/knowledge-graph.js):
     sequência real dentro da trilha e `prereq` que corresponde exatamente ao
     título de uma aula da mesma trilha. O texto livre de `prereq` no
     CURRICULUM (ex.: "Conceito de diretório e arquivo.") NÃO é um ID e por
     isso não é comparado por substring — isso geraria falsos positivos. */
  function prerequisiteLessons(ctx, lesson) {
    const ownIndex = ctx.position.get(lesson.id);
    if (ownIndex == null) return [];
    const out = [];
    const seen = new Set();
    const push = item => {
      if (!item || item.id === lesson.id || seen.has(item.id)) return;
      seen.add(item.id);
      out.push(item);
    };

    // 1. Aulas imediatamente anteriores da mesma trilha (ordem do currículo).
    for (let i = ownIndex - 1; i >= 0 && out.length < 2; i -= 1) {
      const candidate = ctx.list[i];
      if (candidate.track !== lesson.track) break;
      push(candidate);
    }

    // 2. prereq explícito que é o título exato de uma aula da mesma trilha.
    const prereq = lesson.prereq || lesson.prerequisites || lesson.requires;
    if (prereq) {
      const keys = (Array.isArray(prereq) ? prereq : String(prereq).split(/[,;]+/))
        .map(value => text(value).trim().toLowerCase()).filter(Boolean);
      keys.forEach(key => {
        const match = ctx.list.find(candidate => candidate.track === lesson.track
          && text(candidate.title).trim().toLowerCase() === key);
        if (match) push(match);
      });
    }
    return out.slice(0, 4);
  }

  function weakPrerequisites(ctx, lesson) {
    return prerequisiteLessons(ctx, lesson).filter(prereq => {
      const level = levelOf(ctx, prereq.id);
      const stats = errorStats(ctx, prereq.id);
      return level > 0 && level < 3 || stats.prereqGaps > 0;
    });
  }

  function evidence(label, detail, source, value) {
    const item = { label: text(label, 120), detail: text(detail, 320), source: text(source, 80) };
    if (value !== undefined) item.value = value;
    return item;
  }

  /* ---------- classificação de domínio (sem percentuais inventados) ---------- */

  function classifyLesson(ctx, lesson) {
    const id = lesson.id;
    const level = hasMasteryEvidence(ctx, id) ? levelOf(ctx, id) : null;
    const assessment = assessmentOf(ctx, id);
    const errors = errorStats(ctx, id);
    const due = dueStats(ctx, id);
    const sm = ctx.sm2[id];
    const feynmanText = text(ctx.feynman[id], 2000);
    const progress = ctx.focusProgress[id];
    const sources = [];

    const seen = ctx.done.has(id) || ctx.declared.has(id) || Boolean(progress)
      || Boolean(feynmanText) || Boolean(assessment);
    if (ctx.done.has(id)) sources.push("conclusão registrada");
    if (ctx.declared.has(id)) sources.push("início registrado");
    if (progress) sources.push("sessão de foco registrada");
    if (feynmanText) sources.push("explicação Feynman registrada");
    if (assessment) sources.push("avaliação registrada");

    const practiced = errors.openCount > 0 || errors.mistakes.length > 0
      || Boolean(assessment && Number(assessment.attempts) > 0);
    if (errors.mistakes.length || errors.errors.length) sources.push("erros registrados");
    if (assessment && Number(assessment.attempts) > 0) sources.push("tentativas de avaliação registradas");

    const best = Number(assessment && assessment.best);
    const understood = level >= 2 || (Number.isFinite(best) && best >= 6)
      || feynmanText.trim().length >= 30;
    const retained = level >= 4
      || Boolean(sm && Number(sm.repetition) >= 2 && (Number(sm.nextReview) > ctx.now
        || (typeof sm.nextReviewISO === "string" && Date.parse(sm.nextReviewISO) > ctx.now)));
    const mastered = level >= 5; // N5 "Domínio consolidado" na escala FORGE 10

    return {
      id, title: lesson.title, track: lesson.track, moduleName: lesson.moduleName || "",
      level,
      levelLabel: level == null ? "Sem evidência suficiente" : `N${level} — ${text(global.MasteryEngineV10?.MASTERY_SCALE?.[level] || "nível registrado", 80)}`,
      seen, done: ctx.done.has(id), practiced, understood, retained, mastered,
      due: due.count, openErrors: errors.openCount,
      evidence: sources,
      note: level == null
        ? "A conclusão da aula não é selo de domínio: não há avaliação N0–N8 registrada."
        : ""
    };
  }

  function analyzeDomain(state, lessons, options) {
    const ctx = buildContext(state, lessons, options);
    const rows = ctx.list.map(lesson => classifyLesson(ctx, lesson));
    const counts = {
      seen: rows.filter(row => row.seen).length,
      done: rows.filter(row => row.done).length,
      practiced: rows.filter(row => row.practiced).length,
      understood: rows.filter(row => row.understood).length,
      retained: rows.filter(row => row.retained).length,
      mastered: rows.filter(row => row.mastered).length
    };
    return {
      total: rows.length, counts, rows,
      hasEvidence: counts.done + counts.practiced + counts.understood + counts.mastered > 0,
      levels: rows.filter(row => row.level != null).map(row => ({ id: row.id, level: row.level })),
      generatedAt: ctx.now
    };
  }

  /* ---------- pontos de atenção e evolução ---------- */

  function attentionPoints(state, lessons, options) {
    const ctx = buildContext(state, lessons, options);
    const out = [];
    ctx.list.forEach(lesson => {
      const stats = errorStats(ctx, lesson.id);
      const due = dueStats(ctx, lesson.id);
      if (stats.openCount >= 2) {
        out.push({
          type: "errors", lessonId: lesson.id, title: lesson.title,
          detail: `${stats.openCount} erro(s) em aberto em ${ctx.done.has(lesson.id) ? "aula concluída" : "aula iniciada"}.`,
          severity: stats.openCount >= 4 ? "alta" : "média"
        });
      }
      if (due.count > 0) {
        out.push({
          type: "review", lessonId: lesson.id, title: lesson.title,
          detail: `${due.count} revisão(ões) vencida(s) registrada(s).`,
          severity: "média"
        });
      }
      if (!ctx.done.has(lesson.id) && weakPrerequisites(ctx, lesson).length) {
        out.push({
          type: "prerequisite", lessonId: lesson.id, title: lesson.title,
          detail: "Pré-requisito com domínio fraco ou erro de pré-requisito não corrigido.",
          severity: "alta"
        });
      }
    });
    if (ctx.dayMinutes >= ctx.goal) {
      out.unshift({
        type: "load", lessonId: "", title: "Carga de estudo",
        detail: `${ctx.dayMinutes} min registrados hoje; meta diária ${ctx.goal} min.`,
        severity: "média"
      });
    }
    return out.slice(0, 8);
  }

  function evolution(state, lessons, options) {
    const ctx = buildContext(state, lessons, options);
    const sessions = Array.isArray(ctx.state.timerSessions) ? ctx.state.timerSessions : [];
    const byDay = new Map();
    sessions.forEach(entry => {
      const day = dayOf(entry.date, ctx.now);
      if (!day) return;
      byDay.set(day, (byDay.get(day) || 0) + clamp(entry.duration, 0, MAX_DAILY_MINUTES));
    });
    const dayLog = ctx.state.dayLog && typeof ctx.state.dayLog === "object" ? ctx.state.dayLog : {};
    Object.keys(dayLog).forEach(day => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(day) && !byDay.has(day)) {
        const hours = Number(dayLog[day]);
        if (Number.isFinite(hours) && hours > 0) byDay.set(day, Math.round(hours * 60));
      }
    });
    const days = [...byDay.entries()]
      .filter(([day]) => day <= ctx.today)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-14)
      .map(([day, minutes]) => ({ day, minutes }));
    const assessments = Object.values(ctx.assessments)
      .filter(rec => rec && Number.isFinite(Number(rec.best)) && Number(rec.best) > 0)
      .map(rec => ({ best: clamp(Number(rec.best), 0, 10), attempts: Number(rec.attempts) || 0 }));
    const masteryRows = Object.values(ctx.mastery)
      .filter(entry => entry && Number.isFinite(Number(entry.level)))
      .map(entry => clamp(Number(entry.level), 0, 8));
    return {
      days,
      enough: days.length >= 3,
      note: days.length >= 3
        ? "Minutos registrados por dia (timerSessions/dayLog)."
        : "Ainda não há registros suficientes para mostrar evolução.",
      assessments: { count: assessments.length, average: assessments.length
        ? Number((assessments.reduce((sum, a) => sum + a.best, 0) / assessments.length).toFixed(2)) : null },
      mastery: { count: masteryRows.length, average: masteryRows.length
        ? Number((masteryRows.reduce((sum, level) => sum + level, 0) / masteryRows.length).toFixed(2)) : null }
    };
  }

  /* ---------- motor de decisão ---------- */

  function candidate(ctx, lesson, strategy, score, reason, evidenceList, missing, action) {
    const sources = new Set(evidenceList.map(item => item.source));
    const confidence = evidenceList.length >= 3 ? 0.86
      : sources.size >= 2 ? 0.68
        : evidenceList.length === 1 ? 0.5 : 0.22;
    return {
      strategy,
      priority: PRIORITY[strategy],
      score: score + sources.size,
      lessonId: lesson ? lesson.id : "",
      lessonTitle: lesson ? lesson.title : "",
      track: lesson ? lesson.track : "",
      moduleName: lesson ? lesson.moduleName || "" : "",
      reason,
      evidence: evidenceList,
      confidence,
      confidenceLabel: confidence >= 0.8 ? "alta" : confidence >= 0.5 ? "média" : "baixa",
      missingData: missing,
      suggestedAction: action,
      estimatedMinutes: lesson && Number.isFinite(Number(lesson.estimatedEffort))
        ? clamp(Number(lesson.estimatedEffort), 1, 240) : null,
      basis: evidenceList.length ? "dados reais" : "recomendação inicial"
    };
  }

  function buildCandidates(ctx) {
    const out = [];
    const missingGeneric = (lessonId) => {
      const missing = [];
      if (!hasMasteryEvidence(ctx, lessonId)) missing.push("sem nível N0–N8 registrado");
      if (!assessmentOf(ctx, lessonId)) missing.push("sem avaliação registrada");
      if (!ctx.sm2[lessonId]) missing.push("sem revisão espaçada registrada");
      return missing;
    };

    ctx.list.forEach(lesson => {
      const id = lesson.id;
      const level = levelOf(ctx, id);
      const stats = errorStats(ctx, id);
      const due = dueStats(ctx, id);
      const assessment = assessmentOf(ctx, id);
      const started = ctx.declared.has(id) || Boolean(ctx.focusProgress[id]);
      const done = ctx.done.has(id);
      const weak = weakPrerequisites(ctx, lesson);
      const followUp = nextLesson(ctx, lesson);

      /* 1. Sobrecarga: apenas com registro de tempo no próprio dia. */
      if (lesson.id === (ctx.focusLast && ctx.focusLast.lessonId)
        && ctx.dayMinutes >= ctx.goal && !isDismissed(ctx, id, "short_session")) {
        out.push(candidate(ctx, lesson, "short_session", 10,
          `Você registrou ${ctx.dayMinutes} min de estudo hoje (meta ${ctx.goal} min). Uma micro-sessão curta evita sobrecarga sem perder o fio.`,
          [evidence("Tempo registrado hoje", `${ctx.dayMinutes} min`, "timerSessions", ctx.dayMinutes),
            evidence("Meta diária declarada", `${ctx.goal} min`, "user_profile", ctx.goal),
            evidence("Aula em andamento", lesson.title, "focus.lastSession")],
          ["sem registro de dificuldade percebida"],
          { type: "focus", lessonId: id, label: STRATEGIES.short_session.action }));
      }

      /* 2. Retomada de aula interrompida. */
      if (ctx.focusLast && ctx.focusLast.lessonId === id && !done
        && !isDismissed(ctx, id, "resume")) {
        const savedAt = dayOf(ctx.focusLast.savedAt, ctx.now);
        out.push(candidate(ctx, lesson, "resume", 12,
          `Você parou na etapa ${clamp(ctx.focusLast.step, 0, 99) + 1} de “${lesson.title}”. Continue exatamente de onde parou.`,
          [evidence("Sessão interrompida", `etapa ${clamp(ctx.focusLast.step, 0, 99) + 1}`, "focus.lastSession", ctx.focusLast.step),
            evidence("Aula ainda não concluída", lesson.title, "done"),
            ...(savedAt ? [evidence("Último registro", savedAt, "focus.lastSession")] : [])],
          missingGeneric(id),
          { type: "lesson", lessonId: id, label: STRATEGIES.resume.action }));
      } else if (started && !done && !isDismissed(ctx, id, "resume")) {
        const progress = ctx.focusProgress[id];
        out.push(candidate(ctx, lesson, "resume", 6,
          `Você começou “${lesson.title}” mas ainda não registrou conclusão. Retomar fecha o ciclo antes de abrir outro conteúdo.`,
          [evidence("Início registrado", lesson.title, "declared"),
            ...(progress && Number.isFinite(Number(progress.step))
              ? [evidence("Etapa salva", `etapa ${clamp(progress.step, 0, 99) + 1}`, "focus.progress", progress.step)] : [])],
          missingGeneric(id),
          { type: "lesson", lessonId: id, label: "Continuar aula" }));
      }

      /* 3. Pré-requisito fraco: recua sem bloquear a aula desejada. */
      if (!done && weak.length && !isDismissed(ctx, id, "reinforce") && level < 5) {
        const names = weak.map(item => item.title).slice(0, 2).join(" e ");
        out.push(candidate(ctx, lesson, "reinforce", 10,
          `“${lesson.title}” depende de ${names}, onde ainda há evidência fraca. Reforçar antes torna o próximo estudo mais produtivo — a aula continua livre.`,
          weak.map(item => evidence("Pré-requisito com lacuna", item.title, "masteryMap/errorLog10Cat",
            hasMasteryEvidence(ctx, item.id) ? levelOf(ctx, item.id) : 0)),
          missingGeneric(weak[0].id),
          { type: "lesson", lessonId: weak[0].id, label: STRATEGIES.reinforce.action }));
      }

      /* 4. Erros recorrentes. */
      if (stats.openCount >= 2 && !isDismissed(ctx, id, "practice")) {
        out.push(candidate(ctx, lesson, "practice", 8 + Math.min(6, stats.openCount),
          `Você errou ${stats.openCount} questão(ões) de “${lesson.title}” sem correção registrada. Pratique esses pontos antes de avançar.`,
          [evidence("Erros em aberto", `${stats.openCount}`, "mistakes/errorLog10Cat", stats.openCount),
            ...(stats.mistakes.length ? [evidence("Erros no caderno", `${stats.mistakes.length}`, "mistakes", stats.mistakes.length)] : []),
            ...(done ? [evidence("Aula concluída sem domínio demonstrado", lesson.title, "done")] : [])],
          missingGeneric(id),
          { type: "lesson", lessonId: id, label: STRATEGIES.practice.action }));
      }

      /* 5. Revisões vencidas. */
      if (due.count > 0 && !isDismissed(ctx, id, "review")) {
        out.push(candidate(ctx, lesson, "review", 8 + Math.min(6, due.count),
          `Há ${due.count} revisão(ões) vencida(s) de “${lesson.title}”. Recuperar agora consolida o que já foi estudado.`,
          [...(due.smDue ? [evidence("Revisão SM-2 vencida", lesson.title, "sm2PlusData")] : []),
            ...(due.mistakeDue ? [evidence("Erros agendados para hoje", `${due.mistakeDue}`, "mistakes.nextReview", due.mistakeDue)] : [])],
          missingGeneric(id),
          { type: "review", lessonId: id, label: STRATEGIES.review.action }));
      }

      /* 6. Concluída sem evidência de domínio. */
      if (done && !hasMasteryEvidence(ctx, id)
        && !(assessment && Number(assessment.best) >= 8)
        && !isDismissed(ctx, id, "assess")) {
        out.push(candidate(ctx, lesson, "assess", 6,
          `Você concluiu “${lesson.title}”, mas não há nível N0–N8 nem avaliação ≥8/10 registrada. Conclusão não é domínio: vale medir antes de avançar.`,
          [evidence("Conclusão registrada", lesson.title, "done"),
            evidence("Sem nível de domínio registrado", "N0 não diagnosticado", "masteryMap"),
            ...(assessment ? [evidence("Melhor avaliação", `${Number(assessment.best)}/10`, "assessments", Number(assessment.best))] : [])],
          ["sem avaliação de domínio registrada"],
          { type: "proof", lessonId: id, label: STRATEGIES.assess.action }));
      }

      /* 7. Domínio demonstrado → avanço real no currículo. */
      if (level >= 5 && followUp && !isDismissed(ctx, followUp.id, "advance")) {
        out.push(candidate(ctx, followUp, "advance", 10,
          `Você demonstrou N${level} em “${lesson.title}” e já há evidência de domínio. O próximo passo do currículo é “${followUp.title}”.`,
          [evidence("Nível de domínio", `N${level}`, "masteryMap", level),
            ...(assessment ? [evidence("Melhor avaliação", `${Number(assessment.best)}/10`, "assessments", Number(assessment.best))] : []),
            evidence("Próxima aula do currículo", followUp.title, "CURRICULUM")],
          [],
          { type: "lesson", lessonId: followUp.id, label: STRATEGIES.advance.action }));
      }

      /* 8. Aprendizado de conteúdo novo (também é o estado inicial honesto). */
      if (!done && !started && !weak.length && !isDismissed(ctx, id, "learn")) {
        const firstInTrack = ctx.list.findIndex(item => item.track === lesson.track) === ctx.position.get(id);
        if (firstInTrack || levelOf(ctx, id) > 0 || ctx.done.size > 0) {
          const init = ctx.done.size === 0 && Object.keys(ctx.mastery).length === 0
            && stats.openCount === 0 && !assessment;
          out.push(candidate(ctx, lesson, "learn", ctx.done.size ? 8 : 4,
            init
              ? `Recomendação inicial: “${lesson.title}” é o primeiro passo da trilha ${text(lesson.track)}. Ainda não há dados suficientes para uma sugestão personalizada.`
              : `“${lesson.title}” é o próximo conteúdo disponível na trilha ${text(lesson.track)}, sem lacunas registradas.`,
            init ? [] : [evidence("Aulas concluídas", `${ctx.done.size}`, "done", ctx.done.size),
              evidence("Próxima aula do currículo", lesson.title, "CURRICULUM")],
            init ? ["sem histórico de estudo", "sem avaliações", "sem revisões registradas"] : missingGeneric(id),
            { type: "lesson", lessonId: id, label: STRATEGIES.learn.action }));
        }
      }
    });
    return out;
  }

  function recommend(state, lessons, options = {}) {
    const ctx = buildContext(state, lessons, options);
    const ranked = buildCandidates(ctx).sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      if (b.score !== a.score) return b.score - a.score;
      if (b.confidence !== a.confidence) return b.confidence - a.confidence;
      return a.lessonId.localeCompare(b.lessonId);
    });
    const primary = ranked[0] || null;
    const alternatives = [];
    ranked.forEach(item => {
      if (alternatives.length >= 3) return;
      if (item === primary) return;
      if (alternatives.some(other => other.lessonId === item.lessonId)) return;
      alternatives.push({
        strategy: item.strategy, lessonId: item.lessonId, lessonTitle: item.lessonTitle,
        reason: item.reason, confidence: item.confidence, suggestedAction: item.suggestedAction
      });
    });
    return {
      strategy: primary ? primary.strategy : "learn",
      primary,
      alternatives,
      confidence: primary ? primary.confidence : 0,
      confidenceLabel: primary ? primary.confidenceLabel : "insuficiente",
      basis: primary ? primary.basis : "recomendação inicial",
      missingData: primary ? primary.missingData : ["sem aulas no currículo"],
      generatedAt: ctx.now,
      strategiesUsed: [...new Set(ranked.map(item => item.strategy))],
      rules: STRATEGY_RULES,
      domain: analyzeDomain(state, lessons, { now: ctx.now })
    };
  }

  /* Superfície usada por FORGE 13: recomenda um ID sem exigir UI. */
  function suggest(state, lessons, options = {}) {
    const result = recommend(state, lessons, options);
    return {
      ...result.primary,
      alternatives: result.alternatives,
      basis: result.basis,
      confidence: result.confidence
    };
  }

  const STRATEGY_RULES = Object.keys(STRATEGIES).map(key => ({
    strategy: key, label: STRATEGIES[key].label, icon: STRATEGIES[key].icon,
    description: STRATEGIES[key].description, priority: PRIORITY[key]
  }));

  /* ---------- ações do usuário (recomendação nunca é obrigação) ---------- */

  function executeAction(rec) {
    if (!rec || !rec.suggestedAction) return false;
    const action = rec.suggestedAction;
    if (action.type === "focus" && global.Focus && typeof global.Focus.open === "function") {
      global.Focus.open(action.lessonId, "adaptive");
      return true;
    }
    if (action.type === "proof" && global.ChooseLesson && typeof global.ChooseLesson.proof === "function") {
      global.ChooseLesson.proof(action.lessonId);
      return true;
    }
    if (action.type === "review" && typeof global.goToPage === "function") {
      global.goToPage("review");
      return true;
    }
    if (global.ChooseLesson && typeof global.ChooseLesson.pick === "function" && action.lessonId) {
      global.ChooseLesson.pick(action.lessonId, "study");
      return true;
    }
    if (typeof global.openLesson === "function" && action.lessonId) {
      global.openLesson(action.lessonId);
      return true;
    }
    return false;
  }

  function accept() {
    const state = global.Storage && typeof global.Storage.get === "function" ? global.Storage.get() : null;
    if (!state) return false;
    const rec = suggest(state, sourceLessons());
    if (!rec || !rec.lessonId) return false;
    persist(state, { lastRecommendation: { lessonId: rec.lessonId, strategy: rec.strategy, at: Date.now() } });
    return executeAction(rec);
  }

  function ignore() {
    const state = global.Storage && typeof global.Storage.get === "function" ? global.Storage.get() : null;
    if (!state) return false;
    const rec = suggest(state, sourceLessons());
    if (!rec || !rec.lessonId) return false;
    const ns = normalizeNamespace(state[NS]);
    const entry = { lessonId: rec.lessonId, strategy: rec.strategy, at: Date.now() };
    const dismissed = ns.dismissed.filter(item => !(item.lessonId === entry.lessonId && item.strategy === entry.strategy));
    dismissed.push(entry);
    persist(state, { dismissed: dismissed.slice(-MAX_HISTORY) });
    if (typeof global.AdaptiveCenter !== "undefined" && typeof global.AdaptiveCenter.renderView === "function") {
      global.AdaptiveCenter.renderView();
    } else if (typeof global.render === "function") {
      global.render();
    }
    return true;
  }

  function chooseFreely() {
    if (typeof global.goToPage === "function") global.goToPage("choose");
  }

  function reviewNow() {
    if (typeof global.goToPage === "function") global.goToPage("review");
  }

  function openMistakes() {
    if (typeof global.goToPage === "function") global.goToPage("mistakes");
  }

  /* ---------- interface ---------- */

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function todayISO(now) {
    if (global.Storage && typeof global.Storage.isoDay === "function") return global.Storage.isoDay(now ? new Date(now) : new Date());
    const d = new Date(now || Date.now());
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function reviewQueue(state) {
    // Fonte única (Storage.getReviewQueue) = dia local + cards + erros + revisões de aula.
    try {
      if (global.Storage && typeof global.Storage.getReviewQueue === "function") {
        const q = global.Storage.getReviewQueue();
        const mistakesOpen = Array.isArray((state||{}).mistakes) ? (state.mistakes.filter(m => m && !m.corrected).length) : 0;
        return { cardsDue: q.cardsDue || 0, mistakesDue: q.mistakesDue || 0, lessonsDue: q.lessonsDue || 0, mistakesOpen, total: q.total || 0, today: q.today || todayISO(), nextDue: q.nextDue || null, items: q.items || [] };
      }
    } catch (_) {}
    const s = state && typeof state === "object" ? state : {};
    const now = Date.now();
    const today = todayISO(now);
    let cardsDue = 0;
    try {
      if (global.Exercises && typeof global.Exercises.getSpacedCards === "function") {
        cardsDue = global.Exercises.getSpacedCards().length;
      }
    } catch (_) { cardsDue = 0; }
    const mistakes = Array.isArray(s.mistakes) ? s.mistakes : [];
    let mistakesDue = 0;
    mistakes.forEach(m => { if (!m || m.corrected) return; if (m.nextReview && String(m.nextReview) <= today) mistakesDue++; });
    const mistakesOpen = mistakes.filter(m => m && !m.corrected).length;
    return { cardsDue, mistakesDue, lessonsDue: 0, mistakesOpen, total: cardsDue + mistakesDue, today, nextDue: null, items: [] };
  }

  function safeId(value) {
    return String(value || "").replace(/[^a-zA-Z0-9_-]/g, "");
  }

  function pageHTML(state, lessons) {
    const rec = recommend(state, lessons);
    const primary = rec.primary;
    const domain = rec.domain;
    const attention = attentionPoints(state, lessons, { now: rec.generatedAt });
    const progress = evolution(state, lessons, { now: rec.generatedAt });
    const activeRule = primary ? primary.strategy : "learn";
    const queue = reviewQueue(state);

    const hero = primary
      ? `<section class="f14-hero" aria-labelledby="f14HeroTitle">
          <p class="f14-kicker">Próxima melhor ação · ${esc(STRATEGIES[activeRule].label)}</p>
          <p class="f14-hero-track">${esc(primary.track)} · ${esc(primary.moduleName || "Aula")}</p>
          <h2 class="f14-hero-title" id="f14HeroTitle" tabindex="-1">${esc(primary.lessonTitle)}</h2>
          <p class="f14-reason">${esc(primary.reason)}</p>
          <dl class="f14-facts">
            <div><dt>Confiança</dt><dd>${esc(primary.confidenceLabel)} · ${Math.round(primary.confidence * 100)}/100</dd></div>
            <div><dt>Base</dt><dd>${esc(rec.basis === "dados reais" ? "dados registrados" : "recomendação inicial")}</dd></div>
            ${primary.estimatedMinutes ? `<div><dt>Tempo estimado</dt><dd>~${primary.estimatedMinutes} min (dado da aula)</dd></div>` : ""}
          </dl>
          <h3 class="f14-subtitle">Evidências usadas</h3>
          <ul class="f14-evidence">${primary.evidence.length
            ? primary.evidence.map(item => `<li><strong>${esc(item.label)}</strong> — ${esc(item.detail)}</li>`).join("")
            : `<li>Ainda não há registros de estudo. Esta é uma sugestão inicial baseada no currículo real.</li>`}</ul>
          ${primary.missingData.length ? `<p class="f14-missing"><strong>O que falta registrar:</strong> ${primary.missingData.map(esc).join("; ")}.</p>` : ""}
          <div class="f14-actions">
            <button type="button" class="f14-btn f14-btn-primary" onclick="AdaptiveCenter.accept()">${esc(primary.suggestedAction.label)} <span aria-hidden="true">&rarr;</span></button>
            <button type="button" class="f14-btn f14-btn-secondary" onclick="AdaptiveCenter.ignore()">Ignorar esta sugestão</button>
          </div>
          <p class="f14-footnote">Você decide: <button type="button" class="f14-link-btn" onclick="AdaptiveCenter.chooseFreely()">escolher livremente outra aula</button>.</p>
          ${rec.alternatives.length ? `<details class="f14-disclosure"><summary>Outras opções (${rec.alternatives.length})</summary><ul class="f14-alt">${rec.alternatives.map(item =>
            `<li><span class="f14-chip">${esc(STRATEGIES[item.strategy].label)}</span> ${esc(item.lessonTitle)} — ${esc(item.reason)}</li>`).join("")}</ul></details>` : ""}
        </section>`
      : `<section class="f14-empty"><h2 class="f14-hero-title" id="f14HeroTitle" tabindex="-1">Sem aulas disponíveis</h2><p>O currículo está vazio.</p></section>`;

    const queueItems = [];
    if (queue.cardsDue > 0) queueItems.push(`<li class="f14-queue-item"><div><strong>Cartões para revisar</strong><p class="f14-muted">${queue.cardsDue} ${queue.cardsDue === 1 ? "cartão pronto" : "cartões prontos"} para reforçar a memória.</p></div><span class="f14-queue-count" aria-label="${queue.cardsDue} cartões">${queue.cardsDue}</span></li>`);
    if (queue.mistakesDue > 0) queueItems.push(`<li class="f14-queue-item"><div><strong>Erros para refazer</strong><p class="f14-muted">${queue.mistakesDue} ${queue.mistakesDue === 1 ? "erro marcado" : "erros marcados"} para revisar hoje.</p></div><span class="f14-queue-count" aria-label="${queue.mistakesDue} erros">${queue.mistakesDue}</span></li>`);
    if ((queue.lessonsDue || 0) > 0) queueItems.push(`<li class="f14-queue-item"><div><strong>Aulas para rever</strong><p class="f14-muted">${queue.lessonsDue} ${queue.lessonsDue === 1 ? "aula agendada" : "aulas agendadas"} para revisão hoje.</p></div><span class="f14-queue-count" aria-label="${queue.lessonsDue} aulas">${queue.lessonsDue}</span></li>`);
    else if (queue.mistakesOpen > 0) queueItems.push(`<li class="f14-queue-item"><div><strong>Erros em acompanhamento</strong><p class="f14-muted">${queue.mistakesOpen} ${queue.mistakesOpen === 1 ? "erro registrado" : "erros registrados"}; eles aparecem aqui na data de refazer.</p></div><span class="f14-queue-count f14-queue-count-muted" aria-label="${queue.mistakesOpen} em acompanhamento">${queue.mistakesOpen}</span></li>`);
    const queueSummary = `<ul class="f14-queue-summary" aria-label="Resumo da revisão">
          <li><strong>${queue.cardsDue}</strong> ${queue.cardsDue === 1 ? "cartão" : "cartões"}</li>
          <li><strong>${queue.mistakesDue}</strong> ${queue.mistakesDue === 1 ? "erro para refazer" : "erros para refazer"}</li>
          <li><strong>${queue.lessonsDue || 0}</strong> ${(queue.lessonsDue || 0) === 1 ? "aula para rever" : "aulas para rever"}</li>
        </ul>`;
    const queueBlock = `<section class="f14-section f14-queue" aria-labelledby="f14QueueTitle">
        <p class="f14-kicker">Fila de revisão</p>
        <h2 class="f14-section-title" id="f14QueueTitle">O que revisar agora</h2>
        <p class="f14-muted">Itens vencidos/hoje (dia local). Você decide quando começar.</p>
        ${queueSummary}
        ${queueItems.length
          ? `<ul class="f14-queue-list">${queueItems.join("")}</ul>
             <div class="f14-actions f14-queue-actions">
               <button type="button" class="f14-btn f14-btn-primary" onclick="AdaptiveCenter.reviewNow()">Revisar agora <span aria-hidden="true">&rarr;</span></button>
               <button type="button" class="f14-btn f14-btn-secondary" onclick="AdaptiveCenter.openMistakes()">Ver erros</button>
             </div>`
          : `<div class="f14-queue-empty" role="status" aria-live="polite">
               <p class="f14-queue-empty-title">Nada para revisar agora. Você está em dia.</p>
               <p class="f14-muted">${queue.nextDue ? `Próxima revisão: <strong>${esc(String(queue.nextDue))}</strong>.` : "Quando houver cartões, erros ou aulas para refazer, eles aparecem aqui."}</p>
               <div class="f14-actions f14-queue-actions">
                 <button type="button" class="f14-btn f14-btn-secondary" onclick="AdaptiveCenter.chooseFreely()">Escolher uma aula</button>
               </div>
             </div>`}
      </section>`;

    const domainLabels = [
      ["seen", "Visto"], ["done", "Concluído"], ["practiced", "Praticado"],
      ["understood", "Compreendido"], ["retained", "Retido"], ["mastered", "Dominado"]
    ];
    const domainBlock = domain.hasEvidence
      ? `<section class="f14-section" aria-labelledby="f14DomainTitle">
          <h2 class="f14-section-title" id="f14DomainTitle">Mapa de domínio</h2>
          <p class="f14-muted">Conclusão, prática e domínio são categorias diferentes. Domínio exige nível N5 ou superior registrado.</p>
          <ul class="f14-counts">${domainLabels.map(([key, label]) =>
            `<li><span>${esc(label)}</span><strong>${domain.counts[key]}</strong><small>de ${domain.total} aulas</small></li>`).join("")}</ul>
          <details class="f14-disclosure"><summary>Ver aulas com evidência (${domain.rows.filter(row => row.evidence.length).length})</summary>
            <ul class="f14-domain-list">${domain.rows.filter(row => row.evidence.length).slice(0, 30).map(row =>
              `<li><strong>${esc(row.title)}</strong><br><span class="f14-chip">${esc(row.levelLabel)}</span>
                <span class="f14-muted">${row.evidence.map(esc).join(" · ")}</span>
                ${row.note ? `<br><span class="f14-muted">${esc(row.note)}</span>` : ""}</li>`).join("")}</ul>
          </details>
        </section>`
      : `<section class="f14-section"><h2 class="f14-section-title">Mapa de domínio</h2>
          <p class="f14-empty-text">Ainda não há evidências suficientes para estimar seu domínio.</p></section>`;

    const attentionBlock = `<section class="f14-section" aria-labelledby="f14AttentionTitle">
        <h2 class="f14-section-title" id="f14AttentionTitle">Pontos de atenção</h2>
        ${attention.length ? `<ul class="f14-attention">${attention.map(item =>
          `<li><span class="f14-chip ${item.severity === "alta" ? "f14-chip-warn" : ""}">${esc(item.type === "load" ? "Carga" : "Atenção")}</span>
            <strong>${esc(item.title)}</strong> — ${esc(item.detail)}</li>`).join("")}</ul>`
          : `<p class="f14-empty-text">Nenhum ponto de atenção com evidência registrada.</p>`}
      </section>`;

    const evolutionBlock = `<section class="f14-section" aria-labelledby="f14EvolutionTitle">
        <h2 class="f14-section-title" id="f14EvolutionTitle">Evolução</h2>
        <p class="f14-muted">${esc(progress.note)}</p>
        ${progress.enough ? `<div class="f14-bars" role="img" aria-label="Minutos de estudo por dia nos últimos ${progress.days.length} dias">
            ${progress.days.map(day => {
              const pct = Math.max(4, Math.round(day.minutes / Math.max(1, ...progress.days.map(d => d.minutes)) * 100));
              return `<div class="f14-bar-col"><div class="f14-bar" style="height:${pct}%" title="${esc(day.day)}: ${day.minutes} min"></div><span>${esc(day.day.slice(5))}</span></div>`;
            }).join("")}
          </div>` : ""}
        ${progress.assessments.count ? `<p class="f14-muted">Avaliações registradas: ${progress.assessments.count} · melhor nota média ${progress.assessments.average}/10.</p>` : ""}
        ${progress.mastery.count ? `<p class="f14-muted">Níveis N0–N8 registrados: ${progress.mastery.count} · nível médio ${progress.mastery.average}.</p>` : ""}
      </section>`;

    const strategyBlock = `<section class="f14-section" aria-labelledby="f14RulesTitle">
        <h2 class="f14-section-title" id="f14RulesTitle">Como a FORGE está adaptando</h2>
        <p class="f14-muted">Regras determinísticas, aplicadas nesta ordem. A regra ativa agora é <strong>${esc(STRATEGIES[activeRule].label)}</strong>. Nenhuma regra bloqueia sua escolha.</p>
        <ol class="f14-rules">${rec.rules.map(rule =>
          `<li class="${rule.strategy === activeRule ? "f14-rule-active" : ""}">
            <span class="f14-chip" aria-hidden="true">${esc(rule.icon)}</span>
            <strong>${esc(rule.label)}</strong> · ${esc(rule.description)}</li>`).join("")}</ol>
      </section>`;

    return `<div class="f14-page">
      <p class="f14-kicker">Aprendizado adaptativo</p>
      <h1 class="f14-title" tabindex="-1">Seu próximo passo de estudo</h1>
      <p class="f14-sub">Uma sugestão explicável, baseada apenas nos seus registros da FORGE. Você continua no controle.</p>
      ${hero}${queueBlock}${domainBlock}${attentionBlock}${evolutionBlock}${strategyBlock}
      <p class="f14-footnote">Tudo permanece no seu navegador. Sem servidor, sem IA externa e sem coleta de dados.</p>
    </div>`;
  }

  function render(view) {
    if (!view) return;
    view.dataset.page = "adaptive";
    const state = global.Storage && typeof global.Storage.get === "function" ? global.Storage.get() : null;
    view.innerHTML = pageHTML(state, sourceLessons());
    const heading = view.querySelector(".f14-title");
    if (heading && typeof heading.focus === "function") heading.focus();
  }

  const api = {
    NS, STRATEGIES, PRIORITY,
    recommend, suggest, analyzeDomain, attentionPoints, evolution,
    normalizeNamespace, emptyNamespace, buildContext, buildCandidates,
    executeAction, accept, ignore, chooseFreely, reviewNow, openMistakes,
    render, pageHTML, renderView() {
      const view = typeof document !== "undefined" ? document.getElementById("view") : null;
      if (view) render(view);
    },
    sourceLessons,
    _classifyLesson: classifyLesson,
    _errorStats: errorStats,
    _dueStats: dueStats
  };

  global.AdaptiveEngineV14 = api;
  global.AdaptiveCenter = api;
})(typeof window !== "undefined" ? window : globalThis);
