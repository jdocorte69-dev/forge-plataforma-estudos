# RELATÓRIO FINAL ÚNICO — FORGE

> Arquivo único de estado. Chat curto; detalhe inteiro aqui.
> Última atualização: 2026-12-27 (missão **UX Total — 4 destinos, aula imersiva e foco unificado**, SW `forge-v140`).
> Fonte de verdade para pendências: este arquivo.

## 0) Missão atual — UX Total: 4 destinos, aula imersiva e foco unificado (2026-12-27, SW `forge-v140`)

### Prompt
- Arquivo: `docs/PROMPT-FORGE-UX-TOTAL-IMERSAO.md` — 45 linhas, 2478 bytes, SHA-256 `9E76267B99440C2CA4FADEC4E1A4C72EDF7479EE11D9F3A27B001669BBB464DF`.
- Veredito: o problema era **estrutura/uso** (sidebar com 8 grupos/37 rotas, home com atalhos competindo, aula presa ao layout com sidebar, foco fora do sistema visual), não cor. Escopo executado: reorganizar em **no máximo 4 destinos**, aula em imersão real, foco unificado no mesmo sistema, busca global simples, estados vazios humanos, 1 ação primária por tela, claro/escuro, 375px, alvos ≥44px, teclado, axe AA 0, sem gradiente roxo/azul/glow/glass/emoji-ícone — **sem** perder função nem progresso.

### O que mudou (comportamento entregue)
- **4 destinos**: `Início`, `Continuar`, `Revisão`, `Eu` em `.primary-nav#primaryNav` (desktop) e `#bottomNav` (mobile). A sidebar legada (8 grupos, 37 `button[data-page]`, 268px) virou `<template id="legacyNav" hidden>`: não é renderizada (`#sidebar` oculta), mas continua alimentando `canonicalPages()` e os smokes estáticos. `Continuar` chama `continueStudy()` (abre a próxima aula direto; sem próxima, vai ao seletor de foco); `ForgeNav.more()` abre `Eu` + `#moreTools`.
- **Início**: só destaque "Retomar de onde parou" com 1 CTA primário **Continuar estudando** + busca de matéria + grade das 13 matérias (contadores canônicos "13 matérias · 563 aulas"). Os 4 atalhos antigos (Revisão/Labs/Projetos/Resumos) saíram da home; estado vazio humano "Nenhuma matéria encontrada para …" + "0 de 13 matérias".
- **Matéria**: cabeçalho limpo (eyebrow, título, descrição, nível, "2 de 83 aulas concluídas · 2%", CTA "Continuar estudando" + próxima aula) e **5 abas** — Aulas, Labs, Exercícios, Resumos, Projetos — com contadores e ferramentas contextuais (`.fc-tool-link` → `data-tool`) que antes eram rotas soltas da sidebar; setas ←/→ navegam abas (roving tabindex, `aria-selected`/`aria-controls`).
- **Aula imersiva**: `body.ux-immersive` esconde topbar/sidebar/bottom nav; barra própria com "← Sair da aula" (`button.lesson-exit`), breadcrumb da matéria e "Modo foco"; largura de leitura ~860px, barra de progresso, trilha "Nesta aula", blocos (`lesson-sheet`), único `#lessonCompleteFeedback`, `#lessonPrevNext`; abrir/concluir aula não expulsa mais para `tracks`.
- **Revisão**: destino próprio com fila do dia (cartões 74 + 1 erro semeado = 75), `Storage.getReviewQueue()` intacto (`kind:'mistake'`), resposta de referência, Errei/Difícil/Bom/Fácil/Pular.
- **Eu**: 4 indicadores (Aulas concluídas 2/563, horas, erros, desafios), Meta semanal (input compacto 120px, "Salvar meta" agora `secondary`), Conforto de leitura (A−/A/A+ `secondary` com `aria-label`), Backup (**Exportar progresso** é a única ação primária; "Importar JSON" `secondary`), Perigo ("Apagar todo o progresso" `danger`), e `<details id="moreTools">` recolhido com **36 rotas em 7 grupos** (Estudo 6, Trilhas e Grafo 4, Laboratórios 4, Treino 4, Projetos e Avaliação 6, Método e Referência 6, Biblioteca 6); `studio` aparece só em Matéria → Aulas.
- **Busca global**: Ctrl+K/botão Buscar abre overlay com `#gsInput` focado; "derivada" → ArrowDown marca `.gs-result.active` (`aria-current="true"`) → Enter abre a aula "Derivadas" imersiva e fecha o overlay; Esc fecha.
- **Foco no mesmo sistema**: in-app `Focus.exit(); goToPage('focus')` mostra `.ux-page.focus-picker` (563 aulas em `#focusPick`, 1 CTA "Começar sessão"); a sessão (`.focus-shell`) tem rail numerado de 8 etapas (`1 O que vou aprender?` … `8 Próxima etapa`), timer com blocos 5/10/15/25 min (25 ativo), `[data-block]` todos `secondary` com `aria-pressed` e 1 ativo, só `#focusToggle` primário; sem emojis. Standalone `focus/`: tema claro/escuro nos mesmos tokens (`#F4F0E7`/`#12110F`), header mobile, alvos 44px, SVGs inline, `checkBackendConnection` só sonda API na porta 8000 ou `?api` (em estático/Pages fica "Offline (Local)" sem fetch → console limpo), `focus/sw.js` `forge-v9-0001`.
- **Sistema visual/teclado**: `css/forge-ux.css` é a camada final (2239 linhas, 45.475 bytes, 0 `gradient(`, 0 `blur(`), carregada depois de `forge-premium.css` no `index.html` e no `APP_SHELL` do `sw.js`. 0 gradientes, 0 azul/ciano legado, 0 emoji-ícone, alvos ≥44px (checkbox/radio medidos pelo `label`), `.fc-card-open` 44px; skip-link é o 1º Tab (`#main`), Alt+←/→ percorre os 4 destinos, foco visível 2px.
- **PWA**: `sw.js` → **`forge-v140`** (`forge-v140-cache`, 350 assets com `./css/forge-ux.css`); `focus/sw.js` → **`forge-v9-0001`** (10 assets). O `activate` de cada SW remove só os caches do próprio prefixo (`forge-…-cache` na raiz; `forge-v…` sem `-cache` no foco), então um não apaga o cache do outro.
- **Progresso preservado**: nenhuma chave nova; `forge.study.v10` + `forge.study.v10.lastGood`; seed `math-0-0`/`math-0-1` → card "2 concluídas · 2%", Eu "2/563", erro `Quanto é 7 × 8?` na fila, reload preserva; 13 matérias / 563 aulas / 67 labs intactos.

### Fricções antes → depois (browser real; `docs/premium-proof/ux/antes|depois/`)
| Fricção medida | Antes | Depois |
|---|---|---|
| Navegação principal | sidebar 8 grupos / 37 rotas / 268px + bottom nav mobile com 6 itens | 4 destinos no topo e na barra inferior; sidebar só no template legado |
| Modal mobile "Mais páginas" | 30 itens soltos em um modal | não existe; 5 abas na matéria + "Mais ferramentas" recolhido em Eu |
| Home | 37 controles visíveis (13 cards + 4 atalhos + CTA + topo), 3 seções, 2298px desktop / 4879px mobile | destaque + grade das 13 matérias; CTA único; sem atalhos concorrentes |
| Cliques até a aula | card → matéria → "Abrir aula" = 2 (sem caminho de 1 clique no destaque) | destaque **Continuar estudando = 1 clique** (desktop e mobile); card → matéria → "Abrir aula" = 2 (meta ≤2) |
| Aula | dentro do layout com topbar/sidebar | imersiva: sem topbar/bottom nav, sair discreto, modo foco, largura de leitura, progresso, anterior/próximo |
| Foco | in-app fora do sistema (cards/emojis) e standalone com fetch de API em estático (erro no console) | in-app e standalone no mesmo sistema: picker, rail numerado, timer 25min, claro/escuro, console limpo |
| Capturas | 32 PNGs "antes" (6 telas × 2 devices × 2 temas + 8 fricções) | 26 PNGs "depois" (24 telas + 2 standalone foco) + 26 ao vivo |

### Inventário antes → depois das 44 rotas antigas
- Antes: `docs/premium-proof/inventory-before.json` (8 grupos, 37 rotas de navegação + 7 internas = 44); `docs/premium-proof/ux/antes/diagnostico-antes.json`; sweep pós-mudança em `docs/premium-proof/ux/sweep-depois.json`.
- Depois (gerado por `tests/forge_ux_total_proof.py`, campo `inventory` em `prova-local.json`/`prova-live.json`): **0 rotas órfãs**; as 44 seguem aceitas por `canonicalPages()`/`goToPage` e todas têm localização na nova estrutura:
  - **Destinos primários**: `dashboard` → Início; `review` → Revisão; `settings` → Eu; `focus` → botão Continuar / Projetos / Mais ferramentas.
  - **Matéria → abas (ferramentas contextuais)**: **Aulas** (choose, adaptive, tracks, plan, study, studio, deep-lesson) · **Labs** (lab, labs10, crypto, catalog) · **Exercícios** (mistakes, feynman, whiteboard, mental, mastery10, master-exam, oral, bugs) · **Resumos** (library, richlib, books, summaries, flix, glossary, porque, protocol) · **Projetos** (projects, projects10, spec, graph, domain, trilha13, trilha14, stellar, tools, focus).
  - **Eu → Mais ferramentas**: 36 botões em 7 grupos repetem as rotas de apoio (mesmos destinos das abas + tools/stellar) para acesso direto.
  - **Rotas internas/fluxos**: `book` (Livros → abrir livro), `reader` (Livro → abrir leitor interno), `questions` (Livro → questões do livro), `book-summary` (Livros & Resumos → resumo), `deep-lesson` (Matéria → Aulas), `stellar`/`tools` (Matéria → Projetos e Mais ferramentas).
- Varredura 44 rotas (desktop 1360 + mobile 375): **44/44 renderizam** com `page`/`vpage` corretos, 0 erro de console, 0 overflow (inclusive `reader` com o leitor carregando PDF async).

### Provas desta missão (local + ao vivo no GitHub Pages, código final)
- `python -X utf8 tests/forge_ux_total_proof.py --base http://127.0.0.1:8765 --label local` → **63/63 PASS** (`docs/premium-proof/ux/prova-local.json`, screenshots em `docs/premium-proof/ux/depois/`).
- `python -X utf8 tests/forge_ux_total_proof.py --base https://jdocorte69-dev.github.io/forge-plataforma-estudos --label live --out docs/premium-proof/ux/live` → **63/63 PASS** em browser real no Pages (`docs/premium-proof/ux/prova-live.json`, 26 PNGs em `docs/premium-proof/ux/live/`). Chrome real via Playwright (`C:\Program Files\Google\Chrome\Application\chrome.exe`).
- **Cliques**: desktop e mobile, home com 13 cards/13 matérias · 563 aulas → `.fc-cta` abre `math-0-0` ("Operações e precedência") imersiva em **1 clique** (`topVisible=false`, `bottomVisible=false`, progresso, `#lessonPrevNext`, sair); card Matemática → matéria com 5 abas → "Abrir aula" = **2 cliques**.
- **Navegação/inventário**: 4 destinos visíveis iguais nos 2 viewports; template legado 8 grupos/37 rotas; 5 abas ativas com ferramentas contextuais; Eu `#moreTools` 36/7 grupos e 1 ação primária; 44 rotas cobertas (0 órfãs).
- **Teclado/busca**: 1º Tab = skip-link com outline visível → Enter vai para `#main`; Ctrl+K foca `#gsInput`; "derivada" → ArrowDown + Enter abre "Derivadas" imersiva e fecha overlay; Esc fecha; Alt+→ percorre aula → Revisão → Eu → Início; setas trocam abas; "Sair da aula" sai da imersão.
- **Preservação/estados vazios**: `forge.study.v10` + `.lastGood`; 2 concluídas no card; fila com o erro semeado; Eu 2/563; meta compacta; labs 67 (`LAB_CATALOG.length` e "Catálogo (67)"); busca vazia humana ("0 de 13 matérias"); foco picker com 563 opções e sessão 25min/1 primário/rail 8; reload preserva.
- **axe-core WCAG 2.2 AA** (`wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`): **0 violações em 40 estados do app** (10 telas: início, matéria, matéria/labs, aula, revisão, eu, eu+mais, foco picker, foco sessão, busca × desktop/mobile × claro/escuro) + **0 em 8 estados do foco standalone** (Hoje e Foco × 2 devices × 2 temas).
- **Estilo/alvos**: 0 gradientes, 0 azul/ciano legado (#38bdf8/#6366f1 etc.), 0 emoji-ícone em nav/ações/títulos, 0 alvos <44px (40 estados app + 8 standalone) e overflow 0 nas 24 capturas (desktop 1360×900 e mobile 375×812).
- **SW/offline**: raiz `forge-v140` → cache `forge-v140-cache` (350 assets, com `index.html` e `css/forge-ux.css`), controlado/ativado no local e no Pages, reload offline com 13 cards, 4 destinos, contador 13/563, 2 concluídas e `.lastGood`; foco standalone `forge-v9-0001` (10 assets, `hasIndex`) recarrega offline com 4 itens de navegação e aba ativa. Console/pageerror/requestfailed: **0** em toda a sessão (app + standalone + offline, local e live).
- **Smokes Node (rodada final)**: `forge-study-smoke` **50/50**; `forge-review-queue-smoke` 6/6; `forge-save-foundation-smoke` 7/7; `forge-audit-v124-smoke` 15/15; deep-dives/track smokes passam. Falhas pré-existentes inalteradas: `forge-daylocal-counts-smoke` 7/8 ("XP não conta duas vezes ao repetir exercício da mesma aula") e `forge16_curriculum_audit.mjs` exit 1 (gate de conteúdo `mathfund-0-1`).
- **Provas antigas conflitantes (não reescritas, documentadas)**: `tests/forge_premium_proof.py`, `tests/forge_catalogo_proof.py`, `tests/forge_browser_validation.py` e `tests/forge_axe_audit.py` fazem asserções da estrutura anterior (sidebar visível com 8 grupos, home com 4 atalhos `fc-quick`, `#f8Onboard`, modal "Mais páginas"); conflitam com a nova navegação de 4 destinos por desenho e foram superadas por `tests/forge_ux_total_proof.py`. `forge-study-smoke` foi atualizado e continua 50/50.

### Arquivos da missão
- Novos: `css/forge-ux.css`, `tests/forge_ux_total_proof.py`, `docs/PROMPT-FORGE-UX-TOTAL-IMERSAO.md`, `docs/premium-proof/ux/` (antes 32 PNGs + `diagnostico-antes.json`, depois 26 PNGs, live 26 PNGs, `prova-local.json`, `prova-live.json`, `sweep-depois.json`).
- Editados: `index.html` (4 destinos desktop/mobile, template legado, `forge-ux.css`, `#moreTools`), `js/app.js` (imersão da aula, `ForgeNav`, `goToPage`/`canonicalPages`, Revisão, Eu com 1 primário, rótulos A−/A/A+), `js/catalog.js` (home enxuta, `TOOL_LINKS`/`toolsFooter`, abas com ferramentas, `continueStudy` direto na aula), `js/focus.js` (picker/rail/timer sem emojis), `focus/index.html`, `focus/styles.css`, `focus/app.js` (health-check só 8000/`?api`), `focus/sw.js` (`forge-v9-0001` + limpeza restrita), `sw.js` (`forge-v140`, `forge-ux.css`, limpeza restrita), `docs/RELATORIO-FINAL-UNICO.md`.
- Commits/pushes: `145c31f` feat(ux): front em 4 destinos, aula imersiva, foco unificado e prova 63/63 (SW forge-v140) — push `aff92a8..145c31f`; commit seguinte registra a prova ao vivo e este relatório.

### Pendências reais desta missão
1. **Domínio total (562 aulas restantes, `mathfund-0-1` em diante)** — pendência separada de conteúdo; fora do escopo de frontend.
2. **`forge-daylocal-counts-smoke` 7/8** e **`forge16_curriculum_audit.mjs` exit 1** — falhas pré-existentes confirmadas antes desta missão.
3. **Testes browser legados** (`forge_premium_proof.py`, `forge_catalogo_proof.py`, `forge_browser_validation.py`, `forge_axe_audit.py`) — congelados para a estrutura anterior; não foram reescritos (decisão registrada).
4. **Validação humana em device real** (375px/desktop, toque/scroll/percepção) — o automatizado cobre 1360/375, teclado, claro/escuro, contraste e axe AA.
5. **Lighthouse/PWA real** — não medido nesta rodada (PWA offline provado por SW/cache/reload real).

---

## 0-D) Missão anterior — Premium no resto do app (2026-12-27, SW `forge-v139`)

### Prompt
- Arquivo: `docs/PROMPT-FORGE-PREMIUM-RESTO-APP.md` — 35 linhas, 1930 bytes, SHA-256 `F0D77FFD996276BA8A3EB781012F5D64AA08E298E43792DD5F3BFC5CDE73DEE3`.
- Escopo executado: inventariar **todas** as rotas/telas (44: 37 de navegação + 7 internas), aplicar o sistema premium (`css/forge-premium.css`) no restante do app — labs, trilhas/grafo, sala de estudo, treinamento/quadro, projetos, avaliações/domínio, biblioteca/resumos/livros, revisão, foco, busca, backup/configurações, modais e toasts — em claro e escuro, 375px sem overflow, alvos ≥44px, axe AA 0 nas principais, teclado/foco visível, `prefers-reduced-motion`, estados vazios bonitos, labs com catálogo por matéria + lab aberto legível + código/evidência no padrão da aula, sidebar revisada sem redundância visual; **sem** quebrar rotas, `forge.study.*`, catálogo 13 matérias/563 aulas, labs 67, foco, busca ou contadores.

### O que mudou (comportamento entregue)
- **Camada visual**: `css/forge-premium.css` cresceu para **8931 linhas / 220.618 bytes** (LF, UTF-8, 0 CRLF, 4 `@font-face`, 0 `gradient(`, 0 `blur(`, 0 variável CSS autorreferente), com as seções novas **15.1–15.22**: tokens legados remapeados para a paleta premium (`--f8-*`, `--f16-*`, `--f12-*`, `--panel2`, etc.), cabeçalhos editoriais e ritmo das páginas legadas, abas/filtros/chips neutros com destaque só no ativo, botões legados (secundário neutro, link sem preenchimento, CTA com destaque), blocos por família (FORGE 7/8/9/10/12/13/14/16), trilhas/módulos/aulas, páginas diversas (livro, leitor, estudo, revisão, ajustes, catálogo, plano, glossário, erros, foco, protocolo, criptografia, oral, caça-bugs), biblioteca/estantes/PDFs/Flix, laboratórios e simuladores (painéis, controles, tabelas, diagramas, terminal), blocos de código/tabelas no padrão da aula (fundo `#1B1916`, cabeçalho `#141311`, texto `#EFE8DC`, copiar 44px), ajustes responsivos 375px, busca global/resultados/estados vazios, alvos/foco/blocos roláveis, rail do modo foco, estados vazios de livro/leitor/questões e fórmulas longas.
- **Bug crítico de token corrigido**: `--surface-2: var(--surface-2); --surface-3: var(--surface-3);` (autorreferência cíclica) zerava `--surface-2`/`--surface-3`/`--panel2` nos dois temas; removido. Agora: claro `#EDE7DA`/`#E2DACA`, escuro `#221F1B`/`#2C2823`; aliases `--f8-surface-2`, `--f16-surface-2`, `--f12-surface-2` resolvem para o mesmo valor.
- **Labs**: `LogicSim.mount()`, `CpuSim.mount()` e `AiSim.mount()` agora montam **somente** na aba correspondente (`logic`/`cpu`/`ai`), sem empilhar nas outras 9 abas; 10 abas do `lab` e 4 do `labs10` com conteúdo real, overflow 0 e axe 0; catálogo de 67 labs agrupado por matéria.
- **Revisão espaçada**: criada `toggleFlashCard()` (revelar/ocultar resposta com `aria-expanded` real) e corrigido o rótulo `Difácil` → `Difícil` (3 ocorrências); cartão acessível por teclado, notas Errei/Difícil/Bom/Fácil/Pular presentes.
- **Leitor/livro/questões**: `#readerStage` virou região focável (`tabindex="0" role="region" aria-label="Página do PDF"`); estados vazios de leitor e questões redesenhados em card tracejado premium (`.book-empty`, eyebrow, lead, botão 44px, 100% no celular); livro com capa em `primary`, meta legível e link de fonte 44px sublinhado; importação de PDF real e leitor interno (PDF.js local) provados de ponta a ponta.
- **Busca global e acessibilidade**: removido `aria-selected` inválido dos botões de resultado (`.gs-result` agora usa `aria-current="true"` no ativo, via teclado); `pre` roláveis das views recebem `tabindex="0"`; `.gs-result`, `details > summary`, `input[type=color]`, abas, rail do foco (8 etapas ≥44px, ativo `primary`, concluído `success`, linha horizontal rolável ≤900px), `f8-info`, sliders e botões de copiar com alvo ≥44px e foco visível 2px.
- **Fórmulas longas no 375px**: `markWideMath()` marca fórmulas KaTeX inline que excedem o parágrafo (`.katex.katex-wide`, `inline-block`, `max-width:100%`, scroll horizontal interno e `tabindex="0"`) e blocos `.katex-display` roláveis (`.katex-scroll`); recalcula ao abrir `details` e em resize; `#view > * { min-width:0; max-width:100% }` e, ≤640px, `.card.prose` com `width:100%; max-width:100%` impedem que uma fórmula longa alargue o card na aula/prosa (bug real encontrado ao abrir o aprofundamento em 375px). Guardas evitam quebra em sandbox Node dos smokes.
- **Dados/encoding**: `js/data.js` com mojibake corrigido (72 linhas, travessões `—` em títulos/comentários; nenhum caractere inválido). `js/library-rich.js` com `aria-current` na busca. `js/book-reader.js` com estados vazios e foco.
- **PWA**: `sw.js` → **`forge-v139`** (`forge-v139-cache`), com `./sw-summaries.js` incorporado ao `APP_SHELL` (importado por `importScripts` e necessário offline): **349 assets** em cache; reload offline com 13 cards, tema e progresso.
- **Progresso preservado**: nenhuma chave nova; `localStorage` segue apenas `forge.study.v10` e `forge.study.v10.lastGood`; seed `math-0-0`/`math-0-1` → card Matemática 2/83 (2%), barra 2%, `aria-valuetext` "2 de 83 aulas concluídas (2%)", contador "13 matérias · 563 aulas", reload preserva e CTA abre `math-0-2`.
- **Sem** gradiente roxo/azul, glow, glass, emoji-ícone novo, venda/contas/backend; pt-BR com acento; sidebar mantida com 8 grupos sem redundância (item ativo `primary-soft` + barra inset, foco visível).

### Inventário das 44 telas e o que mudou em cada uma
Fonte: `docs/premium-proof/inventory-before.json` (8 grupos, 44 páginas, `errors: []`). Screenshots antes/depois: `docs/premium-proof/resto/antes|depois/` (120 + 120 PNGs; desktop 1360×900 e mobile 375×812; 16 telas também em claro). Estados: `docs/premium-proof/resto/estados/`.

| # | Grupo | Tela (rota) | O que mudou / o que foi provado |
|---|---|---|---|
| 1 | Meu aprendizado | Painel geral (`dashboard`) | Já premium da missão anterior; revalidada nos 4 combos (rotas, axe, overflow, alvos, mojibake) e no fluxo de progresso/CTA; busca global e estados integrados. |
| 2 | Meu aprendizado | Escolher minha aula (`choose`) | Seção 15.5: cabeçalho editorial, card de ação clara, pills e botões nos tokens, respiro e hierarquia; AA 0, 375px sem overflow. |
| 3 | Meu aprendizado | Aprendizado adaptativo (`adaptive`) | Seção 15.6: hero, recomendação, cards de evidência, ações no sistema; AA 0 nos dois viewports. |
| 4 | Meu aprendizado | Trilhas e aulas (`tracks`) | Seção 15.12: cabeçalho editorial, filtros/abas ≥44px, módulos e aulas em cards/listas com status nos tokens, botões no padrão; 375px sem overflow. |
| 5 | Meu aprendizado | Modo foco (`focus`) | Seções 15.13/15.20: picker, timer, metas e histórico no sistema; rail de 8 etapas ≥44px (surface/surface-2, ativo primary, concluído success; linha rolável ≤900px); invariante da etapa 1 preservada; axe 0. |
| 6 | Meu aprendizado | Progresso e backup (`settings`) | Seção 15.13: cards de resumo/exportar/importar/meta semanal, inputs e botões nos tokens; toast visível nos tokens; AA 0. |
| 7 | Trilhas & Grafo | Grafo de conhecimento (`graph`) | Seção 15.10: cabeçalho, nós/lista com 160 alvos ≥44px, cards de ordem segura e pills no sistema; AA 0, sem overflow. |
| 8 | Trilhas & Grafo | Mapa de domínio (`domain`) | Seção 15.13: seções, indicadores honestos, cards e pills nos tokens; AA 0. |
| 9 | Trilhas & Grafo | Trilha 13 — Cálculo Mental (`trilha13`) | Seção 15.9 (f9-shell/hero/cards): visual premium sem gradiente/glass; AA 0 e 375px ok. |
| 10 | Trilhas & Grafo | Trilha 14 — Literatura, Filosofia e Fé (`trilha14`) | Seção 15.9: mesmo sistema da Trilha 13 em cards, pills e ações; AA 0 e 375px ok. |
| 11 | Sala de estudo | Sala unificada (`studio`) | Seção 15.10: cabeçalho f10, seções, cards, abas e controles no sistema; AA 0. |
| 12 | Sala de estudo | Aprenda a estudar (`study`) | Seção 15.13: 5 abas (tutorial, sessão, tutor, artigo, lacunas) ≥44px, cards e tabela com scroll; 375px sem overflow; AA 0. |
| 13 | Sala de estudo | Meu plano (`plan`) | Seção 15.13: formulário, cards e cronograma (tabela rolável) nos tokens; inputs e botões no sistema; AA 0. |
| 14 | Sala de estudo | Revisão espaçada (`review`) | Seção 15.13: flashcard clicável com `aria-expanded` e `toggleFlashCard()` funcional; botões Errei/Difícil/Bom/Fácil/Pular; AA 0 nos dois viewports. |
| 15 | Laboratórios | Laboratórios (`lab`) | Seções 15.15/15.16: 10 abas ≥44px (Linux, C, Matemática, Engenharia, Redes, Banco de dados, Lógica, CPU, IA, Catálogo); terminal/editor/fórmulas/simuladores no padrão, código escuro e evidência como na aula; montagem condicional dos simuladores; AA 0 nas 10 abas. |
| 16 | Laboratórios | Física, Química e Big-O (`labs10`) | Seção 15.10: 4 abas (Cinemática, Forças, Química, Big-O) com cards, tabelas e controles no sistema; conteúdo alterna sem overflow. |
| 17 | Laboratórios | Laboratório crypto (`crypto`) | Seção 15.13: sliders com alvo ≥44px, cards, tabela e saída em bloco de código; AA 0. |
| 18 | Laboratórios | Catálogo de labs 67 (`catalog`) | Seções 15.13/15.15: catálogo agrupado por matéria em cards editoriais, pills de execução, contadores e detalhes; AA 0. |
| 19 | Treinamento & Quadro | Academia Mental (`mental`) | Seção 15.9: cards das operações, botões e estados nos tokens; AA 0, 375px ok. |
| 20 | Treinamento & Quadro | Quadro branco vetorial (`whiteboard`) | Seção 15.10: cabeçalho, toolbar/controles e canvas em card do sistema; AA 0. |
| 21 | Treinamento & Quadro | Técnica Feynman (`feynman`) | Seção 15.13: cards, checklist e textarea no sistema; AA 0. |
| 22 | Treinamento & Quadro | Caderno de erros (`mistakes`) | Seção 15.13: cards de taxonomia e histórico em tokens; AA 0. |
| 23 | Projetos & Desafios | Projetos integradores (`projects`) | Seção 15.13: cards de projeto, checklists com alvo ≥44px e progresso nos tokens; AA 0. |
| 24 | Projetos & Desafios | Portfólio FORGE 10 (`projects10`) | Seção 15.10: seções e cards de portfólio/evidência no sistema; AA 0. |
| 25 | Projetos & Desafios | Caça-bugs diário (`bugs`) | Seção 15.13: fluxo de diagnóstico + autópsia em cards e callouts; registrar diagnóstico funciona; axe 0 no estado. |
| 26 | Projetos & Desafios | Prova oral (`oral`) | Seção 15.13: tópicos, iniciar prova e painel do examinador nos tokens; axe 0 no estado ativo. |
| 27 | Avaliações & Domínio | Domínio N0–N8 (`mastery10`) | Seção 15.10: escala, barras e cards de evidência no sistema; AA 0. |
| 28 | Avaliações & Domínio | Simulado Master 50 (`master-exam`) | Seção 15.10: cabeçalho, 5 blocos, 200 inputs via labels/checks ≥44px e tabelas; AA 0. |
| 29 | Avaliações & Domínio | Método FORGE N0–N8 (`spec`) | Seção 15.7 (f12): cabeçalho, 6 abas com painéis distintos, tabelas roláveis e templates em bloco de código; AA 0. |
| 30 | Avaliações & Domínio | O Porquê de Tudo (`porque`) | Seção 15.11 (f16): meta/chips, seções, callouts e código no padrão da aula; AA 0. |
| 31 | Avaliações & Domínio | Protocolo de estudo (`protocol`) | Seções 15.11/15.13: passos, seções e botões nos tokens; AA 0. |
| 32 | Minha Biblioteca | Biblioteca unificada (`library`) | Seções 15.8/15.14: 4 abas (livros, PDFs, resumos, catálogo), estantes, busca e cards no sistema; AA 0. |
| 33 | Minha Biblioteca | Biblioteca rica (`richlib`) | Seção 15.8: busca/filtros e resultados (`.gs-result` quando busca global), capas e cards premium; AA 0. |
| 34 | Minha Biblioteca | Livros em PDF 24 (`books`) | Seções 15.8/15.14: cards com capa, meta e ações; importação/leitura de PDF; AA 0. |
| 35 | Minha Biblioteca | Livros & Resumos 233 (`summaries`) | Seções 15.8/15.14: busca no acervo, cards e leitor de resumos nos tokens; AA 0. |
| 36 | Minha Biblioteca | Catálogo AssaadFlix (`flix`) | Seções 15.9/15.14: 4 estantes, cards de livro e filtros no sistema; 4 painéis distintos; AA 0. |
| 37 | Minha Biblioteca | Glossário (`glossary`) | Seção 15.13: busca e cards de definições no sistema; AA 0. |
| 38 | Internas | Aula do Universo Narrado (`deep-lesson`) | Seção 15.16: código/evidência no padrão da aula, `pre` rolável com `tabindex="0"` e foco visível; AA 0. |
| 39 | Internas | Livro — detalhe (`book`) | Seção 15.13: capa em `primary`, metadados com largura legível, link de fonte 44px sublinhado, ações no sistema; AA 0. |
| 40 | Internas | Leitor interno (`reader`) | Seções 15.13/15.21: estado vazio em card tracejado premium ("Não foi possível abrir o PDF") + leitor real com `#readerStage` focável, toolbar, busca, anotações; PDF real de 99 páginas importado e paginado; AA 0. |
| 41 | Internas | Questões do livro (`questions`) | Seção 15.21: estado vazio "Questões do livro" em card tracejado, eyebrow, lead e botão 44px; AA 0 (desktop + 375). |
| 42 | Internas | Mapa estelar da matemática (`stellar`) | Seção 15.11: seções/etapas e tabelas nos tokens; AA 0. |
| 43 | Internas | Hub de ferramentas vivas (`tools`) | Seção 15.11: cards e ferramentas no sistema; AA 0. |
| 44 | Internas | Resumo do livro (`book-summary`) | Seções 15.11/15.13: leitura do resumo com tipografia e navegação premium; AA 0. |

**Transversal**: modais (busca global e detalhe de lab) e toasts no sistema (seção 7, sem glass, z 2000); botões/inputs/selects/textareas/tabelas/gráficos nos tokens; estados vazios (15.18/15.21); foco visível 2px e skip-link; `prefers-reduced-motion` zera transições/animações; 0 requisições externas e console/rede limpos.

### Provas desta missão (local + ao vivo no GitHub Pages, código final)
- `python -X utf8 tests/forge_premium_resto_proof.py` → **35/35 PASS** (log `docs/premium-proof/resto/log-resto-proof-local.txt`, JSON `proof-resto-local.json`, ~180s):
  - Estático: prompt 35 linhas/SHA confere; CSS 0 gradient/blur, 0 var cíclica, 4 `@font-face`, 8931 linhas/220.618 bytes; SW `forge-v139` com CSS/4 fontes/JS do resto; inventário 44 telas/8 grupos; 120 PNGs antes + 120 depois espelhados (44 telas × 2 viewports + 16 claras × 2), 16 telas claras, todos PNG válidos ≥8 KB.
  - Varredura **44 rotas × 4 combos** (desktop 1360×900 dark/light + mobile 375×812 dark/light): 0 overflow, 0 mojibake, 0 alvo <44px, 0 texto vazio; **axe-core WCAG 2.2 AA 0 violações em 209 execuções** (176 varredura de rotas + abas, fluxos e estados).
  - Tokens/aliases nos 2 temas (claro `#EDE7DA`/`#E2DACA`, escuro `#221F1B`/`#2C2823`), troca de tema persiste, toast visível nos tokens, skip-link 2px via Tab, `prefers-reduced-motion` zera transições/animação.
  - Busca global (desktop dark e 375 light): 14 resultados, ArrowDown+Enter abre a aula, Escape fecha, `aria-current` no ativo, axe 0; aula aberta com fórmula longa sem overflow em 375px após abrir/fechar a busca.
  - `lab`: 10 abas corretas, overflow 0 e axe 0 (desktop dark e 375 light); terminal simulado executa `help` (615 chars). `labs10`: 4 abas distintas. `library`: 4 abas. `flix`: 4 estantes distintas. `spec`: 6 painéis distintos. `study` 375: 5 abas.
  - Foco (desktop dark + 375 light): picker → sessão, rail 8 botões ≥44px com ativo distinto, etapa 1 permanece sem conclusão e abre a etapa 2 ao marcar "Concluí esta etapa", axe 0.
  - Revisão (desktop light + 375 dark): cartão revela resposta (`aria-expanded`), notas presentes, axe 0.
  - Caça-bugs: diagnóstico registrado + autópsia, axe 0. Prova oral: sessão iniciada, axe 0.
  - Livro: capa `primary`, meta legível, link 44px sublinhado, axe 0. Estados vazios de leitor/questões (dark/light + 375): card tracejado, botão ≥44px, axe 0. Leitor: importa PDF real (99 páginas), abre no canvas, `readerStage` `tabindex=0`, avança para página 2, volta ao livro, axe 0.
  - Progresso: seed `math-0-0`/`math-0-1` → 2/83 (2%), `aria-valuetext` "2 de 83 aulas concluídas (2%)", contador "13 matérias · 563 aulas", apenas `forge.study.v10` + `forge.study.v10.lastGood`, reload preserva, CTA abre `math-0-2`.
  - PWA offline: `forge-v139-cache` ativo, 349 assets (CSS premium, 4 fontes, JS do resto, `sw-summaries.js`, catálogo), página controlada; reload offline com 13 cards, tema escuro e 2%.
  - Console/rede: 0 erros, 0 pageerrors, 0 requestfailed, 0 HTTP ≥400, 0 requisições externas em toda a sessão.
- `python -X utf8 tests/forge_premium_proof.py` (prova legada da missão anterior) → **21/21 PASS** (log `docs/premium-proof/resto/log-premium-proof.txt`).
- Screenshots: `rest_shots.py depois` regenerou os **120 PNGs** de `docs/premium-proof/resto/depois/` com `errors: []`, overflow 0 em todas as 44 rotas (log `log-shots-depois.txt`); contact sheets desktop/mobile dark/light revisados; `shots-antes.json` e `shots-depois.json` sem erros.
- Smokes Node (rodada final): `forge-study-smoke` **50/50**; `forge-audit-v124-smoke` 15/15; `forge-review-queue-smoke` 6/6; `forge-save-foundation-smoke` 7/7; deep-dives **317/1047/488/647/187/457/487/277/357 passed, 0 failed**; **`forge-daylocal-counts-smoke` 7/8** (falha pré-existente: "XP não conta duas vezes ao repetir exercício da mesma aula"); **`forge16_curriculum_audit.mjs` exit 1** (pré-existente, GATE ESTRUTURAL de conteúdo `mathfund-0-1`).
- `forge-study-smoke` pegou uma regressão real durante a rodada: `window.addEventListener("resize", ...)` de `markWideMath` quebrava o sandbox Node ("window.addEventListener is not a function"); guardado com `typeof window.addEventListener === "function"` e a suíte voltou a 50/50.

### Prova ao vivo no GitHub Pages (2026-12-27, deploy do commit `411c13d`)
- Pages publicado e verificado com cache-bust: `sw.js` 200 → **`VERSION forge-v139`**, `index.html` 200 (29.182 B), `css/forge-premium.css` 200 (220.618 B), `js/app.js` 200, `js/book-reader.js` 200, `js/library-rich.js` 200, `sw-summaries.js` 200, fonte `fraunces-latin.woff2` 200 (log `docs/premium-proof/resto/proof-live.txt`).
- `FORGE_BASE='https://jdocorte69-dev.github.io/forge-plataforma-estudos/index.html' AXE_SCOPE=main PROOF_LABEL=live python -X utf8 tests/forge_premium_resto_proof.py` → **35/35 PASS** em browser real (Playwright/Chromium), ~196s (log `docs/premium-proof/resto/log-resto-proof-live.txt`, JSON `proof-resto-live.json`):
  - **44 rotas × 4 combos = 176 navegações ao vivo** (desktop 1360×900 e mobile 375×812, dark/light): 0 overflow, 0 mojibake, 0 alvo <44px, 0 texto vazio; **axe-core WCAG 2.2 AA 0 violações em 165 execuções** (33 rotas principais + abas + fluxos + estados, incluindo lista completa de 44 rotas nos 4 combos sem axe quando fora do escopo `main`).
  - Fluxos clicados no Pages: busca global (14 resultados, ArrowDown+Enter abre aula, Escape fecha, `aria-current`), `lab` 10 abas + terminal `help`, `labs10` 4 abas, `library` 4 abas, `flix` 4 estantes, `spec` 6 painéis, `study` 5 abas em 375, foco (picker → sessão, rail 8 etapas, invariante da etapa 1, etapa 2), revisão (revelar resposta + notas), caça-bugs (diagnóstico + autópsia), prova oral, livro, estados vazios de leitor/questões, importação de PDF real (99 páginas) + leitura/paginação, progresso preservado (`forge.study.v10` + `.lastGood`, 2/83 = 2%, contador 13 matérias/563 aulas, reload e CTA `math-0-2`), PWA offline (`forge-v139-cache`, 349 assets, controlado, reload offline com 13 cards/tema/progresso).
  - Console/pageerror/requestfailed/HTTP≥400/requisições externas: **zero** em toda a sessão ao vivo.
- Screenshots ao vivo extras em `docs/premium-proof/resto/live/` (8 PNGs, desktop 1360×900 e mobile 375×812, dark/light, `live-shots.json`): dashboard, tracks, lab e catalog (desktop dark), library e study (desktop light), review (mobile dark), focus (mobile light); todos `overflowX=0`, SW controlando, console/rede zero. Revisados visualmente (paleta, tipografia, sidebar, tabs, rail do foco, terminal).

### Pendências reais desta missão
1. **Conteúdo domínio total (562 aulas, `mathfund-0-1` em diante)** — pendência separada, fora do escopo de frontend; segue em 1/563 no padrão do plano.
2. **`forge-daylocal-counts-smoke` 7/8** — falha pré-existente (XP idempotente) confirmada no HEAD limpo antes desta missão.
3. **`forge16_curriculum_audit.mjs` exit 1** — GATE ESTRUTURAL de conteúdo pré-existente (`mathfund-0-1`).
4. **Testes browser legados** (`tests/forge_browser_validation.py`, `tests/forge_axe_audit.py`) — asserções da home antiga (`#f8Onboard`), superados pelas provas atuais.
5. **Validação humana em device real** (375px/desktop, toque/scroll/percepção) — o automatizado cobre 1360/375, teclado, reduced-motion, contraste e axe AA.
6. **Labs com auto-validação por resposta** — 0/67 (schema atual: rubrica + evidência manual); mudança de produto.
7. **Lighthouse/PWA real** — não medido nesta rodada (PWA offline provado por SW/cache/reload).
8. **Sem pagamento/contas/venda/backend** — nada adicionado (regra respeitada).

---

## 0-B) Missão anterior — Frontend Premium de verdade (2026-12-27)

### Prompt
- Arquivo: `docs/PROMPT-FORGE-FRONTEND-PREMIUM.md` — 43 linhas, SHA-256 `3b2cd489c990fd7295b7ef93c1067ee64dfb1007834260e1a49294593aec186c`.
- Escopo executado: redesign visual premium do app inteiro (paleta própria, tipografia self-hosted, cards de matéria como modelos com arte própria, sidebar/topbar/bottom-nav, página da matéria, aula/leitura/código/exercícios, claro e escuro), sem quebrar catálogo, rotas, contadores ou `forge.study.*`.

### O que mudou (comportamento entregue)
- **Paleta própria e sóbria** (`css/forge-premium.css`, tokens em `:root` e nos dois temas): claro off-white quente `#F4F0E7`, superfícies `#FFFDF8`/`#EDE7DA`/`#E2DACA`, texto `#1D1A16`, muted `#5D564B`, destaque crimson `#9C1F2E` (soft `#F5E4E1`, on-primary `#FFF9F2`), semânticos AA (success `#2E6B47`, warn `#855510`, info `#3F5D6B`, danger `#A02430`); escuro grafite `#12110F`, superfícies `#1A1815`/`#221F1B`/`#2C2823`, texto `#F1EBE1`, muted `#B7AEA0`, destaque `#E8917F` (soft `#32201D`), semânticos AA. 1 cor de ação; `theme-color` `#9C1F2E`; **sem** gradiente roxo/azul, glow, neon ou glass: `backdrop-filter` removido de topbar/sidebar/bottom-nav/modal e gradientes legados (`forge.css`, `forge16-redesign.css`, `forge-plus.css` rise/shine) sobrescritos por último.
- **Tipografia real self-hosted** (`fonts/`): Fraunces 700 + itálico (títulos/display), Manrope (corpo/UI), JetBrains Mono (código/contadores/números), 4 `.woff2` (204888 bytes no total), `@font-face` com `font-display: swap`, preload de Fraunces/Manrope com `crossorigin` no `index.html`; **Google Fonts removido** (zero CDN; nenhuma requisição externa).
- **Cards de matéria como modelos** (`js/catalog.js` → `SIG`/`ART`/`sigColor`/`artHTML`): 13 artes vetoriais SVG inline próprias por matéria (motivo geométrico: curva/coordenadas em Matemática, grade+pontos em Fundamentos, blocos+chaves em C, terminal em Linux, malha de rede, cilindro+tabela em Banco de Dados, módulos em Software, chip+barramentos em Sistemas, CPU em Arquitetura, instruções em Assembly, rede neural em IA, escudo em Cybersecurity, engrenagem/chave em Segurança), cor-assinatura `--fc-sig` distinta por matéria (13 cores), arte full-bleed no topo do card, selo `--fc-mono` 34×34, nível N1–N7, título Fraunces 1.38rem, frase curta, barra e legenda tabular; hover com elevação sutil (`translateY(-3px)` + borda na cor-assinatura); clique no card inteiro via `.fc-card-open::after` (com `transform: none` no `:active` para o overlay não encolher durante o clique). Arte decorativa também no cabeçalho da página da matéria (300×150, oculta ≤1150px).
- **Sidebar, topbar e bottom-nav no mesmo sistema**: sidebar 268px em surface com borda, brand Fraunces com ponto crimson, 8 grupos em acordeão sem caixa/sombra (chevron em traço girado 45°), labels `.72rem` uppercase faint, itens em linha com ícones de linha 18px (`.f16-ico`, biblioteca única), estado ativo `primary-soft` + texto primary + barra inset 3px, links externos; topbar sem blur; bottom-nav mobile 375px sem blur, alvos ≥44px; modal "Mais páginas" z-index 2000 acima da bottom-nav (1000), surface, raio 14, scroll interno, sem glass.
- **Página da matéria**: cabeçalho editorial (status "Matéria", nível, título Fraunces `clamp(2rem,3.8vw,2.7rem)`, descrição, progresso e **Continuar estudando** sólido), abas underline no desktop (44px, sem caixa, ativo com border-bottom primary e contador em pill primary), **grade de 3 colunas no mobile** (5 abas em 2 linhas, todas visíveis, 44px), módulos em cards, pílulas de status (Concluída `success-soft`, Disponível `info-soft`, Bloqueada neutra), botões Abrir/Revisar/Foco e ações ≥44px, labs/exercícios/resumos/projetos/empty state em tokens.
- **Aula**: topo em linha (Voltar às trilhas/Voltar à matéria ghost + Estudar no modo foco primary), eyebrow sem pílula, h1 Fraunces, chips neutros, cards flat surface, `.genesis-step` só com separadores neutros (barras coloridas laterais legadas removidas), leitura **74ch** (719px, padding 30/34px, linha 1.78; mobile 20/18px), callout surface-2 com barra 3px primary, **bloco de código escuro fixo nos dois temas** (`#1B1916`, cabeçalho `#141311`, texto `#EFE8DC`, JetBrains Mono 0.85rem, botão Copiar 36px transparente `#D8D0C2`/borda `#3A342C`), exercícios `.q`/`.check` 44px, radios `accent-color: primary`, feedback good/bad/muted e `#scoreBox` em tokens, prev/next sticky (8px no desktop; acima da bottom-nav no mobile), conclusão e `lesson-complete` em tokens.
- **Microinterações e acessibilidade**: transições curtas (0.18s), foco visível (skip-link e card com outline 2px, `#F2C879` no escuro), `prefers-reduced-motion: reduce` zera transições/hover/animação de barra; mobile 375px sem overflow; alvos ≥44px; contraste AA (30 pares de tokens ≥4.5:1; menor 5.32:1).
- **Regras**: pt-BR com acento; datas America/Sao_Paulo preservadas; sem emoji-ícone; sem pagamento/contas/venda; `forge.study.*` intacto (`forge.study.v10`, `forge.study.v10.lastGood`); contadores fecham 13 matérias / 563 aulas (Aulas 83, Labs 15, Exercícios 830, Resumos 21, Projetos 2 em Matemática).
- **SW**: `VERSION = "forge-v138"`; `css/forge-premium.css` e as 4 fontes adicionadas ao `APP_SHELL` (348 assets em cache), estratégia network-first (`revalidate`) mantida.

### Arquitetura (arquivos da missão)
- Novos: `css/forge-premium.css` (2980 linhas, 78075 bytes — camada final carregada por último), `fonts/` (4 `.woff2`), `docs/PROMPT-FORGE-FRONTEND-PREMIUM.md`, `tests/forge_premium_shots.py` (122 linhas, 20 telas), `tests/forge_premium_proof.py` (21 verificações), `docs/premium-proof/` (40 PNGs antes/depois + logs).
- Editados: `index.html` (theme-color, preloads, remoção do Google Fonts, link `forge-premium.css` após `forge-catalogo.css`), `js/catalog.js` (SIG/ART/artHTML + arte nos cards e no cabeçalho da matéria), `sw.js` (`forge-v138` + 5 assets), `tests/forge_catalogo_proof.py` (checagem SW dinâmica: versão lida de `sw.js`, 7 assets obrigatórios no cache, offline 13 cards), `docs/RELATORIO-FINAL-UNICO.md`, `docs/catalog-proof/depois-*.png` (6 PNGs regenerados pelo proof do catálogo já com a camada premium).

### Prova em browser real (Playwright/Chromium headless, servidor local `tests/serve_prod.py 8765`)
`python -X utf8 tests/forge_premium_proof.py` → **21/21 verificações passaram, 0 falharam** (log `docs/premium-proof/log-premium-proof.txt`):
- **Estático**: 4 fontes (204888 B), 4 `@font-face` com swap, Google Fonts ausente do `index.html`, preloads com `crossorigin`, CSS final após o catálogo, sem `gradient(`/`blur(` no arquivo, SW `forge-v138`, 40 screenshots antes/depois válidos.
- **Fontes**: 4 woff2 servidos 200 do próprio domínio; `document.fonts` com Fraunces normal/itálico, Manrope e JetBrains Mono carregadas; corpo Manrope, títulos Fraunces; zero requisições externas/CDN.
- **Tokens e contraste**: claro `#F4F0E7`/`#9C1F2E` e escuro `#12110F`/`#E8917F` aplicados; shell sem gradiente/blur; 30 pares de tokens ≥4.5:1 (menor 5.32:1, warn/warn-soft claro).
- **Home**: 13 cards com SVG próprio (≥3 formas) e 13 `--fc-sig` distintos; hover `-3px`; clique real no centro abre Matemática; durante o `:active` o overlay permanece 324×307 e o botão mantém `transform` neutro.
- **Progresso**: seed `math-0-0`/`math-0-1` → card "83 aulas 2 concluídas · 2%", barra 2%, `aria-valuetext` "2 de 83 aulas concluídas (2%)", CTA "Continuar estudando" abre `math-0-2`; reload preserva; chaves apenas `forge.study.v10` e `forge.study.v10.lastGood`.
- **Matéria desktop**: arte no cabeçalho, 14 módulos, 5 abas underline 44px (ativo transparente + border-bottom primary, contador pill primary), status Concluída/Disponível/Bloqueada em tokens, contadores labs 15 / exercícios 83 / resumos 21 / projetos 2 (+2 portfólio, 22 checks), sem overflow.
- **Matéria 375px**: abas em grade 3 colunas (5 abas em 2 linhas, 44px), sem overflow horizontal nas 5 abas, CTA e ações de aula ≥44px.
- **Aula desktop**: topo em linha (3 botões ≥44px: 2 ghost + 1 primary), leitura 74ch (Manrope 17px, linha 1.78, padding 34px, raio 14px), 7 blocos `.genesis-step` (6 passos + aprofundamento) só com separadores neutros, 8 links de seção ≥44px, callout surface-2 + barra primary 3px, bloco de código escuro (`#1B1916`/`#141311`/`#EFE8DC`/JetBrains Mono, botão Copiar 36px transparente `#D8D0C2`) validado nos temas escuro e claro, prev/next sticky.
- **Exercícios**: feedback good/muted/bad e `#scoreBox` nos tokens semânticos (success/danger/muted/primary-soft).
- **Aula 375px**: sem overflow, 2 "Voltar" na mesma linha + CTA primário 100% (≥300px), leitura 18px, prev/next sticky 76px (acima da bottom-nav), bottom-nav 44px+, padding inferior do main ≥80px.
- **Modal Mais páginas 375px**: overlay z 2000 > bottom-nav 1000, sem blur, surface/raio 14, scroll interno, 30 itens ≥44px, fecha.
- **Sidebar**: 268px, 8 grupos sem caixa, labels uppercase faint, ativo `primary-soft` + barra inset 3px, ícone 18px, acordeão abre/fecha, claro e escuro.
- **Foco e movimento**: Tab mostra outline 2px no skip-link; card focado outline 2px `#F2C879` (offset 3px); `prefers-reduced-motion` zera transições, hover e animação da barra.
- **axe-core (WCAG 2.2 AA — wcag2a/2aa/21a/21aa/22aa)**: **0 violações em 23 telas** — 9 desktop escuro (home, Matemática 5 abas, aula, aula corrigida, aula com código), 4 desktop claro (home, Matemática, aula, aula com código), 6 mobile escuro 375 (home, Matemática aulas/resumos/projetos, aula, modal), 4 mobile claro (home, Matemática, aula, modal).
- **PWA**: SW `forge-v138-cache` ativo com 348 assets (CSS + 4 fontes em cache), reload offline com 13 cards e progresso; console/pageerror/requestfailed externos: **zero**.
- `python -X utf8 tests/forge_catalogo_proof.py` → **27/27** (log `docs/premium-proof/log-catalogo-proof.txt`): contrato do catálogo intacto (home, 13 matérias × 5 abas, contadores, foco, axe 17 telas, SW dinâmico `forge-v138` offline).

### Screenshots antes → depois (`docs/premium-proof/`, desktop 1360×900 e mobile 375×812, claro e escuro)
| Tela | Antes | Depois |
|---|---|---|
| Home desktop escuro | [antes](premium-proof/antes-home-desktop-dark.png) | [depois](premium-proof/depois-home-desktop-dark.png) |
| Home desktop claro | [antes](premium-proof/antes-home-desktop-light.png) | [depois](premium-proof/depois-home-desktop-light.png) |
| Home 375 escuro | [antes](premium-proof/antes-home-375-dark.png) | [depois](premium-proof/depois-home-375-dark.png) |
| Home 375 claro | [antes](premium-proof/antes-home-375-light.png) | [depois](premium-proof/depois-home-375-light.png) |
| Matemática desktop escuro | [antes](premium-proof/antes-materia-desktop-dark.png) | [depois](premium-proof/depois-materia-desktop-dark.png) |
| Matemática desktop claro | [antes](premium-proof/antes-materia-desktop-light.png) | [depois](premium-proof/depois-materia-desktop-light.png) |
| Matemática 375 escuro | [antes](premium-proof/antes-materia-375-dark.png) | [depois](premium-proof/depois-materia-375-dark.png) |
| Matemática 375 claro | [antes](premium-proof/antes-materia-375-light.png) | [depois](premium-proof/depois-materia-375-light.png) |
| Aula desktop escuro | [antes](premium-proof/antes-aula-desktop-dark.png) | [depois](premium-proof/depois-aula-desktop-dark.png) |
| Aula desktop claro | [antes](premium-proof/antes-aula-desktop-light.png) | [depois](premium-proof/depois-aula-desktop-light.png) |
| Aula 375 escuro | [antes](premium-proof/antes-aula-375-dark.png) | [depois](premium-proof/depois-aula-375-dark.png) |
| Aula 375 claro | [antes](premium-proof/antes-aula-375-light.png) | [depois](premium-proof/depois-aula-375-light.png) |
| Aula leitura desktop escuro | [antes](premium-proof/antes-aula-leitura-desktop-dark.png) | [depois](premium-proof/depois-aula-leitura-desktop-dark.png) |
| Aula leitura desktop claro | [antes](premium-proof/antes-aula-leitura-desktop-light.png) | [depois](premium-proof/depois-aula-leitura-desktop-light.png) |
| Aula leitura 375 escuro | [antes](premium-proof/antes-aula-leitura-375-dark.png) | [depois](premium-proof/depois-aula-leitura-375-dark.png) |
| Aula leitura 375 claro | [antes](premium-proof/antes-aula-leitura-375-light.png) | [depois](premium-proof/depois-aula-leitura-375-light.png) |
| Sidebar desktop escuro | [antes](premium-proof/antes-sidebar-desktop-dark.png) | [depois](premium-proof/depois-sidebar-desktop-dark.png) |
| Sidebar desktop claro | [antes](premium-proof/antes-sidebar-desktop-light.png) | [depois](premium-proof/depois-sidebar-desktop-light.png) |
| Sidebar 375 escuro | [antes](premium-proof/antes-sidebar-375-dark.png) | [depois](premium-proof/depois-sidebar-375-dark.png) |
| Sidebar 375 claro | [antes](premium-proof/antes-sidebar-375-light.png) | [depois](premium-proof/depois-sidebar-375-light.png) |

![Home desktop escuro — depois](premium-proof/depois-home-desktop-dark.png)
![Home 375 claro — depois](premium-proof/depois-home-375-light.png)
![Matemática desktop claro — depois](premium-proof/depois-materia-desktop-light.png)
![Aula leitura desktop escuro — depois](premium-proof/depois-aula-leitura-desktop-dark.png)

### Smokes e regressão (números reais desta execução, logs em `docs/premium-proof/`)
| Teste | Resultado |
|---|---|
| `node --check js/catalog.js js/app.js js/forge16-ui.js sw.js` | OK (exit 0) |
| `tests/forge_premium_proof.py` | **21/21 PASS** |
| `tests/forge_catalogo_proof.py` | **27/27 PASS** |
| `tests/forge-study-smoke.mjs` | **50/50 PASS** |
| `tests/forge-audit-v124-smoke.mjs` | **15/15 PASS** |
| `tests/forge-review-queue-smoke.mjs` | **6/6 PASS** |
| `tests/forge-save-foundation-smoke.mjs` | **7/7 PASS** |
| Deep-dives (sistemas, C, Linux, redes, bancos, IA/LLMs, cybersecurity, segurança, assembly) | **317/1047/488/647/187/457/487/277/357 passed, 0 failed** |
| `tests/forge_projects_validate.py` | **8/8 projetos aprovados** |
| `tests/forge13_pure_checks.py` | **7/7 PASS** |
| `tests/forge-daylocal-counts-smoke.mjs` | **7/8** — 1 FAIL **pré-existente** ("XP não conta duas vezes ao repetir exercício da mesma aula") |

### Pendências reais desta missão
1. **Conteúdo domínio total (`mathfund-0-1` em diante, 562 aulas)** — inalterado; fora do escopo de frontend.
2. **`forge-daylocal-counts-smoke` 7/8** — falha pré-existente (XP idempotente), confirmada antes desta camada.
3. **Testes browser legados** (`forge_browser_validation.py`, `forge_axe_audit.py`) — superados (asserções da home antiga `#f8Onboard`).
4. **Validação humana em device real** — 375px/desktop em aparelho físico (toque/scroll/percepção de contraste e tipografia); o automatizado cobre 375/1360, teclado, reduced-motion, contraste e axe AA.
5. **Labs com auto-validação por resposta**: 0/67 (inalterado); **Lighthouse/PWA real** e axe no restante do app fora da superfície nova/página da matéria/aula seguem não medidos.
6. **Sem pagamento/contas/venda**: nada adicionado (regra respeitada).

---

## 0-A) Missão anterior — Home catálogo de matérias + página própria por matéria (2026-12-27)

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
- Ver tabela completa nas seções 0 (UX Total), 0-D (Premium no resto do app), 0-B (Frontend Premium) e 0-A (Catálogo).
- Resumo (rodada UX Total, 2026-12-27): `forge_ux_total_proof.py` **63/63 local** e **63/63 ao vivo no Pages**; `forge-study-smoke` 50/50; `forge-review-queue-smoke` 6/6; `forge-save-foundation-smoke` 7/7; `forge-audit-v124-smoke` 15/15; deep-dives/track smokes passam.
- Resumo (rodada Premium, 2026-12-27): `forge_premium_proof` 21/21; `forge_catalogo_proof` 27/27; `forge-study-smoke` 50/50; `forge-audit-v124-smoke` 15/15; `forge-review-queue-smoke` 6/6; `forge-save-foundation-smoke` 7/7; deep-dives 9 matérias somando 0 falhas; `forge_projects_validate` 8/8; `forge13_pure_checks` 7/7.
- Falhas pré-existentes confirmadas: `forge-daylocal-counts-smoke` 7/8 (também falha no HEAD limpo) e `forge16_curriculum_audit` (gate de conteúdo, `mathfund-0-1` em diante).

## 7) Arquivos alterados/criados, commits, pushes, versões SW
### Missão UX Total (2026-12-27)
- Novos: `css/forge-ux.css` (camada final UX, 2239 linhas/45.475 bytes), `tests/forge_ux_total_proof.py` (prova local+live, 63 checagens), `docs/PROMPT-FORGE-UX-TOTAL-IMERSAO.md`, `docs/premium-proof/ux/` (antes 32 PNGs, depois 26 PNGs, live 26 PNGs, `prova-local.json`, `prova-live.json`, `sweep-depois.json`, `diagnostico-antes.json`).
- Editados: `index.html` (4 destinos desktop/mobile, `#legacyNav` template, `forge-ux.css` por último), `js/app.js` (aula imersiva `ux-immersive`, `ForgeNav`, roteador/`canonicalPages`, Revisão, Eu com `MORE_TOOLS_GROUPS`, 1 ação primária), `js/catalog.js` (home enxuta com destaque + 13 matérias, `TOOL_LINKS`/`toolsFooter`, abas com ferramentas, `continueStudy` direto na aula), `js/focus.js` (picker in-app, rail numerado, timer sem emojis), `focus/index.html`, `focus/styles.css`, `focus/app.js` (sonda de API só em porta 8000/`?api`), `focus/sw.js`, `sw.js`, `docs/RELATORIO-FINAL-UNICO.md`.
- SW: raiz `forge-v139` → **`forge-v140`** (`forge-v140-cache`, 350 assets); foco `forge-v8-0001` → **`forge-v9-0001`** (10 assets); limpeza de cache restrita ao prefixo de cada app.
- Commits/pushes: `145c31f` (UX Total + prova local 63/63 + SW forge-v140), push `aff92a8..145c31f`; commit seguinte registra a prova ao vivo (63/63) e o relatório.

#### Prova ao vivo (GitHub Pages, 2026-12-27, após push `aff92a8..145c31f`)
- `sw.js?cb` → `VERSION forge-v140`; `focus/sw.js?cb` → `CACHE_VERSION forge-v9-0001`; `tests/forge_ux_total_proof.py --base https://jdocorte69-dev.github.io/forge-plataforma-estudos --label live` → **63/63 PASS** (`docs/premium-proof/ux/prova-live.json`, capturas em `docs/premium-proof/ux/live/`).
- No Pages: 1 clique no destaque abre a aula imersiva (desktop e mobile); card → matéria (5 abas) → Abrir aula em 2; 4 destinos; 44 rotas (desktop+mobile, 0 erro/overflow); inventário 44→44 com 0 órfãs; axe AA 0 em 40 estados do app + 8 do foco standalone; 0 gradiente/azul/ciano/emoji/alvo <44px; SW raiz `forge-v140-cache` (350 assets, com `css/forge-ux.css`) e foco `forge-v9-0001` (10 assets) ativos, reload offline OK nos dois; console/pageerror/requestfailed 0.

### Missão Frontend Premium (2026-12-27)
- Novos: `css/forge-premium.css` (camada final), `fonts/` (4 woff2: Fraunces, Fraunces itálico, Manrope, JetBrains Mono), `docs/PROMPT-FORGE-FRONTEND-PREMIUM.md`, `tests/forge_premium_shots.py`, `tests/forge_premium_proof.py`, `docs/premium-proof/` (20 antes + 20 depois + logs + prova ao vivo).
- Editados: `index.html` (preloads de fonte, sem Google Fonts, `forge-premium.css` por último, `theme-color`), `js/catalog.js` (SIG/ART/artHTML + arte nos cards e cabeçalho da matéria), `sw.js` (`forge-v138` + CSS/4 fontes no `APP_SHELL`), `tests/forge_catalogo_proof.py` (checagem SW dinâmica), `docs/RELATORIO-FINAL-UNICO.md`, `docs/catalog-proof/depois-*.png` (6 PNGs regenerados com a camada premium).
- SW: `forge-v137` → **`forge-v138`**.
- Commits/pushes: `985641e` (frontend premium + SW v138), `7413b27` (screenshots, provas 21/21 e relatório); push `ca5d011..7413b27` para `origin/main`; commit seguinte registra a prova ao vivo.

#### Prova ao vivo (GitHub Pages, 2026-12-27, após push `ca5d011..7413b27`)
- Log completo: `docs/premium-proof/proof-live.txt`; screenshots ao vivo: `docs/premium-proof/live-home-1360-dark.png`, `docs/premium-proof/live-materia-375-dark.png`.
- **HTTP cache-busted**: `sw.js?cb` 200 → `VERSION forge-v138`; `index.html` 200 (29182 bytes; `forge-premium.css` após `forge-catalogo.css`, sem Google Fonts); `css/forge-premium.css` 200 (78075 bytes); `css/forge-catalogo.css` 200 (19679 bytes); `js/catalog.js` 200 (55894 bytes, com `ART`); fontes 200 (fraunces 67380, fraunces-italic 81544, manrope 24532, jetbrains-mono 31432).
- **Browser real (Playwright/Chromium, contexto limpo, 1360×900)**: home `dashboard`/`fcHome=1`, 13 cards `["math:83","mathfund:25","c:74","linux:34","networks:64","databases:18","software:29","systems:31","arch:50","assembly:35","ai:45","cs:48","security:27"]`, "13 matérias · 563 aulas", CTA "Continuar estudando", sem resíduos antigos, 13 artes SVG e 13 assinaturas distintas, fundo `rgb(18, 17, 15)`, Manrope no corpo / Fraunces nos títulos, 4 fontes carregadas, SW controlando a página; **clique real no card Matemática** → `subject`/`math`, 14 módulos, 83 aulas, abas "Aulas 83 · Labs 15 · Exercícios 830 · Resumos 21 · Projetos 2" (44px), sem overflow; **aula** `math-0-0` "Operações e precedência" (h1 Fraunces, prosa Manrope 719px, 7 blocos, topo 3×44px); **progresso**: seed `math-0-0`/`math-0-1` + reload → card "83 aulas 2 concluídas · 2%", barra 2%, `aria-valuetext` "2 de 83 aulas concluídas (2%)", dica "Matemática · Porcentagem e juros", CTA abre `math-0-2`, chaves apenas `forge.study.v10`/`forge.study.v10.lastGood`; **SW**: `forge-v138-cache` ativo, 348 assets, CSS + 4 fontes presentes, reload offline com 13 cards e 2%; **mobile 375**: home 1 coluna sem overflow (card 341px, CTA 48px) e matéria com 5 abas em grade 3 colunas (44px, dentro de 17..358) sem overflow; **axe AA**: 0 violações nas 5 telas ao vivo (home/matéria/aula desktop escuro + home/matéria mobile 375 escuro); **console/rede**: 0 erros, 0 pageerrors, 0 requestfailed, 0 requisições externas.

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
3. **Testes browser legados** (`tests/forge_browser_validation.py`, `tests/forge_axe_audit.py`) — asserções da home antiga (`#f8Onboard`); superados por `tests/forge_ux_total_proof.py` (que também substitui `forge_premium_proof.py`/`forge_catalogo_proof.py` na estrutura de 4 destinos: essas provas conferiam a sidebar de 8 grupos e os 4 atalhos da home, removidos por desenho).
4. **Validação visual humana em device real** (375px + desktop) — 15–30 min; conferir home, página de cada matéria, abas, aula e modo foco.
5. **Auto-validação por resposta nos labs verificáveis** — schema/UI/validador (0/67 hoje); manter rubrica onde não der.
6. **Lighthouse/PWA real + axe no restante do app** — a superfície nova está com axe AA 0 violações; medir o app inteiro com números oficiais.
7. **Alvos <44px restantes (polish)** — superfície principal e foco standalone agora medem 0 alvos <44px nos 40+8 estados testados (checkbox/radio pelo label); revisar telas secundárias fora da amostra.
8. **Provas Frente 5 restantes** — timezone America/Sao_Paulo, XP idempotente (liga com item 2), timer com dado de teste ponta-a-ponta.

## 9) Confirmação de regras
- `forge.study.*`: **não alterado** (mesmas chaves e formato; nenhuma chave nova; progresso sobrevive a reload).
- Contadores canônicos: **13/563/5630/233/24/67 labs** preservados; catálogo fecha 13 matérias e 563 aulas somando os cards.
- Sem pagamento/contas/venda/backend comercial.
- 1 cor de destaque, sem gradiente roxo/azul, sem emoji-ícone na superfície nova.
- Conteúdo domínio total permanece pendente e declarado (fora do escopo de organização/frontend desta missão).

## 10) Critério honesto de 100%
- **100% pra estudar e dominar** = escada completa nas 13 matérias + labs validados onde der + qualidade/salvamento medidos + provado ao vivo sem regressão.
- **Estado atual (2026-12-27):** a **UX Total está entregue e provada** (4 destinos, home destaque + 13 matérias, matéria com 5 abas e ferramentas contextuais, aula imersiva, foco unificado in-app e standalone, busca global, estados vazios, 44 rotas preservadas com 0 órfãs, axe AA 0 violações em 48 estados, 375px sem overflow e alvos ≥44px, SW raiz `forge-v140` e foco `forge-v9-0001`, progresso `forge.study.v10` intacto, 63/63 local e 63/63 ao vivo no Pages). O **domínio total de conteúdo** segue em 1/563 aulas e é a maior pendência real.
