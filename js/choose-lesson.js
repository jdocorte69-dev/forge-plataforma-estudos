/* ============================================================
   FORGE 13.0 — choose-lesson.js
   "Escolher Minha Aula": motor de recomendação e interface de
   escolha de aula para o FORGE.

   Regras de projeto:
   - 100% front-end. Nenhum fetch, nenhum CDN, nenhuma dependência.
   - Reaproveita apenas as aulas/trilhas já existentes (CURRICULUM).
   - Persistência aditiva em forge.study.v10 (namespace `forge13`).
     Nunca reestrutura dados de versões anteriores.
   - Mobile-first, no máximo 5 opções por tela, alvos >= 48px.
   - Acessível a WCAG 2.2 AA: rótulos, foco visível, progresso semântico.
   ============================================================ */

(function (global) {
  "use strict";

  const NS = "forge13";
  const PRIORITY_LIMIT = 5;      // máximo de opções na tela principal
  const DEFAULT_LIMIT = 5;       // aulas por grupo antes de "mostrar mais"
  const SEARCH_LIMIT = 8;        // resultados de busca por página
  const DAY_MS = 24 * 60 * 60 * 1000;

  /* ---------------- utilidades de texto ---------------- */

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeId(value) {
    return String(value == null ? "" : value).replace(/[^A-Za-z0-9_-]/g, "");
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  /* ---------------- acesso ao estado principal ---------------- */

  function rootState() {
    try {
      if (global.Storage && typeof global.Storage.get === "function") {
        return global.Storage.get();
      }
    } catch (e) { /* storage indisponível: a página segue em memória */ }
    return null;
  }

  function emptyNamespace() {
    return {
      schema: "forge.choose.v1",
      lastChoice: null,
      history: [],
      preferences: { timeBudget: 25 },
      updatedAt: 0
    };
  }

  function normalizeNamespace(raw) {
    const out = emptyNamespace();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
    if (raw.lastChoice && typeof raw.lastChoice === "object") {
      out.lastChoice = {
        lessonId: String(raw.lastChoice.lessonId || ""),
        at: Number(raw.lastChoice.at) || 0
      };
    }
    if (Array.isArray(raw.history)) {
      out.history = raw.history.filter(x => typeof x === "string").slice(0, 30);
    }
    if (raw.preferences && typeof raw.preferences === "object" && !Array.isArray(raw.preferences)) {
      const budget = Number(raw.preferences.timeBudget);
      out.preferences.timeBudget = [15, 25, 45].includes(budget) ? budget : 25;
    }
    out.updatedAt = Number(raw.updatedAt) || 0;
    return out;
  }

  /* Garante o namespace aditivo sem tocar em nenhum outro campo. */
  function ensureNamespace(state) {
    if (!state || typeof state !== "object") return emptyNamespace();
    state[NS] = normalizeNamespace(state[NS]);
    return state[NS];
  }

  function persist(state) {
    try {
      if (state && global.Storage && typeof global.Storage.save === "function") {
        return global.Storage.save(state);
      }
    } catch (e) { /* cota cheia ou modo privado: sem perda funcional */ }
    return false;
  }

  function recordChoice(lessonId) {
    const state = rootState();
    if (!state || !lessonId) return;
    const ns = ensureNamespace(state);
    ns.lastChoice = { lessonId: String(lessonId), at: Date.now() };
    ns.history = [String(lessonId)]
      .concat(ns.history.filter(x => x !== lessonId))
      .slice(0, 30);
    ns.updatedAt = Date.now();
    persist(state);
  }

  /* ---------------- dados de aulas e trilhas ---------------- */

  function allLessons() {
    try {
      if (typeof lessons !== "undefined" && Array.isArray(lessons)) return lessons;
    } catch (e) { /* escopo léxico ainda não disponível */ }
    return Array.isArray(global.lessons) ? global.lessons : [];
  }

  function trackMeta(key) {
    const curriculum = global.CURRICULUM;
    if (curriculum && curriculum[key]) return curriculum[key];
    return { name: String(key || "Trilha"), icon: "•", modules: [] };
  }

  function trackName(key) {
    return trackMeta(key).name || String(key || "Trilha");
  }

  function effortOf(lesson) {
    const value = Number(lesson && lesson.estimatedEffort);
    return value > 0 ? Math.round(value) : 25;
  }

  function buildIndex(list) {
    const index = new Map();
    list.forEach((lesson, i) => index.set(lesson.id, i));
    return index;
  }

  /* Mesma regra de desbloqueio já usada na página de trilhas:
     a primeira aula da trilha libera; as demais exigem a anterior concluída. */
  function isUnlocked(list, index, doneSet, lesson) {
    if (!lesson) return false;
    const position = index.has(lesson.id) ? index.get(lesson.id) : -1;
    if (position <= 0) return true;
    const previous = list[position - 1];
    if (!previous || previous.track !== lesson.track) return true;
    return doneSet.has(previous.id);
  }

  function lessonStatus(state, list, index, doneSet, declaredSet, lesson) {
    if (doneSet.has(lesson.id)) return "done";
    if (declaredSet.has(lesson.id)) return "declared";
    if (isUnlocked(list, index, doneSet, lesson)) return "open";
    return "locked";
  }

  function trackStats(list, doneSet, key) {
    let total = 0;
    let done = 0;
    list.forEach(lesson => {
      if (lesson.track !== key) return;
      total += 1;
      if (doneSet.has(lesson.id)) done += 1;
    });
    return { total, done, pct: total ? Math.round(done / total * 100) : 0 };
  }

  /* Trilhas com pelo menos uma aula desbloqueada e não concluída. */
  function firstOpenByTrack(list, index, doneSet) {
    const map = {};
    list.forEach(lesson => {
      if (doneSet.has(lesson.id)) return;
      if (map[lesson.track]) return;
      if (isUnlocked(list, index, doneSet, lesson)) map[lesson.track] = lesson;
    });
    return map;
  }

  function recentMistakeTracks(state) {
    const tracks = new Set();
    const now = Date.now();
    const mistakes = Array.isArray(state && state.mistakes) ? state.mistakes : [];
    mistakes.slice(-80).forEach(mistake => {
      if (!mistake || mistake.corrected) return;
      const at = Date.parse(mistake.date || "");
      if (Number.isFinite(at) && now - at <= 30 * DAY_MS) {
        tracks.add(String(mistake.track || ""));
      }
    });
    return tracks;
  }

  /* ---------------- ponte com o motor adaptativo (FORGE 14) ---------------- */

  /* A recomendação adaptativa só substitui a ordem inicial quando há
     evidência real e confiança mínima. Sem dados, o fluxo do FORGE 13
     permanece exatamente como antes (recomendação inicial do currículo). */
  function adaptiveSuggestion(source, state) {
    const engine = global.AdaptiveEngineV14;
    if (!engine || typeof engine.suggest !== "function") return null;
    try {
      const rec = engine.suggest(state, source);
      if (!rec || !rec.lessonId || rec.basis !== "dados reais" || rec.confidence < 0.45) return null;
      if (!source.some(lesson => lesson.id === rec.lessonId)) return null;
      return rec;
    } catch (e) {
      return null; // falha do módulo aditivo nunca quebra o FORGE 13
    }
  }

  function computeRecommendations(list, state, limit) {
    const source = Array.isArray(list) ? list.filter(Boolean) : [];
    const lim = clamp(Number(limit) || PRIORITY_LIMIT, 1, PRIORITY_LIMIT);
    if (!source.length) return [];

    const doneSet = new Set(Array.isArray(state && state.done) ? state.done : []);
    const declaredSet = new Set(Array.isArray(state && state.declared) ? state.declared : []);
    const index = buildIndex(source);

    const lastFocus = state && state.focus && state.focus.lastSession;
    const lastFocusId = lastFocus && lastFocus.lessonId ? lastFocus.lessonId : "";
    const ns = normalizeNamespace(state && state[NS]);
    const recent = new Set(ns.history.slice(0, 3));
    const mistakeTracks = recentMistakeTracks(state);

    const trackTotals = {};
    source.forEach(lesson => {
      const key = lesson.track;
      if (!trackTotals[key]) trackTotals[key] = { total: 0, done: 0 };
      trackTotals[key].total += 1;
      if (doneSet.has(lesson.id)) trackTotals[key].done += 1;
    });

    const candidates = [];
    source.forEach((lesson, position) => {
      const done = doneSet.has(lesson.id);
      const declared = declaredSet.has(lesson.id);
      const unlocked = done || isUnlocked(source, index, doneSet, lesson);
      // Pré-requisito não é bloqueio: aulas com prereq pendente ainda podem ser escolhidas.

      let score = 0;
      let reason = "";
      const effort = effortOf(lesson);

      if (lastFocusId && lesson.id === lastFocusId && !done) {
        score += 90;
        reason = "Retomar exatamente de onde você parou";
      }
      if (declared && !done) {
        score += 70;
        if (!reason) reason = "Você já começou esta aula — falta concluir";
      }

      if (!done && !declared) {
        score += unlocked ? 40 : 18;
        const totals = trackTotals[lesson.track] || { total: 1, done: 0 };
        score += Math.round((totals.done / Math.max(1, totals.total)) * 20);
        /* Descoberta: uma trilha ainda não iniciada ganha prioridade leve,
           para que conteúdos novos (como Cybersecurity) sejam encontráveis
           pela recomendação sem sequestrar o topo de quem já está no meio
           de outra trilha. */
        if (totals.done === 0) {
          score += 14;
          if (!reason) reason = "Primeiro contato com " + trackName(lesson.track);
        }
        const beforeInTrack = source
          .slice(0, position)
          .filter(other => other.track === lesson.track).length;
        score += Math.max(0, 12 - beforeInTrack);
        if (mistakeTracks.has(lesson.track)) {
          score += 14;
          if (!reason) reason = "Reforço de um erro recente nesta trilha";
        }
        if (effort <= 20) {
          score += 8;
          if (!reason) reason = "Aula curta (~" + effort + " min)";
        }
        if (!reason) reason = unlocked ? "Próximo passo em " + trackName(lesson.track) : "Você pode avançar — pré-requisito recomendado: " + truncate(lesson.prereq || "aula anterior", 40);
      } else if (done) {
        score += 6;
        if (!reason) reason = "Revisão de uma aula já concluída";
      }

      if (recent.has(lesson.id)) score -= 25;
      /* Desempate estável e determinístico (não usa Math.random). */
      score += ((position * 7 + String(lesson.title || "").length) % 5);

      candidates.push({ lesson, score, reason, done, declared, unlocked });
    });

    candidates.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return String(a.lesson.title || "").localeCompare(String(b.lesson.title || ""));
    });

    /* Diversidade: no máximo duas aulas por trilha no topo, para não
       transformar a escolha em "mais do mesmo". A sugestão adaptativa é
      incluída explicitamente no topo, sem alterar as demais opções. */
    const out = [];
    const perTrack = {};
    const adaptive = adaptiveSuggestion(source, state);
    if (adaptive) {
      const target = candidates.find(candidate => candidate.lesson.id === adaptive.lessonId);
      if (target) {
        target.score += 1000;
        target.reason = adaptive.reason;
        target.adaptive = true;
        target.strategy = adaptive.strategy;
        target.confidence = adaptive.confidence;
        target.confidenceLabel = adaptive.confidenceLabel;
        out.push(target);
        perTrack[target.lesson.track] = 1;
      }
    }
    for (const candidate of candidates) {
      if (out.length >= lim) break;
      if (out.includes(candidate)) continue;
      const key = candidate.lesson.track;
      if ((perTrack[key] || 0) >= 2) continue;
      perTrack[key] = (perTrack[key] || 0) + 1;
      out.push(candidate);
    }
    if (out.length < lim) {
      for (const candidate of candidates) {
        if (out.length >= lim) break;
        if (!out.includes(candidate)) out.push(candidate);
      }
    }
    return out;
  }

  function trackSuggestions(list, state, limit) {
    const source = Array.isArray(list) ? list.filter(Boolean) : [];
    const lim = clamp(Number(limit) || 4, 1, PRIORITY_LIMIT);
    if (!source.length) return [];

    const doneSet = new Set(Array.isArray(state && state.done) ? state.done : []);
    const index = buildIndex(source);
    const openByTrack = firstOpenByTrack(source, index, doneSet);
    const mistakeTracks = recentMistakeTracks(state);
    const stats = {};

    source.forEach(lesson => {
      if (!stats[lesson.track]) stats[lesson.track] = { total: 0, done: 0 };
      stats[lesson.track].total += 1;
      if (doneSet.has(lesson.id)) stats[lesson.track].done += 1;
    });

    const rows = Object.keys(stats)
      .filter(key => openByTrack[key])
      .map(key => {
        const stat = stats[key];
        let score = 30 + Math.round((stat.done / Math.max(1, stat.total)) * 20);
        if (stat.done === 0) score += 6;
        if (stat.done > 0 && stat.done < stat.total) score += 5;
        if (mistakeTracks.has(key)) score += 10;
        return {
          track: key,
          name: trackName(key),
          icon: trackMeta(key).icon || "•",
          done: stat.done,
          total: stat.total,
          pct: Math.round((stat.done / Math.max(1, stat.total)) * 100),
          next: openByTrack[key],
          score
        };
      })
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

    return rows.slice(0, lim);
  }

  function quickSuggestions(list, state, limit) {
    const source = Array.isArray(list) ? list.filter(Boolean) : [];
    const lim = clamp(Number(limit) || PRIORITY_LIMIT, 1, PRIORITY_LIMIT);
    if (!source.length) return [];
    const doneSet = new Set(Array.isArray(state && state.done) ? state.done : []);
    const index = buildIndex(source);
    return source
      .filter(lesson => !doneSet.has(lesson.id))
      .filter(lesson => isUnlocked(source, index, doneSet, lesson))
      .filter(lesson => effortOf(lesson) <= 20)
      .sort((a, b) => effortOf(a) - effortOf(b) || a.title.localeCompare(b.title))
      .slice(0, lim);
  }

  /* ---------------- integração com o laboratório ---------------- */

  function labForTrack(track) {
    const map = {
      linux: "linux",
      c: "c",
      math: "math",
      mathfund: "math",
      software: "eng",
      networks: "net",
      security: "net",
      databases: "db",
      arch: "logic",
      assembly: "logic",
      ai: "ai",
      systems: "cpu"
    };
    return map[String(track || "")] || "linux";
  }

  function openLab(track) {
    if (typeof global.ForgeLabTab === "function") global.ForgeLabTab(labForTrack(track));
    if (typeof global.goToPage === "function") global.goToPage("lab");
  }

  /* ---------------- estado de navegação da tela ---------------- */

  const ui = {
    screen: "start",
    track: null,
    query: "",
    filter: "all",
    limit: DEFAULT_LIMIT,
    focus: false,
    timeBudget: 0,
    mode: "all",
    trackFilter: "all"
  };

  function renderView() {
    if (typeof document === "undefined") return;
    const view = document.getElementById("view");
    render(view);
  }

  function navigate(screen, options) {
    ui.screen = String(screen || "start");
    if (options && typeof options === "object") {
      if (Object.prototype.hasOwnProperty.call(options, "track")) ui.track = options.track;
      if (Object.prototype.hasOwnProperty.call(options, "query")) ui.query = String(options.query || "");
      if (Object.prototype.hasOwnProperty.call(options, "filter")) ui.filter = String(options.filter || "all");
      if (Object.prototype.hasOwnProperty.call(options, "limit")) ui.limit = Number(options.limit) || DEFAULT_LIMIT;
    }
    ui.focus = true;
    renderView();
  }

  /* ---------------- fragmentos de interface ---------------- */

  function statusPill(status) {
    const labels = {
      done: ["is-done", "Concluída"],
      declared: ["is-declared", "Em andamento"],
      open: ["is-open", "Disponível"],
      locked: ["is-locked", "Pré-requisito pendente"]
    };
    const entry = labels[status] || labels.open;
    return '<span class="f13-status ' + entry[0] + '">' + entry[1] + "</span>";
  }

  function progressBar(pct, label) {
    const value = clamp(Number(pct) || 0, 0, 100);
    return '<div class="f13-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" ' +
      'aria-valuenow="' + value + '" aria-label="' + esc(label || "Progresso") + '">' +
      '<i style="width:' + value + '%"></i></div>';
  }

  function statsList(doneCount, openCount, pct) {
    return '<ul class="f13-stats" aria-label="Seu progresso atual">' +
      '<li><strong>' + doneCount + '</strong><span>aulas concluídas</span></li>' +
      '<li><strong>' + openCount + '</strong><span>disponíveis agora</span></li>' +
      '<li><strong>' + pct + '%</strong><span>do currículo</span></li>' +
      "</ul>";
  }

  function pageHead(id, kicker, title, subtitle, extra) {
    return '<header class="f13-head">' +
      '<p class="f13-kicker">' + esc(kicker) + "</p>" +
      '<h1 class="f13-title" id="' + id + '" tabindex="-1">' + esc(title) + "</h1>" +
      '<p class="f13-sub">' + esc(subtitle) + "</p>" +
      (extra || "") +
      "</header>";
  }

  function backButton(label, action) {
    return '<button type="button" class="f13-btn f13-btn-ghost f13-back" ' +
      'onclick="' + action + '"><span aria-hidden="true">&larr;</span> ' + esc(label) + "</button>";
  }

  function recommendButton() {
    return '<div class="f13-persistent-rec">' +
      '<button type="button" class="f13-btn f13-btn-secondary f13-rec-btn" onclick="ChooseLesson.recommend()" aria-label="Me recomende uma aula">' +
      '<span aria-hidden="true">&#9889;</span> Me recomende uma aula</button></div>';
  }

  function lessonActions(lesson, status, compact) {
    const id = safeId(lesson.id);
    const done = status === "done";
    const locked = status === "locked";
    const primaryLabel = done ? "Revisar" : status === "declared" ? "Continuar" : "Abrir aula";
    return '<div class="f13-item-actions">' +
      '<button type="button" class="f13-btn f13-btn-primary" onclick="ChooseLesson.pick(\'' + id + '\',\'study\')">' +
        esc(primaryLabel) + " <span aria-hidden=\"true\">&rarr;</span></button>" +
      '<button type="button" class="f13-btn f13-btn-secondary" onclick="ChooseLesson.pick(\'' + id + '\',\'focus\')">' +
        "Modo foco</button>" +
      (locked ? '<button type="button" class="f13-btn f13-btn-ghost" onclick="ChooseLesson.proof(\'' + id + '\')">Pular com prova</button>' : "") +
      "</div>";
  }

  function lessonCard(lesson, status, options) {
    const opts = options || {};
    const reason = opts.reason
      ? '<p class="f13-reason"><span aria-hidden="true">&#9889;</span> ' + esc(opts.reason) + "</p>"
      : "";
    const prereqHint = status === "locked" && lesson.prereq
      ? '<p class="f13-prereq-hint"><strong>Recomendado antes:</strong> ' + esc(lesson.prereq) + "</p>"
      : "";
    const labHint = lesson.lab
      ? '<p class="f13-lab-hint"><span class="f13-lab-tag">Laboratório</span> ' + esc(truncate(lesson.lab, 130)) + "</p>"
      : "";
    return '<article class="f13-item" data-cl-lesson="' + esc(lesson.id) + '">' +
      '<div class="f13-item-main">' +
        '<p class="f13-item-track">' + esc(trackName(lesson.track)) + " · " + esc(lesson.moduleName || "Aula") + "</p>" +
        '<h3 class="f13-item-title">' + esc(lesson.title) + "</h3>" +
        '<p class="f13-item-obj">' + esc(truncate(lesson.objective || "", 220)) + "</p>" +
        reason +
        prereqHint +
        '<ul class="f13-meta" aria-label="Detalhes da aula">' +
          '<li>' + statusPill(status) + "</li>" +
          "<li>~" + effortOf(lesson) + " min</li>" +
        "</ul>" +
        labHint +
      "</div>" +
      lessonActions(lesson, status, opts.compact) +
      "</article>";
  }

  function truncate(text, max) {
    const value = String(text == null ? "" : text).trim();
    if (value.length <= max) return value;
    return value.slice(0, Math.max(0, max - 1)).replace(/\s+\S*$/, "") + "…";
  }

  function emptyBlock(title, message, actionHtml) {
    return '<div class="f13-empty">' +
      "<h2>" + esc(title) + "</h2>" +
      "<p>" + esc(message) + "</p>" +
      (actionHtml || "") +
      "</div>";
  }

  function renderList(list, state, index, doneSet, declaredSet, lessonsList, options) {
    const opts = options || {};
    if (!lessonsList.length) return "";
    return lessonsList.map(lesson => {
      const status = lessonStatus(state, list, index, doneSet, declaredSet, lesson);
      return lessonCard(lesson, status, { reason: opts.reasonFor ? opts.reasonFor(lesson) : "", compact: true });
    }).join("");
  }

  /* ---------------- telas ---------------- */

  function reasonLabel(reason, lesson, status) {
    const r = String(reason || '').toLowerCase();
    if (status === 'declared') return 'Continua de onde você parou';
    if (r.includes('retomar') || r.includes('parou')) return 'Continua de onde você parou';
    if (r.includes('erro') || r.includes('refor')) return 'Revisão por erro recente';
    if (r.includes('revis')) return 'Revisão recomendada';
    if (r.includes('próximo passo') || r.includes('proximo passo') || r.includes('pr\u00f3ximo')) return 'Próxima da trilha';
    if (r.includes('comece') || r.includes('primeiro contato')) return 'Bom ponto de partida';
    return reason || 'Próxima da trilha';
  }

  function difficultyLabel(lesson) {
    const e = effortOf(lesson);
    if (e <= 15) return {t:'Leve', c:'is-easy'};
    if (e <= 30) return {t:'Médio', c:'is-mid'};
    return {t:'Foco', c:'is-hard'};
  }

  function primaryRecommendation(list, state) {
    const resumeId = resumeTarget(state);
    if (resumeId) {
      const l = list.find(x => x.id === resumeId);
      if (l) return { lesson: l, reason: 'Continua de onde você parou', status: 'declared', score: 999 };
    }
    const recs = computeRecommendations(list, state, 1);
    if (recs[0]) return { lesson: recs[0].lesson, reason: recs[0].reason, status: recs[0].done ? 'done' : (recs[0].declared ? 'declared' : 'open'), score: recs[0].score, adaptive: recs[0].adaptive };
    const doneSet = new Set(Array.isArray(state && state.done) ? state.done : []);
    const next = list.find(x => !doneSet.has(x.id)) || list[0];
    if (next) return { lesson: next, reason: 'Próxima da trilha', status: doneSet.has(next.id) ? 'done' : 'open', score: 0 };
    return null;
  }

  function filteredAlternatives(list, state, primaryId) {
    const doneSet = new Set(Array.isArray(state && state.done) ? state.done : []);
    const declaredSet = new Set(Array.isArray(state && state.declared) ? state.declared : []);
    const index = buildIndex(list);
    const mistakeTracks = recentMistakeTracks(state);
    const budget = Number(ui.timeBudget) || 0;
    const mode = ui.mode || 'all';
    const track = ui.trackFilter || 'all';
    let pool = list.filter(l => l && l.id !== primaryId);
    pool = pool.filter(l => {
      const status = lessonStatus(state, list, index, doneSet, declaredSet, l);
      if (status === 'locked') return false;
      if (mode === 'review') {
        const isReview = declaredSet.has(l.id) || doneSet.has(l.id) || mistakeTracks.has(l.track);
        if (!isReview) return false;
      } else if (mode === 'new') {
        if (doneSet.has(l.id) || declaredSet.has(l.id)) return false;
      }
      if (track !== 'all' && l.track !== track) return false;
      if (budget > 0 && effortOf(l) > budget + 5) return false;
      return true;
    });
    if (!pool.length && (budget || track !== 'all')) {
      pool = list.filter(l => l && l.id !== primaryId).filter(l => {
        const status = lessonStatus(state, list, index, doneSet, declaredSet, l);
        if (status === 'locked') return false;
        if (mode === 'review') return declaredSet.has(l.id) || doneSet.has(l.id) || mistakeTracks.has(l.track);
        if (mode === 'new') return !doneSet.has(l.id) && !declaredSet.has(l.id);
        return true;
      }).sort((a,b)=>effortOf(a)-effortOf(b));
    }
    pool.sort((a,b) => {
      const sa = (declaredSet.has(a.id)?3:0) + (mistakeTracks.has(a.track)?2:0) + (!doneSet.has(a.id)?1:0);
      const sb = (declaredSet.has(b.id)?3:0) + (mistakeTracks.has(b.track)?2:0) + (!doneSet.has(b.id)?1:0);
      if (sb !== sa) return sb - sa;
      return effortOf(a) - effortOf(b);
    });
    return pool.slice(0,3).map(l => {
      const status = lessonStatus(state, list, index, doneSet, declaredSet, l);
      let reason = 'Próxima da trilha';
      if (declaredSet.has(l.id) && !doneSet.has(l.id)) reason = 'Continua de onde você parou';
      else if (mistakeTracks.has(l.track) && !doneSet.has(l.id)) reason = 'Revisão por erro recente';
      else if (doneSet.has(l.id)) reason = 'Revisar para fixar';
      else reason = 'Próxima da trilha';
      return {lesson:l, status, reason};
    });
  }

  function trackColor(track) {
    const colors = {math:'#2563eb',mathfund:'#0ea5e9',c:'#16a34a',linux:'#ea580c',networks:'#7c3aed',security:'#dc2626',python:'#0891b2',logic:'#ca8a04',data:'#059669',web:'#db2777',ai:'#6366f1',systems:'#64748b',db:'#0f766e'};
    const keys = Object.keys((global.CURRICULUM)||{});
    const idx = Math.max(0, keys.indexOf(track));
    const palette = ['#2563eb','#16a34a','#ea580c','#7c3aed','#dc2626','#0891b2','#ca8a04','#059669','#db2777','#6366f1','#0ea5e9','#65a30d'];
    return colors[track] || palette[idx % palette.length];
  }

  function startScreen() {
    const list = allLessons();
    const state = rootState() || {};
    const doneSet = new Set(Array.isArray(state.done) ? state.done : []);

    if (!list.length) {
      return '<div class="f13-page">' +
        pageHead("clTitle", "Escolher minha aula", "Escolher minha aula",
          "Estamos carregando o currículo. Em instantes as opções aparecem.") +
        emptyBlock("Currículo carregando", "Os módulos são carregados em segundo plano para manter a abertura rápida.",
          '<button type="button" class="f13-btn f13-btn-primary" onclick="ChooseLesson.renderView()">Tentar novamente</button>') +
        "</div>";
    }

    const doneCount = doneSet.size;
    const pct = list.length ? Math.round(doneCount / list.length * 100) : 0;
    const primary = primaryRecommendation(list, state);
    if (!primary) {
      return '<div class="f13-page">' + pageHead("clTitle","Escolher minha aula","Escolher minha aula","Sem aulas disponíveis agora.") + "</div>";
    }
    const l = primary.lesson;
    const pStatus = primary.status || (doneSet.has(l.id) ? 'done' : 'open');
    const pDiff = difficultyLabel(l);
    const pReason = reasonLabel(primary.reason, l, pStatus);
    const pColor = trackColor(l.track);

    const hero = '<section class="f13-hero f13-hero-main" aria-labelledby="clHeroTitle">' +
      '<p class="f13-kicker">Sua próxima aula</p>' +
      '<p class="f13-hero-track"><span class="f13-track-dot" style="--dot:'+pColor+'"></span>' + esc(trackName(l.track)) + ' · ' + esc(l.moduleName || 'Aula') + '</p>' +
      '<h2 class="f13-hero-title" id="clHeroTitle">' + esc(l.title) + '</h2>' +
      '<p class="f13-hero-obj">' + esc(truncate(l.objective || 'Uma aula prática para avançar na trilha.', 160)) + '</p>' +
      '<ul class="f13-meta" aria-label="Detalhes da recomendação">' +
        '<li><span class="f13-chip-time">~' + effortOf(l) + ' min</span></li>' +
        '<li><span class="f13-chip-diff '+pDiff.c+'">' + pDiff.t + '</span></li>' +
        '<li><span class="f13-why">' + esc(pReason) + '</span></li>' +
      '</ul>' +
      '<div class="f13-actions f13-actions-primary">' +
        '<button type="button" class="f13-btn f13-btn-primary f13-btn-cta" onclick="ChooseLesson.pick(\'' + safeId(l.id) + '\',\'study\')">Começar agora <span aria-hidden="true">→</span></button>' +
        '<button type="button" class="f13-btn f13-btn-secondary" onclick="ChooseLesson.pick(\'' + safeId(l.id) + '\',\'focus\')">Modo foco</button>' +
      '</div>' +
    '</section>';

    const trackKeys = [];
    list.forEach(x => { if (!trackKeys.includes(x.track)) trackKeys.push(x.track); });
    const activeTrack = ui.trackFilter || 'all';
    const activeMode = ui.mode || 'all';
    const activeBudget = Number(ui.timeBudget) || 0;

    const timePills = [0,10,25,50].map(v => {
      const label = v === 0 ? 'Qualquer tempo' : v + ' min';
      const pressed = activeBudget === v;
      return '<button type="button" class="f13-pill'+(pressed?' is-active':'')+'" aria-pressed="'+pressed+'" onclick="ChooseLesson.setTimeBudget('+v+')">'+label+'</button>';
    }).join('');
    const modePills = [['all','Todas'],['new','Aula nova'],['review','Revisão']].map(([v,label]) => {
      const pressed = activeMode === v;
      return '<button type="button" class="f13-pill'+(pressed?' is-active':'')+'" aria-pressed="'+pressed+'" onclick="ChooseLesson.setMode(\''+v+'\')">'+label+'</button>';
    }).join('');
    const trackOptions = '<option value="all"'+(activeTrack==='all'?' selected':'')+'>Todas as matérias</option>' +
      trackKeys.map(k => '<option value="'+esc(k)+'"'+(activeTrack===k?' selected':'')+'>'+esc(trackName(k))+'</option>').join('');

    const filters = '<section class="f13-filters" aria-label="Filtros">' +
      '<div class="f13-filter-row"><span class="f13-filter-label">Tempo</span><div class="f13-pills" role="group" aria-label="Tempo disponível">'+timePills+'</div></div>' +
      '<div class="f13-filter-row"><span class="f13-filter-label">Tipo</span><div class="f13-pills" role="group" aria-label="Tipo de aula">'+modePills+'</div></div>' +
      '<label class="f13-filter-row f13-filter-select"><span class="f13-filter-label" for="clTrackFilter">Matéria</span>' +
        '<select id="clTrackFilter" class="f13-select" onchange="ChooseLesson.setTrackFilter(this.value)">'+trackOptions+'</select></label>' +
    '</section>';

    const alts = filteredAlternatives(list, state, l.id);
    const altCards = alts.length ? alts.map(item => {
      const a = item.lesson;
      const d = difficultyLabel(a);
      const color = trackColor(a.track);
      return '<article class="f13-alt-card">' +
        '<div class="f13-alt-top"><span class="f13-track-dot" style="--dot:'+color+'"></span><span class="f13-alt-track">'+esc(trackName(a.track))+'</span><span class="f13-alt-time">~'+effortOf(a)+' min</span></div>' +
        '<h3 class="f13-alt-title">'+esc(a.title)+'</h3>' +
        '<p class="f13-alt-why">'+esc(reasonLabel(item.reason, a, item.status))+' · <span class="f13-chip-diff '+d.c+'">'+d.t+'</span></p>' +
        '<button type="button" class="f13-btn f13-btn-secondary f13-btn-small" onclick="ChooseLesson.pick(\''+safeId(a.id)+'\',\'study\')">Escolher esta</button>' +
      '</article>';
    }).join('') : '<p class="f13-muted f13-empty-inline">Nenhuma alternativa com esses filtros. <button type="button" class="f13-link-btn" onclick="ChooseLesson.clearFilters()">Limpar filtros</button></p>';

    const altsBlock = '<section class="f13-section" aria-labelledby="clAltTitle">' +
      '<div class="f13-section-head"><h2 class="f13-section-title" id="clAltTitle">Ou escolha outra</h2><span class="f13-muted">'+alts.length+' opções</span></div>' +
      '<div class="f13-alt-grid">'+altCards+'</div>' +
    '</section>';

    const more = '<div class="f13-more-links">' +
      '<button type="button" class="f13-link-btn" onclick="ChooseLesson.tracks()">Ver trilhas</button>' +
      '<span aria-hidden="true">·</span>' +
      '<button type="button" class="f13-link-btn" onclick="ChooseLesson.search()">Buscar no catálogo</button>' +
    '</div>';

    const sticky = '<div class="f13-sticky-cta"><button type="button" class="f13-btn f13-btn-primary f13-btn-cta" onclick="ChooseLesson.pick(\'' + safeId(l.id) + '\',\'study\')">Começar agora — '+esc(truncate(l.title,28))+'</button></div>';

    return '<div class="f13-page f13-page-action">' +
      pageHead("clTitle", "Escolher minha aula", "Escolher minha aula",
        "Uma ação clara agora. Você pode trocar quando quiser.",
        doneCount > 0 ? '<p class="f13-progress-note">'+doneCount+' de '+list.length+' aulas concluídas ('+pct+'%)</p>' : '<p class="f13-progress-note">Comece pela próxima aula — leva poucos minutos.</p>') +
      hero +
      filters +
      altsBlock +
      more +
      sticky +
      "</div>";
  }

  function recommendScreen() {
    const list = allLessons();
    const state = rootState() || {};
    const recs = computeRecommendations(list, state, 1);
    const primary = recs[0];

    if (!primary) {
      const doneSet = new Set(Array.isArray(state.done) ? state.done : []);
      const allDone = list.length > 0 && doneSet.size >= list.length;
      return '<div class="f13-page">' +
        backButton("Início", "ChooseLesson.reset()") +
        pageHead("clRecTitle", "Recomendação", "Escolher por mim",
          allDone ? "Você concluiu todas as aulas disponíveis." : "Não encontramos uma recomendação agora.") +
        (allDone
          ? emptyBlock("Tudo concluído", "Você pode revisar aulas concluídas ou reforçar com laboratórios.", 
              '<div class="f13-actions"><button type="button" class="f13-btn f13-btn-primary" onclick="ChooseLesson.search()">Revisar aulas</button>' +
              '<button type="button" class="f13-btn f13-btn-secondary" onclick="goToPage(\'lab\')">Abrir laboratórios</button></div>')
          : emptyBlock("Sem recomendação", "Use o catálogo para escolher uma aula manualmente.",
              '<button type="button" class="f13-btn f13-btn-primary" onclick="ChooseLesson.search()">Ver todas as aulas</button>')) +
        "</div>";
    }

    const hero = '<section class="f13-hero" aria-labelledby="clHeroTitle">' +
      '<p class="f13-kicker">Recomendação para você</p>' +
      '<p class="f13-hero-track">' + esc(trackName(primary.lesson.track)) + " · " + esc(primary.lesson.moduleName || "Aula") + "</p>" +
      '<h2 class="f13-hero-title" id="clHeroTitle">' + esc(primary.lesson.title) + "</h2>" +
      '<p class="f13-hero-obj">' + esc(primary.lesson.objective || "") + "</p>" +
      '<ul class="f13-meta" aria-label="Detalhes da recomendação">' +
        "<li>" + statusPill(primary.done ? "done" : primary.declared ? "declared" : "open") + "</li>" +
        "<li>~" + effortOf(primary.lesson) + " min</li>" +
      "</ul>" +
      '<p class="f13-reason"><span aria-hidden="true">&#9889;</span> ' + esc(primary.reason) + "</p>" +
      '<div class="f13-actions">' +
        '<button type="button" class="f13-btn f13-btn-primary" onclick="ChooseLesson.pick(\'' + safeId(primary.lesson.id) + '\',\'study\')">' +
          (primary.done ? "Revisar agora" : primary.declared ? "Continuar aula" : "Abrir aula") +
          ' <span aria-hidden="true">&rarr;</span></button>' +
        '<button type="button" class="f13-btn f13-btn-secondary" onclick="ChooseLesson.pick(\'' + safeId(primary.lesson.id) + '\',\'focus\')">' +
          "Modo foco</button>" +
      "</div>" +
      '<div class="f13-inline-actions" style="margin-top:8px">' +
        '<button type="button" class="f13-btn f13-btn-ghost" onclick="ChooseLesson.openLab(\'' + safeId(primary.lesson.track) + '\')">Abrir laboratório desta trilha</button>' +
      "</div>" +
      "</section>";

    const adaptiveNote = primary && primary.adaptive && global.AdaptiveEngineV14
      ? '<p class="f13-reason"><span aria-hidden="true">&#10022;</span> Estratégia adaptativa: ' +
        esc(global.AdaptiveEngineV14.STRATEGIES[primary.strategy]?.label || primary.strategy) +
        " · confiança " + esc(primary.confidenceLabel || "") + ".</p>"
      : "";

    return '<div class="f13-page">' +
      backButton("Início", "ChooseLesson.reset()") +
      pageHead("clRecTitle", "Escolher por mim", "Recomendação para você",
        "Uma sugestão baseada no seu progresso real. Você decide se quer seguir.") +
      adaptiveNote +
      hero +
      '<p class="f13-footnote">Não é a certa? <button type="button" class="f13-link-btn" onclick="ChooseLesson.search()">Veja todas as aulas</button> ou <button type="button" class="f13-link-btn" onclick="ChooseLesson.tracks()">escolha uma trilha</button>.</p>' +
      "</div>";
  }

  function tracksScreen() {
    const list = allLessons();
    const state = rootState() || {};
    const doneSet = new Set(Array.isArray(state.done) ? state.done : []);
    const index = buildIndex(list);
    const suggestions = trackSuggestions(list, state, 4);
    const suggestedKeys = new Set(suggestions.map(item => item.track));

    const allKeys = [];
    list.forEach(lesson => {
      if (!allKeys.includes(lesson.track)) allKeys.push(lesson.track);
    });
    const others = allKeys.filter(key => !suggestedKeys.has(key));

    function trackCard(item) {
      const key = safeId(item.track);
      const next = item.next;
      return '<article class="f13-track">' +
        '<div class="f13-track-top">' +
          '<span class="f13-track-icon" aria-hidden="true">' + esc(item.icon || "•") + "</span>" +
          '<div class="f13-track-name"><h3>' + esc(item.name) + "</h3>" +
          "<p>" + item.done + " de " + item.total + " aulas concluídas</p></div>" +
          '<span class="f13-track-pct">' + item.pct + "%</span>" +
        "</div>" +
        progressBar(item.pct, "Progresso em " + item.name) +
        (next
          ? '<p class="f13-track-next"><span class="f13-muted">Próxima:</span> ' + esc(truncate(next.title, 70)) + "</p>"
          : '<p class="f13-track-next f13-muted">Trilha concluída.</p>') +
        '<button type="button" class="f13-btn f13-btn-secondary" onclick="ChooseLesson.openTrack(\'' + key + '\')">' +
          "Ver aulas <span aria-hidden=\"true\">&rarr;</span></button>" +
        "</article>";
    }

    const recommended = suggestions.length
      ? '<section class="f13-section" aria-labelledby="clRecTracks">' +
          '<h2 class="f13-section-title" id="clRecTracks">Recomendadas para você</h2>' +
          '<div class="f13-track-grid">' + suggestions.map(trackCard).join("") + "</div>" +
        "</section>"
      : emptyBlock("Sem trilhas pendentes", "Todas as trilhas foram concluídas. Use a busca para revisar.",
          '<button type="button" class="f13-btn f13-btn-primary" onclick="ChooseLesson.search()">Abrir catálogo</button>');

    const othersBlock = others.length
      ? '<details class="f13-disclosure">' +
          "<summary>Outras trilhas (" + others.length + ")</summary>" +
          '<div class="f13-mini-grid">' +
            others.map(key => {
              const stat = trackStats(list, doneSet, key);
              return '<button type="button" class="f13-mini" onclick="ChooseLesson.openTrack(\'' + safeId(key) + '\')">' +
                '<span class="f13-mini-name">' + esc(trackName(key)) + "</span>" +
                '<span class="f13-mini-pct">' + stat.pct + "%</span>" +
              "</button>";
            }).join("") +
          "</div>" +
        "</details>"
      : "";

    return '<div class="f13-page">' +
      backButton("Início", "ChooseLesson.reset()") +
      pageHead("clTracksTitle", "Escolha por trilha", "Escolher por trilha",
        "Comece pelas recomendadas ou abra a lista completa. Cada trilha mostra a próxima aula.") +
      '<div class="f13-inline-actions"><button type="button" class="f13-btn f13-btn-ghost" onclick="ChooseLesson.search()">Buscar aula</button></div>' +
      recommended +
      othersBlock +
      '<p class="f13-footnote">' + index.size + " aulas no currículo completo.</p>" +
      recommendButton() +
      "</div>";
  }

  function lessonsScreen() {
    const list = allLessons();
    const state = rootState() || {};
    const key = ui.track;
    const lessonItems = list.filter(lesson => lesson.track === key);

    if (!lessonItems.length) {
      return '<div class="f13-page">' +
        backButton("Trilhas", "ChooseLesson.tracks()") +
        pageHead("clLessonsTitle", "Trilha", trackName(key) || "Trilha", "Não encontramos aulas nesta trilha.") +
        "</div>";
    }

    const doneSet = new Set(Array.isArray(state.done) ? state.done : []);
    const declaredSet = new Set(Array.isArray(state.declared) ? state.declared : []);
    const index = buildIndex(list);
    const stat = trackStats(list, doneSet, key);

    const open = [];
    const declared = [];
    const done = [];
    const locked = [];
    lessonItems.forEach(lesson => {
      const status = lessonStatus(state, list, index, doneSet, declaredSet, lesson);
      if (status === "open") open.push(lesson);
      else if (status === "declared") declared.push(lesson);
      else if (status === "done") done.push(lesson);
      else locked.push(lesson);
    });

    const priority = declared.concat(open);
    const shown = priority.slice(0, ui.limit);
    const remaining = priority.length - shown.length;

    const nextList = shown.length
      ? renderList(list, state, index, doneSet, declaredSet, shown, {})
      : emptyBlock("Nenhuma aula pendente nesta trilha", "Todas as aulas já foram concluídas. Você pode revisar abaixo.",
          '<button type="button" class="f13-btn f13-btn-primary" onclick="ChooseLesson.search()">Buscar outra aula</button>');

    const showMore = remaining > 0
      ? '<button type="button" class="f13-btn f13-btn-secondary" onclick="ChooseLesson.more()">Mostrar mais ' +
        Math.min(remaining, DEFAULT_LIMIT) + " aulas (" + remaining + " restantes)</button>"
      : "";

    const doneBlock = done.length
      ? '<details class="f13-disclosure">' +
          "<summary>Concluídas para revisar (" + done.length + ")</summary>" +
          '<div class="f13-list">' + renderList(list, state, index, doneSet, declaredSet, done, {}) + "</div>" +
        "</details>"
      : "";

    const lockedBlock = locked.length
      ? '<details class="f13-disclosure">' +
          "<summary>Com pré-requisito recomendado (" + locked.length + ")</summary>" +
          '<p class="f13-muted small">Você pode abrir qualquer aula. O pré-requisito é apenas uma recomendação.</p>' +
          '<div class="f13-list">' + renderList(list, state, index, doneSet, declaredSet, locked, {}) + "</div>" +
        "</details>"
      : "";

    return '<div class="f13-page">' +
      backButton("Trilhas", "ChooseLesson.tracks()") +
      pageHead("clLessonsTitle", "Aulas da trilha", trackName(key),
        "A lista começa pelo próximo passo. As demais ficam guardadas para não pesar a decisão.",
        statsList(stat.done, priority.length, stat.pct)) +
      '<div class="f13-inline-actions">' +
        '<button type="button" class="f13-btn f13-btn-ghost" onclick="ChooseLesson.search()">Buscar aula</button>' +
        '<button type="button" class="f13-btn f13-btn-ghost" onclick="ChooseLesson.openLab(\'' + safeId(key) + '\')">' +
          "Abrir laboratório desta trilha</button>" +
      "</div>" +
      '<section class="f13-section" aria-labelledby="clNextTitle">' +
        '<h2 class="f13-section-title" id="clNextTitle">Próximas aulas</h2>' +
        '<div class="f13-list">' + nextList + "</div>" +
        (showMore ? '<div class="f13-more">' + showMore + "</div>" : "") +
      "</section>" +
      doneBlock +
      lockedBlock +
      recommendButton() +
      "</div>";
  }

  function filterLessons(list, state, query, filter) {
    const doneSet = new Set(Array.isArray(state && state.done) ? state.done : []);
    const index = buildIndex(list);
    const term = String(query || "").trim().toLowerCase();
    const mode = String(filter || "all");

    return list.filter(lesson => {
      const status = lessonStatus(state, list, index, doneSet, new Set(Array.isArray(state && state.declared) ? state.declared : []), lesson);
      if (mode === "open" && status !== "open" && status !== "declared") return false;
      if (mode === "done" && status !== "done") return false;
      if (mode === "quick" && (status === "locked" || effortOf(lesson) > 20)) return false;
      if (!term) return true;
      const haystack = [
        lesson.title,
        lesson.objective,
        lesson.moduleName,
        trackName(lesson.track),
        Array.isArray(lesson.tags) ? lesson.tags.join(" ") : ""
      ].join(" ").toLowerCase();
      return haystack.indexOf(term) !== -1;
    }).sort((a, b) => {
      const aDone = doneSet.has(a.id) ? 1 : 0;
      const bDone = doneSet.has(b.id) ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      return String(a.title).localeCompare(String(b.title));
    });
  }

  function searchResultsHTML() {
    const list = allLessons();
    const state = rootState() || {};
    const query = ui.query;
    const filter = ui.filter;
    const matches = filterLessons(list, state, query, filter);
    const total = matches.length;
    const shown = matches.slice(0, ui.limit);
    const doneSet = new Set(Array.isArray(state.done) ? state.done : []);
    const declaredSet = new Set(Array.isArray(state.declared) ? state.declared : []);
    const index = buildIndex(list);

    let body;
    if (!shown.length) {
      body = emptyBlock("Nenhuma aula encontrada",
        query ? "Tente outra palavra ou remova o filtro." : "Digite um assunto, uma trilha ou uma palavra-chave.",
        '<button type="button" class="f13-btn f13-btn-secondary" onclick="ChooseLesson.searchReset()">Limpar filtros</button>');
    } else {
      body = '<div class="f13-list">' + shown.map(lesson => {
        const status = lessonStatus(state, list, index, doneSet, declaredSet, lesson);
        return lessonCard(lesson, status, { compact: true });
      }).join("") + "</div>";
      if (total > shown.length) {
        body += '<div class="f13-more"><button type="button" class="f13-btn f13-btn-secondary" ' +
          'onclick="ChooseLesson.searchMore()">Mostrar mais (' + (total - shown.length) + " restantes)</button></div>";
      }
    }

    const filterLabels = {
      all: "Todas as aulas",
      open: "Disponíveis agora",
      done: "Concluídas",
      quick: "Rápidas (até 20 min)"
    };
    const summary = total
      ? total + (total === 1 ? " aula encontrada" : " aulas encontradas") + " · " + filterLabels[filter]
      : "Nenhum resultado · " + filterLabels[filter];

    return '<p class="f13-count" role="status" aria-live="polite">' + esc(summary) + "</p>" + body;
  }

  function searchScreen() {
    const filters = [
      ["all", "Todas as aulas"],
      ["open", "Disponíveis agora"],
      ["done", "Concluídas"],
      ["quick", "Rápidas (até 20 min)"]
    ];
    return '<div class="f13-page">' +
      backButton("Início", "ChooseLesson.reset()") +
      pageHead("clSearchTitle", "Catálogo completo", "Buscar uma aula",
        "Encontre por assunto, trilha, módulo ou palavra-chave. Os resultados mostram apenas o essencial.") +
      '<form class="f13-search" role="search" onsubmit="return false;">' +
        '<div class="f13-field">' +
          '<label for="clSearch">Buscar aula</label>' +
          '<input id="clSearch" type="search" inputmode="search" autocomplete="off" ' +
            'placeholder="Ex.: ponteiros, derivada, processo…" value="' + esc(ui.query) + '" ' +
            'oninput="ChooseLesson.searchInput(this.value)" aria-describedby="clSearchHelp">' +
          '<p class="f13-help" id="clSearchHelp">A busca acontece no seu aparelho, sem enviar nada.</p>' +
        "</div>" +
        '<div class="f13-field">' +
          '<label for="clFilter">Filtro</label>' +
          '<select id="clFilter" onchange="ChooseLesson.searchFilter(this.value)">' +
            filters.map(([value, label]) =>
              '<option value="' + value + '"' + (value === ui.filter ? " selected" : "") + ">" + esc(label) + "</option>"
            ).join("") +
          "</select>" +
        "</div>" +
      "</form>" +
      '<div id="clResults" class="f13-results">' + searchResultsHTML() + "</div>" +
      recommendButton() +
      "</div>";
  }

  /* ---------------- renderizador público ---------------- */

  function render(view) {
    if (!view) return;
    view.dataset.page = "choose";
    let html;
    switch (ui.screen) {
      case "tracks":
        html = tracksScreen();
        break;
      case "lessons":
        html = lessonsScreen();
        break;
      case "search":
        html = searchScreen();
        break;
      case "recommend":
        html = recommendScreen();
        break;
      default:
        html = startScreen();
    }
    view.innerHTML = html;

    if (ui.focus) {
      ui.focus = false;
      const heading = view.querySelector(".f13-title");
      if (heading && typeof heading.focus === "function") {
        try { heading.focus({ preventScroll: false }); } catch (e) { heading.focus(); }
      }
    }
  }

  /* ---------------- ações expostas ---------------- */

  function resumeTarget(state) {
    const focus = state && state.focus && state.focus.lastSession;
    if (focus && focus.lessonId) {
      const found = allLessons().find(lesson => lesson.id === focus.lessonId);
      if (found) return focus.lessonId;
    }
    const ns = normalizeNamespace(state && state[NS]);
    if (ns.lastChoice && ns.lastChoice.lessonId) {
      const found = allLessons().find(lesson => lesson.id === ns.lastChoice.lessonId);
      if (found) return ns.lastChoice.lessonId;
    }
    return null;
  }

  function pick(lessonId, mode) {
    const id = String(lessonId || "");
    if (!id) return;
    const lesson = allLessons().find(item => item.id === id);
    if (!lesson) {
      if (typeof global.toast === "function") global.toast("Aula não encontrada.");
      return;
    }
    recordChoice(id);
    if (mode === "focus" && global.Focus && typeof global.Focus.open === "function") {
      global.Focus.open(id, "choose");
      return;
    }
    if (typeof global.openLesson === "function") {
      global.openLesson(id);
      return;
    }
    if (global.Focus && typeof global.Focus.open === "function") global.Focus.open(id, "choose");
  }

  function proof(lessonId) {
    const id = String(lessonId || "");
    if (!id) return;
    if (typeof global.proofUnlock === "function") {
      global.proofUnlock(id);
      return;
    }
    pick(id, "study");
  }

  function continueLesson() {
    const state = rootState() || {};
    const list = allLessons();
    const target = resumeTarget(state);
    if (target) {
      /* Continuar mantém a aula parada como destino, mas o FORGE 14 informa
         a estratégia pedagógica (retomar, revisar ou praticar). */
      const adaptive = adaptiveSuggestion(list, state);
      const mode = adaptive && adaptive.lessonId === target && adaptive.strategy === "practice" ? "focus" : "study";
      pick(target, mode);
      return;
    }
    const adaptive = adaptiveSuggestion(list, state);
    if (adaptive) {
      pick(adaptive.lessonId, adaptive.strategy === "short_session" ? "focus" : "study");
      return;
    }
    const recs = computeRecommendations(list, state, 1);
    if (recs.length) pick(recs[0].lesson.id, "study");
  }

  function openTrack(track) {
    if (!track) return;
    ui.track = String(track);
    if (!allLessons().some(lesson => lesson.track === ui.track)) return;
    navigate("lessons", { track: ui.track, limit: DEFAULT_LIMIT });
  }

  function more() {
    ui.limit += DEFAULT_LIMIT;
    renderView();
  }

  function searchInput(value) {
    ui.query = String(value || "");
    ui.limit = SEARCH_LIMIT;
    if (typeof document === "undefined") return;
    const results = document.getElementById("clResults");
    if (results) results.innerHTML = searchResultsHTML();
  }

  function searchFilter(value) {
    ui.filter = String(value || "all");
    ui.limit = SEARCH_LIMIT;
    if (typeof document === "undefined") return;
    const results = document.getElementById("clResults");
    if (results) results.innerHTML = searchResultsHTML();
  }

  function searchMore() {
    ui.limit += SEARCH_LIMIT;
    const results = typeof document !== "undefined" ? document.getElementById("clResults") : null;
    if (results) results.innerHTML = searchResultsHTML();
  }

  function searchReset() {
    ui.query = "";
    ui.filter = "all";
    ui.limit = SEARCH_LIMIT;
    navigate("search", { query: "", filter: "all", limit: SEARCH_LIMIT });
  }

  const api = {
    render,
    renderView,
    reset() { ui.timeBudget=0; ui.mode='all'; ui.trackFilter='all'; navigate("start", { limit: DEFAULT_LIMIT }); },
    recommend() { navigate("recommend", { limit: DEFAULT_LIMIT }); },
    tracks() { navigate("tracks", { limit: DEFAULT_LIMIT }); },
    openTrack,
    search() { navigate("search", { query: "", filter: "all", limit: SEARCH_LIMIT }); },
    quick() { navigate("search", { query: "", filter: "quick", limit: SEARCH_LIMIT }); },
    searchInput,
    searchFilter,
    searchMore,
    searchReset,
    more,
    pick,
    proof,
    continueLesson,
    openLab,
    recordChoice,
    setTimeBudget(v){ ui.timeBudget = Number(v)||0; renderView(); },
    setMode(v){ ui.mode = String(v||'all'); renderView(); },
    setTrackFilter(v){ ui.trackFilter = String(v||'all'); renderView(); },
    clearFilters(){ ui.timeBudget=0; ui.mode='all'; ui.trackFilter='all'; renderView(); },
    /* Superfície de teste: funções puras, sem DOM. */
    computeRecommendations,
    trackSuggestions,
    quickSuggestions,
    filterLessons,
    effortOf,
    labForTrack,
    trackName,
    _isUnlocked: isUnlocked,
    _status: lessonStatus,
    _namespace: normalizeNamespace,
    NS
  };

  if (typeof window !== "undefined") window.ChooseLesson = api;
  else global.ChooseLesson = api;
})(typeof window !== "undefined" ? window : this);
