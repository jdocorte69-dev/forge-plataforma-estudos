# PROMPT MESTRE — FORGE: REORGANIZAÇÃO TOTAL E IMERSÃO (NÃO É RECOLOR)
# Repo: forge-plataforma-estudos | Site: jdocorte69-dev.github.io/forge-plataforma-estudos
# Executar TUDO sem parar, sem perguntar "vai" entre blocos.
# Relatório único: docs/RELATORIO-FINAL-UNICO.md (chat curto, detalhe nele).
# Progresso forge.study.* INTACTO. Contadores 13 matérias / 563 aulas fechando.

====================================================================
## 0. VEREDITO DO DONO (Joao, 2026-12-27) — LER E OBEDECER
====================================================================
"O cara não mudou porra nenhuma, só botou uma cor nova. Eu quero uma
coisa mais imersiva. Tá muito feia a porra do laboratório, bagulho de
quadro branco, técnica de não sei o quê. As trilhas, mapas de domínio,
tudo desorganizado. Tem uma porrada de coisa em vez de botar: Redes de
Computadores — clico e aparece TUDO sobre redes. Tá tudo junto, negócio
de SQL com redes. Não quero isso, quero mais organizado."

Tradução operacional, sem interpretação criativa:
1. Recolor NÃO é entrega. Mudança tem que ser ESTRUTURAL e visível em
   screenshot antes/depois: layout, hierarquia, navegação e conteúdo
   reorganizados. Se o antes/depois só muda cor/fonte, REPROVADO.
2. Matéria isolada: clicou em Redes, SÓ redes aparece. Zero vazamento.
3. Entulho morre ou é enterrado. Não redesenhar tela inútil.
4. Imersão: estudar tem que parecer app premium de leitura/aprendizado,
   não painel administrativo com 36 botõezinhos.

====================================================================
## 1. AUDITORIA REAL FEITA PELO XODÓ (2026-12-27, browser, site ao vivo)
====================================================================
Estes defeitos foram VISTOS no site. Corrigir TODOS, um por um, e provar
cada correção no relatório. Não declarar corrigido sem prova visual.

### 1.1 Misturas entre matérias (o pior defeito)
- Aula 1 de Redes: botão "← Anterior" aponta para "Documentação de
  limitações elétricas em equipamentos" (outra área). Anterior/próxima
  NUNCA pode sair da matéria.
- Aba Labs de Redes: bloco "Ferramentas de labs" inclui "Laboratório
  crypto" (segurança) dentro de Redes.
- Página geral Laboratórios: abas Linux|C|Matemática|Engenharia|Redes|
  Banco de dados|Lógica (T10)|CPU (T11)|IA (T12)|Catálogo (67) — SQL a
  um clique de Redes na mesma tela, códigos T10–T12 sem explicação,
  "Engenharia" vago, e o Catálogo usa outro filtro (C, Cyber, Eng,
  Linux, Math, Redes) sem Banco de Dados/Lógica/CPU/IA. Dois sistemas
  de classificação brigando na mesma página.
- Subtítulo velho e errado: "Laboratórios — Física, Química e Big-O"
  numa página que abre no terminal Linux. Física/Química nem são
  matérias da home.
- Mapa de domínio: módulo de SO dentro de Linux E em Sistemas; "Dados
  e APIs" dentro de Engenharia de Software (tema de Banco de Dados).
- Biblioteca: resumos só de Matemática (13 itens) apesar de 13 matérias;
  áreas misturam matéria com "TDAH", "Aprendizagem", "Ferramenta",
  "Física/ITA"; Khan Academy/YouTube listados como "Livros".

### 1.2 Desorganização estrutural
- SPA sem URL por tela: endereço nunca muda, não dá pra favoritar,
  compartilhar nem voltar pra uma tela específica. Criar rotas/URLs
  reais por matéria/aula/lab (hash ou path), botão voltar funcionando.
- Ordem das 13 matérias MUDA de tela pra tela (home ≠ trilhas ≠ mapa)
  e na home não segue nem os níveis: N1 no começo, no meio e depois
  de N5; N7 antes de N6/N5. UMA ordem canônica em todo o app, com
  lógica explicada (trilha de aprendizado), igual em toda tela.
- Pares que parecem duplicados sem explicação: Matemática ×
  Fundamentos de Matemática; Sistemas e Arquitetura × Arquitetura de
  Computadores; Cybersecurity (inglês) × Segurança da Informação.
  Fundir OU explicar a diferença no card e na página. Nomes em pt-BR.
- TRÊS escalas de nível com a mesma letra: home N1–N7 (dificuldade),
  mapa N0–N4 (% domínio), aula "Nível 1/2/3", biblioteca "0→2".
  UMA escala, com legenda visível, significado único.
- 36 ferramentas escondidas em "Eu > Mais ferramentas", sem descrição,
  sem agrupamento, cheias de sinônimos: Laboratórios / Laboratórios
  interativos / Catálogo de labs / Laboratório crypto; Biblioteca
  unificada / Biblioteca rica / Livros / PDFs; Trilhas e aulas /
  Escolher minha aula / Meu plano / Aprendizado adaptativo / Sala
  unificada / Aula do Universo Narrado; Mapa de domínio / Progresso /
  Estatísticas. Matar sinônimos: 36 → no máximo ~10 ferramentas reais,
  agrupadas, cada uma com 1 frase do que faz. Busca global encontra
  ferramenta pelo nome.
- "Mais ferramentas" recolhe toda vez que volta ao Eu. Estado lembrado.
- Menu marca "Início" como ativo dentro de Trilhas/Labs e outras
  telas internas. Estado de navegação sempre correto.
- Duas buscas na home ("Buscar Ctrl+K" e "Buscar matéria..."). Uma só.
- Busca global nasce desabilitada ("Carregando conteúdo..."). Sem isso.
- "Retomar Linux" em destaque com tudo em 0% (nada começado).
  Destaque honesto: começar vs continuar, conforme progresso real.
- Revisão mostra 74 cards vencidos com progresso 0% em tudo (fila
  pré-semeada incoerente), métricas duplicadas, botões Errei/Difícil/
  Bom/Fácil visíveis ANTES de revelar a resposta, sem filtro por
  matéria nem posição na fila.

### 1.3 Listas gigantes e repetição
- Redes: 64 aulas em 11 módulos TODOS expandidos (rolagem gigante),
  selo "N4" repetido em tudo, nomenclatura quebra ("1. Fundamentos",
  "2. Protocolos", depois "3. R4 — IPv6" ... "11. R12") com códigos
  internos R4–R12 vazando. Nomes humanos, módulos colapsáveis, busca.
- Conteúdo duplicado sem sinalização em Redes: IPv6, DNS, TCP/UDP,
  HTTP/TLS, roteamento aparecem no básico E no avançado sem dizer
  revisão vs aprofundamento.
- Texto "Conclua as aulas anteriores para desbloquear" repetido
  dezenas de vezes. Estado bloqueado discreto, sem repetir a frase.
- Catálogo de labs: 67 cards expandidos, títulos em minúsculas em
  Matemática/C contra Title Case nos demais, texto de rubrica repetido
  e selo "sem evidência" em cada card. Padronizar e colapsar.
- Biblioteca: 72 livros de uma vez, filtros duplicados ("Todos os
  níveis" e "Todos"), segundo lote de Matemática depois de Engenharia
  (ordem de cadastro vazando), títulos slug sem acento ("conjuntos
  numericos"), selos jargão "SEM OCR"/"NOVO", métrica "112.837 palavras".
- Mapa: 100 módulos expandidos em N0, calendário sem relação no fim,
  título defensivo "Indicadores honestos".

### 1.4 Jargão de dev vazando pro usuário (proibido)
- Quadro branco: preto (não branco), ferramentas em inglês
  (pen/line/rect), JSON/DataURL/snapshot expostos, caixa de JSON
  somente-leitura visível, selo "ÁREA 5".
- Mapa: "labDone", "mistakes.nextReview", "TMV", "streak".
- Códigos internos em toda parte: R4–R12, T10–T12, P5/P9, P2/P4,
  "Trilha 13/14", siglas MF/LX/RC/BD/ES/SA/AC/AS/IA/CY/SI sem legenda.
- Aula: rubrica burocrática "0/10" + tabela + "6 pendências"
  duplicando a mesma info; concluir pede 30 caracteres, rubrica pede
  80 (regra conflitante); numeração de passos confusa (passo 7 dentro
  do 6, Exercícios sem número, "8 passos"); meta duplicada
  ("10 exercícios" 2x); exercícios triviais de correspondência dos
  mesmos 5 termos.
- Resumos de Redes: só links de RFC, dois botões "Livros" duplicados,
  sinônimos "Biblioteca unificada" × "Biblioteca rica".
- Projetos duplicados em dois sistemas (P5/P9 × "Integrador 4"
  duplicando "Serviço HTTP").
- Fim da lista de aulas de Redes: bloco "Ferramentas de aulas" com
  ferramentas globais enterradas dentro da matéria.
- Lab aberto de Redes despeja 5 ferramentas na mesma página, subtítulo
  fala de terminal/C (irrelevante pra Redes).

====================================================================
## 2. ARQUITETURA NOVA (o que construir)
====================================================================
### 2.1 Navegação
- Topo com destinos claros e poucos: Matérias, Continuar, Revisão, Eu.
  Labs/Biblioteca/Trilhas NÃO são destinos soltos: vivem dentro da
  matéria. Ferramenta global rara vive em Eu, agrupada e descrita.
- URL real por tela (matéria, aula, lab, revisão): favoritar, voltar e
  compartilhar funcionam. Estado ativo do menu sempre correto.
- Uma busca global (Ctrl+K) que acha matéria, aula, lab, livro e
  ferramenta, agrupado por tipo/matéria.

### 2.2 Home
- Continuar/começar honesto conforme progresso + grade das 13 matérias
  na ordem canônica da trilha, cada card: nome pt-BR, 1 frase do que é
  e pra quem, aulas, progresso, nível com legenda. Pares parecidos
  explicados ou fundidos. Uma decisão por tela, zero bloco competindo.

### 2.3 Página da matéria (modelo: clicou em Redes, só redes)
- Cabeçalho editorial: nome, descrição, progresso, continuar.
- Abas: Aulas | Labs | Exercícios | Resumos | Projetos — 100% daquela
  matéria, provado item a item nas 13 matérias.
- Módulos como capítulos colapsáveis com nomes humanos, sem código
  interno, sem selo repetido, duplicação básico/avançado sinalizada.
- Nenhum bloco de ferramenta global dentro da matéria.

### 2.4 Aula imersiva
- Sem menu/sidebar gritando. Coluna de leitura, passos numerados sem
  confusão, exemplo e exercício integrados no fluxo, progresso da
  aula, anterior/próxima DENTRO da matéria, sair discreto.
- Uma regra de conclusão, clara. Sem rubrica burocrática duplicada.
- Exercício de verdade (não correspondência trivial repetida).

### 2.5 Lab imersivo
- Um lab = uma tela: objetivo, ambiente/ferramenta, passos, evidência,
  conclusão. Dentro da matéria dele. Sem despejar 5 ferramentas.
- Catálogo de labs só dentro da matéria (e busca global). Página geral
  de laboratórios com abas misturadas MORRE.

### 2.6 Revisão
- Fila coerente com progresso real (0% = fila vazia honesta ou
  explicação clara), revelar antes de avaliar, filtro por matéria,
  posição na fila, métrica única sem duplicar.

### 2.7 Eu / ferramentas
- Progresso, backup/exportar, configurações. Ferramentas restantes:
  no máximo ~10, agrupadas (Estudar / Praticar / Acompanhar), cada uma
  com descrição de 1 frase, estado lembrado, achável na busca.

### 2.8 Entulho: matar ou enterrar (inventário obrigatório)
- Quadro branco, técnicas soltas, mapa de domínio/constelação/radar,
  trilhas genéricas, sala unificada, universo narrado, aprendizado
  adaptativo e sinônimos: cada tela antiga entra no inventário como
  FICA (serve a escolher matéria/estudar/praticar/revisar) / MORRE /
  ENTERRA em Eu. Sem inventário, missão reprovada.
- Conteúdo de estudo real (aulas, labs, exercícios, resumos, livros)
  NUNCA é apagado; só reorganizado. Remoção é de tela/ferramenta.

====================================================================
## 3. VISUAL E IMERSÃO (além da cor)
====================================================================
- Layouts novos por tipo de tela (home, matéria, aula, lab, revisão),
  hierarquia que guia o olho, 1 ação primária por tela, respiro,
  alinhamento consistente. Antes/depois tem que mostrar estrutura nova.
- Identidade premium atual (paleta/fontes) pode ficar como base, mas
  não conta como entrega sozinha.
- Claro e escuro bonitos, 375px sem overflow, toque 44px, contraste
  AA, foco visível, teclado, reduced-motion.
- Proibido: gradiente roxo/azul, glow, neon, glass, emoji-ícone,
  jargão de dev, código interno, inglês onde cabe pt-BR.
- pt-BR com acento em tudo, datas America/Sao_Paulo.

====================================================================
## 4. REGRAS INEGOCIÁVEIS
====================================================================
- Progresso forge.study.* intacto (chaves e formato), sobrevive a reload.
- Contadores fecham: 13 matérias, 563 aulas somando os cards, labs 67.
- Sem pagamento/contas/venda/backend comercial.
- Conteúdo domínio total (562 aulas, mathfund-0-1 em diante) é
  pendência separada — não fingir que esta missão resolve, não parar
  esta missão por causa dela.
- Falhas pré-existentes conhecidas (forge-daylocal-counts-smoke 7/8 XP,
  gate de conteúdo) registradas, sem piorar.

====================================================================
## 5. PROVA (sem prova, não fechou)
====================================================================
1. Checklist da seção 1: cada defeito listado → corrigido com
   screenshot ou teste nomeado. Item sem prova = item aberto.
2. Isolamento por matéria: para as 13, listar o que aparece em cada
   aba e provar zero item de outra matéria (inclui anterior/próxima).
3. Cliques: início → Redes → aula de redes em ≤2 cliques, só redes
   no caminho; idem amostragem em Matemática e Linux.
4. URLs: abrir direto URL de matéria/aula/lab, voltar do navegador.
5. Screenshots antes/depois ESTRUTURAIS: home, Redes, aula, lab,
   revisão, Eu — desktop 1360 e 375px, claro e escuro.
6. Browser real no GitHub Pages navegando tudo, console limpo,
   progresso preservado, SW bump network-first, offline ok.
7. axe AA 0 violações nas telas principais, smokes verdes.
8. Relatório único com: inventário fica/morre/enterra, checklist da
   seção 1 item a item, isolamento das 13, cliques, screenshots,
   pendências reais. Chat curto.
