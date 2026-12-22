# PENDENCIAS-FINAL — Missão Noturna FORGE

Gerado em: 2026-12-21 (sessão local)
Branch: `main` | HEAD: `1ac1d90` | origin/main: `1ac1d90` (sincronizado)
SW local: `forge-v133` | SW ao vivo (cache-busted, verificado): `forge-v132` (GitHub Pages/CDN ainda servindo versão anterior; HEAD já contém v133 — aguardar propagação/invalidar cache)

## Como ler
- **[PENDENTE]** = não fechado / depende de ação externa ou validação real.
- **[BLOQUEADO]** = não dá para fechar sem insumo do João.
- **[PRONTO]** = corrigido e provado (script/smoke/arquivo servido quando aplicável).

---

## 1) BLOQUEIOS / DEPENDE DO JOÃO (prioridade máxima)

### P1 — Spec de melhorias 504 linhas (BLOQUEADO)
- **Item:** `docs/PROMPT-FORGE-MELHORIAS-AUDITORIA-V124.md` deve ter a spec completa de 504 linhas (pedido do João).
- **Estado real:** arquivo atual no repo tem **191 linhas** | **22041 bytes** | **SHA256 `a41f009e1c1e11d7022b19e265b523ecba91505e6684e09e8a0ec7fe0fe0c4a4`** (inalterado; não inventado).
- **Causa:** o conteúdo de 504 linhas não existe no repo/contexto desta sessão; não é seguro fabricar spec.
- **Próximo passo (João):** salvar/colar a spec completa de 504 linhas em `docs/PROMPT-FORGE-MELHORIAS-AUDITORIA-V124.md`.
- **Próximo passo (agente, após):** provar `linhas=504` + SHA256 + commit `docs:` + push.

### P2 — Validação visual real mobile/desktop (PENDENTE)
- **Item:** confirmação visual humana (ou browser real) de home/trilhas/aula/busca/modo foco em 375px e desktop, incluindo sidebar gaveta abrir/fechar por toque.
- **Evidência que existe:** Playwright headless 375x812 (local) confirmou `scrollWidth==clientWidth==375` (sem overflow horizontal) em home/aula; screenshot local gerado durante prova. Teste automatizado de clique no `#menuBtn` deu timeout/interceptação no run (não prova falha da UI, apenas limite do teste).
- **Causa:** sem browser interativo real anexado nesta sessão; validação de toque/gesto precisa confirmação humana.
- **Próximo passo:** João abrir https://jdocorte69-dev.github.io/forge-plataforma-estudos/ em 375px (DevTools) após SW v133 ativo; verificar sidebar abre/fecha, foco etapa 1, rubrica sem repetição.

### P3 — Propagação do SW v133 ao vivo (PENDENTE/EXTERNO)
- **Item:** SW servido ao vivo deve refletir `forge-v133`.
- **Estado:** local/HEAD/origin=`forge-v133` (`1ac1d90`), mas URL cache-busted ainda retornou `forge-v132` no momento da verificação (HTTP 200, Last-Modified anterior).
- **Causa:** atraso de deploy/propagação do GitHub Pages ou cache CDN.
- **Próximo passo:** aguardar deploy; confirmar com `curl .../sw.js?cb=<novo>` => `forge-v133`. Se persistir, verificar Actions/Pages do repo.

---

## 2) O QUE FOI FECHADO NESTA SESSÃO (PRONTO, com prova)

### PRONTO — Rubrica “Pendências” duplicada (resíduo v130)
- **Correção:** `js/mastery.js` `criteriaHTML()` agora renderiza **1** lista de critérios + **1** nota curta (`N pendência(s) — veja os itens marcados como pendente acima`) quando bloqueado; sem parágrafo que repetia os 6 critérios.
- **Prova (runtime, módulo real, `linux-0-3` “Redirecionamento e pipes”):** `false/1=false`, `Critérios de domínio=1`, label `Pendências` repetida=0, `pendência(s)` nota=true, `<ul>`=1.
- **Marcador DOM:** `data-forge-render="mastery-v131"`.
- **Commit:** `a371bbf`.

### PRONTO — Modo foco abre etapa 1 (aula nova/sem progresso real) — raiz
- **Causa raiz:** `loadProgress()` restaurava step salvo sem progresso real; render podia manter etapa residual.
- **Correção:** `js/focus.js` (`normalizeStep()` + `hasRealProgress()`), normaliza em load/render/stepContent/afterRender; só retoma step salvo quando há etapa concluída.
- **Marcador:** `data-forge-render="focus-v131"`. Prova runtime: aula nova sem progresso => Etapa 1.
- **Commits:** `49bb740` (base) + consolidado na cadeia.

### PRONTO — SW stale-while-revalidate servindo shell/JS antigo (raiz)
- **Correção:** `sw.js` network-first (`revalidate(req,event,cacheKey)`), fallback cache/offline; mantém padrão `cache.put(cacheKey||req, copy)` (smoke). Bump `v133`.
- **Commits:** `88a0498`, bump em `a371bbf`/`143fa30`/`1ac1d90`.

### PRONTO — Busca normalizada (acento/AND/estado vazio)
- **Correção:** `js/app.js` `filterLessons()` usa `_normSearch()` (NFD sem acentos, lowercase) + tokens AND + estado vazio com sugestões.
- **Prova (script):** “redirecionamento pipes” (AND) filtra correto; “DERIVADA” case-insensitive; “matemática derivada” (acento) casa; query inexistente mostra mensagem vazia.
- **Commit:** `143fa30`.

### PRONTO — Aprofundamento recolhível (opcional) + onboarding encerra na 1ª aula
- **Correção:** seção `lesson-step-deep` virou `<details>` recolhido por padrão (“Aprofundamento (opcional)”, abre só se quiser ir além); `completeLesson()` chama `Storage.finishOnboarding()` quando 1ª aula concluída e `isFirstVisit===true`.
- **Commit:** `1ac1d90`.

### PRONTO — Home menos parede / 1 H1 / 1 CTA primário hero
- **Correção:** onboarding H1 demovido para H2; hero mantém 1 H1 (`#f7HeroTitle`) e 1 CTA primário (`data-resume-cta`); blocos secundários em `<details>` (Progresso/recompensas/domínio, Ferramentas/testes, Ritmo/foco, Números do conteúdo, Plano/próxima aula etc.).
- **Prova estática:** 1 H1 hero, 1 primary CTA hero, 8 `<details>` no dashboard.
- **Commit:** `b72b563` (+ anteriores).

### PRONTO — Smoke/audit
- `node tests/forge-study-smoke.mjs` => **50/50 PASS** (exit 0).
- `node tests/forge-audit-v124-smoke.mjs` => **8/8 PASS** (exit 0).
- `node --check` OK: `js/app.js`, `js/focus.js`, `js/mastery.js`, `sw.js`.

---

## 3) MEDIÇÕES / ACHADOS (fatos)

- **Aprofundamento (dados):** medição por VM carregando os scripts de dados referenciados em `index.html` (`js/data*.js`, 17 arquivos) => **8 trilhas, 244 aulas, 244/244 com campos de aprofundamento** (`derivation/workedExamples/recallQuestions/masteryCriteria/mustKnowCommands/pitfalls/tdahTips`). Missing = 0. (Obs.: smoke interno do projeto afirma 13 trilhas/563 aulas — contagem diferente conforme conjunto de dados carregado; não alterei contadores canônicos.)
- **Contadores canônicos preservados no código:** fallback/constantes `13/563/5630/233/24` intactos (`js/app.js`), smoke 50/50 verde.
- **forge.study.*:** não alterado em formato/significado; storage mantém chaves `forge.study.*`.
- **Anti-flash / Focus precache:** presentes (index tem `forge.study.`; SW precache inclui `./focus/index.html`, `./focus/app.js`, `./focus/styles.css`, `./focus/manifest.json`).
- **Sem prova visual real:** mobile 375px/desktop e sidebar gesto = pendente (ver P2).

---

## 4) PENDÊNCIAS TÉCNICAS (próximos passos objetivos)

1. **[João]** Substituir `docs/PROMPT-FORGE-MELHORIAS-AUDITORIA-V124.md` pela versão completa de 504 linhas; agente prova linhas+SHA e commita.
2. **[Agente/João]** Validar visualmente no browser (SW v133 ativo): foco aula nova = Etapa 1; “Redirecionamento e pipes” = 1 lista de critérios, 0 repetição de pendências, sem `false/1`.
3. **[Agente/João]** Confirmar sidebar mobile (375px) abre/fecha por toque e item ativo fecha gaveta; capturar evidência (screenshot).
4. **[Agente]** Rodar/registrar checagem de console limpo nas telas principais (home/trilhas/aula/busca/foco) via browser real; listar warnings exatos se houver.
5. **[Agente]** Abrir 1 aula por trilha por script/browser e provar render sem erro (amostra das 8 trilhas carregadas no index; confirmar também as 13 do smoke quando conjunto completo aplicável).
6. **[Agente]** Medir DOM nodes das trilhas e peso/tempo de busca sobre 563 (ou conjunto carregado) com evidência reproduzível.
7. **[Externo]** Confirmar deploy Pages servindo `forge-v133`.

## 5) O QUE NÃO PRECISA MEXER
- `forge.study.*` schema/significado.
- Contadores canônicos 13/563/5630/233/24 e smokes que os validam.
- Lógica de revisão SM-2/storage migration além do já validado.
- Worktree sujo pré-existente (não commitado): FORGE_LAB_INVENTORY_*, PLANOS/RELATORIOS/*.md, `docs/FORGE-TUDO-EM-UM-UNICO.md`, `lab/`, `tests/forge13_*`, `tests/forge14_*`, `tests/forge16_*`.


## 5) RODADA ATUAL - contadores canônicos home (anti-regressão)
- **Causa raiz:** home renderizava contadores após carregamento adiado das trilhas/aulas (`__forgeReady`/scripts defer), expondo números parciais (ex.: 8 matérias/244 aulas) nos cards e em "Progresso por matéria".
- **Correção (aplicada, código):**
  - `js/app.js`: fallback canônico `13 matérias / 563 aulas / 5630 exercícios / 233 resumos / 24 livros` em todos os cards de contadores enquanto `__forgeReady` não é true (nenhum parcial).
  - `js/app.js`: "Progresso por matéria" renderiza as 13 matérias canônicas somando 563 antes do ready (lista explícita por matéria) e troca para grade real calculada do currículo somente após `__forgeReady` + `refreshDashboardCounts()`.
  - `js/app.js`: `refreshDashboardCounts()` e etapa final do carregamento defer respeitam a mesma regra anti-regressão; `__forgeReady` marcado só no final do carregamento defer e seguido de refresh.
  - `sw.js`: bump `forge-v134`.
- **Prova (local):**
  - `node --check js/app.js` OK.
  - `node tests/forge-study-smoke.mjs` => 50/50.
  - `node tests/forge-audit-v124-smoke.mjs` => 15/15 (anti-regressão nos 3 lugares: home contadores, progresso por matéria, números do conteúdo).
- **Pendente visual (bloqueado parcial):** validação 375px foi medida por Playwright headless (ver seção 6) e corrigiu overflow horizontal no topbar/foco; porém **não substitui** conferência visual humana em device real (olho/gesto/scroll feel).
- **Commit/push:** `9849feb` (`fix(home): contadores canônicos 13/563 sem parciais + bump sw v134`) enviado a `origin/main` (somente os 4 arquivos da rodada; worktree sujo pré-existente ficou fora). + `fb8abf9` doc prova.
- **Prova ao vivo (cache-busted, confirmada):**
  - `https://jdocorte69-dev.github.io/forge-plataforma-estudos/sw.js?cb=<random>` (Cache-Control/Pragma no-cache) => serviu `const VERSION = "forge-v134"`.
  - `https://jdocorte69-dev.github.io/forge-plataforma-estudos/js/app.js?cb=<random>` => contém `FORGE_CANONICAL_TOTAL_LESSONS = 563`, `FORGE_CANONICAL_TRACKS` (13 entradas, soma 563: linux=34,c=74,math=83,software=29,arch=50,assembly=35,ai=45,cs=48,mathfund=25,systems=31,networks=64,databases=18,security=27), fallback `13 matérias · {doneLessons}/563` antes de ready, `canonicalTrackCardsHTML()` antes de ready, `id="dashTrackProgress"`, gate `deferredReady = !!window.__forgeReady`, e `__forgeReady = true` marcado só no final seguido de `refreshDashboardCounts()` + `resolveForgeReady()`.
  - Isso prova no bundle ao vivo: 13 matérias, progresso somando 563, e nenhum número parcial exposto antes do ready (lógica canônica).
- **Estado do worktree:** alterações intencionais desta rodada = `js/app.js`, `sw.js`, `tests/forge-audit-v124-smoke.mjs`, `docs/PENDENCIAS-FINAL.md` (+ correção CSS mobile nesta sessão, pendente de commit separado). Demais arquivos sujos são pré-existentes e permanecem fora dos commits.


## 6) RODADA FORGE 100% PRA ESTUDAR (labs/mobile/qualidade) — provas e pendências

- **Prova ao vivo v135 (cache-busted, confirmada):** `sw.js?cb` => `forge-v135`; `css/forge.css?cb` cont?m fix mobile (`#themeBtn, #searchBtn { width: 42px; min-width: 42px; padding: 0; }` e `max-width: 38vw`). Push `fb8abf9..1871be6 main->main`.

### A) Labs — alvo real = 67 (inventário runtime; prompt mencionava 56, catálogo real tem 67)
- **Inventário (sandbox runtime):** 67 labs. Por área: Matemática 15, C 14, Redes 9, Linux 10, Engenharia 8, Cybersecurity 11.
- **Estrutura estática 67/67:** id/title/area/level/objective/steps(4-7)/expectedResult/evidence/rubric/safety presentes. 0 problemas.
- **Render sandbox 67/67:** `LabCatalog.cardHTML` + `detailHTML` sem exceção.
- **Prova browser real (Playwright headless, Edge, http://127.0.0.1:8765, wait `__forgeReady`):** 67/67 OK. Para cada lab: abriu detalhes (modal), abriu evidência (modal), registrou progresso via `Storage.toggleLab` (on/off), sem console errors e sem page errors. `avgMs=237`, `maxMs=413`, `consoleErrorsTotal=0`, `pageErrorsTotal=0`, `failedIds=[]`. Evidência: `docs/labs-browser-proof.json`.
- **Limite honesto:** prova cobre abrir/exibir/registrar-progresso/console. Não simula execução manual externa de cada procedimento do lab (muitos são "simulado"/ambiente real/local) — isso é inerente ao tipo de lab; a evidência/resultado esperado/rubrica estão presentes.

### B) Auto-validação por resposta vs rubrica (declarado)
- **Estado real do catálogo (67/67):** validação = `manual-rubric-evidence` (objetivo + passos + resultado esperado + evidência exigida + rubrica 0–2×5=10 + confirmação de segurança). Não existe campo `validate/check/answer` auto-corretivo no schema atual.
- **Decisão aplicada (segura, sem quebrar 67 labs):** manter rubrica/evidência como mecanismo de validação (já funcional, medido) e declarar explicitamente. Auto-validação por resposta exigiria redesenhar schema+UI+conteúdo por lab (alto risco de regressão) — **pendência de produto** (bloco futuro), não bug oculto.
- **Registro de progresso:** `toggleLab`/evidência funcionam (provado).

### C) Mobile 375px / performance / offline / console (medido)
- **Viewport 375x812 (Playwright headless, Edge):** home/trilhas/catalog/focus/search sem scroll horizontal após correção (`bodyW=375 innerW=375 hScroll=false` em home, trilhas, catálogo, foco, busca). Sidebar/gaveta abre/fecha (botão presente, estado open alterna).
- **Correção aplicada:** `css/forge.css` @media <=640px — topbar padding/gap, `#pageTitle` ellipsis, botões topbar 42x42 para evitar overflow (overflow vinha de `#themeBtn`/topright). Commitar este CSS no bloco de código.
- **Alvos <44px (medidos, declarados):** permanecem alguns alvos pequenos não-bloqueantes (ícone "?" info 20x44, checkbox/radios nativos 18-24px, glyphs SVG internos). Não são bloqueadores de scroll/uso; ajustar acessibilidade fina é pendência de polish.
- **Performance (carregamento local, headless):** `loadMs=811`, `FCP=400ms`, `DCL=271ms` (medição simples de navigation/paint; não substitui Lighthouse lab real em device).
- **Offline:** reload com `context.set_offline(True)` após carga => `#view` presente (`reloadWithView=true`, sem erros). Prova de resiliência básica; não substitui auditoria Lighthouse PWA completa.
- **Console/page errors/request failures (sessão medida):** 0 / 0 / 0.

### D) Plano de dom?nio total (docs/PLANO-FORGE-DOMINIO-TOTAL.md, 1326 linhas) ? execu??o
- **Estado:** plano autoritativo salvo e provado (1326 linhas, SHA256 `3d93165875574c4a94273621eefc404472b13592507e94ed7d0dfa8db19f2f31`).
- **Bloco 1 executado (Matem?tica N?vel 1 / base absoluta, commit por bloco):** `mathfund-0-0 N?meros naturais` (`js/data-math-a.js`) reescrito na escada (o que ? / pra que serve / analogia / como funciona passo a passo / exemplos resolvidos + verifica??o) com **1+1=2** expl?cito, lab ligado (`math-reta-numerica-interativa`), recall + crit?rios de dom?nio + pitfalls + dicas TDAH. Fontes citadas: BNCC MEC EF01MA04/EF01MA05/EF06MA01/EF06MA02 (http://basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf) e Khan Academy pt Aritm?tica/Valor posicional (https://pt.khanacademy.org/math/arithmetic). Valida??o: `node --check js/data-math-a.js` OK; carga runtime OK (exercises/ref/lab/workedExamples/recall/mastery/1+1=2/BNCC presentes); smokes 50/50 + 15/15 verdes; SW bump v136.
- **Limite honesto:** 1 aula piloto conclu?da de 563. O plano completo (13 mat?rias ? 7 n?veis ? escada completa, todas as aulas com fontes citadas, labs ligados, auto-valida??o onde der) **n?o foi conclu?do nesta sess?o** ? volume grande e regra ?nada inventado / fonte citada / sem regress?o? exige blocos sequenciais por mat?ria com pesquisa/valida??o. Pr?ximo bloco: continuar `mathfund` N?vel 1 (adi??o/subtra??o/ordem das opera??es) e seguir ordem do plano, commit+push+prova por bloco.

### Arquivos de prova gerados (não commitados automaticamente)
- `docs/labs-browser-proof.json` (67 resultados)
- `docs/mobile-quality-proof.json` (medição 375px/offline/console)
- `docs/PLANO-FORGE-DOMINIO-TOTAL.md` (plano autoritativo 1326 linhas)
- `docs/PROMPT-FORGE-100-ESTUDAR.md` (prompt da missão)
