import fs from 'fs';
import vm from 'vm';
import path from 'path';
const ROOT=process.cwd();
const read=(rel)=>fs.readFileSync(path.join(ROOT,rel),'utf8');
const html=read('index.html');
const scriptSrcs=[...html.matchAll(/<script\s+[^>]*src="([^"]+)"[^>]*>/g)].map(m=>m[1]).filter(s=>s.startsWith('js/'));
const appJs=read('js/app.js');
const deferred=[...appJs.matchAll(/"js\/(data-[^"]+\.js)"/g)].map(m=>'js/'+m[1]);
const ctx=vm.createContext({window:{},globalThis:{},console,CURRICULUM:{},LIBRARY:[],PROJECTS:[],addEventListener:()=>{},document:{addEventListener:()=>{},getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[]},navigator:{serviceWorker:null},location:{pathname:'/'},localStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},setTimeout:()=>0,clearTimeout:()=>{},fetch:()=>Promise.resolve({json:async()=>({})})});
ctx.globalThis=ctx.window; ctx.window.window=ctx.window; ctx.self=ctx.window;
for(const src of [...scriptSrcs,...deferred]){const f=path.join(ROOT,src); if(!fs.existsSync(f)) continue; try{vm.runInContext(read(src),ctx,{filename:src});}catch(e){}}
const cur=ctx.window.CURRICULUM||{}; let totalLessons=0,totalExercises=0; for(const k of Object.keys(cur)) for(const m of (cur[k].modules||[])) for(const l of (m.lessons||[])){totalLessons++; totalExercises+=(l.exercises?l.exercises.length:0);}
const t=cur['databases']; const lessons=[]; if(t) for(const m of t.modules) for(const l of m.lessons) lessons.push(l);
const required=['derivation','workedExamples','recallQuestions','masteryCriteria','tags','estimatedEffort','tdahTips','mustKnowCommands','pitfalls'];
let pass=0,fail=0; function ok(name,cond){ if(cond){pass++;} else {fail++; console.log('FAIL:',name);} }
ok('track exists',!!t); ok('total lessons == 18', lessons.length===18);
ok('total tracks == 13', Object.keys(cur).length===13); ok('total lessons == 563', totalLessons===563); ok('total exercises == 5630', totalExercises===5630);
for(const l of lessons){ const title=l.title||'(no title)'; for(const k of required){ const v=l[k]; const good=Array.isArray(v)?v.length>0:(typeof v==='number'?v>0:typeof v==='string'&&v.trim().length>10); ok('['+title+'] '+k, good);} const forbidden=Object.keys(l).filter(k=>k.startsWith('forge.study')); ok('['+title+'] no forge.study*', forbidden.length===0); }
const sw=read('sw.js'); const v=(sw.match(/const VERSION = "(forge-v\d+)"/)||[])[1]; ok('sw version present', /^forge-v\d+$/.test(v));
ok('fonte exists', fs.existsSync(path.join(ROOT,'docs/fontes/banco-dados.md')));
console.log('RESULT: '+pass+' passed, '+fail+' failed (track=databases, lessons='+lessons.length+', sw='+v+')');
process.exit(fail?1:0);
