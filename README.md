# FORGE — Plataforma de Estudos

Uma plataforma **100% frontal** (sem backend, sem login, sem servidor) para estudar com evidência: 12 trilhas, 92 módulos, 515 aulas, 5.702 questões, 56 laboratórios, 110 recursos verificados, 24 PDFs de fonte aberta, 34 termos de glossário e 3 simuladores interativos (lógica, CPU e IA). A página **Método FORGE** traz a especificação pedagógica completa (princípios, N0–N8, rubrica, 49 comandos, gates A–E, labs, templates e fontes) como conteúdo local. Funciona offline depois do primeiro carregamento.

**🌐 Acessar online:** https://jdocorte69-dev.github.io/forge-plataforma-estudos/

## Página Foco adaptativo (`/focus/`)

O app em [`focus/`](focus/index.html) é uma página autônoma integrada à plataforma: revisão SM-2, Radar 7D, pauta diária, modo Zen, timer por energia e áudio ambiente (Web Audio + rádios Lo-Fi/MPB). No GitHub Pages ele funciona somente no navegador, com dados em `localStorage`. Para sincronizar com SQLite/API, execute no diretório de `forge_api.py`:

```powershell
python -m uvicorn forge_api:app --host 0.0.0.0 --port 8000
```

Se o repo estiver servido em `python -m http.server 8765`, abra `http://localhost:8765/focus/index.html`: o frontend descobre automaticamente a API na porta 8000. No celular da mesma rede, use o IP local na porta 8000 para carregar a cópia servida pelo backend.

> **Princípio central:** XP mede atividade; domínio exige evidência. Uma aula só é marcada como concluída com nota ≥ 8/10 **e** uma síntese Feynman de ≥ 30 caracteres. Sem isso, o progresso fica registrado como "Declarada · falta evidência".

## Começar agora

**Abrir direto:** dê dois cliques em `index.html`.

**Recomendado (habilita PWA/offline):**

```powershell
python -m http.server 8765
# abra http://localhost:8765/index.html
```

O service worker `sw.js` (cache `forge-v16`) guarda o shell da aplicação para uso sem internet. Em `file://` o navegador bloqueia service workers, mas a aplicação continua funcional. Novos usuários iniciam no tema escuro OLED; o layout é mobile-first com navegação inferior em telas pequenas.

## Ecossistema de estudos consolidado

O material didático autoral produzido a partir do corpus local está em [`saida/LEIA-ME.md`](saida/LEIA-ME.md) — o painel central com atalhos, números e status das fases. O inventário completo e auditável está em [`saida/RELATORIO.md`](saida/RELATORIO.md): 220 capítulos extraídos, 220 resumos de 9 seções, compêndio com 20 temas, folha de fórmulas, 300 exercícios verificados, baralho Anki, 3 simulados, ciência do estudo, planos cronológicos e códigos compilados sem avisos.

## O que há dentro

| Área | O que usar | Onde fica |
|---|---|---|
| Nivelamento | Teste de 12 questões que sugere por onde começar | Painel → "Teste de nivelamento" |
| Aula completa | Intuição, explicação, exemplos, erros comuns, lab, 10 questões | Trilhas → aula |
| Modo foco | 8 etapas curtas, timer de bloco, pausa e retomada | Botão "Estudar no modo foco" |
| Domínio | Rubrica de 8/10, selo por domínio, 10 indicadores | Painel → Mapa de domínio |
| Treino intercalado | 6 questões misturadas de aulas concluídas | Painel → "Treino intercalado (Mix)" |
| Provas | Periódica (10 questões) e por disciplina | Painel → Provas |
| Caderno de erros | Erros com revisão espaçada em +7 dias | Página "Erros"/revisão |
| Laboratórios | 56 labs com 15 campos, regras de segurança e evidência | Página "Labs" → Catálogo |
| Biblioteca | 110 recursos com 8 filtros e links verificados | Página "Biblioteca" |
| Livros em PDF | 24 PDFs legais (OpenStax, TLDP, IETF, docs oficiais) com busca e filtro por área | Página "Livros em PDF" |
| Glossário e busca | 34 termos; busca global com `Ctrl+K` / `Esc` | Página "Glossário" |
| Meu plano | Metas, ritmo, prazo, marcos e aulas personalizadas | Página "Meu plano" |
| Gamificação | XP, sequência, conquistas e erros E1–E4 | Painel |
| Conforto | Tamanho de fonte A−/A/A+ (13–19 px), alto contraste, tema claro/escuro | Progresso e backup |
| Simuladores | Circuitos lógicos, CPU didática e inferência de IA, com logs locais | Página "Labs" → abas Lógica / CPU / IA |
| Método FORGE | Especificação pedagógica navegável: 9 níveis, rubrica 0–4, 49 comandos, 4 gates, 30 labs e 6 templates | Avaliações & Domínio → "Método FORGE · N0–N8" |
| Storage v10 | `userId` estável, migração atômica v2→v10 e backup antes de resetar dados corrompidos | Automático no carregamento |

### Trilhas

Linux · C e Algoritmos · Matemática · Matemática — Fundamentos · Engenharia de Software · Sistemas e Arquitetura · Redes · Banco de Dados · Segurança · Arquitetura de Computadores · Assembly e Engenharia Reversa · Inteligência Artificial e LLMs.

O detalhamento por módulo/aula está em [`AUDITORIA.md`](AUDITORIA.md). O inventário completo do painel, das funcionalidades implementadas e do material didático está em [`RELATORIO_COMPLETO.md`](RELATORIO_COMPLETO.md). Os números e as evidências da versão 3.0 estão em [`FORGE_3.0_RELATORIO_FINAL.md`](FORGE_3.0_RELATORIO_FINAL.md).

## Plano de estudo

Abra [`GUIA_DE_ESTUDO.md`](GUIA_DE_ESTUDO.md): rotina de sessão, plano de 12 semanas, variantes para 3 h / 7 h / 14 h por semana e critérios de promoção entre trilhas.

## Gerar material didático

[`PROMPT_MESTRE.md`](PROMPT_MESTRE.md) define como escrever capítulos de Matemática, Linguagem C, Redes e Engenharia de Software com pedagogia, exercícios, gabarito comentado e campos para a plataforma. Para contextos menores, use [`PROMPT_MESTRE_NUCLEO.md`](PROMPT_MESTRE_NUCLEO.md) (seções 1 a 11) e carregue [`PROMPT_MESTRE_REFERENCIA.md`](PROMPT_MESTRE_REFERENCIA.md) (seções 12 a 19) quando precisar da rubrica, das analogias, dos projetos ou da integração com o FORGE. Os capítulos completos usados como padrão ouro são [`CAPITULO_MODELO.md`](CAPITULO_MODELO.md) (C1), [`CAPITULO_MODELO_M.md`](CAPITULO_MODELO_M.md) (M1), [`CAPITULO_MODELO_R.md`](CAPITULO_MODELO_R.md) (R1) e [`CAPITULO_MODELO_S.md`](CAPITULO_MODELO_S.md) (S1).

> Atenção aos códigos: `M1`–`M19`, `C1`–`C14`, `R1`–`R12` e `S1`–`S14` são etiquetas didáticas do Prompt Mestre, não IDs da aplicação. A conversão está na seção 18.3. Os mini-projetos didáticos são `MP1`–`MP10`; o portfólio canônico da aplicação é `P0`–`P10`.

Depois de editar `PROMPT_MESTRE.md`, regenere os dois derivados e confirme que estão atualizados:

```powershell
python scripts/sync_prompt.py
python scripts/sync_prompt.py --check
```

O ponto de divisão é o título `## 12.`, não um número de linha fixo. Para conferir a estrutura dos quatro capítulos modelo, rode `python scripts/check_chapters.py`.

## Seus dados

Tudo fica no `localStorage` deste navegador, na chave `forge.study.v10` (schema v10). Antes de migrar ou importar, o estado anterior é copiado para um backup versionado. Os checkpoints do Método FORGE usam a chave isolada `forge.spec.checkpoints.v1` e não alteram o progresso principal. Use **Progresso e backup → Exportar / importar JSON** para guardar uma cópia ou levar o progresso para outro dispositivo. Não há coleta de dados, analytics nem credenciais.

## Publicar na internet (GitHub Pages)

1. No repositório do GitHub: **Settings → Pages → Build and deployment**.
2. Em **Source**, escolha **Deploy from a branch** e selecione `main` / `/ (root)`.
3. O site fica em `https://<seu-usuario>.github.io/<nome-do-repo>/`. Para um fork, troque o caminho da URL pelo seu usuário e repositório.
4. Opcional: `.github/workflows/deploy-pages.yml` permite alternar para **GitHub Actions** e disparar o deploy manualmente (não é necessário no modo clássico).

Não é preciso build: o site é HTML/CSS/JS puro.

## Qualidade

- `node --check` em 108 arquivos JavaScript: 108/108
- Smoke test (`node tests/forge-study-smoke.mjs`): 50/50
- Validação em browser real (`tests/forge_browser_validation.py`): 60/60, 0 erros de console
- axe-core WCAG 2.2 AA (`tests/forge_axe_audit.py`): 268 cenários, 0 violações
- Lighthouse: acessibilidade 1,0 · boas práticas 1,0 · SEO 1,0
- Exportar → importar preserva todas as chaves do estado

Histórico de execução e decisões em [`PROGRESSO.md`](PROGRESSO.md) e [`PLANO_IMPLEMENTACAO_ENCICLOPEDIA.md`](PLANO_IMPLEMENTACAO_ENCICLOPEDIA.md).
