# FORGE 2.0 / 10.0 — Arquitetura

**Data:** 2026-11-29  
**Status:** implementado como camada aditiva sobre FORGE 9.0 (commit base `8d669c5`).

## 1. Princípios arquiteturais

1. **Aditividade:** nada do FORGE 1.0–9.0 é reescrito. A migração v9→v10 copia e amplia; nunca apaga.
2. **Zero dependências de runtime:** HTML semântico, CSS com variáveis, ES6+ em arquivos clássicos com `defer`. Sem bundler, sem framework, sem CDN.
3. **Persistência local e atômica:** toda mutação de schema passa por backup + chave temporária + validação antes de promover `forge.study.v10`.
4. **Conteúdo separado do motor:** currículo e simulado em arquivos `data-*.js`; regras em módulos puros.
5. **Acessibilidade por construção:** contraste AA nos dois temas, foco visível, `aria-*`, sem deslocamento de layout (CLS 0).

## 2. Mapa de camadas

```
┌─────────────────────────────────────────────────────────────────┐
│  Apresentação                                                   │
│  index.html · css/style.css · forge8.css · components.css       │
│  css/forge10.css (tokens OLED/Editorial, 8 áreas, componentes)  │
│  js/app.js (router) · js/forge8-ui.js · js/forge10-ui.js        │
├─────────────────────────────────────────────────────────────────┤
│  Domínio / pedagogia                                            │
│  mastery-engine.js · knowledge-graph.js · adaptive-tutor.js      │
│  whiteboard.js · feynman.js · sm2.js                            │
├─────────────────────────────────────────────────────────────────┤
│  Dados                                                          │
│  data.js + data-*.js (14 trilhas) · data-master.js (Volume 7)    │
│  saida/02_resumos_por_livro/** (233 resumos em precache, 322 entradas) │
├─────────────────────────────────────────────────────────────────┤
│  Persistência / infraestrutura                                  │
│  storage.js (schema v10, validação, migração) · sw.js (v11)      │
│  manifest.json · .gitignore (acervo bruto protegido)            │
└─────────────────────────────────────────────────────────────────┘
```

## 3. Fluxo de inicialização

1. `index.html` carrega `js/data.js` e os módulos de dados com `defer`. `data.js` publica `window.CURRICULUM` para os IIFEs aditivos.
2. `js/storage.js` é carregado antes de `app.js`; `Storage.migrate()` roda no topo de `app.js`, antes de qualquer renderizador ler estado.
3. `app.js` monta navegação, router e `forgeReady`. Os renderizadores 10.0 são registrados em `RENDERERS` (`graph`, `studio`, `labs10`, `whiteboard`, `mastery10`, `master-exam`, `projects10`).
4. `Forge10UI` consome `MasteryEngineV10`, `KnowledgeGraphV10`, `AdaptiveTutorV10` e `WhiteboardV10` somente quando disponíveis — degradando para mensagem local, nunca para erro de runtime.

## 4. Modelo de estado v10

Chave canônica: `forge.study.v10`. Campos aditivos:

| Campo | Finalidade |
|---|---|
| `forge10` | metadados: `schema`, `sourceVersion`, `pwaVersion`, `masteryInvariant` |
| `masteryMap` | evidência N0–N8 por aula |
| `sm2PlusData` | cartões SM-2+ com dimensões |
| `errorLog10Cat` | 10 categorias + `legacyCategory` |
| `whiteboardSnapshots` | traços vetoriais por tópico |

`FORGE_V10_SCHEMA` valida os campos obrigatórios; `validateStateV10()` retorna array de problemas (vazio quando íntegro). `normalizeState()` mescla defaults sem sobrescrever dados do usuário.

## 5. Migração atômica v9→v10

```
forge.study.v9 ──▶ forge_backup_v10_from_v9_<ts>
       │
       ├─▶ forge.study.v10.tmp  (merge + defaults + ponte de erros + LCG)
       │
       └─▶ validação (FORGE_V10_SCHEMA) ──▶ forge.study.v10
```

- backup gravado **antes** de qualquer mutação;
- `userId`, `forge7/8/9.userSeed`, `done`, `mistakes`, `feynman`, `mastery`, SM-2, `mentalMathHistory`, `mentalArenaLog`, `catalog`, `onboarding`, `trilhas`, `bookSummaries` preservados;
- chave v9 permanece intacta; nenhuma chave `.tmp` sobra ao final;
- importação de versão futura é recusada antes de qualquer escrita.

## 6. Grafo e ordenação pedagógica

`KnowledgeGraphV10` deriva um DAG das trilhas reais. `validateDAG()` detecta ciclos; `evaluateNodeState()` aplica 5 estados; `getRecommendedNext()` só recomenda quando pré-requisitos têm nível ≥ 4. Ordem fixa: Matemática M1→M6 (cálculo último), Computação C1→C6, Trilha 13 → 01…12 → 14.

## 7. PWA e cache

`sw.js` versionado `forge-v11`; precache inclui `css/forge10.css` e os cinco módulos 10.0. KaTeX e PDF.js ficam fora do precache (carregamento sob demanda). O cache antigo é removido na ativação — nenhuma versão mista de assets.

## 8. Decisões e compensações (trade-offs)

| Decisão | Motivo | Compensação |
|---|---|---|
| Scripts clássicos + IIFE, sem módulos ES | compatibilidade com o carregamento `defer` existente e com `file://` no dev | escopo global explícito (`window.*V10`) |
| Vetores JSON no quadro | `localStorage` ~5 MB | limite de traços/pontos e checagem de bytes no snapshot |
| C17 compilado como C11 | GCC 6.3.0 local não aceita `-std=c17` | subconjunto compatível, zero avisos |
| Relatórios em Markdown no root | rastreabilidade e revisão humana antes do deploy | são versionados junto com o código |

## 9. Estrutura de arquivos adicionada

```
css/forge10.css
js/mastery-engine.js
js/knowledge-graph.js
js/adaptive-tutor.js
js/whiteboard.js
js/forge10-ui.js
js/data-master.js
projects/mini-db-c17/{Makefile,README.md,include/,src/,tests/}
FORGE_MASTERY_ENGINE_RELATORIO.md
FORGE_2_RESEARCH_REPORT.md
FORGE_2_ARCHITECTURE.md
FORGE_2_IMPLEMENTATION_REPORT.md
FORGE_2_FINAL_GO_NO_GO.md
```
