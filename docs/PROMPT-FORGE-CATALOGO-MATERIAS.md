# PROMPT — FORGE: HOME CATÁLOGO DE MATÉRIAS (estilo site de carros)
# Repo: forge-plataforma-estudos | Site: jdocorte69-dev.github.io/forge-plataforma-estudos
# Executar tudo sem parar, sem perguntar vai. Relatório único docs/RELATORIO-FINAL-UNICO.md.

## VISÃO DO JOAO (literal, 2026-12-27)
Home desorganizada e feia. Quer igual site de carro (Fiat: Argo, Corolla...):
home mostra SÓ as matérias como modelos em catálogo limpo. Clicou em
Matemática → abre TUDO de matemática (aulas, labs, exercícios, resumos,
projetos daquela matéria) numa página própria. E assim cada matéria.

## 1. HOME = CATÁLOGO
- Topo simples: logo Forge, saudação curta, 1 botão primário "Continuar
  estudando" (última aula/foco), busca.
- Grade de 13 cards grandes de matéria (Matemática, Linux, C, Redes, IA...),
  cada um: nome, 1 frase do que é, nº aulas, barra de progresso, nível atual.
  Nada mais misturado: sem labs/projetos/resumos/contadores soltos na home.
- Seções secundárias discretas abaixo ou no menu: Revisão do dia, Labs,
  Projetos, Resumos/Livros — nunca competindo com o catálogo.

## 2. PÁGINA DA MATÉRIA (clicou, abriu tudo dela)
- Cabeçalho da matéria: nome, descrição, progresso, botão continuar.
- Abas ou seções claras: Aulas (módulos em ordem, nível 0→avançado),
  Labs da matéria, Exercícios, Resumos, Projetos ligados.
- Aula abre com anterior/próxima, foco, aprofundamento recolhido.

## 3. REGRAS
- NÃO perder progresso: chaves forge.study.* intactas, novas aditivas.
- Contadores fecham: 13 matérias, 563 aulas somando os cards.
- Tipografia macia legível, espaçamento respirando, 1 cor de destaque,
  sem cara de IA, sem gradiente roxo/azul, sem emoji-ícone.
- Celular 375px sem overflow, toque 44px, contraste AA.
- Sem pagamento/contas/venda. Conteúdo domínio total continua depois
  (mathfund-0-1 em diante), esta missão é organização/frontend.

## 4. PROVA
- Deploy GitHub Pages, versão nova do SW (network-first mantido).
- Screenshots antes/depois home + página Matemática desktop e 375px.
- Browser real: home só catálogo, clicar Matemática abre tudo dela,
  contadores 13/563, progresso preservado, console limpo.
- Smokes verdes. Relatório único atualizado com pendências.
