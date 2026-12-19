/* ============================================================
   FORGE â€” data.js
   CurrÃ­culo, flashcards, biblioteca, projetos
   ============================================================ */

/* --- Helpers de construÃ§Ã£o do currÃ­culo ------------------- */

// Gera atÃ© 10 questÃµes de mÃºltipla escolha a partir dos fatos-chave da aula.
// Formato: [enunciado, respostaCorreta, distrator1, distrator2]
function buildQuestions(facts, extra) {
  const qs = (extra || []).slice();
  const defs = facts.map(f => f[1]);

  facts.forEach((f, i) => {
    const others = defs.filter((_, j) => j !== i);
    qs.push([`O que significa "${f[0]}"?`, f[1], others[0], others[1]]);
  });

  facts.forEach((f, i) => {
    const others = facts.filter((_, j) => j !== i);
    qs.push([`Qual conceito corresponde a: "${f[1]}"?`, f[0], others[0][0], others[1][0]]);
  });

  return qs.slice(0, 10);
}

// Cria uma aula completa a partir de uma descriÃ§Ã£o compacta.
// Campos opcionais (EnciclopÃ©dia, Fase 1) permitem conteÃºdo rico sem reescrever
// as 189 aulas existentes: derivation, workedExamples, recallQuestions,
// masteryCriteria, tags e estimatedEffort. `definitions`/`commonMistakes` sÃ£o
// aliases legÃ­veis de `facts`/`errors` para o novo schema.
function L(title, objective, prereq, intuition, explain, facts, opts) {
  const o = opts || {};
  const definitions = Array.isArray(facts) ? facts : [];
  const commonMistakes = o.er || [];
  return {
    title,
    objective,
    prereq,
    intuition,
    explain,
    definitions,
    commonMistakes,
    derivation: o.derivation || "",
    workedExamples: Array.isArray(o.workedExamples) ? o.workedExamples : [],
    recallQuestions: Array.isArray(o.recallQuestions) ? o.recallQuestions : [],
    masteryCriteria: Array.isArray(o.masteryCriteria) ? o.masteryCriteria : [],
    tags: Array.isArray(o.tags) ? o.tags : [],
    estimatedEffort: Number(o.estimatedEffort) || 0,
    // Campos aditivos (aprofundamento) — opcionais, retrocompatíveis.
    tdahTips: Array.isArray(o.tdahTips) ? o.tdahTips : [],
    mustKnowCommands: Array.isArray(o.mustKnowCommands) ? o.mustKnowCommands : [],
    pitfalls: Array.isArray(o.pitfalls) ? o.pitfalls : [],
    // Campos legados â€” preservados para nÃ£o quebrar renderizadores existentes.
    examples: o.ex || [],
    errors: commonMistakes,
    lab: o.lab || "Pratique os conceitos desta aula no laboratÃ³rio correspondente e registre suas dÃºvidas.",
    reference: o.ref || "Consulte a biblioteca da plataforma e a documentaÃ§Ã£o oficial do tema.",
    exercises: buildQuestions(definitions, o.qs)
  };
}

const CURRICULUM = {};
// FORGE 10.0: os mÃ³dulos aditivos (grafo, tutor, sala) rodam dentro de IIFEs
// e precisam da mesma referÃªncia que os scripts clÃ¡ssicos usam por escopo lÃ©xico.
window.CURRICULUM = CURRICULUM;

// Cada item: [Ã¡rea, recurso, como usar, URL, nÃ­vel]. Itens legados recebem "Todos".
const LIBRARY_BASE = [
  ["MatemÃ¡tica","Fundamentos de MatemÃ¡tica Elementar â€” Gelson Iezzi","Base de aritmÃ©tica, Ã¡lgebra, funÃ§Ãµes e trigonometria.","https://www.editorasaraiva.com.br/"],
  ["MatemÃ¡tica","CÃ¡lculo â€” James Stewart","CÃ¡lculo diferencial e integral com aplicaÃ§Ãµes.","https://www.cengage.com/"],
  ["MatemÃ¡tica","CÃ¡lculo â€” Guidorizzi","Tratamento universitÃ¡rio de cÃ¡lculo em portuguÃªs.","https://www.grupogen.com.br/"],
  ["MatemÃ¡tica","Introduction to Linear Algebra â€” Gilbert Strang","Ãlgebra linear com foco conceitual e aplicaÃ§Ãµes.","https://math.mit.edu/~gs/linearalgebra/"],
  ["MatemÃ¡tica","Discrete Mathematics and Its Applications â€” Rosen","LÃ³gica, conjuntos, grafos e combinatÃ³ria.","https://www.mheducation.com/"],
  ["MatemÃ¡tica","Khan Academy","PrÃ¡tica guiada de aritmÃ©tica, Ã¡lgebra e cÃ¡lculo.","https://pt.khanacademy.org/math"],
  ["MatemÃ¡tica","3Blue1Brown","IntuiÃ§Ãµes visuais de Ã¡lgebra linear e cÃ¡lculo.","https://www.3blue1brown.com/"],
  ["MatemÃ¡tica","Universo Narrado","Aulas e aprofundamento em matemÃ¡tica e fÃ­sica.","https://www.youtube.com/@UniversoNarrado"],
  ["C","The C Programming Language â€” Kernighan & Ritchie","ClÃ¡ssico conciso; complemente com C moderno.","https://www.pearson.com/"],
  ["C","C Programming: A Modern Approach â€” K. N. King","Curso-texto didÃ¡tico e abrangente de C.","https://knking.com/books/c2/"],
  ["C","CS:APP â€” Bryant & O'Hallaron","Conecta C, mÃ¡quina, memÃ³ria, assembly e sistemas.","https://csapp.cs.cmu.edu/"],
  ["C","Exercism C Track","ExercÃ­cios prÃ¡ticos e feedback de cÃ³digo.","https://exercism.org/tracks/c"],
  ["C","Compiler Explorer","Explora como compiladores traduzem cÃ³digo.","https://godbolt.org/"],
  ["Linux","The Linux Command Line â€” William Shotts","Livro gratuito sobre shell e linha de comando.","https://linuxcommand.org/tlcl.php"],
  ["Linux","How Linux Works â€” Brian Ward","Explica processos, boot, dispositivos e rede.","https://nostarch.com/howlinuxworks3"],
  ["Linux","The Linux Programming Interface â€” Michael Kerrisk","ReferÃªncia profunda de APIs e programaÃ§Ã£o Linux.","https://man7.org/tlpi/"],
  ["Linux","OverTheWire Bandit","Desafios progressivos de terminal e seguranÃ§a bÃ¡sica.","https://overthewire.org/wargames/bandit/"],
  ["Linux","OSTEP","Livro gratuito sobre sistemas operacionais: virtualizaÃ§Ã£o, concorrÃªncia e persistÃªncia.","https://ostep.org/"],
  ["Linux","GNU Bash Manual","ReferÃªncia oficial da linguagem Bash.","https://www.gnu.org/software/bash/manual/"],
  ["Engenharia","Software Engineering â€” Ian Sommerville","Processos, requisitos, arquitetura e validaÃ§Ã£o.","https://www.pearson.com/"],
  ["Engenharia","Pro Git","Livro gratuito sobre Git e fluxos de trabalho.","https://git-scm.com/book/pt-br/v2"],
  ["Engenharia","CLRS â€” Introduction to Algorithms","Algoritmos, estruturas e anÃ¡lise formal.","https://mitpress.mit.edu/"],
  ["Engenharia","CS50","IntroduÃ§Ã£o prÃ¡tica Ã  ciÃªncia da computaÃ§Ã£o.","https://cs50.harvard.edu/x/"],
  ["Engenharia","Refactoring â€” Martin Fowler","TÃ©cnicas para melhorar estrutura sem mudar comportamento.","https://refactoring.com/"],
  ["Engenharia","Google Engineering Practices","Guia pÃºblico de revisÃ£o de cÃ³digo e prÃ¡ticas de engenharia.","https://google.github.io/eng-practices/"],
  ["Engenharia","The Pragmatic Programmer â€” Hunt & Thomas","HÃ¡bitos prÃ¡ticos de desenvolvimento e manutenÃ§Ã£o.","https://www.pragprog.com/titles/tpp20/"],
  ["Engenharia","SwEBOK â€” IEEE Computer Society","Corpo de conhecimento em Engenharia de Software.","https://www.computer.org/education/bodies-of-knowledge/software-engineering"],
  ["MatemÃ¡tica","OpenStax â€” Algebra and Trigonometry","Livro aberto revisado por pares, com exercÃ­cios.","https://openstax.org/details/books/algebra-and-trigonometry"],
  ["MatemÃ¡tica","OpenStax â€” Calculus Volume 1","CÃ¡lculo diferencial em texto aberto e gratuito.","https://openstax.org/details/books/calculus-volume-1"],
  ["MatemÃ¡tica","MIT OCW â€” 18.06 Linear Algebra","Curso de Ã¡lgebra linear do MIT com aulas e exercÃ­cios.","https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/"],
  ["MatemÃ¡tica","MIT OCW â€” 6.042J Mathematics for CS","LÃ³gica, provas, grafos e probabilidade para computaÃ§Ã£o.","https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/"],
  ["MatemÃ¡tica","LibreTexts â€” Probability and Statistics","Material aberto de probabilidade e estatÃ­stica.","https://stats.libretexts.org/"],
  ["C","C FAQ â€” Steve Summit","Respostas clÃ¡ssicas sobre armadilhas e comportamento de C.","http://www.c-faq.com/"],
  ["C","cppreference â€” C","ReferÃªncia legÃ­vel da biblioteca e da linguagem C.","https://en.cppreference.com/w/c.html"],
  ["Linux","Linux Kernel Documentation","DocumentaÃ§Ã£o oficial do kernel Linux.","https://docs.kernel.org/"],
  ["Linux","ShellCheck","AnÃ¡lise estÃ¡tica para scripts shell.","https://www.shellcheck.net/"],
  ["Sistemas","Operating Systems: Three Easy Pieces â€” Remzi & Andrea Arpaci-Dusseau","Livro aberto sobre virtualizaÃ§Ã£o, concorrÃªncia e persistÃªncia.","https://ostep.org/"],
  ["Sistemas","Modern Operating Systems â€” Andrew Tanenbaum","ReferÃªncia clÃ¡ssica de projetos e mecanismos de SO.","https://www.pearson.com/"],
  ["Sistemas","Intel 64 and IA-32 Architectures SDM","Manual oficial de arquitetura e conjuntos de instruÃ§Ãµes.","https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html"],
  ["Sistemas","Arm Architecture Reference Manual","ReferÃªncia oficial da arquitetura Arm.","https://developer.arm.com/documentation/ddi0487/latest/"],
  ["Redes","RFC 791 â€” Internet Protocol","EspecificaÃ§Ã£o oficial do IPv4.","https://www.rfc-editor.org/rfc/rfc791"],
  ["Redes","RFC 793 â€” Transmission Control Protocol","EspecificaÃ§Ã£o oficial do TCP.","https://www.rfc-editor.org/rfc/rfc793"],
  ["Redes","Computer Networking: A Top-Down Approach â€” Kurose & Ross","Abordagem didÃ¡tica baseada em aplicaÃ§Ãµes e protocolos.","https://www.pearson.com/"],
  ["Redes","Cloudflare Learning Center","ExplicaÃ§Ãµes confiÃ¡veis de DNS, TLS, HTTP e rede.","https://www.cloudflare.com/learning/"],
  ["Banco de dados","PostgreSQL Documentation","DocumentaÃ§Ã£o oficial: SQL, Ã­ndices, transaÃ§Ãµes e administraÃ§Ã£o.","https://www.postgresql.org/docs/"],
  ["Banco de dados","SQLite Documentation","DocumentaÃ§Ã£o oficial de um SGBD embarcado amplamente usado.","https://www.sqlite.org/docs.html"],
  ["Banco de dados","Use The Index, Luke!","Guia prÃ¡tico e gratuito de Ã­ndices e desempenho SQL.","https://use-the-index-luke.com/"],
  ["Banco de dados","Database System Concepts â€” Silberschatz, Korth & Sudarshan","ReferÃªncia universitÃ¡ria de modelagem, SQL e transaÃ§Ãµes.","https://www.mheducation.com/"],

  /* SeÃ§Ã£o 6 do Prompt Mestre â€” recursos verificados com nÃ­vel de uso. */
  ["Aprendizagem","Dunlosky et al. (2013) â€” Improving Students' Learning With Effective Learning Techniques","Guia cientÃ­fico das tÃ©cnicas de alto e baixo impacto; base das decisÃµes desta plataforma.","https://www.sciencedirect.com/science/article/pii/S2352154613000140","Base"],
  ["Aprendizagem","Roediger & Karpicke (2006) â€” Test-Enhanced Learning; Karpicke & Blunt (2011)","EvidÃªncia empÃ­rica do active recall: recuperar supera reler e mapas conceituais.","https://pubmed.ncbi.nlm.nih.gov/16519526/","Base"],
  ["Aprendizagem","Cepeda et al. (2006) â€” Distributed Practice Meta-Analysis","Fundamenta os intervalos 24h â†’ 7d â†’ 30d da revisÃ£o espaÃ§ada.","https://psycnet.apa.org/record/2006-06549-003","Base"],
  ["Aprendizagem","Rohrer (2012) â€” Interleaving Helps Students Distinguish among Similar Concepts","Por que listas misturadas superam blocos repetitivos do mesmo tipo.","https://link.springer.com/article/10.1007/s10648-012-9201-3","Base"],
  ["Aprendizagem","Bjork & Bjork â€” Introducing Desirable Difficulties","Diferencia desempenho imediato de aprendizado retido e transferÃ­vel.","https://www.frontiersin.org/articles/10.3389/fpsyg.2011.00128/full","Base"],
  ["Aprendizagem","Fiorella & Mayer â€” Learning by Teaching","Base cientÃ­fica da TÃ©cnica Feynman e das explicaÃ§Ãµes prÃ³prias.","https://link.springer.com/article/10.1007/s10648-013-9244-0","Base"],
  ["Aprendizagem","Ericsson et al. (1993) â€” Deliberate Practice (revisÃ£o PMC)","PrÃ¡tica focada nas fraquezas com feedback corretivo imediato.","https://pmc.ncbi.nlm.nih.gov/articles/PMC3848038/","Base"],
  ["TDAH","CHADD â€” Executive Function Skills","Estrutura externa para funÃ§Ãµes executivas: iniciaÃ§Ã£o, memÃ³ria de trabalho e tempo.","https://chadd.org/attention-adhd/executive-functions/","Base"],
  ["TDAH","Cleveland Clinic â€” Body Doubling for ADHD","Pomodoro + presenÃ§a externa como andaime para comeÃ§ar e sustentar.","https://my.clevelandclinic.org/health/articles/25180-adhd-body-doubling","Base"],
  ["Ferramenta","Anki + documentaÃ§Ã£o FSRS","RepetiÃ§Ã£o espaÃ§ada automatizada com algoritmo moderno; sincronize com a Forge.","https://docs.ankiweb.net/deck-options.html#fsrs","Todos"],
  ["C","Beej's Guide to C Programming","ReferÃªncia direta, moderna e gratuita para consultas rÃ¡pidas de C.","https://beej.us/guide/bgc/","0â†’2"],
  ["C","Effective C (2Âª ed., C23) â€” Robert C. Seacord","ProgramaÃ§Ã£o profissional, seguranÃ§a de memÃ³ria e padrÃ£o C23.","https://www.pearson.com/","2â†’3"],
  ["C","Modern C (3Âª ed., C23) â€” Jens Gustedt","Aprofundamento rigoroso em C moderno e cÃ³digo portÃ¡vel.","https://modernc.gforge.inria.fr/","2â†’3"],
  ["C","Manual oficial do Valgrind","Memcheck, Helgrind e diagnÃ³stico de vazamentos com --track-origins=yes.","https://valgrind.org/docs/manual/manual.html","0â†’2"],
  ["Redes","Computer Networks: A Systems Approach â€” Peterson & Davie","Livro aberto sobre decisÃµes de projeto de protocolos.","https://book.systemsapproach.org/","1â†’3"],
  ["Redes","Beej's Guide to Network Programming","Manual prÃ¡tico de POSIX sockets TCP/UDP em C.","https://beej.us/guide/bgnet/","2â†’3"],
  ["Redes","Stanford CS 144 â€” Introduction to Computer Networking","Curso universitÃ¡rio com laboratÃ³rios de implementaÃ§Ã£o de protocolos.","https://cs144.github.io/","2â†’3"],
  ["Redes","Kurose & Ross â€” Wireshark Labs oficiais","Capturas guiadas de HTTP, DNS, TCP, IP e Ethernet/ARP.","https://www-net.cs.umass.edu/kurose_ross/wireshark.htm","0â†’2"],
  ["Engenharia","Code Complete (2Âª ed.) â€” Steve McConnell","ConstruÃ§Ã£o limpa, modularidade, testes e depuraÃ§Ã£o.","https://www.stevemcconnell.com/cc.htm","1â†’3"],
  ["Engenharia","Software Engineering at Google â€” Titus Winters et al.","Testes, revisÃ£o de cÃ³digo, documentaÃ§Ã£o, CI e manutenÃ§Ã£o em escala.","https://abseil.io/resources/swe-book","2â†’3"],
  ["Engenharia","Designing Data-Intensive Applications â€” Martin Kleppmann","Modelos de dados, Ã­ndices, transaÃ§Ãµes, replicaÃ§Ã£o e consiliÃªncia.","https://dataintensive.net/","3"],
  ["MatemÃ¡tica","A MatemÃ¡tica do Ensino MÃ©dio (SBM) â€” Lima, Carvalho, Wagner e Morgado","Rigor conceitual para base sÃ³lida e preparaÃ§Ã£o nÃ­vel ITA.","https://www.sbm.org.br/","1â†’2"],
  ["MatemÃ¡tica","Concrete Mathematics â€” Graham, Knuth & Patashnik","Ponte entre MatemÃ¡tica Discreta e CiÃªncia da ComputaÃ§Ã£o.","https://www-cs-faculty.stanford.edu/~knuth/gkp.html","2â†’3"],
  ["FÃ­sica/ITA","Curso de FÃ­sica BÃ¡sica (Vol. 1â€“4) â€” H. MoysÃ©s Nussenzveig","Aprofundamento fÃ­sico-matemÃ¡tico para nÃ­vel ITA.","https://www.editora.ufrj.br/","2â†’3"]
];

const LIBRARY = LIBRARY_BASE.map(x => x.length >= 5 ? x : [...x, "Todos"]);

// Rotas de leitura: sequÃªncias curtas e verificÃ¡veis de recursos da biblioteca.
const READING_ROUTES = [
  {
    name: "MatemÃ¡tica do zero ao cÃ¡lculo",
    desc: "AritmÃ©tica â†’ Ã¡lgebra â†’ funÃ§Ãµes â†’ diferenÃ§iaÃ§Ã£o, com intuiÃ§Ã£o antes da formalizaÃ§Ã£o.",
    steps: [
      ["Base", "Khan Academy", "Preenche lacunas de aritmÃ©tica com prÃ¡tica imediata."],
      ["Ãlgebra", "OpenStax â€” Algebra and Trigonometry", "Liga operaÃ§Ãµes a variÃ¡veis, funÃ§Ãµes e trigonometria."],
      ["CÃ¡lculo", "OpenStax â€” Calculus Volume 1", "Limites e derivadas com exemplos e exercÃ­cios."],
      ["Aprofundamento", "3Blue1Brown", "IntuiÃ§Ãµes visuais para consolidar o que foi calculado."]
    ]
  },
  {
    name: "ProgramaÃ§Ã£o em C com Linux",
    desc: "Da compilaÃ§Ã£o ao sistema: leia o cÃ³digo como o compilador e o sistema o veem.",
    steps: [
      ["Linguagem", "C Programming: A Modern Approach â€” K. N. King", "Curso-texto progressivo de C padrÃ£o."],
      ["ReferÃªncia", "cppreference â€” C", "Consulte biblioteca e detalhes de comportamento."],
      ["Armadilhas", "C FAQ â€” Steve Summit", "Evita erros clÃ¡ssicos de ponteiros e comportamento indefinido."],
      ["Sistema", "CS:APP â€” Bryant & O'Hallaron", "Conecta C, memÃ³ria, assembly e chamadas de sistema."]
    ]
  },
  {
    name: "Sistemas, redes e infraestrutura",
    desc: "Entenda o que acontece entre um comando, um pacote e uma resposta HTTP.",
    steps: [
      ["SO", "Operating Systems: Three Easy Pieces", "Processos, concorrÃªncia e persistÃªncia sem mistÃ©rio."],
      ["Rede", "Computer Networking: A Top-Down Approach", "Protocolos explicados a partir das aplicaÃ§Ãµes."],
      ["ReferÃªncia", "RFC 793 â€” TCP", "Leia a especificaÃ§Ã£o primÃ¡ria depois do curso."],
      ["OperaÃ§Ã£o", "Cloudflare Learning Center", "DNS, TLS e HTTP no cotidiano de produÃ§Ã£o."]
    ]
  },
  {
    name: "Engenharia de Software aplicada",
    desc: "Requisitos â†’ projeto â†’ revisÃ£o â†’ entrega, com decisÃµes registradas.",
    steps: [
      ["Fundamento", "Software Engineering â€” Ian Sommerville", "VisÃ£o completa de processos e qualidade."],
      ["ColaboraÃ§Ã£o", "Pro Git", "Fluxos de trabalho e histÃ³rico confiÃ¡vel."],
      ["RevisÃ£o", "Google Engineering Practices", "PadrÃµes concretos de revisÃ£o de cÃ³digo."],
      ["EvoluÃ§Ã£o", "Refactoring â€” Martin Fowler", "CatÃ¡logo de melhorias com comportamento preservado."]
    ]
  },
  {
    name: "Dados relacionais bem modelados",
    desc: "Modele, consulte e interprete transaÃ§Ãµes e Ã­ndices.",
    steps: [
      ["Modelo", "Database System Concepts", "Ãlgebra relacional, normalizaÃ§Ã£o e transaÃ§Ãµes."],
      ["PrÃ¡tica", "PostgreSQL Documentation", "SQL real, tipos, Ã­ndices e planos de consulta."],
      ["Desempenho", "Use The Index, Luke!", "DiagnÃ³stico de consultas lentas com Ã­ndices."],
      ["OperaÃ§Ã£o", "SQLite Documentation", "Entenda um SGBD embarcado e seu modelo de transaÃ§Ã£o."]
    ]
  }
];

// Cada projeto: [tÃ­tulo, descriÃ§Ã£o, entregÃ¡veis, nÃ­vel]. A ordem do array Ã© estÃ¡vel:
// os Ã­ndices compÃµem as chaves `proj<i>-<j>` salvas em labDone.
const PROJECTS = [
  ["Calculadora cientÃ­fica em C","Implemente operaÃ§Ãµes, validaÃ§Ã£o de entrada, funÃ§Ãµes e testes. Integre aritmÃ©tica, decomposiÃ§Ã£o e compilaÃ§Ã£o Linux.",["Requisitos documentados","OperaÃ§Ãµes bÃ¡sicas e precedÃªncia","Tratamento de divisÃ£o por zero","Testes de unidade","README com compilaÃ§Ã£o e uso"],"Fundamentos"],
  ["Monitor de processos Linux","Crie uma ferramenta que leia informaÃ§Ãµes de processos e apresente PID, nome e estado. Estude /proc e permissÃµes.",["Escopo e requisitos definidos","Leitura segura de /proc","Tratamento de processos que desaparecem","Testes e tratamento de erro","DocumentaÃ§Ã£o de limitaÃ§Ãµes"],"IntermediÃ¡rio"],
  ["Interpretador de expressÃµes","Construa parser simples para expressÃµes aritmÃ©ticas. Integre matemÃ¡tica discreta, pilhas/Ã¡rvores e C.",["GramÃ¡tica documentada","TokenizaÃ§Ã£o","Parser com precedÃªncia","AvaliaÃ§Ã£o e erros sintÃ¡ticos","Testes de expressÃµes"],"IntermediÃ¡rio"],
  ["Sistema de biblioteca","Modele livros, usuÃ¡rios e emprÃ©stimos. Produza requisitos, arquitetura, testes e documentaÃ§Ã£o.",["Requisitos funcionais e nÃ£o funcionais","Modelo de domÃ­nio","Arquitetura documentada","Plano de testes","CI e instruÃ§Ãµes de execuÃ§Ã£o"],"AvanÃ§ado"],
  ["Plano financeiro com fraÃ§Ãµes e porcentagem","Use um conjunto real de despesas para aplicar fraÃ§Ãµes, porcentagem, arredondamento e proporÃ§Ã£o. Explique cada decisÃ£o com nÃºmeros e linguagem simples.",["Coleta de dados fictÃ­cios ou reais anonimizados","CÃ¡lculo de fraÃ§Ãµes e percentuais","Arredondamento justificado","VerificaÃ§Ã£o com cÃ¡lculo mental","RelatÃ³rio com conclusÃµes"],"Fundamentos"],
  ["Planejador de endereÃ§amento IPv4","Dimensione sub-redes para trÃªs escritÃ³rios com nÃºmeros diferentes de hosts. Use o laboratÃ³rio de redes para conferir rede, broadcast e primeiro/Ãºltimo host.",["Levantamento de hosts por escritÃ³rio","Escolha de prefixos e mÃ¡scaras","Tabela de redes e broadcasts","VerificaÃ§Ã£o de sobreposiÃ§Ã£o","Diagrama e justificativa"],"IntermediÃ¡rio"],
  ["Modelo relacional e consultas SQL","Modele um domÃ­nio com entidades, chaves e relacionamentos. Escreva consultas com filtro, JOIN, GROUP BY e explique o papel dos Ã­ndices.",["Diagrama entidade-relacionamento","Chaves primÃ¡rias e estrangeiras","NormalizaÃ§Ã£o atÃ© a 3FN","Consultas com JOIN e agregaÃ§Ã£o","AnÃ¡lise de Ã­ndices e plano de consulta"],"IntermediÃ¡rio"],
  ["Monitor de sistema com observabilidade","Evolua o monitor de processos: amostre CPU e memÃ³ria, registre logs estruturados e apresente mÃ©tricas com limites claros de interpretaÃ§Ã£o.",["DefiniÃ§Ã£o de mÃ©tricas e limites","Amostragem periÃ³dica segura","Logs com contexto e nÃ­vel","Benchmark honesto com condiÃ§Ãµes documentadas","README com limitaÃ§Ãµes conhecidas"],"AvanÃ§ado"],
  ["Pipeline de qualidade e entrega","Configure um fluxo de integraÃ§Ã£o contÃ­nua para um pequeno projeto: anÃ¡lise estÃ¡tica, testes em camadas e plano de reversÃ£o.",["Pipeline documentado","Lint e anÃ¡lise estÃ¡tica","Testes unitÃ¡rios e de contrato","Gate de qualidade com critÃ©rios explÃ­citos","Plano de rollback ensaiado"],"AvanÃ§ado"],
  ["ServiÃ§o HTTP didÃ¡tico em C","Implemente um servidor mÃ­nimo com sockets TCP, analise uma requisiÃ§Ã£o HTTP e responda de forma previsÃ­vel. Documente cada syscall usada.",["Modelo cliente-servidor descrito","Socket, bind, listen e accept","Leitura e parsing de requisiÃ§Ã£o","Encerramento gracioso e tratamento de erro","Testes com cliente real e ADR curto"],"AvanÃ§ado"],

  /* SeÃ§Ã£o 11 â€” 5 projetos integradores (Ã­ndices 10 a 14; nÃ£o reordene os anteriores). */
  ["Integrador 1 â€” Calculadora cientÃ­fica e parser de expressÃµes em C","Analisador de expressÃµes com precedÃªncia, funÃ§Ãµes e pilha de erros. Compile com -Wall -Wextra -Wpedantic -Werror e prove ausÃªncia de vazamentos.",["GramÃ¡tica e precedÃªncia documentadas","TokenizaÃ§Ã£o e parser com pilha","AvaliaÃ§Ã£o, funÃ§Ãµes e tratamento de erro","Testes unitÃ¡rios com assert em make test","Valgrind --leak-check=full com 0 bytes vazados"],"Integrador"],
  ["Integrador 2 â€” Monitor de processos Linux lendo /proc em C","Leia /proc/<pid>/status e /proc/<pid>/stat com tratamento de processos que desaparecem durante a leitura.",["Leitura segura de /proc com PATH_MAX","Campos PID, estado, RSS e tempo","Tratamento de ENOENT, EACCES e parsing parcial","SaÃ­da previsÃ­vel em formato de tabela","Testes com processos reais e README de limitaÃ§Ãµes"],"Integrador"],
  ["Integrador 3 â€” Mini-shell Unix em C","Implemente loop de leitura, fork, execvp, waitpid, pipes e redirecionamento com cÃ³digos de saÃ­da corretos.",["Prompt e leitura com fgets","fork + execvp + waitpid","Pipes entre comandos","Redirecionamento de stdin/stdout/stderr","Testes manuais documentados e tratamento de SIGINT"],"Integrador"],
  ["Integrador 4 â€” Servidor HTTP/1.1 mÃ­nimo em C","Servidor com getaddrinfo, poll, respostas com Content-Length e Content-Type, logs estruturados e captura analisada no Wireshark.",["getaddrinfo, setsockopt, bind, listen","Loop de eventos com poll","Parsing de GET / e resposta HTTP/1.1 vÃ¡lida","Logs estruturados e Makefile com sanitizers","Captura no Wireshark com handshake TCP e ADR curto"],"Integrador"],
  ["Integrador 5 â€” Sistema completo documentado no Git","Entrega final que integra um dos projetos anteriores com requisitos mensurÃ¡veis, decisÃµes registradas e verificaÃ§Ã£o automatizada.",["5 requisitos funcionais e 3 RNFs mensurÃ¡veis","2 ADRs no padrÃ£o Contexto/DecisÃ£o/Alternativas/ConsequÃªncias","SuÃ­te automatizada com casos de borda","Pipeline de verificaÃ§Ã£o com gate explÃ­cito","HistÃ³rico com commits atÃ´micos e README reprodutÃ­vel"],"Integrador"]
];

const FLASHCARDS = {
  linux: [["O que pwd mostra?","DiretÃ³rio atual."],["O que ls -la inclui?","Arquivos ocultos e detalhes."],["O que .. representa?","DiretÃ³rio pai."],["DiferenÃ§a entre > e >>?","\u003e sobrescreve; \u003e\u003e acrescenta."],["O que um pipe faz?","Conecta saÃ­da de um comando Ã  entrada de outro."],["rwx em octal?","4 + 2 + 1 = 7."],["O que Ã© PID?","Identificador de processo."],["O que SIGTERM faz?","Solicita encerramento do processo."],["O que Ã© syscall?","Interface para solicitar serviÃ§o ao kernel."],["O que sÃ£o stdin/stdout/stderr?","Descritores padrÃ£o 0, 1 e 2."]],
  c: [["O que Ã© prÃ©-processamento?","Etapa que trata diretivas como #include e macros."],["Para que serve -Wall?","Ativa um conjunto Ãºtil de avisos do compilador."],["O que int *p declara?","Ponteiro para int."],["O que &x produz?","EndereÃ§o do objeto x."],["O que *p faz?","Acessa o objeto apontado."],["O que termina uma string C?","Caractere nulo \\0."],["Qual Ã­ndice inicial de array?","Zero."],["O que malloc retorna?","Ponteiro para memÃ³ria ou NULL."],["O que free faz?","Libera alocaÃ§Ã£o dinÃ¢mica."],["O que Ã© comportamento indefinido?","ExecuÃ§Ã£o para a qual o padrÃ£o C nÃ£o impÃµe requisitos."]],
  math: [["Quanto Ã© 25% em decimal?","0,25."],["Como somar fraÃ§Ãµes?","Use denominador comum."],["Como calcular 99+36 mentalmente?","100+36âˆ’1=135."],["O que Ã© variÃ¡vel?","SÃ­mbolo que representa um valor no contexto algÃ©brico."],["O que Ã© funÃ§Ã£o?","AssociaÃ§Ã£o que dÃ¡ uma Ãºnica saÃ­da para cada entrada do domÃ­nio."],["FÃ³rmula da derivada de x^n?","nÂ·x^(nâˆ’1), em seu domÃ­nio."],["O que derivada representa?","Taxa de variaÃ§Ã£o instantÃ¢nea/inclinaÃ§Ã£o."],["O que integral definida representa?","AcumulaÃ§Ã£o lÃ­quida, frequentemente Ã¡rea assinada."],["O que Ã© limite?","Valor ao qual a funÃ§Ã£o se aproxima."],["O que Ã© vetor?","Elemento de um espaÃ§o vetorial, com operaÃ§Ãµes definidas."]],
  software: [["O que Ã© requisito funcional?","Comportamento/capacidade que o sistema deve oferecer."],["O que Ã© RNF?","Atributo de qualidade ou restriÃ§Ã£o, idealmente mensurÃ¡vel."],["O que git init faz?","Inicializa repositÃ³rio Git."],["O que git add faz?","Prepara alteraÃ§Ãµes no Ã­ndice."],["O que git commit faz?","Registra um snapshot no histÃ³rico."],["O que Ã© teste unitÃ¡rio?","Verifica uma unidade pequena isoladamente."],["O que significa coesÃ£o?","Quanto os elementos de um mÃ³dulo pertencem juntos."],["O que Ã© acoplamento?","Grau de dependÃªncia entre mÃ³dulos."],["O que Ã© ADR?","Registro de decisÃ£o arquitetural."],["O que SOLID reÃºne?","Cinco princÃ­pios de projeto orientado a objetos."]],
  mathfund: [["O que Ã© um natural?","NÃºmero usado para contar; a convenÃ§Ã£o sobre o zero varia."],["Como converter 25% em fraÃ§Ã£o?","25/100 = 1/4."],["O que Ã© MMC?","Menor mÃºltiplo comum de dois ou mais nÃºmeros."],["Como comparar 0,5 e 1/2?","SÃ£o iguais: 1/2 = 0,5."],["O que significa a^b com b natural?","a multiplicado por si mesmo b vezes."],["O que Ã© divisor de n?","NÃºmero que divide n sem resto."],["Como arredondar 3,14159 com duas casas?","3,14 (terceira casa Ã© 1)."],["O que Ã© proporÃ§Ã£o?","Igualdade entre duas razÃµes."],["Qual a regra dos sinais na multiplicaÃ§Ã£o?","Ignais dÃ£o positivo; opostos dÃ£o negativo."],["O que Ã© ordem das operaÃ§Ãµes?","ParÃªnteses, potÃªncias, multiplicaÃ§Ã£o/divisÃ£o, adiÃ§Ã£o/subtraÃ§Ã£o."]],
  systems: [["O que Ã© uma chamada de sistema?","Interface controlada para pedir serviÃ§os ao kernel."],["O que Ã© um processo?","Programa em execuÃ§Ã£o com estado e contexto prÃ³prios."],["Qual a diferenÃ§a entre processo e thread?","Threads compartilham o espaÃ§o de endereÃ§o do processo."],["O que Ã© escalonamento?","DecisÃ£o do kernel sobre qual tarefa executa e por quanto tempo."],["O que Ã© deadlock?","Conjunto de processos bloqueados esperando recursos uns dos outros."],["O que Ã© memÃ³ria virtual?","AbstraÃ§Ã£o que dÃ¡ a cada processo um espaÃ§o de endereÃ§o prÃ³prio."],["O que Ã© paginaÃ§Ã£o?","DivisÃ£o da memÃ³ria em blocos fixos chamados pÃ¡ginas."],["O que faz um cache?","Guarda cÃ³pias de dados para acesso futuro mais rÃ¡pido."],["O que Ã© interrupÃ§Ã£o?","Sinal de hardware ou software que redireciona a CPU."],["O que Ã© localidade temporal?","TendÃªncia de acessar novamente dados usados pouco antes."]],
  networks: [["O que o modelo OSI organiza?","FunÃ§Ãµes de comunicaÃ§Ã£o em sete camadas."],["Quantas camadas tem o modelo TCP/IP?","Quatro, na visÃ£o clÃ¡ssica."],["O que uma mÃ¡scara de rede define?","Qual parte do endereÃ§o IP identifica a rede."],["O que Ã© CIDR?","NotaÃ§Ã£o de endereÃ§o com prefixo, como 192.168.0.0/24."],["O que o DNS resolve?","Nomes de domÃ­nio em endereÃ§os IP."],["O que o ARP faz?","Mapeia IPv4 para endereÃ§o MAC na rede local."],["O que TCP garante?","Entrega ordenada e confiÃ¡vel, com controle de fluxo."],["Qual a diferenÃ§a entre TCP e UDP?","TCP Ã© orientado a conexÃ£o; UDP Ã© datagrama sem garantias."],["O que uma porta identifica?","Um serviÃ§o/processo dentro do host."],["O que traceroute ajuda a diagnosticar?","O caminho de roteadores atÃ© um destino."]],
  databases: [["O que Ã© um SGBD?","Software que gerencia dados, acesso e integridade."],["O que Ã© chave primÃ¡ria?","Identificador Ãºnico de uma tupla."],["O que Ã© chave estrangeira?","Campo que referencia a chave primÃ¡ria de outra tabela."],["O que 3FN exige?","Estar em 2FN e nÃ£o ter atributos nÃ£o-chave dependentes de outros nÃ£o-chave."],["O que JOIN faz?","Combina linhas de tabelas segundo uma condiÃ§Ã£o."],["O que GROUP BY faz?","Agrupa linhas para agregaÃ§Ã£o."],["O que ACID significa?","Atomicidade, ConsistÃªncia, Isolamento e Durabilidade."],["O que Ã© um Ã­ndice?","Estrutura que acelera buscas, com custo de escrita."],["O que Ã© injecao SQL?","InserÃ§Ã£o de comandos maliciosos em uma consulta."],["O que Ã© MVCC?","Controle de concorrÃªncia por mÃºltiplas versÃµes de linhas."]]
};

