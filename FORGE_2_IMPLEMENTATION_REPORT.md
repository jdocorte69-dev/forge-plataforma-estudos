# FORGE 2.0 / 10.0 — Relatório de Implementação

**Data:** 2026-11-29  
**Commit base:** `8d669c5` (FORGE 9.0 implantado)  
**Modelo de entrega:** incremento aditivo em quatro tiers.

## 1. Tier 0 — Persistência e migração

Arquivo: `js/storage.js`.

- `FORGE_V10_SCHEMA` com campos obrigatórios `forge10`, `masteryMap`, `sm2PlusData`, `errorLog10Cat`, `whiteboardSnapshots`.
- `validateStateV10(state)` retorna lista de problemas; `[]` quando íntegro.
- `migrateV9ToV10()` atômica: backup `forge_backup_v10_from_v9_<timestamp>` **antes** da mutação → chave `.tmp` → validação → promoção para `forge.study.v10`.
- Cadeia estendida: v2/v3/v4 → v5 → v7 → v8 → v9 → **v10**. Nenhuma chave antiga é apagada.
- Ponte `mapLegacyErrorCategory()`: E1–E4 → uma das 10 categorias, preservando `legacyCategory`.
- Cartões SM-2 herdados em `sm2PlusData` com `migratedFrom: "v9.sm2"`; intervalos não recalculados.

Evidência: `tests/forge-study-smoke.mjs` (migração atômica, backup, LCG, invariante), `tests/forge_browser_validation.py` (v9→v10 no navegador, estado corrompido, importação de versão futura).

## 2. Tier 1 — Motor e serviços pedagógicos

| Módulo | Entrega |
|---|---|
| `js/mastery-engine.js` | SM-2+ multidimensional, 12 etapas, N0–N8, 10 erros, Feynman 10+8, calibração |
| `js/knowledge-graph.js` | DAG derivado das 14 trilhas, 5 estados, detecção de ciclos, recomendação segura (≥4) |
| `js/adaptive-tutor.js` | 10 modos + aliases legados, 12 modos preservados, explicação alternativa determinística |
| `js/whiteboard.js` | 6 ferramentas, pointer events, JSON vetorial, snapshots com limite de bytes |

Todos os módulos são IIFEs que publicam `window.*V10` e degradam localmente se o módulo não estiver presente — nenhum erro de runtime em cascata.

## 3. Tier 2 — Interface, 8 áreas e laboratórios

- Navegação reestruturada de 6 para **8 áreas** em `index.html` e `js/forge8-ui.js`; 34 destinos no `#nav`.
- 7 rotas novas registradas em `js/app.js`: `graph`, `studio`, `labs10`, `whiteboard`, `mastery10`, `master-exam`, `projects10`.
- `js/forge10-ui.js`: renderizadores de grafo, sala unificada, laboratórios (cinemática, forças, química, Big-O), quadro, domínio, simulado e portfólio.
- `css/forge10.css`: tokens OLED/Editorial, chips de estado, foco visível, `prefers-reduced-motion`, ajustes de contraste AA nos dois temas.
- Ordem pedagógica preservada: M1→M6 (cálculo último), C1→C6, Trilha 13 → 01…12 → 14.

## 4. Tier 3 — Conteúdo Master

`js/data-master.js`: módulos A/B/C do Volume 7 e `MASTER_EXAM` com **50 questões** interdisciplinares, 5 blocos e gabarito comentado (≥40 caracteres por comentário). Nenhuma rede é usada.

## 5. Tier 4 — Portfólio de projetos integradores

Padrão adotado: `projects/<slug>/` com `README.md`, `Makefile`, `include/`, `src/`, `tests/test_*.py`, integração em C11 compatível com GCC 6.3.0 (`-std=c11 -Wall -Wextra -pedantic`, zero avisos).

| # | Projeto | Diretório | Estado |
|---|---|---|---|
| 1 | Calculadora simbólica (lexer, parser, AST, derivada) | `projects/symbolic-calc-c17/` | implementado |
| 2 | Alocador `my_malloc`/`my_free` com coalescência | `projects/custom-allocator-c17/` | implementado |
| 3 | Emulador RV32I + montador | `projects/riscv-rv32i-c17/` | implementado |
| 4 | Servidor HTTP/1.1 com epoll (parser portátil) | `projects/http-epoll-c17/` | implementado |
| 5 | PassVault-C (KDF/AEAD) | `projects/passvault-c17/` | implementado com **exceção documentada** (Argon2id/AES-GCM externos) |
| 6 | Mini-Banco de Dados B+ Tree + WAL | `projects/mini-db-c17/` | implementado |
| 7 | Motor de tensores + self-attention | `projects/tensor-transformer-c17/` | implementado com **exceção documentada** (PyTorch externo) |
| 8 | Caderno de síntese e ensaio integrador | `projects/ensaios-integradores/` | implementado |

As exceções #5 e #7 não são apresentadas como entrega criptográfica/ML de produção: os arquivos `EXCEPTION.md` descrevem o motivo, o modo de referência local e o ponto exato de integração das bibliotecas exigidas pela spec.

## 6. PWA e distribuição

- `sw.js`: cache `forge-v11`, precache de `css/forge10.css` e dos módulos 10.0; assets antigos removidos na ativação.
- `manifest.json`: nome/versão 10.0.
- `index.html`: novos módulos carregados com `defer`, sem CDN.
- `.gitignore`: `/livros/`, `/backup/`, `*.pdf`, `*.epub`, `*.iso`, `*.log`, `.DS_Store`, `Thumbs.db`, `node_modules/` preservados.

## 7. Decisões registradas

1. **Blueprint do Volume 11 é esqueleto.** A produção vive nos módulos do Tier 1; o arquivo `js/storage-v10.js` não foi criado separadamente porque a migração já está validada dentro de `js/storage.js`. Criar um segundo arquivo criaria duas fontes de verdade sem ganho funcional — registrado como desvio de layout, não de comportamento.
2. **Vetores, não DataURL, no quadro.** Evita estourar o limite de ~5 MB do `localStorage`.
3. **Exceções explícitas.** #5 e #7 não fingem usar Argon2id/PyTorch; a limitação aparece na UI (`projects10`) e nos READMEs.
4. **C17 compilado como C11.** Único padrão aceito pelo GCC 6.3.0 local; subconjunto verificado com zero avisos.

## 8. Verificação

| Gate | Resultado |
|---|---|
| Smoke (`node tests/forge-study-smoke.mjs`) | 47/47 |
| Browser (`python tests/forge_browser_validation.py`) | 59/59 |
| axe-core (`python tests/forge_axe_audit.py`) | 264/264 cenários sem violações |
| Mini-DB (`python projects/mini-db-c17/tests/test_minidb.py`) | 8/8 |
| Projetos #1–#8 | ver README de cada projeto |
| Lighthouse (6 execuções) | ver `FORGE_2_FINAL_GO_NO_GO.md` |

## 9. Arquivos tocados

**Modificados:** `index.html`, `js/app.js`, `js/dashboard-widgets.js`, `js/data.js`, `js/forge8-ui.js`, `js/storage.js`, `manifest.json`, `sw.js`, `tests/forge-study-smoke.mjs`, `tests/forge_browser_validation.py`, `tests/forge_axe_audit.py`.

**Nota de performance:** os seis módulos aditivos saíram do caminho crítico (`index.html`) e passaram a carregar em `DEFERRED_SCRIPTS`, um por tarefa. O painel legado (`dashboard-widgets.js`) permanece idêntico ao baseline FORGE 9.0, inclusive o `content-visibility:auto` com `contain-intrinsic-size: auto 1080px` que evita o layout das 364 células fora da viewport. Uma tentativa de montagem em lotes foi medida e revertida: embora reduzisse o long task local de ~190 ms para ~69 ms com `outerHTML` idêntico, não alterou o Lighthouse (3/6 execuções a 99) e acrescentou complexidade sem benefício. A oscilação residual é a mesma observada no baseline no mesmo ambiente (ver §3.1 de `FORGE_2_FINAL_GO_NO_GO.md`).

**Novos:** `css/forge10.css`, `js/mastery-engine.js`, `js/knowledge-graph.js`, `js/adaptive-tutor.js`, `js/whiteboard.js`, `js/forge10-ui.js`, `js/data-master.js`, `projects/*`, os cinco relatórios de governança.
