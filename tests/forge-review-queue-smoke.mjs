/* Smoke: fila de revis?o acion?vel (Adaptativo) ? fase atual
   node tests/forge-review-queue-smoke.mjs */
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
    setAttribute() {}, removeAttribute() {}, addEventListener() {}, dispatchEvent() {}, appendChild() {},
    scrollIntoView() {}, focus() {},
    insertAdjacentHTML(position, html) { if (position === "beforeend") this.innerHTML += html; else if (position === "afterbegin") this.innerHTML = html + this.innerHTML; else this.innerHTML = html; },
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
    crypto: { randomUUID: () => "test-uuid" }, __toast: null,
    CURRICULUM: { math: { name: 'Matem?tica', modules: [{ name: 'M1', lessons: [{ title: 'Aula M1' }] }] } },
    FLASHCARDS: {},
    lessons: []
  };
  const document = {
    getElementById, querySelector: (s) => getElementById(s.replace("#", "")), querySelectorAll: () => [],
    createElement: (tag) => makeElement(tag), body: makeElement("body"),
    documentElement: { dataset: {}, style: {}, classList: { toggle() {}, add() {}, remove() {} } },
    addEventListener() {}
  };
  window.document = document;
  const context = vm.createContext({ window, document, localStorage, console, URL: { createObjectURL: () => "blob:test", revokeObjectURL() {} }, Blob: globalThis.Blob, FileReader: class { readAsText(file) { this.result = file.content; this.onload(); } }, setTimeout, clearTimeout, Date, Math, JSON, crypto: window.crypto, HTMLElement: function () {} });
  context.globalThis = context.window;
  context.window.window = context.window;
  return { context, window, storage: store, getElementById };
}

function loadStorage(ctx, prelude = 'function toast(m){ window.__toast = String(m); }') {
  if (prelude) vm.runInContext(prelude, ctx.context, { filename: "prelude.js" });
  vm.runInContext(read("js/storage.js"), ctx.context, { filename: "js/storage.js" });
}

function S(ctx) { return ctx.window.Storage; }

check("fila do dia inclui erro vencido + revis?o de aula de hoje (dia local) e ordena por vencimento", () => {
  const ctx = buildContext();
  loadStorage(ctx);
  // fixa "hoje" local (SP) em 2026-12-18 12:00Z => 09:00 SP, dia 2026-12-18
  const fixedNow = new Date('2026-12-18T12:00:00Z');
  class FakeDate extends Date {
    constructor(...args) { if (args.length === 0) return new Date(fixedNow); return new Date(...args); }
    static now() { return fixedNow.getTime(); }
    static parse(...a) { return Date.parse(...a); }
    static UTC(...a) { return Date.UTC(...a); }
  }
  ctx.context.Date = FakeDate; ctx.window.Date = FakeDate;

  const st = S(ctx).get();
  st.mistakes = [
    { lesson: 'math-0-0', track: 'math', question: 'Q vencida', answer: 'A', date: '2026-12-10', nextReview: '2026-12-17', corrected: false, redoCount: 0 },
    { lesson: 'math-0-0', track: 'math', question: 'Q futura', answer: 'B', date: '2026-12-10', nextReview: '2026-12-25', corrected: false, redoCount: 0 }
  ];
  st.study.lessonReviews = {
    'math-0-0': { lessonId: 'math-0-0', title: 'Aula M1', track: 'math', nextReview: '2026-12-18', level: 0, reviewedCount: 0 },
    'math-0-1': { lessonId: 'math-0-1', title: 'Aula M2', track: 'math', nextReview: '2026-12-20', level: 0, reviewedCount: 0 }
  };
  S(ctx).save(st);

  const q = S(ctx).getReviewQueue(new Date());
  assert.equal(q.today, '2026-12-18');
  assert.equal(q.total, 2); // vencida + hoje; futura n?o entra
  assert.equal(q.mistakesDue, 1);
  assert.equal(q.lessonsDue, 1);
  // ordenado por vencimento: 2026-12-17 (vencida) antes de 2026-12-18 (hoje)
  assert.equal(q.items[0].kind, 'mistake');
  assert.equal(q.items[0].due, '2026-12-17');
  assert.equal(q.items[1].kind, 'lesson');
  assert.equal(q.items[1].due, '2026-12-18');
  // pr?xima data futura honesta
  assert.equal(q.nextDue, '2026-12-20');
});

check("reagendar erro: errei => +1 dia; bom => +7 dias (e persiste ap?s reload simulado)", () => {
  const seed = {};
  const ctx = buildContext(seed);
  loadStorage(ctx);
  // fixa hoje
  const fixedNow = new Date('2026-12-18T12:00:00Z');
  class FakeDate extends Date { constructor(...args) { if (args.length === 0) return new Date(fixedNow); return new Date(...args); } static now() { return fixedNow.getTime(); } static parse(...a){return Date.parse(...a);} static UTC(...a){return Date.UTC(...a);} }
  ctx.context.Date = FakeDate; ctx.window.Date = FakeDate;
  const st = S(ctx).get();
  st.mistakes = [{ lesson: 'math-0-0', track: 'math', question: 'Q1', answer: 'A', date: '2026-12-10', nextReview: '2026-12-18', corrected: false, redoCount: 0 }];
  S(ctx).save(st);
  // errei
  S(ctx).rateMistakeReview(0, 'again');
  let after = S(ctx).get();
  assert.equal(after.mistakes[0].nextReview, '2026-12-19');
  assert.equal(after.mistakes[0].corrected, false);
  // bom
  S(ctx).rateMistakeReview(0, 'good');
  after = S(ctx).get();
  assert.equal(after.mistakes[0].nextReview, '2026-12-25');
  assert.equal(after.mistakes[0].redoCount, 1);

  // "reload" simulado: novo contexto lendo o mesmo localStorage
  const ctx2 = buildContext(Object.fromEntries(ctx.storage.entries()));
  loadStorage(ctx2);
  ctx2.context.Date = FakeDate; ctx2.window.Date = FakeDate;
  const reloaded = S(ctx2).get();
  assert.equal(reloaded.mistakes[0].nextReview, '2026-12-25');
  assert.equal(reloaded.mistakes[0].redoCount, 1);
});

check("revis?o de aula: concluir agenda +1d; avaliar bom/f?cil reagenda e persiste", () => {
  const ctx = buildContext();
  loadStorage(ctx);
  const fixedNow = new Date('2026-12-18T12:00:00Z');
  class FakeDate extends Date { constructor(...args) { if (args.length === 0) return new Date(fixedNow); return new Date(...args); } static now() { return fixedNow.getTime(); } static parse(...a){return Date.parse(...a);} static UTC(...a){return Date.UTC(...a);} }
  ctx.context.Date = FakeDate; ctx.window.Date = FakeDate;

  S(ctx).scheduleLessonReview('math-0-0', { days: 1, source: 'lesson-complete' });
  let st = S(ctx).get();
  assert.equal(st.study.lessonReviews['math-0-0'].nextReview, '2026-12-19');
  assert.equal(st.study.lessonReviews['math-0-0'].level, 0);

  // marca como devido hoje para poder avaliar
  st.study.lessonReviews['math-0-0'].nextReview = '2026-12-18';
  S(ctx).save(st);
  const q = S(ctx).getReviewQueue(new Date());
  assert.equal(q.lessonsDue, 1);

  // bom => sobe n?vel e agenda +3 dias (intervalo n?vel 1)
  S(ctx).rateLessonReview('math-0-0', 'good');
  st = S(ctx).get();
  assert.equal(st.study.lessonReviews['math-0-0'].level, 1);
  assert.equal(st.study.lessonReviews['math-0-0'].nextReview, '2026-12-21');
  assert.equal(st.study.lessonReviews['math-0-0'].reviewedCount, 1);

  // f?cil => +2 n?veis
  st.study.lessonReviews['math-0-0'].nextReview = '2026-12-18';
  S(ctx).save(st);
  S(ctx).rateLessonReview('math-0-0', 'easy');
  st = S(ctx).get();
  assert.equal(st.study.lessonReviews['math-0-0'].level, 3);
  assert.equal(st.study.lessonReviews['math-0-0'].nextReview, '2027-01-01'); // +14 dias

  // persist?ncia ap?s reload
  const ctx2 = buildContext(Object.fromEntries(ctx.storage.entries()));
  loadStorage(ctx2); ctx2.context.Date = FakeDate; ctx2.window.Date = FakeDate;
  const re = S(ctx2).get();
  assert.equal(re.study.lessonReviews['math-0-0'].nextReview, '2027-01-01');
  assert.equal(re.study.lessonReviews['math-0-0'].reviewedCount, 2);
});

check("fila vazia ? honesta e mostra pr?xima data futura", () => {
  const ctx = buildContext();
  loadStorage(ctx);
  const fixedNow = new Date('2026-12-18T12:00:00Z');
  class FakeDate extends Date { constructor(...args) { if (args.length === 0) return new Date(fixedNow); return new Date(...args); } static now() { return fixedNow.getTime(); } static parse(...a){return Date.parse(...a);} static UTC(...a){return Date.UTC(...a);} }
  ctx.context.Date = FakeDate; ctx.window.Date = FakeDate;
  const st = S(ctx).get();
  st.mistakes = [{ lesson: 'm', track: 'math', question: 'futuro', answer: 'x', date: '2026-12-10', nextReview: '2026-12-25', corrected: false }];
  st.study.lessonReviews = { 'math-0-0': { lessonId: 'math-0-0', nextReview: '2026-12-22', level: 0 } };
  S(ctx).save(st);
  const q = S(ctx).getReviewQueue(new Date());
  assert.equal(q.total, 0);
  assert.equal(q.nextDue, '2026-12-22');
});

check("erro recente entra na fila do dia (addMistake => due hoje, dia local)", () => {
  const ctx = buildContext();
  loadStorage(ctx);
  const fixedNow = new Date('2026-12-18T12:00:00Z'); // 09:00 SP
  class FakeDate extends Date { constructor(...args) { if (args.length === 0) return new Date(fixedNow); return new Date(...args); } static now() { return fixedNow.getTime(); } static parse(...a){return Date.parse(...a);} static UTC(...a){return Date.UTC(...a);} }
  ctx.context.Date = FakeDate; ctx.window.Date = FakeDate;
  S(ctx).addMistake('math-0-0', 'math', 'Quanto ? 2+2?', '4');
  const q = S(ctx).getReviewQueue(new Date());
  assert.equal(q.today, '2026-12-18');
  assert.equal(q.total, 1);
  assert.equal(q.mistakesDue, 1);
  assert.equal(q.items[0].kind, 'mistake');
  assert.equal(q.items[0].due, '2026-12-18');
});

check("concluir aula agenda revis?o sem duplicar / sem resetar revis?o futura (idempotente)", () => {
  const ctx = buildContext();
  loadStorage(ctx);
  const fixedNow = new Date('2026-12-18T12:00:00Z');
  class FakeDate extends Date { constructor(...args) { if (args.length === 0) return new Date(fixedNow); return new Date(...args); } static now() { return fixedNow.getTime(); } static parse(...a){return Date.parse(...a);} static UTC(...a){return Date.UTC(...a);} }
  ctx.context.Date = FakeDate; ctx.window.Date = FakeDate;
  S(ctx).scheduleLessonReview('math-0-0', { days: 1, source: 'lesson-complete' });
  S(ctx).scheduleLessonReview('math-0-0', { days: 1, source: 'lesson-complete' });
  const st = S(ctx).get();
  assert.equal(st.study.lessonReviews['math-0-0'].nextReview, '2026-12-19');
  // j? tem revis?o futura: n?o rebaixa
  S(ctx).scheduleLessonReview('math-0-0', { days: 1, source: 'lesson-complete' });
  const st2 = S(ctx).get();
  assert.equal(st2.study.lessonReviews['math-0-0'].nextReview, '2026-12-19');
});

const pass = results.filter(r => r.startsWith("PASS")).length;
const fail = results.filter(r => r.startsWith("FAIL")).length;
for (const r of results) console.log(r);
console.log(`\n${pass}/${results.length} verifica??es passaram.`);
process.exit(fail ? 1 : 0);
