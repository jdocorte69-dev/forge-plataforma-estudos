# FORGE 2.0 / 10.0 — Relatório de Pesquisa (Base de Evidências)

**Data:** 2026-11-29  
**Fonte:** Volumes 9 e 10 do Prompt Mestre FORGE (PDF), § "Base de Evidências Científicas Transparente" e § "Missão FORGE: Science-Based Mastery Engine".  
**Natureza:** levantamento documental das evidências que orientam o motor; nenhuma afirmação de eficácia clínica é feita.

## 1. Por que um motor "Science-Based"

O FORGE 9.0 registrava conclusão binária. A especificação 10.0 exige que o domínio seja **evidenciado**, não declarado. A tradução computable escolhida foi:

| Princípio | Operacionalização no código |
|---|---|
| Recuperação espaçada | SM-2+ em `js/mastery-engine.js` (`calculateSM2Plus`) |
| Prática de recuperação sem consulta | Etapa 4 do ciclo de 12 etapas; pistas com pesos decrescentes |
| Prática deliberada na ZDP | Etapa 9; seleção por `getRecommendedNext()` do DAG |
| Autoexplicação / Feynman | 10 passos + 8 critérios em `FEYNMAN_STEPS` / `FEYNMAN_CRITERIA` |
| Feedback imediato e diagnóstico de erro | 10 categorias com remediação em `ERROR_REMEDIATION` |
| Calibração metacognitiva | `calibrateConfidence(predicted, actualScore)` |
| Transferência | Etapa 10 e níveis N6–N8 da escala |

## 2. Referências citadas pela especificação

A spec lista explicitamente quatro trabalhos, com DOI, como base transparente:

1. **Dunlosky et al. (2013)** — DOI `10.1111/j.1539-6053.2013.01316.x` — avaliação de técnicas de estudo; fundamenta a preferência por recuperação espaçada e prática distribuída em vez de re-leitura.
2. **Weinstein, Madan & Sumeracki (2018)** — DOI `10.1186/s41235-017-0087-y` — recomendações baseadas em evidências para ensino; fundamenta o ciclo explícito de 12 etapas do motor.
3. **Carpenter, Pan & Butler (2022)** — DOI `10.1038/s44159-022-00089-1` — testes como oportunidades de aprendizagem; fundamenta o simulado comentado e a correção imediata.
4. **Donoghue & Hattie (2021)** — DOI `10.3389/feduc.2021.581216` — metanálise de estratégias; fundamenta a calibração de confiança e o feedback.

Além destas, a spec cita **Wozniak** como origem do SuperMemo-2 (algoritmo SM-2 canônico preservado em `calculateSM2Plus`).

> Observação de integridade: os DOI acima foram transcritos do PDF. O projeto não os consulta em runtime e não afirma validação externa do produto; servem apenas como procedência das decisões de design.

## 3. O que a pesquisa alterou em relação ao 9.0

| Antes (9.0) | Depois (10.0) | Evidência no repositório |
|---|---|---|
| `mastery` binário por aula | escala N0–N8 com 9 níveis | `js/mastery-engine.js` → `MASTERY_SCALE` |
| SM-2 de uma dimensão | SM-2+ com 6 moderadores explícitos | `js/mastery-engine.js` → `calculateSM2Plus` |
| Caderno de erros E1–E4 | 10 categorias + remediação | `js/storage.js` → `mapLegacyErrorCategory` |
| Tutor de texto único | 10 modos + "explicar de outra maneira" | `js/adaptive-tutor.js` → `MODES` |
| Aula isolada | grafo com pré-requisitos e 5 estados | `js/knowledge-graph.js` → `evaluateNodeState` |
| Quadro como imagem | vetores JSON com limite de snapshot | `js/whiteboard.js` → `exportJSON` |

## 4. Decisões de escopo e exceções

- **Blueprint vs. produção:** o Volume 11 traz código-esqueleto. Foi productionizado nos módulos listados na tabela acima; o blueprint não é colado na aplicação.
- **Sem dependências externas na web:** nenhum CDN, nenhuma fonte remota, nenhuma chamada de rede do motor. KaTeX e PDF.js são carregados sob demanda, fora do precache.
- **Projetos C17 #5 e #7:** exigem Argon2id e PyTorch externos; documentados como exceção explícita na rota `projects10` em vez de serem falsamente apresentados como "zero dependência".
- **Compatibilidade C:** o compilador local é GCC 6.3.0 (no máximo `-std=c11`); o Mini-DB C17 usa apenas o subconjunto compatível com C11 e compila com `-Wall -Wextra -pedantic` sem avisos.

## 5. Limites desta pesquisa

Este relatório é um levantamento das decisões registradas no PDF e da sua implementação no repositório. Não substitui revisão por pares dos artigos citados nem mede ganho de aprendizagem; a verificação realizada é de conformidade funcional e de qualidade de engenharia (suítes automatizadas, axe e Lighthouse), registrada em `FORGE_2_FINAL_GO_NO_GO.md`.
