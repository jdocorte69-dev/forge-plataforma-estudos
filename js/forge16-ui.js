/* FORGE 16.0 - melhorias aditivas de UI (não altera lógica de negócio) */
(function () {
  "use strict";
  var TC = { math: "#2563EB", c: "#0F766E", linux: "#059669", systems: "#7C5C3E", networks: "#0891B2", db: "#7C3AED", software: "#EA580C", cybersecurity: "#0284C7" };
  function qs(s, r) { return (r || document).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function gs() { try { return window.Storage && Storage.get ? Storage.get() : null; } catch (e) { return null; } }
  function gl() {
    if (Array.isArray(window.lessons) && window.lessons.length) return window.lessons;
    try { if (typeof lessons !== 'undefined' && Array.isArray(lessons) && lessons.length) return lessons; } catch (e) {}
    var all = [];
    try {
      var c = gc();
      Object.keys(c || {}).forEach(function (k) {
        var t = c[k];
        if (t && Array.isArray(t.modules)) {
          t.modules.forEach(function (m, mi) {
            (m.lessons || []).forEach(function (l, li) {
              all.push(Object.assign({ track: k, id: k + '-' + mi + '-' + li, title: l.title || l.name || ('Aula ' + (li+1)) }, l));
            });
          });
        } else if (t && Array.isArray(t.lessons)) {
          t.lessons.forEach(function (l, i) { all.push(Object.assign({ track: k, id: l.id || (k + '-0-' + i) }, l)); });
        }
      });
    } catch (e2) {}
    return all;
  }
  function gc() { return window.CURRICULUM || {}; }
  function tp(id) {
    if (typeof window.trackProgress === "function") { try { return window.trackProgress(id); } catch (e) {} }
    var s = gs(), l = gl().filter(function (x) { return x.track === id; });
    if (!l.length) return 0; var d = (s && s.done) || [];
    return Math.round(l.filter(function (x) { return d.indexOf(x.id) > -1; }).length / l.length * 100);
  }
  function dc(id) { var d = ((gs() || {}).done) || []; return gl().filter(function (x) { return x.track === id && d.indexOf(x.id) > -1; }).length; }
  function tc(id) { return gl().filter(function (x) { return x.track === id; }).length; }
  function nl(id) { var d = ((gs() || {}).done) || []; var l = gl().filter(function (x) { return x.track === id; }); for (var i = 0; i < l.length; i++) { if (d.indexOf(l[i].id) === -1) return l[i]; } return l[0] || null; }
  function due() { var s = gs(); if (!s || !s.reviews) return 0; var now = Date.now(), n = 0; Object.keys(s.reviews).forEach(function (k) { var r = s.reviews[k]; if (r && r.due && r.due <= now) n++; }); return n; }
  function today() {
    var s = gs(), goal = (s && (s.dailyGoalMin || s.dailyGoal || s.metaDiaria)) || 30, doneMin = 0;
    try {
      var td = new Date().toISOString().slice(0, 10);
      if (s && s.studyLog && typeof s.studyLog[td] === "number") doneMin = Math.round(s.studyLog[td]);
      else if (s && s.dayLog && typeof s.dayLog[td] === "number") doneMin = Math.round(s.dayLog[td] * 60);
    } catch (e) {}
    return { goal: goal, done: doneMin };
  }

  function enhanceDashboard() {
    var v = qs("#view"); if (!v) return;
    var hero = qs("#f7HeroRoot", v);
    if (!hero || !(qs('[data-dash="done"]', v) || /Painel/i.test(document.title || ""))) return;
    var s = gs() || {}, d = due(), tg = today(), streak = s.streak || 0;
    var next = null, done = s.done || [], all = gl();
    for (var i = 0; i < all.length; i++) { if (done.indexOf(all[i].id) === -1) { next = all[i]; break; } }
    if (!next && all.length) next = all[all.length - 1];
    var tn = next && gc()[next.track] ? gc()[next.track].name : "Trilha";
    var rd = qs("[data-resume-desc]", v);
    if (rd && next) rd.innerHTML = "Próximo passo: <strong>" + esc(next.title) + "</strong> <span class=\"muted\">· " + esc(tn) + "</span>.";
    var rb = qs("[data-resume-cta]", v);
    if (rb && next) {
      rb.textContent = (done.indexOf(next.id) === -1 ? "Continuar aula" : "Revisar aula");
      rb.onclick = function (e) { e.preventDefault(); if (typeof window.openLesson === "function") window.openLesson(next.id); };
    }

    var g = qs(".f16-home-grid", v);
    if (!g) {
      g = document.createElement("div");
      g.className = "f16-home-grid";
      g.innerHTML =
        '<section class="f16-home-card" data-f16-card="goal" aria-label="Meta de hoje"><h2><svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l2 2"/></svg>Meta de hoje</h2><div class="f16-stat-row"><div class="big" data-f16-goal-value></div></div><div class="f16-muted-line">Sessões curtas contam. O importante é voltar.</div><div class="f16-actions"><button class="secondary" type="button" onclick="ForgeNav.go(\'settings\')">Ajustar meta</button></div></section>' +
        '<section class="f16-home-card" data-f16-card="reviews" aria-label="Revisões de hoje"><h2><svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 7v5l3 3"/></svg>Revisões de hoje</h2><div class="big" data-f16-review-value></div><div class="f16-muted-line" data-f16-review-line></div><div class="f16-actions"><button data-f16-review-btn type="button" onclick="ForgeNav.go(\'review\')">Abrir revisões</button></div></section>' +
        '<section class="f16-home-card" data-f16-card="streak" aria-label="Sequência"><h2><svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>Sequência</h2><div class="big" data-f16-streak-value></div><div class="f16-muted-line" data-f16-streak-line></div><div class="f16-actions"><button class="secondary" type="button" onclick="ForgeNav.go(\'tracks\')">Ver trilhas</button></div></section>';

      var anchor = qs("#f7HubRoot", v) || hero;
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(g, anchor.nextSibling);
    }

    var goalEl = qs('[data-f16-goal-value]', g);
    if (goalEl) goalEl.innerHTML = tg.done + '<span class="muted" style="font-size:.9rem;font-weight:600"> / ' + tg.goal + ' min</span>';
    var revEl = qs('[data-f16-review-value]', g);
    if (revEl) revEl.textContent = String(d);
    var revLine = qs('[data-f16-review-line]', g);
    if (revLine) revLine.textContent = d > 0 ? 'Cartões prontos para revisar agora.' : 'Nada pendente agora. Bom momento para avançar.';
    var revBtn = qs('[data-f16-review-btn]', g);
    if (revBtn) { revBtn.textContent = d > 0 ? 'Revisar agora' : 'Abrir revisões'; revBtn.className = d > 0 ? '' : 'secondary'; }
    var streakEl = qs('[data-f16-streak-value]', g);
    if (streakEl) streakEl.innerHTML = streak + ' <span class="muted" style="font-size:.9rem;font-weight:600">dia' + (streak === 1 ? '' : 's') + '</span>';
    var streakLine = qs('[data-f16-streak-line]', g);
    if (streakLine) streakLine.textContent = streak > 0 ? 'Voltar todo dia constrói domínio.' : 'Comece hoje com uma aula curta.';

    var doneEl = qs('[data-dash="done"]', v);
    var doneN = doneEl ? (parseInt(doneEl.textContent, 10) || 0) : (s.done || []).length;
    var startHere = qs('.f16-start-here', v);
    if (doneN === 0 && !startHere) {
      var st = document.createElement("div");
      st.className = "card f16-start-here";
      st.style.marginTop = "16px";
      st.innerHTML = '<h2>Comece por aqui</h2><p class="muted">Caminho simples para ganhar ritmo:</p><ol style="margin:10px 0 0;padding-left:20px;line-height:1.8"><li><strong>Escolha uma trilha</strong> (Matemática ou Linux são bons pontos de partida).</li><li><strong>Faça 1 aula curta</strong> e marque como concluída.</li><li><strong>Revise amanhã</strong> - a revisão automática cuida do momento certo.</li></ol><div class="actions" style="margin-top:14px"><button type="button" onclick="ForgeNav.go(\'choose\')">Escolher minha aula</button><button type="button" class="secondary" onclick="ForgeNav.go(\'tracks\')">Ver trilhas</button></div>';
      try { if (g.parentNode) g.parentNode.insertBefore(st, g.nextSibling); } catch(_) {}
    } else if (doneN > 0 && startHere) {
      startHere.style.display = 'none';
    } else if (doneN === 0 && startHere) {
      startHere.style.display = '';
    }
  }
  function enhanceTracks() {
    var v = qs("#view"); if (!v) return;
    qsa(".track-card").forEach(function (card) {
      var id = card.getAttribute("data-track") || "";
      var btn = card.querySelector('button[onclick*="openTrack("]') || card.querySelector('button');
      if (!id && btn) {
        var m = (btn.getAttribute("onclick") || "").match(/openTrack\('([^']+)'\)/);
        if (m) id = m[1];
      }
      if (!id) return;
      var t = gc()[id] || {}, color = TC[id] || "#64748B";
      card.style.setProperty("--track-color", color);
      var total = tc(id), doneN = dc(id), pct = tp(id), n = nl(id);
      var h3 = card.querySelector("h3");
      if (h3 && !card.querySelector(".f16-track-icon")) {
        var iconEl = document.createElement("span");
        iconEl.className = "f16-track-icon";
        iconEl.textContent = (t.icon || (t.name || id).charAt(0) || "•");
        try { h3.insertBefore(iconEl, h3.firstChild); } catch (_) {}
      }
      var meta = card.querySelector(".f16-meta");
      if (!meta) {
        meta = document.createElement("div");
        meta.className = "f16-meta";
        var bar = card.querySelector(".bar");
        if (bar && bar.parentNode === card) { try { card.insertBefore(meta, bar); } catch(_) { card.appendChild(meta); } } else { card.appendChild(meta); }
      }
      var aulaWord = total === 1 ? 'aula' : 'aulas';
      var status = (n ? '<span>Próxima: ' + esc(n.title).slice(0, 40) + (n.title.length > 40 ? '…' : '') + '</span>' : (total > 0 ? '<span>Trilha concluída ✓</span>' : '<span>Em breve</span>'));
      meta.innerHTML = '<span><strong>' + doneN + '</strong>/' + total + ' ' + aulaWord + '</span><span>' + pct + '% concluído</span>' + status;

      var actions = card.querySelector(".f16-card-actions");
      // Fase 3: trilha reestruturada (summary/body). N?o mover bot??es de aula.
      if (card.querySelector('.track-summary')) {
        var barOnly = card.querySelector('.bar');
        if (barOnly) { barOnly.setAttribute('role','progressbar'); barOnly.setAttribute('aria-label','Progresso da trilha'); barOnly.setAttribute('aria-valuemin','0'); barOnly.setAttribute('aria-valuemax','100'); barOnly.setAttribute('aria-valuenow', String(pct)); }
        var fillOnly = card.querySelector('.bar > i, .bar > span');
        if (fillOnly) { fillOnly.style.background = "linear-gradient(90deg," + color + ", " + color + "cc)"; fillOnly.style.width = pct + "%"; }
        card.classList.toggle('f16-track-done', total > 0 && doneN >= total);
        return;
      }
      if (!actions && btn && btn.parentNode) {
        var pNode = btn.parentNode;
        if (pNode === card || pNode.parentNode === card) {
          actions = document.createElement("div");
          actions.className = "f16-card-actions";
          try { pNode.insertBefore(actions, btn); actions.appendChild(btn); } catch (_) { /* estrutura inesperada */ }
        }
      }
      var completed = total > 0 && doneN >= total;
      card.classList.toggle('f16-track-done', completed);
      if (btn) btn.textContent = total === 0 ? "Ver trilha" : (completed ? "Revisar trilha" : (doneN > 0 ? "Continuar trilha" : "Começar trilha"));
      if (actions) {
        var go = qs("button[data-f16-next]", actions);
        if (n && total > 0 && !completed && typeof window.openLesson === "function") {
          if (!go) { go = document.createElement("button"); go.className = "secondary"; go.type = "button"; go.dataset.f16Next = "1"; actions.appendChild(go); }
          go.textContent = doneN > 0 ? "Próxima aula" : "Começar agora";
          go.setAttribute('aria-label', go.textContent + (n && n.title ? (': ' + n.title) : ''));
          go.onclick = function () { window.openLesson(n.id); };
          go.style.display = "";
        } else if (go) {
          go.style.display = "none";
          go.removeAttribute('aria-label');
        }
      }
      var fill = card.querySelector(".bar > i, .bar > span");
      if (fill) { fill.style.background = "linear-gradient(90deg," + color + ", " + color + "cc)"; fill.style.width = pct + "%"; }
      var bar = card.querySelector('.bar');
      if (bar) { bar.setAttribute('role','progressbar'); bar.setAttribute('aria-label','Progresso da trilha'); bar.setAttribute('aria-valuemin','0'); bar.setAttribute('aria-valuemax','100'); bar.setAttribute('aria-valuenow', String(pct)); }
      card.dataset.f16Done = "1";
    });
  }

  function fallbackCopy(txt, btn) {
    var ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); btn.textContent = "Copiado!"; setTimeout(function () { btn.textContent = "Copiar"; }, 1200); } catch (e) { btn.textContent = "Falhou"; }
    document.body.removeChild(ta);
  }

  function enhanceLesson() {
    var v = qs("#view"); if (!v) return;
    var hasLessonShape = !!(qs("h1.h1", v) && (qs(".genesis", v) || qs("#exerciseList", v) || qs(".card.prose", v) || qs("pre", v)) && !qs("[data-dash]", v) && !qs(".track-card", v));
    if (!hasLessonShape) { delete v.dataset.f16LessonDone; delete v.dataset.f16LessonKey; return; }
    var lesson = qs(".lesson", v) || v;
    var key = '';
    try { key = (window.currentLesson && window.currentLesson.id) ? String(window.currentLesson.id) : ''; } catch (e) {}
    if (!key) key = (qs('h1.h1', lesson)?.textContent || '').trim().slice(0, 80);
    var hasMarkers = !!qs('.f16-code-wrap, .f16-sec-label, .f16-lesson-meta', lesson);
    if (lesson.dataset.f16LessonKey === key && lesson.dataset.f16LessonDone === '1' && hasMarkers) return;

    // Polish top row / track context
    try {
      var topRow = null;
      var rows = qsa('.row', lesson);
      for (var ri = 0; ri < rows.length; ri++) {
        if ((rows[ri].textContent || '').indexOf('Voltar') >= 0) { topRow = rows[ri]; break; }
      }
      if (topRow) topRow.classList.add('f16-lesson-top');
      var curL = window.currentLesson;
      if (curL && curL.track) {
        var color = TC[curL.track] || '#64748B';
        lesson.style.setProperty('--track-color', color);
        var eyebrow = null;
        var allP = qsa('p, .eyebrow', lesson);
        for (var pi = 0; pi < allP.length; pi++) { if (allP[pi].classList && allP[pi].classList.contains('eyebrow')) { eyebrow = allP[pi]; break; } }
        if (eyebrow) eyebrow.classList.add('f16-lesson-eyebrow');
      }
    } catch (e) {}

    if (!qs('.f16-lesson-meta', lesson)) {
      var h1 = qs('h1.h1', lesson);
      var cards = qsa('.grid2 .card', lesson);
      var read = 0;
      qsa('p, li', lesson).forEach(function (n) { var t=(n.textContent||'').trim(); if(t) read += t.split(/\s+/).length; });
      var mins = Math.max(3, Math.round(read / 180));
      var chips = [];
      try {
        var cur = window.currentLesson;
        if (cur && cur.track) {
          var list = gl().filter(function(x){ return x.track === cur.track; });
          var idx = -1;
          for (var i=0;i<list.length;i++){ if (list[i].id === cur.id) { idx = i; break; } }
          var tn2 = (gc()[cur.track] && gc()[cur.track].name) ? gc()[cur.track].name : cur.track;
          if (idx >= 0 && list.length) chips.push('Aula ' + (idx+1) + ' de ' + list.length + ' · ' + tn2);
          else chips.push(tn2);
        }
      } catch (e) {}
      if (cards[0] && (cards[0].textContent||'').trim()) chips.push('Objetivo claro');
      if (cards[1] && (cards[1].textContent||'').trim()) chips.push('Pré-requisitos');
      chips.push('~' + mins + ' min de leitura');
      var exCount = qsa('#exerciseList .q', lesson).length;
      if (exCount) chips.push(exCount + ' exercícios');
      var meta = document.createElement('div');
      meta.className = 'f16-lesson-meta';
      meta.innerHTML = chips.map(function (c) { return '<span class="f16-chip">' + esc(c) + '</span>'; }).join('');
      if (h1 && h1.parentNode) h1.parentNode.insertBefore(meta, h1.nextSibling);
    }

    qsa("pre", lesson).forEach(function (pre) {
      if (pre.closest(".f16-code-wrap")) return;
      var wrap = document.createElement("div"); wrap.className = "f16-code-wrap";
      var head = document.createElement("div"); head.className = "f16-code-head"; head.innerHTML = "<span>Código</span>";
      var c = document.createElement("button"); c.type = "button"; c.className = "secondary f16-copy-btn"; c.textContent = "Copiar"; c.setAttribute('aria-label','Copiar código');
      c.addEventListener("click", function () {
        var txt = pre.innerText || pre.textContent || "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () { c.textContent = "Copiado!"; setTimeout(function () { c.textContent = "Copiar"; }, 1200); }).catch(function () { fallbackCopy(txt, c); });
        } else { fallbackCopy(txt, c); }
      });
      head.appendChild(c);
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(head);
      pre.classList.add("f16-code-pre");
      wrap.appendChild(pre);
    });

    // Copy affordance for code-like examples/callouts (additive, conservative)
    qsa(".callout", lesson).forEach(function (box) {
      if (box.querySelector('.f16-copy-btn') || box.closest('.f16-code-wrap')) return;
      var p = box.querySelector('p');
      var txt = ((p ? p.innerText : box.innerText) || '').trim();
      if (!txt || txt.length < 8 || txt.length > 600) return;
      var looksCode = /(^\$ |^#\!|#include|\bint main\b|\bprintf\(|\bdef \w+|\bclass \w+|\bSELECT\b|\bgit \w+|\bsudo \w+|\bnpm \w+|\bpip \w+|\bconsole\.log|=>|;\s*$|\{[\s\S]*\}|^\s{2,}\S)/m.test(txt)
        || ((txt.match(/\n/g) || []).length >= 1 && /[=;{}()<>]/.test(txt));
      if (!looksCode) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'secondary f16-copy-btn f16-copy-inline';
      btn.textContent = 'Copiar';
      btn.setAttribute('aria-label', 'Copiar exemplo');
      btn.addEventListener('click', function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () { btn.textContent = 'Copiado!'; setTimeout(function () { btn.textContent = 'Copiar'; }, 1200); }).catch(function () { fallbackCopy(txt, btn); });
        } else { fallbackCopy(txt, btn); }
      });
      box.appendChild(btn);
    });

    qsa("h2", lesson).forEach(function (h2) {
      var t = (h2.textContent || "").trim().toLowerCase();
      if (!t) return;
      var label = null;
      if (t.indexOf("o que voc") >= 0 || t.indexOf("objetivo") >= 0) label = "Objetivo";
      else if (t.indexOf("intui") >= 0) label = "Intuição";
      else if (t.indexOf("explica") >= 0 || t.indexOf("conceit") >= 0 || t.indexOf("por que") >= 0 || t.indexOf("contexto") >= 0) label = "Conceito";
      else if (t.indexOf("exemplo") >= 0) label = "Exemplos";
      else if (t.indexOf("erros") >= 0) label = "Atenção";
      else if (t.indexOf("mini-labor") >= 0 || t.indexOf("laborat") >= 0) label = "Prática";
      else if (t.indexOf("refer") >= 0) label = "Referência";
      else if (t.indexOf("exerc") >= 0 || t.indexOf("fixa") >= 0) label = "Exercícios";
      else if (t.indexOf("feynman") >= 0 || t.indexOf("explique") >= 0) label = "Reflexão";
      else if (t.indexOf("resumo") >= 0) label = "Resumo";
      else if (t.indexOf("na pr") >= 0 || t.indexOf("prática") >= 0 || t.indexOf("pratica") >= 0) label = "Prática";
      if (!label) return;
      var sec = h2.closest("section.genesis-step, .lesson-block, .lesson-section");
      if (sec) {
        if (sec.querySelector(".f16-sec-label")) return;
        var s = document.createElement("span"); s.className = "f16-sec-label"; s.textContent = label;
        sec.insertBefore(s, sec.firstChild);
        return;
      }
      if (h2.dataset.f16LabelDone) return;
      var s2 = document.createElement("span"); s2.className = "f16-sec-label f16-sec-label-inline"; s2.textContent = label;
      h2.parentNode.insertBefore(s2, h2);
      h2.dataset.f16LabelDone = "1";
    });

    var ctrls = qs(".lesson-controls, .lesson-actions, .f16-lesson-controls");
    if (ctrls) ctrls.classList.add("f16-lesson-controls");

    // Add next-lesson shortcut (additive) when available
    try {
      var cur = window.currentLesson;
      if (cur && cur.id && !qs('[data-f16-next-lesson]', lesson)) {
        var list = gl().filter(function (x) { return x.track === cur.track; });
        var idx = -1;
        for (var i = 0; i < list.length; i++) { if (list[i].id === cur.id) { idx = i; break; } }
        var nextL = (idx >= 0 && idx + 1 < list.length) ? list[idx + 1] : null;
        var actionsRow = null;
        var actionRows = qsa('.actions', lesson);
        if (actionRows.length) actionsRow = actionRows[actionRows.length - 1];
        if (nextL && actionRows.length && typeof window.openLesson === 'function') {
          var nextBtn = document.createElement('button');
          nextBtn.type = 'button';
          nextBtn.className = 'secondary';
          nextBtn.dataset.f16NextLesson = '1';
          nextBtn.textContent = 'Próxima aula';
          nextBtn.addEventListener('click', function () { window.openLesson(nextL.id); });
          actionsRow.appendChild(nextBtn);
        }
      }
    } catch (e) {}

    lesson.dataset.f16LessonDone = "1";
    lesson.dataset.f16LessonKey = key;
  }

  function enhance() {
    try { if (typeof bindThemeIcon === 'function') bindThemeIcon(); } catch (e) { console.error('[F16 theme]', e); }
    try { if (typeof enhanceNavIcons === 'function') enhanceNavIcons(); } catch (e) { console.error('[F16 navicons]', e); }
    try { enhanceDashboard(); } catch (e) { console.error('[F16 dash]', e); }
    try { enhanceTracks(); } catch (e) { console.error('[F16 tracks]', e); }
    try { enhanceLesson(); } catch (e) { console.error('[F16 lesson]', e); }
  }
  var raf = null;
  function schedule() { if (raf) cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { raf = null; enhance(); }); }
  window.Forge16UI = { enhance: enhance, schedule: schedule };
  document.addEventListener("DOMContentLoaded", function () {
    var v = document.getElementById("view");
    var nav = document.getElementById("nav");
    schedule();
    if (v) new MutationObserver(function () { schedule(); }).observe(v, { childList: true, subtree: true });
    if (nav) new MutationObserver(function () { schedule(); }).observe(nav, { childList: true, subtree: true });
    window.addEventListener("load", schedule);
  });
})();
