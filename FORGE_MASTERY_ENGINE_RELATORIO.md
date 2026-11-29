# FORGE 10.0 — Relatório do Science-Based Mastery Engine

**Data:** 2026-11-29  
**Escopo:** Volume 9 (Missão FORGE: Science-Based Mastery Engine), Volume 10 (FORGE 2.0) e Volume 11 (blueprints productionizados).  
**Base:** FORGE 9.0 já implantado (`8d669c5`), incremental e sem reescrita.

## 1. Resumo executivo

O motor de domínio foi implementado como camada aditiva em JavaScript puro, sem frameworks, sem CDN e sem saída de rede. Ele substitui a visão binária "concluído/não concluído" por uma escala **N0–N8**, registra evidência multidimensional (SM-2+), diagnostica erros em **10 categorias**, executa um ciclo pedagógico de **12 etapas** e aplica Feynman em **10 passos + 8 critérios**. Nenhum dado v9 foi rebaixado ou recalculado.

## 2. Arquitetura

| Componente | Arquivo | Responsabilidade |
|---|---|---|
| Motor de domínio | `js/mastery-engine.js` | SM-2+, escala N0–N8, 10 erros, Feynman, metacognição |
| Grafo de pré-requisitos | `js/knowledge-graph.js` | DAG, 5 estados visuais, ordem topológica, recomendação segura |
| Tutor adaptativo | `js/adaptive-tutor.js` | 10 modos, explicação alternativa, escada de pistas |
| Quadro vetorial | `js/whiteboard.js` | Traços como JSON, snapshot local com limite de bytes |
| Sala unificada | `js/forge10-ui.js` | 7 rotas novas, 8 áreas de navegação, laboratórios |
| Conteúdo Master | `js/data-master.js` | Módulos A/B/C + simulado de 50 questões com gabarito comentado |
| Persistência v10 | `js/storage.js` | Schema validado, migração atômica v9→v10, ponte de erros |
| Estilos | `css/forge10.css` | Tokens OLED/Editorial, contraste WCAG 2.2 AA, CLS 0 |

## 3. Invariante de domínio (atualizado)

```json
{
  "minScore": 8,
  "minFeynmanChars": 30,
  "scaleMin": 0,
  "scaleMax": 8
}
```

O nível só sobe quando há nota ≥ 8, Feynman com ≥ 30 caracteres e progressão por evidências — nunca apenas por tempo de tela ou clique.

## 4. SM-2+ multidimensional

A fórmula canônica do SuperMemo-2 é preservada (`EF' = EF + (0,1 − (5−q)(0,08 + (5−q)·0,02))`; intervalos 1 → 6 → `intervalo × EF`). Sobre ela, o motor aplica moderadores explícitos e limitados:

- `hintPenalty = 1 − 0,15 × hintLevel` (escada de 5 pistas: pesos `1, 0.8, 0.6, 0.3, 0`);
- dificuldade (`0,85–1,12`), confiança declarada (`±10%`), dias decorridos (`0,85–1,15`), erros recentes (`≥0,7`) e relevância no grafo (`1,05` para conceitos-chave);
- `intervalo ≥ 1` sempre — nenhum moderador pode zerar a revisão.

Cartões SM-2 do v9 são herdados em `sm2PlusData` com `migratedFrom: "v9.sm2"`, sem recalcular intervalos.

## 5. Taxonomia de erros e ponte legacy

As 4 categorias antigas (E1–E4) são convertidas para 10 categorias sem perda da original: cada entrada em `errorLog10Cat` mantém `legacyCategory` e recebe `category10` + remediação específica. As categorias são: Conceitual, Procedimento, Cálculo, Interpretação, Atenção, Estratégia, Pré-requisito ausente, Resposta incompleta, Falha de recuperação e Aplicação inadequada.

## 6. DAG e segurança pedagógica

`buildFromCurriculum()` deriva nós e arestas das 14 trilhas reais. `validateDAG()` detecta ciclos e os sinaliza na UI (nunca os ignora). `evaluateNodeState()` produz 5 estados: `DOMINADO`, `EM_ESTUDO`, `BLOQUEADO`, `LACUNA_IMPEDITIVA`, `PROXIMO_PASSO`. A recomendação só libera um nó quando todos os pré-requisitos têm evidência de nível ≥ 4.

## 7. Ordem pedagógica preservada

- Matemática: **M1 → M2 → M3 → M4 → M5 → M6** (cálculo por último).
- Computação: **C1 → C2 → C3 → C4 → C5 → C6**.
- Trilha 13 → 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 09 → 10 → 11 → 12 → 14.

## 8. Evidências de verificação

| Suíte | Resultado |
|---|---|
| `node tests/forge-study-smoke.mjs` | 47/47 |
| `python tests/forge_browser_validation.py` | 59/59 |
| `python projects/mini-db-c17/tests/test_minidb.py` | 8/8 |
| `axe-core` ( temas claro/escuro × desktop/mobile ) | ver `FORGE_2_FINAL_GO_NO_GO.md` |
| Lighthouse (6 execuções) | ver `FORGE_2_FINAL_GO_NO_GO.md` |

## 9. Limites declarados

- O blueprint do Volume 11 é esqueleto; a produção está nos módulos listados na §2.
- Quadros são vetores JSON, não `DataURL`: o snapshot cresce com a complexidade do traço, não com a resolução da tela, respeitando o limite de ~5 MB do `localStorage`.
- Projetos C17 #5 e #7 dependem de bibliotecas externas (Argon2id e PyTorch); a exceção está documentada na página `projects10`.
- KaTeX é carregado sob demanda e PDF.js na primeira uso — nenhum deles entra no precache do service worker.
