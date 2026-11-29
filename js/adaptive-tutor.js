/* ============================================================
   FORGE 10.0 — adaptive-tutor.js
   Tutor local em 10 modos, com explicações alternativas determinísticas
   e ponte para os 12 modos legados do study.js. Sem API externa:
   todo conteúdo vem do tópico/material fornecido pelo estudante.
   ============================================================ */

(function (global) {
  "use strict";

  const MODES = [
    "PROFESSOR", "SOCRATICO", "TREINADOR", "DIAGNOSTICO", "FEYNMAN",
    "EXAMINADOR", "REVISAO", "TRANSFERENCIA", "ERROS", "PROJETO"
  ];

  const MODE_LABELS = {
    PROFESSOR: "Professor", SOCRATICO: "Socrático", TREINADOR: "Treinador",
    DIAGNOSTICO: "Diagnóstico", FEYNMAN: "Feynman", EXAMINADOR: "Examinador",
    REVISAO: "Revisão", TRANSFERENCIA: "Transferência", ERROS: "Análise de Erros",
    PROJETO: "Projeto"
  };

  // Ponte explícita com os 12 modos do FORGE 9.0 (study.js). Nenhum modo é
  // descartado: cada um é roteado para o modo 10.0 mais próximo.
  const LEGACY_MODE_MAP = {
    explain: "PROFESSOR", confused: "DIAGNOSTICO", zero: "PROFESSOR",
    example: "PROFESSOR", test: "EXAMINADOR", exercises: "TREINADOR",
    reasoning: "SOCRATICO", feynman: "FEYNMAN", summary: "REVISAO",
    compare: "TRANSFERENCIA", application: "TRANSFERENCIA", read: "PROFESSOR"
  };

  function safeText(value, max = 4000) {
    return String(value == null ? "" : value).slice(0, max);
  }

  function titleOf(topic) {
    return safeText(topic && (topic.title || topic.titulo || topic.name) || "este conceito", 160);
  }

  function materialOf(topic) {
    const t = topic && typeof topic === "object" ? topic : {};
    return {
      objective: safeText(t.objective || t.objetivo || "", 600),
      explanation: safeText(t.explain || t.explicacao || t.text || "", 2000),
      definitions: Array.isArray(t.definitions) ? t.definitions.slice(0, 8).map(d => safeText(Array.isArray(d) ? d.join(" ≈ ") : d)) : [],
      examples: Array.isArray(t.examples || t.workedExamples) ? (t.examples || t.workedExamples).slice(0, 4).map(e => safeText(e)) : []
    };
  }

  class AdaptiveTutor {
    constructor() {
      this.modes = MODES.slice();
      this.currentMode = "PROFESSOR";
      this.attempts = 0;
    }

    setMode(mode) {
      const canonical = LEGACY_MODE_MAP[mode] || (MODES.includes(mode) ? mode : null);
      if (canonical) this.currentMode = canonical;
      return this.currentMode;
    }

    getPrompts(topic) {
      const t = titleOf(topic);
      const m = materialOf(topic);
      const base = m.explanation || m.objective || "material fornecido pelo estudante";
      return {
        PROFESSOR: [
          `Explique ${t} com as próprias palavras, usando apenas: ${safeText(base, 500)}.`,
          "Defina os termos antes de usar a fórmula e mostre uma verificação simples."
        ],
        SOCRATICO: [
          `Por que ${t} funciona? O que mudaria se um parâmetro fosse alterado?`,
          "Como você verificaria se a resposta está correta sem consultar a aula?"
        ],
        TREINADOR: [
          `Resolva 3 exercícios calibrados de ${t}: um com apoio, um independente e um de transferência.`,
          "Registre o nível de pista usado em cada tentativa."
        ],
        DIAGNOSTICO: [
          `Antes de começar, diga o que você já sabe sobre ${t} e onde travou.`,
          "Nenhum rótulo permanente: o diagnóstico será revisado com novas evidências."
        ],
        FEYNMAN: [
          `Explique ${t} como se estivesse ensinando a alguém que nunca viu o tema.`,
          "Aponte explicitamente o que ainda não consegue explicar e consulte apenas essa lacuna."
        ],
        EXAMINADOR: [
          `Você tem 10 minutos para resolver uma questão inédita de ${t}, sem consulta.`,
          "Ao final, classifique o erro em uma das 10 categorias, se houver."
        ],
        REVISAO: [
          `Recupere ${t} sem olhar o material; depois compare com: ${safeText(base, 500)}.`,
          "Agende a próxima revisão pelo SM-2+ com base no desempenho real."
        ],
        TRANSFERENCIA: [
          `Aplique ${t} em um contexto interdisciplinar ou problema inverso.`,
          "Inclua um dado irrelevante e explique por que ele não afeta a solução."
        ],
        ERROS: [
          `Liste os erros recentes em ${t} e classifique cada um na taxonomia de 10 categorias.`,
          "Para cada erro, escreva a explicação e o exercício direcionado correspondente."
        ],
        PROJETO: [
          `Construa um artefato verificável que use ${t} e registre a evidência de funcionamento.`,
          "Descreva a restrição de implementação e como você a testou."
        ]
      };
    }

    generateAlternativeExplanation(topic, previousAttemptCount = 0) {
      const t = titleOf(topic);
      const approaches = [
        { type: "ANALOGIA_MECANICA", text: `Visualização física do conceito ${t} usando um modelo mecânico simples, sem inventar dados fora do material.` },
        { type: "GEOMETRICA", text: `Representação no plano cartesiano do conceito ${t}, quando aplicável ao material fornecido.` },
        { type: "CODIGO_C17", text: `Implementação em C17 do conceito ${t}, com testes verificáveis e sem dependências externas.` },
        { type: "NARRATIVA", text: `Reescrita narrativa de ${t}: uma situação concreta que leva ao conceito, seguida da formalização.` },
        { type: "CONTRASTE", text: `Contraste entre ${t} e um conceito próximo, destacando a diferença que costuma causar confusão.` }
      ];
      const count = Math.max(0, Number(previousAttemptCount) || 0);
      return { ...approaches[count % approaches.length], attempt: count + 1 };
    }

    /* Implementa o botão fixo "Não entendi. Explique de outra maneira":
       aumenta a tentativa, troca a abordagem e mantém o modo atual. */
    explainAgain(topic) {
      this.attempts += 1;
      const alternative = this.generateAlternativeExplanation(topic, this.attempts - 1);
      return {
        mode: this.currentMode,
        label: MODE_LABELS[this.currentMode],
        attempts: this.attempts,
        alternative,
        prompts: this.getPrompts(topic)[this.currentMode]
      };
    }

    run(mode, topic, userInput = "") {
      const selected = mode ? (LEGACY_MODE_MAP[mode] || (MODES.includes(mode) ? mode : this.currentMode)) : this.currentMode;
      this.currentMode = selected;
      return {
        mode: selected,
        label: MODE_LABELS[selected],
        topic: titleOf(topic),
        prompts: this.getPrompts(topic)[selected],
        userInput: safeText(userInput, 4000),
        boundary: "Tutor local: usa somente o material fornecido; não inventa conteúdo nem substitui avaliação com evidência."
      };
    }

    toJSON() {
      return { modes: this.modes.slice(), currentMode: this.currentMode, attempts: this.attempts };
    }
  }

  const api = { AdaptiveTutor, MODES, MODE_LABELS, LEGACY_MODE_MAP };
  global.AdaptiveTutorV10 = api;
  global.AdaptiveTutor = global.AdaptiveTutor || api.AdaptiveTutor;
})(typeof window !== "undefined" ? window : globalThis);
