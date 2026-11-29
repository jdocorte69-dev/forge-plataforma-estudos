/* ============================================================
   FORGE 10.0 — forge10-ui.js
   Controlador aditivo das novas áreas: grafo DAG, sala de estudo
   unificada, laboratórios (Física/Química/Big-O), quadro vetorial,
   portfólio C17, painel N0–N8 e simulado Master de 50 questões.

   Regras: sem CDN, sem fetch externo, sem innerHTML com dados não
   escapados e nenhum temporizador ativo após sair da página.
   ============================================================ */

(function (global) {
  "use strict";

  const esc = value => String(value == null ? "" : value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  const store = () => (global.Storage && typeof global.Storage.get === "function" ? global.Storage.get() : null);
  const save = s => { if (global.Storage && typeof global.Storage.save === "function") global.Storage.save(s); };
  const clamp = (value, min, max) => {
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
  };

  let board = null;
  let labTimer = null;
  const studio = {
    lessonId: "",
    topic: "",
    mode: "PROFESSOR",
    note: "",
    answers: [],
    step: 0
  };

  const AREA_MAP = [
    { from: "Painel", to: "Meu aprendizado", pages: ["dashboard", "tracks", "focus", "settings"] },
    { from: "Prática guiada", to: "Sala de estudo / Laboratórios", pages: ["studio", "study", "plan", "review", "lab", "labs10"] },
    { from: "Método FORGE", to: "Avaliações & Domínio / Projetos", pages: ["porque", "protocol", "domain", "mastery10", "master-exam", "oral", "bugs", "projects10"] },
    { from: "Laboratórios", to: "Laboratórios / Projetos & Desafios", pages: ["crypto", "catalog", "projects"] },
    { from: "Biblioteca", to: "Minha Biblioteca", pages: ["library", "richlib", "books", "summaries", "flix", "glossary"] },
    { from: "Dados", to: "Meu aprendizado", pages: ["settings"] }
  ];

  function head(title, subtitle, kicker = "FORGE 10.0 · Mastery Engine") {
    return `<header class="f10-head"><div><div class="eyebrow">${esc(kicker)}</div>
      <h1 class="h1">${esc(title)}</h1><p class="sub f10-sub">${esc(subtitle)}</p></div></header>`;
  }

  function lessonOptions() {
    const src = global.MasteryEngineV10;
    const graph = global.KnowledgeGraphV10;
    const g = graph ? graph.buildFromCurriculum(global.CURRICULUM) : null;
    const ids = g ? g.topologicalOrder().order : [];
    // O <select> já nasce com a primeira aula selecionada: sincroniza o estado
    // para que "Salvar evidência" funcione sem exigir um change do usuário.
    if (!studio.lessonId && ids.length) studio.lessonId = ids[0];
    return ids.map(id => {
      const n = g.getNode(id);
      return `<option value="${esc(id)}">${esc(n.title)} · ${esc(id)}</option>`;
    }).join("");
  }

  /* ---------- Área 2: grafo DAG ---------- */

  function renderGraph(v) {
    const api = global.KnowledgeGraphV10;
    if (!api) { v.innerHTML = head("Grafo de conhecimento", "Módulo do grafo indisponível."); return; }
    const s = store() || {};
    const graph = api.buildFromCurriculum(global.CURRICULUM);
    const check = graph.validateDAG();
    const states = graph.evaluateAll(s.masteryMap || {}, s.errorLog10Cat || []);
    const order = check.order;
    const shown = order.slice(0, 160);
    const legend = Object.entries(api.STATES).map(([key, meta]) =>
      `<span><i aria-hidden="true" style="background:${esc(meta.color)}"></i>${esc(meta.label)}</span>`).join("");
    v.innerHTML = `<div class="f10-page">${head("Grafo de conhecimento",
      "Pré-requisitos explícitos e cinco estados visuais. A recomendação só aparece quando o pré-requisito tem evidência de nível ≥ 4; ciclos são sinalizados, nunca ignorados.",
      "Área 2 · Trilhas & Grafo")}
      <section class="f10-card">
        <div class="f10-row"><span class="f10-chip">Nós: ${order.length}</span>
          <span class="f10-chip">Arestas: ${graph.edges.length}</span>
          <span class="f10-chip" data-state="${check.valid ? "DOMINADO" : "LACUNA_IMPEDITIVA"}">DAG: ${check.valid ? "válido" : "ciclo detectado"}</span></div>
        <div class="f10-legend" aria-label="Legenda dos estados">${legend}</div>
        ${check.valid ? "" : `<p class="f10-small f10-muted">Ciclos: ${esc(check.cycles.slice(0, 12).join(", "))}</p>`}
      </section>
      <div class="f10-grid-2">
        <section class="f10-card" aria-labelledby="f10GraphTitle">
          <h2 id="f10GraphTitle">Ordem segura de estudo</h2>
          <ul class="f10-graph-list">${shown.map(id => {
            const node = graph.getNode(id);
            const st = states[id] || { state: "BLOQUEADO", level: 0 };
            return `<li><button type="button" class="f10-graph-node" data-state="${esc(st.state)}"
              aria-pressed="false" onclick="Forge10UI.selectNode('${esc(id)}')">
              <span aria-hidden="true">${esc(api.STATES[st.state].icon)}</span>
              <span>${esc(node.title)}<span class="f10-small f10-muted"> · ${esc(id)} · N${st.level}</span></span>
              <span class="f10-chip" data-state="${esc(st.state)}">${esc(api.STATES[st.state].label)}</span>
              </button></li>`;
          }).join("")}</ul>
          ${order.length > shown.length ? `<p class="f10-small f10-muted">Mostrando ${shown.length} de ${order.length} nós; a ordem completa está no currículo.</p>` : ""}
        </section>
        <aside class="f10-stack">
          <section class="f10-card" aria-live="polite" aria-labelledby="f10NodeTitle">
            <h2 id="f10NodeTitle">Detalhe do nó</h2>
            <div id="f10NodeDetail"><p class="f10-muted">Selecione um nó para ver conceitos, pré-requisitos e critérios de domínio.</p></div>
          </section>
          <section class="f10-card"><h2>Próximos passos</h2>
            <ol class="f10-small">${graph.getRecommendedNext(s.masteryMap || {}, s.errorLog10Cat || [], 5)
              .map(n => `<li>${esc(graph.getNode(n.id).title)}</li>`).join("") || "<li>Nenhum nó elegível no momento.</li>"}</ol>
          </section>
        </aside>
      </div></div>`;
  }

  function selectNode(id) {
    const api = global.KnowledgeGraphV10;
    if (!api) return;
    const s = store() || {};
    const graph = api.buildFromCurriculum(global.CURRICULUM);
    const meta = graph.metadataFor(id);
    const st = graph.evaluateNodeState(id, s.masteryMap || {}, s.errorLog10Cat || []);
    const detail = document.getElementById("f10NodeDetail");
    if (!detail || !meta) return;
    document.querySelectorAll(".f10-graph-node").forEach(btn => {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("onclick") === `Forge10UI.selectNode('${id}')`));
    });
    const list = (title, items) => items.length
      ? `<h3>${esc(title)}</h3><ul class="f10-small">${items.map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : "";
    detail.innerHTML = `<p><span class="f10-chip" data-state="${esc(st.state)}">${esc(api.STATES[st.state].label)}</span>
      <span class="f10-chip">N${st.level}</span></p>
      <p class="f10-small">${esc(st.reason)}</p>
      ${meta.objetivo ? `<p class="f10-small">${esc(meta.objetivo)}</p>` : ""}
      ${list("Conceitos essenciais", meta.conceitosEssenciais)}
      ${list("Pré-requisitos", meta.preRequisitos)}
      ${list("Habilidades", meta.habilidades)}
      ${list("Erros comuns", meta.errosComuns)}
      ${list("Critérios de domínio", meta.criteriosDominio)}
      <button type="button" class="secondary" onclick="Forge10UI.openStudio('${esc(id)}')">Estudar este nó →</button>`;
  }

  /* ---------- Área 3: sala de estudo unificada ---------- */

  function renderStudio(v) {
    const tutor = global.AdaptiveTutorV10;
    const mastery = global.MasteryEngineV10;
    if (!tutor || !mastery) { v.innerHTML = head("Sala de estudo", "Módulos do tutor indisponíveis."); return; }
    const modes = tutor.MODES.map(m =>
      `<option value="${esc(m)}" ${m === studio.mode ? "selected" : ""}>${esc(tutor.MODE_LABELS[m])}</option>`).join("");
    const steps = mastery.CYCLE_12.map((s, i) =>
      `<li data-current="${i === studio.step}">${i + 1}. ${esc(s)}</li>`).join("");
    v.innerHTML = `<div class="f10-page">${head("Sala de estudo unificada",
      "Aula, exemplos, tutor, exercícios, anotações, banco de fórmulas, diagrama e fila de revisão no mesmo painel — sem alternar abas.",
      "Área 3 · Sala de estudo")}
      <section class="f10-card"><ol class="f10-step-rail" aria-label="Ciclo de 12 etapas">${steps}</ol>
        <div class="f10-row" style="margin-top:.6rem">
          <label>Aula <select id="f10StudioLesson" onchange="Forge10UI.setLesson(this.value)">${lessonOptions()}</select></label>
          <label>Modo <select id="f10StudioMode" onchange="Forge10UI.setMode(this.value)">${modes}</select></label>
          <button type="button" class="secondary" onclick="Forge10UI.nextStep()">Avançar etapa →</button>
        </div>
      </section>
      <div class="f10-studio">
        <div class="f10-stack">
          <section class="f10-card" aria-labelledby="f10TutorTitle"><h2 id="f10TutorTitle">Tutor adaptativo · 10 modos</h2>
            <label>Conceito / material fornecido
              <input id="f10Topic" value="${esc(studio.topic)}" placeholder="Ex.: B+ Tree vs LSM-Tree" maxlength="160">
            </label>
            <div class="f10-row" style="margin-top:.6rem">
              <button type="button" class="primary" onclick="Forge10UI.askTutor()">Pedir orientação</button>
              <button type="button" class="secondary" onclick="Forge10UI.explainAgain()">Não entendi · outra explicação</button>
            </div>
            <div class="f10-tutor-output" id="f10TutorOut" aria-live="polite" role="status">${esc(studio.hint || "Descreva o conceito e escolha um modo. O tutor usa somente o material que você fornece.")}</div>
          </section>
          <section class="f10-card" aria-labelledby="f10NotesTitle"><h2 id="f10NotesTitle">Anotações e evidência</h2>
            <label>Explique com suas palavras (registro local)
              <textarea id="f10Notes" rows="5" maxlength="4000" placeholder="Feynman: por que funciona, onde se aplica, qual a limitação?">${esc(studio.note)}</textarea>
            </label>
            <label>Nota observada (0 a 10)
              <input id="f10Score" type="number" min="0" max="10" step="1" value="8">
            </label>
            <div class="f10-row" style="margin-top:.6rem">
              <button type="button" class="secondary" onclick="Forge10UI.saveEvidence()">Salvar evidência N0–N8</button>
              <span class="f10-small f10-muted" id="f10Evidence" aria-live="polite"></span>
            </div>
          </section>
        </div>
        <aside class="f10-stack">
          <section class="f10-card"><h2>Banco de fórmulas</h2>
            <ul class="f10-small">
              <li>SM-2+: EF′ = EF + 0,1 − (5−q)(0,08 + (5−q)·0,02)</li>
              <li>Escada de pistas: 1,00 · 0,80 · 0,60 · 0,30 · 0,00</li>
              <li>Filtro de Bloom: p ≈ (1 − e<sup>−kn/m</sup>)<sup>k</sup></li>
              <li>Capacidade B+ Tree: fan-out ≈ página / (chave + ponteiro)</li>
            </ul>
          </section>
          <section class="f10-card"><h2>Fila de revisões</h2><div id="f10ReviewQueue">${reviewQueueHTML()}</div></section>
          <section class="f10-card"><h2>Diagrama</h2>
            <p class="f10-small f10-muted">Use o quadro vetorial vinculado ao tópico para derivações e mapas.</p>
            <button type="button" class="secondary" onclick="Forge10UI.openWhiteboard()">Abrir quadro →</button>
          </section>
        </aside>
      </div></div>`;
  }

  function reviewQueueHTML() {
    const s = store() || {};
    const cards = s.sm2PlusData || {};
    const rows = Object.entries(cards).filter(([, c]) => Number(c.nextReview) > 0)
      .sort((a, b) => a[1].nextReview - b[1].nextReview).slice(0, 8);
    if (!rows.length) return '<p class="f10-small f10-muted">Nenhuma revisão agendada.</p>';
    return `<ul class="f10-small">${rows.map(([id, c]) =>
      `<li>${esc(id)} · ${esc(new Date(c.nextReview).toLocaleDateString("pt-BR"))} · ${esc(c.interval)}d</li>`).join("")}</ul>`;
  }

  function setLesson(id) {
    studio.lessonId = String(id || "");
    const graph = global.KnowledgeGraphV10;
    const node = graph && graph.buildFromCurriculum(global.CURRICULUM).getNode(studio.lessonId);
    studio.topic = node ? node.title : studio.lessonId;
    const input = document.getElementById("f10Topic");
    if (input) input.value = studio.topic;
  }
  function openStudio(id) { studio.lessonId = String(id || ""); setLesson(studio.lessonId); if (global.goToPage) global.goToPage("studio"); }
  function setMode(mode) { studio.mode = String(mode || "PROFESSOR"); }
  function nextStep() {
    const m = global.MasteryEngineV10;
    if (!m) return;
    studio.step = (studio.step + 1) % m.CYCLE_12.length;
    const el = document.querySelectorAll(".f10-step-rail li");
    el.forEach((li, i) => li.setAttribute("data-current", String(i === studio.step)));
  }
  function askTutor() {
    const input = document.getElementById("f10Topic");
    if (input) studio.topic = input.value;
    const tutor = global.AdaptiveTutorV10 && new global.AdaptiveTutorV10.AdaptiveTutor();
    const graph = global.KnowledgeGraphV10;
    const node = graph && studio.lessonId ? graph.buildFromCurriculum(global.CURRICULUM).getNode(studio.lessonId) : null;
    const topic = node ? { title: studio.topic, objective: node.objective, definitions: node.definitions } : { title: studio.topic || "este conceito" };
    const out = tutor ? tutor.run(studio.mode, topic) : null;
    studio.hint = out ? `${out.label}: ${out.prompts[0]}\n${out.prompts[1]}\n\n${out.boundary}` : "Tutor indisponível.";
    const box = document.getElementById("f10TutorOut");
    if (box) box.textContent = studio.hint;
  }
  function explainAgain() {
    const input = document.getElementById("f10Topic");
    if (input) studio.topic = input.value;
    const tutor = global.AdaptiveTutorV10 && new global.AdaptiveTutorV10.AdaptiveTutor();
    if (!tutor) return;
    tutor.setMode(studio.mode);
    const out = tutor.explainAgain({ title: studio.topic || "este conceito" });
    studio.hint = `${out.label} · tentativa ${out.attempts}\n${out.alternative.type}: ${out.alternative.text}\n${out.prompts[1]}`;
    const box = document.getElementById("f10TutorOut");
    if (box) box.textContent = studio.hint;
  }
  function saveEvidence() {
    const area = document.getElementById("f10Notes");
    if (area) studio.note = area.value;
    const m = global.MasteryEngineV10;
    const out = m && studio.lessonId ? m.saveMastery(studio.lessonId, {
      diagnosed: true, score: clamp(Number(document.getElementById("f10Score")?.value) || 8, 0, 10),
      feynman: studio.note, hintLevel: 0, attempts: 1
    }) : null;
    const label = document.getElementById("f10Evidence");
    if (label) label.textContent = out ? `Evidência registrada: ${out.label} · ${new Date(out.updatedAt).toLocaleString("pt-BR")}` : "Escolha uma aula antes de salvar.";
  }

  /* ---------- Área 4: laboratórios aditivos ---------- */

  let labTab10 = "fisica";
  function setLabTab(tab) { labTab10 = String(tab || "fisica"); renderLabs(document.getElementById("view")); }
  function stopLabs() { if (labTimer) { clearInterval(labTimer); labTimer = null; } }

  function physicsLab() {
    return `<div class="f10-grid-2"><section class="f10-card"><h2>Cinemática · MRUV</h2>
      <div class="f10-row"><label>s₀ (m) <input id="f10S0" type="number" value="0" step="1"></label>
      <label>v₀ (m/s) <input id="f10V0" type="number" value="10" step="1"></label>
      <label>a (m/s²) <input id="f10A" type="number" value="-2" step="0.5"></label>
      <label>t (s) <input id="f10T" type="number" value="3" step="0.5" min="0"></label></div>
      <div class="f10-row" style="margin-top:.6rem"><button type="button" class="primary" onclick="Forge10UI.runPhysics()">Calcular</button>
      <button type="button" class="secondary" onclick="Forge10UI.setLabTab('forcas')">Ver forças</button></div>
      <p id="f10PhysicsOut" class="f10-tutor-output" aria-live="polite" role="status">s(t) = s₀ + v₀t + ½at².</p></section>
      <section class="f10-card"><h2>Amostra temporal</h2><table class="f10-lab-table"><thead><tr><th>t (s)</th><th>s (m)</th><th>v (m/s)</th></tr></thead>
      <tbody id="f10PhysicsTable"><tr><td colspan="3" class="f10-muted">Execute o cálculo.</td></tr></tbody></table></section></div>`;
  }

  function forcesLab() {
    return `<section class="f10-card"><h2>Forças e circuitos</h2>
      <p class="f10-sub">Modelo determinístico: F = m·a e R<sub>eq</sub> de resistores em série/paralelo.</p>
      <div class="f10-row"><label>m (kg) <input id="f10Mass" type="number" value="2" min="0.1" step="0.1"></label>
      <label>a (m/s²) <input id="f10Acc" type="number" value="3" step="0.5"></label>
      <label>R₁ (Ω) <input id="f10R1" type="number" value="10" min="1"></label>
      <label>R₂ (Ω) <input id="f10R2" type="number" value="20" min="1"></label></div>
      <button type="button" class="primary" style="margin-top:.6rem" onclick="Forge10UI.runForces()">Calcular</button>
      <p id="f10ForcesOut" class="f10-tutor-output" aria-live="polite" role="status"></p></section>`;
  }

  function chemistryLab() {
    const mols = {
      H2O: { name: "Água", atoms: [["O", 160, 90, 26], ["H", 115, 65, 15], ["H", 205, 65, 15]], bonds: [[0, 1], [0, 2]] },
      CO2: { name: "Dióxido de carbono", atoms: [["C", 160, 90, 24], ["O", 85, 90, 22], ["O", 235, 90, 22]], bonds: [[0, 1], [0, 2]] },
      CH4: { name: "Metano", atoms: [["C", 160, 90, 24], ["H", 95, 90, 14], ["H", 225, 90, 14], ["H", 160, 35, 14], ["H", 160, 145, 14]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] }
    };
    const mol = mols[labMol] || mols.H2O;
    const bonds = mol.bonds.map(([a, b]) => `<line x1="${mol.atoms[a][1]}" y1="${mol.atoms[a][2]}" x2="${mol.atoms[b][1]}" y2="${mol.atoms[b][2]}" stroke-width="3"/>`).join("");
    const atoms = mol.atoms.map(a => `<circle cx="${a[1]}" cy="${a[2]}" r="${a[3]}" fill="${a[0] === "O" ? "#e06060" : a[0] === "C" ? "#5a6472" : "#e8eef8"}"/>`).join("");
    const labels = mol.atoms.map(a => `<text x="${a[1]}" y="${a[2] + 4}" text-anchor="middle" font-size="12" fill="#0b0f19">${a[0]}</text>`).join("");
    return `<section class="f10-card"><h2>Estruturas moleculares</h2>
      <div class="f10-row">${Object.keys(mols).map(k => `<button type="button" class="${k === labMol ? "primary" : "secondary"}" onclick="Forge10UI.setMolecule('${k}')">${k}</button>`).join("")}</div>
      <svg class="f10-molecule" viewBox="0 0 320 180" role="img" aria-label="Modelo 2D da molécula ${esc(mol.name)}">
        <title>${esc(mol.name)}</title>${bonds}${atoms}${labels}</svg>
      <p class="f10-small f10-muted">Modelo 2D didático: ângulos e distances são ilustrativos; a geometria real é tridimensional.</p></section>`;
  }

  let labMol = "H2O";
  function setMolecule(k) { labMol = String(k || "H2O"); renderLabs(document.getElementById("view")); }

  const COMPLEXITIES = [
    { name: "O(1)", fn: () => 1 },
    { name: "O(log n)", fn: n => Math.log2(Math.max(1, n)) },
    { name: "O(n)", fn: n => n },
    { name: "O(n log n)", fn: n => n * Math.log2(Math.max(1, n)) },
    { name: "O(n²)", fn: n => n * n }
  ];
  function bigOLab() {
    const n = clamp(labN, 8, 4096);
    const values = COMPLEXITIES.map(c => ({ name: c.name, ops: Math.round(c.fn(n)) }));
    const max = Math.max(...values.map(x => x.ops));
    return `<section class="f10-card"><h2>Visualizador de complexidade Big-O</h2>
      <label>n (8 a 4096) <input id="f10N" type="number" min="8" max="4096" value="${n}" onchange="Forge10UI.setN(this.value)"></label>
      <p class="f10-small f10-muted">Operações estimadas para n = ${n} (escala logarítmica visual).</p>
      ${values.map(x => `<div class="f10-small"><div class="f10-row" style="justify-content:space-between"><span>${esc(x.name)}</span><span>${x.ops.toLocaleString("pt-BR")}</span></div>
        <span class="f10-bar" style="width:${Math.max(2, Math.round(Math.log10(1 + x.ops) / Math.log10(1 + max) * 100))}%"></span></div>`).join("")}
      <p class="f10-small">Leitura: a base da função não muda a classe; constantes e logs naturais são absorvidos pela notação.</p></section>`;
  }
  let labN = 512;
  function setN(n) { labN = clamp(n, 8, 4096); renderLabs(document.getElementById("view")); }

  function renderLabs(v) {
    const tabs = [["fisica", "Cinemática"], ["forcas", "Forças"], ["quimica", "Química"], ["bigo", "Big-O"]];
    v.innerHTML = `<div class="f10-page">${head("Laboratórios interativos · 10.0",
      "Simulações locais em JavaScript puro: Física, Química e visualização de complexidade. Nenhuma biblioteca ou rede é necessária.",
      "Área 4 · Laboratórios")}
      <div class="tabs" role="tablist" aria-label="Laboratórios 10.0">${tabs.map(([id, label]) =>
        `<button type="button" id="f10LabTab-${id}" role="tab" aria-controls="f10LabPanel" aria-selected="${id === labTab10}" class="${id === labTab10 ? "active" : ""}" onclick="Forge10UI.setLabTab('${id}')">${esc(label)}</button>`).join("")}</div>
      <div id="f10LabPanel" role="tabpanel" aria-labelledby="f10LabTab-${esc(labTab10)}">
        ${labTab10 === "fisica" ? physicsLab() : labTab10 === "forcas" ? forcesLab() : labTab10 === "quimica" ? chemistryLab() : bigOLab()}
      </div>
      </div>`;
  }

  function num(id) { return Number(document.getElementById(id)?.value) || 0; }
  function runPhysics() {
    const s0 = num("f10S0"), v0 = num("f10V0"), a = num("f10A"), t = Math.max(0, num("f10T"));
    const s = s0 + v0 * t + 0.5 * a * t * t;
    const vel = v0 + a * t;
    const out = document.getElementById("f10PhysicsOut");
    if (out) out.textContent = `s(${t}) = ${s.toFixed(2)} m · v(${t}) = ${vel.toFixed(2)} m/s`;
    const body = document.getElementById("f10PhysicsTable");
    if (body) {
      const rows = [0, t / 2, t].map(x => [x, s0 + v0 * x + 0.5 * a * x * x, v0 + a * x]);
      body.innerHTML = rows.map(r => `<tr><td>${r[0].toFixed(2)}</td><td>${r[1].toFixed(2)}</td><td>${r[2].toFixed(2)}</td></tr>`).join("");
    }
  }
  function runForces() {
    const f = num("f10Mass") * num("f10Acc");
    const r1 = Math.max(1, num("f10R1")), r2 = Math.max(1, num("f10R2"));
    const out = document.getElementById("f10ForcesOut");
    if (out) out.textContent = `F = ${f.toFixed(2)} N · R série = ${(r1 + r2).toFixed(2)} Ω · R paralelo = ${(r1 * r2 / (r1 + r2)).toFixed(2)} Ω`;
  }

  /* ---------- Área 5: quadro branco vetorial ---------- */

  function renderWhiteboard(v) {
    const api = global.WhiteboardV10;
    if (!api) { v.innerHTML = head("Quadro branco", "Módulo vetorial indisponível."); return; }
    const topics = Object.keys((store() || {}).whiteboardSnapshots || {});
    v.innerHTML = `<div class="f10-page">${head("Quadro branco vetorial",
      "Traços são vetores JSON (não DataURL): o snapshot cresce com a complexidade do desenho, não com a resolução da tela. Exportação e restauração locais.",
      "Área 5 · Treinamento & Quadro")}
      <section class="f10-card"><div class="f10-row">
        <label>Tópico <input id="f10BoardTopic" value="${esc(studio.topic || "geral")}" maxlength="160"></label>
        <label>Cor <input id="f10BoardColor" type="color" value="#38bdf8"></label>
        <label>Espessura <input id="f10BoardWidth" type="number" min="1" max="24" value="3"></label>
      </div>
      <div class="f10-tools" style="margin:.6rem 0" role="group" aria-label="Ferramentas do quadro">
        ${api.TOOLS.map((t, i) => `<button type="button" class="${i === 0 ? "primary" : "secondary"}" aria-pressed="${i === 0}" data-tool="${esc(t)}" onclick="Forge10UI.setTool('${esc(t)}',this)">${esc(t)}</button>`).join("")}
        <button type="button" class="secondary" onclick="Forge10UI.boardUndo()">Desfazer</button>
        <button type="button" class="secondary" onclick="Forge10UI.boardRedo()">Refazer</button>
        <button type="button" class="secondary" onclick="Forge10UI.boardClear()">Limpar</button>
      </div>
      <canvas id="f10Canvas" width="1200" height="700" tabindex="0" aria-label="Quadro branco vetorial. Use o ponteiro ou toque para desenhar."></canvas>
      <div class="f10-row" style="margin-top:.6rem">
        <button type="button" class="primary" onclick="Forge10UI.boardSave()">Salvar no tópico</button>
        <button type="button" class="secondary" onclick="Forge10UI.boardRestore()">Restaurar</button>
        <button type="button" class="secondary" onclick="Forge10UI.boardExport()">Exportar JSON</button>
        <span id="f10BoardStatus" class="f10-small f10-muted" aria-live="polite" role="status"></span>
      </div>
      <label style="display:block;margin-top:.6rem">Snapshots salvos
        <select id="f10BoardSaved"><option value="">— selecionar —</option>${topics.map(t => `<option value="${esc(t)}">${esc(t)}</option>`).join("")}</select></label>
      <label style="display:block;margin-top:.6rem">JSON vetorial ( somente leitura )
        <textarea id="f10BoardJson" rows="4" readonly></textarea></label>
      </section></div>`;
    stopWhiteboard();
    const canvas = document.getElementById("f10Canvas");
    board = new api.WhiteboardEngine(canvas, { topic: studio.topic || "geral" });
    const sel = document.getElementById("f10BoardSaved");
    if (sel) sel.addEventListener("change", () => {
      const input = document.getElementById("f10BoardTopic");
      if (input && sel.value) input.value = sel.value;
    });
  }
  function stopWhiteboard() { if (board && typeof board.destroy === "function") board.destroy(); board = null; }
  function boardTopic() { return document.getElementById("f10BoardTopic")?.value || "geral"; }
  function setTool(tool, btn) {
    if (!board) return;
    board.setTool(tool);
    document.querySelectorAll(".f10-tools [data-tool]").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
  }
  function boardUndo() { board?.undo(); }
  function boardRedo() { board?.redo(); }
  function boardClear() { board?.clear(); }
  function boardSave() {
    if (!board) return;
    board.setColor(document.getElementById("f10BoardColor")?.value || "#38bdf8");
    board.setWidth(document.getElementById("f10BoardWidth")?.value || 3);
    board.setTopic(boardTopic());
    const r = board.save(boardTopic());
    status(r.ok ? `Salvo: ${r.bytes} bytes em ${esc(r.topic)}` : `Falha: ${esc(r.reason)} (${r.bytes || 0} bytes)`);
  }
  function boardRestore() {
    if (!board) return;
    const ok = board.restore(boardTopic());
    status(ok ? "Snapshot restaurado." : "Nenhum snapshot para este tópico.");
  }
  function boardExport() {
    if (!board) return;
    const area = document.getElementById("f10BoardJson");
    if (area) area.value = board.exportJSON(boardTopic());
    status("JSON vetorial gerado localmente.");
  }
  function status(text) { const el = document.getElementById("f10BoardStatus"); if (el) el.textContent = text; }
  function openWhiteboard() { if (global.goToPage) global.goToPage("whiteboard"); }

  /* ---------- Área 7: painel de domínio N0–N8 ---------- */

  function renderMastery(v) {
    const m = global.MasteryEngineV10;
    if (!m) { v.innerHTML = head("Domínio N0–N8", "Motor de domínio indisponível."); return; }
    const s = store() || {};
    const entries = Object.entries(s.masteryMap || {}).sort((a, b) => b[1].level - a[1].level);
    const levels = m.MASTERY_SCALE.map((label, i) =>
      `<li data-reached="${entries.some(([, e]) => Number(e.level) === i)}">${esc(label)}</li>`).join("");
    const cats = {};
    (s.errorLog10Cat || []).forEach(e => { cats[e.category10] = (cats[e.category10] || 0) + 1; });
    v.innerHTML = `<div class="f10-page">${head("Domínio N0–N8",
      "Domínio é evidência, não XP. Cada nível exige desempenho real, explicação Feynman, autonomia sem pistas e verificação de transferência.",
      "Área 7 · Avaliações & Domínio")}
      <section class="f10-card"><h2>Escala de domínio</h2><ol class="f10-levels">${levels}</ol>
        <p class="f10-small f10-muted">Invariante: nota ≥ 8/10 e Feynman ≥ 30 caracteres. Streaks e XP nunca contam como domínio.</p></section>
      <div class="f10-grid-2">
        <section class="f10-card"><h2>Evidências por aula</h2>
          ${entries.length ? `<ul class="f10-small">${entries.slice(0, 40).map(([id, e]) =>
            `<li>${esc(id)} · <b>${esc(e.label)}</b> · nota ${esc(e.score)} · Feynman ${esc(e.feynman)}</li>`).join("")}</ul>`
            : '<p class="f10-muted">Nenhuma evidência registrada. Use a sala de estudo para diagnosticar um conceito.</p>'}</section>
        <div class="f10-stack">
          <section class="f10-card"><h2>Taxonomia de 10 erros</h2>
            <ol class="f10-small">${m.ERROR_CATEGORIES.map((c, i) =>
              `<li>${esc(c)}${cats[i + 1] ? ` · ${cats[i + 1]} registro(s)` : ""}</li>`).join("")}</ol></section>
          <section class="f10-card"><h2>Ciclo de 12 etapas</h2>
            <ol class="f10-small">${m.CYCLE_12.map(s2 => `<li>${esc(s2)}</li>`).join("")}</ol></section>
        </div>
      </div></div>`;
  }

  /* ---------- Área 7: simulado Master (50 questões) ---------- */

  function renderExam(v) {
    const exam = global.MASTER_EXAM;
    if (!exam || !Array.isArray(exam.questions) || exam.questions.length !== 50) {
      v.innerHTML = head("Simulado Master", "Banco de questões indisponível."); return;
    }
    const s = store() || {};
    const previous = s.forge10?.masterExam;
    v.innerHTML = `<div class="f10-page">${head("Simulado final integrado · 50 questões",
      "Interdisciplinar: cálculo mental, bancos de dados, sistemas distribuídos, engenharia reversa, matemática e humanidades. Gabarito comentado aparece após a correção.",
      "Área 7 · Avaliações & Domínio")}
      <section class="f10-card"><div class="f10-row">
        <span class="f10-chip">50 questões</span><span class="f10-chip">4 alternativas</span>
        ${previous ? `<span class="f10-chip" data-state="EM_ESTUDO">Último: ${esc(previous.score)}/50 · ${esc(new Date(previous.at).toLocaleDateString("pt-BR"))}</span>` : ""}
        <button type="button" class="primary" onclick="Forge10UI.gradeExam()">Corrigir simulado</button>
        <button type="button" class="secondary" onclick="Forge10UI.resetExam()">Limpar respostas</button>
      </div><p id="f10ExamScore" class="f10-small f10-muted" aria-live="polite" role="status"></p></section>
      <div class="f10-stack">${exam.questions.map((q, i) => `
        <section class="f10-question" id="f10q-${i}">
          <fieldset><legend>${i + 1}. ${esc(q.question)}</legend>
          ${q.options.map((o, j) => `<label><input type="radio" name="f10q-${i}" value="${j}">${esc(o)}</label>`).join("")}
          </fieldset>
          <div class="f10-feedback" hidden></div>
        </section>`).join("")}</div></div>`;
  }

  function gradeExam() {
    const exam = global.MASTER_EXAM;
    if (!exam) return;
    let score = 0;
    const answers = [];
    exam.questions.forEach((q, i) => {
      const checked = document.querySelector(`input[name="f10q-${i}"]:checked`);
      const given = checked ? Number(checked.value) : -1;
      const correct = given === Number(q.answer);
      answers.push(given);
      if (correct) score += 1;
      const feedback = document.querySelector(`#f10q-${i} .f10-feedback`);
      if (feedback) {
        feedback.hidden = false;
        feedback.setAttribute("data-correct", String(correct));
        feedback.innerHTML = `<b>${correct ? "Correto" : `Incorreto · gabarito: ${String.fromCharCode(65 + Number(q.answer))}`}</b><br>${esc(q.comment)}`;
      }
    });
    const label = document.getElementById("f10ExamScore");
    if (label) label.textContent = `Resultado: ${score}/50 · ${Math.round(score / 50 * 100)}%`;
    const s = store();
    if (s) {
      s.forge10 = s.forge10 && typeof s.forge10 === "object" ? s.forge10 : {};
      s.forge10.masterExam = { at: new Date().toISOString(), score, answers };
      save(s);
    }
  }
  function resetExam() { if (global.goToPage) global.goToPage("master-exam"); }

  /* ---------- Área 6: portfólio de projetos ---------- */

  const PROJECTS_10 = [
    { n: 1, title: "Calculadora Simbólica e Interpretador de Expressões", status: "Implementado", scope: "Lexer, parser recursivo, AST e derivada simbólica exata", libs: "nenhuma", dir: "projects/symbolic-calc-c17/" },
    { n: 2, title: "Alocador de Memória Dinâmica Customizado", status: "Implementado", scope: "my_malloc/my_free, first-fit, divisão e coalescência de blocos", libs: "nenhuma", dir: "projects/custom-allocator-c17/" },
    { n: 3, title: "Emulador de CPU RISC-V (RV32I) e Montador", status: "Implementado", scope: "Fetch/decode/execute, ALU, LW/SW, branches e assembler", libs: "nenhuma", dir: "projects/riscv-rv32i-c17/" },
    { n: 4, title: "Servidor HTTP/1.1 Concorrente de Alta Performance", status: "Implementado", scope: "Parser portátil + loop epoll (Linux) com Keep-Alive", libs: "nenhuma", dir: "projects/http-epoll-c17/" },
    { n: 5, title: "Cofre de Senhas CLI Criptográfico (PassVault-C)", status: "Exceção documentada", scope: "KDF + AEAD + limpeza segura de RAM (modo referência local)", libs: "Argon2id/AES-GCM externos", dir: "projects/passvault-c17/" },
    { n: 6, title: "Mini-Banco de Dados Relacional em C17", status: "Implementado", scope: "B+ Tree, WAL e paginação de 4 KB", libs: "nenhuma", dir: "projects/mini-db-c17/" },
    { n: 7, title: "Motor de Tensores e Transformer (GPT Minimalista)", status: "Exceção documentada", scope: "Autograd determinístico, self-attention e amostragem Top-K", libs: "PyTorch para verificação", dir: "projects/tensor-transformer-c17/" },
    { n: 8, title: "Caderno Digital de Síntese Filosófica e Científica", status: "Implementado", scope: "Ensaio integrador com 6 autores citados e defesa oral de 10 min", libs: "nenhuma", dir: "projects/ensaios-integradores/" }
  ];

  function renderProjects(v) {
    v.innerHTML = `<div class="f10-page">${head("Portfólio de engenharia · FORGE 10.0",
      "Os 8 projetos integradores do Volume 6, com arquitetura, critérios de aceite e suítes automatizadas. Cada diretório contém README, Makefile e testes reproduzíveis.",
      "Área 6 · Projetos & Desafios")}
      <div class="f10-grid">${PROJECTS_10.map(item => `<section class="f10-card">
        <h2>#${item.n} · ${esc(item.title)}</h2>
        <p class="f10-small f10-muted">${esc(item.scope)}</p>
        <div class="f10-row"><span class="f10-chip" data-state="${item.status === "Implementado" ? "DOMINADO" : "EM_ESTUDO"}">${esc(item.status)}</span>
        <span class="f10-chip">${esc(item.libs)}</span></div>
        <p class="f10-small f10-muted">Código: <code>${esc(item.dir)}</code></p></section>`).join("")}</div>
      <section class="f10-card"><h2>Projeto #6 · Critérios de aceite e módulos</h2>
        <ul class="f10-small">
          <li>Inserção, busca por chave e range query em O(log N).</li>
          <li>Páginas fixas de 4096 bytes; nós internos só roteiam, folhas encadeadas.</li>
          <li>WAL gravado antes da mutação da página; recuperação após uma interrupção abrupta do processo.</li>
          <li>Testes automatizados com chaves sequenciais, aleatórias e intervalos.</li>
        </ul>
        <h3>Arquitetura C17 (sem dependências)</h3>
        <pre class="f10-code" role="region" aria-label="Código C17 da estrutura B+ Tree" tabindex="0">#define PAGE_SIZE 4096
#define MAX_KEYS 50
typedef struct {
  uint32_t is_leaf;
  uint32_t num_keys;
  uint32_t keys[MAX_KEYS];
  uint32_t offsets_or_children[MAX_KEYS + 1];
  uint32_t next_leaf_page;
} BPlusNode;</pre>
        <p class="f10-small f10-muted">Validação consolidada: <code>python tests/forge_projects_validate.py</code>. O projeto #5 usa Argon2id externa (modo de referência local com AES-GCM puro); o projeto #7 usa PyTorch para verificação por referência analítica/numérica, sem reivindicar execução de PyTorch como aceite. Os arquivos <code>EXCEPTION.md</code> registram os modos locais e os pontos de integração. Nenhum dos dois é apresentado como entrega criptográfica ou de ML de produção.</p>
      </section></div>`;
  }

  const api = {
    AREA_MAP, PROJECTS_10,
    renderGraph, selectNode, renderStudio, setLesson, openStudio, setMode, nextStep, askTutor, explainAgain, saveEvidence,
    renderLabs, setLabTab, setMolecule, setN, runPhysics, runForces, stopLabs,
    renderWhiteboard, stopWhiteboard, setTool, boardUndo, boardRedo, boardClear, boardSave, boardRestore, boardExport, openWhiteboard,
    renderMastery, renderExam, gradeExam, resetExam, renderProjects
  };
  global.Forge10UI = api;
})(typeof window !== "undefined" ? window : globalThis);
