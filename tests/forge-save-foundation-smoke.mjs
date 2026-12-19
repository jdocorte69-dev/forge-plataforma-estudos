/* Smoke: funda??o de dados / salvamento (fase)
   node tests/forge-save-foundation-smoke.mjs */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";

const ROOT = path.resolve(process.cwd());
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");
const results = [];
function check(name, fn) {
  try { fn(); results.push(`PASS ? ${name}`); }
  catch (err) { results.push(`FAIL ? ${name} ? ${err.message}`); process.exitCode = 1; }
}
async function checkAsync(name, fn) {
  try { await fn(); results.push(`PASS ? ${name}`); }
  catch (err) { results.push(`FAIL ? ${name} ? ${err.message}`); process.exitCode = 1; }
}

function makeElement(id) {
  const children = new Map();
  return {
    id, value: "", innerHTML: "", checked: false, textContent: "", dataset: {}, style: {},
    classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } },
    setAttribute() {}, removeAttribute() {}, addEventListener() {}, dispatchEvent() {},
    scrollIntoView() {}, focus() {},
    insertAdjacentHTML(position, html) {
      if (position === "beforeend") this.innerHTML += html;
      else if (position === "afterbegin") this.innerHTML = html + this.innerHTML;
      else this.innerHTML = html;
    },
    querySelector(selector) { if (!children.has(selector)) children.set(selector, makeElement(selector)); return children.get(selector); },
    querySelectorAll() { return []; }
  };
}

function buildContext(seed) {
  const store = new Map(Object.entries(seed || {}));
  const elements = new Map();
  function getElementById(id) { if (!elements.has(id)) elements.set(id, makeElement(id)); return elements.get(id); }
  const localStorage = {
    getItem(k) { return store.has(k) ? store.get(k) : null; },
    setItem(k, v) { store.set(k, String(v)); },
    removeItem(k) { store.delete(k); },
    clear() { store.clear(); },
    key(i) { return [...store.keys()][i] ?? null; },
    get length() { return store.size; }
  };
  const window = {
    document: null, localStorage, location: { protocol: "http:" },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    addEventListener() {}, dispatchEvent() {}, scrollTo() {}, setTimeout, clearTimeout,
    crypto: { randomUUID: () => "test-uuid" }, __toast: null
  };
  const document = {
    getElementById, querySelector: (s) => getElementById(s.replace("#", "")), querySelectorAll: () => [],
    createElement: (tag) => makeElement(tag), body: makeElement("body"),
    documentElement: { dataset: {}, style: {}, classList: { toggle() {}, add() {}, remove() {} } },
    addEventListener() {}
  };
  window.document = document;
  const context = vm.createContext({
    window, document, localStorage, console,
    URL: { createObjectURL: () => "blob:test", revokeObjectURL() {} },
    Blob: globalThis.Blob,
    FileReader: class { readAsText(file) { this.result = file.content; this.onload(); } },
    setTimeout, clearTimeout, Date, Math, JSON, crypto: window.crypto, HTMLElement: function () {}
  });
  context.globalThis = context.window;
  context.window.window = context.window;
  return { context, window, storage: store, getElementById };
}

function loadStorage(ctx, prelude = "") {
  if (prelude) vm.runInContext(prelude, ctx.context, { filename: "prelude.js" });
  vm.runInContext(read("js/storage.js"), ctx.context, { filename: "js/storage.js" });
}

/* 1) Migra??o segura: JSON corrompido n?o derruba app; backup preservado; fallback seguro */
check("migra??o segura: JSON corrompido n?o derruba o app e preserva backup", () => {
  const corrupt = "{isso nao e json valido";
  const ctx = buildContext({ "forge.study.v10": corrupt });
  loadStorage(ctx, 'function toast(m){ window.__toast = String(m); }');
  const st = ctx.window.Storage.get();
  assert.ok(st && typeof st === "object", "estado ausente");
  assert.equal(st.version, 10, "fallback deveria abrir estado v10 seguro");
  assert.ok(Array.isArray(st.done), "estado fallback deve ser seguro");
  const keys = [...ctx.storage.keys()];
  const corruptBackups = keys.filter(k => k.startsWith("forge.study.corrupt."));
  assert.ok(corruptBackups.length >= 1, "backup do corrompido ausente");
  const backup = JSON.parse(ctx.storage.get(corruptBackups[0]));
  assert.equal(backup.raw, corrupt, "raw original n?o preservado");
  assert.match(String(ctx.window.__toast || ""), /backup|problema|dados salvos/i);
});

/* 2) Migra??o segura: falha de migra??o preserva original e cai em fallback sem quebrar */
check("migra??o segura: falha de migra??o preserva original e n?o derruba", () => {
  const original = { version: 4, userId: "u_bad", done: ["aula-x"], forge4: { sourceChecksum: "00000000" } };
  const raw = JSON.stringify(original);
  const ctx = buildContext({ "forge.study.v4": raw });
  loadStorage(ctx, 'function toast(m){ window.__toast = String(m); }');
  const st = ctx.window.Storage.get();
  assert.ok(st && typeof st === "object", "app quebrou");
  assert.equal(ctx.storage.get("forge.study.v4"), raw, "payload original v4 foi alterado");
  const backups = [...ctx.storage.keys()].filter(k => k.startsWith("forge.study.corrupt.") || k.startsWith("forge.study.v4.bak_") || k === "forge.study.v2.lastBackup");
  assert.ok(backups.length >= 1, "nenhum backup preservado");
  assert.ok(Array.isArray(st.done), "estado fallback inv?lido");
  assert.ok(st.done.includes("aula-x"), "progresso do original deveria ser preservado no fallback normalizado");
  assert.match(String(ctx.window.__toast || ""), /migra|backup|seguran?a|preservad/i);
});

/* 3) Import inv?lido n?o quebra estado bom */
await checkAsync("import inv?lido n?o altera estado bom existente", async () => {
  const ctx = buildContext();
  loadStorage(ctx, 'function toast(m){ window.__toast = String(m); }');
  const S = ctx.window.Storage;
  S.get();
  S.markLessonDone("linux-0-0");
  S.markLessonDone("linux-0-1");
  S.awardXP(99, "teste");
  S.save();
  const beforeRaw = ctx.storage.get("forge.study.v10");
  const before = JSON.parse(beforeRaw);
  const bads = [
    { content: "not json" },
    { content: JSON.stringify({ nope: true }) },
    { content: JSON.stringify({ version: 10, state: { done: "errado" } }) },
    { content: JSON.stringify({ version: 10, state: { done: [], xpLog: {} } }) },
  ];
  for (const bad of bads) {
    let err = null;
    try { await S.import(bad); } catch (e) { err = e; }
    assert.ok(err, "import inv?lido deveria falhar");
    const afterRaw = ctx.storage.get("forge.study.v10");
    const after = JSON.parse(afterRaw);
    assert.equal(JSON.stringify(after.done), JSON.stringify(["linux-0-0","linux-0-1"]), "done foi alterado por import inv?lido");
    assert.equal(after.xp, 99, "xp foi alterado por import inv?lido");
    assert.equal(after.version, 10);
  }
  const mem = S.get();
  assert.equal(JSON.stringify(mem.done), JSON.stringify(["linux-0-0","linux-0-1"]));
  assert.equal(mem.xp, 99);
});

/* 4) Import v?lido restaura tudo e prova com contadores antes/depois */
await checkAsync("import v?lido restaura e retorna contadores antes/depois", async () => {
  const ctx = buildContext();
  loadStorage(ctx, 'function toast(m){ window.__toast = String(m); }');
  const S = ctx.window.Storage;
  S.get();
  S.markLessonDone("a-0-0");
  S.save();
  const payload = {
    version: 10,
    state: {
      version: 10,
      done: ["x-1", "x-2", "x-3"],
      declared: ["y-1"],
      mistakes: [{ lesson: "l", question: "q", answer: "a", date: "2026-01-01" }],
      cards: { "c1": { interval: 1, repetition: 1, efactor: 2.5, next_review: 0 } },
      xp: 321,
      hours: 2,
      streak: 4
    }
  };
  const res = await S.import({ content: JSON.stringify(payload) });
  assert.equal(res.ok, true);
  assert.equal(res.before.done, 1);
  assert.equal(res.after.done, 3);
  assert.equal(res.after.xp, 321);
  assert.equal(res.after.mistakes, 1);
  assert.equal(res.after.cards, 1);
  const st = S.get();
  assert.deepStrictEqual(st.done, ["x-1", "x-2", "x-3"]);
  assert.equal(st.xp, 321);
  assert.equal(st.streak, 4);
  assert.equal(st.mistakes.length, 1);
  assert.ok(ctx.storage.get("forge.study.v10").includes('"x-3"'));
});

/* 5) Multi-aba: save mescla com estado remoto mais novo sem perder progresso local */
check("multi-aba: save mescla estado remoto e preserva progresso de ambas abas", () => {
  const base = buildContext();
  loadStorage(base);
  const A = base.window.Storage;
  A.get();
  A.markLessonDone("lesson-a");
  A.awardXP(10, "a");
  A.save();

  const shared = {};
  for (const k of base.storage.keys()) shared[k] = base.storage.get(k);
  const tabB = buildContext(shared);
  loadStorage(tabB);
  const B = tabB.window.Storage;
  B.get();
  B.markLessonDone("lesson-b");
  B.awardXP(20, "b");
  B.save();

  for (const k of tabB.storage.keys()) base.storage.set(k, tabB.storage.get(k));

  A.markLessonDone("lesson-a2");
  A.awardXP(5, "a2");
  const ok = A.save();
  assert.equal(ok, true);
  const final = JSON.parse(base.storage.get("forge.study.v10"));
  assert.ok(final.done.includes("lesson-a"), "perdeu lesson-a");
  assert.ok(final.done.includes("lesson-a2"), "perdeu lesson-a2");
  assert.ok(final.done.includes("lesson-b"), "perdeu lesson-b (sobrescrita multi-aba)");
  assert.ok(final.xp >= 35, "xp perdido no merge");
});

/* 6) Multi-aba: handler de storage event mescla sem derrubar */
check("multi-aba: handleExternalStorageUpdate mescla remoto sem perder local", () => {
  const ctx = buildContext();
  loadStorage(ctx);
  const S = ctx.window.Storage;
  S.get();
  S.markLessonDone("local-1");
  S.save();
  const localNow = JSON.parse(ctx.storage.get("forge.study.v10"));

  const remote = JSON.parse(JSON.stringify(localNow));
  remote.done = ["local-1", "remote-1"];
  remote.xp = 500;
  remote.updated_at = Date.now() + 1000;
  const remoteRaw = JSON.stringify(remote);

  const changed = S.handleExternalStorageUpdate(remoteRaw);
  assert.equal(changed, true);
  const merged = S.get();
  assert.ok(merged.done.includes("local-1"));
  assert.ok(merged.done.includes("remote-1"));
  assert.equal(merged.xp, 500);
});

/* 7) Save status honesto */
check("indicador de salvamento: status muda para saved ap?s save confirmado", () => {
  const ctx = buildContext();
  loadStorage(ctx);
  const S = ctx.window.Storage;
  const statuses = [];
  S.onSaveStatus((s) => statuses.push(s.state));
  S.get();
  S.markLessonDone("s1");
  S.save();
  assert.ok(statuses.includes("saving"), "n?o emitiu saving");
  assert.ok(statuses.includes("saved"), "n?o emitiu saved");
  const last = S.getSaveStatus();
  assert.equal(last.state, "saved");
});

const pass = results.filter(r => r.startsWith("PASS")).length;
const fail = results.filter(r => r.startsWith("FAIL")).length;
for (const r of results) console.log(r);
console.log(`\n${pass}/${results.length} verifica??es passaram.`);
process.exit(fail ? 1 : 0);
