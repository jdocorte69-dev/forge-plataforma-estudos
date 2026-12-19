import fs from 'fs';
import vm from 'vm';
import path from 'path';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const html = read('index.html');
const scriptSrcs = [...html.matchAll(/<script\s+[^>]*src="([^"]+)"[^>]*>/g)].map(m => m[1]).filter(s => s.startsWith('js/'));
// also load deferred scripts (full runtime, same as app.js DEFERRED_SCRIPTS)
const appJs = read('js/app.js');
const deferred = [...appJs.matchAll(/"js\/(data-[^"]+\.js)"/g)].map(m => 'js/' + m[1]);

function loadCtx(extraScripts = []) {
  const ctx = vm.createContext({ window: {}, globalThis: {}, console, CURRICULUM: {}, LIBRARY: [], PROJECTS: [], addEventListener: () => {}, document: { addEventListener: () => {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] }, navigator: { serviceWorker: null }, location: { pathname: '/' }, localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} }, setTimeout: () => 0, clearTimeout: () => {}, fetch: () => Promise.resolve({ json: async () => ({}) }) });
  ctx.globalThis = ctx.window; ctx.window.window = ctx.window; ctx.self = ctx.window;
  const all = [...scriptSrcs, ...extraScripts];
  for (const src of all) { const f = path.join(ROOT, src); if (!fs.existsSync(f)) continue; try { vm.runInContext(read(src), ctx, { filename: src }); } catch (e) {} }
  return ctx;
}

const ctx = loadCtx(deferred); // full runtime
const cur = ctx.window.CURRICULUM || {};
let totalLessons = 0, totalExercises = 0;
for (const k of Object.keys(cur)) for (const m of (cur[k].modules || [])) for (const l of (m.lessons || [])) { totalLessons++; totalExercises += (l.exercises ? l.exercises.length : 0); }
const tracks = Object.keys(cur).length;

const linux = cur.linux;
if (!linux) { console.error('FAIL: CURRICULUM.linux missing'); process.exit(1); }
const lessons = [];
for (const m of linux.modules) for (const l of m.lessons) lessons.push({ mod: m.name, l });

const required = ['derivation','workedExamples','recallQuestions','masteryCriteria','tags','estimatedEffort','tdahTips','mustKnowCommands','pitfalls'];
let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; console.log('PASS:', name); } else { fail++; console.log('FAIL:', name); } }

ok('linux track exists', !!linux);
const baseLessons = [];
for (const m of linux.modules.slice(0,4)) for (const l of m.lessons) baseLessons.push(l);
const advancedLessons = [];
for (const m of linux.modules.slice(4)) for (const l of m.lessons) advancedLessons.push(l);
ok('linux module count == 8 (base+advanced)', linux.modules.length === 8);
ok('linux base lessons == 14', baseLessons.length === 14);
ok('linux advanced lessons == 20', advancedLessons.length === 20);
ok('linux total lessons == 34 (34/34 fechado)', lessons.length === 34);
ok('total tracks == 13 (full runtime, no track added/removed)', tracks === 13);
ok('total lessons == 563 (full runtime, no lesson added/removed)', totalLessons === 563);
ok('total exercises == 5630 (full runtime, no exercise lost)', totalExercises === 5630);

for (const {l} of lessons) {
  const title = l.title;
  ok(`[${title}] has title`, typeof title === 'string' && title.length > 0);
  ok(`[${title}] has objective`, typeof l.objective === 'string' && l.objective.length > 5);
  ok(`[${title}] has 5 definitions`, Array.isArray(l.definitions) && l.definitions.length === 5);
  ok(`[${title}] has 10 exercises`, Array.isArray(l.exercises) && l.exercises.length === 10);
  for (const k of required) {
    const v = l[k];
    const good = Array.isArray(v) ? v.length > 0 : (typeof v === 'number' ? v > 0 : typeof v === 'string' && v.trim().length > 10);
    ok(`[${title}] ${k} present`, good);
  }
  const forbidden = Object.keys(l).filter(k => k.startsWith('forge.study'));
  ok(`[${title}] no forge.study* keys in lesson`, forbidden.length === 0);
}

const sw = read('sw.js'); const v = (sw.match(/const VERSION = "(forge-v\d+)"/)||[])[1]; ok(`sw.js version is ${v}`, /^forge-v\d+$/.test(v));
ok('index.html loads data-linux.js', html.includes('js/data-linux.js'));
ok('docs/fontes/linux.md exists', fs.existsSync(path.join(ROOT,'docs/fontes/linux.md')));
ok('docs/fontes/linux.md mentions sources', read('docs/fontes/linux.md').includes('man7.org'));

console.log(`\nRESULT: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
