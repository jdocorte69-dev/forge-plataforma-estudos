# FORGE — FECHAMENTO DA PLATAFORMA
## Prompt robusto de execução total para o loop do Joao
### PARTE 1 — Capa, arranque, missão, estado real, regras, protocolo e spec em `docs/`

> **Data de referência do estado:** 2026-12-20.
> **Natureza deste documento:** ordem de execução, não sugestão.
> **Idioma de trabalho:** português brasileiro, em tudo: código de UI,
> comentários novos, mensagens de commit, relatório final e evidências.
> **Destinatário:** o loop/agente que opera o repositório da Forge na
> máquina do Joao, com acesso ao repo, ao terminal e ao deploy.
> **Autoridade:** este prompt manda. Onde ele conflitar com hábito,
> pressa ou interpretação própria, este prompt vence.
> **Formato da entrega:** uma missão contínua, um relatório final único.
> Nada de relatório parcial, nada de "vai?" entre fases, nada de
> subject-by-subject com parada para aprovação.

---

## O que é a Forge, em uma frase

A Forge é a plataforma de estudos pessoal do Joao: 13 trilhas,
563 aulas, 5.630 exercícios, 233 resumos e 24 livros em PDF,
com progresso salvo localmente no navegador, feita para ele
**dominar** as matérias — não para "dar uma olhada" nelas.

## O padrão exigido, em uma frase

Nível NASA Harvard: clean, organizado, cada matéria na sua área,
fonte suave que não cansa, navegação onde ele nunca se perde,
salvamento perfeito — bom o bastante para um dia ser vendido
para outras pessoas estudarem.

## Para quem você está construindo

- O Joao tem TDAH. Isso não é detalhe decorativo: é requisito de produto.
- Cada tela tem que responder em segundos: "onde eu estou?",
  "o que eu faço agora?" e "o que falta?".
- Ruído visual é bug. Texto quebrado é bug. Número errado é bug.
  Flash de contador errado é bug. Acento virando "?" é bug.
- Estudar na Forge tem que ser prazeroso, não uma briga contra
  tédio, distração e fricção de interface.
- Se uma decisão de UI aumentar carga cognitiva sem ganho real
  de aprendizado, rejeite a decisão. Sem exceção.

## O que já está fechado e você NÃO vai refazer

- Conteúdo aprofundado: **563/563 aulas**, nas 13 matérias.
- Service worker ao vivo: **`forge-v120`**.
- Contadores canônicos: **13 / 563 / 5.630 / 233 / 24**.
- Salvamento seguro, números verdadeiros com dia local e fila de
  revisão acionável já foram entregues em fases anteriores.
- Refazer o que está fechado é desperdício e risco. Proibido.
- Seu trabalho é **fechar a plataforma**: corrigir os defeitos
  visíveis restantes, validar, commitar, publicar e provar ao vivo.

## Como ler este documento

1. Leia esta Parte 1 inteira antes de tocar em qualquer arquivo.
2. Execute na ordem das seções. A ordem é parte da ordem.
3. Cada seção tem checklist e critério de aceite. Checklist sem
   evidência colada não conta como feito.
4. Se uma seção mandar medir, meça e cole o número. "Parece ok"
   não é medição. "Deve estar certo" não é prova.
5. Se algo neste prompt estiver em conflito com o estado real do
   repo, pare, documente o conflito com evidência e siga a regra
   de parada do §3 — não improvise por cima.

---

# ARRANQUE CURTO — PRONTO PARA COLAR

> Joao: cole o bloco abaixo no seu loop para disparar a missão.
> Loop: o bloco abaixo é o resumo operacional; o documento inteiro
> é a ordem completa. Em caso de dúvida, o documento inteiro vence.

```text
MISSÃO FORGE — FECHAMENTO DA PLATAFORMA (execução contínua, sem "vai")

Você vai fechar a plataforma Forge numa missão contínua única, sem
parar para pedir aprovação entre fases e sem relatório parcial.
Só pare por: risco real de perda de progresso do Joao, quebra do
site ao vivo, ou bloqueio externo comprovado com evidência.

ESTADO DE PARTIDA (2026-12-20, reconfirme tudo antes de agir):
- Conteúdo 563/563 aprofundado; SW forge-v120 ao vivo.
- Contadores canônicos: 13 trilhas / 563 aulas / 5.630 exercícios /
  233 resumos / 24 livros. Qualquer outro número na tela é bug.
- Rodada local NÃO commitada já existe: anti-flash com fallback
  canônico 13/563/5630 em getForgeCounts (js/app.js), card de
  números usando counts.*, mojibake corrigido em index.html,
  js/storage.js, js/forge16-ui.js, css/forge.css, js/data-c.js,
  js/data-forge3.js, js/data-linux.js, js/data-math-advanced.js e
  js/data-networks-advanced.js (scan 0 nesses arquivos), e malloc
  removido da aula de Tipos em C. NÃO jogue essa rodada fora.
- PENDENTE: mojibake em strings de UI de js/app.js (ex.: N?meros,
  Conclu?da, Revis?o). Correção em massa anterior regrediu
  identificadores e foi revertida. Corrija POR BLOCOS, só dentro
  de strings de UI — nunca identificadores, chaves ou rotas.
- PENDENTE: validação visual do anti-flash, commit, push, bump do
  SW, e medição de AA/performance/offline (por script o que der;
  declare honestamente o que não der para medir sem browser).
- A spec docs/PROMPT-FORGE-100-PORCENTO-EXECUCAO-TOTAL.md NÃO está
  no repo. docs/FORGE-TUDO-EM-UM-UNICO.md existe untracked: não
  apague, não sobrescreva sem provar o que fez (§4 deste prompt).
- Worktree sujo pré-existente fica fora dos seus commits.
- forge.study.* é intocável: formato e significado não mudam.

EXECUTE, nesta ordem, sem parar entre itens:
1. Reconferir o estado real (§1) e registrar divergências.
2. Garantir a spec em docs/ e provar com linhas + SHA-256 (§4).
3. Fechar o mojibake de js/app.js por blocos, só strings de UI,
   com scan antes/depois e smoke a cada bloco.
4. Validar o anti-flash: nenhum 0/244 nem número errado em
   nenhum instante do carregamento.
5. Medir AA, performance e offline por script; declarar o resto.
6. Commit(s) limpos só com o seu trabalho, push, bump do SW
   acima de forge-v120 e prova ao vivo do site servido.
7. Um relatório final único, com evidências coladas (§3).

REGRAS QUE NÃO SE NEGOCIAM:
- Nunca altere formato/significado das chaves forge.study.*.
- Nunca commite sujeira pré-existente do worktree.
- Nunca declare "100%", "vendável" ou "fechado" sem a prova
  correspondente colada no relatório.
- Número sem medição não existe. Print sem contexto não é prova.
- Se travar de verdade, pare com evidência — não invente saída.
```

---

# §0 — MISSÃO E FECHAMENTO MENSURÁVEL

## 0.1 A missão, sem rodeio

Feche a plataforma Forge. Isso significa, concretamente:

1. Eliminar todo defeito visível conhecido que ainda resta.
2. Validar o que já foi corrigido localmente e ainda não foi provado.
3. Publicar: commit limpo, push, bump de service worker, site ao vivo.
4. Medir o que for mensurável por script e declarar o que não for.
5. Provar tudo com evidência colada num relatório final único.

Você não está aqui para "melhorar um pouco". Você está aqui para
**encerrar** uma lista finita de pendências, com prova de cada uma.

## 0.2 O que "fechado" significa — definição mensurável

A plataforma só pode ser declarada fechada quando **todos** os
itens abaixo estiverem verdadeiros ao mesmo tempo, cada um com
evidência no relatório final:

- [ ] **Mojibake zero na UI:** nenhum acento renderizado como "?"
      em nenhuma string visível ao usuário, incluindo `js/app.js`.
      Prova: scan por script com saída colada, zero ocorrências
      no escopo definido, e amostragem visual/textual das telas.
- [ ] **Anti-flash provado:** em nenhum instante do carregamento
      aparecem contadores errados (ex.: `0/244`, `0/0`, parcial).
      O primeiro número pintado já é o canônico ou um estado de
      carregamento honesto que não finge ser número.
      Prova: validação descrita no §3 e evidência colada.
- [ ] **Contadores canônicos em toda parte:** 13 / 563 / 5.630 /
      233 / 24 em painel, cards, resumos e qualquer superfície
      que mostre número. Prova: busca no código servido e na UI.
- [ ] **Rodada local publicada:** o trabalho local não commitado
      (anti-flash, card com `counts.*`, mojibake dos 9 arquivos,
      remoção do `malloc` da aula de Tipos em C) está commitado,
      com push feito. Prova: hashes de commit colados.
- [ ] **SW acima de `forge-v120` ao vivo:** bump feito, site
      servindo a versão nova. Prova: versão lida do site ao vivo,
      não do arquivo local.
- [ ] **Spec em `docs/` provada:** o arquivo da spec existe no
      repo, com contagem de linhas e SHA-256 colados (§4), ou a
      ausência foi tratada exatamente como o §4 manda.
- [ ] **AA/performance/offline medidos ou declarados:** cada
      medição feita por script tem número colado; cada medição
      impossível sem browser está declarada como não medida,
      com o motivo. Nada de "provavelmente passa".
- [ ] **Progresso do Joao intacto:** nenhuma chave `forge.study.*`
      mudou de formato ou significado; migração, se houve, é
      aditiva e documentada. Prova: diff revisado e declarado.
- [ ] **Worktree respeitado:** nenhum arquivo sujo pré-existente
      entrou nos seus commits. Prova: `git status` e lista de
      arquivos por commit colados.
- [ ] **Relatório final único entregue:** completo, com todas as
      evidências, sem promessa de "depois eu mando o resto".

Se qualquer item estiver falso, a plataforma **não** está fechada.
Nesse caso, o relatório final diz exatamente qual item falta,
por quê, e qual é o próximo passo concreto. Sem maquiagem.

## 0.3 O que esta missão NÃO é

Para não haver desvio de escopo, fica fora desta missão:

- Reescrever conteúdo de aulas já aprofundadas (563/563 fechado).
- Criar matéria nova, trilha nova ou aula nova.
- Trocar o framework, a arquitetura ou o sistema de build.
- Migrar o salvamento para backend, nuvem ou conta de usuário.
- Implementar tutor de IA real, login, pagamento ou área de membros.
- Redesenhar a plataforma do zero ("clean NASA Harvard" aqui é
  fechar com qualidade o que existe, não recomeçar).
- Mexer em outros projetos do Joao (AutomationXBR, NUTRA OPS,
  CyberLab ou qualquer outro). Só Forge. Só este repo.
- Publicar, vender ou anunciar a plataforma. "Um dia vender" é
  norte de qualidade, não tarefa desta missão.
- Apagar, mover ou "organizar" arquivos do Joao sem ordem expressa.
- Resolver sujeira pré-existente do worktree que não é sua.

Se durante a execução aparecer uma ideia boa fora do escopo:
anote no relatório final, na seção de sugestões. Não execute.
Escopo que cresce no meio é missão que não fecha.

## 0.4 Critério de qualidade que atravessa tudo

Aplique estes testes a cada mudança, antes de commitar:

1. **Teste dos 5 segundos:** abrindo a tela, o Joao sabe onde está,
   o que fazer agora e o que falta, em até 5 segundos?
2. **Teste do TDAH:** a tela tem um foco claro, ou cinco coisas
   gritando ao mesmo tempo? Se gritam, simplifique.
3. **Teste da fonte suave:** o texto dá para ler por 40 minutos
   sem cansar o olho? Contraste, tamanho e espaçamento servem
   à leitura, não ao enfeite.
4. **Teste do número honesto:** todo número na tela é verdade
   medida, ou é enfeite que pode estar errado? Número errado
   destrói confiança; remova ou corrija.
5. **Teste do vendável:** se um estranho pagasse por isso hoje,
   ele acharia defeito óbvio em 2 minutos? Se achar, ainda não
   está no padrão — corrija o defeito óbvio.
6. **Teste da regressão:** a mudança pode quebrar salvamento,
   rota, busca, revisão ou offline? Se pode, prove que não quebrou.

## 0.5 Prioridade quando houver conflito

Quando duas exigências colidirem, obedeça nesta ordem:

1. Não perder nem corromper o progresso do Joao.
2. Não quebrar o site ao vivo.
3. Não mentir no relatório (número sem medição é mentira).
4. Fechar os defeitos visíveis conhecidos.
5. Medir e declarar qualidade (AA, performance, offline).
6. Beleza e refinamento.

Beleza nunca vence salvamento. Pressa nunca vence verdade.

---

# §1 — ESTADO REAL DE PARTIDA E RECONFERÊNCIA

## 1.1 Por que reconferir antes de agir

Este prompt descreve o estado conhecido em 2026-12-20. Entre a
escrita deste prompt e a sua execução, o repo pode ter mudado:
outra rodada pode ter commitado, o SW pode ter subido, um arquivo
pode ter sido corrigido. Agir sobre estado velho é como o Joao já
viu trabalho refeito à toa e defeito "corrigido" que já estava
corrigido. Portanto:

- **Nenhuma correção começa antes da reconferência completa.**
- Reconferência não é "dar uma olhada": é medir e registrar.
- Divergência entre este prompt e o repo não é problema: é dado.
  Registre, ajuste o plano e siga. Só pare se a divergência
  cair nas regras de parada do §3.

## 1.2 Estado conhecido em 2026-12-20 (ponto de partida)

### Fechado e ao vivo

- Conteúdo aprofundado nas 13 matérias: **563/563 aulas** com a
  estrutura completa de aprofundamento.
- Service worker ao vivo: **`forge-v120`**.
- Contadores canônicos: **13 trilhas / 563 aulas / 5.630
  exercícios / 233 resumos / 24 livros em PDF**.
- Fases anteriores já entregues e provadas ao vivo: salvamento
  seguro, números verdadeiros com dia local, fila de revisão
  acionável. Não reabra essas fases sem evidência de regressão.

### Rodada local feita, NÃO commitada (não jogue fora)

Existe trabalho local pronto, ainda sem commit, que você deve
preservar, validar e publicar — não refazer do zero:

- **Anti-flash de contadores:** `getForgeCounts` em `js/app.js`
  com fallback canônico **13/563/5630**, para o primeiro paint
  nunca mostrar número errado enquanto os dados carregam.
- **Card de números** usando `counts.*` (fonte única), em vez de
  número solto/hardcoded divergente.
- **Mojibake corrigido** (scan 0) nestes arquivos:
  - `index.html`
  - `js/storage.js`
  - `js/forge16-ui.js`
  - `css/forge.css`
  - `js/data-c.js`
  - `js/data-forge3.js`
  - `js/data-linux.js`
  - `js/data-math-advanced.js`
  - `js/data-networks-advanced.js`
- **`malloc` removido** da aula de Tipos em C, onde estava fora
  de contexto (pitfall de alocação numa aula de tipos).

### Pendente conhecido (seu trabalho)

- **Mojibake em strings de UI de `js/app.js`:** exemplos vistos:
  `N?meros`, `Conclu?da`, `Revis?o`. Uma correção em massa
  anterior regrediu identificadores e foi revertida. Exige
  correção **por blocos, só em strings de UI** — nunca em
  identificadores, chaves ou rotas. Detalhe operacional nas
  partes seguintes deste prompt; a regra está no §2.
- **Validação visual do anti-flash:** ainda não provada.
- **Commit, push e bump do SW:** ainda não feitos para a rodada
  local. SW tem que sair de `forge-v120` para acima disso.
- **Medição AA / performance / offline:** não medida. Sem browser
  nesta rodada, meça por script o que der e declare o resto.
- **Spec ausente do repo:** `docs/PROMPT-FORGE-100-PORCENTO-EXECUCAO-TOTAL.md`
  não está em `docs/`. Já `docs/FORGE-TUDO-EM-UM-UNICO.md` existe
  **untracked**. Tratamento completo no §4.

### Contexto que limita o que você pode fazer

- **Worktree sujo pré-existente:** há alterações/arquivos que não
  são seus. Eles ficam fora dos seus commits. Sempre.
- **`forge.study.*` intocável:** formato e significado das chaves
  de progresso não mudam. Chave nova só aditiva e documentada.
- **Sem browser garantido nesta rodada:** o que depender de
  browser de verdade (visual, console, offline real) ou é medido
  por script de forma honesta, ou é declarado como não medido.

## 1.3 Checklist de reconferência (execute e registre tudo)

Rode, nesta ordem, e guarde as saídas para o relatório final:

- [ ] `git status` completo: branch, arquivos modificados,
      untracked, staged. Identifique o que é da rodada local
      descrita no §1.2 e o que é sujeira pré-existente.
- [ ] `git log --oneline -15`: confirme o último commit e se
      algo da rodada local já foi commitado depois de 2026-12-20.
- [ ] Versão do SW no repo: localize onde `forge-v120` (ou a
      versão atual) está declarada e cole a linha.
- [ ] Versão do SW ao vivo: leia do site servido, não do repo.
      Se repo e site divergirem, registre os dois números.
- [ ] Contadores no código: confirme a fonte dos números
      13/563/5630/233/24 e onde cada um é exibido.
- [ ] `getForgeCounts` em `js/app.js`: confirme o fallback
      canônico 13/563/5630 presente na rodada local.
- [ ] Card de números: confirme o uso de `counts.*`.
- [ ] Scan de mojibake nos 9 arquivos do §1.2: confirme zero.
      Cole o comando e a saída.
- [ ] Scan de mojibake em `js/app.js`: conte e liste as
      ocorrências em strings de UI. Esse é o seu tamanho de
      trabalho real. Cole a contagem.
- [ ] Aula de Tipos em C: confirme a ausência do trecho de
      `malloc` fora de contexto.
- [ ] `docs/`: liste o conteúdo. Confirme a ausência da spec
      `PROMPT-FORGE-100-PORCENTO-EXECUCAO-TOTAL.md` e a presença
      untracked de `FORGE-TUDO-EM-UM-UNICO.md` (com tamanho).
- [ ] Chaves `forge.study.*`: liste as chaves existentes no
      código. Essa lista é a sua linha de base de "intocável".
- [ ] Smoke/testes existentes: descubra como rodar (script,
      comando, arquivo) e rode uma vez **antes** de mexer, para
      ter a linha de base verde/vermelha de partida.

## 1.4 Como registrar divergências

Para cada item do checklist, o registro tem três partes:

1. **Esperado** (o que este prompt dizia).
2. **Encontrado** (o que o repo/site realmente mostra, com saída).
3. **Decisão** (seguir como planejado / ajustar / parar pelo §3).

Exemplos de ajuste legítimo, sem parar a missão:

- SW já está acima de `forge-v120`: ótimo, seu bump parte da
  versão encontrada; registre e siga.
- Mojibake de `js/app.js` já corrigido e commitado: prove com
  scan zero, marque o item como já fechado e siga.
- Rodada local já commitada: não recomite; valide e siga para
  o que falta (push, bump, prova ao vivo, medição).

Exemplos que exigem parada pelo §3:

- Progresso `forge.study.*` em risco ou já corrompido.
- Site ao vivo quebrado de um jeito que sua mudança pode piorar.
- Repo em estado que você não consegue explicar (conflito,
  detached HEAD, divergência com o remoto sem causa clara).

## 1.5 Critério de aceite do §1

- [ ] Todas as saídas do checklist §1.3 estão guardadas.
- [ ] Toda divergência tem esperado/encontrado/decisão.
- [ ] Você sabe, com número, quantas ocorrências de mojibake
      restam em `js/app.js` e onde elas estão.
- [ ] Você sabe exatamente quais arquivos são seus (rodada local
      + seu trabalho) e quais são sujeira pré-existente.
- [ ] Linha de base de smoke registrada antes de qualquer edição.

Sem §1 fechado, não edite nada. Editar sem linha de base é
trabalhar no escuro e depois não conseguir provar nada.

---

# §2 — REGRAS INEGOCIÁVEIS

Estas regras não têm "depende". Violou uma, a missão falhou —
mesmo que o resto esteja perfeito. Leia todas antes de editar.

## 2.1 Progresso do Joao é sagrado

- **Nunca** altere formato ou significado de chave `forge.study.*`.
- **Nunca** renomeie, apague ou "limpe" chave existente.
- Chave nova só se for **aditiva**, com nome documentado no
  relatório final e comportamento seguro se ela não existir.
- Migração só com fallback: estado corrompido ou antigo nunca
  pode virar tela branca nem progresso zerado silencioso.
- Antes de qualquer mudança que toque salvamento, prove com
  teste de ida e volta: salvar, recarregar, conferir igual.
- Se houver qualquer dúvida sobre impacto no progresso: pare
  pelo §3. Progresso perdido não se recupera com desculpa.

## 2.2 Mojibake: correção por blocos, só strings de UI

A correção em massa anterior regrediu identificadores e foi
revertida. Aprenda com o erro; não repita o método.

- Corrija `js/app.js` **por blocos pequenos e revisáveis**.
- Toque **somente** o conteúdo de strings visíveis ao usuário
  (rótulos, títulos, mensagens, textos de botão e de estado).
- **Nunca** toque, numa correção de mojibake:
  - nomes de variáveis, funções, classes ou propriedades;
  - chaves de objeto, chaves de storage ou chaves de i18n;
  - rotas, hashes, ids, seletores ou nomes de evento;
  - valores comparados em `if`/`switch` ou usados como enum;
  - comentários que sirvam de âncora para outro script.
- Na dúvida se um trecho é string de UI ou identificador:
  **não toque**. Liste no relatório como "não tocado por dúvida"
  com arquivo e linha. Dúvida se declara; não se chuta.
- A cada bloco corrigido: rode o scan do bloco, rode o smoke e
  confira o diff linha a linha antes de seguir para o próximo.
- Scan final de `js/app.js` com zero ocorrências no escopo de
  strings de UI, saída colada no relatório.
- Preserve a codificação UTF-8 de todos os arquivos tocados.
  Salvar em outra codificação recria o problema que você fechou.

## 2.3 Worktree e commits limpos

- Sujeira pré-existente **nunca** entra nos seus commits.
- Adicione arquivos ao commit **pelo nome**, um a um ou por
  lista explícita. `git add .` e `git add -A` estão proibidos
  nesta missão, porque o worktree está sujo.
- Antes de cada commit: `git status` + `git diff --cached`
  revisados. Se entrou arquivo que não é seu, tire do stage.
- Mensagem de commit em pt-BR, dizendo o que mudou e por quê.
  Nada de "fix", "ajustes" ou "wip" como mensagem final.
- Não faça rebase, amend ou force-push sem ordem expressa.
  Histórico do Joao não é rascunho seu.
- Não apague branch, tag ou arquivo do Joao. Nunca.

## 2.4 Site ao vivo e service worker

- Toda publicação que muda o que o usuário recebe exige **bump
  do SW** acima da versão vigente (partida: `forge-v120`).
- Bump sem push não publica. Push sem bump pode não atualizar
  quem já tem a Forge instalada/cacheada. Faça os dois.
- Depois do push, **prove ao vivo**: leia a versão servida e os
  contadores servidos do site, não do seu disco.
- Se o site ao vivo quebrar depois da sua publicação, sua
  prioridade vira restaurar o site. Todo o resto espera.
- Não declare "ao vivo" com base em build local, preview local
  ou "o push foi aceito". Ao vivo se prova no site servido.

## 2.5 Verdade no relatório

- Número só entra no relatório se foi **medido**, com o comando
  ou método ao lado. Estimativa se rotula como estimativa.
- O que não deu para medir se declara como **não medido**, com
  o motivo (ex.: exige browser real). Silêncio não é opção.
- "100%", "fechado", "vendável", "NASA Harvard" só com todos os
  critérios do §0.2 provados. Antes disso, essas palavras estão
  proibidas no seu relatório, inclusive em tom de brincadeira.
- Erro seu se declara no relatório, com o que aconteceu e como
  foi corrigido. Esconder erro é pior que o erro.
- Não copie saída de comando editada para "ficar bonita".
  Cole a saída real; se for longa, cole o trecho relevante e
  diga que é trecho, com o total de linhas.

## 2.6 Escopo e respeito ao que existe

- Só Forge, só este repo, só a lista de pendências desta missão.
- Não refaça fase fechada (conteúdo 563/563, salvamento seguro,
  números com dia local, fila de revisão) sem evidência de
  regressão registrada no §1.
- Não "aproveite a viagem" para refatorar o que funciona.
  Refatoração fora da lista é risco sem dono.
- Arquivo do Joao untracked (ex.: `docs/FORGE-TUDO-EM-UM-UNICO.md`)
  não se apaga, não se sobrescreve e não se commita sem seguir
  o §4 à risca.
- Dependência nova só se for indispensável, justificada no
  relatório, e sem quebrar o caráter estático/offline da Forge.

## 2.7 Acessibilidade e leitura (AA como piso, não teto)

- Contraste de texto dentro do padrão AA onde for mensurável
  por script (pares de cor do CSS); o resto se declara.
- Foco visível em navegação por teclado não pode regredir.
- Fonte suave, tamanho confortável e espaçamento generoso são
  requisito do Joao, não preferência estética sua.
- Nenhuma informação essencial pode depender só de cor.
- Se uma correção visual piorar leitura para "ficar mais
  moderno", reverta. Leitura vence moda, sempre.

## 2.8 Segurança e privacidade mínimas

- Nenhum segredo, token ou credencial entra em commit, relatório
  ou arquivo de `docs/`. Achou um: não cole, avise no relatório
  sem reproduzir o valor.
- Nenhum dado pessoal do Joao sai do repo para serviço externo
  como parte desta missão.
- Script de medição roda local. Não envie código nem dados para
  API de terceiro sem ordem expressa neste prompt — e não há
  nenhuma ordem dessas aqui.

## 2.9 Checklist rápido antes de cada commit

- [ ] Diff revisado linha a linha, só com o que é meu.
- [ ] Nenhuma chave `forge.study.*` mudou de formato/significado.
- [ ] Nenhum identificador/chave/rota tocado em correção de texto.
- [ ] Smoke rodado e verde (ou vermelho explicado e pré-existente).
- [ ] Scan relevante rodado (mojibake/contadores) com saída guardada.
- [ ] Mensagem de commit em pt-BR, específica e honesta.
- [ ] Bump do SW incluído quando a mudança chega ao usuário.

---

# §3 — PROTOCOLO DE EXECUÇÃO CONTÍNUA

## 3.1 A regra central: sem "vai", sem relatório parcial

O Joao já disse, com todas as letras: pare de mandar prompt
pequeno e de fatiar por matéria/fase pedindo "vai" a cada passo.
Esta missão é **uma só**, contínua, do §1 ao relatório final.

- **Não pare** entre fases para pedir aprovação.
- **Não entregue** relatório parcial como se fosse entrega.
- **Não pergunte** "posso continuar?", "quer que eu siga para a
  próxima matéria?" ou qualquer variação disso.
- **Não fature** a missão em entreguinhas: matemática agora, C
  depois, redes depois. É tudo de uma vez, na ordem deste prompt.
- Checkpoint interno (abaixo) é registro seu de progresso e
  segurança — **não** é pedido de permissão nem pausa de espera.

A única comunicação de encerramento é o **relatório final único**
do §3.6, ou uma **parada legítima** do §3.5, com evidência.

## 3.2 Ordem de execução

Execute nesta sequência. Não pule etapa; não inverta sem motivo
registrado no checkpoint.

1. **Reconferência (§1):** estado real, linha de base, divergências.
2. **Spec em `docs/` (§4):** garantir e provar, antes de editar
   código, para a missão inteira trabalhar com a spec no repo.
3. **Mojibake de `js/app.js`:** por blocos, só strings de UI,
   scan + smoke + diff a cada bloco (§2.2).
4. **Anti-flash:** validar que nenhum contador errado aparece em
   nenhum instante; corrigir se a validação reprovar.
5. **Contadores em toda parte:** varrer superfícies e código
   servido atrás de número divergente de 13/563/5.630/233/24.
6. **Medições:** AA, performance e offline por script, no que
   der; declarar honestamente o que exigir browser.
7. **Publicação:** commit(s) limpos, push, bump do SW acima da
   versão vigente, prova no site ao vivo.
8. **Relatório final único (§3.6):** tudo, com evidências.

Se uma etapa revelar defeito novo dentro do escopo de
fechamento (texto quebrado, número errado, flash), corrija na
hora e registre. Se revelar ideia fora de escopo, anote para a
seção de sugestões do relatório e siga sem executar.

## 3.3 Checkpoints internos

Ao fim de cada etapa do §3.2, registre um checkpoint curto
(arquivo local de trabalho ou bloco no seu registro da missão):

- etapa concluída e hora;
- o que foi feito, em até 5 linhas;
- evidência gerada (comando + resultado resumido);
- arquivos tocados até aqui;
- próximo passo imediato.

Regras do checkpoint:

- Checkpoint **não** é enviado como relatório parcial.
- Checkpoint serve para você não se perder e para o relatório
  final nascer completo, sem depender de memória.
- Se a sessão cair, o checkpoint é o ponto de retomada: retome
  dele, reconfira o `git status` e siga — não recomece do zero
  nem refaça etapa já provada.

## 3.4 Como validar cada frente (resumo operacional)

O detalhamento técnico de cada frente está nas partes seguintes
deste prompt. Aqui ficam os mínimos que nenhuma frente pode
pular:

### Mojibake

- Scan antes (contagem), correção por blocos, scan depois (zero
  no escopo), smoke verde, diff revisado. Sem os cinco, não fechou.

### Anti-flash

- Prove o primeiro paint: o fallback canônico 13/563/5630 de
  `getForgeCounts` tem que impedir `0/244` e qualquer parcial.
- Se a prova visual exigir browser e não houver browser: prove
  por código + script o que der (ordem de carregamento, valor
  inicial renderizado, ausência de caminho que pinte zero) e
  declare a parte visual como não medida. Não invente print.

### Contadores

- Busque no código e nas superfícies: painel, cards, resumos,
  rodapés, textos fixos. Todo número tem que ser 13/563/5.630/
  233/24 ou derivado honesto deles (percentual ≤ 100, por exemplo).
- Número "quase certo" é número errado. Corrija ou remova.

### AA / performance / offline

- AA por script: pares de cor texto/fundo do CSS com razão de
  contraste calculada e comparada ao piso AA.
- Performance por script: tamanho dos assets servidos, número de
  requisições/arquivos críticos, peso total da primeira carga.
- Offline por script: manifesto do SW, lista de precache, e se
  os arquivos essenciais estão nela.
- O que só browser real prova (render, console limpo, offline
  de verdade, leitura visual): declare não medido, com motivo.
  Declarar é cumprir; fingir é violar o §2.5.

### Publicação

- Commit limpo, push aceito, SW bumpado, site ao vivo lido e
  conferido (versão + contadores + ausência de mojibake amostral).
- Se o site ao vivo não refletir o push, investigue cache/SW
  antes de declarar qualquer coisa. "Deve atualizar logo" não
  é prova e não fecha a missão.

## 3.5 Quando parar — e só então

Pare a missão **somente** nestes casos, e em nenhum outro:

1. **Risco real de perda/corrupção do progresso do Joao**
   (`forge.study.*`), que você não consegue eliminar com
   segurança dentro das regras do §2.
2. **Quebra do site ao vivo** causada ou agravada pela sua
   mudança, sem caminho seguro de restauração imediata.
3. **Bloqueio externo comprovado:** credencial que só o Joao tem,
   serviço fora do ar, permissão negada — sempre com a evidência
   colada (mensagem de erro real, não interpretação sua).

Não são motivo de parada:

- cansaço, tamanho da missão ou quantidade de blocos de mojibake;
- dúvida estética (decida pelo §0.4 e registre a decisão);
- smoke vermelho pré-existente já registrado na linha de base;
- vontade de "confirmar com o Joao" algo que este prompt já decidiu;
- etapa demorada: demorar não é travar; siga trabalhando.

Ao parar legitimamente, entregue um **relatório de parada** com:

- o que já foi feito e provado até ali (com evidências);
- o ponto exato da parada e a evidência do bloqueio/risco;
- o estado do repo e do site ao vivo naquele momento;
- o que o Joao precisa fazer/decidir para destravar, em uma
  frase por item, sem rodeio;
- o passo exato de retomada quando destravar.

Parada sem evidência é abandono. Abandono não é aceito.

## 3.6 Relatório final único — estrutura obrigatória

Um relatório só, ao fim de tudo, nesta estrutura:

1. **Veredito em uma frase:** fechado / não fechado, e por quê.
2. **Reconferência (§1):** esperado × encontrado × decisão.
3. **Spec em `docs/` (§4):** caminho, linhas, SHA-256, estado git.
4. **Mojibake:** contagem antes, blocos corrigidos, scan depois,
   itens não tocados por dúvida (arquivo e linha), se houver.
5. **Anti-flash e contadores:** método de validação, evidência,
   números conferidos em cada superfície.
6. **Medições:** AA, performance, offline — número e método de
   cada uma; e a lista explícita do que ficou não medido e por quê.
7. **Publicação:** hashes e mensagens dos commits, push, versão
   do SW antes/depois, prova lida do site ao vivo.
8. **Progresso e worktree:** declaração de `forge.study.*`
   intacto, `git status` final, confirmação de que sujeira
   pré-existente ficou fora dos commits.
9. **Pendências restantes:** o que falta, se faltar, com próximo
   passo concreto por item. Lista vazia se fechou tudo.
10. **Sugestões fora de escopo:** ideias anotadas, não executadas.

Sem evidência colada, o item correspondente é considerado
**não feito**, ainda que você afirme o contrário.

---

# §4 — SPEC EM `docs/`: SALVAR, PROVAR E NÃO PERDER NADA

## 4.1 O problema que esta seção resolve

Nas rodadas anteriores, a spec robusta da missão
(`PROMPT-FORGE-100-PORCENTO-EXECUCAO-TOTAL.md`) foi entregue ao
Joao, mas **não pousou no repositório**: em 2026-12-20,
`docs/PROMPT-FORGE-100-PORCENTO-EXECUCAO-TOTAL.md` **não existe**
no repo. Consequência real: o loop executou sem ler as seções de
plataforma da spec, porque a spec não estava onde ele lê.

Ao mesmo tempo, `docs/FORGE-TUDO-EM-UM-UNICO.md` **existe** no
repo, porém **untracked** — ou seja, presente no disco, fora do
controle de versão, vulnerável a uma limpeza de worktree.

Esta seção fecha esse buraco de processo. A regra é simples:
**a spec da missão mora em `docs/`, provada com linhas e
SHA-256, antes de qualquer edição de código.** Sem spec no
repo, a missão não começa a editar — começa resolvendo isto.

## 4.2 Passo 1 — Inventário de `docs/` (antes de tocar em nada)

- [ ] Liste `docs/` inteiro, com tamanho de cada arquivo.
- [ ] Confirme a presença ou ausência de:
  - `docs/PROMPT-FORGE-100-PORCENTO-EXECUCAO-TOTAL.md` (spec);
  - `docs/FORGE-TUDO-EM-UM-UNICO.md` (arquivo único, untracked
    na partida conhecida);
  - arquivos de fontes e checkpoints já existentes em `docs/`.
- [ ] Rode `git status` restrito a `docs/` e registre o estado
      de cada arquivo: tracked limpo, tracked modificado, untracked.
- [ ] Para cada arquivo relevante, registre **linhas** (`wc -l`)
      e **SHA-256** antes de qualquer ação. Essa é a foto de
      partida; sem ela, você não prova o que fez depois.

Comandos de referência (adapte o caminho se o repo diferir, e
cole os comandos reais usados no relatório):

```bash
ls -la docs/
git status --porcelain -- docs/
wc -l docs/PROMPT-FORGE-100-PORCENTO-EXECUCAO-TOTAL.md
wc -l docs/FORGE-TUDO-EM-UM-UNICO.md
sha256sum docs/PROMPT-FORGE-100-PORCENTO-EXECUCAO-TOTAL.md
sha256sum docs/FORGE-TUDO-EM-UM-UNICO.md
```

Se um arquivo não existir, o erro do comando **é** a evidência
da ausência: cole o erro, não o esconda.

## 4.3 Passo 2 — Se a spec já estiver em `docs/`

Se a reconferência mostrar que a spec já pousou no repo depois
de 2026-12-20:

- [ ] Não sobrescreva. Não "atualize" por cima sem ordem.
- [ ] Registre linhas e SHA-256 do arquivo encontrado.
- [ ] Confirme se está tracked; se estiver untracked, trate pelo
      §4.5 (commit dela, separada e nomeada).
- [ ] Leia a spec e execute a missão a partir dela, junto com
      este prompt de fechamento. Em conflito entre os dois sobre
      o estado atual, este prompt vence (é mais recente); em
      conflito sobre padrão de qualidade, vale o mais exigente.
- [ ] Declare no relatório: "spec já presente", com a prova.

## 4.4 Passo 3 — Se a spec estiver ausente (caso conhecido)

Se `docs/PROMPT-FORGE-100-PORCENTO-EXECUCAO-TOTAL.md` não existir:

1. **Procure a fonte legítima da spec**, nesta ordem:
   - arquivo entregue ao Joao e presente na máquina, fora do repo;
   - cópia dentro de `docs/FORGE-TUDO-EM-UM-UNICO.md`, que foi
     montado justamente como arquivo único contendo a spec;
   - qualquer caminho que o Joao tenha indicado no arranque.
2. **Copie** (não mova) a spec para
   `docs/PROMPT-FORGE-100-PORCENTO-EXECUCAO-TOTAL.md`.
   Copiar preserva a fonte; mover destrói a referência original.
3. Se a fonte for o arquivo único untracked, extraia a spec sem
   alterar o arquivo único: ele continua existindo, intacto,
   com o mesmo SHA-256 de antes. Prove isso com hash antes/depois.
4. Se **nenhuma** fonte legítima for encontrada na máquina:
   - não invente a spec, não reconstrua de memória, não baixe de
     lugar nenhum;
   - registre a ausência com evidência (buscas feitas, caminhos
     conferidos, saídas coladas);
   - siga a missão usando `docs/FORGE-TUDO-EM-UM-UNICO.md` como
     referência de spec, declarando isso no relatório;
   - a ausência da spec isolada **não** é motivo de parada pelo
     §3.5 se o arquivo único estiver disponível — é pendência
     registrada, não bloqueio. Só vira parada se não houver
     nem spec nem arquivo único legível.

## 4.5 Passo 4 — Provar o que pousou em `docs/`

Depois de garantir a spec (ou registrar a ausência tratada):

- [ ] `wc -l` do arquivo final em `docs/`, saída colada.
- [ ] `sha256sum` do arquivo final, saída colada.
- [ ] Se houve cópia, SHA-256 da fonte e do destino lado a lado:
      iguais provam cópia fiel; diferentes exigem explicação.
- [ ] `git status` de `docs/` depois da ação, saída colada.
- [ ] Decisão de versionamento, explícita:
  - spec nova em `docs/` entra em **commit próprio**, nomeado
    (ex.: `docs: adiciona spec de execução total da Forge`),
    separado dos commits de código, para o histórico contar a
    história certa;
  - `docs/FORGE-TUDO-EM-UM-UNICO.md` untracked: **não apague,
    não sobrescreva, não commite por impulso.** Ele é arquivo
    do Joao. Só entra em commit se este prompt ou o Joao
    mandarem expressamente — e este prompt não manda. Registre
    existência, linhas e SHA-256, e deixe-o como está.
- [ ] Nenhum outro arquivo de `docs/` foi alterado nesta etapa.
      Se algum mudou, explique arquivo por arquivo.

## 4.6 O que está proibido nesta seção

- Apagar `docs/FORGE-TUDO-EM-UM-UNICO.md` por estar untracked.
- Sobrescrever spec existente sem provar o antes e o depois.
- Commitar a spec misturada com código e sujeira do worktree.
- Declarar "spec salva" sem linhas e SHA-256 colados.
- Reconstruir spec de memória e apresentar como original.
- Usar a ausência da spec como desculpa para não executar o
  fechamento, havendo o arquivo único disponível como referência.

## 4.7 Critério de aceite do §4

- [ ] Inventário de `docs/` registrado, com estado git por arquivo.
- [ ] Spec presente em `docs/` com linhas e SHA-256 provados,
      **ou** ausência registrada com evidência e referência
      substituta declarada (arquivo único).
- [ ] `docs/FORGE-TUDO-EM-UM-UNICO.md` intacto: SHA-256 depois
      igual ao de antes, se ele já existia na partida.
- [ ] Commit da spec, se houve, é próprio, nomeado e limpo.
- [ ] Relatório final traz caminho, linhas, SHA-256 e estado
      git de cada arquivo citado nesta seção.

---

# FECHAMENTO DA PARTE 1 — O QUE VEM A SEGUIR

Você já tem, nesta Parte 1:

- a missão e a definição mensurável de "fechado" (§0);
- o estado real de partida e como reconferi-lo (§1);
- as regras que não se negociam (§2);
- o protocolo contínuo, sem "vai" e sem relatório parcial (§3);
- a spec garantida e provada em `docs/` (§4).

As partes seguintes detalham a execução frente a frente:
mojibake por blocos em `js/app.js`, validação do anti-flash,
contadores em todas as superfícies, medições de AA/performance/
offline por script, publicação com bump de SW e prova ao vivo,
e o modelo exato do relatório final.

**Ordem final desta parte:** execute §1 e §4 agora, nesta
sequência, e siga para as próximas partes sem parar, sem pedir
"vai" e sem entregar relatório parcial. A missão só termina no
relatório final único — ou numa parada legítima do §3.5, com
evidência. Progresso do Joao intacto, site ao vivo de pé,
número só com medição. Vai e fecha a Forge.

---

## Resumo de evidências exigidas nesta Parte 1

| Frente | Evidência obrigatória no relatório final |
|---|---|
| Reconferência (§1) | Saídas de `git status`, `git log`, SW no repo e ao vivo |
| Contadores (§1) | Fonte dos números 13/563/5.630/233/24 e onde aparecem |
| Anti-flash (§1) | Fallback 13/563/5630 de `getForgeCounts` confirmado |
| Mojibake, 9 arquivos (§1) | Comando de scan e saída com zero ocorrências |
| Mojibake, `js/app.js` (§1) | Contagem e lista de ocorrências antes da correção |
| Tipos em C (§1) | Confirmação da ausência do `malloc` fora de contexto |
| Progresso (§1/§2) | Lista de chaves `forge.study.*` da linha de base |
| Smoke (§1) | Resultado da linha de base antes de qualquer edição |
| Spec em `docs/` (§4) | Caminho, `wc -l` e SHA-256 do arquivo final |
| Arquivo único (§4) | Linhas e SHA-256 antes/depois, provando integridade |
| Commits (§2/§3) | Hashes, mensagens e lista de arquivos por commit |
| Publicação (§3) | Push aceito, SW antes/depois, leitura do site ao vivo |
| Medições (§3) | AA, performance e offline com número e método |
| Não medido (§3) | Lista explícita, com motivo, do que exige browser |
| Worktree (§2/§3) | `git status` final e sujeira pré-existente fora dos commits |

Nenhuma linha dessa tabela é opcional. Item sem evidência
correspondente é item não feito, e o veredito do relatório
final tem que refletir isso sem maquiagem.

**Fim da Parte 1.**
# PARTE 2 — FECHAMENTO DA PLATAFORMA FORGE

## §5. Mojibake total por blocos
## §6. Anti-flash de contador provado por script e checklist visual
## §7. Moldura template do Aprofundamento revisada nas 13 matérias

> Execute esta parte na ordem escrita.
> Não pule bloco.
> Não declare fechamento com base em leitura parcial.
> Não declare fechamento com base em memória de rodada anterior.
> Prove cada aceite com comando, saída, diff e evidência visual ou de script.
> Preserve o progresso do Joao acima de qualquer estética.
> Preserve `forge.study.*` acima de qualquer limpeza de código.
> Preserve o conteúdo já aprofundado acima de qualquer padronização.

---

## 0. Estado de partida que você deve respeitar

- [ ] Parta do estado real informado em 2026-12-20. Considere o conteúdo como 563/563 aulas aprofundadas.
- [ ] Considere o service worker ao vivo como `forge-v120`. Considere os contadores canônicos como 13/563/5.630/233/24.
- [ ] Interprete 13 como total de matérias/trilhas. Interprete 563 como total de aulas.
- [ ] Interprete 5.630 como total de exercícios. Interprete 233 como total de resumos.
- [ ] Interprete 24 como total de livros/PDFs. Não reabra a contagem de conteúdo sem evidência nova.
- [ ] Não trate leitura intermediária de carregamento diferido como total real. Não volte para a leitura antiga de 8 resumos.
- [ ] Não aplique pacote antigo sobre a main atual. Não sobrescreva trabalho local ainda não commitado.
- [ ] Não confunda worktree sujo pré-existente com diff desta parte. Registre o `git status` inicial antes de editar qualquer arquivo.
- [ ] Registre o branch atual antes de editar qualquer arquivo. Registre o HEAD atual antes de editar qualquer arquivo.
- [ ] Separe, no relatório, arquivos pré-existentes de arquivos tocados por você.

### 0.1. O que já foi feito localmente e não deve ser refeito às cegas

- [ ] Reconheça que já existe rodada local não commitada. Reconheça o anti-flash em `js/app.js` com fallback canônico em `getForgeCounts`.
- [ ] Reconheça o fallback canônico 13/563/5.630 já introduzido localmente. Reconheça o card de números já usando `counts.*` localmente.
- [ ] Reconheça o mojibake já corrigido localmente em `index.html`. Reconheça o mojibake já corrigido localmente em `js/storage.js`.
- [ ] Reconheça o mojibake já corrigido localmente em `js/forge16-ui.js`. Reconheça o mojibake já corrigido localmente em `css/forge.css`.
- [ ] Reconheça o mojibake já corrigido localmente em `js/data-c.js`. Reconheça o mojibake já corrigido localmente em `js/data-forge3.js`.
- [ ] Reconheça o mojibake já corrigido localmente em `js/data-linux.js`. Reconheça o mojibake já corrigido localmente em `js/data-math-advanced.js`.
- [ ] Reconheça o mojibake já corrigido localmente em `js/data-networks-advanced.js`. Reconheça o scan zero já relatado nesses arquivos corrigidos.
- [ ] Reconheça a remoção do `malloc` fora de contexto da aula Tipos em C. Verifique cada item acima no diff local antes de confiar nele.
- [ ] Não reverta esses itens só porque ainda não foram commitados. Não duplique correções que já existam no worktree.
- [ ] Não reintroduza `malloc` na aula Tipos em C. Não trate scan zero relatado como substituto do seu próprio scan.

### 0.2. O que continua pendente e é o alvo desta parte

- [ ] Corrija o mojibake restante nas strings de UI de `js/app.js`. Trate como exemplos confirmados `N?meros`, `Conclu?da` e `Revis?o`.
- [ ] Não presuma que esses três exemplos esgotam o problema. Faça inventário completo antes de corrigir.
- [ ] Corrija por blocos pequenos e verificáveis. Rode smoke após cada bloco.
- [ ] Prove o anti-flash de contador por script. Prove o anti-flash de contador por checklist visual.
- [ ] Revise a moldura template do Aprofundamento nas 13 matérias. Mantenha o núcleo específico de cada aula.
- [ ] Elimine reaproveitamento de introdução entre aulas. Elimine armadilha fora de contexto entre aulas.
- [ ] Não faça commit parcial só para “salvar” esta parte. Não faça push parcial só para “mostrar” esta parte.
- [ ] Não faça bump de service worker só por esta parte. Deixe commit, push e bump para a fase de integração do prompt completo.
- [ ] Salvo instrução contrária explícita em outra parte do prompt completo. Deixe o worktree pronto para integração ao final desta parte.
- [ ] Deixe evidências suficientes para outra pessoa auditar sem refazer tudo.

### 0.3. Linhas vermelhas desta parte

- [ ] Não altere significado de nenhuma chave `forge.study.*`. Não altere formato de nenhum valor `forge.study.*`.
- [ ] Não renomeie chave de `localStorage`. Não migre progresso nesta parte.
- [ ] Não apague progresso nesta parte. Não limpe `localStorage` para “testar do zero” sem backup exportado.
- [ ] Não altere identificador JavaScript para corrigir acento. Não altere nome de função para corrigir acento.
- [ ] Não altere nome de variável para corrigir acento. Não altere chave de objeto para corrigir acento.
- [ ] Não altere rota para corrigir acento. Não altere hash de navegação para corrigir acento.
- [ ] Não altere URL para corrigir acento. Não altere caminho de import para corrigir acento.
- [ ] Não altere `id` de elemento para corrigir acento. Não altere classe CSS para corrigir acento.
- [ ] Não altere atributo `data-*` para corrigir acento. Não altere seletor para corrigir acento.
- [ ] Não altere regex para corrigir acento sem prova de que ela é texto de UI. Não faça substituição global cega em arquivo inteiro.
- [ ] Não faça substituição global cega no repositório inteiro. Não use script de “consertar encoding” sem diff revisado linha a linha.
- [ ] Pare se uma correção exigir tocar identificador, chave, rota ou URL. Registre a parada com arquivo, linha e motivo.
- [ ] Peça decisão apenas nesse caso concreto, sem travar os demais blocos seguros.

### 0.4. Perfil de uso que orienta o aceite

- [ ] Lembre que o Joao tem TDAH. Priorize leitura limpa, previsível e sem ruído visual.
- [ ] Priorize fonte suave e hierarquia clara. Evite flash de número errado na abertura.
- [ ] Evite texto quebrado com `?` no lugar de acento. Evite moldura repetida que faça toda aula parecer igual.
- [ ] Evite parede de texto genérico antes do conteúdo específico. Faça a aula específica aparecer rápido.
- [ ] Faça o número certo aparecer já no primeiro paint. Faça o português da interface parecer produto acabado.
- [ ] Mire nível NASA Harvard sem inventar enfeite. Prefira precisão mensurável a adjetivo bonito.
- [ ] Prefira evidência a promessa. Prefira diff pequeno e certo a reescrita grande e duvidosa.

---

# §5. MOJIBAKE TOTAL POR BLOCOS

## 5.1. Objetivo fechado do §5

- [ ] Elimine todo mojibake visível na interface. Elimine todo mojibake em string de UI.
- [ ] Elimine todo mojibake em texto de conteúdo exibido ao aluno. Elimine todo mojibake em `title` exibido ou lido por tecnologia assistiva.
- [ ] Elimine todo mojibake em `aria-label` textual. Elimine todo mojibake em `placeholder` textual.
- [ ] Elimine todo mojibake em mensagem de erro exibida. Elimine todo mojibake em mensagem de sucesso exibida.
- [ ] Elimine todo mojibake em texto de botão. Elimine todo mojibake em texto de card.
- [ ] Elimine todo mojibake em texto de menu. Elimine todo mojibake em texto de modal.
- [ ] Elimine todo mojibake em texto de toast. Elimine todo mojibake em texto gerado por CSS `content`.
- [ ] Mantenha intacto tudo que não for string de UI ou texto exibido. Chegue a scan zero de mojibake nos arquivos do escopo.
- [ ] Prove scan zero com comando reproduzível. Prove que nenhum identificador foi alterado pela correção.
- [ ] Prove que nenhuma chave foi alterada pela correção. Prove que nenhuma rota foi alterada pela correção.
- [ ] Prove que nenhuma URL foi alterada pela correção. Prove que o app continua carregando após cada bloco.

## 5.2. Escopo obrigatório do scan

- [ ] Inclua `index.html` no scan. Inclua `js/app.js` no scan.
- [ ] Inclua `js/storage.js` no scan. Inclua todos os `js/data-*.js` no scan.
- [ ] Inclua todos os arquivos CSS do projeto no scan. Inclua `css/forge.css` nominalmente no relatório.
- [ ] Inclua `js/forge16-ui.js` no scan, mesmo já corrigido localmente. Liste cada arquivo varrido pelo nome.
- [ ] Liste a contagem de ocorrências por arquivo antes da correção. Liste a contagem de ocorrências por arquivo depois da correção.
- [ ] Não resuma scan como “limpo” sem mostrar os arquivos varridos. Não exclua arquivo grande do scan por conveniência.
- [ ] Não exclua arquivo de dados do scan por ser “só conteúdo”. Conteúdo exibido ao aluno também é interface.
- [ ] Se encontrar mojibake fora do escopo, registre como achado extra. Não corrija fora do escopo sem registrar decisão e risco.
- [ ] Não ignore achado extra só porque ele não estava na lista inicial.

## 5.3. Definição operacional de mojibake

- [ ] Trate `�` como mojibake confirmado. Trate `Ã` seguido de caractere estranho como suspeito forte.
- [ ] Trate `Â` seguido de caractere estranho como suspeito forte. Trate sequência `â€` como suspeito forte.
- [ ] Trate `?` dentro de palavra portuguesa como suspeito forte. Trate `N?meros` como mojibake confirmado.
- [ ] Trate `Conclu?da` como mojibake confirmado. Trate `Revis?o` como mojibake confirmado.
- [ ] Trate `mat?ria` como mojibake confirmado. Trate `conclu?das` como mojibake confirmado.
- [ ] Não trate todo `?` como mojibake. Preserve `?` de pergunta legítima em texto.
- [ ] Preserve `?` de operador ternário. Preserve `?.` de optional chaining.
- [ ] Preserve `??` de nullish coalescing. Preserve `?` em query string de URL.
- [ ] Preserve `?` em regex legítima. Preserve `?` em comentário quando ele for pontuação real.
- [ ] Classifique cada `?` suspeito pelo contexto da linha. Registre falso positivo com motivo curto.
- [ ] Registre verdadeiro positivo com correção aplicada. Não apague pontuação para fazer o scan “zerar”.
- [ ] Scan zero significa zero mojibake, não zero caractere `?`.

## 5.4. Inventário antes de qualquer edição

- [ ] Rode o inventário antes de editar. Salve a saída do inventário nas evidências da rodada.
- [ ] Agrupe ocorrências por arquivo. Agrupe ocorrências por padrão quebrado.
- [ ] Agrupe ocorrências por função ou região do arquivo. Marque ocorrência em string de UI como corrigível.
- [ ] Marque ocorrência em texto de conteúdo como corrigível. Marque ocorrência em identificador como proibida.
- [ ] Marque ocorrência em chave de objeto como proibida. Marque ocorrência em chave `forge.study.*` como proibida.
- [ ] Marque ocorrência em rota como proibida. Marque ocorrência em URL como proibida.
- [ ] Marque ocorrência ambígua como bloqueada até leitura de contexto. Leia pelo menos cinco linhas acima de cada ocorrência ambígua.
- [ ] Leia pelo menos cinco linhas abaixo de cada ocorrência ambígua. Procure usos da string em outros arquivos antes de alterar.
- [ ] Procure comparação de igualdade usando a string antes de alterar. Procure `switch` usando a string antes de alterar.
- [ ] Procure mapa ou dicionário usando a string como chave antes de alterar. Se a string for comparada com valor salvo, não altere sem plano de migração.
- [ ] Se a string for valor salvo em progresso, não altere nesta parte. Se a string for apenas exibida, corrija só a exibição.
- [ ] Entregue a tabela de inventário antes do primeiro bloco de correção.

## 5.5. Causa raiz: encoding e charset

- [ ] Investigue a causa raiz antes de fechar o §5. Não trate correção de sintoma como fechamento completo.
- [ ] Verifique se `index.html` declara `<meta charset="utf-8">`. Verifique se a declaração aparece cedo no `<head>`.
- [ ] Verifique se a declaração aparece dentro dos primeiros 1024 bytes. Verifique se não existe segunda declaração de charset conflitante.
- [ ] Verifique se não existe charset antigo em comentário ativo ou template. Verifique o encoding real de `index.html` em disco.
- [ ] Verifique o encoding real de `js/app.js` em disco. Verifique o encoding real de `js/storage.js` em disco.
- [ ] Verifique o encoding real de cada `js/data-*.js` tocado. Verifique o encoding real de cada CSS tocado.
- [ ] Use decodificação UTF-8 estrita para validar arquivo tocado. Falhe a validação se houver byte inválido em UTF-8.
- [ ] Não aceite “abriu no editor” como prova de encoding. Não aceite “parece certo no terminal” como prova de encoding.
- [ ] Registre comando e resultado da validação de encoding. Verifique se algum arquivo está em Windows-1252 disfarçado.
- [ ] Verifique se algum arquivo está em Latin-1 disfarçado. Verifique se algum arquivo sofreu dupla codificação UTF-8.
- [ ] Verifique se algum script de geração escreve sem declarar UTF-8. Verifique se algum comando de shell usado na rodada grava em encoding local.
- [ ] Evite `Out-File` sem `-Encoding utf8` em qualquer geração de arquivo. Evite redirecionamento de shell que dependa de code page local.
- [ ] Prefira escrita explícita em UTF-8 em script de correção. Verifique `.editorconfig`, se existir, quanto a `charset = utf-8`.
- [ ] Se `.editorconfig` não existir, registre ausência sem inventar arquivo novo. Só crie `.editorconfig` se a fase de integração autorizar arquivo novo.
- [ ] Verifique `.gitattributes`, se existir, quanto a fim de linha. Não confunda fim de linha com encoding.
- [ ] Não altere fim de linha de arquivo inteiro nesta parte. Verifique se o servidor entrega `Content-Type` com charset coerente.
- [ ] Registre o header observado quando houver acesso ao site ao vivo. Não culpe o servidor sem mostrar header.
- [ ] Não culpe o navegador sem mostrar arquivo servido. Compare arquivo local com arquivo servido quando houver divergência visual.
- [ ] Lembre que service worker pode servir cópia antiga em cache. Separe mojibake de arquivo de mojibake de cache antigo.
- [ ] Teste com cache limpo ou contexto limpo antes de concluir causa. Escreva a causa raiz em uma frase verificável.
- [ ] Escreva a prevenção em uma regra verificável. Se a causa raiz não for provada, declare “causa não provada”.
- [ ] Não invente causa raiz para fechar relatório bonito.

### 5.5.1. Prevenção de regressão de encoding

- [ ] Adicione o scan de mojibake ao smoke existente, se houver lugar claro. Se não houver smoke central, entregue o comando de scan no relatório.
- [ ] Não crie infraestrutura nova grande só para este scan. Faça o scan falhar com código de saída diferente de zero ao achar mojibake.
- [ ] Faça o scan imprimir arquivo e linha de cada ocorrência. Faça o scan ignorar falso positivo apenas por lista explícita e comentada.
- [ ] Não coloque `?` genérico na lista de ignorados. Não coloque arquivo inteiro na lista de ignorados.
- [ ] Revise a lista de ignorados a cada rodada. Rode o scan em arquivo sabidamente quebrado para provar que ele detecta.
- [ ] Use cópia temporária para esse teste negativo. Não quebre arquivo real para provar o scan.
- [ ] Apague a cópia temporária depois do teste negativo. Registre o teste negativo nas evidências.

## 5.6. Tabela de substituições seguras

Use a tabela apenas dentro de string de UI ou texto exibido.
Confirme o contexto antes de aplicar qualquer linha da tabela.
Não aplique a tabela em identificador, chave, rota, URL ou seletor.
Se o contexto indicar outra palavra, corrija pela palavra do contexto.
Registre qualquer correção fora da tabela com justificativa.

| Padrão quebrado | Correção segura | Condição de uso |
|---|---|---|
| `N?meros` | `Números` | título ou card de estatísticas |
| `n?meros` | `números` | texto corrido de UI |
| `Conclu?da` | `Concluída` | status feminino singular |
| `Conclu?das` | `Concluídas` | status feminino plural |
| `Conclu?do` | `Concluído` | status masculino singular |
| `Conclu?dos` | `Concluídos` | status masculino plural |
| `Revis?o` | `Revisão` | título, aba ou fila de revisão |
| `Revis?es` | `Revisões` | plural em texto de UI |
| `mat?ria` | `matéria` | texto corrido |
| `Mat?ria` | `Matéria` | título ou início de frase |
| `mat?rias` | `matérias` | plural em texto corrido |
| `li??o` | `lição` | somente se o contexto confirmar |
| `li??es` | `lições` | somente se o contexto confirmar |
| `exerc?cio` | `exercício` | texto de UI ou conteúdo |
| `exerc?cios` | `exercícios` | plural em texto de UI |
| `conte?do` | `conteúdo` | texto de UI ou conteúdo |
| `conte?dos` | `conteúdos` | plural em texto de UI |
| `p?gina` | `página` | texto exibido, nunca rota |
| `in?cio` | `início` | texto exibido, nunca rota |
| `pr?ximo` | `próximo` | botão ou navegação textual |
| `pr?xima` | `próxima` | botão ou navegação textual |
| `quest?o` | `questão` | texto de exercício |
| `quest?es` | `questões` | plural em texto de exercício |
| `op??o` | `opção` | somente se o contexto confirmar |
| `op??es` | `opções` | somente se o contexto confirmar |
| `aten??o` | `atenção` | aviso ou instrução |
| `informa??o` | `informação` | texto de UI |
| `informa??es` | `informações` | plural em texto de UI |
| `configura??o` | `configuração` | texto de UI, nunca chave |
| `configura??es` | `configurações` | título de tela |
| `usu?rio` | `usuário` | texto exibido |
| `hist?rico` | `histórico` | texto exibido |
| `estat?stica` | `estatística` | texto exibido |
| `estat?sticas` | `estatísticas` | título ou card |
| `sequ?ncia` | `sequência` | texto de streak ou ordem |
| `frequ?ncia` | `frequência` | texto exibido |
| `d?vida` | `dúvida` | texto exibido |
| `d?vidas` | `dúvidas` | plural em texto exibido |
| `c?digo` | `código` | texto exibido, nunca identificador |
| `m?dulo` | `módulo` | texto exibido |
| `m?dulos` | `módulos` | plural em texto exibido |
| `t?pico` | `tópico` | texto exibido |
| `t?picos` | `tópicos` | plural em texto exibido |
| `n?vel` | `nível` | texto exibido |
| `n?veis` | `níveis` | plural em texto exibido |
| `f?cil` | `fácil` | botão de revisão ou dificuldade |
| `dif?cil` | `difícil` | botão de revisão ou dificuldade |
| `m?dia` | `média` | estatística exibida |
| `per?odo` | `período` | texto exibido |
| `di?rio` | `diário` | meta ou plano exibido |
| `semanal` quebrado com `?` | `semanal` | só se houver quebra real no contexto |
| `conclus?o` | `conclusão` | texto exibido |
| `introdu??o` | `introdução` | título ou texto de aula |
| `explica??o` | `explicação` | texto de aula |
| `aplica??o` | `aplicação` | texto de aula |
| `verifica??o` | `verificação` | texto de UI ou aula |
| `avalia??o` | `avaliação` | texto de UI ou aula |
| `pontua??o` | `pontuação` | texto de UI |
| `progress?o` | `progressão` | somente se o contexto confirmar |
| `a??o` | `ação` | somente se o contexto confirmar |
| `a??es` | `ações` | somente se o contexto confirmar |
| `fun??o` | `função` | texto exibido, nunca nome de função |
| `fun??es` | `funções` | texto exibido, nunca identificador |
| `vari?vel` | `variável` | texto exibido, nunca identificador |
| `vari?veis` | `variáveis` | texto exibido, nunca identificador |
| `mem?ria` | `memória` | texto exibido |
| `l?gica` | `lógica` | texto exibido |
| `pr?tica` | `prática` | texto exibido |
| `te?rica` | `teórica` | texto exibido |
| `b?sico` | `básico` | texto exibido |
| `b?sica` | `básica` | texto exibido |
| `avan?ado` | `avançado` | texto exibido |
| `avan?ada` | `avançada` | texto exibido |
| `seguran?a` | `segurança` | nome exibido da matéria |
| `banco de dados` quebrado | `Banco de Dados` | nome exibido da matéria |
| `intelig?ncia` | `inteligência` | texto exibido |
| `�` isolado | reconstruir pelo contexto | nunca apagar sem reconstruir |
| `Ã§` | `ç` | somente dentro de string exibida |
| `Ã£` | `ã` | somente dentro de string exibida |
| `Ãµ` | `õ` | somente dentro de string exibida |
| `Ã¡` | `á` | somente dentro de string exibida |
| `Ã©` | `é` | somente dentro de string exibida |
| `Ã­` | `í` | somente dentro de string exibida |
| `Ã³` | `ó` | somente dentro de string exibida |
| `Ãº` | `ú` | somente dentro de string exibida |
| `Ã¢` | `â` | somente dentro de string exibida |
| `Ãª` | `ê` | somente dentro de string exibida |
| `Ã´` | `ô` | somente dentro de string exibida |
| `Ã€` | `À` | somente dentro de string exibida |
| `Ã‡` | `Ç` | somente dentro de string exibida |
| `â€“` | `–` | somente se for travessão do texto |
| `â€”` | `—` | somente se for travessão do texto |
| `â€œ` | `“` | somente se for aspa do texto |
| `â€�` | `”` | somente se for aspa do texto |
| `Âº` | `º` | somente em ordinal exibido |
| `Âª` | `ª` | somente em ordinal exibido |

- [ ] Não trate a tabela como autorização para busca-e-substitui global.
- [ ] Aplique cada linha somente onde o contexto confirmar a palavra.
- [ ] Preserve maiúscula inicial conforme o texto original.
- [ ] Preserve plural conforme o texto original.
- [ ] Preserve gênero conforme o texto original.
- [ ] Não “melhore” a frase ao corrigir o acento.
- [ ] Não reescreva microcopy nesta parte sem registrar como mudança separada.
- [ ] Não traduza termo técnico consagrado ao corrigir acento.
- [ ] Não remova acento correto para “padronizar” com texto sem acento.

## 5.7. Armadilhas conhecidas e proibições práticas

- [ ] Lembre que correção em massa anterior já regrediu identificadores. Lembre que essa correção em massa foi revertida.
- [ ] Não repita a estratégia que causou a regressão. Não rode replace em `js/app.js` inteiro de uma vez.
- [ ] Não rode replace com regex ampla de `?` para vogal acentuada. Não infira acento só pela posição do `?`.
- [ ] Não corrija palavra sem ler a frase inteira. Não corrija string concatenada sem ler os pedaços vizinhos.
- [ ] Não corrija template literal sem ler as expressões interpoladas. Não altere texto dentro de `${...}` como se fosse texto fixo.
- [ ] Não altere nome de propriedade acessada dentro de template literal. Não altere chave de objeto literal usada como mapa.
- [ ] Não altere valor de enum comparado em outro arquivo. Não altere string usada como chave de `localStorage`.
- [ ] Não altere string usada como parte de chave `forge.study.*`. Não altere string usada em `location.hash`.
- [ ] Não altere string usada em `history.pushState`. Não altere string usada em `href` gerado.
- [ ] Não altere string usada em `src` gerado. Não altere string usada em `fetch`.
- [ ] Não altere string usada em nome de arquivo. Não altere string usada em caminho de PDF.
- [ ] Não altere string usada em caminho de imagem. Não altere string usada em seletor `querySelector`.
- [ ] Não altere string usada em `getElementById`. Não altere string usada em `classList`.
- [ ] Não altere string usada em nome de evento customizado. Não altere string usada em comparação com dado salvo.
- [ ] Não altere comentário só para embelezar diff. Corrija comentário apenas se ele for documentação viva e estiver quebrado.
- [ ] Separe correção de comentário de correção de UI no relatório. Não misture refatoração com correção de mojibake no mesmo bloco.
- [ ] Não misture anti-flash com mojibake no mesmo bloco. Não misture Aprofundamento com mojibake no mesmo bloco.
- [ ] Mantenha cada bloco revisável em poucos minutos. Se o diff do bloco ficar grande demais, divida o bloco.
- [ ] Se não der para explicar o bloco em três frases, divida o bloco.

## 5.8. Correção por blocos, com smoke após cada bloco

### Bloco 5A — Inventário e linha de base

- [ ] Rode `git status --short` e guarde a saída.
- [ ] Rode `git diff --stat` e guarde a saída.
- [ ] Rode o scan de mojibake em todo o escopo.
- [ ] Guarde contagem por arquivo.
- [ ] Guarde lista de linhas suspeitas por arquivo.
- [ ] Classifique cada suspeita como UI, conteúdo, proibida ou ambígua.
- [ ] Não edite nada neste bloco.
- [ ] Smoke do bloco: scan executou sem erro de ferramenta.
- [ ] Smoke do bloco: contagens batem com leitura manual de amostra.
- [ ] Smoke do bloco: nenhum arquivo foi modificado pelo inventário.
- [ ] Registre horário e comando do inventário.

### Bloco 5B — `index.html`

- [ ] Revarra `index.html` mesmo com correção local já relatada.
- [ ] Confirme `<meta charset="utf-8">` cedo no `<head>`.
- [ ] Confirme título da página sem mojibake.
- [ ] Confirme textos estáticos de navegação sem mojibake.
- [ ] Confirme textos estáticos de card sem mojibake.
- [ ] Confirme `aria-label` textual sem mojibake.
- [ ] Confirme `placeholder` textual sem mojibake.
- [ ] Não altere `id`, classe, `href` ou `src` neste bloco.
- [ ] Corrija apenas texto exibido ou lido.
- [ ] Smoke do bloco: scan de `index.html` igual a zero.
- [ ] Smoke do bloco: HTML abre sem erro estrutural novo.
- [ ] Smoke do bloco: diff mostra só texto, nenhum atributo estrutural.
- [ ] Registre linhas alteradas ou declare “sem alteração necessária”.

### Bloco 5C — `js/storage.js`

- [ ] Revarra `js/storage.js` mesmo com correção local já relatada.
- [ ] Trate este arquivo como zona de risco máximo.
- [ ] Não toque em chave `forge.study.*` neste bloco.
- [ ] Não toque em nome de função de salvar ou carregar neste bloco.
- [ ] Não toque em formato de dado salvo neste bloco.
- [ ] Corrija apenas mensagem exibida ao usuário, se houver.
- [ ] Se só houver identificador suspeito, não corrija e registre.
- [ ] Smoke do bloco: scan de `js/storage.js` igual a zero ou só proibidos registrados.
- [ ] Smoke do bloco: sintaxe JavaScript válida.
- [ ] Smoke do bloco: salvar e recarregar progresso continua funcionando.
- [ ] Smoke do bloco: importação e exportação existentes continuam funcionando.
- [ ] Use contexto limpo ou backup para o smoke de progresso.
- [ ] Nunca use o progresso real do Joao como cobaia destrutiva.
- [ ] Registre como o progresso foi preservado no teste.

### Bloco 5D — `js/forge16-ui.js` e CSS

- [ ] Revarra `js/forge16-ui.js` mesmo com correção local já relatada.
- [ ] Revarra `css/forge.css` mesmo com correção local já relatada.
- [ ] Revarra os demais CSS do projeto.
- [ ] Em CSS, corrija apenas texto de `content` exibido.
- [ ] Em CSS, não altere nome de classe.
- [ ] Em CSS, não altere nome de variável CSS.
- [ ] Em CSS, não altere nome de fonte.
- [ ] Em CSS, não altere URL de fonte ou imagem.
- [ ] Em JS de UI, corrija apenas string exibida.
- [ ] Smoke do bloco: scan de UI e CSS igual a zero.
- [ ] Smoke do bloco: sintaxe JavaScript válida.
- [ ] Smoke do bloco: CSS carrega sem regra quebrada nova.
- [ ] Smoke do bloco: tela principal mantém layout limpo.
- [ ] Registre qualquer `content` corrigido com antes e depois.

### Bloco 5E — `js/app.js`, região por região

- [ ] Divida `js/app.js` em regiões lógicas antes de editar.
- [ ] Nomeie cada região pela função ou tela correspondente.
- [ ] Não edite o arquivo inteiro em uma passada só.
- [ ] Comece pela região dos números e estatísticas.
- [ ] Corrija `N?meros` para `Números` somente em string de UI.
- [ ] Procure outras ocorrências na mesma região antes de fechar a região.
- [ ] Rode smoke da região antes de passar para a próxima.
- [ ] Siga para a região de status de aula.
- [ ] Corrija `Conclu?da` para `Concluída` somente em string de UI.
- [ ] Confira singular, plural, masculino e feminino na mesma região.
- [ ] Rode smoke da região antes de passar para a próxima.
- [ ] Siga para a região de revisão.
- [ ] Corrija `Revis?o` para `Revisão` somente em string de UI.
- [ ] Confira fila, card, botão e título da revisão na mesma região.
- [ ] Rode smoke da região antes de passar para a próxima.
- [ ] Siga para navegação e menus.
- [ ] Siga para dashboard e cards.
- [ ] Siga para lista de matérias.
- [ ] Siga para tela de aula.
- [ ] Siga para exercícios e feedback.
- [ ] Siga para labs e projetos.
- [ ] Siga para resumos e livros/PDFs.
- [ ] Siga para configurações e mensagens do sistema.
- [ ] Siga para modais, toasts e confirmações.
- [ ] Em cada região, leia a frase inteira antes de corrigir.
- [ ] Em cada região, procure comparação usando a string.
- [ ] Em cada região, procure chave usando a string.
- [ ] Em cada região, procure rota usando a string.
- [ ] Em cada região, registre ocorrências proibidas sem corrigi-las.
- [ ] Smoke por região: sintaxe JavaScript válida.
- [ ] Smoke por região: scan da região igual a zero para UI.
- [ ] Smoke por região: diff da região só toca string de UI.
- [ ] Smoke por região: tela correspondente abre sem erro novo no console.
- [ ] Smoke por região: ação principal da tela continua respondendo.
- [ ] Se uma região falhar no smoke, pare e corrija antes de avançar.
- [ ] Não acumule regiões quebradas para “arrumar no final”.
- [ ] Ao final, revarra `js/app.js` inteiro.
- [ ] Prove scan zero de mojibake em `js/app.js`.
- [ ] Liste falsos positivos restantes com motivo.
- [ ] Liste proibidos restantes, se houver, com motivo e risco.

### Bloco 5F — Arquivos `js/data-*.js`

- [ ] Liste todos os `js/data-*.js` existentes.
- [ ] Varra um arquivo de dados por vez.
- [ ] Não corrija todos os dados em uma passada global.
- [ ] Revarra `js/data-c.js` mesmo com correção local já relatada.
- [ ] Revarra `js/data-forge3.js` mesmo com correção local já relatada.
- [ ] Revarra `js/data-linux.js` mesmo com correção local já relatada.
- [ ] Revarra `js/data-math-advanced.js` mesmo com correção local já relatada.
- [ ] Revarra `js/data-networks-advanced.js` mesmo com correção local já relatada.
- [ ] Varra os demais `js/data-*.js` sem presumir que estão limpos.
- [ ] Em dado de aula, corrija título exibido.
- [ ] Em dado de aula, corrija texto de explicação exibido.
- [ ] Em dado de aula, corrija enunciado de exercício exibido.
- [ ] Em dado de aula, corrija alternativa exibida.
- [ ] Em dado de aula, corrija feedback exibido.
- [ ] Em dado de aula, não altere `id` de aula.
- [ ] Em dado de aula, não altere `id` de exercício.
- [ ] Em dado de aula, não altere chave de resposta comparada por código.
- [ ] Em dado de aula, não altere slug usado em rota.
- [ ] Em dado de aula, não altere caminho de PDF.
- [ ] Se a resposta correta for texto comparado, trate como proibido até provar o contrário.
- [ ] Smoke por arquivo: sintaxe JavaScript válida.
- [ ] Smoke por arquivo: scan do arquivo igual a zero.
- [ ] Smoke por arquivo: contagem de aulas não muda.
- [ ] Smoke por arquivo: contagem de exercícios não muda.
- [ ] Smoke por arquivo: uma aula do arquivo abre e renderiza.
- [ ] Smoke por arquivo: um exercício do arquivo responde ao clique.
- [ ] Registre contagens antes e depois por arquivo.
- [ ] Pare se contagem mudar sem explicação.
- [ ] Não aceite “deve ter sido o encoding” como explicação de contagem.

### Bloco 5G — Varredura final e prova negativa

- [ ] Revarra `index.html` ao final.
- [ ] Revarra `js/app.js` ao final.
- [ ] Revarra `js/storage.js` ao final.
- [ ] Revarra todos os `js/data-*.js` ao final.
- [ ] Revarra todos os CSS ao final.
- [ ] Revarra `js/forge16-ui.js` ao final.
- [ ] Exija zero mojibake em todo o escopo.
- [ ] Imprima a lista de arquivos varridos.
- [ ] Imprima a contagem final por arquivo.
- [ ] Imprima o total final.
- [ ] Faça o comando sair com erro se o total for maior que zero.
- [ ] Rode o teste negativo em cópia temporária quebrada.
- [ ] Prove que o scan detecta a cópia quebrada.
- [ ] Apague a cópia temporária.
- [ ] Rode `git diff` e revise linha a linha.
- [ ] Confirme que nenhum identificador mudou.
- [ ] Confirme que nenhuma chave mudou.
- [ ] Confirme que nenhuma rota mudou.
- [ ] Confirme que nenhuma URL mudou.
- [ ] Confirme que nenhum `id` mudou.
- [ ] Confirme que nenhuma classe mudou.
- [ ] Confirme que nenhum seletor mudou.
- [ ] Se algo dessa lista mudou, reverta só esse trecho e recomece o bloco.
- [ ] Não “aceite” mudança estrutural como efeito colateral de acento.

## 5.9. Smoke mínimo após cada bloco

- [ ] Descubra os scripts de smoke já existentes no repositório. Não invente nome de comando de smoke.
- [ ] Registre o comando real executado. Registre a saída resumida do comando real.
- [ ] Registre o código de saída do comando real. Se não houver smoke existente para o bloco, monte verificação mínima descartável.
- [ ] Verificação mínima: sintaxe válida dos JS tocados. Verificação mínima: scan de mojibake do bloco igual a zero.
- [ ] Verificação mínima: diff do bloco revisado. Verificação mínima: página ou tela do bloco abre.
- [ ] Verificação mínima: console sem erro novo causado pelo bloco. Verificação mínima: contadores continuam 13/563/5.630/233/24 após carga completa.
- [ ] Verificação mínima: progresso salvo continua legível. Não declare smoke verde sem ter executado.
- [ ] Não copie resultado de smoke de rodada anterior. Não esconda smoke vermelho atrás de smoke verde posterior sem explicar a causa.

## 5.10. Aceite do §5

- [ ] Scan zero em `index.html`.
- [ ] Scan zero em `js/app.js`.
- [ ] Scan zero em `js/storage.js`.
- [ ] Scan zero em todos os `js/data-*.js`.
- [ ] Scan zero em todos os CSS.
- [ ] Scan zero em `js/forge16-ui.js`.
- [ ] `Números` aparece correto na UI.
- [ ] `Concluída` aparece correto na UI.
- [ ] `Revisão` aparece correto na UI.
- [ ] Nenhum identificador foi alterado.
- [ ] Nenhuma chave `forge.study.*` foi alterada.
- [ ] Nenhuma rota foi alterada.
- [ ] Nenhuma URL foi alterada.
- [ ] Causa raiz de encoding foi investigada e registrada.
- [ ] Prevenção de regressão foi registrada.
- [ ] Smoke verde após cada bloco.
- [ ] Diff revisado linha a linha.
- [ ] Falsos positivos listados com motivo.
- [ ] Proibidos não corrigidos listados com motivo, se existirem.
- [ ] Evidências anexadas ao relatório da rodada.

---

# §6. ANTI-FLASH DE CONTADOR

## 6.1. Objetivo fechado do §6

- [ ] Elimine o flash de contador errado na abertura. Mostre 13 já no primeiro paint do total de matérias.
- [ ] Mostre 563 já no primeiro paint do total de aulas. Mostre 5.630 já no primeiro paint do total de exercícios.
- [ ] Nunca mostre 0 como total provisório. Nunca mostre 244 como total provisório de aulas.
- [ ] Nunca mostre total parcial como se fosse total final. Use fallback canônico apenas como primeiro paint correto.
- [ ] Substitua o fallback pelo valor calculado assim que os dados carregarem. Prove por script que o primeiro valor exibido já é o canônico.
- [ ] Prove por checklist visual que não há flash perceptível. Prove que `refreshDashboardCounts` mantém o valor correto após carga.
- [ ] Prove que recarregar a página não reintroduz flash. Prove que voltar para o dashboard não reintroduz flash.
- [ ] Prove que cache de service worker não reintroduz flash. Não esconda o problema atrasando a pintura da tela inteira.
- [ ] Não esconda o problema com tela de loading longa. Resolva o número certo cedo, sem punir a abertura do app.

## 6.2. Estado local que deve ser verificado, não refeito às cegas

- [ ] Localize `getForgeCounts` em `js/app.js`. Confirme o fallback canônico 13/563/5.630 já presente localmente.
- [ ] Localize o card de números que usa `counts.*`. Confirme que o card não usa mais total parcial hardcoded antigo.
- [ ] Confirme que não restou `0/244` em HTML estático. Confirme que não restou `0` como placeholder de total.
- [ ] Confirme que não restou total antigo em texto estático. Procure outros lugares que exibam total de matérias.
- [ ] Procure outros lugares que exibam total de aulas. Procure outros lugares que exibam total de exercícios.
- [ ] Procure outros lugares que exibam total de resumos. Procure outros lugares que exibam total de livros/PDFs.
- [ ] Liste cada lugar encontrado com arquivo e linha. Classifique cada lugar como primeiro paint ou pós-carga.
- [ ] Corrija lugar de primeiro paint que ainda mostre valor errado. Não crie segundo fallback divergente.
- [ ] Centralize o fallback canônico em um único ponto. Documente no código, em comentário curto, por que o fallback existe.
- [ ] Documente no código que o fallback deve bater com a contagem real. Faça o smoke falhar se fallback e contagem real divergirem.
- [ ] Não espalhe `13`, `563` e `5630` soltos pela UI. Não confunda total canônico com progresso do aluno.
- [ ] Progresso do aluno pode começar em zero legitimamente. Total da plataforma nunca pode começar em zero na exibição.
- [ ] Separe visualmente “total da plataforma” de “seu progresso”. Não mostre `0/563` se o zero for progresso ainda não carregado.
- [ ] Nesse caso, mostre skeleton ou `—` no progresso, não zero falso. Mostre o total certo mesmo enquanto o progresso carrega.

## 6.3. Regras de primeiro paint

- [ ] Defina primeiro paint como o primeiro frame visível do dashboard. Exija 13 nesse frame para matérias.
- [ ] Exija 563 nesse frame para aulas. Exija 5.630 nesse frame para exercícios.
- [ ] Aceite `5630` sem separador apenas se o padrão visual do app for sem separador. Mantenha o mesmo padrão de separador em toda a tela.
- [ ] Não misture `5.630` em um card e `5630` em outro sem motivo. Se resumos aparecerem no primeiro paint, exija 233.
- [ ] Se livros/PDFs aparecerem no primeiro paint, exija 24. Se algum total ainda não puder ser afirmado, mostre `—`.
- [ ] Se algum total ainda não puder ser afirmado, mostre skeleton discreto. Nunca mostre número inventado diferente do canônico.
- [ ] Nunca mostre número parcial de carregamento diferido. Skeleton deve ter tamanho próximo do número final.
- [ ] Skeleton não deve empurrar o layout ao ser substituído. `—` não deve ser lido como erro pelo aluno.
- [ ] Acompanhe `—` de estado de carregamento acessível, se ele durar. Prefira número canônico correto a skeleton quando o total é conhecido.
- [ ] Use skeleton para progresso pessoal, não para total conhecido. Evite animação chamativa no skeleton.
- [ ] Respeite `prefers-reduced-motion` se houver animação. Não pisque o card inteiro para trocar o número.
- [ ] Não mude largura do card ao trocar fallback por valor calculado. Não mude altura do card ao trocar fallback por valor calculado.
- [ ] Mantenha fonte suave e estável durante a troca. A troca de fallback para calculado deve ser invisível quando os valores batem.

## 6.4. `getForgeCounts` e `refreshDashboardCounts`

- [ ] Leia `getForgeCounts` inteira antes de alterar qualquer linha. Leia `refreshDashboardCounts` inteira antes de alterar qualquer linha.
- [ ] Mapeie quem chama `getForgeCounts`. Mapeie quem chama `refreshDashboardCounts`.
- [ ] Mapeie quando os dados diferidos terminam de carregar. Mapeie o que acontece se os dados diferidos falharem.
- [ ] Mapeie o que acontece em recarga com cache quente. Mapeie o que acontece em primeira visita sem cache.
- [ ] Garanta que `getForgeCounts` nunca retorne total zero por falta de carga. Garanta que `getForgeCounts` retorne fallback canônico antes da carga completa.
- [ ] Garanta que `getForgeCounts` retorne contagem real após a carga completa. Garanta que fallback e contagem real sejam comparados em smoke.
- [ ] Garanta que divergência entre fallback e real seja erro visível no smoke. Não deixe divergência silenciosa para o aluno descobrir.
- [ ] Garanta que `refreshDashboardCounts` seja chamada após carga completa. Garanta que `refreshDashboardCounts` não sobrescreva com parcial.
- [ ] Garanta que chamada repetida de `refreshDashboardCounts` seja idempotente. Garanta que voltar ao dashboard reaplique o valor correto.
- [ ] Garanta que trocar de aba e voltar não zere contador. Garanta que erro de um arquivo de dados não zere todos os contadores.
- [ ] Nesse erro, mantenha fallback ou `—`, nunca zero falso. Registre erro de carga no console de forma diagnosticável.
- [ ] Não mostre stack trace para o aluno. Não trave a tela inteira por falha de um contador.
- [ ] Preserve percentuais limitados a no máximo 100%. Preserve proteção contra `NaN` em percentual e meta.
- [ ] Não reabra regra de dia local nesta parte. Não reabra regra de XP nesta parte.
- [ ] Não reabra fila de revisão nesta parte. Toque apenas no caminho do contador e do primeiro paint.

## 6.5. Prova por script

- [ ] Escreva ou rode script que observe os contadores desde o início.
- [ ] Não prove anti-flash só olhando o estado final.
- [ ] Capture a sequência de valores exibidos, não só o último.
- [ ] Capture o primeiro valor visível de matérias.
- [ ] Capture o primeiro valor visível de aulas.
- [ ] Capture o primeiro valor visível de exercícios.
- [ ] Capture todos os valores intermediários até estabilizar.
- [ ] Falhe se qualquer valor intermediário for 0 para total.
- [ ] Falhe se qualquer valor intermediário for 244 para aulas.
- [ ] Falhe se qualquer valor intermediário for parcial conhecido.
- [ ] Falhe se o valor final divergir de 13/563/5.630.
- [ ] Registre carimbo de tempo relativo de cada captura.
- [ ] Use observador de mutação no DOM quando houver navegador headless.
- [ ] Use leitura repetida em intervalos curtos quando não houver observador.
- [ ] Declare o método usado e sua limitação.
- [ ] Não declare prova de primeiro paint se o script só leu após carga completa.
- [ ] Rode a prova em contexto limpo, sem progresso prévio.
- [ ] Rode a prova com progresso existente de teste.
- [ ] Rode a prova com cache quente.
- [ ] Rode a prova com cache limpo.
- [ ] Rode a prova com rede lenta simulada, se a ferramenta permitir.
- [ ] Rode a prova recarregando a página três vezes seguidas.
- [ ] Guarde a sequência capturada de cada rodada.
- [ ] Guarde o comando exato de cada rodada.
- [ ] Guarde o código de saída de cada rodada.
- [ ] Se não houver navegador disponível, declare a limitação por escrito.
- [ ] Nesse caso, entregue prova estática mais prova de DOM simulado.
- [ ] Prova estática: HTML inicial já contém ou recebe fallback canônico antes da pintura.
- [ ] Prova estática: nenhum placeholder zero resta no caminho do dashboard.
- [ ] Prova de DOM simulado: `getForgeCounts` antes da carga retorna canônico.
- [ ] Prova de DOM simulado: `getForgeCounts` após a carga retorna real.
- [ ] Prova de DOM simulado: fallback igual ao real.
- [ ] Não transforme limitação de ferramenta em aceite visual.
- [ ] Marque aceite visual como pendente se ele não foi executado.

### 6.5.1. Roteiro mínimo do script de prova

- [ ] Abra o dashboard em contexto limpo.
- [ ] Comece a observar antes de esperar a rede terminar.
- [ ] Leia os três contadores no primeiro frame disponível.
- [ ] Continue lendo até o valor estabilizar por três leituras seguidas.
- [ ] Imprima cada leitura em uma linha.
- [ ] Imprima `PASS` apenas se nenhuma leitura mostrar total errado.
- [ ] Imprima `FAIL` com a leitura ofensora se houver total errado.
- [ ] Saia com código diferente de zero em caso de `FAIL`.
- [ ] Repita após recarga.
- [ ] Repita após navegar para outra tela e voltar ao dashboard.
- [ ] Repita com service worker ativo, quando aplicável.
- [ ] Anexe a saída completa ao relatório.
- [ ] Não anexe só a palavra `PASS`.

## 6.6. Checklist visual do anti-flash

- [ ] Abra o dashboard e observe o primeiro instante sem piscar.
- [ ] Confirme 13 visível desde o primeiro instante.
- [ ] Confirme 563 visível desde o primeiro instante.
- [ ] Confirme 5.630 visível desde o primeiro instante.
- [ ] Confirme ausência de 0 como total.
- [ ] Confirme ausência de 244 como total.
- [ ] Confirme ausência de salto de largura nos cards.
- [ ] Confirme ausência de salto de altura nos cards.
- [ ] Confirme ausência de skeleton piscando sobre número já correto.
- [ ] Confirme que progresso pessoal não mostra zero falso.
- [ ] Confirme que percentual não mostra `NaN%`.
- [ ] Confirme que percentual não passa de 100%.
- [ ] Recarregue com recarga comum e repita a observação.
- [ ] Recarregue com recarga forçada e repita a observação.
- [ ] Feche e reabra a aba e repita a observação.
- [ ] Navegue para uma matéria e volte ao dashboard.
- [ ] Navegue para revisão e volte ao dashboard.
- [ ] Teste em largura de celular.
- [ ] Teste em largura de desktop.
- [ ] Teste com zoom de 100%.
- [ ] Teste com fonte ampliada nas configurações do app, se existir.
- [ ] Teste com alto contraste nas configurações do app, se existir.
- [ ] Capture imagem do primeiro estado estável.
- [ ] Capture vídeo curto ou sequência de frames, se a ferramenta permitir.
- [ ] Nomeie cada captura com cenário e horário.
- [ ] Não use captura antiga como evidência desta rodada.
- [ ] Se não puder capturar, declare e deixe o item pendente.
- [ ] Não marque checklist visual como feito sem ter olhado a tela.

## 6.7. Armadilhas do anti-flash

- [ ] Não “resolva” escondendo os cards até tudo carregar. Não “resolva” com splash screen longa.
- [ ] Não “resolva” atrasando o dashboard inteiro. Não troque flash de número por flash de tela branca.
- [ ] Não deixe HTML estático com número velho e JS corrigindo depois. Não deixe dois lugares calculando total de formas diferentes.
- [ ] Não deixe fallback canônico divergir da contagem real em silêncio. Não atualize conteúdo sem atualizar fallback e smoke juntos.
- [ ] Não trate 233 resumos como 8 por leitura parcial do índice. Não trate carregamento diferido como ausência de conteúdo.
- [ ] Não confunda total com concluídas. Não confunda total com restantes.
- [ ] Não confunda total com meta semanal. Não mostre restante como total no primeiro paint.
- [ ] Não zere contador ao trocar de matéria. Não zere contador ao abrir e fechar modal.
- [ ] Não dependa de `setTimeout` mágico para corrigir número. Prefira evento de carga completa ou chamada explícita de refresh.
- [ ] Se usar temporizador, justifique e prove que ele não cria flash. Remova temporizador desnecessário se o refresh explícito bastar.

## 6.8. Aceite do §6

- [ ] Primeiro paint mostra 13.
- [ ] Primeiro paint mostra 563.
- [ ] Primeiro paint mostra 5.630.
- [ ] Nenhum frame mostra 0 como total.
- [ ] Nenhum frame mostra 244 como total.
- [ ] Nenhum frame mostra parcial como total.
- [ ] Fallback canônico existe em um único ponto.
- [ ] Fallback canônico bate com a contagem real em smoke.
- [ ] `refreshDashboardCounts` mantém valor correto após carga.
- [ ] Recarga não reintroduz flash.
- [ ] Voltar ao dashboard não reintroduz flash.
- [ ] Layout dos cards não salta na troca.
- [ ] Progresso pessoal não mostra zero falso.
- [ ] Script de prova executado com sequência capturada.
- [ ] Checklist visual executado ou pendência declarada sem maquiagem.
- [ ] Evidências anexadas ao relatório da rodada.

---

# §7. MOLDURA TEMPLATE DO APROFUNDAMENTO NAS 13 MATÉRIAS

## 7.1. Objetivo fechado do §7

- [ ] Revise a moldura template do Aprofundamento nas 13 matérias. Mantenha o núcleo específico de cada aula.
- [ ] Remova sensação de texto colado igual em toda aula. Remova reaproveitamento de introdução entre aulas.
- [ ] Remova armadilha fora de contexto entre aulas. Remova exemplo genérico que não ensina o tema da aula.
- [ ] Remova frase de enchimento que só ocupa espaço. Preserve os 9 campos existentes do Aprofundamento.
- [ ] Não invente campo novo nesta parte. Não apague campo existente nesta parte.
- [ ] Não renomeie campo existente nesta parte. Localize o schema real antes de editar qualquer aula.
- [ ] Registre os nomes reais dos 9 campos no relatório. Edite conteúdo, não schema, salvo prova de defeito no schema.
- [ ] Faça cada aula parecer escrita para aquela aula. Faça a abertura nomear o problema específico da aula.
- [ ] Faça o exemplo usar o conceito específico da aula. Faça a armadilha nascer do conceito específico da aula.
- [ ] Faça o checkpoint testar o conceito específico da aula. Não sacrifique precisão técnica para variar texto.
- [ ] Não troque template repetido por sinônimo repetido. Variação boa é especificidade, não enfeite verbal.

## 7.2. Diagnóstico que deve guiar a revisão

- [ ] Parta do diagnóstico já conhecido da auditoria ao vivo. Reconheça que o núcleo do Aprofundamento é específico nas matérias amostradas.
- [ ] Reconheça que a moldura ao redor do núcleo é template repetido. Reconheça o problema mesmo nas matérias geradas por builder.
- [ ] Trate Arquitetura como matéria que exige amostragem reforçada. Trate Assembly como matéria que exige amostragem reforçada.
- [ ] Trate Cybersecurity como matéria que exige amostragem reforçada. Trate IA & LLMs como matéria que exige amostragem reforçada.
- [ ] Reconheça que C reaproveitava texto de introdução. Reconheça que C tinha armadilhas de `malloc`/buffer fora de contexto.
- [ ] Reconheça que `malloc` já foi removido localmente da aula Tipos em C. Verifique essa remoção no diff local.
- [ ] Não reintroduza `malloc` em aula que não trata de alocação. Reconheça Linux como referência mais artesanal de especificidade.
- [ ] Use Linux como régua de qualidade, não como texto para copiar. Não copie frase de Linux para outra matéria.
- [ ] Copie o padrão de especificidade, nunca o texto. Não declare as 13 matérias revisadas por amostrar só três.
- [ ] Não declare aula revisada sem ler abertura, exemplo, armadilha e checkpoint.

## 7.3. As 13 matérias do escopo

- [ ] Revise Linux. Revise C.
- [ ] Revise Matemática. Revise Fundamentos.
- [ ] Revise Engenharia de Software. Revise Arquitetura.
- [ ] Revise Assembly. Revise Sistemas.
- [ ] Revise Redes. Revise Banco de Dados.
- [ ] Revise Segurança. Revise Cybersecurity.
- [ ] Revise IA & LLMs. Confirme os nomes exibidos reais no app antes de relatar.
- [ ] Se o nome exibido divergir da lista, use o nome exibido no relatório. Registre a divergência de nome sem renomear matéria nesta parte.
- [ ] Não crie matéria nova nesta parte. Não funda matérias nesta parte.
- [ ] Não divida matéria nesta parte. Mantenha total de 13 matérias ao final.
- [ ] Mantenha total de 563 aulas ao final. Mantenha total de 5.630 exercícios ao final.

## 7.4. O que é moldura e o que é núcleo

- [ ] Defina moldura como frase que caberia igual em qualquer aula. Defina núcleo como frase que só faz sentido naquela aula.
- [ ] Mantenha título de seção consistente quando ele ajuda a navegar. Consistência de título não é defeito.
- [ ] Defeito é corpo de texto igual com troca só do nome do tema. Defeito é abertura que não diz o que a aula resolve.
- [ ] Defeito é exemplo que não usa o conceito da aula. Defeito é armadilha importada de outro tema.
- [ ] Defeito é checkpoint que testa definição genérica. Defeito é conclusão que repete a introdução.
- [ ] Preserve ordem previsível das seções para não perder o aluno com TDAH. Previsibilidade de estrutura ajuda; repetição de texto atrapalha.
- [ ] Mantenha a estrutura reconhecível. Torne o conteúdo de cada seção intransferível para outra aula.
- [ ] Aplique o teste da troca de título em cada aula amostrada. Troque mentalmente o título pela aula vizinha.
- [ ] Se o texto continuar “certo” sem mudar nada, ele é moldura. Reescreva a moldura até ela quebrar ao trocar o título.
- [ ] Aplique o teste do exemplo removido. Se remover o exemplo não muda o entendimento, o exemplo é decorativo.
- [ ] Substitua exemplo decorativo por exemplo que ensina. Aplique o teste da armadilha transplantada.
- [ ] Se a armadilha cabe em dez aulas, ela está genérica ou fora de contexto. Reescreva a armadilha a partir do erro real daquele conceito.
- [ ] Aplique o teste do checkpoint respondível sem ler a aula. Se dá para responder só com senso comum, o checkpoint está fraco.
- [ ] Reescreva o checkpoint para exigir o conceito da aula.

## 7.5. Critérios de qualidade por campo do Aprofundamento

- [ ] Localize os 9 campos reais e aplique os critérios campo a campo. Abertura: nomeie o problema concreto da aula na primeira frase.
- [ ] Abertura: diga o que o aluno saberá fazer ao final. Abertura: não comece com frase que serve para qualquer matéria.
- [ ] Abertura: não repita a introdução geral da matéria. Abertura: não repita a introdução da aula anterior.
- [ ] Conceito: defina com precisão e sem circularidade. Conceito: diferencie do conceito vizinho mais confundível.
- [ ] Conceito: use o termo técnico correto em português ou inglês consagrado. Intuição: ofereça imagem mental ligada ao conceito, não metáfora solta.
- [ ] Intuição: declare onde a metáfora quebra, se ela puder induzir erro. Exemplo: mostre entrada, processo e saída quando aplicável.
- [ ] Exemplo: use números, código ou cenário do próprio tema. Exemplo: não reutilize o mesmo cenário em aulas diferentes sem mudar o foco.
- [ ] Passo a passo: ordene ações que o aluno pode reproduzir. Passo a passo: nomeie o ponto onde o iniciante costuma travar.
- [ ] Armadilha: descreva erro real, causa e correção. Armadilha: amarre o erro ao conceito da aula.
- [ ] Armadilha: não importe erro de outro capítulo. Armadilha: não cite `malloc` fora de alocação de memória.
- [ ] Armadilha: não cite buffer fora de contexto de buffer. Armadilha: não cite ponteiro fora de contexto de ponteiro.
- [ ] Comparação: compare apenas com alternativa relevante da aula. Comparação: diga critério de escolha, não só diferença.
- [ ] Aplicação: mostre uso real proporcional ao nível da aula. Aplicação: não prometa uso avançado sem base na aula.
- [ ] Checkpoint: faça pergunta que exige aplicar, não só repetir. Checkpoint: inclua resposta ou critério de correção existente no schema.
- [ ] Resumo: feche com a ideia que deve ficar na memória. Resumo: não copie a primeira frase da abertura.
- [ ] Fontes: mantenha fonte existente quando ela sustentar a afirmação. Fontes: não invente fonte nova sem verificar.
- [ ] Fontes: não remova fonte só para encurtar a aula. Se um campo não existir no schema real, não o crie nesta parte.
- [ ] Se um critério não couber em campo existente, registre como observação. Não force critério em campo errado para “cumprir tabela”.

## 7.6. Varredura automática das 563 aulas

- [ ] Rode varredura automática em todas as 563 aulas.
- [ ] Não dependa só de amostragem manual.
- [ ] Extraia abertura de cada aula para análise.
- [ ] Extraia armadilha de cada aula para análise.
- [ ] Extraia exemplo de cada aula para análise.
- [ ] Extraia checkpoint de cada aula para análise.
- [ ] Normalize espaços e pontuação só para comparar, sem gravar normalização.
- [ ] Detecte frases idênticas repetidas entre aulas diferentes.
- [ ] Detecte aberturas idênticas repetidas entre aulas diferentes.
- [ ] Detecte armadilhas idênticas repetidas entre aulas diferentes.
- [ ] Detecte exemplos idênticos repetidos entre aulas diferentes.
- [ ] Detecte checkpoints idênticos repetidos entre aulas diferentes.
- [ ] Detecte placeholder esquecido em qualquer campo.
- [ ] Detecte texto de instrução para gerador vazado no conteúdo.
- [ ] Detecte frase começando com molde genérico repetido.
- [ ] Conte repetições por matéria.
- [ ] Conte repetições entre matérias.
- [ ] Liste as dez frases mais repetidas com contagem.
- [ ] Liste as aulas envolvidas em cada repetição relevante.
- [ ] Trate título de seção repetido como esperado, não como defeito.
- [ ] Trate instrução curta de navegação repetida como esperado, se for UI.
- [ ] Trate corpo de explicação repetido como defeito a corrigir.
- [ ] Use similaridade alta apenas como sinal de investigação.
- [ ] Não reescreva aula só porque um índice mandou.
- [ ] Leia a aula sinalizada antes de editar.
- [ ] Registre limiar usado na varredura.
- [ ] Registre comando ou script usado na varredura.
- [ ] Guarde saída da varredura antes da correção.
- [ ] Guarde saída da varredura depois da correção.
- [ ] Compare antes e depois com o mesmo limiar.
- [ ] Não mude o limiar no meio para fazer o resultado parecer melhor.
- [ ] Se mudar o limiar, rode antes e depois de novo com o novo limiar.

## 7.7. Amostragem manual obrigatória

- [ ] Amostre no mínimo cinco aulas por matéria.
- [ ] Totalize no mínimo 65 aulas lidas manualmente.
- [ ] Inclua a primeira aula de cada matéria.
- [ ] Inclua uma aula do meio de cada matéria.
- [ ] Inclua a última aula de cada matéria.
- [ ] Inclua uma aula sorteada com semente registrada por matéria.
- [ ] Inclua a aula mais sinalizada pela varredura em cada matéria.
- [ ] Registre a semente do sorteio no relatório.
- [ ] Não escolha só aula bonita para amostrar.
- [ ] Inclua obrigatoriamente a aula Tipos em C.
- [ ] Confirme ausência de `malloc` fora de contexto em Tipos em C.
- [ ] Inclua aula de alocação em C para confirmar `malloc` no lugar certo.
- [ ] Inclua pelo menos duas aulas builder de Arquitetura além do mínimo.
- [ ] Inclua pelo menos duas aulas builder de Assembly além do mínimo.
- [ ] Inclua pelo menos duas aulas builder de Cybersecurity além do mínimo.
- [ ] Inclua pelo menos duas aulas builder de IA & LLMs além do mínimo.
- [ ] Inclua pelo menos duas aulas de Linux como referência de qualidade.
- [ ] Leia abertura, exemplo, armadilha e checkpoint de cada amostrada.
- [ ] Aplique o teste da troca de título em cada amostrada.
- [ ] Aplique o teste da armadilha transplantada em cada amostrada.
- [ ] Registre veredito por aula amostrada: manter, ajustar moldura ou reescrever trecho.
- [ ] Registre motivo curto de cada veredito.
- [ ] Não use veredito genérico igual para todas as aulas.
- [ ] Se uma matéria falhar na amostragem, amplie a amostra dela.
- [ ] Amplie para dez aulas na matéria que falhar.
- [ ] Se a falha for sistêmica, corrija o gerador ou a moldura na fonte.
- [ ] Não corrija aula a aula um defeito que nasce no builder.
- [ ] Localize o builder responsável antes de edição em massa de conteúdo.
- [ ] Corrija a fonte e regenere apenas se a regeneração for segura e provada.
- [ ] Se regenerar, prove que núcleo específico não foi perdido.
- [ ] Se regenerar, prove contagens 13/563/5.630/233/24 ao final.
- [ ] Se não regenerar, edite o dado final com diff revisável.
- [ ] Declare qual caminho foi usado em cada matéria.

## 7.8. Correção da moldura sem destruir o núcleo

- [ ] Preserve fato técnico correto já presente. Preserve exemplo específico já presente.
- [ ] Preserve armadilha específica já presente. Preserve checkpoint específico já presente.
- [ ] Reescreva só a frase de moldura identificada. Reescreva abertura genérica com problema concreto da aula.
- [ ] Reescreva transição genérica com ligação real entre conceitos. Reescreva conclusão genérica com ideia memorável da aula.
- [ ] Substitua armadilha fora de contexto por erro do próprio tema. Substitua exemplo decorativo por exemplo que ensina o tema.
- [ ] Não alongue a aula só para parecer profunda. Não encurte a aula removendo núcleo específico.
- [ ] Mantenha leitura escaneável para aluno com TDAH. Prefira frases curtas quando o conceito permitir.
- [ ] Prefira um exemplo forte a três exemplos fracos. Nomeie o conceito no exemplo, não só no título.
- [ ] Evite começar toda abertura com a mesma estrutura sintática. Evite terminar toda aula com a mesma frase de incentivo.
- [ ] Evite “nesta aula você vai aprender” repetido sem especificidade. Se usar essa estrutura, complete com habilidade concreta e verificável.
- [ ] Evite “é muito importante” sem dizer por que importa. Troque importância vaga por consequência concreta.
- [ ] Evite “no mundo real” sem cenário real nomeado. Nomeie o cenário ou remova a frase.
- [ ] Evite “basicamente” como muleta repetida. Evite “simplesmente” quando o passo não é simples.
- [ ] Não infantilize o aluno ao simplificar. Não use jargão sem definir na primeira ocorrência da aula.
- [ ] Mantenha português correto, com acento, após o §5. Revarra mojibake em todo arquivo de dados editado no §7.
- [ ] Rode smoke de sintaxe após editar cada arquivo de dados. Rode contagem após editar cada matéria.
- [ ] Pare se contagem de aulas ou exercícios mudar. Registre diff por matéria, não só diff total.

## 7.9. Critérios por matéria

| Matéria | Foco obrigatório da revisão | Armadilha que não pode ser transplantada |
|---|---|---|
| Linux | Comando, saída e permissão só quando forem o tema; usar como régua de especificidade, sem copiar frase para outra matéria | Permissão em aula que não trata de permissão |
| C | Abertura sem intro reaproveitada; Tipos sem `malloc`; alocação com `malloc` no contexto certo | `malloc`, buffer ou ponteiro fora do tema |
| Matemática | Exemplo com número, verificação do resultado e erro algébrico/conceitual da aula | Mesmo enunciado só trocando o valor |
| Fundamentos | Conceito abstrato com exemplo concreto e diferença para o conceito vizinho confundível | Definição de dicionário sem decisão prática |
| Engenharia de Software | Artefato concreto (critério, caso de teste, registro) proporcional ao problema | Cerimônia pesada sem justificativa em aula introdutória |
| Arquitetura | Amostragem reforçada (builder); componente do tema e trade-off nomeado | Mesma justificativa de cache/fila/banco em toda aula |
| Assembly | Amostragem reforçada (builder); registrador/instrução da aula, estado antes e depois | Pilha em aula que não usa pilha |
| Sistemas | Processo/thread/memória/arquivo do tema, com estado ou linha do tempo quando dinâmico | Concorrência em aula sem concorrência |
| Redes | Protocolo/camada do tema; pacote, porta, endereço ou handshake conforme a aula | DNS em aula de transporte sem ligação |
| Banco de Dados | Tabela/chave/consulta do tema; resultado ou efeito da escrita quando aplicável | Mesmo esquema em toda aula sem mudar o problema |
| Segurança | Ameaça com vetor concreto e defesa amarrada a esse vetor | Medo genérico sem vetor; ataque fora do escopo defensivo |
| Cybersecurity | Amostragem reforçada (builder); defesa, laboratório autorizado e evidência | Mesmo cenário de invasão em toda aula |
| IA & LLMs | Amostragem reforçada (builder); modelo/token/contexto/avaliação do tema, com entrada e saída | Promessa genérica sobre IA repetida |

- [ ] Aplique o foco da linha correspondente em cada aula amostrada da matéria. Registre no relatório qualquer critério que não coube no schema real, sem forçar campo errado.

## 7.10. Tabela de evidência por matéria

Preencha uma linha por matéria.
Não deixe célula vazia sem escrever `não executado` e o motivo.
Não copie o mesmo veredito para matérias diferentes sem leitura própria.

| Matéria | Aulas varridas | Amostradas | Repetições antes | Repetições depois | Moldura corrigida | Núcleo preservado | Smoke |
|---|---:|---:|---:|---:|---|---|---|
| Linux |  |  |  |  |  |  |  |
| C |  |  |  |  |  |  |  |
| Matemática |  |  |  |  |  |  |  |
| Fundamentos |  |  |  |  |  |  |  |
| Engenharia de Software |  |  |  |  |  |  |  |
| Arquitetura |  |  |  |  |  |  |  |
| Assembly |  |  |  |  |  |  |  |
| Sistemas |  |  |  |  |  |  |  |
| Redes |  |  |  |  |  |  |  |
| Banco de Dados |  |  |  |  |  |  |  |
| Segurança |  |  |  |  |  |  |  |
| Cybersecurity |  |  |  |  |  |  |  |
| IA & LLMs |  |  |  |  |  |  |  |

- [ ] Some as aulas varridas e confira 563.
- [ ] Some as aulas amostradas e confira no mínimo 65.
- [ ] Confira amostragem extra das matérias builder.
- [ ] Confira inclusão obrigatória de Tipos em C.
- [ ] Anexe lista das aulas amostradas por matéria.
- [ ] Anexe veredito curto por aula amostrada.
- [ ] Anexe antes e depois de pelo menos uma moldura corrigida por matéria.
- [ ] Se uma matéria não precisou de correção, prove com amostra e varredura.
- [ ] Não declare “sem correção necessária” só por impressão.

## 7.11. Aceite do §7

- [ ] Varredura automática executada nas 563 aulas.
- [ ] Amostragem manual mínima de 65 aulas executada.
- [ ] Amostragem extra builder executada.
- [ ] Tipos em C conferida sem `malloc` fora de contexto.
- [ ] Nenhuma introdução reaproveitada restou nas amostradas.
- [ ] Nenhuma armadilha fora de contexto restou nas amostradas.
- [ ] Repetições de corpo de texto caíram ou foram justificadas uma a uma.
- [ ] Núcleo específico preservado nas aulas editadas.
- [ ] Os 9 campos existentes foram preservados.
- [ ] Nenhum campo foi renomeado.
- [ ] Nenhuma aula foi removida.
- [ ] Nenhum exercício foi removido.
- [ ] Contadores finais batem 13/563/5.630/233/24.
- [ ] Mojibake continua zero nos arquivos editados.
- [ ] Smoke verde por arquivo de dados editado.
- [ ] Tabela por matéria preenchida com evidência.
- [ ] Limitações declaradas sem maquiagem.

---

# FECHAMENTO DA PARTE 2

## 8.1. Ordem de execução resumida

- [ ] Execute o inventário do §5. Execute os blocos do §5 um por vez.
- [ ] Rode smoke após cada bloco do §5. Feche o scan zero do §5.
- [ ] Verifique o estado local do §6. Prove o anti-flash por script no §6.
- [ ] Execute o checklist visual do §6 ou declare pendência. Rode a varredura das 563 aulas no §7.
- [ ] Execute a amostragem manual do §7. Corrija a moldura no §7 sem destruir núcleo.
- [ ] Revarra mojibake depois do §7. Reprove contadores depois do §7.
- [ ] Monte o relatório final desta parte. Não avance para integração com aceite vermelho escondido.

## 8.2. Condições de parada

- [ ] Pare se correção de mojibake exigir tocar identificador. Pare se correção de mojibake exigir tocar chave `forge.study.*`.
- [ ] Pare se correção de mojibake exigir tocar rota ou URL. Pare se contagem de aulas mudar sem explicação.
- [ ] Pare se contagem de exercícios mudar sem explicação. Pare se fallback canônico divergir da contagem real.
- [ ] Pare se progresso de teste não recarregar após bloco de storage. Pare se smoke ficar vermelho e a causa não for isolada.
- [ ] Pare se regeneração de conteúdo apagar núcleo específico. Ao parar, registre arquivo, linha, comando e saída.
- [ ] Ao parar, preserve o worktree como está para auditoria. Ao parar, não faça commit de estado quebrado.
- [ ] Ao parar, não faça push de estado quebrado. Ao parar, não faça bump de service worker de estado quebrado.
- [ ] Continue apenas nos blocos seguros e independentes, se existirem. Declare claramente o que ficou bloqueado e o que foi concluído.

## 8.3. Relatório obrigatório desta parte

Entregue o relatório nesta ordem.
Não entregue só resumo bonito.
Não omita item vermelho.
Não omita limitação de ferramenta.

### Relatório — §5 Mojibake

- [ ] Estado inicial do worktree. Arquivos varridos, um por um.
- [ ] Contagem de mojibake antes, por arquivo. Contagem de mojibake depois, por arquivo.
- [ ] Comando de scan usado. Saída final do scan com total zero.
- [ ] Teste negativo do scan em cópia temporária. Causa raiz de encoding investigada.
- [ ] Prevenção de regressão registrada. Blocos executados e smoke de cada bloco.
- [ ] Confirmação de nenhum identificador alterado. Confirmação de nenhuma chave alterada.
- [ ] Confirmação de nenhuma rota alterada. Confirmação de nenhuma URL alterada.
- [ ] Falsos positivos e proibidos, se existirem.

### Relatório — §6 Anti-flash

- [ ] Lugares que exibem totais, com arquivo e linha. Ponto único do fallback canônico.
- [ ] Prova de fallback igual à contagem real. Sequência de valores capturada por script.
- [ ] Cenários executados: contexto limpo, cache quente, recarga e retorno. Checklist visual executado, item a item.
- [ ] Capturas nomeadas por cenário, se existirem. Limitação de navegador ou captura, se existir.
- [ ] Confirmação de nenhum frame com 0 ou 244 como total.

### Relatório — §7 Aprofundamento

- [ ] Nomes reais dos 9 campos encontrados. Comando ou script de varredura das 563 aulas.
- [ ] Repetições antes e depois, com mesmo limiar. Lista de aulas amostradas por matéria.
- [ ] Semente do sorteio da amostragem. Veredito curto por aula amostrada.
- [ ] Antes e depois de moldura corrigida por matéria. Confirmação de núcleo específico preservado.
- [ ] Confirmação de Tipos em C sem `malloc` fora de contexto. Tabela das 13 matérias preenchida.
- [ ] Contadores finais 13/563/5.630/233/24.

### Relatório — Estado final do worktree

- [ ] `git status --short` final. `git diff --stat` final.
- [ ] Separação entre diff pré-existente e diff desta parte. Lista de arquivos tocados nesta parte.
- [ ] Confirmação de que `forge.study.*` não foi alterado. Confirmação de que não houve commit nesta parte.
- [ ] Confirmação de que não houve push nesta parte. Confirmação de que não houve bump de service worker nesta parte.
- [ ] Pendências reais para a fase de integração. Riscos restantes, nomeados um a um.

## 8.4. Critério final da Parte 2

- [ ] Considere a Parte 2 fechada somente com §5, §6 e §7 aceitos. Não feche a Parte 2 com scan de mojibake maior que zero.
- [ ] Não feche a Parte 2 com flash de contador provado ou suspeito sem prova. Não feche a Parte 2 com amostragem de Aprofundamento incompleta.
- [ ] Não feche a Parte 2 com contadores divergentes. Não feche a Parte 2 com progresso em risco.
- [ ] Feche a Parte 2 apenas com evidência reproduzível. Entregue o relatório completo para a fase de integração.
- [ ] Deixe o próximo passo óbvio para quem for integrar, commitar e publicar.

> Fim da Parte 2.
> Não execute a fase de integração a partir desta parte isolada.
> Aguarde o prompt completo montado ou a instrução explícita de integração.
# PARTE 3 — PLATAFORMA CLEAN COMPLETA (§8) + ESTUDO QUE DOMINA (§9)

> **Leia esta parte inteira antes de tocar em qualquer arquivo.**
> Esta parte NÃO manda reimplementar a plataforma. Ela manda **auditar o que já existe,
> corrigir somente gap real comprovado, provar com smoke e deixar evidência**.
> Quem reescrever nav, busca, tipografia, revisão ou XP do zero sem provar gap
> estará destruindo trabalho fechado e reprovando nesta missão.

---

## 0. ESTADO REAL DE PARTIDA — NÃO NEGOCIE COM ELE

- [ ] Parta deste estado, datado de 2026-12-20, e confirme-o no repo antes de agir:
  - Conteúdo: **563/563 aulas aprofundadas** nas 13 matérias. Não reabra conteúdo aqui.
  - Service Worker ao vivo: **`forge-v120`**. Todo bump parte daí, nunca de versão antiga.
  - Contadores verdadeiros: **13 trilhas / 563 aulas / 5.630 exercícios / 233 resumos / 24 livros**.
  - Se qualquer tela mostrar número diferente disso, trate como bug, não como opinião.
- [ ] Reconheça o que o loop já relatou existir no código — e **verifique, não presuma**:
  - Navegação com **8 grupos colapsáveis + bottom-nav** (mobile).
  - **Trilhas separadas por matéria**, cada matéria na sua área.
  - **Busca global com Ctrl/Cmd+K**.
  - Tipografia **Inter / Source Sans**, ajuste **A- / A / A+** e **alto contraste persistidos**.
  - **ARIA estrutural** (landmarks, labels, roles) já aplicada em parte da UI.
  - **Manifest + Service Worker** com cache-first / stale-while-revalidate.
  - **Fila de revisão** via `getReviewQueue` (cards + erros + revisões de aula).
  - **XP, streak, timer e plano do dia** já implementados.
  - **Labs e projetos com handlers reais** (não só botões decorativos, segundo o relato).
- [ ] Reconheça o que **NÃO foi medido** e portanto **não pode ser afirmado**:
  - **Contraste AA** — nunca medido par a par. Não declare AA sem medição.
  - **Performance** — sem Lighthouse/Web Vitals reais registrados. Não declare rápido sem número.
  - **Offline real** — SW existe, mas ninguém provou abrir e estudar sem rede.
  - **Visual em navegador real** — screenshot, overflow, console limpo: não comprovados.
- [ ] Respeite as fronteiras duras desta parte:
  - **`forge.study.*` é intocável**: formato, significado e chaves existentes não mudam.
  - Chave nova só **aditiva**, documentada, com fallback se ausente ou corrompida.
  - **Worktree sujo pré-existente fica fora dos commits**: não commite o que não é seu.
  - Antes de cada commit, rode `git status` e liste o que entra e o que fica de fora.
  - Nunca use `git add .` / `git add -A` nesta missão. Adicione arquivo por arquivo.
- [ ] Tenha o usuário na cabeça em cada decisão:
  - **Joao tem TDAH.** Interface que exige memória, caça ao clique ou leitura densa reprova.
  - **Clean de verdade**: pouca coisa por tela, hierarquia óbvia, zero poluição visual.
  - **Fonte suave**: leitura longa sem cansaço, sem peso excessivo, sem contraste agressivo.
  - **Sem se perder**: em qualquer tela, ele sabe onde está, de onde veio e qual é o próximo passo.
  - **Nível NASA Harvard**: acabamento de plataforma paga de elite, não de projeto escolar.
  - **Um dia vender**: nada de dado fictício, botão morto ou promessa falsa na tela.

### 0.1 Método obrigatório de cada item desta parte

Para **cada** item de §8 e §9, execute nesta ordem, sem pular etapa:

1. **AUDITAR** — leia o código servido e o código do repo; abra a tela; meça. Anote o estado real.
2. **CLASSIFICAR** — marque o item como `OK` (já funciona), `GAP` (falha comprovada) ou `NÃO MEDIDO`.
3. **CORRIGIR SÓ O GAP** — diff mínimo, cirúrgico, sem reescrever o que já passa.
4. **SMOKE** — rode o smoke específico do item + o smoke geral da plataforma.
5. **EVIDÊNCIA** — registre número, screenshot, saída de comando ou passo reproduzível.
6. **COMMIT + PUSH + SW BUMP + PROVA AO VIVO** — só quando houver mudança de código servido.

- [ ] Se o item estiver `OK`, **não toque no código**. Registre a evidência e siga.
- [ ] Se estiver `NÃO MEDIDO`, **meça primeiro**. Medição que passa vira evidência; que falha vira gap.
- [ ] Proibido declarar `OK` por leitura de código sem abrir a tela ou rodar o smoke.
- [ ] Proibido declarar gap por achismo sem reproduzir a falha.
- [ ] Cada correção declara, no relatório final: arquivo, linha/trecho, antes, depois, smoke, evidência.

---

# §8 — PLATAFORMA CLEAN COMPLETA

> Objetivo de §8: a Forge parecer e se comportar como plataforma paga de elite —
> enxuta, separada por matéria, impossível de se perder, suave de ler,
> rápida, acessível de verdade (medido) e utilizável offline (provado).
> Nada aqui autoriza redesenhar por gosto. Só gap comprovado autoriza diff.

### 8.1 Navegação enxuta — 8 grupos colapsáveis + bottom-nav

**Objetivo:** Chegar a qualquer área em no máximo 2 cliques, sem menu infinito nem item duplicado.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Liste todos os itens da nav desktop e da bottom-nav mobile, grupo a grupo.
- [ ] Conte os grupos: confirme se são 8 e se cada grupo colapsa/expande de verdade.
- [ ] Clique em cada item e registre: destino, título da tela, item ativo destacado ou não.
- [ ] Procure item duplicado (mesmo destino em dois lugares com nomes diferentes).
- [ ] Procure item órfão: destino que abre tela vazia, quebrada ou sem título.
- [ ] Teste teclado: Tab percorre a nav em ordem lógica; Enter ativa; foco visível sempre.
- [ ] Teste o estado persistido: grupo aberto continua aberto após reload, se isso for o desenho.
- [ ] Meça quantos itens ficam visíveis sem rolar a nav em 1366×768 e em 390×844.

**Corrigir só o gap real comprovado:**
- [ ] Remova ou renomeie duplicado comprovado; não crie grupo novo sem necessidade provada.
- [ ] Corrija item que não destaca estado ativo ou que leva a tela sem título.
- [ ] Se grupo não colapsa, corrija o handler; não reescreva a nav inteira por isso.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de navegação: percorra programaticamente todos os destinos e exija HTTP/tela válida.
- [ ] Smoke de teclado: foco visível em 100% dos itens focáveis da nav.
- [ ] Screenshot desktop + mobile da nav aberta e fechada.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Todo destino da nav abre tela com título, conteúdo e item ativo correto.
- [ ] Zero item duplicado com nomes diferentes para o mesmo destino.
- [ ] Máximo 2 cliques da home até qualquer matéria, lab, projeto ou revisão.
- [ ] Bottom-nav mobile não cobre conteúdo nem botão de ação da tela.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 8.2 13 matérias separadas — cada uma na sua área

**Objetivo:** Matéria é um lugar, não uma lista misturada: entrar, ver trilha, progresso e continuar.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Abra as 13 matérias uma a uma e registre: nome, nº de aulas, progresso, última aula.
- [ ] Confira a soma: as 13 matérias somam 563 aulas, sem sobra nem falta.
- [ ] Verifique se aula de uma matéria vaza para a trilha de outra (busca, recomendação, revisão).
- [ ] Confirme que cada matéria tem identidade visual própria sem virar carnaval de cores.
- [ ] Verifique ordenação das aulas dentro da trilha: pré-requisito antes de dependente.
- [ ] Confira estado de aula: não iniciada / em andamento / concluída, distinto sem depender só de cor.
- [ ] Teste entrar na matéria, abrir aula, voltar: o retorno cai na mesma matéria, na mesma posição.

**Corrigir só o gap real comprovado:**
- [ ] Corrija vazamento entre matérias e contagem divergente na origem (fonte única de contagem).
- [ ] Não crie página nova de matéria se a existente só precisa de correção pontual.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de contagem: script soma aulas por matéria e exige total 563 e 13 matérias.
- [ ] Smoke de navegação por matéria: abrir 1 aula de cada matéria sem erro de console.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] 13 matérias acessíveis, separadas, somando 563 aulas na tela e no script.
- [ ] Progresso por matéria bate com o progresso global (sem dupla contagem).
- [ ] Voltar de uma aula nunca joga o usuário para a home ou para outra matéria.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 8.3 Onde-estou — orientação permanente (anti-perder-se)

**Objetivo:** Em qualquer tela: onde estou, de onde vim, para onde vou. Sem pensar.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Em cada tipo de tela (home, matéria, aula, lab, projeto, revisão, busca), anote:
- [ ]   - Título da tela visível sem rolar? Breadcrumb ou caminho equivalente presente?
- [ ]   - Item ativo na nav correspondente à tela atual?
- [ ]   - Botão/link de voltar claro, com destino previsível?
- [ ]   - Próximo passo óbvio (continuar, próxima aula, revisar) sem caçar botão?
- [ ] Teste deep-link: recarregar dentro de uma aula mantém a aula (hash/rota persistente).
- [ ] Teste compartilhar/copiar URL de uma aula e abrir em aba limpa: cai na mesma aula.
- [ ] Verifique se trocar de matéria no meio de uma aula pede confirmação ou perde progresso.

**Corrigir só o gap real comprovado:**
- [ ] Adicione breadcrumb/caminho só onde estiver ausente; reaproveite o padrão existente.
- [ ] Se reload dentro da aula volta para a home, corrija a rota/hash — isso é gap grave.
- [ ] Não invente um segundo sistema de navegação paralelo ao existente.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de rota: abrir 13 aulas (1/matéria) por URL direta em contexto limpo.
- [ ] Smoke de reload: reload em aula, lab e revisão mantém tela e progresso.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Nenhuma tela sem título + caminho + item ativo coerentes.
- [ ] URL de aula é compartilhável e sobrevive a reload e a aba nova.
- [ ] Usuário novo entende onde está em menos de 3 segundos em qualquer tela.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 8.4 Busca global Ctrl/Cmd+K — achar qualquer coisa em segundos

**Objetivo:** Buscar aula, matéria, lab, projeto e resumo pelo nome, com teclado, sem sair do fluxo.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Abra a busca com Ctrl+K e com Cmd+K (emule ambos) e com clique no campo/botão.
- [ ] Busque termos reais: uma aula de cada matéria, um lab, um projeto, um resumo.
- [ ] Busque com acento e sem acento (`função` vs `funcao`): resultado deve ser o mesmo.
- [ ] Busque termo inexistente: estado vazio educado, com sugestão, sem tela morta.
- [ ] Navegue só com teclado: ↑/↓ move, Enter abre, Esc fecha e devolve o foco.
- [ ] Meça o tempo entre digitar e ver resultado em base completa (563 aulas carregadas).
- [ ] Verifique se resultado mostra contexto: matéria + tipo (aula/lab/projeto/resumo).
- [ ] Confira se busca encontra também pelo conteúdo/título alternativo, se isso for promessa da UI.

**Corrigir só o gap real comprovado:**
- [ ] Corrija só o que falhar: acento, teclado, foco, contexto ou velocidade comprovada.
- [ ] Não troque a biblioteca/abordagem de busca se o gap for de índice ou de normalização.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de busca: 13 consultas (1/matéria) retornam a aula certa no topo ou no top-3.
- [ ] Smoke de teclado completo sem mouse, do abrir ao abrir resultado.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Ctrl/Cmd+K abre em qualquer tela; Esc fecha devolvendo foco ao lugar certo.
- [ ] Busca sem acento encontra o mesmo que com acento.
- [ ] Resultado sempre diz de que matéria e de que tipo é cada item.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 8.5 Tipografia suave + ajuste persistido (A- / A / A+ e alto contraste)

**Objetivo:** Ler por horas sem cansaço; ajustar uma vez e nunca mais pensar nisso.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Confirme as fontes servidas (Inter / Source Sans) e se carregam sem FOUT agressivo.
- [ ] Meça a aula padrão: largura de linha (alvo ~65–75ch), line-height (~1.7), tamanho base.
- [ ] Teste A-, A e A+: cada passo muda de forma perceptível e não quebra layout.
- [ ] Recarregue e feche/abra o navegador: ajuste de fonte persiste (chave aditiva documentada).
- [ ] Teste alto contraste ligado/desligado em: aula, código, tabela, botão, link, foco.
- [ ] Verifique código/monoespaçada: legível, sem estourar a largura, com rolagem própria se preciso.
- [ ] Procure texto pequeno demais (<12px) em qualquer tela de estudo e liste onde.
- [ ] Procure peso de fonte excessivo em corpo de texto (tudo bold = nada é destaque).

**Corrigir só o gap real comprovado:**
- [ ] Ajuste escala/line-height/largura só onde a medição reprovar; não troque a família sem prova.
- [ ] Se persistência falhar, corrija a gravação aditiva — sem tocar em `forge.study.*`.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de persistência: A+ + alto contraste sobrevivem a reload e a contexto novo.
- [ ] Screenshot de aula em A-, A, A+ e alto contraste, desktop e mobile.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Linha de leitura dentro de 65–75ch e line-height ≥1.6 na aula padrão.
- [ ] Ajuste de fonte e contraste persistem e valem para todas as telas de estudo.
- [ ] Nenhum texto de estudo abaixo de 12px; código nunca estoura a tela.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 8.6 Design system único — sem camadas de CSS brigando

**Objetivo:** Uma fonte de verdade visual: tokens, componentes e estados consistentes em tudo.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Liste os arquivos de CSS servidos e a ordem de carregamento; anote duplicações.
- [ ] Procure o mesmo componente (botão, card, badge) com aparências diferentes por tela.
- [ ] Procure cor hardcoded fora dos tokens/variáveis e liste os piores casos.
- [ ] Procure `!important` e seletor que só existe para vencer outro seletor: conte e localize.
- [ ] Verifique estados de componente: hover, foco, ativo, desabilitado, carregando — em tudo.
- [ ] Confira espaçamento: escala consistente (ex.: múltiplos de 4/8) ou números aleatórios?
- [ ] Confira raio de borda, sombra e borda: um padrão ou cada tela inventa o seu?
- [ ] Meça peso total de CSS servido e CSS não usado nas telas principais.

**Corrigir só o gap real comprovado:**
- [ ] Consolide no token/componente existente; apague a regra perdedora, não empilhe outra.
- [ ] Proibido criar `fix.css`, `override.css` ou nova camada para esconder a briga.
- [ ] Refatoração visual ampla só com screenshot antes/depois provando zero regressão.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke visual: screenshot das telas principais antes/depois sem diferença não intencional.
- [ ] Smoke de estados: foco visível em botão, link, card clicável e campo.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Botão primário é idêntico em home, aula, lab, projeto e revisão.
- [ ] Zero camada nova de override criada nesta missão.
- [ ] Tokens são a fonte das cores/espaços das telas principais.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 8.7 Estados vazio / erro / carregando — nenhuma tela morta

**Objetivo:** Toda tela sabe dizer: ainda não tem nada, deu erro (e como sair), estou carregando.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Force estado vazio: usuário novo sem progresso, sem revisão, sem busca, sem favoritos.
- [ ] Force erro: dado corrompido em chave aditiva, rede caída, arquivo de dados falhando.
- [ ] Force carregando: rede lenta (throttling) na primeira abertura e na troca de matéria.
- [ ] Em cada caso anote: mensagem clara? Próxima ação óbvia? Botão de tentar de novo funciona?
- [ ] Procure tela em branco, spinner eterno, `undefined`, `NaN`, `[object Object]` visível.
- [ ] Procure contador piscando valor errado antes de carregar (ex.: 0 ou total parcial).
- [ ] Verifique mojibake: acento quebrado (`?` no lugar de á/ç/õ) em qualquer texto de UI.
- [ ] Confira que erro nunca apaga progresso nem exige limpar o navegador para recuperar.

**Corrigir só o gap real comprovado:**
- [ ] Corrija contador que pisca errado: mostre skeleton/placeholder honesto até a fonte única chegar.
- [ ] Corrija mojibake na origem (encoding do arquivo/fonte), não com replace cosmético na tela.
- [ ] Estado vazio ganha ação primária (começar, buscar, revisar); nunca beco sem saída.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de usuário novo: contexto limpo percorre home/matéria/revisão sem tela morta.
- [ ] Smoke de corrupção: chave aditiva inválida não derruba a plataforma nem o progresso.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Zero tela em branco, zero spinner eterno, zero `NaN`/`undefined` visível.
- [ ] Todo vazio tem próxima ação; todo erro tem saída sem perder progresso.
- [ ] Contadores nunca exibem valor errado, nem por um frame.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 8.8 Responsivo de verdade — celular, tablet e desktop

**Objetivo:** Estudar no celular sem pinçar zoom, sem rolagem horizontal, sem botão inalcançável.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Teste em 360×740, 390×844, 768×1024, 1366×768 e 1920×1080, no mínimo.
- [ ] Em cada largura: rolagem horizontal? Texto cortado? Botão sobreposto? Nav utilizável?
- [ ] Teste aula longa, tabela larga, bloco de código e exercício em cada largura.
- [ ] Meça alvos de toque: mínimo 44×44px em botão, link de nav e alternativa de exercício.
- [ ] Teste orientação paisagem no celular durante uma aula e um lab.
- [ ] Verifique bottom-nav: não cobre ação primária nem o fim do conteúdo (padding inferior).
- [ ] Verifique teclado virtual aberto na busca: campo e resultados continuam visíveis.

**Corrigir só o gap real comprovado:**
- [ ] Corrija overflow na causa (largura fixa, tabela, código), não com `overflow-x:hidden` global cego.
- [ ] Não crie layout mobile separado se o responsivo existente só tem gap pontual.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de overflow: script em 5 larguras exige `scrollWidth <= clientWidth` nas telas-chave.
- [ ] Screenshots das 5 larguras na home, numa aula e na revisão.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Zero rolagem horizontal nas telas-chave nas 5 larguras testadas.
- [ ] Todo alvo de toque principal ≥44×44px no mobile.
- [ ] Aula, código e tabela legíveis no celular sem zoom manual.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 8.9 PWA / offline real — abrir e estudar sem rede

**Objetivo:** Instalar, abrir offline, continuar de onde parou. Provado, não prometido.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Confira manifest: nome, ícones (192/512), `display`, `start_url`, tema — válidos e servidos.
- [ ] Confira o SW `forge-v120`: o que entra em cache, estratégia por tipo de recurso, limpeza de cache velho.
- [ ] Primeira visita online → feche → desligue a rede → abra: a plataforma abre?
- [ ] Offline, abra: home, 1 matéria, 1 aula já visitada, fila de revisão, plano do dia.
- [ ] Offline, responda exercício e conclua etapa: grava local e sobrevive a reabrir offline?
- [ ] Volte online: nada se perde, nada duplica, SW novo (se houver) assume sem tela quebrada.
- [ ] Teste atualização: SW novo não serve HTML velho com JS novo (ou vice-versa) quebrando a tela.
- [ ] Anote o que NÃO funciona offline e se a UI avisa isso com honestidade.

**Corrigir só o gap real comprovado:**
- [ ] Corrija precache/runtime cache só do que a prova offline reprovar.
- [ ] Toda mudança de SW exige bump de versão a partir de `forge-v120` e prova ao vivo.
- [ ] Proibido declarar offline com base só na existência do SW.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke offline automatizado (Playwright/CDP): online → offline → abrir aula → responder → reabrir.
- [ ] Evidência: log do smoke + screenshot offline com a aula aberta.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Plataforma abre offline após primeira visita e permite estudar aula já carregada.
- [ ] Progresso feito offline persiste e não duplica ao voltar online.
- [ ] Atualização de SW nunca deixa tela quebrada para quem já tinha a versão anterior.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 8.10 Acessibilidade medida — AA, teclado, foco e ARIA que funciona

**Objetivo:** Acessível porque foi medido e navegado sem mouse, não porque tem `aria-label` solto.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Meça contraste de todos os pares texto/fundo das telas principais (normal e alto contraste).
- [ ] Liste cada par abaixo de AA (4.5:1 texto normal, 3:1 texto grande/UI) com valor medido.
- [ ] Navegue só com teclado: home → matéria → aula → exercício → revisão, sem mouse.
- [ ] Verifique ordem de Tab, foco visível, skip-link, armadilha de foco em modal/busca.
- [ ] Confira ARIA estrutural existente: landmarks únicos, headings em ordem, labels reais.
- [ ] Confira imagens/ícones: decorativo escondido de leitor de tela; informativo com alt/label.
- [ ] Teste zoom 200%: conteúdo reflui sem rolagem horizontal e sem cortar ação.
- [ ] Teste `prefers-reduced-motion`: animação reduzida/desligada para quem pede.

**Corrigir só o gap real comprovado:**
- [ ] Corrija contraste no token, não tela a tela; remeda o par corrigido e registre o novo valor.
- [ ] Não declare AA geral se restar par reprovado: declare o que passou e liste o que falta.
- [ ] ARIA errada é pior que ARIA ausente: corrija role/label que mente sobre o elemento.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de contraste: script/tabela com par, valor medido e veredito AA por par.
- [ ] Smoke de teclado ponta a ponta sem mouse nas telas-chave.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] 100% dos pares medidos das telas principais ≥ AA, ou exceções listadas com plano.
- [ ] Fluxo principal completo só com teclado, foco sempre visível.
- [ ] Zoom 200% e reduced-motion respeitados sem quebrar layout.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 8.11 Performance medida — rápido com número, não com adjetivo

**Objetivo:** Abrir, trocar de matéria e abrir aula sem espera perceptível, em aparelho comum.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Meça com Lighthouse (ou equivalente) home, matéria e aula: LCP, CLS, INP/TBT, peso total.
- [ ] Meça em rede simulada 4G e em CPU estrangulada, não só na máquina rápida do loop.
- [ ] Liste os maiores arquivos servidos (JS de dados, CSS, fontes) e o que carrega adiado.
- [ ] Verifique carregamento adiado dos dados das 13 matérias: home não espera tudo para pintar.
- [ ] Meça tempo de abrir uma aula já carregada e de trocar de matéria (interação real).
- [ ] Procure layout shift: contador, fonte e card que empurram conteúdo depois de pintar.
- [ ] Confira imagens/fontes: formato, peso, `font-display`, preload só do que é crítico.

**Corrigir só o gap real comprovado:**
- [ ] Otimize só o gargalo medido (arquivo, shift, bloqueio); proibido otimizar por palpite.
- [ ] Não sacrifique conteúdo nem progresso por ponto de Lighthouse.
- [ ] Se adiar carregamento, garanta que contador/busca/revisão esperem a fonte única sem mentir.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de performance: relatório antes/depois com os mesmos cenários e números comparáveis.
- [ ] Evidência: valores de LCP/CLS/INP e peso total por tela medida.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] LCP, CLS e INP registrados para home, matéria e aula em 4G simulado.
- [ ] CLS das telas principais ≤0.1 ou causa do shift identificada e corrigida.
- [ ] Home pinta e responde sem esperar os dados das 13 matérias inteiras.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 8.12 Console limpo e robustez — zero erro escondido

**Objetivo:** Abrir e usar a plataforma inteira sem erro de console, warning grave ou exceção engolida.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Abra cada tipo de tela com console aberto e registre todo erro/warning, com origem.
- [ ] Percorra: home, 13 matérias, aula, exercício, lab, projeto, revisão, busca, configurações.
- [ ] Force reload em cada tela e repita: erro que só aparece no reload também conta.
- [ ] Procure `console.log` de depuração, promessa rejeitada sem tratamento e 404 de recurso.
- [ ] Verifique recursos: fonte, ícone, manifest, SW e dados carregam sem 404 nem MIME errado.
- [ ] Teste com localStorage cheio/indisponível (simulado): a plataforma degrada sem travar?
- [ ] Confira que erro de uma matéria não derruba as outras 12.

**Corrigir só o gap real comprovado:**
- [ ] Corrija a causa do erro; proibido esconder com `try/catch` vazio ou filtro de console.
- [ ] Remova log de depuração que não seja diagnóstico intencional documentado.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de console: script percorre as telas-chave e exige zero erro de console.
- [ ] Evidência: saída do smoke com a lista de telas percorridas.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Zero erro de console nas telas-chave em contexto limpo e após reload.
- [ ] Zero 404 de recurso próprio (fonte, ícone, dado, manifest, SW).
- [ ] Falha isolada nunca derruba a plataforma inteira.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

---

# §9 — ESTUDO QUE DOMINA

> Objetivo de §9: quem estuda na Forge **domina** — aula que ensina, prática que corrige,
> revisão que não deixa esquecer, plano que cabe no dia e progresso que nunca mente.
> XP, streak e timer são instrumentos honestos ou não são nada.
> Lab e projeto são prática real ou saem da vitrine. Nada de botão decorativo,
> nada de dado fictício, nada de recomendação sem motivo.

### 9.1 Aula perfeita — estrutura que ensina sem cansar

**Objetivo:** Abrir a aula e aprender: objetivo claro, leitura suave, exemplo, prática, fechamento.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Abra 1 aula de cada matéria (13 no total) e confira a estrutura completa em cada uma:
- [ ]   - Título, matéria, tempo estimado honesto e objetivo do que será dominado.
- [ ]   - Abertura que conecta com o que já foi visto; nada de começar no meio do nada.
- [ ]   - Corpo em blocos curtos, subtítulos escaneáveis, exemplo concreto antes da abstração.
- [ ]   - Seção de aprofundamento presente e específica da aula (não texto genérico repetido).
- [ ]   - Armadilhas/erros comuns daquela aula, não lista genérica colada em todas.
- [ ]   - Fechamento: resumo do que ficou + ponte para a próxima aula/revisão.
- [ ] Meça leitura: largura de linha, line-height, tamanho e contraste dentro da aula.
- [ ] Verifique código/exemplo: formatado, copiável, sem estourar a tela, com saída quando prometida.
- [ ] Confira progresso da leitura: onde parou fica salvo e retoma no mesmo ponto.

**Corrigir só o gap real comprovado:**
- [ ] Corrija estrutura/renderização onde faltar bloco; conteúdo já fechado não se reescreve aqui.
- [ ] Se aprofundamento for moldura repetida com miolo específico, corrija a moldura, não o miolo.
- [ ] Tempo estimado só muda com base medida (palavras/exercícios), nunca por chute.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de aula: 13 aulas (1/matéria) abrem com todos os blocos e sem erro de console.
- [ ] Screenshot de 1 aula longa desktop + mobile, topo, meio e fechamento.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Toda aula amostrada tem objetivo, corpo, aprofundamento específico e fechamento.
- [ ] Leitura dentro dos limites de §8.5 em desktop e mobile.
- [ ] Sair e voltar retoma a aula no ponto e no estado em que parou.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 9.2 Exercícios dentro da aula — praticar na hora, com feedback que ensina

**Objetivo:** Errar aqui é aprender: feedback imediato, explicação do porquê, nova chance sem punição.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Responda certo e errado em exercícios de tipos diferentes e anote o feedback de cada um.
- [ ] Feedback de erro explica o conceito ou só diz `errado`? Liste onde só diz errado.
- [ ] Verifique se dá para tentar de novo e se a tentativa fica registrada sem travar a aula.
- [ ] Confira se concluir exercício atualiza progresso/XP uma única vez (sem duplicar no reload).
- [ ] Teste exercício sem responder: avançar/concluir não finge que foi feito.
- [ ] Verifique alternativas embaralhadas ou fixas; posição da certa não pode ser previsível sempre.
- [ ] Confira acessibilidade do exercício: teclado, foco, label de cada alternativa, contraste.
- [ ] Meça o total: exercícios por matéria somam 5.630 na fonte única e na tela.

**Corrigir só o gap real comprovado:**
- [ ] Melhore feedback genérico só onde ele não ensinar; não reescreva banco de exercícios aqui.
- [ ] XP/progresso duplicado corrige-se na idempotência, não escondendo o contador.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de exercício: certo, errado, nova tentativa e reload sem duplicar XP/progresso.
- [ ] Smoke de contagem: soma por matéria exige 5.630.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Todo erro recebe explicação útil, não só marcação de errado.
- [ ] Progresso e XP de exercício são idempotentes (reload não conta de novo).
- [ ] Total de exercícios na tela bate com 5.630 da fonte única.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 9.3 Fila de revisão acionável — revisar é um clique, não um relatório

**Objetivo:** A fila mostra o que vence hoje e deixa revisar item a item, reagendando na hora.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Confira a fonte da fila: `getReviewQueue` reúne cards + erros + revisões de aula vencidos/hoje.
- [ ] Compare o contador da fila em todos os lugares onde aparece: mesmo número em toda tela.
- [ ] Abra a revisão e revise item a item: errei / difícil / bom / fácil reagendam de verdade?
- [ ] Após reagendar, o item sai da fila de hoje e a data futura fica gravada e sobrevive a reload.
- [ ] Teste fila vazia: mensagem de conquista + próxima revisão prevista, sem tela morta.
- [ ] Teste fila grande: ordem faz sentido (mais atrasado/errado primeiro) e dá para parar e retomar.
- [ ] Verifique dia local (America/Sao_Paulo): item de hoje não some nem duplica por fuso.
- [ ] Confira que revisar não exige sair da fila para caçar a aula/card original.

**Corrigir só o gap real comprovado:**
- [ ] Corrija divergência de contador na fonte única da fila, não em cada tela.
- [ ] Reagendamento que não persiste é gap grave: corrija a gravação aditiva, sem tocar no formato antigo.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de fila: semear fila conhecida, revisar 1 item com `bom`, exigir fila -1 e data futura gravada.
- [ ] Smoke de persistência: reload mantém fila e reagendamento.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Contador da fila idêntico em painel, adaptativo e tela de revisão.
- [ ] Revisar reagenda, persiste e reduz a fila na hora, sem reload manual.
- [ ] Fila vazia é estado de vitória com próxima data, nunca beco.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 9.4 XP honesto — só ganha quem fez, uma vez, pelo motivo certo

**Objetivo:** XP é prova de estudo, não enfeite: regra clara, sem farm, sem duplicar, sem sumir.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Liste todas as fontes de XP (aula, exercício, revisão, lab, projeto, streak) e valores.
- [ ] Para cada fonte, execute a ação e confira: XP sobe o valor certo, uma única vez.
- [ ] Recarregue, volte e repita a mesma ação concluída: XP não pode subir de novo pelo mesmo feito.
- [ ] Verifique se a UI explica como ganha XP ou se é número mágico sem regra visível.
- [ ] Confira nível/progresso de XP: barra, próximo nível e quanto falta, sem percentual >100%.
- [ ] Teste usuário novo: XP zero, nível inicial e primeira ação que gera XP óbvia.
- [ ] Procure XP concedido por abrir tela, rolar página ou qualquer ação sem estudo.

**Corrigir só o gap real comprovado:**
- [ ] Corrija concessão duplicada ou sem estudo na regra de concessão (idempotência por motivo).
- [ ] Não mude valores de XP já ganhos de forma retroativa que apague progresso do Joao.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de XP: ação nova concede 1×; reload e repetição concedem 0×; total confere.
- [ ] Evidência: antes/depois de XP por fonte testada.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Cada fonte de XP concede uma vez por feito, com valor documentado na UI ou no código.
- [ ] Nenhum XP por ação sem estudo; nenhum percentual acima de 100%.
- [ ] Progresso de XP do usuário existente é preservado integralmente.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 9.5 Streak honesto — dia local, sem punir fuso nem premiar ausência

**Objetivo:** Sequência de dias de estudo real, contada no dia local, compreensível de relance.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Confira a regra: o que conta como dia estudado (aula, exercício, revisão, tempo mínimo?).
- [ ] Verifique o dia usado: local America/Sao_Paulo, não UTC — teste perto da meia-noite simulada.
- [ ] Teste: estudar hoje mantém/sobe streak; não estudar ontem quebra ou congela conforme a regra.
- [ ] Verifique se a UI mostra streak atual, recorde e o que falta para manter hoje.
- [ ] Procure streak que sobe só por abrir a plataforma sem estudar: isso é mentira, corrija.
- [ ] Confira migração de histórico antigo: dias já registrados não somem nem mudam de data.
- [ ] Teste usuário novo e usuário que voltou após pausa longa: mensagem justa, sem culpa tóxica.

**Corrigir só o gap real comprovado:**
- [ ] Corrija contagem por fuso na origem (dia local), preservando histórico já gravado.
- [ ] Não invente congelamento/recuperação de streak se não existir: ou implementa direito ou não promete.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de streak: simular dias (hoje/ontem/ausência) e exigir valores esperados.
- [ ] Smoke de fuso: ação às 23h30 e 00h30 locais cai no dia local correto.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Streak conta estudo real no dia local, com regra visível e histórico preservado.
- [ ] Abrir a plataforma sem estudar não mantém streak.
- [ ] Voltar após pausa é acolhido com próximo passo, não punido visualmente.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 9.6 Timer honesto — tempo de estudo real, pausável, sem inflar estatística

**Objetivo:** Cronômetro que mede estudo, não aba aberta esquecida.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Inicie, pause, retome e encerre o timer; confira o tempo registrado em cada passo.
- [ ] Troque de aba/minimize: o timer continua, pausa ou avisa? O comportamento é o prometido?
- [ ] Recarregue com timer rodando: recupera o tempo ou zera sem avisar?
- [ ] Confira onde o tempo entra: estatística do dia/semana soma o timer uma única vez.
- [ ] Teste sessão longa esquecida: há teto/aviso ou infla a estatística infinitamente?
- [ ] Verifique meta semanal/tempo: percentual correto, sem `NaN`, sem passar de 100%.
- [ ] Confira que timer não bloqueia estudar sem ele: é ferramenta, não pedágio.

**Corrigir só o gap real comprovado:**
- [ ] Corrija dupla contagem ou perda no reload na gravação do tempo, de forma aditiva.
- [ ] Não transforme timer em vigilância: nada de punir pausa ou troca de aba.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de timer: iniciar/pausar/retomar/reload/encerrar com tempos conferidos.
- [ ] Evidência: estatística antes/depois igual ao tempo cronometrado.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Tempo registrado bate com tempo estudado, uma vez, sobrevivendo a reload.
- [ ] Estatística que usa o timer nunca mostra `NaN` nem percentual >100%.
- [ ] Estudar sem timer continua valendo progresso, XP e streak.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 9.7 Plano do dia — acordar sabendo exatamente o que estudar

**Objetivo:** Um plano curto, realista e acionável para hoje, montado do progresso real.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Abra o plano do dia como usuário com progresso e como usuário novo; compare.
- [ ] O plano mistura revisão vencida + aula nova + prática em dose realista para um dia?
- [ ] Cada item do plano é clicável e leva direto à aula/revisão/lab correspondente?
- [ ] Concluir item do plano marca o item, atualiza progresso e não exige recarregar a página.
- [ ] Plano de hoje muda amanhã (dia local) sem apagar o que foi feito hoje?
- [ ] Verifique se o plano respeita matéria em andamento ou joga matéria aleatória sem motivo.
- [ ] Meça o tamanho: plano que exige 6 horas para quem estuda 40 minutos é plano que reprova.
- [ ] Confira estado de plano concluído: vitória clara + opção de continuar se quiser mais.

**Corrigir só o gap real comprovado:**
- [ ] Ajuste a montagem do plano só onde ele for irrealista, aleatório ou não acionável.
- [ ] Não crie um segundo plano paralelo: corrija o existente e a fonte de dados dele.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de plano: gerar, abrir item, concluir, exigir marcação e persistência após reload.
- [ ] Smoke de virada de dia simulada: plano novo sem perder histórico.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Plano do dia é curto, clicável, baseado no progresso real e conclui item a item.
- [ ] Revisão vencida entra no plano antes de conteúdo novo, ou a exceção é explicada.
- [ ] Plano concluído celebra e oferece próximo passo sem obrigar.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 9.8 Recomendação com motivo — nunca `porque sim`

**Objetivo:** Toda sugestão diz por que ela, por que agora, e deixa recusar sem custo.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Liste todos os lugares que recomendam algo (home, matéria, pós-aula, revisão, plano).
- [ ] Para cada recomendação, anote: o que sugere, o motivo exibido e se o motivo é verdade.
- [ ] Teste com perfis: usuário novo, meio de matéria, matéria concluída, muita revisão vencida.
- [ ] Verifique se recomendação respeita pré-requisito: nunca sugere aula avançada sem a base.
- [ ] Confira se dá para ignorar/dispensar e se ela não volta idêntica a cada reload insistindo.
- [ ] Procure recomendação de item já concluído, já revisado hoje ou de matéria não iniciada sem ponte.
- [ ] Verifique linguagem: motivo curto, humano e específico (`você errou X ontem`), não genérico.

**Corrigir só o gap real comprovado:**
- [ ] Corrija motivo genérico ou falso ligando a recomendação ao dado real que a gerou.
- [ ] Não adicione IA fictícia: recomendação é regra transparente sobre progresso real.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de recomendação: 4 perfis semeados geram sugestão esperada com motivo coerente.
- [ ] Evidência: tabela perfil → sugestão → motivo exibido.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Toda recomendação exibida tem motivo específico e verdadeiro.
- [ ] Nenhuma recomendação viola pré-requisito ou repete item já feito hoje.
- [ ] Ignorar recomendação é fácil e respeitado.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 9.9 TDAH na interface — desenho que ajuda a começar, focar e terminar

**Objetivo:** Menos decisão, menos distração, vitória rápida e visível. Em toda tela de estudo.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Conte decisões exigidas antes de começar a estudar a partir da home: alvo, no máximo 1 clique óbvio.
- [ ] Verifique `continuar de onde parei`: existe, está no topo e leva ao ponto exato?
- [ ] Procure distração: animação, badge, contador e aviso competindo com o conteúdo da aula.
- [ ] Verifique fatiamento: aula longa tem marcos de progresso visíveis (blocos, % lido, checkpoints)?
- [ ] Confira recompensa imediata: concluir bloco/exercício/revisão celebra na hora, sem exagero infantil.
- [ ] Teste modo foco, se existir: esconde nav/distração e sai fácil; se não existir, avalie o gap.
- [ ] Verifique lembrete/retomada: voltar após dias mostra onde parou e o próximo passo em 1 frase.
- [ ] Procure texto longo sem respiro, parede de botões e tela com mais de 1 ação primária competindo.

**Corrigir só o gap real comprovado:**
- [ ] Remova ou rebaixe distração comprovada na tela de aula; não adicione gamificação nova por impulso.
- [ ] Uma ação primária por tela de estudo; secundárias visualmente secundárias de verdade.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke TDAH: da home ao estudo em 1 clique; concluir bloco celebra e salva; retomar é exato.
- [ ] Screenshot da aula mostrando hierarquia: conteúdo manda, chrome obedece.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Começar a estudar exige no máximo 1 decisão óbvia a partir da home.
- [ ] Aula mostra progresso em marcos e celebra conclusão sem poluir.
- [ ] Retomar após pausa é imediato e sem precisar lembrar onde estava.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 9.10 Labs sem botão decorativo — executar, errar, ver resultado

**Objetivo:** Lab é prática real: roda, responde, valida e registra. Ou não se chama lab.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Inventarie os labs: total, por matéria, e abra uma amostra de cada matéria que tiver lab.
- [ ] Em cada lab amostrado, execute o fluxo completo: instrução → ação → resultado → validação.
- [ ] Procure botão que não faz nada, handler vazio, `em breve` disfarçado e resultado sempre igual.
- [ ] Force erro no lab (entrada errada/código errado): o feedback ajuda a corrigir ou só reprova?
- [ ] Confira registro: concluir lab marca progresso/XP uma vez e sobrevive a reload.
- [ ] Verifique pré-requisitos e ponte com a aula correspondente (lab órfão sem teoria reprova).
- [ ] Teste lab no mobile: dá para executar ou a UI declara honestamente que pede desktop?
- [ ] Confira segurança: lab roda isolado, sem executar código arbitrário fora do ambiente previsto.

**Corrigir só o gap real comprovado:**
- [ ] Botão morto ganha handler real ou sai da tela; proibido deixar decorativo prometendo função.
- [ ] Não crie lab novo aqui se o gap for consertar o existente; quantidade já fechada não se infla.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de labs: amostra por matéria executa fluxo completo com acerto e com erro tratado.
- [ ] Evidência: lista de labs amostrados, resultado de cada fluxo e registro de progresso.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Zero botão decorativo nos labs amostrados; todo botão faz o que promete.
- [ ] Erro no lab ensina a corrigir; acerto registra progresso uma única vez.
- [ ] Lab declara pré-requisito e conversa com a aula da matéria.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 9.11 Projetos sem dado fictício — construir algo real, passo a passo

**Objetivo:** Projeto é entrega verificável: etapas, critério de pronto e registro honesto do feito.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Inventarie os projetos: total, por matéria, e abra uma amostra de cada matéria que tiver projeto.
- [ ] Em cada projeto amostrado, confira: objetivo, etapas, critério de pronto e o que entregar.
- [ ] Procure dado fictício: número inventado, depoimento falso, `alunos` que não existem, promessa falsa.
- [ ] Marque etapa como feita e desfaça: progresso atualiza, persiste e não duplica XP.
- [ ] Verifique se projeto concluído fica distinguível e se dá para revisitar o que foi feito.
- [ ] Confira dificuldade/tempo estimado: coerentes com as etapas ou chute decorativo?
- [ ] Teste projeto no mobile e com teclado: etapas acionáveis sem mouse e sem zoom.

**Corrigir só o gap real comprovado:**
- [ ] Remova ou corrija dado fictício na origem; plataforma vendável não mente na vitrine.
- [ ] Etapa sem critério de pronto ganha critério verificável ou sai do projeto.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de projetos: amostra por matéria marca/desmarca etapa e persiste após reload.
- [ ] Evidência: lista de projetos amostrados e de qualquer dado fictício removido.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Zero dado fictício nos projetos amostrados e nas telas que os apresentam.
- [ ] Toda etapa tem critério de pronto verificável pelo próprio aluno.
- [ ] Progresso de projeto persiste e concede XP uma única vez por etapa/projeto.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

### 9.12 Progresso que nunca se perde — salvar, exportar, importar, recuperar

**Objetivo:** O progresso do Joao é sagrado: salvar automático honesto e recuperação provada.

**Auditar primeiro (não corrija nada antes de concluir esta lista):**
- [ ] Confirme o salvamento automático: indicador honesto de salvando/salvo/erro, sem mentir.
- [ ] Estude (aula, exercício, revisão), feche a aba sem cerimônia e reabra: tudo continua lá?
- [ ] Exporte o progresso, importe em contexto limpo e confira contadores, XP, streak e fila.
- [ ] Importe arquivo inválido/corrompido: recusa com mensagem clara e não apaga o progresso atual.
- [ ] Simule dado corrompido em chave aditiva: plataforma recupera do backup/fallback sem zerar tudo.
- [ ] Abra em duas abas, estude nas duas e confira se uma não apaga o progresso da outra.
- [ ] Verifique que nenhuma correção desta parte alterou formato/significado de `forge.study.*`.
- [ ] Confira aviso antes de qualquer ação destrutiva (resetar progresso) com confirmação real.

**Corrigir só o gap real comprovado:**
- [ ] Corrija perda/duplicação na gravação aditiva e no merge; nunca reescreva o formato antigo.
- [ ] Indicador de salvo só acende após gravar de verdade; erro de gravação aparece para o usuário.
- [ ] Registre o item como `OK`, `GAP corrigido` ou `NÃO MEDIDO → medido`, com a prova ao lado.
- [ ] Se estiver `OK`, não toque no código deste item. Evidência vale mais que diff.

**Smoke obrigatório:**
- [ ] Smoke de persistência: estudar → fechar → reabrir; exportar → importar em contexto limpo.
- [ ] Smoke de corrupção e de duas abas sem perda de progresso.
- [ ] Rode também o smoke geral da plataforma e exija console limpo nas telas tocadas.

**Aceite (todos verdadeiros, com evidência):**
- [ ] Progresso sobrevive a fechar aba, reload, offline e importação válida.
- [ ] Importação inválida e dado corrompido nunca apagam o progresso existente.
- [ ] `forge.study.*` intacto em formato e significado ao fim desta parte.

**Evidência a entregar:** número medido, screenshot ou saída de comando deste item,
mais a lista de arquivos alterados (ou `nenhum — já estava OK`).

---

## 10. FECHAMENTO DE §8 + §9 — ORDEM, PROVA E RELATÓRIO

### 10.1 Ordem de execução dentro desta parte

- [ ] Execute §8 antes de §9: primeiro a casa limpa e orientada, depois o estudo que domina.
- [ ] Dentro de §8, priorize nesta ordem se houver conflito: orientação (§8.3) → estados (§8.7)
      → responsivo (§8.8) → offline (§8.9) → AA medido (§8.10) → performance (§8.11).
- [ ] Dentro de §9, priorize: fila de revisão (§9.3) → progresso que não se perde (§9.12)
      → aula/exercício (§9.1–§9.2) → plano/recomendação (§9.7–§9.8) → labs/projetos (§9.10–§9.11).
- [ ] Não abra item novo com smoke do item anterior vermelho. Conserte ou reverta antes de seguir.
- [ ] Commits pequenos e temáticos: um item (ou grupo coeso) por commit, mensagem que diz o gap fechado.
- [ ] Todo commit que muda código servido: bump de SW a partir de `forge-v120`, push e prova ao vivo.
- [ ] Prova ao vivo significa buscar o site publicado e confirmar a versão nova servida, não só o push.

### 10.2 Matriz final de evidências (preencha inteira, sem buraco)

| Item | Estado inicial | Gap comprovado | Correção | Smoke | Evidência |
|---|---|---|---|---|---|
| 8.1 Navegação enxuta | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 8.2 13 matérias separadas | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 8.3 Onde-estou | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 8.4 Busca global Ctrl/Cmd+K | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 8.5 Tipografia suave + ajuste persistido (A- / A / A+ e alto contraste) | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 8.6 Design system único | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 8.7 Estados vazio / erro / carregando | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 8.8 Responsivo de verdade | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 8.9 PWA / offline real | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 8.10 Acessibilidade medida | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 8.11 Performance medida | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 8.12 Console limpo e robustez | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 9.1 Aula perfeita | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 9.2 Exercícios dentro da aula | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 9.3 Fila de revisão acionável | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 9.4 XP honesto | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 9.5 Streak honesto | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 9.6 Timer honesto | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 9.7 Plano do dia | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 9.8 Recomendação com motivo | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 9.9 TDAH na interface | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 9.10 Labs sem botão decorativo | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 9.11 Projetos sem dado fictício | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |
| 9.12 Progresso que nunca se perde | OK / GAP / NÃO MEDIDO |  |  | verde/vermelho |  |

- [ ] Nenhuma linha da matriz pode ficar vazia ou com `provavelmente OK`.
- [ ] Item `OK` sem correção exige a evidência da auditoria, não só a palavra `OK`.
- [ ] Item corrigido exige antes/depois mensurável (número, screenshot ou saída).
- [ ] Item que continuar `NÃO MEDIDO` reprova o fechamento desta parte. Meça ou declare o bloqueio real.

### 10.3 Regressão proibida — confira antes de declarar fechado

- [ ] Contadores continuam **13 / 563 / 5.630 / 233 / 24** em toda tela e no script de contagem.
- [ ] Conteúdo 563/563 aprofundado intacto: nenhuma aula perdeu bloco, exemplo ou exercício.
- [ ] `forge.study.*` com mesmo formato e significado; progresso anterior abre e continua válido.
- [ ] Worktree sujo pré-existente continua fora dos commits desta missão, arquivo por arquivo.
- [ ] Busca Ctrl/Cmd+K, ajuste A-/A/A+, alto contraste e fila de revisão seguem funcionando após tudo.
- [ ] SW final servido ao vivo é posterior a `forge-v120` se houve mudança, e a prova está registrada.
- [ ] Console limpo nas telas-chave em contexto limpo, desktop e mobile.
- [ ] Offline provado de novo após o último bump de SW, não só no começo da missão.

### 10.4 O que declarar — e o que nunca declarar sem prova

- [ ] Declare AA somente com a tabela de pares medidos de §8.10 anexada ao relatório.
- [ ] Declare rápido somente com LCP/CLS/INP de §8.11, cenário e aparelho/rede simulada citados.
- [ ] Declare offline somente com o smoke offline de §8.9 executado após o SW final.
- [ ] Declare vendável somente se: zero botão decorativo, zero dado fictício, zero tela morta,
      progresso que não se perde e matriz de evidências completa. Faltou um, não é vendável ainda.
- [ ] Se algo ficar pendente, liste pendência, causa comprovada e próximo passo exato. Sem maquiagem.

### 10.5 Relatório final desta parte (entregue neste formato)

```markdown
## §8 + §9 — Relatório
- SW inicial: forge-v120 → SW final servido ao vivo: <versão + como provou>
- Contadores finais: 13 / 563 / 5.630 / 233 / 24 (script + tela)
- Matriz de evidências §8.1–§8.12 e §9.1–§9.12: <preenchida, item a item>
- AA: <tabela de pares medidos ou pendências nomeadas>
- Performance: <LCP/CLS/INP por tela, cenário 4G>
- Offline: <smoke executado, resultado, o que não funciona offline>
- Commits desta parte: <hash + mensagem, um por linha>
- Arquivos fora dos commits (worktree pré-existente): <lista>
- forge.study.*: intacto (como conferiu)
- Pendências reais restantes: <lista honesta ou 'nenhuma'>
```

- [ ] Entregue o relatório acima preenchido, sem apagar linha que não souber responder.
- [ ] Linha sem resposta vira pendência nomeada, nunca silêncio.
- [ ] Só então considere §8 e §9 fechados e siga para a próxima parte da missão.

---

*Fim da Parte 3. Audite antes de corrigir, corrija só gap real, prove com smoke,
entregue evidência. Clean, suave, sem se perder — nível NASA Harvard, pronto um dia para vender.*
# PARTE 4 — MEDIÇÃO, ENTREGA, AUDITORIA FINAL E FECHAMENTO

> Esta parte fecha a missão. Execute §10, §11, §12, §13, §14 e §15
> nesta ordem lógica, sem pular etapa, sem declarar vitória antes da
> prova e sem inventar número que você não mediu.
>
> Estado real de partida, 2026-12-20: conteúdo aprofundado em
> 563/563 lições, Service Worker `forge-v120` ao vivo, contadores
> reconciliados em 13 trilhas / 563 lições / 5.630 exercícios /
> 233 resumos / 24 livros em PDF. Existe uma rodada local não
> commitada com anti-flash de contador, correção parcial de
> mojibake e remoção de um pitfall de `malloc` fora de contexto.
> Trate essa rodada como trabalho a auditar, não como fato
> consumado: só entra em commit o que passar nas medições abaixo.
>
> Regras que atravessam esta parte inteira e não admitem exceção:
>
> - Não altere significado, formato nem nome de nenhuma chave
>   `forge.study.*`. Chave nova só aditiva, documentada, com
>   migração protegida e fallback.
> - Não prometa riqueza, venda garantida nem "plataforma pronta
>   para cobrar" se contas, backend e pagamento não existirem.
> - Sem browser, sem DevTools e sem Lighthouse no seu ambiente:
>   meça por script tudo o que der para medir por script e
>   declare, por escrito, o que só um humano com browser pode
>   confirmar. Nunca fabrique prova visual, nota de Lighthouse,
>   captura de tela ou "console limpo" que você não viu.
> - Worktree sujo pré-existente fica fora dos commits. Commit só
>   com arquivo do bloco, nomeado um a um.
> - Cada bloco termina em commit, push, bump de Service Worker a
>   partir de `forge-v120` e prova ao vivo com cache-bust. Bloco
>   sem prova ao vivo não está fechado; está apenas empurrado.

---

## §10. MEDIÇÃO POR SCRIPT — NÚMERO OU NÃO ACONTECEU

### 10.0 Princípio geral da medição

1. Meça antes de corrigir. Registre o número de partida de cada
   item desta seção antes de tocar em qualquer arquivo do bloco.
2. Meça depois de corrigir, com o mesmo script, os mesmos
   parâmetros e o mesmo escopo. Número de antes e número de
   depois vão lado a lado no relatório.
3. Guarde cada script de medição em `scripts/` ou em
   `tools/medicao/`, versionado, executável com um comando só,
   sem dependência nova instalada sem registro no relatório.
4. Faça cada script sair com código diferente de zero quando o
   critério de aceite falhar. Script que sempre "passa" não é
   medição; é enfeite.
5. Faça cada script imprimir, no mínimo: o que mediu, quantos
   itens avaliou, quantos passaram, quantos falharam, a lista
   dos que falharam com arquivo e linha quando aplicável, e o
   veredito final em uma linha.
6. Não ajuste o critério para o número caber. Se o critério é
   contraste mínimo de 4,5:1 e o token entrega 3,9:1, corrija
   o token, não o critério.
7. Separe, em toda saída, três categorias e nunca misture:
   - `MEDIDO`: número produzido por script executado nesta
     rodada, com comando e saída reproduzíveis.
   - `DECLARADO SEM MEDIÇÃO`: afirmação que depende de browser,
     olho humano ou serviço externo indisponível aqui.
   - `NÃO MEDIDO`: item conhecido e ainda sem medição, com o
     motivo escrito em uma frase.
8. Proíba a si mesmo as expressões "provavelmente ok",
   "deve estar rápido", "parece acessível" e equivalentes em
   qualquer relatório. Ou há número, ou há declaração honesta
   de ausência de número.
9. Rode a bateria completa de medição no início da missão e
   guarde a saída bruta em arquivo de baseline datado, por
   exemplo `docs/medicao/baseline-2026-12-20.txt`, sem editar a
   saída depois de gerada.
10. Rode a mesma bateria no fim de cada bloco que tocar CSS,
    HTML, JS, Service Worker ou dados, e compare com o baseline
    antes de commitar.

### 10.1 Contraste dos tokens calculado pela fórmula WCAG

1. Extraia, por script, todos os tokens de cor declarados como
   variáveis CSS (`--*`) nos arquivos de estilo que a página
   realmente carrega. Não meça token de arquivo morto.
2. Liste, para cada token: nome, valor bruto, arquivo, linha e
   tema em que vale (claro, escuro, alto contraste, se houver).
3. Resolva cadeias de `var(--outro-token)` até chegar a um valor
   de cor concreto. Token que não resolve é falha, não aviso.
4. Aceite formatos `#rgb`, `#rrggbb`, `#rrggbbaa`, `rgb()`,
   `rgba()`, `hsl()` e `hsla()`. Converta todos para RGB sRGB
   antes de calcular. Valor em formato não suportado entra na
   lista de falhas com o valor bruto impresso.
5. Calcule a luminância relativa de cada cor pela fórmula WCAG
   2.x, sem atalho:
   - Normalize cada canal: `c = canal / 255`.
   - Linearize: se `c <= 0,03928`, use `c / 12,92`; senão use
     `((c + 0,055) / 1,055) ^ 2,4`.
   - Combine: `L = 0,2126 * R + 0,7152 * G + 0,0722 * B`.
6. Calcule a razão de contraste de cada par com
   `(L_claro + 0,05) / (L_escuro + 0,05)`, com duas casas
   decimais, sem arredondar para cima a favor do aceite.
7. Monte a matriz de pares que realmente aparecem juntos na
   interface, no mínimo:
   - texto principal sobre fundo principal;
   - texto principal sobre superfície/cartão;
   - texto secundário/muted sobre fundo e sobre superfície;
   - texto de link sobre fundo e sobre superfície;
   - texto sobre cor primária de botão e sobre seu hover;
   - texto sobre cor de sucesso, alerta, erro e informação;
   - texto de código sobre fundo de bloco de código;
   - texto de destaque/sintaxe sobre fundo de código, por
     categoria de sintaxe que existir;
   - borda de campo de formulário sobre fundo adjacente;
   - indicador de foco sobre fundo e sobre superfície;
   - texto desabilitado sobre seu fundo (registre, mesmo que o
     critério seja apenas informativo);
   - texto de selo/badge sobre fundo do selo, por variante;
   - texto da barra lateral e do cabeçalho sobre seus fundos,
     incluindo item ativo e item em hover.
8. Repita a matriz inteira para cada tema que existir: claro,
   escuro e alto contraste. Tema sem matriz medida é tema não
   verificado; declare assim.
9. Aplique os critérios mínimos, sem exceção silenciosa:
   - texto normal: razão maior ou igual a 4,5:1;
   - texto grande (a partir de 24px, ou 18,66px em negrito):
     razão maior ou igual a 3:1;
   - componentes de interface e objetos gráficos essenciais
     (borda de campo, foco, ícone que carrega significado):
     razão maior ou igual a 3:1 contra cores adjacentes.
10. Para cada par reprovado, imprima: tokens envolvidos, valores
    resolvidos, luminâncias, razão calculada, razão exigida e
    onde o par aparece (arquivo e seletor, quando der para
    rastrear).
11. Corrija token reprovado ajustando o valor do token, nunca
    trocando o texto de lugar nem escondendo o par da matriz.
    Depois de corrigir, rode a matriz inteira de novo, porque
    um token participa de vários pares.
12. Trate transparência com honestidade: cor com alfa sobre
    fundo conhecido deve ser composta sobre esse fundo antes do
    cálculo. Alfa sobre fundo desconhecido ou sobre imagem entra
    como `NÃO MEDIDO` com motivo, nunca como aprovado.
13. Trate gradiente pelo pior caso: calcule a razão contra os
    dois extremos do gradiente e contra o ponto médio, e use o
    menor valor como veredito do par.
14. Salve a matriz final em `docs/medicao/contraste.md`, gerada
    pelo script, com data, comando de geração e tabela completa
    de pares, razões e vereditos. Não edite a tabela à mão.
15. Aceite do item: zero pares de texto normal abaixo de 4,5:1,
    zero pares de texto grande ou componente essencial abaixo
    de 3:1, zero token sem resolver, matriz presente para todos
    os temas existentes. Qualquer desvio vira pendência nomeada
    no relatório, com o par exato, nunca uma frase genérica.

### 10.2 Peso de assets e orçamento de carregamento

1. Liste, por script, todos os arquivos que a página inicial
   carrega de fato: HTML, CSS, JS síncrono, JS diferido, fontes,
   imagens acima da dobra e o próprio Service Worker.
2. Para cada arquivo, registre: caminho, tamanho bruto em bytes,
   tamanho comprimido com gzip nível 9 e tamanho comprimido com
   Brotli se a ferramenta existir no ambiente. Se Brotli não
   existir, declare `NÃO MEDIDO` para Brotli; não estime.
3. Some os totais por categoria (HTML, CSS, JS inicial, JS
   diferido, fontes, imagens, dados) e o total geral, bruto e
   gzip, e imprima a tabela completa ordenada do maior para o
   menor arquivo.
4. Identifique os dez maiores arquivos e, para cada um, escreva
   uma frase: o que ele contém, se é necessário no primeiro
   carregamento e se pode ser diferido, dividido ou removido.
5. Meça separadamente o peso dos arquivos de dados das 13
   matérias, dos resumos e do índice de livros, e confirme por
   script quais deles carregam na abertura e quais só carregam
   sob demanda. Dado de matéria que carrega na home sem uso na
   home é defeito a corrigir ou a justificar por escrito.
6. Verifique, por script, se algum arquivo é carregado duas
   vezes (mesmo caminho em duas tags, ou mesmo conteúdo com
   nomes diferentes por hash de conteúdo). Duplicidade é falha
   até prova contrária registrada.
7. Verifique imagens: formato, dimensões reais do arquivo,
   dimensões de exibição declaradas e razão entre elas. Imagem
   servida muito maior que o espaço de exibição entra na lista
   de otimização com os dois números.
8. Verifique fontes: quantas famílias, quantos pesos, quais
   arquivos, se há `font-display` declarado e se algum peso é
   carregado sem ser usado em nenhum seletor. Peso sem uso é
   remoção ou justificativa escrita.
9. Defina e registre um orçamento explícito, por exemplo:
   total gzip do primeiro carregamento, JS inicial gzip, CSS
   gzip e maior arquivo individual. Escolha números que a
   plataforma consiga cumprir sem mutilar conteúdo, escreva-os
   em `docs/medicao/orcamento.md` e faça o script reprovar
   quando o orçamento estourar.
10. Não declare tempo de carregamento, LCP, CLS, INP nem nota de
    Lighthouse: sem browser, esses números não existem para
    você. Declare-os como `DECLARADO SEM MEDIÇÃO` e aponte para
    a checklist humana de §10.6.
11. Compare peso de antes e depois em cada bloco que tocar
    asset. Bloco que aumenta o total gzip inicial em mais de
    5% sem justificativa escrita no relatório não fecha.
12. Aceite do item: tabela de pesos gerada por script, orçamento
    escrito e respeitado ou estouro nomeado com arquivo e
    motivo, zero duplicidade não justificada, lista dos dez
    maiores com destino decidido (manter, diferir, dividir ou
    remover) para cada um.

### 10.3 Precache do Service Worker contra arquivos reais

1. Extraia, por script, a lista completa de URLs do precache do
   Service Worker atual, a partir do código que está no
   repositório, não de memória nem de versão antiga.
2. Para cada URL do precache, verifique no disco: o arquivo
   existe, tem tamanho maior que zero e o caminho bate
   exatamente, incluindo maiúsculas, minúsculas e acentos.
3. Liste separadamente:
   - URLs do precache sem arquivo correspondente: cada uma é um
     404 em potencial na instalação do Service Worker e reprova
     o item até ser removida ou o arquivo ser criado.
   - Arquivos essenciais fora do precache: HTML principal, CSS,
     JS inicial e ícones do manifesto que existirem no disco e
     não estiverem na lista, com justificativa ou inclusão.
4. Verifique a versão do cache declarada no Service Worker e
   confirme que ela é única no arquivo, que não restou nome de
   cache antigo em nenhum trecho e que a estratégia de limpeza
   apaga caches de versões anteriores na ativação.
5. Verifique, por leitura de código registrada em checklist,
   cada comportamento do Service Worker:
   - instalação não falha se um asset opcional faltar, ou a
     lista é garantida por script; escolha um dos dois e prove;
   - ativação remove caches antigos e assume o controle sem
     exigir fechamento manual de aba, ou o comportamento
     contrário está documentado para o usuário;
   - navegação offline cai para a página principal cacheada;
   - requisição de dado de matéria usa estratégia declarada
     (cache-first, network-first ou stale-while-revalidate) e o
     código corresponde à declaração;
   - nenhuma resposta de erro (404/500) é gravada em cache como
     se fosse conteúdo válido;
   - nenhuma URL com dado pessoal ou chave de progresso entra
     em cache compartilhado.
6. Simule a instalação por script: percorra a lista do precache,
   tente abrir cada arquivo local correspondente e some o peso
   total do precache, bruto e gzip. Imprima o total e os cinco
   maiores itens do precache.
7. Confirme que nenhum arquivo de dado gigante entrou no
   precache por acidente. Se o precache total passar do
   orçamento definido em §10.2, nomeie os responsáveis e
   decida: sai do precache, divide ou o orçamento muda com
   justificativa escrita.
8. Verifique o manifesto da PWA por script: JSON válido, campos
   obrigatórios presentes, cada ícone declarado existe no disco
   com o tamanho declarado, `start_url` e `scope` apontam para
   caminhos que existem.
9. Depois do push de cada bloco, repita a conferência contra o
   site ao vivo com cache-bust (§11.5): cada URL do precache
   deve responder 200 no endereço publicado. URL do precache
   com 404 ao vivo reprova o bloco, mesmo com o disco correto.
10. Aceite do item: zero URL de precache sem arquivo, zero 404
    ao vivo nas URLs do precache, versão de cache única e
    incrementada, peso do precache medido e dentro do orçamento
    ou com desvio nomeado, manifesto válido com ícones reais.

### 10.4 Rotas, links internos e âncoras

1. Extraia, por script, todas as rotas que a aplicação reconhece:
   rotas por hash, rotas por caminho e parâmetros aceitos, a
   partir do código do roteador, não de suposição.
2. Gere a lista de rotas esperadas a partir dos dados reais:
   home, cada uma das 13 matérias, cada lição das 563, labs,
   projetos, resumos (233), livros em PDF (24), revisão,
   adaptativo, configurações e demais telas que existirem.
3. Para cada rota gerada, verifique por script que o destino
   existe nos dados: matéria existe, lição existe dentro da
   matéria certa, resumo existe, livro existe. Rota gerada para
   item inexistente é defeito de dado ou de geração; nomeie.
4. Extraia todos os links internos do HTML e dos templates JS:
   `href`, `src` de navegação, chamadas de navegação
   programática e âncoras `#...`. Classifique cada um em:
   rota válida, âncora válida, arquivo existente, externo ou
   quebrado.
5. Verifique cada âncora contra os `id` que a tela de destino
   realmente renderiza. Âncora para `id` inexistente entra na
   lista de quebrados com origem e destino.
6. Verifique links externos apenas quanto à forma: URL bem
   formada, esquema `https` quando o destino suporta, e
   `rel="noopener"` quando abrir em nova aba. Não declare que
   link externo "funciona" sem requisição real; se fizer
   requisição, registre status e data; se não fizer, declare
   `NÃO MEDIDO`.
7. Teste, por script quando o roteador permitir, o comportamento
   de rota inválida: hash desconhecido, matéria inexistente,
   lição inexistente e parâmetro malformado devem cair em tela
   de erro amigável ou redirecionamento declarado, nunca em
   tela branca nem em exceção não tratada. Se o teste exigir
   browser, transfira o caso para a checklist de §10.6 com o
   passo exato.
8. Confirme deep-link de lição: URL direta para uma lição
   específica, aberta do zero, deve abrir aquela lição, não a
   home. Se hoje não existe deep-link de lição, implemente ou
   registre como pendência nomeada com impacto para estudo e
   compartilhamento; não finja que existe.
9. Confirme que voltar e avançar do navegador têm comportamento
   definido para troca de matéria e abertura de lição, por
   leitura de código; o teste clicado vai para §10.6.
10. Aceite do item: zero link interno quebrado, zero âncora órfã,
    zero rota gerada para item inexistente, comportamento de
    rota inválida definido e testado pelo meio disponível, e
    deep-link de lição funcionando ou pendência nomeada.

### 10.5 Console e erros por análise estática

1. Declare logo no início do relatório desta seção: sem browser,
   "console limpo" não é fato medido; é, no máximo, ausência de
   erro detectável estaticamente mais checklist humana pendente.
2. Rode verificação de sintaxe em todos os arquivos JS do
   projeto (por exemplo, parse com o motor disponível no
   ambiente) e liste qualquer arquivo que falhe no parse, com
   linha e mensagem.
3. Rode o linter que já existir no projeto, sem trocar de
   linter no meio da missão. Se não existir linter, registre a
   ausência e rode, no mínimo, busca por padrões de risco:
   - `console.log` esquecido em código de produção;
   - `debugger` esquecido;
   - `TODO`, `FIXME` e `XXX` sem dono nem data;
   - uso de variável não declarada detectável por análise
     simples;
   - `innerHTML` com dado não escapado vindo de conteúdo ou de
     entrada do usuário;
   - `eval` e `new Function` em qualquer arquivo;
   - promessa sem tratamento de erro em caminho de salvamento;
   - acesso a `localStorage` sem `try/catch` em caminho
     crítico de progresso.
4. Para cada ocorrência, decida e registre: corrige agora,
   mantém com justificativa de uma frase, ou vira pendência
   nomeada. Nenhuma ocorrência some sem decisão escrita.
5. Verifique, por busca textual, que nenhum segredo, token,
   senha ou chave privada foi parar em arquivo do repositório.
   Achou algo parecido com segredo: pare, não commite, reporte
   o arquivo e a linha sem reproduzir o valor.
6. Verifique codificação de todos os arquivos de texto: UTF-8
   válido, sem byte inválido, sem caractere de substituição
   (U+FFFD) e sem sequência clássica de mojibake. A rodada local
   corrigiu mojibake parcialmente; prove por script quantas
   ocorrências restam, arquivo a arquivo, incluindo os textos
   de interface onde acento já apareceu como `?`.
7. Faça a varredura de mojibake cobrir, no mínimo, padrões de
   acento quebrado em português: sequências com `Ã` seguido de
   caractere estranho, `â€`, `�` e `?` no meio de palavra onde
   o contexto pede acento, com revisão manual da lista gerada
   para separar falso positivo de defeito real.
8. Verifique contadores por script a partir dos dados reais, e
   não do texto da tela: 13 trilhas, 563 lições, 5.630
   exercícios, 233 resumos, 24 livros. Qualquer divergência
   entre dado, contador da interface e texto de divulgação é
   falha com os três números impressos lado a lado.
9. Verifique o anti-flash de contador da rodada local: por
   leitura de código, prove que nenhum contador nasce em `0`,
   `0/244` ou valor provisório visível antes do carregamento
   diferido terminar. Se a prova exigir olho no browser,
   transfira para §10.6 com o passo exato de observação.
10. Aceite do item: zero erro de sintaxe, zero `debugger`, zero
    segredo, zero arquivo com codificação inválida, mojibake
    restante igual a zero ou lista nomeada com arquivo e trecho,
    contadores reconciliados por script nos cinco números.

### 10.6 Checklist visual exata para o browser humano

1. Entregue esta checklist como documento próprio,
   `docs/medicao/checklist-browser-humano.md`, para o Joao ou
   quem tiver browser executar e devolver marcada. Você não
   marca item que não viu.
2. Escreva cada item no formato: passo exato, resultado esperado
   exato e campo para registrar `OK`, `FALHOU` com descrição ou
   `NÃO TESTADO`. Item vago do tipo "ver se está bonito" está
   proibido.
3. Inclua, no mínimo, os blocos abaixo, um item por linha
   verificável:
   - Abertura: home carrega sem tela branca, sem salto de
     layout visível, contadores já nascem nos valores finais
     13/563/5.630/233/24 sem passar por `0` nem `0/244`.
   - Acentos: nenhum `?` no lugar de acento em título, menu,
     cartão de matéria, botão e rodapé; conferir palavras com
     `ã`, `ç`, `é`, `í`, `õ` e `ú` em pelo menos três telas.
   - Navegação: cada uma das 13 matérias abre pela home e pelo
     menu, com título certo e contagem de lições certa.
   - Lição: abrir uma lição de cada matéria, rolar até o fim,
     conferir tipografia, largura de linha, espaçamento,
     blocos de código sem estouro horizontal e seção de
     aprofundamento presente e específica da lição.
   - Exercícios: responder um exercício certo e um errado em
     pelo menos três matérias, conferir retorno imediato, XP e
     registro de erro sem travar a tela.
   - Revisão: fila de revisão mostra itens devidos, responder
     com cada avaliação disponível e confirmar que o item sai
     da fila e a contagem diminui.
   - Busca global: abrir com o atalho declarado, buscar termo
     existente e termo inexistente, navegar pelo teclado até o
     resultado e abrir com Enter.
   - Temas: alternar claro, escuro e alto contraste, conferir
     texto legível em home, lição, código e formulário, e
     confirmar que a escolha persiste após recarregar.
   - Fonte: aumentar e diminuir o tamanho da fonte nas
     configurações, confirmar efeito na lição e persistência
     após recarregar.
   - Progresso: concluir uma lição, recarregar a página,
     fechar e reabrir a aba, confirmar progresso, XP e streak
     preservados exatamente.
   - Duas abas: abrir a plataforma em duas abas, concluir algo
     em uma, confirmar que a outra não apaga o progresso ao
     salvar depois.
   - Offline: carregar o site, ativar modo offline do browser,
     recarregar, navegar entre matéria e lição já visitadas e
     confirmar o que funciona e o que mostra aviso honesto.
   - Console: abrir o DevTools, recarregar home, matéria e
     lição, registrar qualquer erro ou aviso vermelho com o
     texto exato; console limpo só vale com esse registro.
   - Rede: na aba de rede, recarregar com cache desativado e
     registrar pedidos com 404, 500 ou falha, um a um.
   - Responsivo: testar larguras de celular estreito, celular
     comum, tablet e desktop largo; nenhum estouro horizontal,
     nenhum botão cortado, menu utilizável em todas.
   - Teclado: navegar só com Tab e Shift+Tab pela home e por
     uma lição; foco sempre visível, ordem lógica, nenhum
     elemento preso sem saída.
   - Zoom: ampliar para 200% e confirmar leitura e operação sem
     perda de conteúdo nem sobreposição.
   - Links: clicar nos links principais de cada tela e em um
     link externo, confirmar destino e nova aba quando for o
     caso.
   - Exportar/importar: exportar o progresso, importar em
     contexto limpo e confirmar igualdade dos números; importar
     arquivo inválido e confirmar recusa sem perda do progresso
     atual.
   - Erro provocado: abrir rota inexistente e lição
     inexistente, confirmar tela de erro amigável com caminho
     de volta, sem tela branca.
4. Para cada bloco, indique navegador, sistema e largura de tela
   a registrar no cabeçalho da checklist preenchida, para a
   prova ter contexto e poder ser repetida.
5. Defina a regra de retorno: checklist devolvida com qualquer
   `FALHOU` gera bloco de correção com o item citado; checklist
   não devolvida mantém o status `DECLARADO SEM MEDIÇÃO` no
   relatório final, sem desconto nem arredondamento otimista.
6. Aceite do item: checklist escrita, entregue e referenciada no
   relatório final com status honesto de preenchimento.

---

## §11. COMMIT POR BLOCO, PUSH, BUMP DE SW E PROVA AO VIVO

### 11.1 Definição de bloco

1. Trabalhe em blocos pequenos, nomeados e fecháveis: um bloco,
   um assunto, um commit. Exemplos de bloco: medição de
   contraste, correção de tokens, anti-flash de contador,
   mojibake restante, precache e manifesto, rotas e deep-link,
   peso de assets, auditoria de tela, documentos de prontidão.
2. Antes de começar um bloco, escreva em três linhas: objetivo,
   arquivos que pretende tocar e critério de aceite mensurável.
   Bloco sem critério escrito não começa.
3. Não misture no mesmo commit: correção de conteúdo com
   refatoração, mudança visual com mudança de dado, nem arquivo
   da rodada local antiga com arquivo novo sem relação.
4. Audite a rodada local não commitada antes de qualquer commit:
   liste cada arquivo modificado, o que mudou e se a mudança
   pertence a um bloco desta missão. Arquivo que não pertence a
   bloco nenhum fica fora, intacto, e é citado no relatório.
5. Se a rodada local misturar assuntos no mesmo arquivo, separe
   por bloco com adição parcial revisada trecho a trecho. Nunca
   commite o arquivo inteiro só porque separar dá trabalho.

### 11.2 Regras de commit

1. Antes de commitar, rode `git status` e leia a saída inteira.
   Identifique o que é do bloco, o que é worktree sujo
   pré-existente e o que você não reconhece. O que você não
   reconhece não entra e não é apagado.
2. Adicione arquivos um a um, pelo caminho explícito. Proibido
   `git add .`, `git add -A` e curinga amplo nesta missão.
3. Antes do commit, rode a revisão do que está staged
   (`git diff --cached`) e leia o diff inteiro. Diff que você
   não leu não vai para o histórico.
4. Confirme no diff staged, item a item:
   - nenhum arquivo fora da lista do bloco;
   - nenhuma chave `forge.study.*` alterada em nome, formato ou
     significado;
   - nenhum segredo, token ou dado pessoal;
   - nenhum arquivo binário inesperado;
   - nenhuma mudança de fim de linha em massa disfarçando o
     conteúdo real do bloco;
   - nenhum texto com mojibake novo introduzido.
5. Escreva a mensagem de commit no padrão do repositório, com
   assunto imperativo e curto e corpo explicando o porquê, o
   que foi medido e o critério de aceite atingido. Mensagem do
   tipo "ajustes" ou "update" está proibida.
6. Registre, para cada commit: hash curto, assunto, lista de
   arquivos e número de linhas alteradas. Essa tabela vai para
   o relatório final sem edição posterior.
7. Se um commit sair errado, corrija com commit novo e
   explicado. Não reescreva histórico já empurrado, não use
   força em push e não apague trabalho alheio para "limpar" o
   repositório.
8. Worktree sujo pré-existente: não commite, não descarte, não
   esconda com stash sem registro. Cite no relatório quantos
   arquivos sujos existiam no início, quantos restam no fim e
   confirme que nenhum deles entrou nos seus commits.

### 11.3 Smokes e regressões antes do push

1. Rode, antes de cada push, a bateria de smokes que já existir
   no repositório, inteira, sem selecionar só os que passam.
   Registre comando, total de verificações, aprovadas e
   reprovadas.
2. Smoke reprovado bloqueia o push do bloco até a causa ser
   entendida. Entender significa: reproduzir, isolar, decidir se
   é regressão sua ou falha pré-existente e registrar a
   decisão com evidência.
3. Falha pré-existente só é aceita como pré-existente com prova:
   rode o mesmo smoke no commit anterior ao seu bloco e mostre
   a mesma falha. Sem essa prova, trate como regressão sua.
4. Acrescente smoke novo para cada defeito corrigido nesta
   missão que seja verificável por script: contador sem flash
   de valor provisório no HTML inicial, mojibake ausente nos
   arquivos tocados, precache sem URL órfã, rota de lição
   resolvendo para lição existente, contraste dentro do mínimo.
5. Faça cada smoke novo falhar no código antigo e passar no
   código novo, e registre os dois resultados. Smoke que nunca
   falhou não prova correção nenhuma.
6. Rode as medições de §10 afetadas pelo bloco e compare com o
   baseline. Regressão de peso, contraste, rota ou precache
   bloqueia o bloco do mesmo jeito que smoke vermelho.
7. Verifique regressão de conteúdo por script: continuam 13
   trilhas, 563 lições, 5.630 exercícios, 233 resumos e 24
   livros, e nenhuma lição perdeu campo do aprofundamento.
   Conteúdo que encolhe em silêncio é regressão grave.
8. Verifique regressão de progresso: com estado salvo de
   exemplo, carregue, salve e recarregue por script quando
   possível, confirmando que as chaves `forge.study.*` mantêm
   nome, formato e valores, e que migração nova, se houver, é
   aditiva com fallback para estado corrompido.

### 11.4 Push e bump de Service Worker

1. Faça push somente do bloco fechado, com smokes verdes ou
   falha pré-existente provada, medições comparadas e diff
   revisado. Push é publicação; trate como tal.
2. Incremente a versão do Service Worker a cada bloco que tocar
   arquivo servido ao usuário, partindo de `forge-v120`:
   `forge-v121`, `forge-v122` e assim por diante, sem pular
   número, sem reutilizar número e sem voltar número.
3. Bloco só de documentação interna, sem arquivo servido, não
   exige bump; declare no relatório por que não houve bump.
   Na dúvida entre bumpar ou não, bumpe.
4. Atualize a versão em todos os lugares onde ela aparece:
   nome do cache, constante de versão e qualquer texto de
   rodapé ou tela de sobre que exiba a versão. Busque pela
   string antiga no repositório inteiro e prove zero ocorrência
   restante fora de histórico e documentação datada.
5. Confirme que o bump entra no mesmo commit do bloco ou em
   commit imediatamente seguinte e nomeado, nunca "depois eu
   lembro". Site novo com cache velho é defeito entregue.
6. Registre a sequência completa de versões desta missão, de
   `forge-v120` até a versão final, com o bloco correspondente
   a cada uma. Lacuna na sequência exige explicação escrita.

### 11.5 Prova ao vivo com cache-bust

1. Depois do push, aguarde a publicação e prove o site ao vivo,
   não o repositório. Commit empurrado não é site atualizado.
2. Busque a página principal e os arquivos alterados com
   parâmetro de cache-bust único por verificação, por exemplo
   `?v=forge-v121-<timestamp>`, para não ler cópia velha de
   cache intermediário.
3. Prove, no conteúdo servido, os marcadores do bloco: string
   nova presente, string antiga ausente, versão do Service
   Worker servida igual à versão commitada. Cole no relatório
   o trecho servido que prova, não só a sua palavra.
4. Prove os contadores servidos: os dados publicados somam 13,
   563, 5.630, 233 e 24. Se o site servido divergir do
   repositório, o bloco está aberto até a divergência sumir ou
   ser explicada com evidência do provedor de hospedagem.
5. Prove cada URL do precache ao vivo com status 200, conforme
   §10.3 item 9. Um único 404 no precache reabre o bloco.
6. Se a publicação demorar, registre horário do push, horário
   de cada verificação e o que cada verificação retornou.
   Não declare "já deve ter subido" sem uma resposta servida
   que mostre o conteúdo novo.
7. Se a prova ao vivo falhar, pare a sequência de blocos,
   diagnostique antes de empilhar bloco novo sobre base
   quebrada e registre causa, correção e nova prova.
8. Aceite do §11: cada bloco com commit nomeado só com arquivos
    do bloco, push feito, bump sequencial a partir de
    `forge-v120` quando aplicável, smokes e medições registrados
    e prova ao vivo cache-busted colada no relatório. Faltou um
    elo, o bloco consta como aberto, com o elo faltante nomeado.

---

## §12. AUDITORIA FINAL TELA A TELA E AULA POR MATÉRIA

### 12.1 Método da auditoria

1. Audite a plataforma inteira no estado final, depois do
   último bloco, não de memória dos blocos. O que vale é o que
   está servido ao vivo na versão final do Service Worker.
2. Monte a tabela de auditoria antes de começar, com uma linha
   por tela e colunas: tela, rota, como chegou, o que conferiu,
   resultado, defeito encontrado, severidade e destino do
   defeito (corrigido em bloco novo, pendência nomeada ou
   aceito com justificativa).
3. Classifique severidade com critério fixo:
   - `CRÍTICA`: perde progresso, quebra estudo, tela branca,
     dado errado exibido como certo.
   - `ALTA`: função principal inutilizável ou inacessível para
     parte dos usuários.
   - `MÉDIA`: atrito real de uso, texto errado, desalinhamento
     que confunde.
   - `BAIXA`: polimento, detalhe visual sem impacto de uso.
4. Defeito crítico ou alto encontrado na auditoria final gera
   bloco de correção e nova prova ao vivo antes do relatório.
   Não feche a missão com defeito crítico conhecido e sem dono.
5. Separe, linha a linha, o que você verificou por script, o
   que verificou por leitura de código e o que depende da
   checklist humana de §10.6. Auditoria honesta mostra o meio
   de verificação de cada linha.

### 12.2 Telas obrigatórias da auditoria

Confira, no mínimo, cada tela abaixo, registrando resultado
individual mesmo quando estiver tudo certo:

1. Home: contadores finais sem flash, 13 matérias visíveis e
   separadas, entrada clara para continuar estudando, nenhum
   acento quebrado, nenhum número divergente dos dados.
2. Lista e página de cada matéria: nome, descrição, contagem de
   lições, progresso da matéria, ordem das lições e estado de
   conclusão por lição.
3. Tela de lição: título, trilha de navegação, tipografia de
   leitura, largura de linha, blocos de código, imagens ou
   diagramas se houver, seção de aprofundamento específica,
   armadilhas pertinentes ao tema da lição (nada de pitfall de
   `malloc` em lição de tipos), navegação anterior/próxima e
   botão de concluir funcionando por leitura de código e smoke.
4. Exercícios da lição: enunciado legível, alternativas ou
   campo de resposta utilizáveis, retorno de acerto e erro,
   explicação após responder e registro no progresso.
5. Labs: lista de labs por matéria, abertura de um lab por
   matéria que tiver lab, instruções executáveis e critério de
   conclusão claro.
6. Projetos: lista de projetos, abertura de cada projeto ou
   amostra declarada, entregável descrito e relação com a
   trilha explícita.
7. Resumos: índice dos 233 resumos, abertura de amostra por
   matéria, busca ou filtro funcionando e contagem batendo com
   os dados.
8. Livros em PDF: lista dos 24 livros, link de cada um
   resolvendo para arquivo existente ou destino declarado,
   título e matéria correspondentes.
9. Revisão e aprendizado adaptativo: fila com itens devidos,
   contagem igual entre painel e tela de revisão, avaliação
   item a item reagendando e saindo da fila, estado vazio
   honesto quando não há nada devido.
10. Painel e estatísticas: XP, streak pelo dia local, meta
    semanal sem `NaN`, tempo de estudo, percentuais limitados a
    100% e coerência entre painel, matéria e lição.
11. Busca global: atalho, resultados por matéria e lição,
    estado sem resultado, navegação por teclado definida.
12. Configurações: tema, tamanho de fonte, alto contraste,
    persistência de cada escolha e efeito imediato onde
    prometido.
13. Exportar, importar e apagar progresso: exportação gera
    arquivo válido, importação valida antes de aplicar,
    importação inválida recusa sem destruir o estado atual e
    apagar exige confirmação explícita.
14. Tela de erro e rota inexistente: mensagem amigável, caminho
    de volta e nenhum beco sem saída.
15. Sobre, ajuda e rodapé: versão exibida igual à versão final
    do Service Worker, links válidos e nenhum texto prometendo
    o que a plataforma não faz, como tutor de IA inexistente.
16. Estado offline declarado: o que a plataforma promete
    offline bate com o que o precache e as estratégias de §10.3
    realmente entregam.

### 12.3 Aula por matéria: amostra obrigatória

1. Abra, pelos dados servidos e pelo código de renderização,
   pelo menos uma lição completa de cada uma das 13 matérias,
   escolhendo lições de posições diferentes: uma inicial, uma
   do meio e uma avançada ao longo da amostra.
2. Para cada lição amostrada, registre: matéria, título da
   lição, presença dos campos do aprofundamento, se o conteúdo
   é específico daquela lição ou texto genérico repetido, se as
   armadilhas pertencem ao tema, se os exercícios combinam com
   o conteúdo e se há mojibake, texto cortado ou marcação
   quebrada.
3. Quantifique a repetição de moldura: por script, meça quantas
   lições compartilham frases idênticas de abertura, transição
   e fechamento do aprofundamento. Molde repetido em todas as
   lições é defeito de qualidade nomeado com a contagem, mesmo
   quando o miolo é específico.
4. Verifique por script as 563 lições quanto a: campos
   obrigatórios presentes e não vazios, exercício com resposta
   válida, resumo relacionado existente quando declarado e
   ausência de placeholder do tipo "em breve", "TODO" ou texto
   de enchimento.
5. Liste qualquer lição que falhe em qualquer verificação, com
   matéria, título e campo falho. Lista vazia só vale com o
   script que a produziu citado ao lado.
6. Aceite do §12: tabela tela a tela completa, amostra de aula
    das 13 matérias registrada, varredura das 563 lições por
    script com resultado numérico, defeitos classificados e
    nenhum defeito crítico ou alto sem correção ou sem dono e
    prazo declarados.

---

## §13. PRONTIDÃO VENDÁVEL HONESTA

### 13.1 O que "vendável" significa aqui

1. Trate "um dia vender a plataforma" como direção, não como
   promessa. Escreva no relatório, com todas as letras, o que
   já sustenta uma venda futura e o que ainda impede cobrar de
   alguém hoje.
2. Proíba a si mesmo qualquer frase de riqueza fácil, renda
   garantida ou "pronto para faturar". Prontidão vendável é
   checklist técnica e jurídica, não slogan.
3. Separe três estados e classifique cada item em um deles:
   - `PRONTO`: existe, foi medido e está provado ao vivo.
   - `PARCIAL`: existe em parte, com a falta nomeada.
   - `AUSENTE`: não existe; exige construção ou decisão do Joao.
4. Não declare a plataforma vendável se qualquer item de conta,
   pagamento, termos ou privacidade estiver `AUSENTE`. Declare
   o estágio real, por exemplo: "produto de estudo sólido para
   uso pessoal e demonstração; ainda não é serviço cobrável".

### 13.2 Onboarding e primeira experiência

1. Verifique a primeira abertura sem progresso salvo: a tela
   explica em segundos o que é a plataforma, por onde começar
   e qual é o primeiro passo concreto de estudo.
2. Confirme estado vazio honesto em painel, revisão e
   estatísticas para usuário novo: nada de gráfico quebrado,
   `NaN`, percentual absurdo ou fila de revisão fantasma.
3. Defina e documente o caminho de ativação em no máximo três
   passos: escolher matéria, abrir a primeira lição, concluir
   o primeiro exercício. Cada passo a mais é atrito nomeado.
4. Verifique que usuário que volta encontra "continuar de onde
   parou" em um clique a partir da home, com a lição certa.
5. Registre o que falta para onboarding de cliente pagante:
   boas-vindas pós-compra, recuperação de acesso, suporte e
   canal de contato. Sem contas, esses itens são `AUSENTE` e
   devem constar assim.

### 13.3 Termos, privacidade e licenças

1. Crie ou revise, em linguagem clara em pt-BR, os documentos
   mínimos antes de qualquer cobrança:
   - Termos de uso: o que o serviço é, o que não é, regras de
     uso, limites de responsabilidade e como o acesso pode ser
     encerrado.
   - Política de privacidade: quais dados são tratados, onde
     ficam, por quanto tempo e como o usuário pede exclusão.
   - Política de reembolso e cancelamento, quando houver
     cobrança, alinhada ao direito do consumidor brasileiro.
2. Seja exato sobre o estado atual: hoje o progresso vive no
   navegador do usuário, em `localStorage`, sem conta e sem
   servidor próprio recebendo esse progresso. Escreva isso nos
   documentos e na interface onde couber; não copie política de
   empresa com backend que você não tem.
3. Avise, na interface e nos documentos, a consequência prática
   do armazenamento local: limpar dados do navegador ou trocar
   de aparelho sem exportar apaga o progresso. Ofereça exportar
   como caminho de backup e diga isso onde o usuário vê.
4. Inventarie licenças de tudo o que a plataforma usa ou
   distribui: código próprio, bibliotecas, fontes, ícones,
   imagens e, com atenção redobrada, os 24 livros em PDF e
   qualquer texto de terceiros nos resumos e lições.
5. Para cada livro em PDF, registre: título, autor, origem,
   licença ou fundamento para distribuição e decisão (manter,
   trocar por link para a fonte oficial ou remover). Livro sem
   fundamento claro não pode ser vendido junto com a
   plataforma; nomeie o risco sem rodeio.
6. Para fontes e bibliotecas, registre nome, versão e licença,
   e confirme que avisos de copyright exigidos estão presentes
   onde a licença pede.
7. Declare que documento jurídico gerado nesta missão é rascunho
   técnico para revisão humana qualificada antes de cobrar, não
   parecer jurídico. Não venda sobre rascunho sem essa revisão.

### 13.4 Custos e operação

1. Liste os custos atuais reais de operação: hospedagem
   estática, domínio se houver, e qualquer serviço pago em uso.
   Custo zero também se registra, com o limite do plano gratuito
   ao lado.
2. Liste os custos que nascem ao cobrar: backend e banco de
   dados, autenticação, gateway de pagamento e suas taxas por
   transação, e-mails transacionais, monitoramento de erros,
   backup e suporte.
3. Não invente preço de fornecedor. Se citar valor, cite fonte e
   data da consulta; sem fonte, escreva `NÃO MEDIDO` e o que
   precisa ser cotado.
4. Descreva a operação mínima de um serviço pago: quem responde
   suporte, em que prazo, como incidentes são comunicados e
   como o usuário exporta os próprios dados ao sair.

### 13.5 O que falta para cobrar

Registre, item a item, com estado `PRONTO`, `PARCIAL` ou
`AUSENTE`, no mínimo:

1. Contas de usuário: cadastro, login, recuperação de senha e
   exclusão de conta. Hoje: ausente, porque o progresso é local.
2. Backend e banco de dados: onde o progresso de cada cliente
   fica, como sincroniza entre aparelhos e como é feito backup.
3. Migração do progresso local para a conta, sem perder o
   histórico de quem já estuda hoje e sem quebrar as chaves
   `forge.study.*` de quem continuar no modo local.
4. Pagamento: gateway, planos, período de teste se houver,
   nota ou recibo, reembolso, inadimplência e cancelamento.
5. Controle de acesso: quem pagou acessa, quem não pagou vê o
   quê, e como isso é imposto no servidor, não só escondido na
   interface.
6. Segurança mínima de serviço: HTTPS em tudo, segredos fora do
   repositório, proteção contra abuso, registro de erros e
   plano de resposta a vazamento.
7. Conformidade: LGPD aplicada ao desenho real de dados,
   termos e privacidade publicados e versionados, canal do
   titular de dados funcionando.
8. Suporte e confiança: canal de contato visível, página de
   status ou aviso de manutenção, e histórico público de
   mudanças da plataforma.
9. Aceite do §13: tabela de prontidão completa com estado por
    item, documentos mínimos criados ou pendência nomeada,
    inventário de licenças com decisão por livro e declaração
    final de estágio sem promessa de riqueza.

---

## §14. ORDEM DE EXECUÇÃO

Execute nesta ordem. Não inverta etapa para "adiantar" o que
parece mais fácil; a ordem existe para nenhuma correção nascer
sobre base não medida.

1. **Congele o ponto de partida.** Registre `git status`
   completo, versão servida `forge-v120`, contadores ao vivo e
   a lista de arquivos da rodada local não commitada. Nada é
   alterado antes desse registro.
2. **Rode o baseline de medição de §10 inteiro.** Contraste,
   peso, precache, rotas, análise estática e contadores, com
   saída bruta salva e datada.
3. **Audite a rodada local.** Separe anti-flash, mojibake
   parcial e remoção do pitfall fora de contexto em blocos
   próprios, cada um com critério de aceite.
4. **Feche os blocos de defeito visível primeiro.** Mojibake
   restante e flash de contador antes de qualquer polimento,
   porque são o que o usuário vê errado hoje.
5. **Feche os blocos de correção medida.** Tokens de contraste,
   precache e manifesto, rotas e deep-link, peso de assets,
   nesta ordem, um bloco por vez, cada um com §11 completo:
   commit só do bloco, smokes, push, bump e prova ao vivo.
6. **Re-rode a bateria de §10 inteira** e compare com o
   baseline, número a número. Regressão em qualquer item
   reabre o bloco responsável.
7. **Execute a auditoria final de §12** sobre o site ao vivo na
   versão final, tela a tela e aula por matéria, com a
   varredura das 563 lições por script.
8. **Corrija defeito crítico ou alto da auditoria** em blocos
   novos com §11 completo e repita a parte afetada da
   auditoria. Defeito médio ou baixo vira pendência nomeada com
   severidade, nunca some do relatório.
9. **Feche a prontidão vendável de §13:** onboarding verificado,
   documentos mínimos, inventário de licenças e tabela do que
   falta para cobrar.
10. **Entregue a checklist humana de §10.6** preenchível e
    registre o status dela como pendente de retorno, sem marcar
    item algum por conta própria.
11. **Escreva o relatório final único de §15** e só então
    declare o estado da missão, usando a definição mensurável
    de fechado. Relatório antes da prova é rascunho, não
    entrega.
12. Pare e reporte no meio do caminho somente diante de: risco
    real de perda de progresso do usuário, quebra do site ao
    vivo sem correção imediata ou bloqueio externo comprovado
    com evidência. Fora isso, execute até o fim sem pedir
    "vai" entre blocos.

---

## §15. RELATÓRIO FINAL ÚNICO E DEFINIÇÃO DE FECHADO

### 15.1 Formato obrigatório do relatório

Entregue um único relatório final, em pt-BR, nesta estrutura e
nesta ordem, sem seção faltando. Seção sem conteúdo escreve
"nada a registrar" e o motivo; seção omitida reprova a entrega.

1. **Veredito em cinco linhas.** Estado final da plataforma,
   versão final do Service Worker, contadores finais e o que
   ainda impede declarar fechamento total, se impedir.
2. **Ponto de partida e ponto de chegada.** `forge-v120` e
   contadores iniciais contra versão e contadores finais, lado
   a lado, com as provas ao vivo correspondentes.
3. **Blocos executados.** Tabela com bloco, objetivo, arquivos,
   hash do commit, versão do Service Worker gerada e link ou
   trecho da prova ao vivo cache-busted.
4. **Medições de §10.** Para cada item: comando executado,
   número de antes, número de depois, critério de aceite e
   veredito `MEDIDO`, `DECLARADO SEM MEDIÇÃO` ou `NÃO MEDIDO`.
5. **Contraste.** Resumo da matriz: pares avaliados por tema,
   reprovados antes, reprovados depois e caminho da tabela
   completa gerada por script.
6. **Peso e precache.** Totais bruto e gzip de antes e depois,
   orçamento definido, peso do precache e confirmação de zero
   404 nas URLs do precache ao vivo.
7. **Rotas e links.** Totais verificados, quebrados antes e
   depois, estado do deep-link de lição.
8. **Console e análise estática.** O que foi verificado por
   script, ocorrências encontradas e destino de cada uma, com
   a declaração explícita de que console em browser depende da
   checklist humana.
9. **Mojibake e contadores.** Ocorrências restantes por arquivo
   ou zero provado por script, e os cinco contadores
   reconciliados entre dado, interface e site servido.
10. **Smokes e regressões.** Comandos, totais, falhas e prova de
    falha pré-existente quando alegada.
11. **Auditoria final de §12.** Tabela tela a tela resumida,
    amostra de aula das 13 matérias, resultado da varredura das
    563 lições e defeitos por severidade com destino de cada um.
12. **Prontidão vendável de §13.** Tabela de estados, documentos
    criados, inventário de licenças com decisão por livro,
    custos registrados e lista do que falta para cobrar.
13. **Checklist humana.** Caminho do documento, status de
    preenchimento e lista do que só ela pode confirmar.
14. **Worktree e integridade.** Arquivos sujos pré-existentes no
    início e no fim, confirmação de que nenhum entrou nos
    commits e de que nenhuma chave `forge.study.*` mudou de
    nome, formato ou significado.
15. **Pendências nomeadas.** Cada pendência com severidade, dono
    sugerido, próximo passo concreto e o que acontece se ninguém
    fizer. Pendência sem próximo passo é só reclamação; escreva
    o passo.
16. **O que não foi provado.** Lista separada e explícita de tudo
    que ficou `DECLARADO SEM MEDIÇÃO` ou `NÃO MEDIDO`, sem
    misturar com o que foi medido.

### 15.2 Definição mensurável de fechado

Declare a missão fechada somente quando todos os itens abaixo
forem verdadeiros ao mesmo tempo, cada um com evidência citada
no relatório:

1. Contadores ao vivo reconciliados: 13 trilhas, 563 lições,
   5.630 exercícios, 233 resumos e 24 livros, iguais em dado,
   interface e site servido.
2. Conteúdo íntegro: 563/563 lições com campos do
   aprofundamento presentes por varredura de script, zero
   placeholder e zero lição encolhida em relação ao baseline.
3. Mojibake igual a zero nos arquivos servidos, provado por
   script, incluindo os textos de interface.
4. Nenhum contador nasce em valor provisório visível: anti-flash
   provado por código e, quando a checklist humana voltar, por
   observação registrada.
5. Contraste dentro dos mínimos de §10.1 em todos os temas,
   com matriz gerada por script e zero par reprovado.
6. Peso dentro do orçamento de §10.2 ou desvio nomeado com
   arquivo, número e decisão registrada.
7. Precache sem URL órfã e sem 404 ao vivo, manifesto válido e
   versão final do Service Worker servida igual à commitada,
   em sequência sem lacuna a partir de `forge-v120`.
8. Rotas e links internos com zero quebrados por script e
   comportamento de rota inválida definido e verificado pelo
   meio disponível.
9. Análise estática sem erro de sintaxe, sem `debugger`, sem
   segredo e sem codificação inválida.
10. Cada bloco com commit só de arquivos do bloco, push, bump
    quando aplicável, smokes registrados e prova ao vivo
    cache-busted.
11. Auditoria tela a tela e aula por matéria completa, sem
    defeito crítico ou alto aberto sem dono e prazo.
12. Prontidão vendável declarada com honestidade: tabela de
    estados completa e nenhum item `AUSENTE` escondido atrás de
    frase otimista.
13. Checklist humana entregue, com status honesto; itens que só
    ela confirma constam como não provados até o retorno dela.
14. Progresso do usuário intacto: chaves `forge.study.*`
    inalteradas em nome, formato e significado, e worktree sujo
    pré-existente fora de todos os commits.

Se qualquer item falhar, não declare fechado. Declare o estado
real em uma frase mensurável, por exemplo: "fechado exceto
checklist humana pendente e dois pares de contraste do tema
escuro nomeados na seção 5", e liste o que falta para o
fechamento total. Fechamento parcial declarado com precisão
vale mais que fechamento total inventado.

### 15.3 Última instrução

Entregue o relatório, aponte os arquivos gerados com caminho
completo, cite a versão final servida e pare. Não comece bloco
novo depois do relatório sem ordem nova, não prometa o que a
medição não provou e não transforme pendência em silêncio.
A plataforma fecha quando o número prova, não quando o texto
convence.
