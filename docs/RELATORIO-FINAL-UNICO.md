# RELATÓRIO FINAL ÚNICO — FORGE

> Arquivo único de estado. Chat curto; detalhe inteiro aqui.
> Última atualização: 2026-12-27 (missão **Reorganização Total e Imersão**, SW `forge-v141`).
> Fonte de verdade para pendências: este arquivo.

## 0) Missão atual — Reorganização Total e Imersão: 4 destinos reais, matéria isolada, aula e lab imersivos (2026-12-27, SW `forge-v141`)

### Prompt e veredito
- Arquivo: `docs/PROMPT-FORGE-REORGANIZACAO-TOTAL-IMERSAO.md` — **232 linhas, 13515 bytes, SHA-256 `ADAF06CF8BC3AE4494FE3E5D9EC875CB687044C1173781CCDB5D3A163835C9BC`** (match com o prompt do dono).
- Veredito: **não era recolocação de cor**. A entrega é estrutural: novos destinos, rotas reais por tela, página de matéria isolada em 5 abas, aula e lab imersivos, revisão coerente, Eu com 10 ferramentas agrupadas, busca global agrupada e inventário do entulho. O antes/depois muda layout, hierarquia, navegação e conteúdo visível (`docs/premium-proof/reorg/antes|depois/`, 24 + 24 PNGs).
- Regra respeitada: **conteúdo real nunca foi apagado** — 563 aulas, 67 labs, 5630 exercícios, 24 livros, 140 fontes/recursos, 14 análises, 13 resumos (233 capítulos) e 12 projetos únicos seguem acessíveis (prova `conteúdo real nunca apagado: todos os livros, resumos, análises, fontes e projetos acessíveis`, `missing` vazio). O que morreu foi tela/ferramenta/entulho.

### O que mudou (comportamento entregue)
- **Navegação**: topo e barra mobile com 4 destinos — **Matérias**, **Continuar**, **Revisão**, **Eu**. Ativo correto por rota (`materias` em home/matéria/aula/lab/resumo; `continue` em `#/continuar`; `review` em `#/revisao*`; `eu` em `#/eu*`). A sidebar legada de 8 grupos/37 rotas ficou só como `<template id="legacyNav" hidden>` e alimenta `canonicalPages()`.
- **URLs reais (hash)**: `#/` e `#/materias` (home), `#/continuar`, `#/materia/<k>[/<aba>]` (`aulas|exercicios|resumos|projetos|labs`), `#/materia/<k>/aula/<id>[?etapa=exercicios]`, `#/materia/<k>/lab/<labId>`, `#/materia/<k>/resumo/<slug>[/<capId>]`, `#/revisao[/<k>]`, `#/eu`, `#/eu/ferramenta/<key>`, `#/eu/trilha/13|14`. Favoritar, compartilhar, abrir direto e voltar do navegador funcionam; hash desconhecido mostra “Página não encontrada” com link “Ver matérias”.
- **Home**: hero honesto (“Estude uma matéria por vez, do começo ao fim.” com 0%; “Continue de onde parou” quando há progresso), contadores “13 matérias · 563 aulas · 67 laboratórios”, **13 cards na ordem canônica** `mathfund → math → c → linux → systems → arch → assembly → networks → databases → software → cs → security → ai`, nomes pt-BR, nível, aulas/progresso, pares parecidos explicados (`Par parecido:`), legenda única **N1–N8** (“Uma única escala (N1 a N8)”) e explicação da ordem (etapa X de 13). Zero atalho competindo; uma única busca (botão global / Ctrl+K).
- **Página da matéria**: cabeçalho editorial (nome, descrição, nível, progresso, 1 CTA primário) + abas **Aulas | Labs | Exercícios | Resumos | Projetos**, cada uma com URL própria e 100% daquela matéria. Sem bloco de ferramenta global. Aulas em módulos colapsáveis (`details.rg-module`), nomes humanos, filtro de aulas com contagem, “Aprofundamento” sinalizado; nada de R4–R12/T10–T12/siglas. Labs só da matéria (cards, sem rubrica repetida, sem “sem evidência” em cada card). Resumos com resumos próprios, análises, PDFs e fontes identificadas; a nota de Redes diz que RFCs/guia são **fontes externas, não resumos**. Projetos unificados (12 únicos; duplicatas P5/P9 × Integrador 4 removidas).
- **Aula imersiva**: `body.reorg-focus` esconde topbar/nav; coluna de leitura, trilho “Nesta aula”, **8 passos numerados 1..8** (6 de conteúdo + “Passo 7 de 8” Exercícios + “Passo 8 de 8” Explicação), anterior/próxima só dentro da matéria (`lessonsOf(k)`; nas bordas volta à matéria), sair discreto. **Uma regra única**: acertar ≥8/10 questões + explicação ≥30 caracteres (`#ruleGrade`, `#ruleFeynman`); 10 questões por aula; sem rubrica burocrática/6 pendências; +40 XP ao atingir ≥8/10; concluir sem requisitos mostra “Ainda falta: …”.
- **Lab imersivo**: um lab = uma tela com 5 seções (objetivo, ambiente/ferramenta, passos, evidência, conclusão), sem despejar ferramentas globais, sem rubrica. Evidência exige texto ≥20 caracteres + aceite de segurança (`#labEvidenceSafety`), grava `s.labEvidence`, conclui com `Storage.toggleLab` e +60 XP na primeira entrega. Página geral de laboratórios **morreu**.
- **Revisão**: 0% mostra vazio honesto (“Você ainda não tem nada para revisar”); matéria iniciada e sem itens mostra “Nada vencido hoje” + próxima revisão prevista em dd/mm/aaaa; fila coerente com progresso real (`Storage.getReviewQueue()` filtrada por matérias iniciadas), chips de filtro (Todas + iniciadas), posição “Item X de Y”, métrica única “N itens na fila”, **revelar antes de avaliar** (Errei/Difícil/Bom/Fácil só aparecem após revelar), pular sem revelar, avaliação reagenda e persiste.
- **Eu**: “Seu progresso, seus dados” com Progresso, Backup e dados (exportar/importar), Configurações (tema claro/escuro, tamanho do texto, alto contraste, meta semanal — tudo persiste) e **10 ferramentas em 3 grupos** (Estudar: Aprenda a estudar, Meu plano de estudo, Escolher a próxima aula; Praticar: Caderno de erros, Simulado geral, Prova oral, Caça-bugs, Treino mental; Acompanhar: Glossário, Sessão de foco). Cada uma com 1 frase, URL própria (`#/eu/ferramenta/<key>`), monta sem erro e é achável na busca. “Mais ferramentas — estudo complementar” (`#moreTools`) nasce fechado, lembra o estado aberto ao navegar (`forge.ui.moreToolsOpen`) e guarda as trilhas 13 (6 módulos) e 14 (4 módulos) com texto sanitizado (“estudo complementar”, sem “Trilha 13/14”); “Aprenda a estudar” guarda Referências gerais (5 clássicos, fontes de apoio e PDFs).
- **Busca global**: overlay `#gsOverlay` via Ctrl/⌘+K ou botão Buscar, campo `#gsInput` focado, resultados agrupados por tipo (Matérias, Aulas, Laboratórios, Livros e resumos, Projetos, Ferramentas, Glossário), no máximo 8 por grupo, navegação por setas/Tab/Enter, Esc fecha, Enter abre o 1º resultado em URL real. Nasce ativa, sem “Carregando…” desabilitado.
- **PWA/offline**: `sw.js` → **`forge-v141`**, cache `forge-v141-cache` (352 assets) com `./css/forge-reorg.css` e `./js/reorg.js` no `APP_SHELL`; network-first na navegação (`revalidate` busca rede antes do cache). Offline mantém home, 4 destinos, contadores, progresso, SPA de Redes e busca.
- **Progresso**: `forge.study.v10` + `forge.study.v10.lastGood` intactos (chaves/formato); seed de 2 aulas + 2 erros + 77 XP sobrevive a reload, importação/exportação e offline; `forge.study.*` não ganhou chave nova (só a preferência de UI `forge.ui.moreToolsOpen`, fora do estado de estudo).
- **Datas e idioma**: datas de estudo/lab em America/Sao_Paulo (`reorg.js` usa `America/Sao_Paulo`), pt-BR com acento em títulos/botões/abas/nav; 0 ocorrências de jargão/código interno em 32 rotas × 27 padrões.

### Inventário FICA / MORRE / ENTERRA em Eu (as 44 telas antigas + conteúdo)
| # | Tela antiga (rota) | Destino |
|---:|---|---|
| 1 | Painel geral (`dashboard`) | **FICA** — vira **Matérias** (`#/`) com 13 cards canônicos |
| 2 | Escolher minha aula (`choose`) | **ENTERRA em Eu** — Estudar → Escolher a próxima aula (`#/eu/ferramenta/choose`) |
| 3 | Aprendizado adaptativo (`adaptive`) | **MORRE** como tela; rota cai em `#/` |
| 4 | Trilhas e aulas (`tracks`) | **MORRE** como tela geral; ordem canônica vira a grade da home e as aulas ficam nas matérias |
| 5 | Modo foco (`focus`) | **ENTERRA em Eu** — Acompanhar → Sessão de foco (`#/eu/ferramenta/focus`); app standalone `focus/` permanece |
| 6 | Progresso e backup (`settings`) | **FICA** — destino **Eu** (`#/eu`) |
| 7 | Grafo de conhecimento (`graph`) | **MORRE** — rota cai em `#/` |
| 8 | Mapa de domínio (`domain`) | **MORRE** — rota cai em `#/` |
| 9 | Trilha 13 — Cálculo Mental (`trilha13`) | **ENTERRA em Eu** — Mais ferramentas → estudo complementar (`#/eu/trilha/13`, 6 módulos, sem “Trilha 13”) |
| 10 | Trilha 14 — Literatura, Filosofia e Fé (`trilha14`) | **ENTERRA em Eu** — Mais ferramentas → estudo complementar (`#/eu/trilha/14`, 4 módulos, sem “Trilha 14”) |
| 11 | Sala unificada (`studio`) | **MORRE** — rota cai em `#/` |
| 12 | Aprenda a estudar (`study`) | **ENTERRA em Eu** — Estudar → Aprenda a estudar (`#/eu/ferramenta/study`), com Referências gerais |
| 13 | Meu plano (`plan`) | **ENTERRA em Eu** — Estudar → Meu plano de estudo (`#/eu/ferramenta/plan`) |
| 14 | Revisão espaçada (`review`) | **FICA** — destino **Revisão** (`#/revisao`) |
| 15 | Laboratórios — página geral (`lab`) | **MORRE** como página geral; cada lab fica na aba **Labs** da própria matéria (`#/materia/<k>/lab/<id>`) |
| 16 | Física, Química e Big-O (`labs10`) | **MORRE** — rota cai em `#/` |
| 17 | Laboratório crypto (`crypto`) | **MORRE** como tela solta; labs de segurança/cripto ficam na aba **Labs** da matéria |
| 18 | Catálogo de labs 67 (`catalog`) | **MORRE** como tela geral; os 67 labs são redistribuídos nas abas **Labs** das 13 matérias |
| 19 | Academia Mental (`mental`) | **ENTERRA em Eu** — Praticar → Treino mental (`#/eu/ferramenta/mental`) |
| 20 | Quadro branco vetorial (`whiteboard`) | **MORRE** — rota cai em `#/` |
| 21 | Técnica Feynman (`feynman`) | **MORRE** como tela; vira o **Passo 8 de 8** obrigatório da aula (“Explique com suas palavras”, ≥30 caracteres) |
| 22 | Caderno de erros (`mistakes`) | **ENTERRA em Eu** — Praticar → Caderno de erros (`#/eu/ferramenta/mistakes`) |
| 23 | Projetos integradores (`projects`) | **MORRE** como tela geral; projetos ficam na aba **Projetos** da matéria (12 únicos, sem duplicatas) |
| 24 | Portfólio FORGE 10 (`projects10`) | **MORRE** como tela separada; os projetos ficam na aba **Projetos** da matéria |
| 25 | Caça-bugs diário (`bugs`) | **ENTERRA em Eu** — Praticar → Caça-bugs (`#/eu/ferramenta/bugs`) |
| 26 | Prova oral (`oral`) | **ENTERRA em Eu** — Praticar → Prova oral (`#/eu/ferramenta/oral`) |
| 27 | Domínio N0–N8 (`mastery10`) | **MORRE** — substituído pela escala única **N1–N8** com legenda na home; progresso no Eu |
| 28 | Simulado Master 50 (`master-exam`) | **ENTERRA em Eu** — Praticar → Simulado geral (`#/eu/ferramenta/master-exam`) |
| 29 | Método FORGE N0–N8 (`spec`) | **MORRE** — rota cai em `#/` |
| 30 | O Porquê de Tudo (`porque`) | **MORRE** — rota cai em `#/` |
| 31 | Protocolo de estudo (`protocol`) | **MORRE** — rota cai em `#/` |
| 32 | Biblioteca unificada (`library`) | **MORRE** (sinônimo); acervo por matéria na aba **Resumos** + Referências gerais em Aprenda a estudar |
| 33 | Biblioteca rica (`richlib`) | **MORRE** (sinônimo) — rota cai em `#/` |
| 34 | Livros em PDF 24 (`books`) | **MORRE** como tela global; os 24 livros/PDFs ficam na aba **Resumos** da matéria e nas Referências gerais |
| 35 | Livros & Resumos 233 (`summaries`) | **MORRE** como tela global; 13 resumos/233 capítulos ficam na aba **Resumos** das matérias e no leitor próprio |
| 36 | Catálogo AssaadFlix (`flix`) | **MORRE** como tela separada; livros preservados no acervo por matéria/Referências gerais |
| 37 | Glossário (`glossary`) | **ENTERRA em Eu** — Acompanhar → Glossário (`#/eu/ferramenta/glossary`) |
| 38 | Aula do Universo Narrado (`deep-lesson`) | **MORRE** — aulas ficam na aba **Aulas** da matéria |
| 39 | Livro — detalhe (`book`) | **MORRE** como tela interna; obras e links preservados na aba **Resumos**/Referências gerais |
| 40 | Leitor interno (`reader`) | **MORRE** como leitor de PDF; leitor próprio de resumos por matéria (`#/materia/<k>/resumo/<slug>[/<cap>]`) e PDFs abrem na fonte externa em nova aba |
| 41 | Questões do livro (`questions`) | **MORRE** — rota cai em `#/` |
| 42 | Mapa estelar da matemática (`stellar`) | **MORRE** — rota cai em `#/` |
| 43 | Hub de ferramentas vivas (`tools`) | **MORRE** — rota cai em `#/` |
| 44 | Resumo do livro (`book-summary`) | **FICA** — leitor de resumo dentro da matéria (`#/materia/<k>/resumo/<slug>[/<cap>]`) |

**Conteúdo real que FICA (nunca apagado, só reorganizado)**: 563 aulas (5.630 exercícios), 67 labs, 24 livros, 140 fontes/recursos, 14 análises, 13 resumos (233 capítulos) e 12 projetos únicos (`0,1,2,3,4,5,6,7,8,9,12,14`). Prova: `PASS conteúdo real nunca apagado: todos os livros, resumos, análises, fontes e projetos acessíveis` (`missing: {books:[], resources:[], analyses:[], summaries:[]}`) e `PASS Eu/Aprenda a estudar: Referências gerais presentes (clássicos + fontes de apoio + PDFs)`.

### Checklist da Seção 1 — defeito → correção → prova
#### 1.1 Misturas entre matérias
| Defeito auditado | Correção entregue | Prova nomeada |
|---|---|---|
| Aula 1 de Redes com “← Anterior” de outra área | `prev/next` só de `lessonsOf(k)`; nas bordas volta à matéria; exceção “aula de outra matéria na URL errada não abre” | `PASS networks: 64 aulas renderizam com prev/next só da matéria`; `PASS todas as 563 aulas (563) renderizam isoladas com 10 questões, passos e prev/next internos`; screenshot `depois/aula_desktop_light.png` |
| Aba Labs de Redes com bloco “Ferramentas de labs” e “Laboratório crypto” | Bloco removido; aba só tem os 9 labs `net-*`; `net-encapsulamento` é lab de Redes | `PASS networks: 9 labs renderizam isolados (5 seções, segurança, evidência, sem ferramentas globais)`; `PASS networks: 5 abas isoladas, URLs próprias, aba ativa correta e sem ferramentas globais`; `PASS laboratório crypto` removido (`PASS jargão/código interno proibido: 0 ocorrências em 32 rotas (27 padrões)`) |
| Página geral Laboratórios com abas Linux/C/Matemática/Engenharia/Redes/Banco/Lógica/CPU/IA/Catálogo e dois filtros brigando | Página geral MORRE; cada lab na aba **Labs** da matéria; 67 labs únicos sem repetição | `PASS rota antiga #/lab morre: não encontrado com link 'Ver matérias' (sem página geral de labs)`; `PASS 67 labs únicos (zero repetição entre matérias)`; `PASS todos os 67 labs (67) renderizam isolados na própria matéria` |
| Subtítulo “Laboratórios — Física, Química e Big-O” | Página `labs10` MORRE; nenhum resquício do texto | `PASS telas antigas (lab geral, catálogo, biblioteca, projetos, mapa, quadro etc.) morrem e caem em #/`; `PASS jargão/código interno proibido: 0 ocorrências em 32 rotas (27 padrões)` |
| Mapa de domínio com módulo de SO em Linux e em Sistemas; “Dados e APIs” em Engenharia de Software | Mapa MORRE; cada aula/lab/resumo/projeto aparece só na matéria dona (ver tabela de isolamento) | `PASS telas antigas (... mapa ...) morrem e caem em #/`; 13 × `PASS <matéria>: 5 abas isoladas...`; `isolation.problems = []` |
| Biblioteca com resumos só de Matemática, áreas mistas (“TDAH”, “Aprendizagem”, “Ferramenta”, “Física/ITA”), Khan/YouTube como “Livros” | Biblioteca global MORRE; acervo real por matéria (13 resumos/233 capítulos, 24 livros, 140 fontes, 14 análises); Khan/YouTube não aparecem como livros | `PASS Redes/Resumos: fontes externas honestas (não são resumos), com guia + RFCs`; `PASS todos os 13 livros de resumo (13) e seus capítulos abrem isolados na matéria`; `PASS conteúdo real nunca apagado...`; `PASS jargão/código interno proibido: 0 ocorrências...` |

#### 1.2 Desorganização estrutural
| Defeito auditado | Correção entregue | Prova nomeada |
|---|---|---|
| SPA sem URL por tela | Rotas hash reais por home/matéria/aba/aula/lab/resumo/revisão/Eu/ferramenta/trilha; voltar do navegador funciona | `PASS home: URL real #/ e um único h1`; `PASS deep link direto de aula renderiza a aula da matéria`; `PASS deep link direto de matéria renderiza a matéria certa`; `PASS deep link direto de laboratório renderiza o lab certo`; `PASS voltar do navegador: aula → matéria → início`; `PASS voltar do navegador após deep link reabre a aula` |
| Ordem das 13 matérias muda de tela para tela e níveis trocados | Ordem canônica única em todo o app, explicada na home e na matéria (“Etapa X de 13”) | `PASS 13 matérias na ordem canônica`; `PASS home: 13 cards na ordem canônica com href de matéria`; `PASS home: ordem das 13 explicada` |
| Pares parecidos sem explicação (Matemática × Fundamentos; Sistemas/Arquitetura; Cybersecurity × Segurança da Informação) | Nomes pt-BR + `Par parecido:` nos cards e na página da matéria: `cs` = Segurança da Informação × `security` = Criptografia e Sistemas Confiáveis; `mathfund` = Fundamentos de Matemática × `math` = Matemática; `systems` = Sistemas Operacionais × `arch` = Arquitetura de Computadores | `PASS nomes pt-BR das 13 matérias`; `PASS home: pares parecidos explicados (Matemática, SO/Arquitetura, Segurança/Criptografia)` |
| Três escalas de nível (N1–N7 home, N0–N4 mapa, Nível 1/2/3 aula, “0→2” biblioteca) | Uma escala **N1–N8** com legenda visível na home (“Uma única escala (N1 a N8)”) | `PASS home: legenda única N1–N8 visível`; screenshot `depois/home_desktop_light.png` |
| 36 ferramentas escondidas, sinônimos e sem descrição | Exatamente 10 ferramentas em 3 grupos, cada uma com 1 frase, URL própria, montagem e busca | `PASS ForgeReorg expõe 10 ferramentas em 3 grupos`; `PASS Eu: ≤10 ferramentas (exatamente 10) em 3 grupos Estudar/Praticar/Acompanhar`; `PASS Eu: cada ferramenta tem 1 frase de descrição e URL real da ferramenta`; `PASS Eu: todas as 10 ferramentas montam em URL própria, com h1 e sem erro`; `PASS busca: todas as 10 ferramentas do Eu são acháveis e levam à URL da ferramenta` |
| “Mais ferramentas” recolhe toda vez que volta ao Eu | `#moreTools` nasce fechado e lembra o estado aberto ao navegar | `PASS Eu: 'Mais ferramentas' (estudo complementar) fechado por padrão com 2 trilhas`; `PASS Eu: 'Mais ferramentas' lembra o estado aberto ao navegar` |
| Menu marca “Início” dentro de Trilhas/Labs e telas internas | `ForgeNav`/`reorg` sincronizam `aria-current` por rota; abas da matéria mantêm `materias`; revisão `review`; Eu `eu` | `PASS home: nav topo com 4 destinos e ativo em Matérias`; `PASS revisão: h1 único, nav ativo Revisão`; `PASS Eu: h1 único, nav ativo correto, sem login/pagamento`; `isolation` exige `navActive == ['materias']` nas 65 abas |
| Duas buscas na home (“Buscar Ctrl+K” + “Buscar matéria...”) | Só a busca global `#searchBtn`; nenhum input de busca na view da home | `PASS home: uma única busca (nenhum input de busca na view; botão global ativo)`; `PASS busca: botão Buscar no topo abre o overlay` |
| Busca global nasce desabilitada (“Carregando conteúdo...”) | Botão ativo sem `disabled`/`onclick`, overlay abre e indexa matérias/aulas/labs/livros/resumos/projetos/ferramentas/glossário | `PASS estático: uma única busca global (searchBtn sem disabled/onclick)`; `PASS busca: Ctrl+K abre overlay e foca o campo`; `PASS busca: resultados agrupados por tipo (Aulas/Laboratórios)`; `PASS busca: acha matérias e agrupa por tipo`; `PASS busca: acha livro/resumo` |
| “Retomar Linux” em destaque com tudo em 0% | Home 0% mostra “Estude uma matéria por vez...” e CTA de começar; Continuar 0% é honesto; com progresso o hero vira “Continue de onde parou” e Continuar mostra a próxima aula real | `PASS home: 0% honesto (hero de início, sem 'Retomar' falso)`; `PASS continuar 0%: honesto, sem cartão de retomada falso`; `PASS home com progresso: hero 'Continue de onde parou' e 2 de 563 (sem 0% falso)`; `PASS continuar com progresso: cartão real da próxima aula de Matemática e só matéria iniciada` |
| Revisão com 74 cards vencidos em 0%, métricas duplicadas, notas antes de revelar, sem filtro e sem posição | Fila coerente com matérias iniciadas; métrica única; posição; revelar antes de avaliar; filtro Todas + iniciadas; vazio honesto com próxima data | `PASS revisão 0%: vazia honesta (sem cards, sem notas, sem métrica inflada)`; `PASS revisão: fila de Matemática = 6 itens (2 erros do seed + 4 cartões espaçados)`; `PASS revisão: filtro por matéria (chips Todas + só matéria iniciada) e URL da matéria`; `PASS revisão: métrica única e posição na fila (Item 1 de N)`; `PASS revisão: revelar antes de avaliar (sem notas e sem resposta antes de revelar)`; `PASS revisão: pular avança a posição sem revelar`; `PASS revisão: revelar mostra resposta e botões de avaliação (Errei/Difícil/Bom/Fácil)`; `PASS revisão: avaliar 'Bom' reduz a fila (N→N-1) e reagenda o erro para o futuro`; `PASS revisão: fila zerada mostra estado honesto 'Nada vencido hoje' com próxima data pt-BR`; screenshot `depois/revisao_desktop_light.png` |

#### 1.3 Listas gigantes e repetição
| Defeito auditado | Correção entregue | Prova nomeada |
|---|---|---|
| Redes: 64 aulas em 11 módulos todos abertos, “N4” repetido, R4–R12 vazando | 11 módulos colapsáveis (só 1 aberto por padrão), nomes humanos, sem selo repetido; busca de aulas filtra e conta | `PASS Redes: 11 módulos colapsáveis (só 1 aberto por padrão) e Aprofundamento sinalizado`; `PASS Redes: busca de aulas filtra e mostra contagem` (`5 de 64 aulas encontradas`); `PASS jargão/código interno proibido: 0 ocorrências em 32 rotas (27 padrões)`; screenshot `depois/redes_desktop_light.png` |
| IPv6/DNS/TCP-UDP/HTTP-TLS/roteamento repetidos no básico e avançado sem sinal | Módulos marcados como “Base” ou “Aprofundamento” (9 módulos de aprofundamento em Redes) | `PASS Redes: 11 módulos colapsáveis (só 1 aberto por padrão) e Aprofundamento sinalizado` (detalhe `[11, 1, 9]`) |
| “Conclua as aulas anteriores para desbloquear” repetido dezenas de vezes | Estado bloqueado discreto (`.rg-lesson.is-locked`), sem frase repetida; 1º módulo tem a primeira aula liberada | screenshot `depois/redes_desktop_light.png`; `PASS aula: próxima aula da mesma matéria é liberada após concluir` |
| Catálogo de labs com 67 cards expandidos, títulos em minúsculas em Matemática/C, rubrica repetida e “sem evidência” em cada card | Catálogo geral MORRE; aba Labs por matéria com cards enxutos, título humanizado (`prettyLabTitle`), tipo (Simulado/Execução real/Análise de captura), sem rubrica/sem “sem evidência” | `PASS todos os 67 labs (67) renderizam isolados na própria matéria`; `PASS lab: 5 seções (objetivo, ambiente, passos, evidência, conclusão) em uma tela`; `PASS lab: sem 5 ferramentas globais e sem rubrica burocrática` |
| Biblioteca com 72 livros de uma vez, filtros duplicados, segunda leva de Matemática, títulos slug sem acento, “SEM OCR”/“NOVO”/“112.837 palavras” | Biblioteca global MORRE; acervo real por matéria (24 livros, 13 resumos, 140 fontes, 14 análises), sem slugs/selos/métricas de vaidade | `PASS conteúdo real nunca apagado...`; `PASS jargão/código interno proibido: 0 ocorrências em 32 rotas (27 padrões)` (inclui `SEM OCR`, `NOVO`, `112.837`) |
| Mapa com 100 módulos expandidos em N0, calendário solto e “Indicadores honestos” | Mapa MORRE; escala única na home; Eu mostra progresso real | `PASS telas antigas (... mapa ...) morrem e caem em #/`; `PASS home: legenda única N1–N8 visível`; `PASS jargão/código interno proibido...` (`Indicadores honestos` = 0) |

#### 1.4 Jargão de dev vazando pro usuário
| Defeito auditado | Correção entregue | Prova nomeada |
|---|---|---|
| Quadro branco preto, ferramentas em inglês (`pen/line/rect`), JSON/DataURL/snapshot, caixa JSON somente-leitura, selo “ÁREA 5” | Quadro branco MORRE; rota cai em `#/`; jargão eliminado | `PASS telas antigas (... quadro etc.) morrem e caem em #/`; `PASS jargão/código interno proibido: 0 ocorrências em 32 rotas (27 padrões)` |
| Mapa com `labDone`, `mistakes.nextReview`, `TMV`, `streak` | Mapa MORRE; jargão eliminado | `PASS telas antigas (... mapa ...) morrem e caem em #/`; `PASS jargão/código interno proibido: 0 ocorrências em 32 rotas (27 padrões)` |
| Códigos internos R4–R12, T10–T12, P2/P4/P5/P9, “Trilha 13/14”, siglas MF/LX/RC/BD/ES/SA/AC/AS/IA/CY/SI | Códigos removidos/sanitizados; trilhas viram “estudo complementar” (Cálculo mental / Literatura, Filosofia e Fé) com “Módulo x”; projetos sem P5/P9; siglas substituídas por nomes pt-BR | `PASS jargão/código interno proibido: 0 ocorrências em 32 rotas (27 padrões)`; `PASS trilha 13: estudo complementar dentro de Eu com 6 módulos e sem 'Trilha 13'`; `PASS trilha 13: abrir módulo mantém cabeçalho e sanitiza 'Trilha 13/14'`; `PASS trilha 14: estudo complementar dentro de Eu com 4 módulos e sem 'Trilha 14'`; `PASS trilha 14: abrir módulo mantém cabeçalho e sanitiza 'Trilha 13/14'`; `PASS Redes/Projetos: projetos da matéria sem duplicatas e sem códigos internos` |
| Aula com rubrica “0/10” + tabela + “6 pendências”, 30 vs 80 caracteres, passos confusos (passo 7 dentro do 6, Exercícios sem número, “8 passos” duplicado), correspondência trivial de 5 termos | Aula imersiva com 8 passos numerados 1..8 (7 = Exercícios, 8 = Explicação), regra única ≥8/10 + ≥30 caracteres, 10 questões de múltipla escolha, sem rubrica/6 pendências | `PASS aula: 8 passos numerados 1..8, com Exercícios (7) e Explicação (8)`; `PASS aula: meta '8 passos' confere com a numeração`; `PASS aula: sem rubrica burocrática e sem bloco de ferramentas globais`; `PASS aula: regra única visível (≥8/10 + explicação ≥30 caracteres)`; `PASS aula: 10 questões`; `PASS aula: tentar concluir sem requisitos avisa o que falta`; `PASS aula: concluir salva em done e mostra selo Concluída` |
| Resumos de Redes só com links de RFC, dois botões “Livros” duplicados, sinônimos “Biblioteca unificada” × “Biblioteca rica” | Nota honesta de fontes externas (RFCs/guia), uma única aba Resumos, sem botões duplicados, sem sinônimos; links externos com `noopener` | `PASS Redes/Resumos: fontes externas honestas (não são resumos), com guia + RFCs`; `PASS Redes/Resumos: sem links/botões externos duplicados e todos abrem em nova aba com noopener`; `PASS Redes/Resumos: só uma aba Resumos (sem botões 'Livros' duplicados)`; `PASS jargão/código interno proibido: 0 ocorrências...` |
| Projetos duplicados em dois sistemas (P5/P9 × “Integrador 4”) | `PROJECT_IDS` unificado em 12 projetos únicos; duplicatas removidas; aba Projetos por matéria sem repetição | `PASS projetos: 12 únicos, sem duplicatas internas por matéria`; `PASS Redes/Projetos: projetos da matéria sem duplicatas e sem códigos internos`; conteúdo: 12 IDs `0..9,12,14` com `missing.projects = []` |
| Fim da lista de aulas de Redes com bloco “Ferramentas de aulas” | Nenhum bloco de ferramenta global dentro da matéria | `PASS networks: 5 abas isoladas, URLs próprias, aba ativa correta e sem ferramentas globais`; `PASS aula: sem rubrica burocrática e sem bloco de ferramentas globais` |
| Lab aberto de Redes despeja 5 ferramentas e subtítulo de terminal/C irrelevante | Lab imersivo de uma tela, 5 seções próprias, sem ferramentas globais e sem rubrica | `PASS lab: 5 seções (objetivo, ambiente, passos, evidência, conclusão) em uma tela`; `PASS lab: sem 5 ferramentas globais e sem rubrica burocrática`; `PASS networks: 9 labs renderizam isolados...`; screenshot `depois/lab_desktop_light.png` |

### Isolamento das 13 matérias (o que aparece em cada aba, zero item de outra matéria)
Método: o proof lê `window.ForgeReorg` (`trackOrder`, `lessonsOf`, `labsOf`, `summariesOf`, `analysesOf`, `booksOf`, `sourcesOf`, `projectsOf`) e audita o DOM das **65 abas** (13 × 5), das **563 aulas** (incluindo `prev/next`), dos **67 labs** e dos **13 livros de resumo** com capítulos. Links internos de outra matéria são proibidos; `navActive` precisa ser `materias` nas abas; `toolMount` precisa estar ausente. Resultado em `prova-live.json` → `isolation`: `{routes:65, tabs:65, lessons:563, labs:67, summaries:13, problems:[], lessonFailures:[], labFailures:[], summaryFailures:[]}`.

| Matéria (ordem canônica) | Aulas (módulos) | Labs | Exercícios | Resumos (R/A/L/F)¹ | Projetos |
|---|---:|---:|---:|---|---:|
| Fundamentos de Matemática (`mathfund`) | 25 (3) | 3 | 250 | 2/2/7/0 = 11 | 1 |
| Matemática (`math`) | 83 (14) | 12 | 830 | 11/5/3/38 = 57 | 2 |
| Linguagem C (`c`) | 74 (13) | 14 | 740 | 0/0/0/24 = 24 | 5 |
| Linux e Terminal (`linux`) | 34 (8) | 10 | 340 | 0/0/1/12 = 13 | 3 |
| Sistemas Operacionais (`systems`) | 31 (6) | 0 | 310 | 0/0/1/5 = 6 | 3 |
| Arquitetura de Computadores (`arch`) | 50 (6) | 0 | 500 | 0/0/0/4 = 4 | 0 |
| Assembly e Engenharia Reversa (`assembly`) | 35 (7) | 0 | 350 | 0/0/0/0 = 0 | 0 |
| Redes de Computadores (`networks`) | 64 (11) | 9 | 640 | 0/0/9/14 = 23 | 2 |
| Banco de Dados (`databases`) | 18 (2) | 0 | 180 | 0/0/1/4 = 5 | 2 |
| Engenharia de Software (`software`) | 29 (6) | 8 | 290 | 0/6/1/15 = 22 | 4 |
| Segurança da Informação (`cs`) | 48 (8) | 9 | 480 | 0/4/0/0 = 4 | 0 |
| Criptografia e Sistemas Confiáveis (`security`) | 27 (8) | 2 | 270 | 0/0/0/4 = 4 | 0 |
| Inteligência Artificial e LLMs (`ai`) | 45 (8) | 0 | 450 | 0/0/0/5 = 5 | 0 |
| **TOTAL** | **563 (100)** | **67** | **5.630** | **13 resumos · 24 livros · 140 fontes · 14 análises únicas** | **12 únicos** |

¹ R = resumos capítulo a capítulo, A = análises de livros, L = livros/PDFs, F = fontes externas. O total de análises por matéria soma 17 porque análises de temas relacionados aparecem em mais de uma matéria (ex.: lógica/algoritmos em Matemática, Software e Segurança); o acervo único é 14 e o proof de conteúdo confirma os 14 acessíveis. O total de fontes por matéria soma 125 + 15 de apoio em Referências gerais = 140. Projetos compartilhados entre matérias relacionadas (ex.: `Interpretador de expressões`, `Sistema de biblioteca`) são o mesmo projeto único, sem duplicação interna.

**Conteúdo nominal por matéria (o que aparece em Labs / Resumos / Projetos):**
- **Fundamentos de Matemática** — Labs: `math-reta-numerica-interativa`, `math-fracoes-visuais`, `math-balanca-de-equacoes`; Resumos: `O Algebrista`, `TQM Ensino Fundamental (verde)`; Análises: `Resumão — Análise Combinatória e Probabilidade`, `Caderno de Exercícios — Lógica Proposicional`; 7 livros/PDFs (Álgebra e Trigonometria, Pré-cálculo, Álgebra do Colégio, Álgebra Intermediária, Física Universitária — Volume 2, Química, Química — 2ª edição); Projeto: `Plano financeiro com frações e porcentagem`.
- **Matemática** — 12 labs (`math-explorador-de-funcoes`, `math-geometria-dinamica`, `math-circulo-trigonometrico`, `math-visualizador-de-limites`, `math-derivada-como-inclinacao`, `math-soma-de-riemann`, `math-superficies-multivariaveis`, `math-campos-vetoriais`, `math-simulador-de-edo`, `math-visualizador-de-matrizes`, `math-monte-carlo`, `math-laboratorio-de-erro-numerico`); 11 resumos (FME 1/2/3/4/5/7/9/10/11, TQM Ensino Médio (azul), Análise Combinatória e Probabilidade); 5 análises; 3 livros/PDFs (Cálculo Vol. 1, Cálculo Vol. 3, Estatística Introdutória); Projetos: `Interpretador de expressões`, `Plano financeiro com frações e porcentagem`.
- **Linguagem C** — 14 labs (`c-compilador-e-flags`, `c-formatador`, `c-depurador-visual`, `c-mapa-de-memoria`, `c-heap-e-stack`, `c-strings-e-terminador-nulo`, `c-malloc-free`, `c-vazamento`, `c-use-after-free`, `c-buffer-overflow-em-ambiente-isolado`, `c-estruturas-de-dados`, `c-arquivos`, `c-processos`, `c-sockets`); 0 resumos/análises/livros; 24 fontes; Projetos: `Calculadora científica em C`, `Monitor de processos Linux`, `Interpretador de expressões`, `Serviço HTTP didático em C`, `Mini-shell Unix em C`.
- **Linux e Terminal** — 10 labs (`linux-terminal-interativo`, `linux-permissoes`, `linux-pipes`, `linux-processos`, `linux-sinais`, `linux-filesystem`, `linux-shell-scripting`, `linux-logs`, `linux-systemd`, `linux-syscalls`); 1 livro (`Guia Avançado de Script Bash`), 12 fontes; Projetos: `Monitor de processos Linux`, `Monitor de sistema com observabilidade`, `Mini-shell Unix em C`.
- **Sistemas Operacionais** — 0 labs; 1 livro (`Guia do Administrador de Sistemas`), 5 fontes; Projetos: `Monitor de processos Linux`, `Monitor de sistema com observabilidade`, `Mini-shell Unix em C`.
- **Arquitetura de Computadores** — 0 labs; 0 resumos/análises/livros; 4 fontes; 0 projetos (estados vazios honestos).
- **Assembly e Engenharia Reversa** — 0 labs; 0 resumos/análises/livros/fontes; 0 projetos (estados vazios honestos).
- **Redes de Computadores** — 9 labs (`net-encapsulamento`, `net-cidr-passo-a-passo`, `net-roteamento`, `net-dns`, `net-tcp-handshake`, `net-janela-tcp`, `net-analise-pcap-exemplo`, `net-filtros-wireshark`, `net-cliente-servidor-local`); 0 resumos capítulo a capítulo; 9 livros/PDFs (Guia do Administrador de Rede Linux + RFCs 2616, 9110, 9111, 9112, 9113, 9114, 9000, 9293) e 14 fontes; Projetos: `Planejador de endereçamento IPv4`, `Serviço HTTP didático em C`.
- **Banco de Dados** — 0 labs; 1 livro (`Documentação Oficial do PostgreSQL 17`), 4 fontes; Projetos: `Sistema de biblioteca`, `Modelo relacional e consultas SQL`.
- **Engenharia de Software** — 8 labs (`eng-git-visual`, `eng-modelagem-requisitos`, `eng-desenho-arquitetura`, `eng-testes`, `eng-pipeline`, `eng-revisao-codigo`, `eng-analise-incidentes`, `eng-adr`); 6 análises (SICP, The Pragmatic Programmer, The Art of Computer Programming Vol. 1, Design Patterns, Clean Code, Resumão — Teoria dos Grafos); 1 livro (`Pro Git`), 15 fontes; Projetos: `Interpretador de expressões`, `Sistema de biblioteca`, `Pipeline de qualidade e entrega`, `Sistema completo documentado no Git`.
- **Segurança da Informação** — 9 labs (`cyber-permissoes`, `cyber-logs`, `cyber-firewall`, `cyber-phishing`, `cyber-riscos`, `cyber-threat-modeling`, `cyber-incidentes`, `cyber-hardening`, `cyber-ctf-defensivo`); 4 análises (SICP, TAOCP Vol. 1, Resumão — Teoria dos Grafos, Caderno de Exercícios — Lógica Proposicional); 0 projetos.
- **Criptografia e Sistemas Confiáveis** — 2 labs (`cyber-hash-integridade`, `cyber-tls`); 4 fontes; 0 resumos/análises/livros/projetos.
- **Inteligência Artificial e LLMs** — 0 labs; 5 fontes; 0 resumos/análises/livros/projetos.

Provas nomeadas do isolamento: `PASS <k>: 5 abas isoladas, URLs próprias, aba ativa correta e sem ferramentas globais` nas 13 matérias; `PASS <k>: N aulas renderizam com prev/next só da matéria` nas 13; `PASS todas as 563 aulas (563) renderizam isoladas com 10 questões, passos e prev/next internos`; `PASS <k>: N labs renderizam isolados (5 seções, segurança, evidência, sem ferramentas globais)` nas 8 matérias com labs; `PASS todos os 67 labs (67) renderizam isolados na própria matéria`; `PASS todos os 13 livros de resumo (13) e seus capítulos abrem isolados na matéria`; `PASS lab de outra matéria na URL errada não abre (não encontrado)`; `PASS aula de outra matéria na URL errada não abre (não encontrado)`.

### Cliques: início → matéria → aula em ≤2 cliques, só a matéria no caminho
| Amostra | 1º clique (card na home) | 2º clique (“Começar pela primeira aula”) | URL final | Prova |
|---|---|---|---|---|
| Redes | card **Redes de Computadores** → `#/materia/networks` (só 9 labs `net-*`, 64 aulas de redes) | primeira aula da matéria | `#/materia/networks/aula/networks-0-0` | `PASS cliques networks: 1º clique abre a matéria`; `PASS cliques networks: 2º clique abre aula só da matéria (≤2 cliques)` |
| Matemática | card **Matemática** → `#/materia/math` | primeira aula da matéria | `#/materia/math/aula/math-0-0` | `PASS cliques math: 1º clique abre a matéria`; `PASS cliques math: 2º clique abre aula só da matéria (≤2 cliques)` |
| Linux | card **Linux e Terminal** → `#/materia/linux` | primeira aula da matéria | `#/materia/linux/aula/linux-0-0` | `PASS cliques linux: 1º clique abre a matéria`; `PASS cliques linux: 2º clique abre aula só da matéria (≤2 cliques)` |

### URLs reais, deep links e voltar do navegador
- Rotas entregues: `#/`/`#/materias`, `#/continuar`, `#/materia/<k>` e abas `#/materia/<k>/aulas|labs|exercicios|resumos|projetos`, `#/materia/<k>/aula/<id>`, `#/materia/<k>/lab/<labId>`, `#/materia/<k>/resumo/<slug>[/<capId>]`, `#/revisao[/<k>]`, `#/eu`, `#/eu/ferramenta/<key>`, `#/eu/trilha/13|14` (e `#/trilha/13|14` legado).
- Provas: `PASS deep link direto de matéria renderiza a matéria certa`; `PASS deep link direto de aula renderiza a aula da matéria`; `PASS deep link direto de laboratório renderiza o lab certo`; `PASS voltar do navegador: aula → matéria → início` (`#/materia/linux` → `#/`); `PASS voltar do navegador após deep link reabre a aula` (`#/materia/linux/aula/linux-0-0`); `PASS rota antiga #/lab morre: não encontrado com link 'Ver matérias'`; `PASS hash desconhecido mostra página não encontrada`; `PASS goToPage legado mapeia destinos novos (Continuar/Revisão/Eu/trilhas/ferramenta)`.

### Screenshots antes → depois (estruturais, 24 + 24)
- Pasta: `docs/premium-proof/reorg/antes/` e `docs/premium-proof/reorg/depois/` (24 PNGs cada; `manifest.json` com hash/URL/h1/overflow). Padrão: `{home,redes,aula,lab,revisao,eu}_{desktop,mobile}_{light,dark}.png` — **6 telas × 2 viewports (1360×900 e 375×812) × 2 temas = 24**.
- Mudança estrutural visível (não é só cor):
  - **home**: antes painel com atalhos e busca duplicada; depois hero único + 13 cards canônicos + legenda N1–N8 + contadores.
  - **Redes**: antes 64 aulas abertas com códigos internos e vazamento de outras áreas; depois cabeçalho editorial + 5 abas + 11 módulos colapsáveis (1 aberto).
  - **aula**: antes presa ao layout com topbar/sidebar, rubrica e numeração confusa; depois coluna de leitura imersiva com 8 passos numerados e regra única.
  - **lab**: antes despejava 5 ferramentas e subtítulo irrelevante; depois uma tela com 5 seções, evidência e conclusão.
  - **revisão**: antes 74 cards/0% com notas antes de revelar; depois vazio honesto ou fila com métrica única, posição e revelar antes de avaliar.
  - **Eu**: antes 36 ferramentas escondidas em “Mais ferramentas”; depois Progresso + Backup + Configurações + 10 ferramentas em 3 grupos com 1 frase.
- Inspeção visual feita nas capturas principais (desktop claro/escuro, mobile claro/escuro); overflow 0 em todas as capturas (manifest) e nas 11 telas medidas a 375px (`responsive.overflow`).

### Provas desta missão (local + ao vivo no GitHub Pages, código final)
- **Local**: `python -X utf8 tests/forge_reorganizacao_total_proof.py --base http://127.0.0.1:8765 --label local --json docs/premium-proof/reorg/prova-local.json` → **178/178 PASS**, 0 falhas, console limpo.
- **Ao vivo no GitHub Pages**: `python -X utf8 tests/forge_reorganizacao_total_proof.py --base https://jdocorte69-dev.github.io/forge-plataforma-estudos --label live --out docs/premium-proof/reorg --json docs/premium-proof/reorg/prova-live.json` → **178/178 PASS** (`summary: {passed:178, failed:0, total:178}`), `capturedAt 2026-12-27T16:27:19`, deploy do commit **`20615fb`**, `consoleErrors: []`. Navegador Chrome real via Playwright (`C:\Program Files\Google\Chrome\Application\chrome.exe`).
- **Contadores e conteúdo**: `counts: {tracks:13, lessons:563, labs:67, summaryBooks:13, analysesMapped:9, projectsUnique:12}`; `content: {booksTotal:24, resourcesTotal:140, analysesTotal:14, summariesTotal:13, projectsTotal:12, missing:{books:[],resources:[],analyses:[],summaries:[]}, projectIdsUsed:["0","1","2","3","4","5","6","7","8","9","12","14"]}`. `PASS 67 labs únicos (zero repetição entre matérias)`; `PASS projetos: 12 únicos, sem duplicatas internas por matéria`.
- **Aula**: `lesson: {steps:8, qCount:10, xpGrade:40, xpAfterComplete:70, done:1}`; 8 passos; regra única; 10 questões; `PASS aula: corrigir mostra 9/10 e atinge a regra (mínimo 8)`; `PASS aula: XP +40 ao atingir ≥8/10 e registra no log`; `PASS aula: explicação salva automaticamente e atinge ≥30 caracteres`; `PASS aula: concluir salva em done e mostra selo Concluída`; `PASS aula: conclusão e explicação persistem após reload`.
- **Lab**: `lab: {xpDelta:60, labDone:1, evidence:{text:"Simulei o encapsulamento de uma mensagem TCP/IP e conferi os cabeçalhos no resultado.", safetyAccepted:true}}`; `PASS lab: evidência vazia mostra exigência de 20 caracteres`; `PASS lab: registrar evidência conclui o lab e guarda texto + segurança`; `PASS lab: conclusão e evidência persistem após reload`.
- **Revisão**: `seededFirst: "Qual é a derivada de x²?"`, `afterGoodMetric: ["5 itens na fila"]`, `emptyQueue: true`, `nextDueShown: true`; fila de Matemática com 6 itens (2 erros + 4 cartões); `PASS revisão: avaliação persiste após reload`; `PASS revisão: matéria não iniciada mostra vazio honesto e link para a matéria`.
- **Eu/ferramentas**: `tools:10`, `toolsMounted:10`, `backupExport:true`, `backupImport:true`, `generalRefsClassics:5`; `PASS Eu: exportar backup responde e gera arquivo com o estado`; `PASS Eu: importar backup responde e restaura os dados`; `PASS Eu: progresso importado sobrevive ao reload`; `PASS Eu: tema escolhido sobrevive ao reload`; `PASS Eu: tamanho do texto sobrevive ao reload`; `PASS Eu: alto contraste sobrevive ao reload`; `PASS Eu: meta semanal sobrevive ao reload`; `PASS Eu: chaves e formato forge.study.* intactos (forge.study.v10 + lastGood; estado completo)`.
- **Busca**: `PASS busca: Ctrl+K abre overlay e foca o campo`; `PASS busca: resultados agrupados por tipo (Aulas/Laboratórios)`; `PASS busca: cada grupo tem no máximo 8 resultados`; `PASS busca: Enter abre o 1º resultado, fecha o overlay e vai para URL real`; `PASS busca: Esc fecha o overlay`; `PASS busca: acha matérias e agrupa por tipo`; `PASS busca: acha livro/resumo`; `PASS busca: todas as 10 ferramentas do Eu são acháveis e levam à URL da ferramenta`.
- **Jargão e pt-BR**: `PASS jargão/código interno proibido: 0 ocorrências em 32 rotas (27 padrões)` (o JSON registra `routes:32, patterns:28, hits:[], langHits:[]`; o rótulo da checagem ficou com 27, os 28 padrões foram varridos); `PASS pt-BR com acento nos títulos, botões, abas e navegação (0 palavras sem acento obrigatório)`.
- **Responsivo/acessibilidade**: `PASS 375px: zero overflow horizontal em 11 telas (inclui busca aberta)` (home, continuar, redes, redes_labs, redes_resumos, redes_projetos, aula, lab, revisao, eu, busca; `scrollWidth=375`); `PASS alvos de toque ≥44px em 10 telas a 375px (conteúdo, abas, botões, cabeçalho e navegação)`; `PASS axe-core WCAG 2.2 AA + boas práticas: 0 violações em 36 estados (claro/escuro × 1360/375)`; `PASS visual: sem gradiente, glass, glow, neon, emoji-ícone nem azul legado (10 telas × claro/escuro)`.
- **SW/offline**: `PASS SW servido na versão esperada (forge-v141)`; `PASS SW servido inclui css/forge-reorg.css e js/reorg.js no shell`; `PASS SW registrado e cache forge-v141-cache contém index, css/forge-reorg.css e js/reorg.js` (352 assets, `hasReorg:true, hasCss:true, hasIndex:true`); `PASS offline: reload pelo SW mantém 13 matérias, 4 destinos, contadores e progresso intacto` (`cards:13, nav:["Matérias","Continuar","Revisão","Eu"], done:2, xp:77, lastGood:true, overflow:0`); `PASS offline: SPA continua funcionando (abre Redes com 11 módulos e busca disponível)`; `PASS console limpo (zero erros JS/rede em todas as telas e provas)`.
- **Estático**: `PASS estático: forge-reorg.css carregado depois de forge-ux.css`; `PASS estático: reorg.js defer depois de app.js e antes de </body>`; `PASS estático: reorg.js usa America/Sao_Paulo nas datas`; `PASS estático: reorg.js sem fetch/XHR/backend/pagamento/contas`; `PASS estático: CSS sem gradiente funcional`; `PASS estático: CSS cobre foco visível, alto contraste e reduced-motion`; `PASS estático: CSS sem glass/glow/neon (backdrop-filter só none)`.
- **Smokes Node (rodada desta missão)**: `forge-study-smoke` **50/50**; `forge-review-queue-smoke` **6/6**; `forge-save-foundation-smoke` **7/7**; `forge-audit-v124-smoke` **15/15** (todos exit 0). Falhas pré-existentes inalteradas: `forge-daylocal-counts-smoke` **7/8** exit 1 (“XP não conta duas vezes ao repetir exercício da mesma aula”) e `forge16_curriculum_audit.mjs` exit 1 (gate de conteúdo, `mathfund-0-1` em diante).
- **Sem backend/pagamento**: `reorg.js` sem `fetch`/XHR; Eu sem login, pagamento, venda ou conta; site 100% estático.

### Arquivos da missão
- **Novos**: `js/reorg.js` (3049 linhas; SHA-256 curto `32164a1e7aa823f2`), `css/forge-reorg.css` (3585 linhas; SHA-256 curto `8caf55a8293f7222`), `tests/forge_reorganizacao_total_proof.py`, `docs/PROMPT-FORGE-REORGANIZACAO-TOTAL-IMERSAO.md`, `docs/premium-proof/reorg/` (`antes/` 24 PNGs + `manifest.json`, `depois/` 24 PNGs + `manifest.json`, `prova-local.json`, `prova-live.json`).
- **Editados**: `index.html` (4 destinos no topo e na barra mobile, busca habilitada, CSS `forge-reorg.css` por último, `js/reorg.js` defer depois de `app.js`), `sw.js` (`forge-v141`, `forge-v141-cache`, CSS/JS novos no `APP_SHELL`), `docs/RELATORIO-FINAL-UNICO.md`.
- **Commits/pushes**: `20615fb` — `feat(reorg): 4 destinos reais, materia isolada, aula/lab imersivos e prova 178/178 (SW forge-v141)` — push `a705453..20615fb` para `origin/main`; o commit seguinte registra `prova-live.json` e este relatório.

### Pendências reais desta missão
1. **Domínio total (562 aulas, `mathfund-0-1` em diante)** — pendência separada de conteúdo; esta missão não finge resolvê-la e não apagou/alterou o conteúdo existente (1/563 aulas no padrão do plano, `mathfund-0-0`).
2. **`forge-daylocal-counts-smoke` 7/8** (XP duplicado ao repetir exercício da mesma aula) e **`forge16_curriculum_audit.mjs` exit 1** (gate de conteúdo) — falhas pré-existentes confirmadas, sem piorar nesta missão.
3. **Provas de browser de missões anteriores** que fixam a estrutura antiga (sidebar de 8 grupos, home com atalhos, “Mais ferramentas” com 36 rotas) — históricas; a prova vigente desta arquitetura é `tests/forge_reorganizacao_total_proof.py` (178 checagens, local + live). Não foram reescritas.
4. **Validação visual humana em device real** (375px/desktop, toque, percepção de imersão) e **Lighthouse/PWA oficial** — não executados nesta rodada; o automatizado cobre 1360/375, claro/escuro, teclado, AA, offline e SW real.
5. **Auto-validação por resposta nos 67 labs** — 0/67 (schema sem resposta); permanece rubrica/evidência manual, fora do escopo desta missão.

## 0-F) Missão anterior — UX Total: 4 destinos, aula imersiva e foco unificado (2026-12-27, SW `forge-v140`)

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

## 4) Labs (67) — estado após a Reorganização Total (`forge-v141`)
- Total real: **67** labs únicos, sem repetição entre matérias: Fundamentos de Matemática 3, Matemática 12, Linguagem C 14, Redes 9, Linux 10, Engenharia de Software 8, Segurança da Informação 9, Criptografia e Sistemas Confiáveis 2. Arquitetura, Assembly, Sistemas Operacionais, Banco de Dados e IA têm **0 labs próprios** (estado vazio honesto na aba Labs; nada de catálogo misturado).
- A página geral de laboratórios MORREU; cada lab vive em `#/materia/<k>/lab/<labId>` (aba **Labs** da matéria), em uma tela com 5 seções (objetivo, ambiente/ferramenta, passos, evidência, conclusão), segurança, evidência ≥20 caracteres e conclusão via `Storage.toggleLab` (+60 XP na primeira entrega).
- Estrutura 67/67 OK; render isolado 67/67 no proof (`PASS todos os 67 labs (67) renderizam isolados na própria matéria`); prova browser 67/67 (detalhe/evidência/toggle/console).
- Auto-validados por resposta: **0/67** (schema sem campo de resposta); manuais (evidência + segurança + conclusão): **67/67**.

## 5) Estudar sem se perder / qualidade / salvamento (estado atual — `forge-v141`)
- **Home**: 13 matérias na ordem canônica única, 13 cards com nome pt-BR, 1 frase, nível N1–N8, progresso real e pares parecidos explicados; hero honesto (começar a 0% / “Continue de onde parou” com progresso); contadores 13 matérias · 563 aulas · 67 laboratórios; uma única busca global (Ctrl+K).
- **Matéria e aula**: 5 abas por matéria (Aulas/Labs/Exercícios/Resumos/Projetos) com URL própria e isolamento provado nas 65 abas; aulas em módulos colapsáveis, busca de aulas; aula imersiva com 8 passos numerados e regra única (≥8/10 + explicação ≥30 caracteres); lab imersivo de uma tela com evidência e segurança.
- **Mobile 375px (medido, headless):** zero overflow horizontal em 11 telas (home, continuar, redes, redes_labs, redes_resumos, redes_projetos, aula, lab, revisão, Eu e busca aberta); alvos ≥44px em 10 telas a 375px (conteúdo, abas, botões, cabeçalho e navegação).
- **Acessibilidade:** axe-core WCAG 2.2 AA + boas práticas → **0 violações em 36 estados** (claro/escuro × 1360/375; home, continuar, Redes e abas, aula, lab, revisão, Eu, busca); foco visível, alto contraste, reduced-motion e teclado cobertos no CSS/prova estática.
- **Visual:** 0 gradiente funcional, 0 glass/glow/neon, 0 emoji-ícone e 0 azul legado em 10 telas × claro/escuro; 32 rotas sem jargão/código interno; pt-BR com acento.
- **Offline/PWA:** SW `forge-v141` network-first, `forge-v141-cache` com 352 assets (inclui `forge-reorg.css`, `reorg.js`, `index.html`); reload offline mantém 13 cards, 4 destinos, progresso e SPA de Redes + busca.
- **Salvamento/progresso:** `forge.study.*` intacto (`forge.study.v10`, `forge.study.v10.lastGood`), formato preservado; exportar/importar backup e reload provados; `forge-study-smoke` 50/50, `forge-review-queue-smoke` 6/6, `forge-save-foundation-smoke` 7/7, `forge-audit-v124-smoke` 15/15; XP idempotente segue com 1 falha pré-existente em `forge-daylocal-counts-smoke` (7/8, ver Pendências).
- **Console:** 0 erros JS/rede no local e no GitHub Pages (inclui offline).

## 6) Testes e regressão (números reais)
- Ver detalhe completo nas seções 0 (Reorganização Total — vigente), 0-F (UX Total), 0-D (Premium no resto do app), 0-B (Frontend Premium) e 0-A (Catálogo).
- **Resumo (rodada Reorganização Total — vigente, 2026-12-27)**: `tests/forge_reorganizacao_total_proof.py` **178/178 local** e **178/178 ao vivo no GitHub Pages** (console limpo); `forge-study-smoke` 50/50; `forge-review-queue-smoke` 6/6; `forge-save-foundation-smoke` 7/7; `forge-audit-v124-smoke` 15/15. `forge-daylocal-counts-smoke` **7/8** exit 1 e `forge16_curriculum_audit.mjs` exit 1 são falhas pré-existentes inalteradas.
- Resumo (rodada UX Total, 2026-12-27): `forge_ux_total_proof.py` **63/63 local** e **63/63 ao vivo no Pages** (histórico — fixa a estrutura anterior); `forge-study-smoke` 50/50; `forge-review-queue-smoke` 6/6; `forge-save-foundation-smoke` 7/7; `forge-audit-v124-smoke` 15/15; deep-dives/track smokes passam.
- Resumo (rodada Premium, 2026-12-27): `forge_premium_proof` 21/21; `forge_catalogo_proof` 27/27; `forge-study-smoke` 50/50; `forge-audit-v124-smoke` 15/15; `forge-review-queue-smoke` 6/6; `forge-save-foundation-smoke` 7/7; deep-dives 9 matérias somando 0 falhas; `forge_projects_validate` 8/8; `forge13_pure_checks` 7/7.
- Falhas pré-existentes confirmadas: `forge-daylocal-counts-smoke` 7/8 (também falha no HEAD limpo) e `forge16_curriculum_audit` (gate de conteúdo, `mathfund-0-1` em diante).

## 7) Arquivos alterados/criados, commits, pushes, versões SW
### Missão Reorganização Total e Imersão (2026-12-27, vigente)
- Novos: `js/reorg.js` (3049 linhas), `css/forge-reorg.css` (3585 linhas), `tests/forge_reorganizacao_total_proof.py` (prova local+live, 178 checagens), `docs/PROMPT-FORGE-REORGANIZACAO-TOTAL-IMERSAO.md`, `docs/premium-proof/reorg/` (`antes/` 24 PNGs + `manifest.json`, `depois/` 24 PNGs + `manifest.json`, `prova-local.json`, `prova-live.json`).
- Editados: `index.html` (4 destinos + barra mobile, `#searchBtn` habilitado, `forge-reorg.css` por último, `reorg.js` defer depois de `app.js`), `sw.js` (`forge-v141`, cache `forge-v141-cache` com CSS/JS novos), `docs/RELATORIO-FINAL-UNICO.md`.
- SW: `forge-v140` → **`forge-v141`** (`forge-v141-cache`, 352 assets; network-first na navegação).
- Commits/pushes: `20615fb` — `feat(reorg): 4 destinos reais, materia isolada, aula/lab imersivos e prova 178/178 (SW forge-v141)` — push `a705453..20615fb`; commit seguinte registra `prova-live.json` (178/178 ao vivo) e este relatório.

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
3. **Provas de browser de missões anteriores** (`tests/forge_browser_validation.py`, `tests/forge_axe_audit.py`, `forge_premium_proof.py`, `forge_catalogo_proof.py`, `forge_ux_total_proof.py`) — fixam a estrutura antiga (sidebar de 8 grupos, home com atalhos, 36 ferramentas, “Início”); históricas, não reescritas. A prova vigente é `tests/forge_reorganizacao_total_proof.py` (**178/178 local e live**).
4. **Validação visual humana em device real** (375px + desktop) — 15–30 min; conferir home, matéria/abas, aula, lab, revisão e Eu.
5. **Auto-validação por resposta nos labs verificáveis** — schema/UI/validador (0/67 hoje); manter evidência/rubrica onde não der.
6. **Lighthouse/PWA real + axe em telas secundárias fora da amostra** — a superfície principal está com axe AA 0 violações em 36 estados; medir o app inteiro com números oficiais.
7. **Alvos <44px restantes (polish)** — 0 alvos <44px em 10 telas a 375px (conteúdo, abas, botões, cabeçalho e navegação); revisar telas secundárias fora da amostra.
8. **XP idempotente (liga com item 2)** e eventual timer com dado de teste ponta-a-ponta; timezone America/Sao_Paulo já foi coberto pela prova estática de `reorg.js`.

## 9) Confirmação de regras
- `forge.study.*`: **não alterado** (mesmas chaves e formato; nenhuma chave nova; progresso sobrevive a reload).
- Contadores canônicos: **13/563/5630/233/24/67 labs** preservados; catálogo fecha 13 matérias e 563 aulas somando os cards.
- Sem pagamento/contas/venda/backend comercial.
- 1 cor de destaque, sem gradiente roxo/azul, sem emoji-ícone na superfície nova.
- Conteúdo domínio total permanece pendente e declarado (fora do escopo de organização/frontend desta missão).

## 10) Critério honesto de 100%
- **100% pra estudar e dominar** = escada completa nas 13 matérias + labs validados onde der + qualidade/salvamento medidos + provado ao vivo sem regressão.
- **Estado atual (2026-12-27):** a **Reorganização Total e Imersão está entregue e provada** (4 destinos reais, rotas por matéria/aula/lab/resumo/revisão/Eu/ferramenta, matéria isolada nas 65 abas com 563 aulas/67 labs/13 resumos, aula e lab imersivos, revisão coerente, Eu com 10 ferramentas em 3 grupos + backup/configurações + estudo complementar, busca global agrupada, inventário 44 telas FICA/MORRE/ENTERRA, 24+24 screenshots antes/depois, SW `forge-v141` network-first/offline, `forge.study.v10` intacto, axe AA 0 em 36 estados, 375px sem overflow e alvos ≥44px, **178/178 local e 178/178 ao vivo no GitHub Pages**). O **domínio total de conteúdo** segue em 1/563 aulas (`mathfund-0-0`; `mathfund-0-1` em diante pendente) e é a maior pendência real.
