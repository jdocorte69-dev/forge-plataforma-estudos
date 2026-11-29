/* ============================================================
   FORGE 10.0 — knowledge-graph.js
   DAG de pré-requisitos com cinco estados visuais e recomendações
   baseadas somente em evidência verificada (masteryMap/errorLog10Cat).
   ============================================================ */

(function (global) {
  "use strict";

  const STATES = {
    DOMINADO: { label: "Dominado", color: "#2f9e6f", icon: "✓" },
    EM_ESTUDO: { label: "Em estudo", color: "#3d7fe4", icon: "◐" },
    BLOQUEADO: { label: "Bloqueado por pré-requisito", color: "#8a93a5", icon: "🔒" },
    LACUNA_IMPEDITIVA: { label: "Lacuna impeditiva", color: "#c94f4f", icon: "!" },
    PROXIMO_PASSO: { label: "Próximo passo recomendado", color: "#e0a83b", icon: "→" }
  };

  function clamp(value, min, max) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
  }

  function safeText(value, max = 400) {
    return String(value == null ? "" : value).slice(0, max);
  }

  class KnowledgeGraph {
    constructor(nodesData = [], edgesData = []) {
      this.nodes = new Map((Array.isArray(nodesData) ? nodesData : []).map(n => [n.id, n]));
      this.edges = Array.isArray(edgesData) ? edgesData.slice() : [];
    }

    getNode(nodeId) {
      return this.nodes.get(String(nodeId)) || null;
    }

    getPrerequisites(nodeId) {
      const id = String(nodeId);
      return this.edges.filter(e => String(e.target) === id)
        .map(e => this.nodes.get(String(e.source)))
        .filter(Boolean);
    }

    getDependents(nodeId) {
      const id = String(nodeId);
      return this.edges.filter(e => String(e.source) === id)
        .map(e => this.nodes.get(String(e.target)))
        .filter(Boolean);
    }

    /* Khan/topological: retorna ordem segura de estudo. Ciclos são sinalizados
       em `cycles` e nunca silenciosamente ignorados. */
    topologicalOrder() {
      const indegree = new Map([...this.nodes.keys()].map(id => [id, 0]));
      for (const edge of this.edges) {
        if (indegree.has(edge.target) && indegree.has(edge.source)) {
          indegree.set(edge.target, indegree.get(edge.target) + 1);
        }
      }
      const queue = [...indegree.entries()].filter(([, d]) => d === 0).map(([id]) => id);
      const order = [];
      while (queue.length) {
        const id = queue.shift();
        order.push(id);
        for (const edge of this.edges.filter(e => String(e.source) === String(id))) {
          const target = String(edge.target);
          if (!indegree.has(target)) continue;
          indegree.set(target, indegree.get(target) - 1);
          if (indegree.get(target) === 0) queue.push(target);
        }
      }
      return { order, acyclic: order.length === this.nodes.size, cycles: order.length === this.nodes.size ? [] : [...indegree.keys()].filter(id => !order.includes(id)) };
    }

    validateDAG() {
      const result = this.topologicalOrder();
      return { valid: result.acyclic, ...result };
    }

    levelOf(nodeId, userMasteryMap) {
      const entry = userMasteryMap && userMasteryMap[String(nodeId)];
      return clamp(Number(entry?.level), 0, 8);
    }

    hasBlockingGap(nodeId, errorLog) {
      const id = String(nodeId);
      return (Array.isArray(errorLog) ? errorLog : []).some(entry =>
        String(entry?.lessonId) === id && Number(entry?.category10) === 7 && !entry?.corrected);
    }

    /* Cinco estados visuais: verde, azul, cinza/cadeado, vermelho e dourado.
       A recomendação dourada só aparece quando todos os pré-requisitos estão
       em nível ≥4 e o nó ainda não foi diagnosticado. */
    evaluateNodeState(nodeId, userMasteryMap = {}, errorLog = []) {
      const id = String(nodeId);
      if (!this.nodes.has(id)) return { state: "BLOQUEADO", level: 0, reason: "nó inexistente" };
      const level = this.levelOf(id, userMasteryMap);
      const gap = this.hasBlockingGap(id, errorLog);
      if (level >= 5) return { state: "DOMINADO", level, reason: "evidência de nível ≥5" };
      if (gap) return { state: "LACUNA_IMPEDITIVA", level, reason: "pré-requisito ausente registrado" };
      const unfulfilled = this.getPrerequisites(id).filter(p => this.levelOf(p.id, userMasteryMap) < 4);
      if (unfulfilled.length) {
        return {
          state: "BLOQUEADO", level,
          reason: "pré-requisitos pendentes",
          pending: unfulfilled.map(p => p.id)
        };
      }
      if (level > 0) return { state: "EM_ESTUDO", level, reason: "domínio parcial verificado" };
      return { state: "PROXIMO_PASSO", level: 0, reason: "pré-requisitos atendidos" };
    }

    evaluateAll(userMasteryMap = {}, errorLog = []) {
      const result = {};
      for (const id of this.nodes.keys()) result[id] = this.evaluateNodeState(id, userMasteryMap, errorLog);
      return result;
    }

    getRecommendedNext(userMasteryMap = {}, errorLog = [], limit = 3) {
      const order = this.topologicalOrder().order;
      const candidates = order.map(id => ({ id, state: this.evaluateNodeState(id, userMasteryMap, errorLog).state }))
        .filter(item => item.state === "PROXIMO_PASSO");
      return candidates.slice(0, Math.max(1, limit));
    }

    metadataFor(nodeId) {
      const node = this.getNode(nodeId);
      if (!node) return null;
      return {
        conceitosEssenciais: (node.definitions || node.conceitosEssenciais || []).map(d => safeText(Array.isArray(d) ? d[0] : d)),
        preRequisitos: this.getPrerequisites(nodeId).map(p => p.id),
        habilidades: (node.tags || node.habilidades || []).map(t => safeText(t)),
        objetivo: safeText(node.objective || node.objetivos || ""),
        objetivos: safeText(node.objective || node.objetivos || ""),
        dificuldade: clamp(Number(node.difficulty || node.nivel), 1, 10),
        questoes: Array.isArray(node.exercises) ? node.exercises.length : 0,
        problemasAplicados: Array.isArray(node.workedExamples) ? node.workedExamples.length : 0,
        errosComuns: (node.commonMistakes || []).map(e => safeText(Array.isArray(e) ? e[0] : e)),
        criteriosDominio: (node.masteryCriteria || []).map(c => safeText(c)),
        conexoes: (node.conexoes || []).map(c => safeText(c))
      };
    }

    toJSON() {
      return { nodes: [...this.nodes.values()], edges: this.edges.slice() };
    }
  }

  /* Constrói o DAG a partir do CURRICULUM existente. Arestas vêm de duas
     fontes explícitas: sequência dentro do módulo/trilha e `prereq` cujo
     título corresponda exatamente a uma aula da mesma trilha. */
  function buildFromCurriculum(curriculum = global.CURRICULUM) {
    const nodes = [];
    const edges = [];
    const byTrackTitle = new Map();
    const tracks = curriculum && typeof curriculum === "object" ? curriculum : {};
    for (const [trackId, track] of Object.entries(tracks)) {
      const modules = Array.isArray(track.modules) ? track.modules : [];
      let previousId = null;
      modules.forEach((module, mi) => {
        (Array.isArray(module.lessons) ? module.lessons : []).forEach((lesson, li) => {
          const id = `${trackId}-${mi}-${li}`;
          nodes.push({
            id, track: trackId, module: mi, lesson: li,
            title: safeText(lesson.title || `Aula ${li + 1}`),
            objective: safeText(lesson.objective || "", 800),
            prereq: safeText(lesson.prereq || "", 400),
            definitions: lesson.definitions || [],
            tags: lesson.tags || [],
            commonMistakes: lesson.commonMistakes || [],
            exercises: lesson.exercises || [],
            workedExamples: lesson.workedExamples || [],
            masteryCriteria: lesson.masteryCriteria || [],
            difficulty: mi + 1
          });
          if (!byTrackTitle.has(trackId)) byTrackTitle.set(trackId, new Map());
          byTrackTitle.get(trackId).set(safeText(lesson.title || "").trim().toLowerCase(), id);
          if (previousId) edges.push({ source: previousId, target: id, kind: "sequencia" });
          previousId = id;
        });
      });
    }
    for (const node of nodes) {
      if (!node.prereq) continue;
      const match = byTrackTitle.get(node.track)?.get(node.prereq.trim().toLowerCase());
      if (match && match !== node.id) edges.push({ source: match, target: node.id, kind: "explicito" });
    }
    return new KnowledgeGraph(nodes, edges);
  }

  const api = { KnowledgeGraph, STATES, buildFromCurriculum };
  global.KnowledgeGraphV10 = api;
  global.KnowledgeGraph = global.KnowledgeGraph || api.KnowledgeGraph;
})(typeof window !== "undefined" ? window : globalThis);
