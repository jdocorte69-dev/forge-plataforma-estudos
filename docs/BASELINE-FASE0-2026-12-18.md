# FORGE - Baseline Fase 0 (congelamento de verdade)

- Data/hora (local): 2026-12-18 01:50:39 -03:00
- Fase: 30.2 Fase 0 - Baseline, pesquisa e congelamento de verdade (execucao inicial, sem mudanca de comportamento de produto)
- Ultima fase aprovada ao vivo (UI polish): Fases 1-3, commit f2e47d7, SW forge-v101 (ao vivo)
- Branch: main | HEAD base: f2e47d7 (esta rodada adiciona fix B1 isolado)
- URL: https://jdocorte69-dev.github.io/forge-plataforma-estudos/

## 1) Estado real confirmado (codigo + ao vivo)

### Versao/servico
- SW ao vivo na baseline: forge-v101; local nesta rodada: bump para forge-v102 (fix B1).
- Assets do precache SW: 105 entradas, 0 ausentes no disco (checagem local).
- Assets criticos ao vivo (HTTP 200): /sw.js, /js/adaptive-engine.js, /js/choose-lesson.js, /js/sim-cyber.js, /js/data-labs-cyber.js, /index.html.

### Catalogo (fonte: tests/forge16_curriculum_audit.mjs - bundle real de dados)
- Arquivos de dados: 38 | Trilhas: 13 | Aulas: 563 | Exercicios: 5630
- Por trilha (aulas): linux 34, c 74, math 83, software 29, arch 50, assembly 35, ai 45, cs 48, mathfund 25, systems 31, networks 64, databases 18, security 27 (soma 563).
- Nota: "515" no smoke = 12 trilhas legadas (exclui cs=48). Total real atual = 563.
- Livros (PDF, js/data-books.js): 24 entradas.

### Smoke / testes locais
- node tests/forge-study-smoke.mjs -> 52/52 PASS (apos fix B1).
- node tests/forge16_curriculum_audit.mjs -> GATE ESTRUTURAL FAIL (qualidade de conteudo, nao regressao nova): objective 563/563, prereq 384/563 (68.2%), explanation 433/563 (76.9%), sequence 563/563, examples 528/563 (93.8%), demonstration 515/563 (91.5%), exercises 563/563, feedback 0/563 (0%), application 518/563 (92%), mastery 253/563 (44.9%). completes=0.

### Prova ao vivo (Playwright, contexto limpo, 2026-12-18)
- Home 200, load ~6.3s (networkidle, medicao unica). Titulo: "Forge - Plataforma de Estudos".
- SPA (goToPage): tracks OK (h1 "Trilhas e aulas", 13 cards), choose OK, adaptive OK, review OK. books roteava para conteudo de revisao (B1) - corrigido nesta rodada.
- Console/page errors: 0; requests failed: 0.
- localStorage em contexto limpo: forge.study.v10 criado (esperado).

## 2) Mapa de chaves de storage (js/storage.js, leitura estatica)
- Canonica: forge.study.v10 (STORE_KEY, CURRENT_VERSION=10). Migracao v2->v3->v4->v5->v7->v8->v9->v10; chaves legadas preservadas.
- Legadas/backup/migracao: forge.study.v5/v7/v8/v9/v10/v4/v2/v3 + forge.study.v2.lastBackup, forge.study.v4.bak_, v5.bak_, v7.bak_, v8.bak_, v9.bak_, forge_backup_v10_from_v9_ + *.tmp/*.migration.
- Namespaces aditivos no estado: forge13/forge14 (nao alteram formato das chaves).

## 3) Erros conhecidos (§28) - reverificacao inicial

| # | Erro | Status inicial | Evidencia |
|---|---|---|---|
| 28.2 | s.reviews vs s.cards | Nao reproduzido por busca estatica | sem usos de s.reviews; contadores usam state.cards/getSpacedCards. Precisa fixture. |
| 28.3 | Timer nao contado | Nao verificado | requer reproducao. |
| 28.4 | Streak so manual | Nao verificado | requer reproducao. |
| 28.5 | Dia virando as 21h UTC | RISCO CONFIRMADO no codigo | isoDay() usa toISOString().slice(0,10) (UTC) em js/storage.js. Correcao exige cuidado/migracao - nao aplicada. |
| 28.6 | Hero % > 100 | Nao reproduzido | nao observado ao vivo; requer fixture. |
| 28.7 | XP exercicio uma vez na vida | Mitigacao parcial | alreadyAwarded por razao+lessonId antes de awardXP; repeticao espaçada (§23.8) nao implementada. |
| 28.8 | Busca morta/incompleta | Parcial | filterLessons em Trilhas; searchBtn existe - cobertura/indexacao completa nao auditada. |
| 28.9 | Flash de total menor | Nao reproduzido | requer rede lenta. |
| 28.10 | Adaptativo sem fila acionavel | CORRIGIDO (fases 2/3) | fila + "Revisar agora" + estado vazio ao vivo. |
| 28.11 | Modulos nao commitados/divergencia | CORRIGIDO | assets criticos 200 ao vivo; SW precache sem faltantes. |
| 28.12 | Cache/SW prendendo versao antiga | Mitigado | SW versionado forge-v101; bump por fase. |
| B1 (novo) | Livros em PDF abre revisao | REPRODUZIDO ao vivo, CORRIGIDO nesta rodada | renderer books faltava no roteador; wired para BooksPage.renderPage + SW bump v102. Smoke 52/52. |
| B2 (novo) | Auditoria de conteudo FAIL | CONFIRMADO | feedback 0/563, mastery 44.9%, prereq 68.2%, explanation 76.9%. Backlog de conteudo. |

## 4) Divergencias / limites
- Sem alteracao de forge.study.*. Sem mudanca de dados de produto.
- "515" = legado 12 trilhas; real = 563.
- Sem Lighthouse/axe/E2E mobile real nesta passada.

## 5) Proximo passo seguro
1. (feito) B1 rota books (fix isolado).
2. Fase 30.3 fundacao de dados/migracao segura.
3. Fase 30.4 conteudo/contador, 30.5 motor revisao canonico, 30.6 verdade numeros (dia local/XP/streak/timer).
