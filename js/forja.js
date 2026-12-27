/* ============================================================
   FORGE — js/forja.js
   Controlador da interface nova: rotas em hash, render das 6 telas,
   sessão de aula, revisão espaçada, ferramentas de Eu e busca.
   Depende apenas de js/storage.js, js/books-summaries-index.js,
   js/forja-dados.js, js/forja-base.js, js/forja-vistas.js e
   js/forja-paginas.js.
   ============================================================ */
(function () {
  "use strict";

  var D = window.ForjaDados;
  var U = window.ForjaUI;
  var V = window.ForjaVistas;
  var P = window.ForjaPaginas;
  if (!D || !U || !V || !P) return;

  var FOCO_KEY = "forge.forja.foco";
  var FOCO_PREFS = "forge.forja.foco.prefs";
  var MENTAL_KEY = "forge.forja.mental";
  var LAB_PREFIX = "forge.forja.lab.";

  var aulaEstado = null;      // estado da aula aberta (sessão, seleção, resultado)
  var labEstado = null;       // estado do lab aberto (passo, evidência)
  var revisaoEstado = { chave: null, revelado: false, feitos: 0 };
  var ferramentaEstado = { focoConcluido: null, timer: null, mental: null };
  var leitorToken = 0;
  var busca = { aberto: false, escopo: "", retorno: null };

  /* ============================================================
     Utilidades gerais
     ============================================================ */
  function st() { return Storage.get(); }
  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

  function lerJSON(chave) {
    try {
      var raw = localStorage.getItem(chave);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function gravarJSON(chave, valor) {
    try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) { /* sem armazenamento */ }
  }

  function aplicarPreferencias() {
    var s = st();
    var tema = s && s.theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = tema;
    var fs = Number(s && s.settings && s.settings.fontScale);
    if (!(fs >= 16 && fs <= 22)) fs = 18;
    document.documentElement.style.setProperty("--fs", fs + "px");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", tema === "light" ? "#f6f1e8" : "#16130f");
    var cs = document.querySelector('meta[name="color-scheme"]');
    if (cs) cs.setAttribute("content", tema === "light" ? "light dark" : "dark light");
  }

  function atualizarNav(nav) {
    var links = document.querySelectorAll("[data-nav]");
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute("data-nav") === nav) links[i].setAttribute("aria-current", "page");
      else links[i].removeAttribute("aria-current");
    }
  }

  function limparTemporizadores() {
    if (ferramentaEstado.timer) {
      clearInterval(ferramentaEstado.timer);
      ferramentaEstado.timer = null;
    }
  }

  function isEditavel(el) {
    if (!el || !el.tagName) return false;
    var tag = el.tagName.toLowerCase();
    return tag === "input" || tag === "textarea" || tag === "select" || el.isContentEditable === true;
  }

  function normalizarHash(h) {
    if (!h) return "";
    if (h.charAt(0) === "#") return h;
    return "#" + h;
  }

  function irPara(hash) {
    var alvo = normalizarHash(hash);
    if (!alvo) return;
    if (location.hash === alvo) renderRota();
    else location.hash = alvo;
  }

  /* ============================================================
     Rota
     ============================================================ */
  function lerRota() {
    var raw = String(location.hash || "").replace(/^#/, "");
    var query = {};
    var qIdx = raw.indexOf("?");
    if (qIdx >= 0) {
      raw.slice(qIdx + 1).split("&").forEach(function (par) {
        if (!par) return;
        var eq = par.indexOf("=");
        var k = eq >= 0 ? par.slice(0, eq) : par;
        var v = eq >= 0 ? par.slice(eq + 1) : "";
        try { query[decodeURIComponent(k)] = decodeURIComponent(v.replace(/\+/g, " ")); } catch (e) { query[k] = v; }
      });
      raw = raw.slice(0, qIdx);
    }
    var partes = raw.split("/").filter(function (x) { return x !== ""; }).map(function (x) {
      try { return decodeURIComponent(x); } catch (e) { return x; }
    });
    return { partes: partes, query: query };
  }

  /* ============================================================
     AULA IMERSIVA — estado e ações
     ============================================================ */
  function salvarForja(aula, ae, persistirSessao, extras) {
    var s = st();
    if (!s.progress || typeof s.progress !== "object") s.progress = {};
    if (!s.progress.lessons || typeof s.progress.lessons !== "object") s.progress.lessons = {};
    var ant = s.progress.lessons[aula.id];
    ant = ant && typeof ant === "object" ? ant : {};
    var f = ant.forja && typeof ant.forja === "object" ? ant.forja : {};

    var res = Array.isArray(f.resultados) ? f.resultados.filter(function (r) { return r && typeof r === "object"; }).map(function (r) {
      return { i: Number(r.i), acerto: !!r.acerto };
    }) : [];
    var exs = Array.isArray(aula.exercises) ? aula.exercises : [];
    exs.forEach(function (ex, i) {
      var r = ae.sessao && Array.isArray(ae.sessao.respostas) ? ae.sessao.respostas[i] : null;
      if (r == null || r === "") return;
      var acerto = String(r) === String(ex[1]);
      var pos = -1;
      for (var j = 0; j < res.length; j++) if (res[j].i === i) { pos = j; break; }
      if (pos === -1) res.push({ i: i, acerto: acerto });
      else if (acerto && !res[pos].acerto) res[pos].acerto = true;
    });
    res.sort(function (a, b) { return a.i - b.i; });
    var acertos = 0;
    res.forEach(function (r) { if (r.acerto) acertos++; });

    var nf = {
      resultados: res,
      acertos: acertos,
      tentativas: res.length,
      bestScore: Math.max(Number(f.bestScore) || 0, Number(extras && extras.bestScore) || 0),
      mastered: !!(f.mastered || (extras && extras.mastered))
    };
    if (persistirSessao && ae.sessao) nf.sessao = ae.sessao;
    else if (f.sessao) nf.sessao = f.sessao;

    ant.forja = nf;
    s.progress.lessons[aula.id] = ant;
    Storage.save(s);
    return nf;
  }

  function montarResultado(aula, sessao) {
    var exs = Array.isArray(aula.exercises) ? aula.exercises : [];
    var acertos = 0;
    var erradas = [];
    exs.forEach(function (ex, i) {
      var resp = sessao && Array.isArray(sessao.respostas) ? sessao.respostas[i] : null;
      if (resp != null && resp !== "" && String(resp) === String(ex[1])) acertos++;
      else erradas.push({ indice: i, perguntaCurta: U.primeiraFrase(ex[0]) });
    });
    var idx = D.indiceAulaNaTrilha(aula);
    var lista = D.AULAS_POR_TRILHA[aula.track] || [];
    return {
      acertos: acertos,
      total: exs.length,
      passou: exs.length > 0 && acertos >= 8,
      erradas: erradas,
      proximaAula: idx >= 0 && idx + 1 < lista.length ? lista[idx + 1] : null,
      anteriorAula: idx > 0 ? lista[idx - 1] : null,
      jaConcluida: false
    };
  }

  function garantirRevisaoAula(aula) {
    Storage.scheduleLessonReview(aula.id, { days: 1, source: "forja-aula" });
    var s = st();
    var rec = s.study && s.study.lessonReviews && s.study.lessonReviews[aula.id];
    if (rec && typeof rec === "object") {
      var mudou = false;
      if (rec.title !== aula.title) { rec.title = aula.title; mudou = true; }
      if (rec.track !== aula.track) { rec.track = aula.track; mudou = true; }
      if (rec.moduleName !== (aula.moduleName || "")) { rec.moduleName = aula.moduleName || ""; mudou = true; }
      if (mudou) Storage.save(s);
    }
  }

  function entrarConclusao() {
    var ae = aulaEstado;
    if (!ae) return;
    var aula = ae.aula;
    var antes = st();
    var rc = montarResultado(aula, ae.sessao);
    rc.jaConcluida = D.aulaConcluida(antes, aula.id);
    if (rc.passou) {
      if (!rc.jaConcluida) Storage.markLessonDone(aula.id);
      garantirRevisaoAula(aula);
      var sd = st();
      var lr = sd.study && sd.study.lessonReviews && sd.study.lessonReviews[aula.id];
      rc.revisaoEm = lr && lr.nextReview ? String(lr.nextReview) : "";
      ae.sessao.concluida = true;
      ae.sessao.concluidaEm = ae.sessao.concluidaEm || new Date().toISOString();
    }
    ae.rc = rc;
    ae.sessao.atualizadaEm = new Date().toISOString();
    salvarForja(aula, ae, !ae.pratica, { bestScore: rc.acertos, mastered: rc.passou });
  }

  function persistirSessaoNormal(aula, ae) {
    ae.sessao.atualizadaEm = new Date().toISOString();
    if (!ae.pratica) salvarForja(aula, ae, true, null);
  }

  function viewAula(s, aula, query) {
    var pratica = String((query && query.exercicios) || "") === "1";
    var chave = aula.id + (pratica ? "|pratica" : "");
    if (!aulaEstado || aulaEstado.chave !== chave) {
      var passosFull = D.montarPassosAula(aula);
      if (pratica) {
        var sessaoP = D.normalizarSessao(null, aula, s);
        var passosP = passosFull.filter(function (x) { return x.tipo === "exercicio" || x.tipo === "conclusao"; });
        aulaEstado = {
          chave: chave, aula: aula, pratica: true, passos: passosP,
          sessao: sessaoP, selecaoTexto: "", rc: null
        };
      } else {
        var salva = D.sessaoDaAula(s, aula.id);
        var usar = salva && !salva.concluida ? salva : null;
        var sessao = D.normalizarSessao(usar, aula, s);
        aulaEstado = {
          chave: chave, aula: aula, pratica: false, passos: passosFull,
          sessao: sessao, selecaoTexto: "", rc: null
        };
      }
    }
    var ae = aulaEstado;
    if (!(ae.sessao.passo >= 0 && ae.sessao.passo < ae.passos.length)) ae.sessao.passo = 0;
    var p = ae.passos[ae.sessao.passo];
    if (p.tipo === "conclusao") {
      if (!ae.rc) {
        var rc = montarResultado(aula, ae.sessao);
        rc.jaConcluida = D.aulaConcluida(s, aula.id);
        ae.rc = rc;
      }
    } else {
      ae.rc = null;
    }

    var ctx = {
      aula: aula, passos: ae.passos, passo: ae.sessao.passo,
      respostas: ae.sessao.respostas, dicas: ae.sessao.dicas,
      selecaoTexto: ae.selecaoTexto, pratica: ae.pratica,
      resultadoConclusao: ae.rc
    };
    var res = V.aula(s, ctx);
    if (p.tipo === "exercicio") {
      var respondida = ae.sessao.respostas[p.indice] != null && ae.sessao.respostas[p.indice] !== "";
      res.foco = respondida ? "#feedbackExercicio" : "#passoTitulo";
    } else if (p.tipo === "conclusao") {
      res.foco = "#passoTitulo";
    }
    return res;
  }

  function acaoProximo() {
    var ae = aulaEstado;
    if (!ae) return;
    var p = ae.passos[ae.sessao.passo];
    if (!p) return;
    if (p.tipo === "exercicio") {
      var resp = ae.sessao.respostas[p.indice];
      if (resp == null || resp === "") return;
    }
    if (ae.sessao.passo >= ae.passos.length - 1) return;
    ae.sessao.passo += 1;
    ae.selecaoTexto = "";
    var novo = ae.passos[ae.sessao.passo];
    if (novo.tipo === "conclusao") {
      entrarConclusao();
    } else {
      ae.rc = null;
      persistirSessaoNormal(ae.aula, ae);
    }
    renderRota();
  }

  function acaoAnterior() {
    var ae = aulaEstado;
    if (!ae || ae.sessao.passo <= 0) return;
    ae.sessao.passo -= 1;
    ae.selecaoTexto = "";
    ae.rc = null;
    persistirSessaoNormal(ae.aula, ae);
    renderRota();
  }

  function acaoDica() {
    var ae = aulaEstado;
    if (!ae) return;
    var p = ae.passos[ae.sessao.passo];
    if (!p || p.tipo !== "exercicio") return;
    var i = p.indice;
    var atual = Number(ae.sessao.dicas[i]) || 0;
    if (atual >= 2) return;
    ae.sessao.dicas[i] = atual + 1;
    if (ae.sessao.dicas[i] >= 2 && ae.selecaoTexto) {
      var ops = V.opcoesExercicio(ae.aula, i, st().userId || "");
      var elim = {};
      var cont = 0;
      ops.forEach(function (o, k) { if (!o.certa && cont < 2) { elim[k] = true; cont++; } });
      var idxSel = -1;
      ops.forEach(function (o, k) { if (o.texto === ae.selecaoTexto) idxSel = k; });
      if (idxSel >= 0 && elim[idxSel]) ae.selecaoTexto = "";
    }
    persistirSessaoNormal(ae.aula, ae);
    renderRota({ manterScroll: true, scrollY: window.scrollY, foco: ae.sessao.dicas[i] >= 2 ? "#dica-2" : "#dica-1" });
  }

  function acaoConfirmar() {
    var ae = aulaEstado;
    if (!ae) return;
    var p = ae.passos[ae.sessao.passo];
    if (!p || p.tipo !== "exercicio") return;
    var i = p.indice;
    if (ae.sessao.respostas[i] != null && ae.sessao.respostas[i] !== "") return;
    var sel = ae.selecaoTexto;
    if (sel == null || sel === "") return;
    var ex = (ae.aula.exercises || [])[i];
    if (!ex) return;
    var correta = String(sel) === String(ex[1]);
    ae.sessao.respostas[i] = sel;
    ae.selecaoTexto = "";

    if (!correta) {
      var fb = V.feedbackExercicio(ae.aula, ex, sel);
      try { Storage.addMistake(ae.aula.id, ae.aula.track, ex[0], ex[1]); } catch (e) { /* não bloqueia a aula */ }
      var s2 = st();
      var ms = Array.isArray(s2.mistakes) ? s2.mistakes : [];
      for (var j = ms.length - 1; j >= 0; j--) {
        var m = ms[j];
        if (m && m.lesson === ae.aula.id && String(m.question) === String(ex[0])) {
          m.correta = ex[1];
          m.explicacao = fb.plano || "";
          m.corrected = false;
          m.nextReview = Storage.isoDay();
          m.redoCount = 0;
          m.tentativasErro = (Number(m.tentativasErro) || 0) + 1;
          m.ultimoErroEm = new Date().toISOString();
          break;
        }
      }
      Storage.save(s2);
    }

    ae.sessao.atualizadaEm = new Date().toISOString();
    salvarForja(ae.aula, ae, !ae.pratica, null);
    renderRota();
  }

  function acaoRefazer() {
    var ae = aulaEstado;
    if (!ae) return;
    var aula = ae.aula;
    var s = D.normalizarSessao(null, aula, st());
    s.passo = ae.pratica ? 0 : D.primeiroPassoExercicio(aula);
    ae.sessao = s;
    ae.selecaoTexto = "";
    ae.rc = null;
    if (!ae.pratica) salvarForja(aula, ae, true, null);
    renderRota();
  }

  function acaoIrExercicio(indice) {
    var ae = aulaEstado;
    if (!ae) return;
    var alvo = -1;
    for (var k = 0; k < ae.passos.length; k++) {
      var pp = ae.passos[k];
      if (pp.tipo === "exercicio" && pp.indice === indice) { alvo = k; break; }
    }
    if (alvo < 0) return;
    ae.sessao.passo = alvo;
    ae.selecaoTexto = "";
    ae.rc = null;
    persistirSessaoNormal(ae.aula, ae);
    renderRota();
  }

  function acaoOpcao(el) {
    var ae = aulaEstado;
    if (!ae || !el) return;
    var p = ae.passos[ae.sessao.passo];
    if (!p || p.tipo !== "exercicio") return;
    if (ae.sessao.respostas[p.indice] != null && ae.sessao.respostas[p.indice] !== "") return;
    if (el.disabled) return;
    var texto = el.getAttribute("data-texto");
    if (texto == null) return;
    ae.selecaoTexto = texto;
    var grupo = el.parentNode;
    var opcoes = grupo ? grupo.querySelectorAll("[data-opcao]") : [];
    for (var i = 0; i < opcoes.length; i++) {
      var o = opcoes[i];
      var marcado = o === el;
      o.classList.toggle("selecionada", marcado);
      o.setAttribute("aria-checked", marcado ? "true" : "false");
    }
    var btn = document.getElementById("confirmarResposta");
    if (btn) {
      btn.disabled = false;
      btn.focus();
    }
  }

  /* ============================================================
     LAB IMERSIVO — estado e ações
     ============================================================ */
  function lerPassoLabSalvo(id) {
    var o = lerJSON(LAB_PREFIX + id);
    var n = Number(o && o.passo);
    return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
  }
  function salvarPassoLab(id, passo) {
    gravarJSON(LAB_PREFIX + id, { passo: passo });
  }

  function salvarEvidenciaLab(id, texto) {
    var s = st();
    if (!s.labEvidence || typeof s.labEvidence !== "object" || Array.isArray(s.labEvidence)) s.labEvidence = {};
    s.labEvidence[id] = { texto: String(texto == null ? "" : texto), atualizadoEm: new Date().toISOString() };
    Storage.save(s);
  }

  function viewLab(s, lab) {
    var n = lab.steps.length;
    if (!labEstado || labEstado.id !== lab.id) {
      var feito = (s.labDone || []).indexOf(lab.id) !== -1;
      var passo = lerPassoLabSalvo(lab.id);
      if (!(passo >= 0 && passo <= n)) passo = 0;
      if (feito) passo = n;
      var ev = s.labEvidence && s.labEvidence[lab.id] && typeof s.labEvidence[lab.id] === "object" ? s.labEvidence[lab.id] : null;
      labEstado = {
        id: lab.id,
        passo: passo,
        evidenciaTexto: ev && typeof ev.texto === "string" ? ev.texto : "",
        evidenciaSalva: !!(ev && typeof ev.texto === "string" && ev.texto.length > 0),
        erro: ""
      };
    }
    return V.lab(s, {
      lab: lab,
      passo: labEstado.passo,
      evidenciaTexto: labEstado.evidenciaTexto,
      evidenciaSalva: labEstado.evidenciaSalva,
      erro: labEstado.erro
    });
  }

  function acaoLabPasso(alvo) {
    var ae = labEstado;
    if (!ae) return;
    var lab = D.LABS_POR_ID[ae.id];
    if (!lab) return;
    var n = lab.steps.length;
    var p = Number(alvo);
    if (!Number.isFinite(p)) return;
    p = clamp(Math.floor(p), 0, n);
    ae.passo = p;
    ae.erro = "";
    salvarPassoLab(lab.id, p);
    renderRota();
  }

  function acaoLabConcluir() {
    var ae = labEstado;
    if (!ae) return;
    var lab = D.LABS_POR_ID[ae.id];
    if (!lab) return;
    var texto = String(ae.evidenciaTexto || "").trim();
    if (texto.length < 10) {
      ae.erro = "Descreva a evidência com pelo menos 10 caracteres antes de concluir.";
      renderRota();
      return;
    }
    ae.erro = "";
    salvarEvidenciaLab(lab.id, ae.evidenciaTexto);
    var s = st();
    if ((s.labDone || []).indexOf(lab.id) === -1) Storage.toggleLab(lab.id, true);
    ae.passo = lab.steps.length;
    salvarPassoLab(lab.id, ae.passo);
    renderRota();
  }

  /* ============================================================
     REVISÃO ESPAÇADA
     ============================================================ */
  function aplicarNotaCartao(key, nivelAtual, nota) {
    var s = st();
    if (!s.cards || typeof s.cards !== "object" || Array.isArray(s.cards)) s.cards = {};
    var lvl = clamp(Number(nivelAtual) || 0, 0, 4);
    if (nota === "again") lvl = 0;
    else if (nota === "hard") lvl = lvl;
    else if (nota === "good") lvl = Math.min(4, lvl + 1);
    else if (nota === "easy") lvl = Math.min(4, lvl + 2);
    var dias = [1, 3, 7, 14, 30][lvl] || 1;
    var agora = Date.now();
    s.cards[key] = { level: lvl, due: agora + dias * 86400000, lastReviewed: agora };
    Storage.save(s);
  }

  function filtroRevisaoAtual() {
    var r = lerRota();
    if (r.partes[0] === "revisao" && r.partes[1] && D.TRILHAS[r.partes[1]]) return r.partes[1];
    return "";
  }

  function viewRevisao(s, partes) {
    if (partes.length > 2) return P.naoEncontrado();
    var filtro = "";
    if (partes.length === 2) {
      if (!D.TRILHAS[partes[1]]) return P.naoEncontrado("Esta matéria não existe.");
      filtro = partes[1];
    }
    var fila = P.montarFila(s, filtro);
    var chaveAtual = filtro + "|" + (fila.itens[0] ? fila.itens[0].id : "vazio");
    if (revisaoEstado.chave !== chaveAtual) {
      revisaoEstado = { chave: chaveAtual, revelado: false, feitos: revisaoEstado.feitos };
    }
    return P.revisao(s, { filtro: filtro, revelado: revisaoEstado.revelado, aviso: "" });
  }

  function acaoRevelar() {
    if (revisaoEstado.revelado) return;
    revisaoEstado.revelado = true;
    renderRota();
  }

  function acaoRevisar(nota) {
    if (!revisaoEstado.revelado) return;
    if (["again", "hard", "good", "easy"].indexOf(nota) === -1) return;
    var filtro = filtroRevisaoAtual();
    var s = st();
    var fila = P.montarFila(s, filtro);
    var item = fila.itens[0];
    if (!item) return;
    var prev = P.previaIntervalo(item, nota);
    if (item.tipo === "mistake") Storage.rateMistakeReview(item.idxMistake, nota);
    else if (item.tipo === "lesson") Storage.rateLessonReview(item.lessonId, nota);
    else if (item.tipo === "card") aplicarNotaCartao(item.cardKey, item.level, nota);
    revisaoEstado = { chave: null, revelado: false, feitos: revisaoEstado.feitos + 1 };
    var rotulo = nota === "again" ? "Errei" : nota === "hard" ? "Difícil" : nota === "good" ? "Bom" : "Fácil";
    if (window.toast) window.toast(rotulo + " — próximo intervalo: " + prev + ".");
    renderRota();
  }

  /* ============================================================
     EU — tema, fonte, backup
     ============================================================ */
  function aplicarTema(valor) {
    if (valor !== "light" && valor !== "dark") return;
    Storage.setTheme(valor);
    aplicarPreferencias();
  }

  function inputFonte(el) {
    var n = clamp(Math.round(Number(el.value) || 18), 16, 22);
    document.documentElement.style.setProperty("--fs", n + "px");
    var out = document.getElementById("fontScaleOut");
    if (out) out.textContent = n + " px";
    return n;
  }

  function importarArquivo(el) {
    var file = el.files && el.files[0];
    if (!file) return;
    Storage.import(file).then(function () {
      aulaEstado = null;
      labEstado = null;
      revisaoEstado = { chave: null, revelado: false, feitos: 0 };
      ferramentaEstado = { focoConcluido: null, timer: null, mental: null };
      aplicarPreferencias();
      renderRota();
    }).catch(function (err) {
      var box = document.getElementById("backupErro");
      if (box) box.textContent = "Não foi possível importar: " + (err && err.message ? err.message : "arquivo inválido.") + " Nada foi alterado.";
      el.value = "";
    });
  }

  /* ============================================================
     FERRAMENTAS
     ============================================================ */
  function lerFocoAtivo() {
    var o = lerJSON(FOCO_KEY);
    if (!o || typeof o !== "object") return null;
    var track = String(o.track || "");
    var dur = Number(o.duracaoMin);
    var fim = Number(o.fimEm);
    if (!D.TRILHAS[track] || [15, 25, 45].indexOf(dur) === -1 || !Number.isFinite(fim)) {
      try { localStorage.removeItem(FOCO_KEY); } catch (e) {}
      return null;
    }
    return { track: track, duracaoMin: dur, inicioEm: Number(o.inicioEm) || (fim - dur * 60000), fimEm: fim };
  }

  function lerFocoPrefs() {
    var o = lerJSON(FOCO_PREFS);
    var track = o && D.TRILHAS[o.track] ? o.track : "";
    var dur = o && [15, 25, 45].indexOf(Number(o.duracaoMin)) !== -1 ? Number(o.duracaoMin) : 25;
    return { track: track, duracaoMin: dur };
  }

  function concluirFocoVencido() {
    var a = lerFocoAtivo();
    if (!a) return false;
    if (a.fimEm > Date.now()) return false;
    Storage.recordTimerSession(a.duracaoMin, a.track, "focus");
    try { localStorage.removeItem(FOCO_KEY); } catch (e) {}
    ferramentaEstado.focoConcluido = { track: a.track, min: a.duracaoMin };
    if (window.toast) window.toast("Sessão de foco concluída: " + a.duracaoMin + " min registrados.");
    return true;
  }

  function fmtRelogio(ms) {
    var seg = Math.max(0, Math.ceil(ms / 1000));
    var mm = Math.floor(seg / 60);
    var ss = seg % 60;
    return String(mm).padStart(2, "0") + ":" + String(ss).padStart(2, "0");
  }

  function iniciarTimerFocoSeVisivel() {
    var el = document.getElementById("focoRelogio");
    if (!el) return;
    var a = lerFocoAtivo();
    if (!a) return;
    el.textContent = fmtRelogio(a.fimEm - Date.now());
    ferramentaEstado.timer = setInterval(function () {
      var ativo = lerFocoAtivo();
      if (!ativo) {
        limparTemporizadores();
        return;
      }
      var rest = ativo.fimEm - Date.now();
      var alvo = document.getElementById("focoRelogio");
      if (rest <= 0) {
        limparTemporizadores();
        if (concluirFocoVencido()) renderRota();
        return;
      }
      if (alvo) alvo.textContent = fmtRelogio(rest);
    }, 500);
  }

  function submitFoco(form) {
    var sel = form.querySelector("#focoMateria");
    var track = sel ? sel.value : "";
    var marcado = form.querySelector('input[name="focoDuracao"]:checked');
    var dur = marcado ? Number(marcado.value) : 25;
    var erro = document.getElementById("focoErro");
    if (!D.TRILHAS[track]) {
      if (erro) erro.textContent = "Escolha uma matéria para a sessão.";
      return;
    }
    if ([15, 25, 45].indexOf(dur) === -1) {
      if (erro) erro.textContent = "Escolha uma duração de 15, 25 ou 45 minutos.";
      return;
    }
    var agora = Date.now();
    gravarJSON(FOCO_KEY, { track: track, duracaoMin: dur, inicioEm: agora, fimEm: agora + dur * 60000 });
    gravarJSON(FOCO_PREFS, { track: track, duracaoMin: dur });
    ferramentaEstado.focoConcluido = null;
    if (window.toast) window.toast("Sessão de foco iniciada: " + dur + " min.");
    renderRota();
  }

  function submitMeta(form) {
    var input = form.querySelector("#metaHoras");
    var erro = document.getElementById("metaErro");
    var n = Math.round(Number(input && input.value));
    if (!Number.isFinite(n) || n < 1 || n > 60) {
      if (erro) erro.textContent = "Informe uma meta inteira entre 1 e 60 horas semanais.";
      if (input) input.focus();
      return;
    }
    var s = st();
    s.weeklyGoal = n;
    var ok = Storage.save(s);
    if (ok === false) {
      if (erro) erro.textContent = "Não foi possível salvar a meta. Tente novamente.";
      return;
    }
    if (window.toast) window.toast("Meta semanal salva: " + D.fmtHoras(n) + " h.");
    renderRota();
  }

  function validarMental(e) {
    return !!(e && typeof e === "object" && Array.isArray(e.qs) && e.qs.length === 5 &&
      e.qs.every(function (q) { return q && typeof q === "object" && Number.isFinite(Number(q.a)) && Number.isFinite(Number(q.b)) && typeof q.op === "string" && Number.isFinite(Number(q.resp)); }) &&
      Number.isFinite(Number(e.idx)) && Number.isFinite(Number(e.respondidas)) && Number.isFinite(Number(e.acertos)));
  }

  function lerMental() {
    var e = lerJSON(MENTAL_KEY);
    if (!validarMental(e)) {
      e = P.estadoMentalVazio();
      gravarJSON(MENTAL_KEY, e);
    }
    return e;
  }

  function submitMental(form) {
    var el = form.querySelector("#mentalResposta");
    var erro = document.getElementById("mentalErro");
    var e = ferramentaEstado.mental || lerMental();
    var q = e.qs[e.idx];
    if (!q) return;
    var bruto = String(el && el.value != null ? el.value : "").trim();
    if (!/^-?\d+$/.test(bruto)) {
      if (erro) erro.textContent = "Digite um número inteiro para conferir.";
      if (el) el.focus();
      return;
    }
    var resposta = Number(bruto);
    var certo = resposta === Number(q.resp);
    var tempo = Math.max(0, Date.now() - (Number(e.inicioPergunta) || Date.now()));
    Storage.recordMentalMath(certo, tempo, "mental");
    e.respondida = true;
    e.respostaAtual = bruto;
    e.respondidas = (Number(e.respondidas) || 0) + 1;
    if (certo) e.acertos = (Number(e.acertos) || 0) + 1;
    e.feedbackTipo = certo ? "certo" : "errado";
    e.feedback = certo
      ? "Certo: " + q.a + " " + q.op + " " + q.b + " = " + q.resp + "."
      : "Não foi dessa vez: " + q.a + " " + q.op + " " + q.b + " = " + q.resp + ".";
    ferramentaEstado.mental = e;
    gravarJSON(MENTAL_KEY, e);
    renderRota();
  }

  function acaoMentalProxima() {
    var e = ferramentaEstado.mental || lerMental();
    if (Number(e.respondidas) >= 5) return;
    if (Number(e.idx) >= 4) return;
    e.idx = Number(e.idx) + 1;
    e.respondida = false;
    e.feedback = "";
    e.feedbackTipo = "";
    e.respostaAtual = "";
    e.inicioPergunta = Date.now();
    ferramentaEstado.mental = e;
    gravarJSON(MENTAL_KEY, e);
    renderRota();
  }

  function acaoMentalNovo() {
    var e = P.estadoMentalVazio();
    ferramentaEstado.mental = e;
    gravarJSON(MENTAL_KEY, e);
    renderRota();
  }

  function viewFerramenta(s, key) {
    var tool = D.FERRAMENTAS.filter(function (f) { return f.chave === key; })[0];
    if (!tool) return P.naoEncontrado("Esta ferramenta não existe.");
    var ctx = {};
    if (key === "foco") {
      concluirFocoVencido();
      var ativo = lerFocoAtivo();
      ctx.ativa = ativo;
      ctx.restanteMs = ativo ? ativo.fimEm - Date.now() : 0;
      ctx.concluido = ferramentaEstado.focoConcluido;
      ctx.prefs = lerFocoPrefs();
    } else if (key === "mental") {
      if (!ferramentaEstado.mental || !validarMental(ferramentaEstado.mental)) ferramentaEstado.mental = lerMental();
      ctx.estado = ferramentaEstado.mental;
    }
    var res = P.ferramenta(s, key, ctx);
    if (!res) return P.naoEncontrado("Esta ferramenta não existe.");
    if (key === "foco" && ctx.ativa) res.iniciarTimerFoco = true;
    return res;
  }

  /* ============================================================
     RESOLUÇÃO DE ROTAS
     ============================================================ */
  function viewMateria(s, partes) {
    var k = partes[1];
    if (!D.TRILHAS[k]) return P.naoEncontrado("Esta matéria não existe.");
    if (partes.length === 2) return V.materia(s, k, { tab: "aulas" });
    var seg = partes[2];
    if (seg === "aula") {
      if (partes.length !== 4) return P.naoEncontrado("Endereço de aula incompleto.");
      var aula = D.AULAS_POR_ID[partes[3]];
      if (!aula || aula.track !== k) return P.naoEncontrado("Esta aula não existe nesta matéria.");
      return viewAula(s, aula, lerRota().query);
    }
    if (seg === "lab") {
      if (partes.length !== 4) return P.naoEncontrado("Endereço de laboratório incompleto.");
      var lab = D.LABS_POR_ID[partes[3]];
      if (!lab || lab.track !== k) return P.naoEncontrado("Este laboratório não existe nesta matéria.");
      return viewLab(s, lab);
    }
    if (seg === "resumo") {
      if (partes.length !== 4 && partes.length !== 5) return P.naoEncontrado();
      var book = D.summaryBookBySlug(k, partes[3]);
      if (!book) return P.naoEncontrado("Este resumo não existe nesta matéria.");
      var chs = Array.isArray(book.chapters) ? book.chapters : [];
      var cap = null;
      if (partes.length === 5) cap = D.findChapter(book, partes[4]);
      else cap = chs.filter(function (c) { return c.kind !== "overview"; })[0] || chs[0] || null;
      if (!cap) return P.naoEncontrado("Este capítulo não existe neste resumo.");
      var res = V.materia(s, k, { tab: "resumos", livro: book, capitulo: cap });
      res.carregarResumo = { livro: book, capitulo: cap };
      return res;
    }
    if (partes.length === 3 && D.TABS.indexOf(seg) !== -1) return V.materia(s, k, { tab: seg });
    return P.naoEncontrado();
  }

  function resolver(s) {
    var r = lerRota();
    var p = r.partes;
    if (!p.length) return V.home(s);
    if (p[0] === "revisao") return viewRevisao(s, p);
    if (p[0] === "eu") {
      if (p.length === 1) return P.eu(s);
      if (p.length === 3 && p[1] === "ferramenta") return viewFerramenta(s, p[2]);
      return P.naoEncontrado();
    }
    if (p[0] === "materia" && p.length >= 2) return viewMateria(s, p);
    return P.naoEncontrado();
  }

  /* Fórmulas inline que não cabem na largura disponível viram bloco rolável. */
  function ajustarMatematicas(raiz) {
    if (!raiz) return;
    var nos = raiz.querySelectorAll(".matematica:not(.matematica-bloco):not(.matematica-longa)");
    for (var i = 0; i < nos.length; i++) {
      var el = nos[i];
      var bloco = el.closest(".md, .leitura, .aula-ideia, .passo-exemplo-caixa, .opcao-texto, .exercicio-pergunta, .feedback-texto, .lab-passo-caixa, .leitor-caixa") || raiz;
      var disp = bloco.clientWidth;
      try {
        var cs = window.getComputedStyle(bloco);
        disp -= (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
      } catch (e) { /* usa largura bruta */ }
      if (disp > 0 && el.getBoundingClientRect().width > disp + 1) el.classList.add("matematica-longa");
    }
  }

  /* ============================================================
     RESUMO (leitor embutido)
     ============================================================ */
  function carregarResumo(cap) {
    var token = ++leitorToken;
    if (!window.BooksSummariesIndex || typeof window.BooksSummariesIndex.load !== "function") {
      var box0 = document.getElementById("leitorConteudo");
      if (box0) box0.innerHTML = '<div class="vazio"><h3>Leitor indisponível</h3><p>Não foi possível abrir o leitor de resumos neste navegador.</p></div>';
      return;
    }
    window.BooksSummariesIndex.load(cap.id).then(function (texto) {
      if (token !== leitorToken) return;
      var box = document.getElementById("leitorConteudo");
      if (!box) return;
      var conteudo = typeof texto === "string" ? texto : "";
      /* Metadados de geração do arquivo (tema/fonte/caminho interno) não fazem
         parte da leitura: ficam fora da tela para o texto começar no conteúdo. */
      conteudo = conteudo.replace(/^\s*[-*]\s*(?:Tema mapeado|Fonte estruturada|Gerado em|Reescrita autoral):[^\n]*(?:\r?\n)?/gim, "");
      if (!conteudo.trim()) {
        box.innerHTML = '<div class="vazio"><h3>Capítulo vazio</h3><p>Este capítulo ainda não tem texto para leitura.</p></div>';
        return;
      }
      box.innerHTML = '<div class="md leitor-md">' + U.md(conteudo, { ocultarH1: true }) + "</div>";
      ajustarMatematicas(box);
    }).catch(function () {
      if (token !== leitorToken) return;
      var box2 = document.getElementById("leitorConteudo");
      if (!box2) return;
      box2.innerHTML = '<div class="vazio"><h3>Não foi possível carregar o resumo</h3><p>Verifique sua conexão e tente novamente.</p><div class="vazio-acoes"><button type="button" class="btn btn-secundario" data-acao="recarregar-resumo">Tentar novamente</button></div></div>';
    });
  }

  /* ============================================================
     RENDER
     ============================================================ */
  function renderRota(opcoes) {
    opcoes = opcoes || {};
    limparTemporizadores();
    leitorToken++;
    fecharBusca(false);
    /* Sessão de foco vencida vale mesmo se o usuário só reabriu o app em outra tela. */
    concluirFocoVencido();

    var r = lerRota();
    var s = st();
    var res;
    try {
      res = resolver(s);
    } catch (err) {
      if (window.console && console.error) console.error("Forja:", err);
      res = P.naoEncontrado("Algo saiu do esperado ao abrir esta página. Volte ao início e tente de novo.");
    }

    var main = document.getElementById("conteudo");
    if (!main) return;
    main.innerHTML = res.html;
    ajustarMatematicas(main);
    document.body.classList.toggle("modo-foco", !!res.modoFoco);
    atualizarNav(res.nav || "inicio");
    document.title = res.titulo ? res.titulo + " · Forja" : "Forja — Plataforma de Estudos";

    if (opcoes.manterScroll) {
      if (opcoes.scrollY != null) window.scrollTo(0, opcoes.scrollY);
    } else {
      window.scrollTo(0, 0);
    }

    var focoSel = opcoes.foco || res.foco;
    if (focoSel) {
      var alvo = main.querySelector(focoSel);
      if (alvo) {
        if (!alvo.hasAttribute("tabindex") && alvo !== main) alvo.setAttribute("tabindex", "-1");
        try { alvo.focus({ preventScroll: true }); } catch (e) { try { alvo.focus(); } catch (e2) {} }
      }
    }

    if (res.carregarResumo) carregarResumo(res.carregarResumo.capitulo);
    if (res.iniciarTimerFoco) iniciarTimerFocoSeVisivel();

    // O aviso de sessão de foco concluída continua valendo até o usuário
    // abrir a ferramenta (ou iniciar nova sessão), mesmo que ele navegue antes.
    if (!(r.partes[0] === "eu" && r.partes[1] === "ferramenta" && r.partes[2] === "mental")) {
      ferramentaEstado.mental = null;
    }
  }

  /* ============================================================
     AÇÕES DECLARATIVAS
     ============================================================ */
  function executarAcao(acao, el) {
    switch (acao) {
      case "proximo": acaoProximo(); break;
      case "passo-anterior": acaoAnterior(); break;
      case "dica": acaoDica(); break;
      case "confirmar": acaoConfirmar(); break;
      case "refazer": acaoRefazer(); break;
      case "ir-exercicio": acaoIrExercicio(Number(el.getAttribute("data-indice"))); break;
      case "lab-passo": acaoLabPasso(el.getAttribute("data-lab-passo")); break;
      case "lab-concluir": acaoLabConcluir(); break;
      case "revelar": acaoRevelar(); break;
      case "revisar": acaoRevisar(el.getAttribute("data-nota")); break;
      case "exportar": Storage.export(); break;
      case "foco-cancelar":
        try { localStorage.removeItem(FOCO_KEY); } catch (e) {}
        ferramentaEstado.focoConcluido = null;
        if (window.toast) window.toast("Sessão cancelada. O tempo não foi registrado.");
        renderRota();
        break;
      case "mental-proxima": acaoMentalProxima(); break;
      case "mental-novo": acaoMentalNovo(); break;
      case "recarregar-resumo": renderRota(); break;
      default: break;
    }
  }

  function copiarCodigo(btn) {
    var bloco = btn.closest(".bloco-codigo");
    var code = bloco ? bloco.querySelector("pre code") : null;
    var texto = code ? code.textContent : "";
    function marcar() {
      btn.textContent = "Copiado";
      btn.setAttribute("data-copiado", "1");
      setTimeout(function () {
        if (!document.contains(btn)) return;
        btn.textContent = "Copiar";
        btn.removeAttribute("data-copiado");
      }, 2000);
    }
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = texto;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-1000px";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) marcar();
      } catch (e) { /* sem permissão de cópia */ }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(texto).then(marcar).catch(fallback);
    } else {
      fallback();
    }
  }

  /* ============================================================
     BUSCA (overlay)
     ============================================================ */
  function atualizarEscopoBusca() {
    var el = document.getElementById("buscaEscopo");
    var input = document.getElementById("buscaInput");
    if (!el) return;
    if (busca.escopo && D.TRILHAS[busca.escopo]) {
      var nome = D.TRILHAS[busca.escopo].nome;
      el.innerHTML = "Buscando só em <strong>" + D.esc(nome) + '</strong><button type="button" class="btn btn-secundario btn-pequeno" id="buscaLimparEscopo">Buscar em todas as matérias</button>';
      el.hidden = false;
      if (input) input.placeholder = "Buscar em " + nome + "…";
    } else {
      el.innerHTML = "";
      el.hidden = true;
      if (input) input.placeholder = "Buscar matéria, aula, lab, resumo ou ferramenta";
    }
  }

  function executarBusca() {
    var input = document.getElementById("buscaInput");
    var out = document.getElementById("buscaResultados");
    if (!input || !out) return;
    var q = input.value.trim();
    var nomeEscopo = busca.escopo && D.TRILHAS[busca.escopo] ? D.TRILHAS[busca.escopo].nome : "";
    var res = null;
    if (q) {
      try { res = D.buscar(q, 8, busca.escopo || ""); }
      catch (e) { res = { grupos: [], total: 0, termos: [] }; }
    }
    out.innerHTML = P.resultadosBusca(res, busca.escopo, q, nomeEscopo);
  }

  function abrirBusca(escopo, origem) {
    var overlay = document.getElementById("buscaOverlay");
    var input = document.getElementById("buscaInput");
    if (!overlay || !input) return;
    busca.aberto = true;
    busca.escopo = escopo && D.TRILHAS[escopo] ? escopo : "";
    busca.retorno = origem || document.activeElement;
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    atualizarEscopoBusca();
    input.value = "";
    executarBusca();
    try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
  }

  function fecharBusca(restaurarFoco) {
    var overlay = document.getElementById("buscaOverlay");
    if (!overlay || overlay.hidden) {
      busca.aberto = false;
      return;
    }
    overlay.hidden = true;
    document.body.style.overflow = "";
    busca.aberto = false;
    var retorno = busca.retorno;
    busca.escopo = "";
    busca.retorno = null;
    var input = document.getElementById("buscaInput");
    if (input) input.value = "";
    if (restaurarFoco && retorno && document.contains(retorno) && typeof retorno.focus === "function") {
      try { retorno.focus({ preventScroll: true }); } catch (e) { try { retorno.focus(); } catch (e2) {} }
    }
  }

  function focarResultado(indice) {
    var out = document.getElementById("buscaResultados");
    if (!out) return;
    var links = out.querySelectorAll("a.busca-item");
    if (!links.length) return;
    var i = clamp(indice, 0, links.length - 1);
    var el = links[i];
    el.focus();
    if (el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
  }

  function trapTabBusca(ev) {
    var overlay = document.getElementById("buscaOverlay");
    if (!overlay) return;
    var nos = overlay.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    var foco = [];
    for (var i = 0; i < nos.length; i++) {
      if (nos[i].offsetParent !== null || nos[i] === document.activeElement) foco.push(nos[i]);
    }
    if (!foco.length) return;
    var primeiro = foco[0];
    var ultimo = foco[foco.length - 1];
    if (ev.shiftKey && (document.activeElement === primeiro || !overlay.contains(document.activeElement))) {
      ev.preventDefault();
      ultimo.focus();
    } else if (!ev.shiftKey && document.activeElement === ultimo) {
      ev.preventDefault();
      primeiro.focus();
    }
  }

  /* ============================================================
     FILTRO LOCAL DE AULAS
     ============================================================ */
  function filtrarAulas(q) {
    var lista = document.getElementById("listaCapitulos");
    if (!lista) return;
    var consulta = D.fold(q || "").trim();
    var termos = consulta ? consulta.split(/\s+/).filter(Boolean) : [];
    var caps = lista.querySelectorAll("details.capitulo");
    var totalVisiveis = 0;
    var totalAulas = 0;
    var capsVisiveis = 0;
    for (var i = 0; i < caps.length; i++) {
      var cap = caps[i];
      var itens = cap.querySelectorAll("li");
      var visiveisCap = 0;
      for (var j = 0; j < itens.length; j++) {
        var li = itens[j];
        var a = li.querySelector(".aula-link");
        if (!a) continue;
        totalAulas++;
        var texto = a.getAttribute("data-busca-aula") || "";
        var casa = true;
        if (termos.length) {
          for (var t = 0; t < termos.length; t++) {
            if (texto.indexOf(termos[t]) === -1) { casa = false; break; }
          }
        }
        li.hidden = !casa;
        if (casa) { visiveisCap++; totalVisiveis++; }
      }
      cap.hidden = !!termos.length && visiveisCap === 0;
      if (!cap.hidden) capsVisiveis++;
      if (termos.length) {
        if (visiveisCap > 0) cap.open = true;
      } else {
        cap.open = cap.getAttribute("data-inicial-open") === "1";
      }
    }
    var contagem = document.getElementById("filtroContagem");
    var vazio = document.getElementById("filtroVazio");
    if (termos.length) {
      if (contagem) contagem.textContent = totalVisiveis + " de " + totalAulas + " " + D.plural(totalAulas, "aula", "aulas") + " em " + capsVisiveis + " " + D.plural(capsVisiveis, "módulo", "módulos");
      if (vazio) vazio.hidden = totalVisiveis !== 0;
    } else {
      if (contagem) contagem.textContent = totalAulas + " " + D.plural(totalAulas, "aula", "aulas") + " em " + caps.length + " " + D.plural(caps.length, "módulo", "módulos");
      if (vazio) vazio.hidden = true;
    }
  }

  /* ============================================================
     EVENTOS GLOBAIS
     ============================================================ */
  function onClick(ev) {
    var alvo = ev.target && ev.target.nodeType === 1 ? ev.target : (ev.target && ev.target.parentElement);
    if (!alvo) return;

    /* O atalho "Pular para o conteúdo" não pode trocar o hash: as rotas da Forja vivem no hash. */
    if (alvo.closest(".pular")) {
      ev.preventDefault();
      var conteudo = document.getElementById("conteudo");
      if (conteudo) {
        try { conteudo.focus({ preventScroll: true }); } catch (e) { conteudo.focus(); }
        if (conteudo.scrollIntoView) conteudo.scrollIntoView();
      }
      return;
    }

    if (ev.target === document.getElementById("buscaOverlay")) {
      fecharBusca(true);
      return;
    }

    if (busca.aberto) {
      if (alvo.closest("#buscaFechar")) {
        ev.preventDefault();
        fecharBusca(true);
        return;
      }
      if (alvo.closest("#buscaLimparEscopo")) {
        ev.preventDefault();
        busca.escopo = "";
        atualizarEscopoBusca();
        executarBusca();
        var inp = document.getElementById("buscaInput");
        if (inp) { inp.focus(); }
        return;
      }
      var itemBusca = alvo.closest("a.busca-item");
      if (itemBusca) {
        var href = itemBusca.getAttribute("href") || "";
        fecharBusca(false);
        if (href === location.hash || ("#" + location.hash.replace(/^#/, "")) === href) {
          if (href === location.hash) renderRota();
        }
        return;
      }
    }

    var btnBusca = alvo.closest("#abrirBusca");
    if (btnBusca) {
      ev.preventDefault();
      abrirBusca("", btnBusca);
      return;
    }
    var abrir = alvo.closest("[data-abrir-busca]");
    if (abrir) {
      ev.preventDefault();
      abrirBusca(abrir.getAttribute("data-escopo") || "", abrir);
      return;
    }

    var copiar = alvo.closest(".copiar");
    if (copiar) {
      ev.preventDefault();
      copiarCodigo(copiar);
      return;
    }

    var opcao = alvo.closest("[data-opcao]");
    if (opcao) {
      acaoOpcao(opcao);
      return;
    }

    var acaoEl = alvo.closest("[data-acao]");
    if (acaoEl) {
      ev.preventDefault();
      executarAcao(acaoEl.getAttribute("data-acao"), acaoEl);
      return;
    }
  }

  function onChange(ev) {
    var el = ev.target;
    if (!el) return;
    if (el.name === "tema" && (el.value === "light" || el.value === "dark")) {
      aplicarTema(el.value);
      return;
    }
    if (!el.id) return;
    switch (el.id) {
      case "revisaoFiltro": {
        var v = el.value;
        if (v && D.TRILHAS[v]) irPara("#/revisao/" + encodeURIComponent(v));
        else irPara("#/revisao");
        break;
      }
      case "fontScale": {
        var n = inputFonte(el);
        Storage.setSetting("fontScale", n);
        break;
      }
      case "importarBackup": importarArquivo(el); break;
      default: break;
    }
  }

  function onInput(ev) {
    var el = ev.target;
    if (!el || !el.id) return;
    switch (el.id) {
      case "filtroAulas": filtrarAulas(el.value); break;
      case "fontScale": inputFonte(el); break;
      case "buscaInput": executarBusca(); break;
      case "labEvidencia": {
        if (!labEstado) break;
        labEstado.evidenciaTexto = el.value;
        labEstado.evidenciaSalva = String(el.value).trim().length > 0;
        salvarEvidenciaLab(labEstado.id, el.value);
        var salvo = document.getElementById("labEvidenciaSalvo");
        if (salvo) salvo.textContent = labEstado.evidenciaSalva ? "Evidência salva." : "";
        var btn = document.getElementById("concluirLab");
        if (btn) btn.disabled = String(el.value).trim().length < 10;
        var err = document.getElementById("labErro");
        if (err && String(el.value).trim().length >= 10) err.textContent = "";
        break;
      }
      case "mentalResposta": {
        if (ferramentaEstado.mental) {
          ferramentaEstado.mental.respostaAtual = el.value;
          gravarJSON(MENTAL_KEY, ferramentaEstado.mental);
        }
        break;
      }
      case "metaHoras": break;
      default: break;
    }
  }

  function onSubmit(ev) {
    var f = ev.target;
    if (!f || !f.id) return;
    if (f.id === "focoForm") { ev.preventDefault(); submitFoco(f); }
    else if (f.id === "metaForm") { ev.preventDefault(); submitMeta(f); }
    else if (f.id === "mentalForm") { ev.preventDefault(); submitMental(f); }
  }

  function onKeydown(ev) {
    var overlay = document.getElementById("buscaOverlay");
    var aberto = !!(overlay && !overlay.hidden);

    if (aberto) {
      if (ev.key === "Escape") {
        ev.preventDefault();
        fecharBusca(true);
        return;
      }
      if (ev.key === "Tab") {
        trapTabBusca(ev);
        return;
      }
      if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
        var out = document.getElementById("buscaResultados");
        var links = out ? Array.prototype.slice.call(out.querySelectorAll("a.busca-item")) : [];
        var ativo = document.activeElement;
        var input = document.getElementById("buscaInput");
        if (!links.length) {
          if (ativo !== input && input) { ev.preventDefault(); input.focus(); }
          return;
        }
        if (ativo === input) {
          ev.preventDefault();
          focarResultado(ev.key === "ArrowDown" ? 0 : links.length - 1);
          return;
        }
        var idx = links.indexOf(ativo);
        if (idx >= 0) {
          ev.preventDefault();
          if (ev.key === "ArrowDown") {
            if (idx < links.length - 1) focarResultado(idx + 1);
          } else {
            if (idx === 0) { if (input) input.focus(); }
            else focarResultado(idx - 1);
          }
        }
        return;
      }
      if (ev.key === "Enter" && document.activeElement === document.getElementById("buscaInput")) {
        var out2 = document.getElementById("buscaResultados");
        var primeiro = out2 ? out2.querySelector("a.busca-item") : null;
        if (primeiro) {
          ev.preventDefault();
          var href = primeiro.getAttribute("href") || "";
          fecharBusca(false);
          if (href === location.hash) renderRota();
          else location.hash = href;
        }
        return;
      }
      return;
    }

    if ((ev.ctrlKey || ev.metaKey) && String(ev.key).toLowerCase() === "k") {
      ev.preventDefault();
      abrirBusca("", document.activeElement);
      return;
    }
    if (ev.key === "/" && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !isEditavel(ev.target)) {
      ev.preventDefault();
      abrirBusca("", document.activeElement);
    }
  }

  /* ============================================================
     BOOT
     ============================================================ */
  function boot() {
    aplicarPreferencias();

    if (!location.hash) {
      try { history.replaceState(null, "", location.pathname + location.search + "#/"); }
      catch (e) { location.hash = "#/"; }
    }

    document.addEventListener("click", onClick);
    document.addEventListener("change", onChange);
    document.addEventListener("input", onInput);
    document.addEventListener("submit", onSubmit);
    document.addEventListener("keydown", onKeydown);
    window.addEventListener("hashchange", function () { renderRota(); });

    renderRota();

    // Aquece o índice de busca depois do primeiro render para a busca abrir instantânea.
    setTimeout(function () {
      try { D.construirIndiceBusca(); } catch (e) { /* busca continua funcionando sob demanda */ }
    }, 350);

    // Service worker (ignora quando não suportado ou fora de http/https).
    try {
      if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
        window.addEventListener("load", function () {
          navigator.serviceWorker.register("sw.js").catch(function () {});
        });
      }
    } catch (e) { /* sem service worker */ }

    window.__forgeReady = true;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
