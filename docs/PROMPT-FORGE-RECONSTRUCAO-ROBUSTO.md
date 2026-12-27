# PROMPT MESTRE ROBUSTO — FORGE: RECONSTRUÇÃO TOTAL DO FRONT
# A MELHOR PLATAFORMA DE ESTUDOS QUE DER PRA FAZER, DIREITO, DO ZERO
# Repo: forge-plataforma-estudos
# Site: https://jdocorte69-dev.github.io/forge-plataforma-estudos/
# Executar TUDO sem parar, sem perguntar "vai" entre blocos.
# Relatório único: docs/RELATORIO-FINAL-UNICO.md (chat curto, detalhe nele).
# Progresso forge.study.* INTACTO. Contadores 13 matérias / 563 aulas / 67 labs.

====================================================================
## 0. VEREDITO DO DONO — ACEITAR SEM DISCUTIR, SEM DEFENDER O VELHO
====================================================================
Joao, 2026-12-27, literal:
- "o cara não mudou porra nenhuma, só botou uma cor nova"
- "tá muito feia a porra do laboratório, bagulho de quadro branco,
  técnica de não sei o quê, trilhas, mapas de domínio, tudo desorganizado"
- "clico em Redes de Computadores e aparece TUDO sobre redes" (não acontece)
- "tá tudo junto, negócio de SQL com redes"
- "seja sincero, você acha que essa porra tá bom? tá um lixo o frontend"
- "eu não consigo estudar direito porque eu não consigo entender"
- "pesquisa na internet como que faz melhor plataforma do mundo e faz
  a porra do bagulho pra mim direito"
- "manda a porra de um prompt robusto pra mudar tudo, eu quero tudo
  bom, tudo do melhor"

Resposta sincera do Xodó registrada: NÃO está bom. Remendo acabou.
Esta missão RECONSTRÓI o front do zero, com pesquisa na internet feita
pelo próprio loop ANTES de codar, mantendo só conteúdo real e progresso.
Recolor, remendo, CSS empilhado sobre o velho = MISSÃO REPROVADA.

====================================================================
## 1. PESQUISA OBRIGATÓRIA NA INTERNET (antes de escrever código)
====================================================================
O loop DEVE pesquisar na internet de verdade e registrar fontes no
relatório (URL + o que aprendeu + onde aplicou). Mínimo:
1. Khan Academy: hierarquia catálogo→matéria→unidade→aula, domínio
   (tentado→familiar→proficiente→dominado) só por prática certa,
   feedback explicando o porquê, pré-requisitos visíveis.
2. Duolingo: caminho linear, lição curta, 1 tarefa por tela, progresso
   visível, revisão misturada, retorno diário sem punição.
3. Brilliant: aprender fazendo, interativo passo a passo, visual.
4. Coursera: página do curso responde o que é / o que vou saber /
   quanto tempo / próximo passo, syllabus colapsável com tempo.
5. Anki / revisão espaçada: fila alimentada por erro, revelar antes
   de avaliar, intervalos crescentes.
6. Design para TDAH: 1 ideia por tela, 1 ação primária, passo curto
   com fim visível ("passo 4 de 12"), progresso exato, parar e retomar
   do mesmo ponto, feedback imediato específico, dica antes da
   resposta, texto grande legível, sem menu escondido, sem vergonha,
   sem punição por ausência.
7. Acessibilidade WCAG 2.2 AA e design mobile-first 375px.
Pesquisa do Xodó já feita (ponto de partida, não substitui a do loop):
ux.detroit3d.com/patterns/learning-education-platforms,
originux.com LMS UX best practices, buildable.academy/adhd,
qwiknode.com designing learning apps for ADHD students.
Copiar PADRÃO de UX é obrigatório; copiar texto/arte/marca alheia é proibido.

====================================================================
## 2. AUDITORIA DO ESTADO ATUAL (defeitos vistos ao vivo — corrigir todos)
====================================================================
### 2.1 Misturas entre matérias
- Aula 1 de Redes: "Anterior" apontava pra aula de elétrica.
- Labs de Redes tinha "Laboratório crypto" dentro.
- Laboratórios geral: abas com SQL do lado de Redes, códigos T10–T12,
  subtítulo velho "Física, Química e Big-O", dois filtros brigando.
- Mapa: SO em Linux e Sistemas; "Dados e APIs" em Engenharia.
- Biblioteca: resumos só de Matemática; áreas "TDAH/Física/ITA";
  Khan/YouTube como "Livros".
### 2.2 Desorganização
- Sem URL por tela (corrigir e manter), ordem das matérias mudando
  por tela, pares duplicados sem explicação (Matemática×Fundamentos,
  Sistemas×Arquitetura, Cybersecurity×Segurança), três escalas de
  nível brigando, 36 ferramentas sinônimas escondidas, menu ativo
  errado, duas buscas, busca nascendo desabilitada, "retomar" com 0%,
  revisão com 74 cards vencidos em 0% e avaliar antes de revelar.
### 2.3 Listas gigantes e repetição
- 64 aulas expandidas, selo repetido, códigos R4–R12, duplicação
  básico/avançado sem sinalizar, frase de bloqueio repetida dezenas
  de vezes, 67 labs expandidos, 72 livros de uma vez, 100 módulos.
### 2.4 Jargão proibido
JSON, DataURL, snapshot, labDone, mistakes.nextReview, TMV, streak,
SEM OCR, ÁREA 5, R4–R12, T10–T12, P5/P9, siglas sem legenda, inglês
onde cabe pt-BR, rubrica burocrática duplicada, regra de conclusão
conflitante (30 × 80 caracteres).
Cada item acima vira linha de checklist no relatório: defeito →
correção → prova (screenshot/teste). Item sem prova = item aberto.


====================================================================
## 3. AS ÚNICAS TELAS QUE EXISTEM (nada além destas)
====================================================================

### 3.1 HOME / MATÉRIAS
- Saudação curta e humana, sem pílula inútil de data/salvo gritando.
- Card grande único: Continuar (ou Começar, honesto conforme progresso)
- com aula, matéria, tempo estimado e UM botão primário.
- Busca única, rápida, agrupada por matéria/tipo, sem nascer desabilitada.
- Grade das 13 matérias em ordem canônica de trilha de aprendizado,
- igual em todo o app, com lógica da ordem explicada em 1 linha.
- Cada card: nome pt-BR, 1 frase do que é e pra quem, nº de aulas,
- tempo total estimado, barra de progresso, domínio com legenda.
- Pares parecidos fundidos ou diferença explicada no próprio card.
- Nada mais na home: sem lab, projeto, resumo, mapa ou contador solto.

### 3.2 PÁGINA DA MATÉRIA
- Cabeçalho editorial: nome, o que você vai saber fazer ao terminar,
- tempo total, progresso, domínio, botão Continuar primário.
- Breadcrumb Matérias → [Matéria]. URL própria da matéria.
- Módulos como capítulos colapsáveis: nome humano, tempo, progresso,
- aulas com estado claro e discreto, sem frase repetida de bloqueio.
- Duplicação básico/avançado sinalizada: revisão × aprofundamento.
- Abas só desta matéria: Aulas | Labs | Exercícios | Resumos | Projetos.
- Zero item de outra matéria em qualquer aba, provado item a item.
- Nenhum bloco de ferramenta global enterrado dentro da matéria.

### 3.3 AULA IMERSIVA PASSO A PASSO
- Sem menu/sidebar. Topo discreto: sair, matéria, passo X de Y, barra.
- Um passo por tela, uma ideia por passo, fim sempre visível.
- Fluxo: ideia em linguagem simples → exemplo resolvido → exercício
- com feedback imediato explicando POR QUE acertou/errou → próximo.
- Dica progressiva antes da resposta; errar alimenta a revisão.
- Parar em qualquer passo e retomar exatamente do mesmo passo.
- Concluir = dominar os exercícios; regra única, clara, sem rubrica
- burocrática duplicada, sem conflito de caracteres.
- Anterior/próxima sempre dentro da mesma matéria.
- Texto grande, largura de leitura confortável, código bonito com
- botão copiar, fórmula legível no celular sem quebrar layout.

### 3.4 LAB IMERSIVO
- Um lab = uma tela, dentro da matéria dele, só labs daquela matéria.
- Objetivo em 1 frase, o que você vai praticar, tempo estimado.
- Ambiente/ferramenta integrada, passos numerados um por vez,
- evidência do que fez, conclusão clara, voltar pra matéria.
- Sem despejar 5 ferramentas na mesma página, sem subtítulo de outra
- área, sem selo constrangedor, sem texto de rubrica repetido.

### 3.5 REVISÃO ESPAÇADA
- Fila alimentada por erros e vencidos, coerente com progresso real.
- 0% de progresso = fila vazia honesta com explicação e próximo passo.
- Revelar resposta antes de avaliar; avaliar: Errei/Difícil/Bom/Fácil.
- Filtro por matéria, posição na fila, métrica única sem duplicar,
- feedback explicando, intervalo seguinte visível.

### 3.6 EU
- Progresso por matéria com domínio, tempo estudado, conquistas que
- nunca se perdem, sem punição por ausência, sem vergonha.
- Backup/exportar/importar progresso, tema claro/escuro, acessibilidade
- (tamanho de texto), e no máximo ferramentas reais agrupadas com
- descrição de 1 frase cada, estado lembrado, achável na busca.


====================================================================
## 4. O QUE MORRE (sem dó — inventário obrigatório no relatório)
====================================================================
Quadro branco, mapas de domínio/constelação/radar, trilhas genéricas,
sala unificada, universo narrado, técnicas soltas, biblioteca
duplicada (unificada × rica), laboratório geral misturado, catálogo
geral de labs, 36 ferramentas sinônimas, painel de comando, qualquer
tela fora das 6 da seção 3. Inventário: cada tela antiga → MORRE /
VIRA PARTE DE [tela nova] / ENTERRA em Eu, com motivo em 1 linha.
Conteúdo de estudo real NUNCA morre: 563 aulas, 67 labs, exercícios,
resumos, livros e projetos são reaproveitados como dado, reorganizados.

====================================================================
## 5. SISTEMA VISUAL (premium de verdade, calmo, legível)
====================================================================
- Front novo, código de interface novo. Não empilhar CSS no velho.
- Tipografia grande e macia, escala clara, respiro, alinhamento
  consistente, hierarquia que guia o olho, 1 ação primária por tela.
- 1 cor de ação, neutros quentes, claro e escuro igualmente bonitos.
- Cards de matéria com identidade própria discreta, sem card genérico
  igual pra tudo, sem sigla críptica.
- Microinteração discreta, transição curta, reduced-motion respeitado.
- Proibido: gradiente roxo/azul, glow, neon, glass, emoji-ícone,
  jargão, código interno, inglês desnecessário.
- 375px perfeito sem overflow, toque mínimo 44px, contraste AA,
  foco visível, navegação por teclado, leitor de tela coerente.
- pt-BR com acento em tudo, datas America/Sao_Paulo, números pt-BR.

====================================================================
## 6. MATÉRIAS — ISOLAMENTO E ORDEM (provar nas 13, uma por uma)
====================================================================
Para CADA uma das 13 matérias, o relatório lista: nome final pt-BR,
posição na trilha e por quê, aulas, labs, exercícios, resumos,
projetos — e prova zero item de outra matéria em cada aba, incluindo
anterior/próxima de aula e busca contextual.
Pares parecidos: fundir ou explicar diferença no card e na página.
Uma escala de domínio só, com legenda visível onde aparece:
não começado → tentado → familiar → proficiente → dominado,
subindo só por prática certa, nunca só por assistir/ler.

Matérias a auditar e isolar, nesta ordem de conferência:
- Matemática: aulas/labs/exercícios/resumos/projetos só dela; anterior/próxima internos; nome e posição na trilha justificados.
- Matemática — Fundamentos: aulas/labs/exercícios/resumos/projetos só dela; anterior/próxima internos; nome e posição na trilha justificados.
- Programação em C: aulas/labs/exercícios/resumos/projetos só dela; anterior/próxima internos; nome e posição na trilha justificados.
- Linux e Terminal: aulas/labs/exercícios/resumos/projetos só dela; anterior/próxima internos; nome e posição na trilha justificados.
- Redes de Computadores: aulas/labs/exercícios/resumos/projetos só dela; anterior/próxima internos; nome e posição na trilha justificados.
- Banco de Dados e SQL: aulas/labs/exercícios/resumos/projetos só dela; anterior/próxima internos; nome e posição na trilha justificados.
- Engenharia de Software: aulas/labs/exercícios/resumos/projetos só dela; anterior/próxima internos; nome e posição na trilha justificados.
- Sistemas e Arquitetura: aulas/labs/exercícios/resumos/projetos só dela; anterior/próxima internos; nome e posição na trilha justificados.
- Arquitetura de Computadores: aulas/labs/exercícios/resumos/projetos só dela; anterior/próxima internos; nome e posição na trilha justificados.
- Assembly: aulas/labs/exercícios/resumos/projetos só dela; anterior/próxima internos; nome e posição na trilha justificados.
- Inteligência Artificial e LLMs: aulas/labs/exercícios/resumos/projetos só dela; anterior/próxima internos; nome e posição na trilha justificados.
- Cybersecurity: aulas/labs/exercícios/resumos/projetos só dela; anterior/próxima internos; nome e posição na trilha justificados.
- Segurança e Criptografia: aulas/labs/exercícios/resumos/projetos só dela; anterior/próxima internos; nome e posição na trilha justificados.


====================================================================
## 7. REGRAS INEGOCIÁVEIS
====================================================================
- Progresso forge.study.* intacto, migrado sem perda, provado com
  seed + reload + exportar/importar.
- Contadores fecham: 13 matérias, 563 aulas, 67 labs.
- Sem pagamento, contas, venda ou backend comercial.
- Sem apagar conteúdo de estudo real. Sem inventar aula/lab/número.
- Domínio total de conteúdo (562 aulas, mathfund-0-1 em diante) é
  pendência separada e declarada; não fingir resolvida, não travar
  esta missão por ela.
- Falhas pré-existentes (XP idempotente 7/8, gate de conteúdo)
  registradas sem piorar.

====================================================================
## 8. PROVA FINAL (sem prova, missão reprovada)
====================================================================
1. Pesquisa: fontes com URL, aprendizado e onde foi aplicado.
2. Checklist seção 2 item a item: defeito → correção → prova.
3. Inventário seção 4: toda tela antiga classificada.
4. Isolamento seção 6: 13 matérias provadas, zero vazamento.
5. Screenshots antes/depois ESTRUTURAIS de todas as telas:
   desktop 1360 e mobile 375, claro e escuro.
6. Cliques: home→aula em 1 (continuar) e 2 (matéria→aula).
7. Aula: parar no meio, fechar, retomar do mesmo passo; errar
   exercício e ver cair na revisão; dica antes da resposta.
8. URLs diretas matéria/aula/lab + voltar do navegador + favoritar.
9. Browser real no GitHub Pages navegando tudo, console limpo,
   SW novo network-first, offline ok, progresso preservado.
10. axe AA 0 violações, 375px sem overflow, alvos ≥44px, smokes verdes.
11. Relatório único completo; chat curto com veredito honesto:
    o que mudou de verdade, o que ainda falta, sem chamar de 100%
    o que não estiver provado.
