/* ============================================================
   FORGE — data-software.js — Trilha Engenharia de Software
   ============================================================ */

CURRICULUM.software = {
  name: "Engenharia de Software",
  icon: "⚙",
  modules: [
    {
      name: "Fundamentos do desenvolvimento",
      lessons: [
        L("Ciclo de vida e processos",
          "Conhecer as fases de um projeto de software e comparar modelos de processo.",
          "Nenhum. Lógica básica é suficiente.",
          "Construir software é um processo, não um evento: as necessidades mudam e a equipe precisa de um ritmo.",
          "O ciclo de vida inclui levantamento, projeto, implementação, testes, entrega e manutenção. Modelos preditivos como cascata funcionam bem quando o escopo é estável; modelos iterativos e incrementais entregam valor em fatias. Scrum e Kanban são frameworks ágeis populares. A escolha depende de risco, incerteza e tamanho do time.",
        [
          ["ciclo de vida", "Conjunto de fases pelas quais um software passa do conceito à manutenção."],
          ["modelo cascata", "Abordagem sequencial em que cada fase termina antes da próxima."],
          ["iteração", "Ciclo curto que produz uma versão utilizável do produto."],
          ["Scrum", "Framework ágil com sprints, papéis e eventos definidos."],
          ["manutenção", "Fase de correções, adaptações e melhorias após a entrega."]
        ],
        {
          ex: [["Scrum", "Entregas em sprints com revisão e retrospectiva."], ["Cascata", "Fases lineares com marcos bem definidos."]],
          er: ["Achar que ágil significa ausência de planejamento.", "Seguir um modelo por moda, sem considerar o contexto."],
          lab: "Mapeie as fases de um projeto seu e classifique-o como preditivo ou adaptativo."
        ,
          derivation: "Por que ciclo de vida e processos funciona assim: Construir software é um processo, não um evento: as necessidades mudam e a equipe precisa de um ritmo. Passo a passo do mecanismo: O ciclo de vida inclui levantamento, projeto, implementação, testes, entrega e manutenção. Modelos preditivos como cascata funcionam bem quando o escopo é estável; modelos iterativos e incrementais entregam valor em fatias. Scrum e Kanban são frameworks ágeis populares. A escolha depende de risco, incerteza e tamanho do time. Consequência prática: ao aplicar ciclo de vida (Conjunto de fases pelas quais um software passa do conceito à manutenção.), o comportamento fica previsível — por exemplo em `Scrum`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Ciclo de vida e processos: `Scrum`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de ciclo de vida (Conjunto de fases pelas quais um software passa do conceito à manutenção.). Passo 3 (observação): observe a saída/estado. Entregas em sprints com revisão e retrospectiva. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Ciclo de vida e processos: `Cascata`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de modelo cascata (Abordagem sequencial em que cada fase termina antes da próxima.). Passo 3 (observação): observe a saída/estado. Fases lineares com marcos bem definidos. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é ciclo de vida e como isso aparece em Ciclo de vida e processos?","O que é modelo cascata e como isso aparece em Ciclo de vida e processos?","O que é iteração e como isso aparece em Ciclo de vida e processos?","O que é Scrum e como isso aparece em Ciclo de vida e processos?","Em Ciclo de vida e processos, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Ciclo de vida e processos com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Ciclo de vida e processos sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a ciclo de vida em Ciclo de vida e processos."],
          tags: ["engenharia-software","ciclo","modelo","processos"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Ciclo de vida e processos antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Ciclo de vida e processos, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Identifique requisito/risco.","Implemente a menor mudança verificável.","Rode teste/lint/build.","npm test -- --run","pytest -q","Escreva o teste que falha antes do fix","Rodar build local antes de push"],
          pitfalls: ["Achar que ágil significa ausência de planejamento.","Seguir um modelo por moda, sem considerar o contexto.","Teste que depende de ordem/tempo/ambiente (flaky).","Otimizar antes de medir.","Misturar refactor com mudança de comportamento."]}),
        L("Engenharia de requisitos",
          "Elicitar, documentar e validar requisitos funcionais e não funcionais.",
          "Ciclo de vida de software.",
          "Requisitos são a ponte entre o que o cliente quer e o que a equipe vai construir.",
          "Requisitos funcionais descrevem comportamentos; não funcionais descrevem qualidades como desempenho, segurança e usabilidade. Devem ser claros, verificáveis e priorizados. Histórias de usuário seguem o formato 'como papel, quero ação, para benefício'. Critérios de aceitação tornam o requisito testável. Requisitos mudam: rastreabilidade ajuda a gerenciar impacto.",
        [
          ["requisito funcional", "Comportamento ou capacidade que o sistema deve oferecer."],
          ["requisito não funcional", "Atributo de qualidade ou restrição sobre o sistema."],
          ["história de usuário", "Descrição curta de uma funcionalidade sob a perspectiva de um papel."],
          ["critério de aceitação", "Condição verificável que confirma que um requisito foi atendido."],
          ["rastreabilidade", "Capacidade de ligar requisitos a código, testes e decisões."]
        ],
        {
          ex: [["RNF de desempenho", "A página deve carregar em menos de 2 segundos."], ["História", "Como aluno, quero ver meu progresso, para acompanhar meus estudos."]],
          er: ["Escrever requisitos vagos como 'deve ser rápido'.", "Pular a validação com o cliente."]
        ,
          derivation: "Por que engenharia de requisitos funciona assim: Requisitos são a ponte entre o que o cliente quer e o que a equipe vai construir. Passo a passo do mecanismo: Requisitos funcionais descrevem comportamentos; não funcionais descrevem qualidades como desempenho, segurança e usabilidade. Devem ser claros, verificáveis e priorizados. Histórias de usuário seguem o formato 'como papel, quero ação, para benefício'. Critérios de aceitação tornam o requisito testável. Requisitos mudam: rastreabilidade ajuda a gerenciar impacto. Consequência prática: ao aplicar requisito funcional (Comportamento ou capacidade que o sistema deve oferecer.), o comportamento fica previsível — por exemplo em `RNF de desempenho`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Engenharia de requisitos: `RNF de desempenho`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de requisito funcional (Comportamento ou capacidade que o sistema deve oferecer.). Passo 3 (observação): observe a saída/estado. A página deve carregar em menos de 2 segundos. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Engenharia de requisitos: `História`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de requisito não funcional (Atributo de qualidade ou restrição sobre o sistema.). Passo 3 (observação): observe a saída/estado. Como aluno, quero ver meu progresso, para acompanhar meus estudos. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é requisito funcional e como isso aparece em Engenharia de requisitos?","O que é requisito não funcional e como isso aparece em Engenharia de requisitos?","O que é história de usuário e como isso aparece em Engenharia de requisitos?","O que é critério de aceitação e como isso aparece em Engenharia de requisitos?","Em Engenharia de requisitos, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Engenharia de requisitos com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Engenharia de requisitos sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a requisito funcional em Engenharia de requisitos."],
          tags: ["engenharia-software","requisito","engenharia","requisitos"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Engenharia de requisitos antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Engenharia de requisitos, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Identifique requisito/risco.","Implemente a menor mudança verificável.","Rode teste/lint/build.","Rodar build local antes de push","Verificar logs do pipeline","Rollback plan pronto"],
          pitfalls: ["Escrever requisitos vagos como 'deve ser rápido'.","Pular a validação com o cliente.","Confiar em input do cliente sem validação.","Otimizar antes de medir.","Misturar refactor com mudança de comportamento."]}),
        L("Arquitetura e decisões",
          "Entender estilos arquiteturais e registrar decisões importantes.",
          "Requisitos e noção de sistemas.",
          "Arquitetura são as decisões estruturais difíceis de mudar depois.",
          "A arquitetura define componentes, responsabilidades e comunicação. Camadas, hexagonal e microserviços são estilos comuns, cada um com custos e benefícios. ADRs registram contexto, opções consideradas, decisão e consequências. Um bom projeto equilibra coesão alta e acoplamento baixo, permitindo mudanças localizadas.",
        [
          ["arquitetura", "Conjunto de decisões estruturais sobre a organização de um sistema."],
          ["camadas", "Estilo que separa apresentação, domínio e infraestrutura."],
          ["ADR", "Registro de uma decisão arquitetural com contexto e consequências."],
          ["coesão", "Grau em que os elementos de um módulo pertencem juntos."],
          ["acoplamento", "Grau de dependência entre módulos."]
        ],
        {
          ex: [["ADR", "Contexto, alternativas, decisão e consequências."], ["Baixo acoplamento", "Mudança em um módulo não exige mudanças em muitos outros."]],
          er: ["Escolher microserviços sem necessidade.", "Tomar decisões arquiteturais sem registrá-las."],
          lab: "Escreva um ADR sobre a escolha de armazenamento local deste projeto."
        ,
          derivation: "Por que arquitetura e decisões funciona assim: Arquitetura são as decisões estruturais difíceis de mudar depois. Passo a passo do mecanismo: A arquitetura define componentes, responsabilidades e comunicação. Camadas, hexagonal e microserviços são estilos comuns, cada um com custos e benefícios. ADRs registram contexto, opções consideradas, decisão e consequências. Um bom projeto equilibra coesão alta e acoplamento baixo, permitindo mudanças localizadas. Consequência prática: ao aplicar arquitetura (Conjunto de decisões estruturais sobre a organização de um sistema.), o comportamento fica previsível — por exemplo em `ADR`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Arquitetura e decisões: `ADR`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de arquitetura (Conjunto de decisões estruturais sobre a organização de um sistema.). Passo 3 (observação): observe a saída/estado. Contexto, alternativas, decisão e consequências. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Arquitetura e decisões: `Baixo acoplamento`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de camadas (Estilo que separa apresentação, domínio e infraestrutura.). Passo 3 (observação): observe a saída/estado. Mudança em um módulo não exige mudanças em muitos outros. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é arquitetura e como isso aparece em Arquitetura e decisões?","O que é camadas e como isso aparece em Arquitetura e decisões?","O que é ADR e como isso aparece em Arquitetura e decisões?","O que é coesão e como isso aparece em Arquitetura e decisões?","Em Arquitetura e decisões, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Arquitetura e decisões com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Arquitetura e decisões sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a arquitetura em Arquitetura e decisões."],
          tags: ["engenharia-software","arquitetura","camadas","decisões"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Arquitetura e decisões antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Arquitetura e decisões, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Identifique requisito/risco.","Implemente a menor mudança verificável.","Rode teste/lint/build.","Rodar build local antes de push","Verificar logs do pipeline","Rollback plan pronto","Identifique responsabilidades"],
          pitfalls: ["Escolher microserviços sem necessidade.","Tomar decisões arquiteturais sem registrá-las.","Otimizar antes de medir.","Misturar refactor com mudança de comportamento."]}),
        L("Git e versionamento",
          "Usar Git para registrar histórico, criar branches e colaborar.",
          "Uso de terminal.",
          "Git é um sistema de controle de versão distribuído: cada clone contém o histórico completo.",
          "Commits são snapshots com mensagem e identificador. O índice (staging) separa o que será incluído. Branches permitem linhas de trabalho independentes; merge e rebase integram mudanças. Convenções como Conventional Commits melhoram a leitura do histórico. Resolução de conflitos exige entender as duas versões antes de escolher.",
        [
          ["commit", "Snapshot registrado no histórico com autoria e mensagem."],
          ["branch", "Ponteiro móvel para uma linha de desenvolvimento."],
          ["staging area", "Área onde mudanças são preparadas antes do commit."],
          ["merge", "Operação que integra o histórico de um branch em outro."],
          ["conflito", "Situação em que Git não consegue combinar alterações automaticamente."]
        ],
        {
          ex: [["git add . && git commit -m 'fix: corrige login'", "Prepara e registra as mudanças."], ["git switch -c feature/relatorio", "Cria e muda para um novo branch."]],
          er: ["Fazer commits gigantes e sem mensagem clara.", "Rebase de commits já publicados sem coordenação."],
          lab: "Crie um repositório local, faça dois commits e visualize o log."
        ,
          derivation: "Por que git e versionamento funciona assim: Git é um sistema de controle de versão distribuído: cada clone contém o histórico completo. Passo a passo do mecanismo: Commits são snapshots com mensagem e identificador. O índice (staging) separa o que será incluído. Branches permitem linhas de trabalho independentes; merge e rebase integram mudanças. Convenções como Conventional Commits melhoram a leitura do histórico. Resolução de conflitos exige entender as duas versões antes de escolher. Consequência prática: ao aplicar commit (Snapshot registrado no histórico com autoria e mensagem.), o comportamento fica previsível — por exemplo em `git add . && git commit -m 'fix: corrige login'`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Git e versionamento: `git add . && git commit -m 'fix: corrige login'`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de commit (Snapshot registrado no histórico com autoria e mensagem.). Passo 3 (observação): observe a saída/estado. Prepara e registra as mudanças. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Git e versionamento: `git switch -c feature/relatorio`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de branch (Ponteiro móvel para uma linha de desenvolvimento.). Passo 3 (observação): observe a saída/estado. Cria e muda para um novo branch. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é commit e como isso aparece em Git e versionamento?","O que é branch e como isso aparece em Git e versionamento?","O que é staging area e como isso aparece em Git e versionamento?","O que é merge e como isso aparece em Git e versionamento?","Em Git e versionamento, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Git e versionamento com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Git e versionamento sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a commit em Git e versionamento."],
          tags: ["engenharia-software","commit","branch","versionamento"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Git e versionamento antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Git e versionamento, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Identifique requisito/risco.","Implemente a menor mudança verificável.","Rode teste/lint/build.","git status","git diff --stat","git log --oneline -5"],
          pitfalls: ["Fazer commits gigantes e sem mensagem clara.","Rebase de commits já publicados sem coordenação.","Otimizar antes de medir.","Misturar refactor com mudança de comportamento."]})
      ]
    },
    {
      name: "Qualidade e testes",
      lessons: [
        L("Testes unitários e TDD",
          "Escrever testes automatizados e aplicar o ciclo vermelho-verde-refatoração.",
          "Funções e Git.",
          "Testes automatizados são uma rede de segurança que permite mudar código com confiança.",
          "Testes unitários verificam pequenas unidades isoladamente, com dependências controladas por mocks ou fakes. O ciclo TDD começa com um teste que falha, segue da implementação mínima para passar e termina com refatoração. Nomenclatura clara e independência entre testes são essenciais. Cobertura alta não garante qualidade, mas baixa cobertura esconde riscos.",
        [
          ["teste unitário", "Teste que verifica uma pequena unidade de código isoladamente."],
          ["TDD", "Desenvolvimento guiado por testes, com ciclo falhar-passar-refatorar."],
          ["mock", "Objeto que simula uma dependência para isolar o código testado."],
          ["assertiva", "Verificação que compara resultado obtido com resultado esperado."],
          ["cobertura", "Percentual do código exercitado pelos testes."]
        ],
        {
          ex: [["Teste de soma", "Entrada 2 e 3 deve retornar 5."], ["Ciclo TDD", "Vermelho → verde → refatoração."]],
          er: ["Testar a implementação em vez do comportamento.", "Testes que dependem de ordem de execução."]
        ,
          derivation: "Por que testes unitários e tdd funciona assim: Testes automatizados são uma rede de segurança que permite mudar código com confiança. Passo a passo do mecanismo: Testes unitários verificam pequenas unidades isoladamente, com dependências controladas por mocks ou fakes. O ciclo TDD começa com um teste que falha, segue da implementação mínima para passar e termina com refatoração. Nomenclatura clara e independência entre testes são essenciais. Cobertura alta não garante qualidade, mas baixa cobertura esconde riscos. Consequência prática: ao aplicar teste unitário (Teste que verifica uma pequena unidade de código isoladamente.), o comportamento fica previsível — por exemplo em `Teste de soma`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Testes unitários e TDD: `Teste de soma`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de teste unitário (Teste que verifica uma pequena unidade de código isoladamente.). Passo 3 (observação): observe a saída/estado. Entrada 2 e 3 deve retornar 5. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Testes unitários e TDD: `Ciclo TDD`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de TDD (Desenvolvimento guiado por testes, com ciclo falhar-passar-refatorar.). Passo 3 (observação): observe a saída/estado. Vermelho → verde → refatoração. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é teste unitário e como isso aparece em Testes unitários e TDD?","O que é TDD e como isso aparece em Testes unitários e TDD?","O que é mock e como isso aparece em Testes unitários e TDD?","O que é assertiva e como isso aparece em Testes unitários e TDD?","Em Testes unitários e TDD, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Testes unitários e TDD com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Testes unitários e TDD sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a teste unitário em Testes unitários e TDD."],
          tags: ["engenharia-software","teste","testes","unitários"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Testes unitários e TDD antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Testes unitários e TDD, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Identifique requisito/risco.","Implemente a menor mudança verificável.","Rode teste/lint/build.","npm test -- --run","pytest -q","Escreva o teste que falha antes do fix","Rodar build local antes de push"],
          pitfalls: ["Testar a implementação em vez do comportamento.","Testes que dependem de ordem de execução.","Teste que depende de ordem/tempo/ambiente (flaky).","Otimizar antes de medir.","Misturar refactor com mudança de comportamento."]}),
        L("Refatoração e revisão de código",
          "Melhorar a estrutura do código sem alterar comportamento e revisar mudanças.",
          "Testes unitários.",
          "Refatorar é limpar a casa sem trocar os moradores: o comportamento continua o mesmo.",
          "Refatorações comuns incluem extrair método, renomear, substituir condicionais e eliminar duplicação. Testes verdes antes e depois dão segurança. Code review verifica correção, clareza, aderência a padrões e riscos. Comentários devem ser específicos e construtivos. Diffs pequenos facilitam revisões boas.",
        [
          ["refatoração", "Mudança estrutural que preserva o comportamento observável."],
          ["code smell", "Sinal de possível problema estrutural no código."],
          ["code review", "Revisão sistemática de uma mudança por outras pessoas."],
          ["extrair método", "Refatoração que move um bloco para uma função nomeada."],
          ["diff", "Diferença entre versões de um arquivo."]
        ],
        {
          ex: [["Método com 200 linhas", "Candidato a extração de métodos menores."], ["Diff pequeno", "Mais fácil de revisar com atenção."]],
          er: ["Refatorar sem testes de apoio.", "Misturar refatoração e mudança de comportamento no mesmo commit."]
        ,
          derivation: "Por que refatoração e revisão de código funciona assim: Refatorar é limpar a casa sem trocar os moradores: o comportamento continua o mesmo. Passo a passo do mecanismo: Refatorações comuns incluem extrair método, renomear, substituir condicionais e eliminar duplicação. Testes verdes antes e depois dão segurança. Code review verifica correção, clareza, aderência a padrões e riscos. Comentários devem ser específicos e construtivos. Diffs pequenos facilitam revisões boas. Consequência prática: ao aplicar refatoração (Mudança estrutural que preserva o comportamento observável.), o comportamento fica previsível — por exemplo em `Método com 200 linhas`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Refatoração e revisão de código: `Método com 200 linhas`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de refatoração (Mudança estrutural que preserva o comportamento observável.). Passo 3 (observação): observe a saída/estado. Candidato a extração de métodos menores. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Refatoração e revisão de código: `Diff pequeno`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de code smell (Sinal de possível problema estrutural no código.). Passo 3 (observação): observe a saída/estado. Mais fácil de revisar com atenção. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é refatoração e como isso aparece em Refatoração e revisão de código?","O que é code smell e como isso aparece em Refatoração e revisão de código?","O que é code review e como isso aparece em Refatoração e revisão de código?","O que é extrair método e como isso aparece em Refatoração e revisão de código?","Em Refatoração e revisão de código, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Refatoração e revisão de código com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Refatoração e revisão de código sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a refatoração em Refatoração e revisão de código."],
          tags: ["engenharia-software","refatoração","code","revisão","código"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Refatoração e revisão de código antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Refatoração e revisão de código, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Identifique requisito/risco.","Implemente a menor mudança verificável.","Rode teste/lint/build.","npm test -- --run","pytest -q","Escreva o teste que falha antes do fix","Rodar build local antes de push"],
          pitfalls: ["Refatorar sem testes de apoio.","Misturar refatoração e mudança de comportamento no mesmo commit.","Teste que depende de ordem/tempo/ambiente (flaky).","Confiar em input do cliente sem validação.","Otimizar antes de medir."]}),
        L("Integração e entrega contínuas",
          "Automatizar build, testes e entrega com pipelines de CI/CD.",
          "Git e testes.",
          "CI/CD transforma um processo manual e frágil em um fluxo repetível e auditável.",
          "Integração contínua integra mudanças frequentemente e roda testes automaticamente a cada push. Entrega contínua mantém o software sempre pronto para publicar; deploy contínuo publica automaticamente. Pipelines definem etapas como instalar, testar, analisar e empacotar. Falhas rápidas e feedback visível são o coração da prática.",
        [
          ["CI", "Prática de integrar mudanças com frequência e validar automaticamente."],
          ["CD", "Automação da entrega ou do deploy após a validação."],
          ["pipeline", "Sequência automatizada de etapas de build, teste e entrega."],
          ["build", "Processo de transformar código fonte em artefato executável."],
          ["artefato", "Resultado versionado de um build, pronto para ser implantado."]
        ],
        {
          ex: [["Pipeline", "install → lint → test → build → deploy."], ["Gate de qualidade", "Falha o pipeline se os testes não passam."]],
          er: ["Pipeline sem testes automatizados.", "Negligenciar avisos de segurança no build."]
        ,
          derivation: "Por que integração e entrega contínuas funciona assim: CI/CD transforma um processo manual e frágil em um fluxo repetível e auditável. Passo a passo do mecanismo: Integração contínua integra mudanças frequentemente e roda testes automaticamente a cada push. Entrega contínua mantém o software sempre pronto para publicar; deploy contínuo publica automaticamente. Pipelines definem etapas como instalar, testar, analisar e empacotar. Falhas rápidas e feedback visível são o coração da prática. Consequência prática: ao aplicar CI (Prática de integrar mudanças com frequência e validar automaticamente.), o comportamento fica previsível — por exemplo em `Pipeline`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Integração e entrega contínuas: `Pipeline`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de CI (Prática de integrar mudanças com frequência e validar automaticamente.). Passo 3 (observação): observe a saída/estado. install → lint → test → build → deploy. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Integração e entrega contínuas: `Gate de qualidade`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de CD (Automação da entrega ou do deploy após a validação.). Passo 3 (observação): observe a saída/estado. Falha o pipeline se os testes não passam. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é CI e como isso aparece em Integração e entrega contínuas?","O que é CD e como isso aparece em Integração e entrega contínuas?","O que é pipeline e como isso aparece em Integração e entrega contínuas?","O que é build e como isso aparece em Integração e entrega contínuas?","Em Integração e entrega contínuas, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Integração e entrega contínuas com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Integração e entrega contínuas sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a CI em Integração e entrega contínuas."],
          tags: ["engenharia-software","integração","entrega","contínuas"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Integração e entrega contínuas antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Integração e entrega contínuas, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Identifique requisito/risco.","Implemente a menor mudança verificável.","Rode teste/lint/build.","npm test -- --run","pytest -q","Escreva o teste que falha antes do fix","Rodar build local antes de push"],
          pitfalls: ["Pipeline sem testes automatizados.","Negligenciar avisos de segurança no build.","Teste que depende de ordem/tempo/ambiente (flaky).","Otimizar antes de medir.","Misturar refactor com mudança de comportamento."]})
      ]
    },
    {
      name: "Dados e APIs",
      lessons: [
        L("Banco de dados relacional e SQL",
          "Modelar dados relacionais e consultá-los com SQL.",
          "Conceito de persistência.",
          "Bancos relacionais guardam dados em tabelas com relações bem definidas.",
          "Modelagem normalizada reduz redundância usando chaves primárias e estrangeiras. SQL divide-se em DDL, DML e DCL. SELECT filtra com WHERE, agrupa com GROUP BY e ordena com ORDER BY. JOIN combina tabelas relacionadas. Transações garantem atomicidade, consistência, isolamento e durabilidade — as propriedades ACID.",
        [
          ["tabela", "Conjunto de linhas e colunas que representa uma entidade."],
          ["chave primária", "Coluna ou conjunto que identifica cada linha unicamente."],
          ["chave estrangeira", "Coluna que referencia a chave primária de outra tabela."],
          ["JOIN", "Operação SQL que combina linhas de tabelas relacionadas."],
          ["transação", "Sequência de operações tratadas como uma unidade atômica."]
        ],
        {
          ex: [["SELECT nome FROM alunos WHERE media >= 7;", "Filtra alunos aprovados."], ["INNER JOIN", "Retorna apenas linhas com correspondência nas duas tabelas."]],
          er: ["Esquecer o ON em um JOIN.", "Usar SELECT * em produção sem necessidade."],
          lab: "Escreva uma consulta que conte alunos por turma."
        ,
          derivation: "Por que banco de dados relacional e sql funciona assim: Bancos relacionais guardam dados em tabelas com relações bem definidas. Passo a passo do mecanismo: Modelagem normalizada reduz redundância usando chaves primárias e estrangeiras. SQL divide-se em DDL, DML e DCL. SELECT filtra com WHERE, agrupa com GROUP BY e ordena com ORDER BY. JOIN combina tabelas relacionadas. Transações garantem atomicidade, consistência, isolamento e durabilidade — as propriedades ACID. Consequência prática: ao aplicar tabela (Conjunto de linhas e colunas que representa uma entidade.), o comportamento fica previsível — por exemplo em `SELECT nome FROM alunos WHERE media >= 7;`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Banco de dados relacional e SQL: `SELECT nome FROM alunos WHERE media >= 7;`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de tabela (Conjunto de linhas e colunas que representa uma entidade.). Passo 3 (observação): observe a saída/estado. Filtra alunos aprovados. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Banco de dados relacional e SQL: `INNER JOIN`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de chave primária (Coluna ou conjunto que identifica cada linha unicamente.). Passo 3 (observação): observe a saída/estado. Retorna apenas linhas com correspondência nas duas tabelas. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é tabela e como isso aparece em Banco de dados relacional e SQL?","O que é chave primária e como isso aparece em Banco de dados relacional e SQL?","O que é chave estrangeira e como isso aparece em Banco de dados relacional e SQL?","O que é JOIN e como isso aparece em Banco de dados relacional e SQL?","Em Banco de dados relacional e SQL, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Banco de dados relacional e SQL com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Banco de dados relacional e SQL sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a tabela em Banco de dados relacional e SQL."],
          tags: ["engenharia-software","tabela","chave","banco","dados","relacional"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Banco de dados relacional e SQL antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Banco de dados relacional e SQL, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Identifique requisito/risco.","Implemente a menor mudança verificável.","Rode teste/lint/build.","Rodar build local antes de push","Verificar logs do pipeline","Rollback plan pronto"],
          pitfalls: ["Esquecer o ON em um JOIN.","Usar SELECT * em produção sem necessidade.","Otimizar antes de medir.","Misturar refactor com mudança de comportamento."]}),
        L("NoSQL e modelagem de dados",
          "Conhecer tipos de bancos NoSQL e quando usá-los.",
          "Banco relacional.",
          "Nem todo dado se encaixa bem em tabelas rígidas; NoSQL oferece outros modelos.",
          "Bancos de documentos guardam objetos parecidos com JSON; de colunas ampliam famílias de colunas; chave-valor são simples e rápidos; grafos enfatizam relações. Modelagem orientada a consulta é mais importante que normalização nesses bancos. Trocas envolvem consistência eventual, esquema flexível e escalabilidade horizontal.",
        [
          ["NoSQL", "Categoria de bancos que não usam o modelo relacional tradicional."],
          ["banco de documentos", "Banco que armazena documentos autocontidos, frequentemente JSON."],
          ["chave-valor", "Modelo simples que associa uma chave a um valor."],
          ["escalabilidade horizontal", "Capacidade de distribuir carga entre várias máquinas."],
          ["consistência eventual", "Modelo em que réplicas convergem com o tempo, não instantaneamente."]
        ],
        {
          ex: [["MongoDB", "Exemplo de banco de documentos."], ["Redis", "Exemplo de banco chave-valor."]],
          er: ["Escolher NoSQL apenas por moda.", "Ignorar padrões de consulta na modelagem."]
        ,
          derivation: "Por que nosql e modelagem de dados funciona assim: Nem todo dado se encaixa bem em tabelas rígidas; NoSQL oferece outros modelos. Passo a passo do mecanismo: Bancos de documentos guardam objetos parecidos com JSON; de colunas ampliam famílias de colunas; chave-valor são simples e rápidos; grafos enfatizam relações. Modelagem orientada a consulta é mais importante que normalização nesses bancos. Trocas envolvem consistência eventual, esquema flexível e escalabilidade horizontal. Consequência prática: ao aplicar NoSQL (Categoria de bancos que não usam o modelo relacional tradicional.), o comportamento fica previsível — por exemplo em `MongoDB`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — NoSQL e modelagem de dados: `MongoDB`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de NoSQL (Categoria de bancos que não usam o modelo relacional tradicional.). Passo 3 (observação): observe a saída/estado. Exemplo de banco de documentos. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — NoSQL e modelagem de dados: `Redis`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de banco de documentos (Banco que armazena documentos autocontidos, frequentemente JSON.). Passo 3 (observação): observe a saída/estado. Exemplo de banco chave-valor. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é NoSQL e como isso aparece em NoSQL e modelagem de dados?","O que é banco de documentos e como isso aparece em NoSQL e modelagem de dados?","O que é chave-valor e como isso aparece em NoSQL e modelagem de dados?","O que é escalabilidade horizontal e como isso aparece em NoSQL e modelagem de dados?","Em NoSQL e modelagem de dados, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico NoSQL e modelagem de dados com minhas palavras e dou um exemplo correto.","Resolvo um exercício de NoSQL e modelagem de dados sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a NoSQL em NoSQL e modelagem de dados."],
          tags: ["engenharia-software","nosql","banco","modelagem","dados"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de NoSQL e modelagem de dados antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em NoSQL e modelagem de dados, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Identifique requisito/risco.","Implemente a menor mudança verificável.","Rode teste/lint/build.","Rodar build local antes de push","Verificar logs do pipeline","Rollback plan pronto"],
          pitfalls: ["Escolher NoSQL apenas por moda.","Ignorar padrões de consulta na modelagem.","Otimizar antes de medir.","Misturar refactor com mudança de comportamento."]}),
        L("HTTP e APIs REST",
          "Entender requisições, respostas e desenhar APIs REST coerentes.",
          "Conceito de cliente-servidor e redes.",
          "HTTP é o protocolo que sustenta a web; REST é um estilo de organizar recursos sobre ele.",
          "Uma requisição tem método, URL, cabeçalhos e corpo. Métodos comuns: GET, POST, PUT, PATCH e DELETE. Códigos de status agrupam sucesso (2xx), redirecionamento (3xx), erro do cliente (4xx) e erro do servidor (5xx). REST trata recursos com URLs nomeadas e usa o método para expressar a operação. Idempotência e statelessness simplificam escalabilidade.",
        [
          ["HTTP", "Protocolo de aplicação para troca de mensagens entre cliente e servidor."],
          ["REST", "Estilo arquitetural baseado em recursos e operações HTTP."],
          ["método HTTP", "Verbo que indica a ação desejada, como GET ou POST."],
          ["código de status", "Número que indica o resultado da requisição."],
          ["idempotência", "Propriedade de uma operação que pode ser repetida sem efeitos adicionais."]
        ],
        {
          ex: [["GET /alunos/42", "Recupera o aluno com id 42."], ["404", "Recurso não encontrado."]],
          er: ["Usar GET para criar registros.", "Retornar 200 para erros."],
          lab: "Liste cinco endpoints de uma API de biblioteca com métodos e status esperados."
        ,
          derivation: "Por que http e apis rest funciona assim: HTTP é o protocolo que sustenta a web; REST é um estilo de organizar recursos sobre ele. Passo a passo do mecanismo: Uma requisição tem método, URL, cabeçalhos e corpo. Métodos comuns: GET, POST, PUT, PATCH e DELETE. Códigos de status agrupam sucesso (2xx), redirecionamento (3xx), erro do cliente (4xx) e erro do servidor (5xx). REST trata recursos com URLs nomeadas e usa o método para expressar a operação. Idempotência e statelessness simplificam escalabilidade. Consequência prática: ao aplicar HTTP (Protocolo de aplicação para troca de mensagens entre cliente e servidor.), o comportamento fica previsível — por exemplo em `GET /alunos/42`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — HTTP e APIs REST: `GET /alunos/42`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de HTTP (Protocolo de aplicação para troca de mensagens entre cliente e servidor.). Passo 3 (observação): observe a saída/estado. Recupera o aluno com id 42. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — HTTP e APIs REST: `404`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de REST (Estilo arquitetural baseado em recursos e operações HTTP.). Passo 3 (observação): observe a saída/estado. Recurso não encontrado. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é HTTP e como isso aparece em HTTP e APIs REST?","O que é REST e como isso aparece em HTTP e APIs REST?","O que é método HTTP e como isso aparece em HTTP e APIs REST?","O que é código de status e como isso aparece em HTTP e APIs REST?","Em HTTP e APIs REST, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico HTTP e APIs REST com minhas palavras e dou um exemplo correto.","Resolvo um exercício de HTTP e APIs REST sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a HTTP em HTTP e APIs REST."],
          tags: ["engenharia-software","http","rest"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de HTTP e APIs REST antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em HTTP e APIs REST, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Identifique requisito/risco.","Implemente a menor mudança verificável.","Rode teste/lint/build.","curl -i http://localhost:3000/endpoint","Valide status code + body","Cheque contrato/schema","Rodar build local antes de push"],
          pitfalls: ["Usar GET para criar registros.","Retornar 200 para erros.","Quebrar contrato sem versionamento.","Otimizar antes de medir.","Misturar refactor com mudança de comportamento."]}),
        L("Autenticação e autorização",
          "Diferenciar identidade de permissões e aplicar práticas seguras.",
          "HTTP e noção de segurança.",
          "Autenticação responde 'quem é você?'; autorização responde 'o que você pode fazer?'.",
          "Sessões mantêm estado no servidor com um cookie; tokens como JWT carregam informações assinadas no cliente. OAuth 2.0 delega acesso; OpenID Connect acrescenta identidade. Senhas devem ser armazenadas com hash salgado e lento, nunca em texto claro. Autorização pode ser baseada em papéis ou em atributos, e deve ser aplicada também no servidor.",
        [
          ["autenticação", "Processo de verificar a identidade de um usuário ou serviço."],
          ["autorização", "Processo de conceder ou negar acesso a um recurso."],
          ["JWT", "Token assinado que transporta informações de forma verificável."],
          ["hash salgado", "Técnica que adiciona dado aleatório antes de gerar o hash da senha."],
          ["OAuth", "Protocolo de delegação de acesso entre serviços."]
        ],
        {
          ex: [["401", "Não autenticado."], ["403", "Autenticado, mas sem permissão."]],
          er: ["Confiar apenas na validação do frontend.", "Guardar tokens sensíveis em localStorage sem precaução."]
        ,
          derivation: "Por que autenticação e autorização funciona assim: Autenticação responde 'quem é você?'; autorização responde 'o que você pode fazer?'. Passo a passo do mecanismo: Sessões mantêm estado no servidor com um cookie; tokens como JWT carregam informações assinadas no cliente. OAuth 2.0 delega acesso; OpenID Connect acrescenta identidade. Senhas devem ser armazenadas com hash salgado e lento, nunca em texto claro. Autorização pode ser baseada em papéis ou em atributos, e deve ser aplicada também no servidor. Consequência prática: ao aplicar autenticação (Processo de verificar a identidade de um usuário ou serviço.), o comportamento fica previsível — por exemplo em `401`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Autenticação e autorização: `401`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de autenticação (Processo de verificar a identidade de um usuário ou serviço.). Passo 3 (observação): observe a saída/estado. Não autenticado. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Autenticação e autorização: `403`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de autorização (Processo de conceder ou negar acesso a um recurso.). Passo 3 (observação): observe a saída/estado. Autenticado, mas sem permissão. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é autenticação e como isso aparece em Autenticação e autorização?","O que é autorização e como isso aparece em Autenticação e autorização?","O que é JWT e como isso aparece em Autenticação e autorização?","O que é hash salgado e como isso aparece em Autenticação e autorização?","Em Autenticação e autorização, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Autenticação e autorização com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Autenticação e autorização sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a autenticação em Autenticação e autorização."],
          tags: ["engenharia-software","autenticação","autorização"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Autenticação e autorização antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Autenticação e autorização, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Identifique requisito/risco.","Implemente a menor mudança verificável.","Rode teste/lint/build.","Rodar build local antes de push","Verificar logs do pipeline","Rollback plan pronto"],
          pitfalls: ["Confiar apenas na validação do frontend.","Guardar tokens sensíveis em localStorage sem precaução.","Otimizar antes de medir.","Misturar refactor com mudança de comportamento."]})
      ]
    },
    {
      name: "Operações e projetos",
      lessons: [
        L("Docker e containers",
          "Entender containers, imagens e como reproduzir ambientes.",
          "Linux e linha de comando.",
          "Container é um processo isolado com seu próprio sistema de arquivos, não uma máquina virtual completa.",
          "Uma imagem é um modelo imutável construído em camadas; um container é uma instância em execução. Dockerfiles descrevem a construção. Namespaces e cgroups do kernel Linux fornecem isolamento e limites de recursos. Volumes persistem dados além do ciclo de vida do container.Builds em múltiplos estágios reduzem o tamanho final da imagem.",
        [
          ["container", "Processo isolado com ambiente próprio executado sobre o mesmo kernel."],
          ["imagem", "Modelo imutável usado para criar containers."],
          ["Dockerfile", "Arquivo com instruções para construir uma imagem."],
          ["volume", "Mecanismo que persiste dados fora do sistema de arquivos do container."],
          ["camada", "Parte de uma imagem resultante de uma instrução do Dockerfile."]
        ],
        {
          ex: [["docker build -t app .", "Constrói uma imagem chamada app."], ["docker run -p 8080:80 app", "Executa o container expondo a porta."]],
          er: ["Rodar containers como root sem necessidade.", "Guardar dados importantes apenas dentro do container."],
          lab: "Escreva um Dockerfile simples e explique cada instrução."
        ,
          derivation: "Por que docker e containers funciona assim: Container é um processo isolado com seu próprio sistema de arquivos, não uma máquina virtual completa. Passo a passo do mecanismo: Uma imagem é um modelo imutável construído em camadas; um container é uma instância em execução. Dockerfiles descrevem a construção. Namespaces e cgroups do kernel Linux fornecem isolamento e limites de recursos. Volumes persistem dados além do ciclo de vida do container.Builds em múltiplos estágios reduzem o tamanho final da imagem. Consequência prática: ao aplicar container (Processo isolado com ambiente próprio executado sobre o mesmo kernel.), o comportamento fica previsível — por exemplo em `docker build -t app .`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Docker e containers: `docker build -t app .`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de container (Processo isolado com ambiente próprio executado sobre o mesmo kernel.). Passo 3 (observação): observe a saída/estado. Constrói uma imagem chamada app. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Docker e containers: `docker run -p 8080:80 app`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de imagem (Modelo imutável usado para criar containers.). Passo 3 (observação): observe a saída/estado. Executa o container expondo a porta. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é container e como isso aparece em Docker e containers?","O que é imagem e como isso aparece em Docker e containers?","O que é Dockerfile e como isso aparece em Docker e containers?","O que é volume e como isso aparece em Docker e containers?","Em Docker e containers, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Docker e containers com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Docker e containers sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a container em Docker e containers."],
          tags: ["engenharia-software","container","imagem","docker","containers"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Docker e containers antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Docker e containers, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Identifique requisito/risco.","Implemente a menor mudança verificável.","Rode teste/lint/build.","Rodar build local antes de push","Verificar logs do pipeline","Rollback plan pronto","docker build -t app ."],
          pitfalls: ["Rodar containers como root sem necessidade.","Guardar dados importantes apenas dentro do container.","Otimizar antes de medir.","Misturar refactor com mudança de comportamento."]}),
        L("Observabilidade e monitoramento",
          "Coletar métricas, logs e traces para entender sistemas em produção.",
          "Logs e redes Linux.",
          "Observabilidade é a capacidade de responder perguntas sobre o sistema sem precisar adivinhar.",
          "Os três pilares são logs, métricas e traces. Logs registram eventos; métricas são medidas numéricas ao longo do tempo; traces seguem uma requisição entre serviços. SLOs definem níveis de serviço esperados e orçamentos de erro ajudam a equilibrar inovação e estabilidade. Alertas devem ser acionáveis, e dashboards devem responder perguntas reais.",
        [
          ["observabilidade", "Capacidade de inferir o estado interno de um sistema a partir de sinais externos."],
          ["métrica", "Medida numérica coletada ao longo do tempo."],
          ["trace", "Registro do caminho de uma requisição através de serviços."],
          ["SLO", "Objetivo de nível de serviço acordado para um sistema."],
          ["alerta acionável", "Alerta que exige e permite uma ação clara."]
        ],
        {
          ex: [["Latência p95", "Medida que mostra o pior tempo experimentado por 5% das requisições."], ["Trace distribuído", "Permite seguir uma requisição entre microsserviços."]],
          er: ["Criar alertas para tudo e gerar fadiga.", "Dashboards com gráficos que ninguém consulta."],
          lab: "Defina três métricas úteis para acompanhar este aplicativo de estudos."
        ,
          derivation: "Por que observabilidade e monitoramento funciona assim: Observabilidade é a capacidade de responder perguntas sobre o sistema sem precisar adivinhar. Passo a passo do mecanismo: Os três pilares são logs, métricas e traces. Logs registram eventos; métricas são medidas numéricas ao longo do tempo; traces seguem uma requisição entre serviços. SLOs definem níveis de serviço esperados e orçamentos de erro ajudam a equilibrar inovação e estabilidade. Alertas devem ser acionáveis, e dashboards devem responder perguntas reais. Consequência prática: ao aplicar observabilidade (Capacidade de inferir o estado interno de um sistema a partir de sinais externos.), o comportamento fica previsível — por exemplo em `Latência p95`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Observabilidade e monitoramento: `Latência p95`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de observabilidade (Capacidade de inferir o estado interno de um sistema a partir de sinais externos.). Passo 3 (observação): observe a saída/estado. Medida que mostra o pior tempo experimentado por 5% das requisições. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Observabilidade e monitoramento: `Trace distribuído`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de métrica (Medida numérica coletada ao longo do tempo.). Passo 3 (observação): observe a saída/estado. Permite seguir uma requisição entre microsserviços. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é observabilidade e como isso aparece em Observabilidade e monitoramento?","O que é métrica e como isso aparece em Observabilidade e monitoramento?","O que é trace e como isso aparece em Observabilidade e monitoramento?","O que é SLO e como isso aparece em Observabilidade e monitoramento?","Em Observabilidade e monitoramento, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Observabilidade e monitoramento com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Observabilidade e monitoramento sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a observabilidade em Observabilidade e monitoramento."],
          tags: ["engenharia-software","observabilidade","métrica","monitoramento"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Observabilidade e monitoramento antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Observabilidade e monitoramento, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Identifique requisito/risco.","Implemente a menor mudança verificável.","Rode teste/lint/build.","Rodar build local antes de push","Verificar logs do pipeline","Rollback plan pronto"],
          pitfalls: ["Criar alertas para tudo e gerar fadiga.","Dashboards com gráficos que ninguém consulta.","Otimizar antes de medir.","Misturar refactor com mudança de comportamento."]})
      ]
    }
  ]
};
