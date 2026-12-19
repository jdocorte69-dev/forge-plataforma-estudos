import fs from 'fs';
import vm from 'vm';
import path from 'path';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const html = read('index.html');
const scriptSrcs = [...html.matchAll(/<script\s+[^>]*src="([^"]+)"[^>]*>/g)].map(m => m[1]).filter(s => s.startsWith('js/'));

function loadCtx() {
  const ctx = vm.createContext({ window: {}, globalThis: {}, console, CURRICULUM: {}, LIBRARY: [], PROJECTS: [], addEventListener: () => {}, document: { addEventListener: () => {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] }, navigator: { serviceWorker: null }, location: { pathname: '/' }, localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} }, setTimeout: () => 0, clearTimeout: () => {}, fetch: () => Promise.resolve({ json: async () => ({}) }) });
  ctx.globalThis = ctx.window; ctx.window.window = ctx.window; ctx.self = ctx.window;
  for (const src of scriptSrcs) { const f = path.join(ROOT, src); if (!fs.existsSync(f)) continue; try { vm.runInContext(read(src), ctx, { filename: src }); } catch (e) {} }
  return ctx;
}

const ctx = loadCtx();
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
ok('linux module count == 4 (base file)', linux.modules.length === 4);
ok('linux lesson count == 14 (base file)', lessons.length === 14);
ok('total tracks == 8 (no track added/removed)', tracks === 8);
ok('total lessons == 244 (no lesson added/removed)', totalLessons === 244);
ok('total exercises == 2440 (no exercise lost)', totalExercises === 2440);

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

ok('sw.js bumped to forge-v107', read('sw.js').includes('forge-v107'));
ok('index.html loads data-linux.js', html.includes('js/data-linux.js'));
ok('docs/fontes/linux.md exists', fs.existsSync(path.join(ROOT,'docs/fontes/linux.md')));
ok('docs/fontes/linux.md mentions sources', read('docs/fontes/linux.md').includes('man7.org'));

console.log(`\nRESULT: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
