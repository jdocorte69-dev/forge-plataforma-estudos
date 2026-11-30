/* ============================================================
   FORGE 12.0 — spec-page.js
   Interface da especificação pedagógica publicada por
   data-pedagogical-spec.js. Sem CDN, sem fetch e sem escrita no
   estado principal: checkpoints usam uma chave própria e validada.
   ============================================================ */

(function (global) {
  "use strict";

  const STORAGE_KEY = "forge.spec.checkpoints.v1";
  const esc = value => String(value == null ? "" : value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const safeUrl = value => /^https:\/\//i.test(String(value || "")) ? esc(value) : "#";
  const spec = () => global.ForgeSpec || null;

  /* Estado isolado: nunca misturar com forge.study.v10. Entradas inválidas
     são descartadas na leitura para que um dado corrompido não quebre a página. */
  function readChecks() {
    const out = { version: 1, gates: {}, labs: {}, updatedAt: 0 };
    try {
      const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return out;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1) return out;
      ["gates", "labs"].forEach(group => {
        const source = parsed[group];
        if (!source || typeof source !== "object" || Array.isArray(source)) return;
        Object.keys(source).slice(0, 64).forEach(key => {
          if (!Array.isArray(source[key])) return;
          out[group][key] = source[key].slice(0, 32).map(value => value === true);
        });
      });
      out.updatedAt = Number(parsed.updatedAt) || 0;
    } catch (e) { /* storage indisponível: a página continua somente leitura */ }
    return out;
  }

  function writeChecks(state) {
    try {
      if (global.localStorage && typeof global.localStorage.setItem === "function") {
        state.updatedAt = Date.now();
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    } catch (e) { /* cota cheia ou modo privado: sem perda funcional */ }
  }

  function checksFor(state, group, key, size) {
    const saved = state[group] && Array.isArray(state[group][key]) ? state[group][key] : [];
    return Array.from({ length: size }, (_, i) => saved[i] === true);
  }

  function head(s, kicker) {
    return `<header class="f12-head">
      <div><p class="f12-kicker">${esc(kicker)}</p>
        <h1 class="f12-title">Método FORGE · do zero ao domínio</h1>
        <p class="f12-sub">${esc(s.mission.summary)}</p>
      </div>
      <ul class="f12-stats" aria-label="Resumo da especificação">
        <li><strong>${s.counts.levels}</strong><span>níveis N0–N8</span></li>
        <li><strong>${s.counts.commands}</strong><span>comandos</span></li>
        <li><strong>${s.counts.gates}</strong><span>gates A–E</span></li>
        <li><strong>${s.counts.templates}</strong><span>templates</span></li>
      </ul>
    </header>`;
  }

  function tablist() {
    const tabs = [
      ["metodo", "Método"], ["comandos", "Comandos"], ["gates", "Gates & projetos"],
      ["labs", "Laboratórios"], ["templates", "Templates"], ["referencias", "Referências"]
    ];
    return `<div class="f12-tabs" role="tablist" aria-label="Seções do método FORGE">${tabs.map(([id, label], i) =>
      `<button type="button" role="tab" id="f12-tab-${id}" data-f12-tab="${id}"
        aria-controls="f12-panel-${id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(label)}</button>`).join("")}</div>`;
  }

  function panel(id, content) {
    return `<section class="f12-panel" id="f12-panel-${id}" role="tabpanel" aria-labelledby="f12-tab-${id}"${id === "metodo" ? "" : " hidden"}>${content}</section>`;
  }

  function methodPanel(s) {
    const principles = s.principles.map(p => `<article class="f12-card">
      <h3>${esc(p.title)}</h3><ul>${p.items.map(i => `<li>${esc(i)}</li>`).join("")}</ul></article>`).join("");
    const levels = s.levels.map(l => `<li class="f12-level"><span class="f12-level-code">${esc(l.code)}</span>
      <div><strong>${esc(l.name)}</strong><p>${esc(l.desc)}</p></div></li>`).join("");
    const rubric = s.rubric.dimensions.map(row => `<tr><th scope="row">${esc(row.name)}</th>${row.values.map((v, i) =>
      `<td><span class="f12-scale" aria-label="${i} de 4">${esc(v)}</span></td>`).join("")}</tr>`).join("");
    return `<div class="f12-stack">
      <section aria-labelledby="f12-principles"><h2 id="f12-principles">Quatro princípios</h2>
        <div class="f12-grid-2">${principles}</div></section>
      <section aria-labelledby="f12-levels"><h2 id="f12-levels">Escala de domínio</h2>
        <ul class="f12-levels">${levels}</ul>
        <p class="f12-note">${esc(s.evidenceNote)}</p>
        <div class="f12-card"><h3>Evidências aceitas</h3><ul class="f12-chips">${s.evidence.map(e => `<li>${esc(e)}</li>`).join("")}</ul></div>
      </section>
      <section aria-labelledby="f12-rubric"><h2 id="f12-rubric">Rubrica de avaliação</h2>
        <div class="f12-scroll" tabindex="0" role="region" aria-label="Rubrica de avaliação, tabela rolável"><table class="f12-table"><caption class="f12-sr-only">Dimensões avaliadas de zero a quatro</caption>
          <thead><tr><th scope="col">Dimensão</th>${s.rubric.scale.map(x => `<th scope="col">${esc(x)}</th>`).join("")}</tr></thead>
          <tbody>${rubric}</tbody></table></div>
        <p class="f12-note">${esc(s.rubric.note)}</p>
      </section>
      <section aria-labelledby="f12-deps"><h2 id="f12-deps">Ordem de ataque</h2>
        <div class="f12-card"><ol class="f12-flow">${s.dependencies.chain.map(x => `<li>${esc(x)}</li>`).join("")}</ol>
          <p class="f12-note">${esc(s.dependencies.rule)}</p></div>
      </section>
      <section aria-labelledby="f12-guard"><h2 id="f12-guard">Regras de honestidade</h2>
        <ul class="f12-card f12-list">${s.mission.guardrails.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      </section>
    </div>`;
  }

  function commandsPanel(s) {
    return `<div class="f12-stack">
      <section aria-labelledby="f12-cmd-title"><h2 id="f12-cmd-title">Vocabulário de comandos</h2>
        <p class="f12-sub">${esc(s.commandNote)}</p>
        <label class="f12-search"><span>Buscar comando</span>
          <input type="search" id="f12-cmd-search" placeholder="Ex.: REVISÃO, Feynman, Git…" autocomplete="off"></label>
        <p class="f12-note" id="f12-cmd-count" aria-live="polite">${s.counts.commands} comandos disponíveis.</p>
        <div class="f12-cmd-grid" id="f12-cmd-grid">${s.commands.map(([cmd, desc]) =>
          `<article class="f12-cmd"><code>${esc(cmd)}</code><p>${esc(desc)}</p></article>`).join("")}</div>
      </section>
    </div>`;
  }

  function gatesPanel(s, checks) {
    const strip = s.phases.map(p => `<li><span>${esc(p.code)}</span>${esc(p.name)}</li>`).join("");
    const gates = s.gates.map(g => {
      const done = checksFor(checks, "gates", g.id, g.items.length);
      const total = done.filter(Boolean).length;
      return `<article class="f12-card f12-gate">
        <div class="f12-gate-head"><h3>${esc(g.title)}</h3>
          <span class="f12-chip" data-f12-progress="${esc(g.id)}">${total}/${g.items.length} evidências</span></div>
        <ol class="f12-checklist">${g.items.map((item, i) => `<li><label>
          <input type="checkbox" data-f12-check="gates" data-f12-group="${esc(g.id)}" data-f12-index="${i}"${done[i] ? " checked" : ""}>
          <span>${esc(item)}</span></label></li>`).join("")}</ol>
      </article>`;
    }).join("");
    const projects = s.projects.map(([level, name, skills]) => `<tr>
      <th scope="row"><span class="f12-badge">${esc(level)}</span></th><td>${esc(name)}</td><td>${esc(skills)}</td></tr>`).join("");
    return `<div class="f12-stack">
      <ol class="f12-phases" aria-label="Fases A a E">${strip}</ol>
      <p class="f12-note">${esc(s.gateRule)}</p>
      <div class="f12-grid-2">${gates}</div>
      <section aria-labelledby="f12-projects"><h2 id="f12-projects">Escada de projetos</h2>
        <div class="f12-scroll" tabindex="0" role="region" aria-label="Escada de projetos, tabela rolável"><table class="f12-table"><thead><tr><th scope="col">Nível</th><th scope="col">Projeto</th><th scope="col">Competências</th></tr></thead>
          <tbody>${projects}</tbody></table></div>
        <ul class="f12-chips">${s.projectAcceptance.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      </section>
    </div>`;
  }

  function labsPanel(s, checks) {
    const groups = s.labs.map((group, gi) => {
      const done = checksFor(checks, "labs", String(gi), group.items.length);
      return `<details class="f12-lab"${gi === 0 ? " open" : ""}>
        <summary><strong>${esc(group.track)}</strong><span>${done.filter(Boolean).length}/${group.items.length} concluídos</span></summary>
        <ol>${group.items.map((item, i) => `<li><label>
          <input type="checkbox" data-f12-check="labs" data-f12-group="${gi}" data-f12-index="${i}"${done[i] ? " checked" : ""}>
          <span>${esc(item)}</span></label></li>`).join("")}</ol>
      </details>`;
    }).join("");
    const protocols = s.protocols.map(p => `<details class="f12-lab f12-protocol">
      <summary><strong>${esc(p.title)}</strong><span>protocolo</span></summary>
      <div class="f12-protocol-body">
        <h4>Antes</h4><ul>${p.before.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
        <h4>Durante</h4><ul>${p.during.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
        <h4>Depois</h4><ul>${p.after.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
        <p class="f12-note">${esc(p.note)}</p>
      </div></details>`).join("");
    return `<div class="f12-stack">
      <p class="f12-alert" role="note"><strong>Segurança:</strong> ${esc(s.labSafety)}</p>
      <section aria-labelledby="f12-labs-title"><h2 id="f12-labs-title">Laboratórios essenciais por trilha</h2>
        <div class="f12-accordion">${groups}</div></section>
      <section aria-labelledby="f12-prot-title"><h2 id="f12-prot-title">Protocolos de estudo</h2>
        <div class="f12-accordion">${protocols}</div></section>
    </div>`;
  }

  function templatesPanel(s) {
    const cards = s.templates.map(t => `<article class="f12-card f12-template">
      <div class="f12-template-head"><h3>${esc(t.title)}</h3>
        <button type="button" class="f12-copy" data-f12-copy="${esc(t.id)}" aria-label="Copiar template ${esc(t.title)}">Copiar</button></div>
      <pre id="f12-tpl-${esc(t.id)}">${esc(t.body.join("\n"))}</pre>
    </article>`).join("");
    const weekly = s.weekly.rhythms.map(([name, hours, desc]) => `<tr><th scope="row">${esc(name)}</th><td>${esc(hours)}</td><td>${esc(desc)}</td></tr>`).join("");
    const bars = s.weekly.distribution.map(([label, pct]) => `<li>
      <span>${esc(label)}</span><span class="f12-bar" aria-hidden="true"><i style="--f12-bar:${Number(pct) || 0}%"></i></span><strong>${pct}%</strong></li>`).join("");
    return `<div class="f12-stack">
      <section aria-labelledby="f12-tpl-title"><h2 id="f12-tpl-title">Modelos para o caderno</h2>
        <div class="f12-grid-2">${cards}</div></section>
      <section aria-labelledby="f12-week-title"><h2 id="f12-week-title">Plano semanal flexível</h2>
        <div class="f12-card"><ul class="f12-bars">${bars}</ul>
          <p class="f12-note">${esc(s.weekly.session)} ${esc(s.weekly.restDay)}</p></div>
        <div class="f12-scroll" tabindex="0" role="region" aria-label="Ritmos semanais, tabela rolável"><table class="f12-table"><thead><tr><th scope="col">Ritmo</th><th scope="col">Carga</th><th scope="col">Semana típica</th></tr></thead>
          <tbody>${weekly}</tbody></table></div>
        <p class="f12-alert" role="note">${esc(s.weekly.warning)}</p>
      </section>
      <section aria-labelledby="f12-anti"><h2 id="f12-anti">Checklist anti-padrões</h2>
        <ul class="f12-card f12-list">${s.antiPatterns.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      </section>
    </div>`;
  }

  function referencesPanel(s) {
    const rows = s.library.map(([area, title, use, url, level]) => `<tr>
      <th scope="row">${esc(area)}</th><td><a href="${safeUrl(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a></td>
      <td>${esc(use)}</td><td><span class="f12-badge">${esc(level)}</span></td></tr>`).join("");
    return `<div class="f12-stack">
      <section aria-labelledby="f12-lib-title"><h2 id="f12-lib-title">Fontes verificadas</h2>
        <div class="f12-scroll" tabindex="0" role="region" aria-label="Fontes verificadas, tabela rolável"><table class="f12-table"><thead><tr>
          <th scope="col">Área</th><th scope="col">Fonte</th><th scope="col">Como usar</th><th scope="col">Nível</th>
        </tr></thead><tbody>${rows}</tbody></table></div>
        <p class="f12-note">${esc(s.libraryNote)}</p>
      </section>
      <section aria-labelledby="f12-origin"><h2 id="f12-origin">Origem</h2>
        <div class="f12-card"><p>${esc(s.source)}</p>
          <p class="f12-note">O conteúdo desta página é local e funciona offline. Links externos exigem rede e não são precarregados.</p></div>
      </section>
    </div>`;
  }

  function renderPage(view) {
    if (!view || typeof view.innerHTML !== "string") return;
    const s = spec();
    if (!s) { view.innerHTML = '<p class="muted">Especificação pedagógica indisponível.</p>'; return; }
    const checks = readChecks();
    view.innerHTML = `<div class="f12-page">${head(s, "FORGE 12.0 · Especificação pedagógica")}
      ${tablist()}
      ${panel("metodo", methodPanel(s))}
      ${panel("comandos", commandsPanel(s))}
      ${panel("gates", gatesPanel(s, checks))}
      ${panel("labs", labsPanel(s, checks))}
      ${panel("templates", templatesPanel(s))}
      ${panel("referencias", referencesPanel(s))}
    </div>`;
    bind(view, s, checks);
  }

  /* Atributo booleano: `hidden="false"` ainda esconde o elemento.
     toggleAttribute cobre o DOM real; o fallback atende o DOM mínimo dos testes. */
  function setHidden(el, hide) {
    if (!el) return;
    if (typeof el.toggleAttribute === "function") el.toggleAttribute("hidden", !!hide);
    else if (typeof el.setAttribute === "function" && typeof el.removeAttribute === "function") {
      if (hide) el.setAttribute("hidden", "");
      else el.removeAttribute("hidden");
    }
    try { el.hidden = !!hide; } catch (e) { /* objeto somente leitura */ }
  }

  function bind(view, s, checks) {
    const tabs = view.querySelectorAll ? Array.from(view.querySelectorAll("[data-f12-tab]")) : [];
    const panels = view.querySelectorAll ? Array.from(view.querySelectorAll(".f12-panel")) : [];
    if (tabs.length) {
      tabs.forEach(tab => {
        if (typeof tab.addEventListener !== "function") return;
        tab.addEventListener("click", () => {
          const target = tab.getAttribute ? tab.getAttribute("data-f12-tab") : (tab.dataset && tab.dataset.f12Tab);
          tabs.forEach(t => {
            const on = t === tab;
            if (t.setAttribute) t.setAttribute("aria-selected", on ? "true" : "false");
            if (t.setAttribute) t.setAttribute("tabindex", on ? "0" : "-1");
          });
          panels.forEach(p => setHidden(p, p.id !== `f12-panel-${target}`));
        });
        tab.addEventListener("keydown", event => {
          if (!event || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
          const at = tabs.indexOf(tab);
          const next = tabs[(at + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
          if (next && typeof next.focus === "function") { next.focus(); if (typeof next.click === "function") next.click(); }
        });
      });
    }

    const search = view.querySelector ? view.querySelector("#f12-cmd-search") : null;
    if (search && typeof search.addEventListener === "function") {
      search.addEventListener("input", () => {
        const term = String(search.value || "").trim().toLocaleLowerCase("pt-BR");
        const cards = view.querySelectorAll ? Array.from(view.querySelectorAll(".f12-cmd")) : [];
        let shown = 0;
        cards.forEach(card => {
          const hit = !term || String(card.textContent || "").toLocaleLowerCase("pt-BR").includes(term);
          setHidden(card, !hit);
          if (hit) shown++;
        });
        const count = view.querySelector("#f12-cmd-count");
        if (count) count.textContent = `${shown} de ${s.counts.commands} comandos.`;
      });
    }

    const boxes = view.querySelectorAll ? Array.from(view.querySelectorAll("[data-f12-check]")) : [];
    boxes.forEach(box => {
      if (typeof box.addEventListener !== "function") return;
      box.addEventListener("change", () => {
        const groupEl = box.getAttribute ? box.getAttribute("data-f12-group") : "";
        const group = groupEl === null || groupEl === undefined ? "" : String(groupEl);
        const idx = Number(box.getAttribute ? box.getAttribute("data-f12-index") : 0);
        const kind = box.getAttribute ? box.getAttribute("data-f12-check") : "";
        if ((kind !== "gates" && kind !== "labs") || !Number.isInteger(idx) || idx < 0) return;
        if (!checks[kind]) checks[kind] = {};
        if (!Array.isArray(checks[kind][group])) checks[kind][group] = [];
        checks[kind][group][idx] = box.checked === true;
        writeChecks(checks);
        if (kind === "gates") {
          const chip = view.querySelector(`[data-f12-progress="${group}"]`);
          const gate = s.gates.find(g => g.id === group);
          if (chip && gate) {
            const done = checksFor(checks, "gates", gate.id, gate.items.length).filter(Boolean).length;
            chip.textContent = `${done}/${gate.items.length} evidências`;
          }
        } else {
          const details = box.closest ? box.closest("details") : null;
          const label = details && details.querySelector ? details.querySelector("summary span") : null;
          const count = checksFor(checks, "labs", group, s.labs[Number(group)] ? s.labs[Number(group)].items.length : 0).filter(Boolean).length;
          if (label) label.textContent = `${count}/${s.labs[Number(group)] ? s.labs[Number(group)].items.length : 0} concluídos`;
        }
      });
    });

    const copies = view.querySelectorAll ? Array.from(view.querySelectorAll("[data-f12-copy]")) : [];
    copies.forEach(button => {
      if (typeof button.addEventListener !== "function") return;
      button.addEventListener("click", () => {
        const id = button.getAttribute ? button.getAttribute("data-f12-copy") : "";
        const pre = view.querySelector(`#f12-tpl-${id}`);
        const text = pre && pre.textContent ? pre.textContent : "";
        if (!text) return;
        const done = () => { button.textContent = "Copiado"; setTimeout(() => { button.textContent = "Copiar"; }, 1400); };
        if (global.navigator && global.navigator.clipboard && typeof global.navigator.clipboard.writeText === "function") {
          global.navigator.clipboard.writeText(text).then(done).catch(() => { button.textContent = "Selecione e copie"; });
        } else {
          button.textContent = "Selecione e copie";
        }
      });
    });
  }

  global.ForgeSpecUI = { renderPage, storageKey: STORAGE_KEY, readChecks };
})(window);
