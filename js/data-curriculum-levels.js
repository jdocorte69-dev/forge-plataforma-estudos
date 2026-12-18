/* ============================================================
   FORGE — data-curriculum-levels.js
   Camada aditiva de organização N1–N8.

   Regra de ouro desta camada: NENHUMA aula é movida, renomeada ou
   reindexada. Os IDs de progresso são `${trilha}-${módulo}-${aula}`;
   reordenar arrays destruiria o histórico do estudante. A organização
   nova é expressa por metadados (nível, pré-requisito orientativo,
   checkpoint e posição recomendada) aplicados por cima do currículo.

   - N1–N5: níveis gerais.
   - N6: Cybersecurity na estrutura geral (a progressão interna da
     trilha é CS.N1–CS.N8, independente).
   - N7: especializações paralelas.
   - N8: pesquisa, ensino e liderança técnica.
   ============================================================ */

(function () {
  "use strict";

  const LEVELS = [
    {
      id: "N1",
      name: "Fundamentos Universais",
      goal: "Lógica, representação de dados, matemática básica, terminal, Git e método de estudo.",
      checkpoint: {
        title: "Checkpoint N1 — alfabetização técnica",
        quiz: 20,
        lab: "Criar um repositório, escrever README, fazer 3 commits e abrir um pull request de treino.",
        feynman: "Explicar em 30+ caracteres por que binário, terminal e Git são a base de todo o resto.",
        blocking: false
      }
    },
    {
      id: "N2",
      name: "C, Linux e Syscalls",
      goal: "Escrever C correto, entender memória e processos e operar Linux como ferramenta.",
      checkpoint: {
        title: "Checkpoint N2 — monitor de processos",
        quiz: 15,
        lab: "Monitor de processos em C lendo /proc, compilado com -Wall -Wextra e valgrind limpo.",
        feynman: "Explicar a diferença entre processo, thread e chamada de sistema.",
        blocking: false
      }
    },
    {
      id: "N3",
      name: "Arquitetura, Assembly e ELF",
      goal: "Entender o que o hardware faz com o código: portas, ISA, pipeline, cache, assembly e linker.",
      checkpoint: {
        title: "Checkpoint N3 — função assembly chamável de C",
        quiz: 15,
        lab: "Somar um array de int32 em assembly SysV AMD64, chamar de C e validar com testes.",
        feynman: "Explicar o caminho de uma instrução desde o fetch até o efeito na memória.",
        blocking: false
      }
    },
    {
      id: "N4",
      name: "Redes, Sockets e TLS",
      goal: "Do cabo à aplicação: endereçamento, TCP/UDP, DNS, HTTP, TLS e sockets em C.",
      checkpoint: {
        title: "Checkpoint N4 — captura e servidor",
        quiz: 15,
        lab: "Capturar um handshake TLS e implementar um servidor HTTP/1.1 mínimo em C.",
        feynman: "Explicar TLS 1.3 e o three-way handshake em três frases cada.",
        blocking: false
      }
    },
    {
      id: "N5",
      name: "Engenharia, Dados e Segurança de Aplicações",
      goal: "Construir sistemas mantíveis, testáveis, observáveis e seguros por padrão.",
      checkpoint: {
        title: "Checkpoint N5 — CRUD observável",
        quiz: 20,
        lab: "Serviço CRUD com testes, CI, banco relacional, logs estruturados e ADR.",
        feynman: "Explicar coesão, acoplamento e o que um teste de contrato protege.",
        blocking: false
      }
    },
    {
      id: "N6",
      name: "Cybersecurity (trilha própria CS.N1–CS.N8)",
      goal: "Defesa em profundidade, detecção, resposta, hardening e forense introdutória, sempre em ambiente autorizado.",
      checkpoint: {
        title: "Checkpoint N6 — projeto defensivo",
        quiz: 20,
        lab: "VM endurecida + threat model STRIDE + regras de detecção + plano de resposta.",
        feynman: "Explicar a diferença entre ameaça, vulnerabilidade, risco e impacto.",
        blocking: false
      }
    },
    {
      id: "N7",
      name: "Especializações Técnicas Paralelas",
      goal: "Aprofundar um domínio com base sólida: IA/ML, distribuídos, compiladores, dados, hardware, segurança ofensiva autorizada.",
      checkpoint: {
        title: "Checkpoint N7 — especialização",
        quiz: 10,
        lab: "Um artefato verificável da especialização escolhida, com benchmark ou análise reproduzível.",
        feynman: "Defender os trade-offs da especialização em 5 minutos.",
        blocking: false
      }
    },
    {
      id: "N8",
      name: "Pesquisa, Ensino e Liderança Técnica",
      goal: "Produzir conhecimento, mentorar e decidir arquitetura com evidência.",
      checkpoint: {
        title: "Checkpoint N8 — produção e mentoria",
        quiz: 0,
        lab: "Artigo técnico revisado + mentoria de 4 semanas + post-mortem ou ADR de impacto.",
        feynman: "Ensinar um conceito avançado para alguém sem a sua formação.",
        blocking: false
      }
    }
  ];

  /* Nível por módulo. O índice corresponde à ordem real dos módulos em
     CURRICULUM[trilha].modules. Aulas dentro do módulo herdam o nível. */
  const MODULE_LEVELS = {
    mathfund: ["N1", "N1", "N1"],
    math: ["N1", "N1", "N2", "N3", "N3", "N1", "N3", "N3", "N3", "N7", "N3", "N7", "N7", "N7"],
    linux: ["N1", "N2", "N2", "N5", "N2", "N5", "N3", "N6"],
    c: ["N2", "N2", "N2", "N3", "N3", "N3", "N3", "N3", "N3", "N4", "N3", "N3", "N3"],
    software: ["N1", "N5", "N5", "N5", "N5", "N5"],
    arch: ["N3", "N3", "N3", "N3", "N3", "N7"],
    assembly: ["N3", "N3", "N3", "N3", "N3", "N3", "N7"],
    ai: ["N7", "N7", "N7", "N7", "N7", "N7", "N7", "N7"],
    systems: ["N3", "N3", "N3", "N3", "N7", "N7"],
    networks: ["N4", "N4", "N4", "N4", "N4", "N4", "N4", "N4", "N4", "N4", "N4"],
    databases: ["N5", "N5"],
    security: ["N5", "N5", "N5", "N6", "N7", "N7", "N7", "N7"],
    cs: ["N6", "N6", "N6", "N6", "N6", "N6", "N6", "N6"]
  };

  /* Pré-requisitos orientativos por trilha. Nunca bloqueiam navegação:
     a plataforma continua permitindo abrir qualquer aula. */
  const TRACK_PREREQUISITES = {
    mathfund: [],
    math: ["N1 — lógica e representação de dados"],
    linux: ["N1 — terminal e sistema de arquivos"],
    c: ["N1 — lógica e representação de dados", "N1 — terminal"],
    software: ["N1 — Git e método de estudo"],
    arch: ["N1 — representação de dados", "N2 — C e memória"],
    assembly: ["N2 — C e ponteiros", "N3 — arquitetura da CPU"],
    ai: ["N3 — cálculo e álgebra linear", "N2 — C para o tensor engine"],
    systems: ["N2 — C e Linux", "N3 — arquitetura"],
    networks: ["N2 — Linux e processos", "N2 — C (buffers)"],
    databases: ["N1 — álgebra básica", "N5 — engenharia de software"],
    security: ["N4 — TLS e HTTPS", "N5 — segurança de aplicações"],
    cs: ["N1–N2 — fundamentos e terminal", "N4–N5 — redes e aplicações (recomendado, não bloqueante)"]
  };

  /* Trilhas que pertencem primariamente a cada nível, para o mapa visual. */
  const TRACK_LEVELS = {
    mathfund: "N1",
    math: "N1",
    software: "N1",
    linux: "N2",
    c: "N2",
    arch: "N3",
    assembly: "N3",
    systems: "N3",
    networks: "N4",
    databases: "N5",
    security: "N5",
    cs: "N6",
    ai: "N7"
  };

  function levelById(id) {
    for (let i = 0; i < LEVELS.length; i++) {
      if (LEVELS[i].id === id) return LEVELS[i];
    }
    return null;
  }

  function levelFor(track, moduleIndex) {
    const list = MODULE_LEVELS[track];
    if (Array.isArray(list) && Number.isInteger(moduleIndex) && list[moduleIndex]) {
      return list[moduleIndex];
    }
    return TRACK_LEVELS[track] || "N1";
  }

  function levelName(id) {
    const l = levelById(id);
    return l ? l.id + " — " + l.name : String(id || "");
  }

  /* Constrói o mapa de migração antigo → novo sem tocar nos IDs.
     oldPosition = posição no array original (ordem de carregamento).
     newPosition = ordem recomendada por nível, depois trilha, módulo e aula. */
  function migrationMap(curriculum) {
    const source = curriculum && typeof curriculum === "object" ? curriculum : {};
    const rows = [];
    let oldPosition = 0;
    Object.keys(source).forEach(track => {
      const t = source[track];
      if (!t || !Array.isArray(t.modules)) return;
      t.modules.forEach((m, mi) => {
        (m.lessons || []).forEach((lesson, li) => {
          rows.push({
            id: track + "-" + mi + "-" + li,
            track,
            trackName: t.name || track,
            moduleIndex: mi,
            moduleName: m.name || "",
            lessonIndex: li,
            title: lesson.title || "",
            oldPosition: oldPosition++,
            level: levelFor(track, mi)
          });
        });
      });
    });
    const levelOrder = new Map(LEVELS.map((l, i) => [l.id, i]));
    const newRows = rows.slice().sort((a, b) => {
      const la = levelOrder.has(a.level) ? levelOrder.get(a.level) : 99;
      const lb = levelOrder.has(b.level) ? levelOrder.get(b.level) : 99;
      if (la !== lb) return la - lb;
      if (a.track !== b.track) return a.track.localeCompare(b.track);
      if (a.moduleIndex !== b.moduleIndex) return a.moduleIndex - b.moduleIndex;
      return a.lessonIndex - b.lessonIndex;
    });
    newRows.forEach((row, i) => { row.newPosition = i; });
    return rows;
  }

  /* Resumo por nível para o mapa do currículo. */
  function summary(curriculum) {
    const source = curriculum && typeof curriculum === "object" ? curriculum : {};
    const byLevel = {};
    LEVELS.forEach(l => { byLevel[l.id] = { level: l, tracks: {}, modules: 0, lessons: 0 }; });
    Object.keys(source).forEach(track => {
      const t = source[track];
      if (!t || !Array.isArray(t.modules)) return;
      t.modules.forEach((m, mi) => {
        const lvl = levelFor(track, mi);
        const bucket = byLevel[lvl] || byLevel.N1;
        bucket.modules += 1;
        bucket.lessons += (m.lessons || []).length;
        if (!bucket.tracks[track]) bucket.tracks[track] = { name: t.name || track, modules: 0, lessons: 0 };
        bucket.tracks[track].modules += 1;
        bucket.tracks[track].lessons += (m.lessons || []).length;
      });
    });
    return LEVELS.map(l => byLevel[l.id]);
  }

  window.FORGE_LEVELS = LEVELS;
  window.FORGE_LEVELS_BY_TRACK = TRACK_LEVELS;
  window.FORGE_LEVELS_PREREQUISITES = TRACK_PREREQUISITES;
  window.ForgeLevels = {
    levels: LEVELS,
    moduleLevels: MODULE_LEVELS,
    trackLevels: TRACK_LEVELS,
    prerequisites: TRACK_PREREQUISITES,
    levelById,
    levelFor,
    levelName,
    migrationMap,
    summary
  };
})();
