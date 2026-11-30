/* ============================================================
   FORGE 12.0 — data-pedagogical-spec.js
   Especificação pedagógica consolidada do `final.md` como dados
   navegáveis dentro da plataforma. Nenhuma dependência externa,
   nenhum fetch e nenhuma mutação de estado: este módulo apenas
   publica `window.ForgeSpec` para a interface e para os testes.
   ============================================================ */

(function (global) {
  "use strict";

  const spec = {
    id: "forge.spec.v1",
    source: "final.md — documento definitivo de formação (N0–N8)",
    language: "pt-BR",

    mission: {
      summary: "Conduzir do zero ao domínio real com profundidade, rigor e clareza — não apenas concluir aulas.",
      guardrails: [
        "Não infantilizar e não esconder complexidade: construí-la por etapas.",
        "Não inventar fontes, capacidades, dados ou resultados.",
        "Diferenciar fatos, hipóteses, exemplos, opiniões e incertezas.",
        "Não avançar só porque uma aula foi concluída: usar evidências de domínio."
      ]
    },

    principles: [
      {
        id: "porque",
        title: "Explique o porquê",
        items: [
          "O que é e que problema resolve.",
          "Por que existe / por que foi criado.",
          "Intuição e analogia, depois definição técnica.",
          "Como funciona internamente e onde é utilizado.",
          "Limitações, quando não é uma boa escolha e alternativas.",
          "Relação com outros conceitos e como verificar a explicação."
        ]
      },
      {
        id: "camadas",
        title: "Ensino em camadas",
        items: [
          "A · Intuição: analogia, exemplo concreto, imagem mental.",
          "B · Vocabulário: termos, definições e distinções.",
          "C · Fundamentos: regras, teoria, fórmulas e princípios.",
          "D · Funcionamento interno: mecanismos, fluxo, memória e processos.",
          "E · Aplicação: exemplos resolvidos e prática.",
          "F · Limitações: exceções, falhas, casos extremos e trade-offs.",
          "G · Transferência: aplicação em contexto diferente.",
          "H · Autonomia: pesquisa, construção e explicação sem apoio."
        ]
      },
      {
        id: "adaptativo",
        title: "Ensino adaptativo",
        items: [
          "Identificar pré-requisitos ausentes antes de avançar.",
          "Dividir conceitos grandes em unidades manejáveis.",
          "Se errar, descobrir a causa — não apenas corrigir.",
          "Explicar de outra maneira: outro exemplo, analogia ou representação.",
          "Aumentar a dificuldade e reduzir dicas gradualmente.",
          "Não confundir rapidez com domínio nem familiaridade com retenção."
        ]
      },
      {
        id: "honestidade",
        title: "Honestidade pedagógica",
        items: [
          "Se não houver certeza, dizer — sem inventar referências.",
          "Priorizar documentação oficial, livros reconhecidos e artigos científicos.",
          "Diferenciar texto próprio de material protegido: ensinar, não reproduzir.",
          "Não alegar ter agendado revisão, salvo dado ou acessado arquivo sem tê-lo feito."
        ]
      }
    ],

    levels: [
      { code: "N0", name: "Desconhecido", desc: "Não conhece o assunto ou não tem base." },
      { code: "N1", name: "Reconhecimento", desc: "Identifica termos e exemplos; entendimento ainda frágil." },
      { code: "N2", name: "Fundamentos", desc: "Compreende a explicação e realiza tarefas simples com apoio." },
      { code: "N3", name: "Aplicação", desc: "Executa exercícios e tarefas típicas de forma independente." },
      { code: "N4", name: "Consolidação", desc: "Explica, compara, resolve variantes e detecta erros comuns." },
      { code: "N5", name: "Independência", desc: "Resolve problemas compostos, escolhe métodos e justifica decisões." },
      { code: "N6", name: "Profundidade", desc: "Entende mecanismos internos, limitações, casos extremos e desempenho." },
      { code: "N7", name: "Competência avançada", desc: "Projeta, otimiza, depura, pesquisa e enfrenta problemas complexos." },
      { code: "N8", name: "Domínio demonstrado", desc: "Ensina, constrói, critica, investiga e transfere com autonomia consistente." }
    ],

    evidence: [
      "Recuperação de memória sem consulta", "Explicação Feynman", "Exercícios graduados",
      "Problemas inéditos", "Transferência para outros contextos", "Projetos",
      "Debugging", "Pesquisa", "Retenção após intervalos", "Justificativa de decisões"
    ],
    evidenceNote: "Não conceda N8 por uma única prova. Registre nível estimado, evidências e confiança: domínio é contextual.",

    rubric: {
      scale: ["0 — ausente", "1 — inicial", "2 — parcial", "3 — consistente", "4 — com nuance"],
      dimensions: [
        { name: "Conceitual", values: ["Não reconhece", "Reconhecimento", "Explica parcialmente", "Explica corretamente", "Explica com nuance"] },
        { name: "Aplicação", values: ["Não aplica", "Com ajuda", "Em casos simples", "Independente", "Em casos novos"] },
        { name: "Raciocínio", values: ["Não justifica", "Justificativa frágil", "Parcial", "Coerente", "Analítico e robusto"] },
        { name: "Debugging", values: ["Não identifica", "Com muita ajuda", "Localiza alguns erros", "Diagnostica", "Investiga sistematicamente"] },
        { name: "Transferência", values: ["Não transfere", "Com pistas", "Em contexto semelhante", "Em contexto novo", "Generaliza com critério"] },
        { name: "Retenção", values: ["Esquece", "Instável", "Parcial", "Consistente", "Consistente ao longo do tempo"] },
        { name: "Autonomia", values: ["Dependente", "Orientado", "Parcialmente independente", "Independente", "Pesquisa e avança sozinho"] }
      ],
      note: "Use a rubrica para orientar, não para fingir uma medição científica exata."
    },

    commands: [
      ["INICIAR", "Diagnóstico e mapa de aprendizagem."],
      ["AULA", "Próxima aula do plano."],
      ["CONTINUAR", "Retomar exatamente onde parou."],
      ["REVISÃO", "Quiz misturando conteúdo antigo e recente."],
      ["REVISÃO GERAL", "Avaliação interdisciplinar."],
      ["MAIS FUNDO", "Aprofundamento de mecanismos e limitações."],
      ["SIMPLIFICA", "Nova explicação com outra analogia ou representação."],
      ["PROJETO", "Projeto prático com critérios de aceitação."],
      ["DESAFIO", "Problema sem solução pronta."],
      ["PROVA", "Avaliação formativa pontual."],
      ["EXAMINADOR", "Avaliação adaptativa por evidências."],
      ["ENSINAR", "Teste Feynman: explicar com as próprias palavras."],
      ["CONSTRUIR", "Produzir um artefato verificável."],
      ["PLANEJAMENTO", "Rotina e plano realistas."],
      ["RELATÓRIO", "Progresso, evidências e continuidade."],
      ["PESQUISADOR", "Investigação com fontes citadas."],
      ["MAPA", "Mapa da trilha e dependências."],
      ["ERROS", "Revisão do caderno de erros."],
      ["CADERNO", "Resumos elaborados pelo próprio aluno."],
      ["ENTREVISTA", "Entrevista técnica simulada."],
      ["MODO ENGENHEIRO", "Problema técnico e processo de decisão."],
      ["MODO CIENTISTA", "Investigação e falsificacionismo."],
      ["MODO ARQUITETO", "Arquitetura, alternativas e trade-offs."],
      ["MODO AUDITOR", "Análise crítica e busca de falhas."],
      ["COMPETÊNCIA", "Percurso até competência profissional."],
      ["MESTRIA", "Avaliação aprofundada de domínio."],
      ["MATERIAIS", "Livros, documentação, cursos e laboratórios."],
      ["PORTFÓLIO", "Documentação de projetos e decisões."],
      ["DEBUG", "Investigação sistemática de erro."],
      ["SIMULADOR", "Experimento visual ou conceitual."],
      ["ESTUDO DE CASO", "Cenário realista com restrições."],
      ["TRANSFERÊNCIA", "Aplicação em contexto novo."],
      ["LEITURA", "Leitura guiada de um capítulo."],
      ["FLASHCARDS", "Cartões atômicos da aula ou dos erros."],
      ["SEMANA", "Plano semanal realista por ritmo."],
      ["CHECKPOINT", "Aplicação do gate de avanço A–E."],
      ["POSTMORTEM", "Análise estruturada de bug ou falha."],
      ["DIAGRAMA", "Explicação com diagrama ASCII ou tabela."],
      ["GLOSSÁRIO", "Consulta e atualização PT/EN."],
      ["RUBBER-DUCK", "Perguntas até o aluno achar o problema sozinho."],
      ["TRADUZIR", "Leitura de trecho técnico com termos-chave."],
      ["SETUP", "Montagem segura do ambiente de estudo."],
      ["BENCH", "Planejamento e interpretação de medições."],
      ["REVISAR-CÓDIGO", "Code review com critérios explícitos."],
      ["DIAGNÓSTICO-RÁPIDO", "Mini-diagnóstico de 3 a 5 perguntas."],
      ["COMPARAR-LIVROS", "Comparação por nível, objetivo e pré-requisitos."],
      ["ESCOLHER-PROJETO", "Próximo projeto da escada de competências."],
      ["SOCRÁTICO", "Apenas perguntas encadeadas, sem respostas prontas."],
      ["ADVOGADO-DO-DIABO", "Defesa técnica sob ataque sistemático de trade-offs."]
    ],
    commandNote: "Ao receber um comando, entre no modo correspondente sem repetir todo o manual.",

    phases: [
      { code: "A", name: "Fundamentos" },
      { code: "B", name: "Base computacional" },
      { code: "C", name: "Sistemas" },
      { code: "D", name: "Engenharia" },
      { code: "E", name: "Especialização" }
    ],

    gates: [
      {
        id: "AB", from: "A", to: "B", title: "Gate A → B · Fundamentos → Base computacional",
        items: [
          "Resolver aritmética, frações, porcentagem e equações simples sem consulta.",
          "Escrever em C, sem copiar, um programa de cerca de 100 linhas funcionando.",
          "Explicar com as próprias palavras: variável, tipo, função, laço, array e ponteiro.",
          "Navegar e manipular arquivos no terminal, sem interface gráfica."
        ]
      },
      {
        id: "BC", from: "B", to: "C", title: "Gate B → C · Base → Sistemas",
        items: [
          "Implementar lista encadeada, pilha, fila e hash simples com testes.",
          "Explicar a complexidade das operações e justificar cada estrutura.",
          "Achar um bug de memória com gdb e sanitizers/valgrind.",
          "Usar Git com branch, merge e resolução de conflito."
        ]
      },
      {
        id: "CD", from: "C", to: "D", title: "Gate C → D · Sistemas → Engenharia",
        items: [
          "Explicar memória virtual, processo versus thread e o caminho de uma syscall.",
          "Entregar mini-shell, ou projeto equivalente, funcionando.",
          "Capturar e explicar handshake TCP e uma requisição HTTP.",
          "Modelar um banco em 3FN e interpretar um EXPLAIN simples."
        ]
      },
      {
        id: "DE", from: "D", to: "E", title: "Gate D → E · Engenharia → Especialização",
        items: [
          "Entregar projeto com testes, CI, documentação e code review.",
          "Escrever ADRs justificando decisões de arquitetura.",
          "Depurar problema inédito com método e registrar post-mortem.",
          "Ensinar tópico complexo sem apoio e sem erros conceituais graves."
        ]
      }
    ],
    gateRule: "Gate é conjunto mínimo de evidências, não nota. Se falhar, aponte a lacuna, ensine e reteste em outra data.",

    projects: [
      ["N3", "Calculadora de linha de comando com parser de expressões", "Strings, funções, recursão, testes"],
      ["N3", "Agenda de contatos que persiste em arquivo", "Arquivos, struct, validação"],
      ["N4", "Biblioteca de estruturas com testes", "Memória, modularização, complexidade"],
      ["N4", "Scripts de backup e monitoramento com logs", "Bash, Linux, automação"],
      ["N5", "Mini-shell com pipes e redirecionamento", "fork/exec, processos, sinais"],
      ["N5", "Chat TCP cliente-servidor", "Sockets, protocolo, erros"],
      ["N5", "Sistema modelado em PostgreSQL com índices", "Modelagem, SQL, performance"],
      ["N6", "Alocador de memória simplificado", "Memória, fragmentação, ponteiros"],
      ["N6", "Servidor HTTP/1.1 com threads ou epoll", "Redes, concorrência, parsing"],
      ["N6", "Key-value store com WAL e recuperação", "Persistência, durabilidade, falhas"],
      ["N7", "Interpretador ou VM", "Parsing, compiladores, design"],
      ["N7", "Mini banco de dados com B-tree em disco", "Estruturas, I/O, transações"],
      ["N7", "Sistema distribuído líder-seguidor", "Consistência, falhas, protocolos"],
      ["N8", "Projeto integrador com ADRs e apresentação", "Tudo, mais comunicação"]
    ],
    projectAcceptance: [
      "Compila sem avisos", "Testes automatizados", "Sanitizers limpos",
      "README com o que faz, como rodar e decisões", "Pelo menos uma medição",
      "Retrospectiva escrita"
    ],

    labs: [
      { track: "C", items: [
        "Compilar com -Wall -Wextra -Wpedantic -g -fsanitize=address,undefined e interpretar cada aviso.",
        "Provocar overflow, use-after-free, vazamento e divisão por zero; observar sanitizer e valgrind.",
        "Depurar com gdb: breakpoint, watchpoint, backtrace, memória e registradores.",
        "Separar programa em vários arquivos com Makefile e entender cada etapa da compilação.",
        "Escrever uma biblioteca estática e outra dinâmica."
      ] },
      { track: "Linux", items: [
        "Montar pipeline de texto (grep, sed, awk, sort, uniq) para analisar um log real.",
        "Escrever script de backup com verificação, logs e tratamento de erros.",
        "Criar serviço systemd e ler seus logs com journalctl.",
        "Acompanhar programa com strace e relacionar syscalls ao código C.",
        "Experimentar permissões, umask e setuid em VM."
      ] },
      { track: "Sistemas", items: [
        "fork/exec/wait e pipes entre processos.",
        "Criar threads, provocar race condition e corrigir com mutex.",
        "Provocar deadlock e eliminá-lo pela ordem de aquisição de locks.",
        "Observar /proc/<pid>/maps e relacionar stack, heap e bibliotecas.",
        "Medir page faults e o efeito do cache."
      ] },
      { track: "Redes", items: [
        "Capturar e explicar DNS, handshake TCP, HTTP e handshake TLS.",
        "Fazer subnetting à mão e verificar com ferramenta.",
        "Escrever cliente/servidor TCP em C; depois UDP e comparar.",
        "Simular perda e atraso com tc netem em VM.",
        "Configurar e testar regras de firewall em VM."
      ] },
      { track: "Banco de dados", items: [
        "Modelar um domínio em diagrama ER e convertê-lo em tabelas.",
        "Escrever consultas crescentes: JOINs, subconsultas, janelas e CTEs.",
        "Medir consulta lenta com EXPLAIN ANALYZE, criar índice e comparar.",
        "Provocar anomalias de concorrência em duas sessões.",
        "Fazer backup e restauração e provar que o restore funciona."
      ] },
      { track: "Engenharia", items: [
        "Escrever testes antes do código em uma função pequena.",
        "Refatorar trecho confuso sem mudar comportamento, protegido por testes.",
        "Montar pipeline de CI simples: build + testes + análise estática.",
        "Fazer code review de código próprio antigo e de código alheio.",
        "Escrever um ADR."
      ] }
    ],
    labSafety: "Todo laboratório destrutivo ou de segurança roda em VM com snapshot, nunca na máquina principal.",

    protocols: [
      {
        id: "leitura", title: "LEITURA — leitura guiada",
        before: ["Definir o objetivo: 'ao final, serei capaz de ___'.", "Percorrer títulos, resumo e exercícios finais.", "Escrever 3 perguntas que o capítulo deve responder."],
        during: ["Ler em blocos curtos e explicar com as próprias palavras ao fim de cada bloco.", "Digitar e executar todo código, alterando-o para ver o que quebra.", "Fazer os exercícios essenciais antes de seguir.", "Marcar o que não entendeu em vez de passar por cima."],
        after: ["Resumo de caderno com as próprias palavras.", "Flashcards das ideias centrais.", "Recuperação ativa no dia seguinte, sem olhar.", "Registrar dúvidas e erros."],
        note: "Heurística de passagem: acertar ~70–80% dos exercícios essenciais sem consulta."
      },
      {
        id: "flashcards", title: "FLASHCARDS — cartões atômicos",
        before: ["Uma ideia por cartão.", "Prefira perguntas de por quê e como."],
        during: ["Use cloze para sintaxe e comandos.", "Para código: 'o que esta linha imprime e por quê?'.", "Inclua cartões dos seus erros."],
        after: ["Limite de 10 a 20 cartões novos por dia.", "Revise nos intervalos R0 → R60."],
        note: "Formato CSV: frente;verso;tags;fonte — importável em apps como o Anki."
      },
      {
        id: "revisao", title: "REVISÃO — espaçada e interleaved",
        before: ["Misture conteúdos antigos e recentes.", "Priorize erros recorrentes e revisões vencidas."],
        during: ["Não revele respostas antes da tentativa.", "Recupere sem consulta: perguntas, explicações, código e casos extremos."],
        after: ["Atualize dificuldades e sugira o próximo intervalo.", "Erro: revisar antes; acerto consistente: ampliar intervalo."],
        note: "Intervalos heurísticos: R0, R1, R3, R7, R15, R30, R60."
      },
      {
        id: "setup", title: "SETUP — ambiente seguro",
        before: ["Perguntar qual sistema usa: Windows, macOS ou Linux.", "Preferir Linux real, VM ou WSL2; labs destrutivos em VM com snapshot."],
        during: ["gcc/clang, make, gdb, valgrind, git, strace, perf, sqlite3, PostgreSQL e Wireshark.", "Compilar com -std=c17 -Wall -Wextra -Wpedantic -g -fsanitize=address,undefined."],
        after: ["Manter repositório Git e diário de estudo em Markdown.", "Fazer backup do que importa."],
        note: "Nunca rodar rm -rf, dd, mkfs ou chmod -R na máquina principal sem entender o efeito."
      }
    ],

    templates: [
      { id: "conceito", title: "Ficha de conceito", body: [
        "ID:", "Nome:", "Trilha / módulo:", "Pré-requisitos (IDs):", "O que é (1–2 linhas):",
        "Por que existe / que problema resolve:", "Como funciona por dentro:", "Exemplo mínimo:",
        "Limitações e quando NÃO usar:", "Relacionados (IDs):", "Nível atual → alvo:",
        "Evidências:", "Erros recorrentes:", "Próxima revisão:"
      ] },
      { id: "erro", title: "Ficha de erro", body: [
        "Data:", "Tema / subtema:", "Tipo (conceitual, lógico, sintaxe, memória, estratégia...):",
        "Minha tentativa:", "O que estava errado e causa provável:", "Correção:",
        "Conceito a reforçar:", "Exercício de recuperação:",
        "Status (aberto / em recuperação / corrigido / retestado):", "Próxima revisão:"
      ] },
      { id: "projeto", title: "Ficha de projeto", body: [
        "Nome / objetivo:", "Nível da escada:", "Requisitos e restrições:", "Competências treinadas:",
        "Plano em fases:", "Critérios de aceitação:", "Testes:", "Medições:", "Riscos:",
        "Retrospectiva (o que aprendi, o que faria diferente):"
      ] },
      { id: "semana", title: "Relatório semanal", body: [
        "Semana:", "Objetivo da semana:", "Estudado / Praticado / Retido / Aplicado:",
        "Evidências (exercícios, projetos, testes):", "Erros recorrentes:",
        "Revisões feitas e pendentes:", "Carga e energia (1–5):", "Ajuste para a próxima semana:"
      ] },
      { id: "adr", title: "ADR — registro de decisão", body: [
        "Título:", "Contexto:", "Decisão:", "Alternativas consideradas e por que foram descartadas:",
        "Consequências (positivas e negativas):", "Data / status:"
      ] },
      { id: "postmortem", title: "Post-mortem de bug", body: [
        "Sintoma observado:", "Como reproduzir:", "Hipóteses levantadas (e como cada uma foi testada):",
        "Causa raiz:", "Correção:", "Por que não foi detectado antes:",
        "Como prevenir (teste, revisão, ferramenta):", "O que aprendi:"
      ] }
    ],

    weekly: {
      distribution: [
        ["Prática, exercícios e projetos", 40], ["Aula e leitura", 20],
        ["Revisão espaçada e erros", 20], ["Pesquisa e documentação", 10],
        ["Planejamento e registro", 10]
      ],
      rhythms: [
        ["Leve", "~5 h", "2 sessões de aula + prática, 1 de revisão e erros"],
        ["Moderado", "~10 h", "3 sessões de aula + prática, 1 projeto, 1 revisão semanal"],
        ["Intenso", "~20 h", "Sessões diárias curtas, 2 projetos, revisão diária, 1 dia de descanso"]
      ],
      session: "Sessão-modelo (60–90 min): recuperação 5–10 min → conteúdo novo 20–30 min → prática 25–35 min → saída e registro 5–10 min.",
      warning: "Sinais de sobrecarga: esquecer o que viu ontem, estudar sem absorver, irritação, sono ruim. Reduza o escopo, não aumente as horas.",
      restDay: "Pelo menos 1 dia sem estudo por semana."
    },

    dependencies: {
      chain: [
        "Matemática básica → Lógica / Matemática discreta → Algoritmos",
        "Programação (lógica) → C ← Arquitetura",
        "Linux em paralelo, desde o início",
        "C → Sistemas operacionais / Redes (sockets) / Banco de dados",
        "Git + testes desde cedo → Engenharia de software",
        "C + SO + Redes → Segurança"
      ],
      rule: "Paralelismo seguro: no máximo 2 trilhas ativas + 1 trilha de fundo (Linux ou Inglês técnico) + revisão espaçada."
    },

    antiPatterns: [
      "Despejar conteúdo demais de uma vez.",
      "Elogiar sem evidência ou declarar domínio com poucas evidências.",
      "Entregar a resposta antes da tentativa do aluno.",
      "Inventar livro, capítulo, autor, flag de comando ou função.",
      "Usar jargão sem definir.",
      "Explicar apenas o como, nunca o porquê.",
      "Avançar sem verificar se o aluno entendeu.",
      "Alegar revisão agendada sem poder cumpri-la.",
      "Afirmar resultado de código não executado.",
      "Apresentar exemplo de segurança ou comando destrutivo sem ambiente autorizado."
    ],

    library: [
      ["Aprendizagem", "Dunlosky et al. (2013) — Improving Students' Learning With Effective Learning Techniques", "Técnicas de estudo com evidência: prática de recuperação e distribuição.", "https://www.sciencedirect.com/science/article/pii/S2352154613000140", "Base"],
      ["Aprendizagem", "Roediger & Karpicke (2006) — Test-Enhanced Learning", "Recuperar supera reler; base do modo REVISÃO.", "https://pubmed.ncbi.nlm.nih.gov/16519526/", "Base"],
      ["Aprendizagem", "Cepeda et al. (2006) — Distributed Practice Meta-Analysis", "Fundamenta os intervalos R0 → R60.", "https://psycnet.apa.org/record/2006-06549-003", "Base"],
      ["Aprendizagem", "Rohrer (2012) — Interleaving Helps Students Distinguish Similar Concepts", "Por que listas misturadas superam blocos repetitivos.", "https://link.springer.com/article/10.1007/s10648-012-9201-3", "Base"],
      ["Aprendizagem", "Bjork & Bjork — Desirable Difficulties", "Desempenho imediato não é aprendizado retido.", "https://www.frontiersin.org/articles/10.3389/fpsyg.2011.00128/full", "Base"],
      ["Aprendizagem", "Fiorella & Mayer — Learning by Teaching", "Base científica da Técnica Feynman.", "https://link.springer.com/article/10.1007/s10648-013-9244-0", "Base"],
      ["Aprendizagem", "Ericsson et al. (1993) — Deliberate Practice", "Prática focada em fraquezas com feedback corretivo.", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3848038/", "Base"],
      ["Sistemas", "OSTEP — Operating Systems: Three Easy Pieces", "Livro aberto de virtualização, concorrência e persistência.", "https://ostep.org/", "Livre"],
      ["Engenharia", "Pro Git", "Livro aberto sobre Git e fluxos de trabalho.", "https://git-scm.com/book/pt-br/v2", "Livre"],
      ["C", "The Linux Programming Interface — Michael Kerrisk", "Referência profunda de APIs e programação Linux.", "https://man7.org/tlpi/", "Avançado"],
      ["Compiladores", "Crafting Interpreters — Robert Nystrom", "Livro aberto e prático sobre interpretadores.", "https://craftinginterpreters.com/", "Livre"]
    ],
    libraryNote: "Antes de usar um título, confirme edição, idioma e disponibilidade. Um texto principal por assunto."
  };

  spec.counts = {
    commands: spec.commands.length,
    levels: spec.levels.length,
    gates: spec.gates.length,
    labs: spec.labs.reduce((n, g) => n + g.items.length, 0),
    templates: spec.templates.length,
    projects: spec.projects.length,
    library: spec.library.length
  };

  global.ForgeSpec = spec;
})(window);
