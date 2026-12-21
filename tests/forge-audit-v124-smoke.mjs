import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function loadLibraryRich() {
  const code = fs.readFileSync('js/library-rich.js', 'utf8');
  const sandbox = {
    window: {}, globalThis: {}, navigator:{}, location:{},
    document: { addEventListener:()=>{}, readyState:'loading', querySelector:()=>null },
    lessons: [
      { id:'python-0-0', title:'Variáveis e tipos', objective:'Entender variáveis em Python', moduleName:'Fundamentos', track:'python', tags:['variaveis','tipos'] },
      { id:'linux-0-0', title:'O terminal e o shell', objective:'Usar terminal', moduleName:'Fundamentos do terminal', track:'linux', tags:['terminal','shell'] },
      { id:'c-0-0', title:'Tipos, variáveis e operadores', objective:'Tipos em C', moduleName:'Base', track:'c', tags:['tipos'] }
    ],
    CURRICULUM: { python:{name:'Python'}, linux:{name:'Linux'}, c:{name:'Linguagem C'} },
    LAB_CATALOG: [], PROJECTS: [], BOOKS:[], FORGE_SUMMARIES_INDEX:null,
    openModal:()=>{}, closeModal:()=>{}, openLesson:()=>{}, goPage:()=>{}, toast:()=>{},
    escHtml:(s)=>String(s)
  };
  sandbox.global = sandbox.window; sandbox.window = sandbox;
  vm.runInNewContext(code, sandbox, { filename: 'library-rich.js' });
  return sandbox.window.GlobalSearch;
}

function loadAppNav() {
  const code = fs.readFileSync('js/app.js', 'utf8');
  const sandbox = {
    window:{}, document:{getElementById:()=>null}, console, lessons: [
      {id:'a', track:'t', title:'A'},
      {id:'b', track:'t', title:'B'},
      {id:'c', track:'t2', title:'C'},
    ]
  };
  sandbox.globalThis = sandbox.window; sandbox.window=sandbox;
  const m = code.match(/function getLessonNav\(id\) \{[\s\S]*?\n\}/);
  assert.ok(m, 'getLessonNav not found');
  vm.runInNewContext(m[0], sandbox, { filename: 'app-nav.js' });
  return sandbox.getLessonNav;
}

let pass=0, fail=0;
function test(name, fn){ try{ fn(); pass++; console.log('PASS ·', name); } catch(e){ fail++; console.log('FAIL ·', name); console.log(String(e && e.stack || e).split('\n').slice(0,4).join('\n')); } }

const GS = loadLibraryRich();
test('busca: python encontra trilha/aulas', () => {
  assert.ok(GS.search('python').aulas.length >= 1);
  assert.ok(GS.search('python').modulos.length >= 1);
});
test('busca: variáveis python (AND sem acento/ordem livre)', () => {
  const r = GS.search('variáveis python');
  assert.ok(r.aulas.some(x=>x.title.toLowerCase().includes('vari')));
});
test('busca: variaveis sem acento', () => {
  const r = GS.search('variaveis');
  assert.ok(r.aulas.length >= 1);
});
test('busca: terminal encontra aula linux', () => {
  const r = GS.search('terminal');
  assert.ok(r.aulas.some(x=>/terminal/i.test(x.title)));
});
test('busca: termo inexistente retorna vazio', () => {
  const r = GS.search('zzzz_nao_existe_123');
  const total = Object.values(r).reduce((a,arr)=>a+arr.length,0);
  assert.equal(total, 0);
});

const nav = loadAppNav();
test('nav aula: primeira não tem anterior', () => {
  const r = nav('a');
  assert.equal(r.prev, null);
  assert.equal(r.next.id, 'b');
});
test('nav aula: meio tem anterior e próxima', () => {
  const r = nav('b');
  assert.equal(r.prev.id, 'a');
  assert.equal(r.next.id, 'c');
});
test('nav aula: última não tem próxima', () => {
  const r = nav('c');
  assert.equal(r.prev.id, 'b');
  assert.equal(r.next, null);
});

const app = fs.readFileSync('js/app.js', 'utf8');
test('home: usa canônico 13/563 antes do currículo completo (sem parcial)', () => {
  assert.match(app, /FORGE_CANONICAL_TOTAL_LESSONS\s*=\s*563/);
  assert.match(app, /const deferredReady\s*=\s*!!window\.__forgeReady/);
  assert.match(app, /const totalLessons\s*=\s*deferredReady\s*\?\s*lessons\.length\s*:\s*FORGE_CANONICAL_TOTAL_LESSONS/);
  assert.match(app, /const showTracks\s*=\s*deferredReady\s*\?\s*counts\.tracks\s*:\s*13/);
});
test('home: progresso por matéria mostra 13/563 em fallback e nunca parcial', () => {
  assert.match(app, /id="dashTrackProgress"/);
  assert.match(app, /data-dash="track-summary"/);
  assert.match(app, /13 matérias · \$\{doneLessons\}\/\$\{FORGE_CANONICAL_TOTAL_LESSONS\} aulas concluídas/);
  assert.match(app, /canonicalTrackCardsHTML\(\)/);
  assert.match(app, /FORGE_CANONICAL_TRACKS/);
});
test('home: refreshDashboardCounts aplica anti-regressão de contadores', () => {
  assert.match(app, /function refreshDashboardCounts\(\) \{[\s\S]*?const ready = !!window\.__forgeReady;[\s\S]*?const total = ready \? lessons\.length : FORGE_CANONICAL_TOTAL_LESSONS;[\s\S]*?setCount\('forgeCountLessons', showLessons\);[\s\S]*?13 matérias · \$\{done\}\/\$\{FORGE_CANONICAL_TOTAL_LESSONS\} aulas concluídas/);
});
test('deferred load: marca __forgeReady só no final e atualiza contadores', () => {
  assert.match(app, /refreshDashboardCounts\(\);[\s\S]*?window\.__forgeReady = true;[\s\S]*?refreshDashboardCounts\(\);[\s\S]*?resolveForgeReady\(\);/);
});
test('home contadores: Números do conteúdo usa canônico antes de ready', () => {
  assert.match(app, /id="forgeCountsTracks">\$\{showTracks\} matérias/);
  assert.match(app, /id="forgeCountLessons">\$\{totalLessons\}/);
  assert.match(app, /id="forgeCountExercises">\$\{showExercises\}/);
  assert.match(app, /id="forgeCountSummaries">\$\{showSummaries\}/);
  assert.match(app, /id="forgeCountBooks">\$\{showBooks\}/);
});
test('progresso por matéria: lista 13 matérias canônicas somando 563 quando não pronto', () => {
  const m = app.match(/FORGE_CANONICAL_TRACKS\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(m, 'FORGE_CANONICAL_TRACKS não encontrado');
  const block = m[1];
  const rows = [...block.matchAll(/\{k:'([^']+)'[^}]*?lessons:(\d+)\}/g)].map(x=>({k:x[1],n:+x[2]}));
  assert.equal(rows.length, 13, 'deve ter 13 matérias');
  const sum = rows.reduce((a,b)=>a+b.n,0);
  assert.equal(sum, 563, 'soma canônica deve ser 563');
  assert.deepEqual(rows.map(r=>r.k), ['linux','c','math','software','arch','assembly','ai','cs','mathfund','systems','networks','databases','security']);
});
test('home: card Aulas concluídas mostra /563 antes de ready', () => {
  assert.match(app, /Aulas concluídas<\/div>[\s\S]*?data-dash="total">\$\{totalLessons\}/);
  assert.match(app, /const total = ready \? lessons\.length : FORGE_CANONICAL_TOTAL_LESSONS;/);
});

console.log(`\n${pass}/${pass+fail} testes passaram.`);
process.exit(fail?1:0);
