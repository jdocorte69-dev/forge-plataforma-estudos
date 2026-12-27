# RELATÓRIO FINAL ÚNICO — FORGE

> Arquivo único de estado. Chat curto; detalhe inteiro aqui.
> Última atualização: 2026-12-27 (missão **Home Catálogo de Matérias**, SW `forge-v137`).
> Fonte de verdade para pendências: este arquivo.

## 0) Missão atual — Home catálogo de matérias + página própria por matéria (2026-12-27)

### Prompt
- Arquivo: `docs/PROMPT-FORGE-CATALOGO-MATERIAS.md` — 40 linhas (35 não vazias), 2268 bytes, SHA-256 `702f2716df6362fa59934ccbc3f8be3b8bb064f2636ce836a83b84aafcd089db`.
- Escopo executado: organização/frontend (home em catálogo limpo das 13 matérias + página própria de cada matéria com Aulas, Labs, Exercícios, Resumos e Projetos). Conteúdo domínio total (`mathfund-0-1` em diante) continua depois, como o próprio prompt define.

### O que mudou (comportamento entregue)
- **Home = catálogo limpo** (`js/catalog.js` → `CatalogHome`):
  - Topo: logo Forge, saudação, 1 botão primário **Continuar estudando** (com dica da próxima aula) e busca local (sem acento, por nome/descrição/sigla).
  - Prioridade do "Continuar estudando": última sessão do modo foco → progresso mais recente → última concluída + próxima → primeira aula não concluída na ordem do catálogo.
  - Grade de 13 cards grandes (nome, 1 frase, nº de aulas, barra de progresso acessível com `aria-valuetext`, nível N1–N7).
  - Atalhos secundários discretos no rodapé: Revisão do dia, Labs, Projetos, Resumos e livros. Nenhum lab/projeto/resumo/contador solto competindo com o catálogo; widgets antigos da home (`#f7HeroRoot`, `#f8Onboard`, `#f7MapRoot`, `#f7HubRoot`, `#f9HomeRoot`, `#forge4Widgets`) não são mais renderizados na home.
  - Contadores fecham **13 matérias · 563 aulas** (83+25+74+34+64+18+29+31+50+35+45+48+27).
- **Página própria da matéria** (`CatalogSubject`, rota interna `subject` + `openSubject(k, keepTab)`):
  - Cabeçalho: voltar "← Todas as matérias", nome, descrição, nível, barra de progresso ("X de N aulas concluídas · Y%") e **Continuar estudando**.
  - Abas acessíveis (`role=tablist/tab/tabpanel`, setas, Home/End, wrap): **Aulas, Labs, Exercícios, Resumos, Projetos**, cada uma com contador.
  - **Aulas**: módulos em ordem (`<details open>`), nível por módulo, status Concluída/Disponível/Bloqueada, ação Abrir/Revisar/Foco. Em Matemática: 14 módulos, 83 aulas; primeira aula disponível, seguintes bloqueadas até concluir a anterior.
  - **Labs**: labs do catálogo da matéria + detalhes em modal; empty state honesto quando a matéria não tem labs de catálogo (Arquitetura, Assembly, IA).
  - **Exercícios**: 1 linha por aula (563 no total) com contagem real de questões (5630), botão **Praticar** que abre a aula já rolada até `#lesson-step-exercises`.
  - **Resumos**: livros/análises/PDFs da matéria. Matemática: 21 itens (13 livros + 5 análises + 3 PDFs); Matemática — Fundamentos: 11 itens (só os 2 livros de Introdução + 2 análises + 7 PDFs); Engenharia de Software: 7 itens com análises abrindo em `book-summary` via `Forge9UI.goToBook`.
  - **Projetos**: projetos integradores ligados à matéria (P2/P4 em Matemática, 2 itens de portfólio), checkboxes salvos em `labDone` (`proj2-0`) e `mastery` (`portfolio-P2-0`), botão "Ver todos os projetos".
  - **Aula**: mantém "← Voltar às trilhas", ganhou "← Voltar à matéria" (volta para a aba de origem com `openSubject(track, true)`), anterior/próxima, **Foco** (o `Focus.exit()` agora devolve para a página da matéria) e aprofundamento recolhido.
- **Regras visuais/acessibilidade**: 1 cor de destaque, sem gradientes roxo/azul nos componentes do catálogo, sem emoji-ícone; 375px sem overflow horizontal, abas em grade 3 colunas (todas visíveis, 44px), CTA 48px; correções pontuais em `css/forge.css` (`.bottom-nav button` transparente/sem borda — botões rosa pré-existentes no mobile; `.f8-group-label` no tema claro com contraste AA).
- **Progresso preservado**: nenhuma chave nova; `localStorage` segue apenas `forge.study.v10` e `forge.study.v10.lastGood`. Semear `math-0-0` e `math-0-1` faz o card de Matemática ir a 2 concluídas (2%), barra 2%, `aria-valuetext` "2 de 83 aulas concluídas (2%)", `continueTarget()` = `math-0-2`, e sobrevive a reload.
- **SW**: `VERSION = "forge-v137"`; `css/forge-catalogo.css` e `js/catalog.js` no `APP_SHELL`; estratégia network-first (`revalidate`) mantida; 343 assets em cache; reload offline com a home de 13 cards funciona.

### Arquitetura (arquivos da missão)
- Novo: `js/catalog.js` (1097 linhas — `CatalogHome` + `CatalogSubject`), `css/forge-catalogo.css` (1153 linhas, prefixo `fc-`).
- Editados: `index.html` (link CSS + `<script defer src="js/catalog.js">`), `js/app.js` (`openSubject`, renderers `dashboard`/`subject`/`book-summary`, `setSubjectTab`, `openTrack` delega, retorno à matéria na aula, supressão da home antiga, refresh do catálogo no ready), `js/focus.js` (`exit()` aceita `returnPage === "subject"`), `js/forge9-ui.js` (exporta `goToBook`), `css/forge.css` (2 correções de contraste/botões), `sw.js` (`forge-v137` + 2 assets).
- Prova: `tests/forge_catalogo_proof.py` (894 linhas, Playwright + axe-core), logs `docs/catalog-proof/proof-final.txt` (local) e `docs/catalog-proof/proof-live.txt` (GitHub Pages).
- Screenshots: `docs/catalog-proof/antes-*` e `docs/catalog-proof/depois-*` (home + Matemática, desktop 1360×900 e mobile 375×812, incluindo full pages da home).

### Prova em browser real (Playwright/Chromium headless, servidor local `tests/serve_prod.py 8765`)
`python -X utf8 tests/forge_catalogo_proof.py` → **27/27 verificações passaram, 0 falharam** (log em `docs/catalog-proof/proof-final.txt`):
- Home: 13 cards na ordem canônica, sem resíduos da home antiga, 1 CTA, 4 atalhos secundários, `13 matérias · 563 aulas`, sem gradiente, busca sem acento (`matematica` → Matemática e Matemática — Fundamentos; `redes` → Redes e IA), estado vazio e `CatalogHome.refresh()` preservando a busca.
- 375px: home 1 coluna sem overflow (cartão 345px, CTA 48px, busca/atalhos ≥44px); página de Matemática sem overflow (abas em grade 44px dentro dos 375px, CTA 48px, ações de aula ≥44px).
- Clique real no card de Matemática → página da matéria com 14 módulos, 83 aulas, N1, status/bloqueio sequencial, contadores das abas `{aulas: 83, labs: 15, exercicios: 830, resumos: 21, projetos: 2}`, teclado nas abas (setas, Home/End, wrap).
- Abas: Labs (15 + modal fechando com Escape), Exercícios (83 linhas, "830 questões em 83 aulas.", Praticar rola até `#lesson-step-exercises`, voltar mantém a aba Exercícios), Resumos (Matemática 21 linhas e abertura de `O_Algebrista`; Fundamentos 11 linhas sem títulos FME; Software abre `book-summary` do SICP), Projetos (2 projetos + 2 portfólio, checks em `labDone`/`mastery`, "Ver todos os projetos").
- Progresso e continuação: chaves preservadas; 2 aulas semeadas → 2/83 (2%), reload mantém, CTA abre `math-0-2` com anterior/próxima, aprofundamento fechado, "Voltar à matéria" e `Focus.exit()` devolvendo à matéria; prioridade para `focus.lastSession` comprovada.
- Varredura das 13 matérias × 5 abas: 13 matérias, 100 módulos, 563 aulas, 563 linhas / 5630 questões, todas as 65 abas com conteúdo, níveis iguais aos canônicos (`ForgeLevels`), sem `undefined`/`NaN`/mojibake, empty states honestos em Arquitetura/Assembly/IA.
- axe-core (tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`): **0 violações em 17 telas** — 10 desktop tema escuro (home + 5 abas de Matemática + Resumos/Projetos de Software + Labs/Projetos de Arquitetura), 4 mobile 375 escuro (home + Aulas/Resumos/Projetos de Matemática), 3 tema claro (home + Aulas/Projetos de Matemática).
- PWA: SW `forge-v137` ativo e controlando a página, cache `forge-v137-cache` com 343 assets incluindo `css/forge-catalogo.css` e `js/catalog.js`; reload offline mantém a home de 13 cards.
- Console: 0 erros e 0 pageerrors em toda a sessão (rotas de Google Fonts externas opcionais ficam fora; o app usa fallback local).

### Smokes e regressão (números reais desta execução)
| Teste | Resultado |
|---|---|
| `node --check js/app.js js/catalog.js js/focus.js js/forge9-ui.js sw.js` | OK (exit 0) |
| `tests/forge_catalogo_proof.py` | **27/27 PASS** |
| `tests/forge-study-smoke.mjs` | **50/50 PASS** |
| `tests/forge-audit-v124-smoke.mjs` | **15/15 PASS** |
| `tests/forge-review-queue-smoke.mjs` | **6/6 PASS** |
| `tests/forge-save-foundation-smoke.mjs` | **7/7 PASS** (exit 0; logs de import inválido no stderr são casos negativos esperados) |
| `tests/forge-systems-deep-dive-smoke.mjs` | **317 passed, 0 failed** (`sw=forge-v137`) |
| `tests/forge-c-deep-dive-smoke.mjs` | **1047 passed, 0 failed** |
| `tests/forge-linux-deep-dive-smoke.mjs` | **488 passed, 0 failed** |
| `tests/forge-networks-deep-dive-smoke.mjs` | **647 passed, 0 failed** (`sw=forge-v137`) |
| `tests/forge-databases-deep-dive-smoke.mjs` | **187 passed, 0 failed** |
| `tests/forge-ai-llms-deep-dive-smoke.mjs` | **457 passed, 0 failed** |
| `tests/forge-cybersecurity-deep-dive-smoke.mjs` | **487 passed, 0 failed** |
| `tests/forge-security-deep-dive-smoke.mjs` | **277 passed, 0 failed** |
| `tests/forge-assembly-deep-dive-smoke.mjs` | **357 passed, 0 failed** |
| `tests/forge_projects_validate.py` | **8/8 projetos aprovados** |
| `tests/forge13_pure_checks.py` | **7/7 PASS** |
| `tests/forge-daylocal-counts-smoke.mjs` | **7/8** — 1 FAIL **pré-existente** (reproduzido no HEAD limpo em worktree: "XP não conta duas vezes ao repetir exercício da mesma aula", 40 !== 0) |
| `tests/forge16_curriculum_audit.mjs` | exit 1 **pré-existente / fora de escopo** — GATE ESTRUTURAL de conteúdo (lacunas `mathfund-0-1` em diante) |

- Testes legados `tests/forge_browser_validation.py` e `tests/forge_axe_audit.py` ainda afirmam a home antiga (`#f8Onboard`); estão **superados** por `tests/forge_catalogo_proof.py` (documentado como pendência de limpeza, não executados nesta missão).

### Pendências reais desta missão
1. **Conteúdo domínio total (`mathfund-0-1` em diante)**: organização/frontend entregue; 562 aulas restantes na escada do plano de domínio (fora do escopo declarado deste prompt). Próximo passo: retomar 1 aula por vez (`mathfund-0-1 Números inteiros` em `js/data-math-a.js`) com patch cirúrgico, `node --check`, contagem 13/563/100 módulos e smokes.
2. **`forge-daylocal-counts-smoke`**: 1 falha pré-existente (XP idempotente) confirmada no HEAD antes desta missão; não foi introduzida pelo catálogo. Investigar/corrigir separadamente.
3. **Testes browser legados** (`forge_browser_validation.py`, `forge_axe_audit.py`): atualizar ou aposentar asserções da home antiga (`#f8Onboard`).
4. **Validação humana em device real** (375px/desktop, gesto/scroll): o automatizado mediu 0 overflow, alvos ≥44px e axe AA 0 violações; falta o olho em celular real.
5. **Labs com auto-validação por resposta**: 0/67 (schema atual permite rubrica + evidência manual, 67/67 provados em browser). Mudança de produto controlada.
6. **Lighthouse/PWA real** e auditoria a11y do app inteiro (fora da home/página da matéria) seguem não medidos; nesta missão só a superfície nova foi auditada com axe.
7. **Sem pagamento/contas/venda**: nada foi adicionado nesse sentido (regra respeitada).

---

## 1) Histórico — Fechamento Total anterior (2026-12-22)

### Fechou (com prova, rodada anterior)
- Prompt de missão salvo e provado: `docs/PROMPT-FORGE-FECHAMENTO-TOTAL-RELATORIO-UNICO.md` (265 linhas, 231 não vazias, 12316 bytes, SHA-256 `df61d8c53cd2bd7746d079ef460118140e7b40f884ec2ef34ffb0c0f46654687`).
- Baseline canônico confirmado em runtime: **13 matérias / 563 aulas / 5630 exercícios / 233 resumos / 24 livros / 67 labs**.
- Labs: **67/67 prova browser real** (Playwright headless, `http://127.0.0.1:8765`), detalhe/evidência/toggle `Storage.toggleLab` on-off, 0 console/page errors, `avgMs=237`, `maxMs=413`, `failedIds=[]` (`docs/labs-browser-proof.json`).
- Mobile 375px (headless): home/trilhas/catálogo/foco/busca sem scroll horizontal, offline reload com `#view` presente, console/page/request errors 0/0/0; load 811ms, FCP 400ms, DCL 271ms (`docs/mobile-quality-proof.json`).
- Domínio total — bloco 1 (Matemática Nível 1): `mathfund-0-0 Números naturais` reescrito na escada (o que é / pra que serve / analogia / passo a passo / exemplos com verificação / recall / critérios de domínio / pitfalls / dicas TDAH), 1+1=2 explícito, lab `math-reta-numerica-interativa`, fontes BNCC MEC e Khan Academy pt; commit `44a00bc`, SW `forge-v136`.
- Mojibake corrigido em `docs/PENDENCIAS-FINAL.md` (commit `e0214a9`).
- Tentativa de reescrever o módulo `mathfund` inteiro de uma vez foi revertida (derrubou contagem de 100 para 16 módulos); caminho seguro comprovado é 1 aula por patch.

### Bloqueio evidenciado (por que o domínio total não fechou as 13)
- Volume: 562 aulas restantes na escada completa com fonte primária citada e prova por bloco.
- Riscos técnicos confirmados: here-doc/PowerShell corrompe acentos UTF-8; edição em bloco grande remove fronteira de módulo. Regra: 1 aula/patch cirúrgico + `node --check` + contagem 13/563/100 + smokes + prova por bloco.

## 2) Prova do prompt (fechamento total anterior)
- Arquivo: `docs/PROMPT-FORGE-FECHAMENTO-TOTAL-RELATORIO-UNICO.md`
- Linhas totais: **265** · não vazias: **231** · bytes: **12316**
- SHA-256: **df61d8c53cd2bd7746d079ef460118140e7b40f884ec2ef34ffb0c0f46654687** (match: **true**)

## 3) Domínio total por matéria (estado honesto, atualizado em 2026-12-27)

Plano autoritativo: `docs/PLANO-FORGE-DOMINIO-TOTAL.md` (1326 linhas, SHA-256 `3d93165875574c4a94273621eefc404472b13592507e94ed7d0dfa8db19f2f31`).

Medição estrutural runtime (campos presentes): todas as 563 aulas têm `reference`, `lab`, `workedExamples`, `recallQuestions`, `masteryCriteria`. **Isso não prova** que cada aula atende a escada completa do plano; só `mathfund-0-0` foi reescrita nesse padrão até agora.

| Matéria (track) | Aulas | ref | lab | workedExamples | recall | mastery | Fechadas no padrão do plano | Status |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Linux (linux) | 34 | 34 | 34 | 34 | 34 | 34 | 0 | PENDENTE |
| C (c) | 74 | 74 | 74 | 74 | 74 | 74 | 0 | PENDENTE |
| Matemática (math) | 83 | 83 | 83 | 83 | 83 | 83 | 0 | PENDENTE |
| Engenharia de Software (software) | 29 | 29 | 29 | 29 | 29 | 29 | 0 | PENDENTE |
| Arquitetura de Computadores (arch) | 50 | 50 | 50 | 50 | 50 | 50 | 0 | PENDENTE |
| Assembly e Engenharia Reversa (assembly) | 35 | 35 | 35 | 35 | 35 | 35 | 0 | PENDENTE |
| IA e LLMs (ai) | 45 | 45 | 45 | 45 | 45 | 45 | 0 | PENDENTE |
| Cybersecurity (cs) | 48 | 48 | 48 | 48 | 48 | 48 | 0 | PENDENTE |
| Matemática — Fundamentos (mathfund) | 25 | 25 | 25 | 25 | 25 | 25 | 1 (`mathfund-0-0`) | EM ANDAMENTO |
| Sistemas e Arquitetura (systems) | 31 | 31 | 31 | 31 | 31 | 31 | 0 | PENDENTE |
| Redes de Computadores (networks) | 64 | 64 | 64 | 64 | 64 | 64 | 0 | PENDENTE |
| Banco de Dados (databases) | 18 | 18 | 18 | 18 | 18 | 18 | 0 | PENDENTE |
| Segurança/Cripto/Confiabilidade (security) | 27 | 27 | 27 | 27 | 27 | 27 | 0 | PENDENTE |
| **TOTAL** | **563** | **563** | **563** | **563** | **563** | **563** | **1** | **PENDENTE** |

- Bloco concluído (prova): `mathfund-0-0 Números naturais` — escada completa, 1+1=2, lab `math-reta-numerica-interativa`, fontes BNCC+Khan, commit `44a00bc`, SW `forge-v136`, prova ao vivo cache-busted.

## 4) Labs (67)
- Total real (catálogo runtime): **67** (Matemática 15, C 14, Redes 9, Linux 10, Engenharia 8, Cybersecurity 11).
- Estrutura 67/67 OK; render sandbox 67/67; prova browser 67/67 (detalhe/evidência/toggle/console).
- Auto-validados por resposta: **0/67** (schema sem campo de resposta); manuais (rubrica + evidência + resultado esperado): **67/67**.
- Na página da matéria, a aba Labs lista os labs do catálogo por área (`LAB_AREA`/`LAB_TAB`), abre detalhes em modal e liga para os laboratórios interativos; Arquitetura, Assembly e IA mostram estado vazio honesto (não há labs de catálogo dedicados a essas matérias).

## 5) Estudar sem se perder / qualidade / salvamento (estado atual)
- **Home catálogo**: 13/563 fixos; progresso por matéria real; "Continuar estudando" determinístico (foco → progresso recente → concluída+próxima → primeira pendente).
- **Mobile 375px (medido, headless):** home nova sem overflow (1 coluna, cartão 345px), página da matéria sem overflow, abas em grade 3 colunas 100% visíveis (44px), CTA 48px, ações de aula ≥44px. Página legada de trilhas também já sem overflow da rodada anterior.
- **Alvos <44px:** controles principais da home/página da matéria auditados ≥44px; checkboxes/radios nativos pequenos do restante do app seguem como polish.
- **Acessibilidade (superfície nova):** axe-core WCAG 2.2 AA → **0 violações em 17 telas** (desktop/mobile, dark/light) incluindo home, abas de Matemática, Software e Arquitetura. Restante do app não foi reauditado com axe nesta rodada.
- **Offline/PWA:** SW `forge-v137` network-first, 343 assets em cache, reload offline OK com a home nova.
- **Salvamento/progresso:** `forge.study.*` intacto (`forge.study.v10`, `forge.study.v10.lastGood`), sem chave nova; import/export/multi-aba/backup provados por `forge-save-foundation-smoke` 7/7; XP idempotente tem 1 falha pré-existente em `forge-daylocal-counts-smoke` (ver Pendências).
- **Console:** 0 erros / 0 pageerrors na prova do catálogo.

## 6) Testes e regressão (números reais)
- Ver tabela completa na seção 0 (missão atual) e seção 1 (rodada anterior).
- Resumo: `forge_catalogo_proof` 27/27; `forge-study-smoke` 50/50; `forge-audit-v124-smoke` 15/15; `forge-review-queue-smoke` 6/6; `forge-save-foundation-smoke` 7/7; deep-dives 9 matérias somando 0 falhas; `forge_projects_validate` 8/8; `forge13_pure_checks` 7/7.
- Falhas pré-existentes confirmadas: `forge-daylocal-counts-smoke` 7/8 (também falha no HEAD limpo) e `forge16_curriculum_audit` (gate de conteúdo, `mathfund-0-1` em diante).

## 7) Arquivos alterados/criados, commits, pushes, versões SW
### Missão Catálogo (2026-12-27)
- Novos: `js/catalog.js`, `css/forge-catalogo.css`, `tests/forge_catalogo_proof.py`, `docs/PROMPT-FORGE-CATALOGO-MATERIAS.md`, `docs/catalog-proof/` (screenshots antes/depois + `proof-final.txt`).
- Editados: `index.html`, `js/app.js`, `js/focus.js`, `js/forge9-ui.js`, `css/forge.css`, `sw.js`, `docs/RELATORIO-FINAL-UNICO.md`.
- SW: `forge-v136` → **`forge-v137`**.
- Commits/pushes: ver `git log` (commits desta missão: frontend do catálogo + bump SW `forge-v137`, depois docs/prova; push para `origin/main`).

### Missão Fechamento Total (2026-12-22)
- `9849feb` fix(home): contadores canônicos 13/563 sem parciais + bump sw v134
- `fb8abf9` docs: atualiza PENDENCIAS-FINAL com prova ao vivo v134
- `1871be6` fix(mobile/labs): prova browser 67 labs + corrige overflow 375px + bump sw v135
- `44a00bc` content(math): domínio nível 1 números naturais + prova v135 + bump sw v136
- `6b6b5ae` docs: relatório final único + prova prompt fechamento total
- `e0214a9` docs: corrige mojibake em PENDENCIAS-FINAL (UTF-8)
- `537bed5` docs: atualiza relatório único

### SW ao vivo (GitHub Pages, verificado após o push `537bed5..303e1c2`)
- `sw.js?cb` => **forge-v137** (200); `js/catalog.js?cb` (200, 45171 bytes) e `css/forge-catalogo.css?cb` (200, 19679 bytes) publicados.
- Browser real contra `https://jdocorte69-dev.github.io/forge-plataforma-estudos/` (contexto limpo): home `dashboard`/`fcHome=1` com os 13 cards `["math:83","mathfund:25","c:74","linux:34","networks:64","databases:18","software:29","systems:31","arch:50","assembly:35","ai:45","cs:48","security:27"]`, rótulo `13 matérias · 563 aulas`, 1 CTA, sem resíduos da home antiga; clique em Matemática → `subject`/`math` com 14 módulos, 83 aulas e abas `Aulas 83 · Labs 15 · Exercícios 830 · Resumos 21 · Projetos 2`.
- SW ao vivo: `forge-v137-cache` ativo, 343 assets (incluindo `css/forge-catalogo.css` e `js/catalog.js`), página controlada; 0 erros de console/pageerror.

## 8) Pendências restantes (somente reais) — em ordem
1. **Domínio total (`mathfund-0-1` em diante, 562 aulas)** — escada completa com fonte primária citada, lab ligado, revisão anti-template, 1 aula por patch cirúrgico + `node --check` + contagem 13/563/100 módulos + smokes + commit/push/bump SW + prova. Volume grande (vários blocos).
2. **`forge-daylocal-counts-smoke` (1 FAIL pré-existente)** — "XP não conta duas vezes ao repetir exercício da mesma aula" (esperado 0, obtido 40) também no HEAD limpo; investigar idempotência de XP.
3. **Testes browser legados** (`tests/forge_browser_validation.py`, `tests/forge_axe_audit.py`) — asserções da home antiga (`#f8Onboard`); atualizar para a nova home ou retirar em favor de `tests/forge_catalogo_proof.py`.
4. **Validação visual humana em device real** (375px + desktop) — 15–30 min; conferir home, página de cada matéria, abas, aula e modo foco.
5. **Auto-validação por resposta nos labs verificáveis** — schema/UI/validador (0/67 hoje); manter rubrica onde não der.
6. **Lighthouse/PWA real + axe no restante do app** — a superfície nova está com axe AA 0 violações; medir o app inteiro com números oficiais.
7. **Alvos <44px restantes (polish)** — checkboxes/radios/ícones pequenos fora da superfície do catálogo.
8. **Provas Frente 5 restantes** — timezone America/Sao_Paulo, XP idempotente (liga com item 2), timer com dado de teste ponta-a-ponta.

## 9) Confirmação de regras
- `forge.study.*`: **não alterado** (mesmas chaves e formato; nenhuma chave nova; progresso sobrevive a reload).
- Contadores canônicos: **13/563/5630/233/24/67 labs** preservados; catálogo fecha 13 matérias e 563 aulas somando os cards.
- Sem pagamento/contas/venda/backend comercial.
- 1 cor de destaque, sem gradiente roxo/azul, sem emoji-ícone na superfície nova.
- Conteúdo domínio total permanece pendente e declarado (fora do escopo de organização/frontend desta missão).

## 10) Critério honesto de 100%
- **100% pra estudar e dominar** = escada completa nas 13 matérias + labs validados onde der + qualidade/salvamento medidos + provado ao vivo sem regressão.
- **Estado atual (2026-12-27):** a **organização/frontend pedida está entregue e provada** (home catálogo + página própria por matéria, 13/563, axe AA 0 violações nas 17 telas novas, 375px sem overflow, SW `forge-v137`, progresso preservado, smokes verdes exceto falhas pré-existentes documentadas). O **domínio total de conteúdo** segue em 1/563 aulas e é a maior pendência real.
