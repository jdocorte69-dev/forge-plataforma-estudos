import fs from 'fs';
import vm from 'vm';
import path from 'path';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const html = read('index.html');
const scriptSrcs = [...html.matchAll(/<script\s+[^>]*src="([^"]+)"[^>]*>/g)].map(m => m[1]).filter(s => s.startsWith('js/'));
const appJs = read('js/app.js');
const deferred = [...appJs.matchAll(/"js\/(data-[^"]+\.js)"/g)].map(m => 'js/' + m[1]);

function loadCtx(extraScripts = []) {
  const ctx = vm.createContext({ window: {}, globalThis: {}, console, CURRICULUM: {}, LIBRARY: [], PROJECTS: [], addEventListener: () => {}, document: { addEventListener: () => {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] }, navigator: { serviceWorker: null }, location: { pathname: '/' }, localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} }, setTimeout: () => 0, clearTimeout: () => {}, fetch: () => Promise.resolve({ json: async () => ({}) }) });
  ctx.globalThis = ctx.window; ctx.window.window = ctx.window; ctx.self = ctx.window;
  const all = [...scriptSrcs, ...extraScripts];
  for (const src of all) { const f = path.join(ROOT, src); if (!fs.existsSync(f)) continue; try { vm.runInContext(read(src), ctx, { filename: src }); } catch (e) {} }
  return ctx;
}

const ctx = loadCtx(deferred);
const cur = ctx.window.CURRICULUM || {};
let totalLessons = 0, totalExercises = 0;
for (const k of Object.keys(cur)) for (const m of (cur[k].modules || [])) for (const l of (m.lessons || [])) { totalLessons++; totalExercises += (l.exercises ? l.exercises.length : 0); }
const tracks = Object.keys(cur).length;

const c = cur.c;
if (!c) { console.error('FAIL: CURRICULUM.c missing'); process.exit(1); }
const lessons = [];
for (const m of c.modules) for (const l of m.lessons) lessons.push({ mod: m.name, l });

const required = ['derivation','workedExamples','recallQuestions','masteryCriteria','tags','estimatedEffort','tdahTips','mustKnowCommands','pitfalls'];
let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; console.log('PASS:', name); } else { fail++; console.log('FAIL:', name); } }

ok('c track exists', !!c);
ok('c total lessons == 74 (denominador medido)', lessons.length === 74);
ok('total tracks == 13 (full runtime, no track added/removed)', tracks === 13);
ok('total lessons == 563 (full runtime, no lesson added/removed)', totalLessons === 563);
ok('total exercises == 5630 (full runtime, no exercise lost)', totalExercises === 5630);

for (const {l} of lessons) {
  const title = l.title;
  ok(`[${title}] has title`, typeof title === 'string' && title.length > 0);
  ok(`[${title}] has objective`, typeof l.objective === 'string' && l.objective.length > 5);
  ok(`[${title}] has definitions`, Array.isArray(l.definitions) && l.definitions.length >= 3);
  ok(`[${title}] has exercises`, Array.isArray(l.exercises) && l.exercises.length >= 1);
  for (const k of required) {
    const v = l[k];
    const good = Array.isArray(v) ? v.length > 0 : (typeof v === 'number' ? v > 0 : typeof v === 'string' && v.trim().length > 10);
    ok(`[${title}] ${k} present`, good);
  }
  const forbidden = Object.keys(l).filter(k => k.startsWith('forge.study'));
  ok(`[${title}] no forge.study* keys in lesson`, forbidden.length === 0);
}

const sw = read('sw.js'); const v = (sw.match(/const VERSION = "(forge-v\d+)"/)||[])[1]; ok(`sw.js version is ${v}`, /^forge-v\d+$/.test(v));
ok('index.html loads data-c.js', html.includes('js/data-c.js'));
ok('runtime loads data-c-advanced.js (index or deferred)', html.includes('js/data-c-advanced.js') || read('js/app.js').includes('js/data-c-advanced.js'));
ok('docs/fontes/c.md exists', fs.existsSync(path.join(ROOT,'docs/fontes/c.md')));
ok('docs/fontes/c.md mentions cppreference', read('docs/fontes/c.md').includes('cppreference'));
ok('docs/fontes/c.md mentions CERT C', read('docs/fontes/c.md').includes('CERT C'));

console.log(`\nRESULT: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
