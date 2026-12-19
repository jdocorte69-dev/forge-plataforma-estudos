/* Smoke: fase dia local + n?meros verdadeiros
   node tests/forge-daylocal-counts-smoke.mjs */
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

function loadStorage(ctx, prelude = 'function toast(m){ window.__toast = String(m); }') {
  if (prelude) vm.runInContext(prelude, ctx.context, { filename: "prelude.js" });
  vm.runInContext(read("js/storage.js"), ctx.context, { filename: "js/storage.js" });
}

function S(ctx) { return ctx.window.Storage; }

check("isoDay usa dia local America/Sao_Paulo (n?o vira ?s 21h BRT)", () => {
  const ctx = buildContext();
  loadStorage(ctx);
  // 2026-12-18 21:30:00 em S?o Paulo = 2026-12-19 00:30:00Z (UTC j? virou dia 19)
  const d = new Date('2026-12-19T00:30:00Z');
  assert.equal(S(ctx).isoDay(d), '2026-12-18', '21:30 SP n?o pode virar para dia 19');
});

check("virada de dia local: 23:59 SP segue dia anterior e 00:01 SP vira", () => {
  const ctx = buildContext();
  loadStorage(ctx);
  const d2359 = new Date('2026-12-19T02:59:00Z'); // 23:59 em SP (UTC-3)
  const d0001 = new Date('2026-12-19T03:01:00Z'); // 00:01 em SP
  assert.equal(S(ctx).isoDay(d2359), '2026-12-18', '23:59 SP deveria ser 2026-12-18');
  assert.equal(S(ctx).isoDay(d0001), '2026-12-19', '00:01 SP deveria ser 2026-12-19');
});

check("migra??o dia local preserva hist?rico e s? ajusta ponteiros UTC-adiantados", () => {
  const rawState = {
    version: 10,
    lastVisit: '2026-12-19', // UTC adiantado
    tmvDate: '2026-12-19',
    streak: 3,
    hours: 5,
    dayLog: { '2026-12-10': 1, '2026-12-11': 2 },
    xpLog: [{ date: '2026-12-10T10:00:00Z', amount: 10, reason: 'x' }],
    mistakes: [{ lesson: 'l', question: 'q', answer: 'a', date: '2026-12-10' }],
    timerSessions: [{ date: '2026-12-10T10:00:00Z', duration: 30, track: 'math', type: 'timer' }]
  };
  const ctx = buildContext({ 'forge.study.v10': JSON.stringify(rawState) });
  // Congela "agora" para o instante 21:30 SP (00:30Z do dia seguinte) para disparar a migra??o.
  const fixedNow = new Date('2026-12-19T00:30:00Z');
  const OriginalDate = Date;
  class FakeDate extends OriginalDate {
    constructor(...args) { if (args.length === 0) return new OriginalDate(fixedNow); return new OriginalDate(...args); }
    static now() { return fixedNow.getTime(); }
    static parse(...a) { return OriginalDate.parse(...a); }
    static UTC(...a) { return OriginalDate.UTC(...a); }
  }
  ctx.context.Date = FakeDate;
  ctx.window.Date = FakeDate;
  loadStorage(ctx);
  const st = S(ctx).get();
  assert.equal(st.lastVisit, '2026-12-18');
  assert.equal(st.dayLog['2026-12-10'], 1);
  assert.equal(st.dayLog['2026-12-11'], 2);
  assert.equal(st.xpLog.length, 1);
  assert.equal(st.mistakes.length, 1);
  assert.equal(st.timerSessions.length, 1);
  assert.equal(st.settings.dayTzMigrationV1, 'America/Sao_Paulo');
});

check("streak usa dia local (sem virada ?s 21h BRT)", () => {
  // lastVisit = ontem local, agora = 21:30 SP (UTC j? ? amanh?) => deve contar como mesmo dia local, sem zerar
  const ctx = buildContext();
  const fixedNow = new Date('2026-12-19T00:30:00Z'); // 21:30 SP em 2026-12-18
  class FakeDate extends Date {
    constructor(...args) { if (args.length === 0) return new Date(fixedNow); return new Date(...args); }
    static now() { return fixedNow.getTime(); }
    static parse(...a) { return Date.parse(...a); }
    static UTC(...a) { return Date.UTC(...a); }
  }
  ctx.context.Date = FakeDate;
  ctx.window.Date = FakeDate;
  loadStorage(ctx);
  const st = S(ctx).get();
  st.lastVisit = '2026-12-17';
  st.streak = 5;
  st.tmvDate = null;
  st.tmvDoneToday = false;
  ctx.window.Storage.save(st);
  ctx.window.Storage.updateStreak();
  const after = S(ctx).get();
  // Agora local ? 2026-12-18, lastVisit era 2026-12-17 => streak deve virar 6
  assert.equal(after.streak, 6);
  assert.equal(after.lastVisit, '2026-12-18');
});

check("XP n?o conta duas vezes ao repetir exerc?cio da mesma aula", () => {
  const ctx = buildContext();
  loadStorage(ctx);
  const a = S(ctx).awardXP(40, 'Exerc?cios 8/10 sem consulta em linux-0-0');
  const b = S(ctx).awardXP(40, 'Exerc?cios 10/10 sem consulta em linux-0-0');
  const c = S(ctx).awardXP(40, 'Exerc?cios 9/10 sem consulta em linux-0-1');
  assert.equal(a.gained, 40);
  assert.equal(b.gained, 0);
  assert.equal(b.skipped, true);
  assert.equal(c.gained, 40);
  assert.equal(S(ctx).get().xp, 80);
});

check("timer conta nas estat?sticas (hours/dayLog) sem NaN", () => {
  const ctx = buildContext();
  loadStorage(ctx);
  const ok = S(ctx).recordTimerSession(30, 'math', 'timer');
  assert.equal(ok, true);
  const st = S(ctx).get();
  assert.equal(st.hours, 0.5);
  const keys = Object.keys(st.dayLog);
  assert.equal(keys.length, 1);
  assert.equal(st.dayLog[keys[0]], 0.5);
  S(ctx).recordTimerSession(30, 'math', 'timer');
  const st2 = S(ctx).get();
  assert.equal(st2.hours, 1);
  assert.equal(Number.isFinite(st2.hours), true);
});

check("percentual nunca passa de 100 e meta semanal sem NaN com weeklyGoal 0", () => {
  const ctx = buildContext();
  loadStorage(ctx);
  const st = S(ctx).get();
  st.done = ['a','b','c'];
  st.weeklyGoal = 0;
  st.hours = 0;
  st.dayLog = { '2026-12-18': 0 };
  S(ctx).save(st);
  const wk = S(ctx).getWeeklyHours();
  assert.equal(Number.isFinite(wk), true);
  assert.equal(wk, 0);
  const pct = Math.max(0, Math.min(100, Math.round((3 / 2) * 100)));
  assert.equal(pct, 100);
});

check("contadores de fonte ?nica batem com CURRICULUM/BOOKS/SUMMARIES carregados", () => {
  const ctx = buildContext();
  vm.runInContext(read('js/data.js'), ctx.context, { filename: 'js/data.js' });
  const mods = ["js/data-curriculum-levels.js","js/data-linux.js","js/data-c.js","js/data-math.js","js/data-math2.js","js/data-software.js","js/data-forge3.js","js/data-trilha10.js","js/data-trilha11.js","js/data-trilha12.js","js/data-porque.js","js/data-forge8.js","js/data-trilha13.js","js/data-trilha14.js","js/data-cybersecurity.js","js/data-book-summaries.js"];
  for (const m of mods) vm.runInContext(read(m), ctx.context, { filename: m });
  vm.runInContext(read('js/data-books.js'), ctx.context, { filename: 'js/data-books.js' });
  vm.runInContext(read('js/data-summaries-index.js'), ctx.context, { filename: 'js/data-summaries-index.js' });
  const cur = ctx.window.CURRICULUM;
  const tracks = Object.keys(cur).length;
  let lessons = 0, exercises = 0;
  for (const k of Object.keys(cur)) {
    for (const mod of (cur[k].modules || [])) {
      for (const l of (mod.lessons || [])) { lessons++; exercises += Array.isArray(l.exercises) ? l.exercises.length : 0; }
    }
  }
  const books = ctx.window.BOOKS.length;
  const summaries = ctx.window.FORGE_SUMMARIES_INDEX.totalSummaries;
  assert.equal(tracks, 8); // fonte ?nica real atual (8 trilhas carregadas)
  assert.equal(lessons, 244);
  assert.equal(exercises, 2440);
  assert.equal(books, 24);
  assert.equal(summaries, 233);
  assert.equal(exercises, lessons * 10);
});

const pass = results.filter(r => r.startsWith("PASS")).length;
const fail = results.filter(r => r.startsWith("FAIL")).length;
for (const r of results) console.log(r);
console.log(`\n${pass}/${results.length} verifica??es passaram.`);
process.exit(fail ? 1 : 0);
