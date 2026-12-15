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
    var v = qs("#view"); if (!v || qs(".f16-home-grid", v)) return;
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

    var g = document.createElement("div");
    g.className = "f16-home-grid";
    g.innerHTML =
      '<section class="f16-home-card" aria-label="Meta de hoje"><h2><svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l2 2"/></svg>Meta de hoje</h2><div class="f16-stat-row"><div class="big">' + tg.done + '<span class="muted" style="font-size:.9rem;font-weight:600"> / ' + tg.goal + ' min</span></div></div><div class="f16-muted-line">Sessões curtas contam. O importante é voltar.</div><div class="f16-actions"><button class="secondary" type="button" onclick="ForgeNav.go(\'settings\')">Ajustar meta</button></div></section>' +
      '<section class="f16-home-card" aria-label="Revisões de hoje"><h2><svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 7v5l3 3"/></svg>Revisões de hoje</h2><div class="big">' + d + '</div><div class="f16-muted-line">' + (d > 0 ? 'Cartões prontos para revisar agora.' : 'Nada pendente agora. Bom momento para avançar.') + '</div><div class="f16-actions"><button class="' + (d > 0 ? '' : 'secondary') + '" type="button" onclick="ForgeNav.go(\'review\')">' + (d > 0 ? 'Revisar agora' : 'Abrir revisões') + '</button></div></section>' +
      '<section class="f16-home-card" aria-label="Sequência"><h2><svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>Sequência</h2><div class="big">' + streak + ' <span class="muted" style="font-size:.9rem;font-weight:600">dia' + (streak === 1 ? '' : 's') + '</span></div><div class="f16-muted-line">' + (streak > 0 ? 'Voltar todo dia constrói domínio.' : 'Comece hoje com uma aula curta.') + '</div><div class="f16-actions"><button class="secondary" type="button" onclick="ForgeNav.go(\'tracks\')">Ver trilhas</button></div></section>';

    var anchor = qs("#f7HubRoot", v) || hero;
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(g, anchor.nextSibling);

    var doneEl = qs('[data-dash="done"]', v);
    var doneN = doneEl ? (parseInt(doneEl.textContent, 10) || 0) : (s.done || []).length;
    if (doneN === 0 && !qs(".f16-start-here", v)) {
      var st = document.createElement("div");
      st.className = "card f16-start-here";
      st.style.marginTop = "16px";
      st.innerHTML = '<h2>Comece por aqui</h2><p class="muted">Caminho simples para ganhar ritmo:</p><ol style="margin:10px 0 0;padding-left:20px;line-height:1.8"><li><strong>Escolha uma trilha</strong> (Matemática ou Linux são bons pontos de partida).</li><li><strong>Faça 1 aula curta</strong> e marque como concluída.</li><li><strong>Revise amanhã</strong> — a revisão automática cuida do momento certo.</li></ol><div class="actions" style="margin-top:14px"><button type="button" onclick="ForgeNav.go(\'choose\')">Escolher minha aula</button><button type="button" class="secondary" onclick="ForgeNav.go(\'tracks\')">Ver trilhas</button></div>';
      g.parentNode.insertBefore(st, g.nextSibling);
    }
  }

  function enhanceTracks() {
    var v = qs("#view"); if (!v) return;
    qsa(".track-card").forEach(function (card) {
      if (card.dataset.f16Done) return;
      var id = card.getAttribute("data-track") || "";
      var btn = card.querySelector('button[onclick*="openTrack("]') || card.querySelector('button');
      if (!id && btn) {
        var m = (btn.getAttribute("onclick") || "").match(/openTrack\('([^']+)'\)/);
        if (m) id = m[1];
      }
      if (!id) return;
      var t = gc()[id] || {}, color = TC[id] || "#64748B";
      card.style.setProperty("--track-color", color);
      card.dataset.f16Done = "1";
      var total = tc(id), doneN = dc(id), pct = tp(id), n = nl(id);
      var h3 = card.querySelector("h3");
      if (h3 && !card.querySelector(".f16-track-icon")) {
        var iconEl = document.createElement("span");
        iconEl.className = "f16-track-icon";
        iconEl.textContent = (t.icon || (t.name || id).charAt(0) || "•");
        h3.insertBefore(iconEl, h3.firstChild);
      }
      if (!card.querySelector(".f16-meta")) {
        var meta = document.createElement("div");
        meta.className = "f16-meta";
        var aulaWord = total === 1 ? 'aula' : 'aulas';
        meta.innerHTML = '<span><strong>' + doneN + '</strong>/' + total + ' ' + aulaWord + '</span><span>' + pct + '% concluído</span>' + (n ? '<span>Próxima: ' + esc(n.title).slice(0, 40) + (n.title.length > 40 ? '…' : '') + '</span>' : (total > 0 ? '<span>Trilha concluída</span>' : '<span>Em breve</span>'));
        var bar = card.querySelector(".bar");
        if (bar) card.insertBefore(meta, bar); else card.appendChild(meta);
      }
      var actions = card.querySelector(".f16-card-actions");
      if (!actions && btn) {
        actions = document.createElement("div");
        actions.className = "f16-card-actions";
        if (btn.parentNode) btn.parentNode.insertBefore(actions, btn);
        actions.appendChild(btn);
        btn.textContent = doneN > 0 ? "Continuar trilha" : "Começar trilha";
        if (n && typeof window.openLesson === "function") {
          var go = document.createElement("button");
          go.className = "secondary"; go.type = "button"; go.textContent = "Ir para próxima aula";
          go.onclick = function () { window.openLesson(n.id); };
          actions.appendChild(go);
        }
      } else if (btn) {
        btn.textContent = doneN > 0 ? "Continuar trilha" : "Começar trilha";
      }
      var fill = card.querySelector(".bar > i, .bar > span");
      if (fill) fill.style.background = "linear-gradient(90deg," + color + ", " + color + "cc)";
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
    var lesson = qs(".lesson", v) || v;
    if (!qs(".lesson h2", lesson) || lesson.dataset.f16LessonDone) return;

    qsa("pre", lesson).forEach(function (pre) {
      if (pre.closest(".f16-code-wrap")) return;
      var w = document.createElement("div"); w.className = "f16-code-wrap";
      var h = document.createElement("div"); h.className = "f16-code-head"; h.innerHTML = "<span>Código</span>";
      var c = document.createElement("button"); c.type = "button"; c.className = "secondary f16-copy-btn"; c.textContent = "Copiar";
      c.addEventListener("click", function () {
        var txt = pre.innerText || pre.textContent || "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () { c.textContent = "Copiado!"; setTimeout(function () { c.textContent = "Copiar"; }, 1200); }).catch(function () { fallbackCopy(txt, c); });
        } else { fallbackCopy(txt, c); }
      });
      h.appendChild(c);
      pre.parentNode.insertBefore(w, pre);
      w.appendChild(h);
      pre.classList.add("f16-code-pre");
      w.appendChild(pre);
    });

    qsa("h2", lesson).forEach(function (h2) {
      if (h2.previousElementSibling && h2.previousElementSibling.classList && h2.previousElementSibling.classList.contains("f16-section-label")) return;
      var t = (h2.textContent || "").toLowerCase();
      var label = null;
      if (t.indexOf("conceito") > -1 || t.indexOf("contexto") > -1) label = "Conceito";
      else if (t.indexOf("exemplo") > -1) label = "Exemplo";
      else if (t.indexOf("erro") > -1 || t.indexOf("aten") > -1) label = "Atenção";
      else if (t.indexOf("exerc") > -1 || t.indexOf("prát") > -1 || t.indexOf("prat") > -1) label = "Prática";
      else if (t.indexOf("resumo") > -1) label = "Resumo";
      else if (t.indexOf("ponte") > -1) label = "Conexão";
      if (label) {
        var tag = document.createElement("div");
        tag.className = "f16-section-label";
        tag.innerHTML = "<span>" + label + "</span>";
        h2.parentNode.insertBefore(tag, h2);
      }
    });

    var objH2 = qsa("h2", lesson).find(function (h) { return /aprender|objetivo/i.test(h.textContent || ""); });
    if (objH2 && !qs(".f16-learn-box", lesson)) {
      var ul = objH2.nextElementSibling;
      if (ul && ul.tagName === "UL") {
        var box = document.createElement("div");
        box.className = "f16-learn-box";
        box.innerHTML = "<h3>O que você vai aprender</h3>";
        box.appendChild(ul.cloneNode(true));
        ul.parentNode.replaceChild(box, ul);
      }
    }
    lesson.dataset.f16LessonDone = "1";
  }

  function icon(name){var m={
    sun:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a7 7 0 1 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    home:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>',
    'book-open':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>',
    map:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h6v6H3zM15 3h6v6h-6zM15 15h6v6h-6z"/><path d="M9 9l6-3M9 12l6 6"/></svg>',
    timer:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4"/></svg>',
    settings:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1 1 0 0 0 .2 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1 1 0 0 0-1.8.2 1 1 0 0 0-.2.6V21a2 2 0 0 1-4 0v-.1a1 1 0 0 0-1.8-.2 1 1 0 0 0-1.8-.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1 1 0 0 0-.2-1.8 1 1 0 0 0-.6-.2H3a2 2 0 0 1 0-4h.1a1 1 0 0 0 .2-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1 1 0 0 0 1.8-.2 1 1 0 0 0 .2-.6V3a2 2 0 0 1 4 0v.1a1 1 0 0 0 1.8.2 1 1 0 0 0 1.8.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1 1 0 0 0 .2 1.8 1 1 0 0 0 .6.2H21a2 2 0 0 1 0 4h-.1a1 1 0 0 0-.5.2z"/></svg>',
    'git-branch':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><path d="M6 8v8M18 8a4 4 0 0 1-4 4H8"/></svg>',
    'shield-check':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 20 6v6c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V6z"/><path d="m9 12 2 2 4-5"/></svg>',
    calculator:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h2M14 11h2M8 15h2M14 15h2"/></svg>',
    type:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7V4h16v3M9 20h6M12 4v16"/></svg>',
    'graduation-cap':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m22 10-10-5L2 10l10 5z"/><path d="M6 12v5c0 1.1 2.7 2 6 2s6-.9 6-2v-5"/></svg>',
    lightbulb:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21h6M10 17h4v4h-4z"/><path d="M12 3a6 6 0 0 0-4 10c.7.7 1 1.3 1 2v2h6v-2c0-.7.3-1.3 1-2a6 6 0 0 0-4-10z"/></svg>',
    calendar:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
    'rotate-ccw':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 7v5l3 3"/></svg>',
    flask:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6"/><path d="M10 9V3h4v6l5 8a2 2 0 0 1-1.7 3H6.7A2 2 0 0 1 5 17z"/></svg>',
    atom:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="9" ry="4"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(120 12 12)"/></svg>',
    lock:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 1 1 8 0v4"/></svg>',
    'layout-grid':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>',
    brain:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M12 5v13"/></svg>',
    'pen-tool':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="m2 2 7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>',
    'message-circle':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
    bug:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 2 1.88 1.88M14.12 3.88 16 2M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9M6.53 9C4.6 8.8 3 7.1 3 5M6 13H2M6 17H3M20.97 5c0 2.1-1.6 3.8-3.53 4M22 13h-4M21 17h-3"/></svg>',
    'folder-code':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/><path d="m10 10-2 2 2 2M14 14l2-2-2-2"/></svg>',
    briefcase:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    'search-bug':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6M11 8v6"/></svg>',
    mic:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/></svg>',
    award:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="5"/><path d="m8.21 13.89-1.42 7.11 5.21-3 5.21 3-1.42-7.11"/></svg>',
    'clipboard-check':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg>',
    'scroll-text':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 12h-5M15 8h-5M19 17V5a2 2 0 0 0-2-2H4"/><path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2"/></svg>',
    'help-circle':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>',
    'list-checks':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m3 17 2 2 4-4M3 7l2 2 4-4M13 6h8M13 12h8M13 18h8"/></svg>',
    library:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m16 6 4 14M12 6v14M8 8v12M4 4v16"/></svg>',
    'book-marked':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2v8l3-3 3 3V2"/><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/></svg>',
    'file-text':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8"/></svg>',
    notebook:'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h4M2 10h4M2 14h4M2 18h4"/><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M16 2v20"/></svg>',
    'play-circle':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z"/></svg>',
    'book-a':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="m8 13 4-7 4 7M9.1 11h5.7"/></svg>',
    'external-link':'<svg class="f16-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/></svg>'
  }; return m[name]||m['book-open']||'';}
  function pageMeta(page){ var labels = {
    dashboard:['home','Painel geral'], choose:['book-open','Escolher minha aula'], adaptive:['brain','Aprendizado adaptativo'], tracks:['map','Trilhas e aulas'], focus:['timer','Modo foco'],
    plan:['calendar','Meu plano'], lab:['flask','Laboratórios'], review:['rotate-ccw','Revisão espaçada'], mistakes:['bug','Caderno de erros'], feynman:['message-circle','Técnica Feynman'], study:['lightbulb','Aprenda a estudar'],
    porque:['help-circle','O Porquê de Tudo'], protocol:['list-checks','Protocolo de estudo'], domain:['shield-check','Mapa de domínio'], oral:['mic','Prova oral'], bugs:['search-bug','Caça-bugs'], crypto:['lock','Laboratório crypto'],
    library:['library','Biblioteca unificada'], richlib:['book-marked','Biblioteca rica'], books:['file-text','Livros em PDF'], summaries:['notebook','Livros & Resumos'], glossary:['book-a','Glossário'], projects:['folder-code','Projetos integradores'],
    catalog:['layout-grid','Catálogo de labs'], settings:['settings','Progresso e backup'], graph:['git-branch','Grafo de conhecimento'], studio:['graduation-cap','Sala unificada'], labs10:['atom','Física, Química e Big-O'],
    whiteboard:['pen-tool','Quadro branco'], projects10:['briefcase','Portfólio FORGE 10'], mastery10:['award','Domínio N0-N8'], 'master-exam':['clipboard-check','Simulado Master · 50'],
    trilha13:['calculator','Trilha 13'], trilha14:['type','Trilha 14'], mental:['brain','Treino mental'], spec:['scroll-text','Método FORGE · N0–N8'], flix:['play-circle','Catálogo AssaadFlix']
  }; return labels[page] || ['book-open', page]; }
  function cleanLabel(s){ return String(s||'').replace(/[▦▤◉⚙⌘✦◇✎◎✧◫◈✖⚿▣◬⚒⌗⚗▧✓•→↗]/g,'').replace(/\s+/g,' ').trim(); }
  function enhanceNavIcons(){
    qsa('#nav button[data-page]').forEach(function(btn){
      var p = btn.getAttribute('data-page'); var m = pageMeta(p);
      var hasSvg = !!btn.querySelector('svg.f16-ico');
      var hasLabel = !!btn.querySelector('.f16-nav-label');
      if(hasSvg && hasLabel){
        var lbl = btn.querySelector('.f16-nav-label');
        var cleaned = cleanLabel(lbl.textContent);
        if(cleaned && cleaned !== lbl.textContent) lbl.textContent = cleaned;
        return;
      }
      btn.innerHTML = icon(m[0]) + '<span class="f16-nav-label">'+esc(m[1])+'</span>';
    });
    qsa('#nav .f8-external, #nav a.f8-external').forEach(function(a){
      var lbl = a.querySelector('.f16-nav-label');
      if(a.querySelector('svg.f16-ico') && lbl){
        var cleaned = cleanLabel(lbl.textContent);
        if(cleaned && cleaned !== lbl.textContent) lbl.textContent = cleaned || 'Foco adaptativo · app';
        return;
      }
      var txt = cleanLabel(a.textContent) || 'Foco adaptativo · app';
      a.innerHTML = icon('external-link') + '<span class="f16-nav-label">'+esc(txt)+'</span>';
    });
  }
  function syncThemeIcon(){var btn=document.getElementById('themeBtn'); if(!btn) return; var dark=(document.documentElement.getAttribute('data-theme')||'dark')==='dark'; btn.innerHTML=icon(dark?'sun':'moon');}
  function bindThemeIcon(){var btn=document.getElementById('themeBtn'); if(!btn||btn.dataset.f16Theme) return; btn.dataset.f16Theme='1'; btn.addEventListener('click', function(){ setTimeout(syncThemeIcon, 40); setTimeout(syncThemeIcon, 220); }); syncThemeIcon();}
  function enhance() { try { bindThemeIcon(); enhanceNavIcons(); enhanceDashboard(); enhanceTracks(); enhanceLesson(); } catch (e) {} }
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
