/* ============================================================
   FORGE — js/forja-paginas.js
   Marcação de Revisão espaçada, Eu, ferramentas, busca e 404.
   ============================================================ */
(function () {
  "use strict";

  var D = window.ForjaDados;
  var U = window.ForjaUI;
  if (!D || !U) return;
  var esc = D.esc;
  var inline = U.inline;

  var INTERVALOS = [1, 3, 7, 14, 30];

  function plural(n, um, varios) { return D.plural(n, um, varios); }
  function diasLabel(n) { return n === 1 ? "1 dia" : n + " dias"; }

  /* ---------- fila de revisão (erros + aulas + cartões) ---------- */
  function acharExercicio(aula, pergunta) {
    if (!aula || !Array.isArray(aula.exercises)) return null;
    for (var i = 0; i < aula.exercises.length; i++) {
      if (String(aula.exercises[i][0]) === String(pergunta)) return aula.exercises[i];
    }
    return null;
  }

  function cartaoElegivel(st, track) {
    var done = Array.isArray(st.done) ? st.done : [];
    for (var i = 0; i < done.length; i++) {
      var a = D.AULAS_POR_ID[done[i]];
      if (a && a.track === track) return true;
    }
    var keys = Object.keys(st.cards || {});
    var pref = "flash:" + track + ":";
    for (var j = 0; j < keys.length; j++) {
      if (keys[j].indexOf(pref) === 0 || keys[j].indexOf(track + "-") === 0) return true;
    }
    return false;
  }

  function diaDoVencimento(v, hoje) {
    if (v == null || v === "") return hoje;
    if (typeof v === "number" || /^\d{10,}$/.test(String(v))) {
      var n = Number(v);
      if (!Number.isFinite(n) || n <= 0) return hoje;
      try { return Storage.isoDay(new Date(n)); } catch (e) { return hoje; }
    }
    return String(v).slice(0, 10);
  }

  function montarFila(st, filtro) {
    var hoje = Storage.isoDay();
    var itens = [];
    var erros = Array.isArray(st.mistakes) ? st.mistakes : [];
    erros.forEach(function (m, idx) {
      if (!m || m.corrected) return;
      var due = String(m.nextReview || "").slice(0, 10);
      if (due && due > hoje) return;
      var aula = D.AULAS_POR_ID[m.lesson] || null;
      var track = D.TRILHAS[m.track] ? m.track : (aula ? aula.track : "");
      var ex = acharExercicio(aula, m.question);
      var correta = (typeof m.correta === "string" && m.correta.trim()) ? m.correta : (ex ? String(ex[1]) : String(m.answer || ""));
      var extra = m.explicacao ? String(m.explicacao) : (ex ? "Resposta correta: " + correta + ". Releia a explicação da aula antes de tentar de novo." : "Compare com a resposta correta e releia o conteúdo relacionado.");
      itens.push({
        id: "mistake:" + idx, tipo: "mistake", tipoLabel: "Erro para refazer", track: track,
        materia: track && D.TRILHAS[track] ? D.TRILHAS[track].nome : "Geral",
        pergunta: String(m.question || "Erro para refazer"),
        apoio: aula ? aula.title : "Registro de erro",
        resposta: correta, extra: extra,
        link: aula ? "#/materia/" + aula.track + "/aula/" + encodeURIComponent(aula.id) : "",
        linkTexto: aula ? "Abrir aula: " + aula.title : "",
        idxMistake: idx, due: due || hoje, ordem: 0, raw: m, redoCount: Number(m.redoCount) || 0
      });
    });

    var lr = (st.study && st.study.lessonReviews && typeof st.study.lessonReviews === "object") ? st.study.lessonReviews : {};
    Object.keys(lr).forEach(function (lessonId) {
      var rec = lr[lessonId];
      if (!rec || typeof rec !== "object") return;
      var due = String(rec.nextReview || "").slice(0, 10);
      if (!due || due > hoje) return;
      var aula = D.AULAS_POR_ID[lessonId] || null;
      var track = D.TRILHAS[rec.track] ? rec.track : (aula ? aula.track : "");
      if (!track && rec.track !== "") return;
      if (!D.TRILHAS[track] && filtro) return;
      var titulo = (aula && aula.title) || rec.title || lessonId;
      var resposta = aula ? (aula.intuition || aula.objective || titulo) : "Reveja os pontos principais da aula concluída.";
      var extra = (aula && aula.intuition && aula.objective) ? "Em resumo: " + aula.objective : "";
      itens.push({
        id: "lesson:" + lessonId, tipo: "lesson", tipoLabel: "Aula concluída", track: track,
        materia: track && D.TRILHAS[track] ? D.TRILHAS[track].nome : "Geral",
        pergunta: 'O que você aprendeu em "' + titulo + '"?',
        apoio: "Explique em uma frase, sem olhar a aula, antes de revelar.",
        resposta: resposta, extra: extra,
        link: aula ? "#/materia/" + aula.track + "/aula/" + encodeURIComponent(aula.id) : "",
        linkTexto: aula ? "Abrir aula: " + aula.title : "",
        lessonId: lessonId, due: due, ordem: 1, raw: rec, level: Number(rec.level) || 0
      });
    });

    var cards = (typeof FLASHCARDS !== "undefined" && FLASHCARDS && typeof FLASHCARDS === "object") ? FLASHCARDS : {};
    Object.keys(cards).forEach(function (track) {
      if (!D.TRILHAS[track] || !Array.isArray(cards[track]) || !cartaoElegivel(st, track)) return;
      cards[track].forEach(function (card, i) {
        if (!Array.isArray(card)) return;
        var key = "flash:" + track + ":" + i;
        var rec = st.cards ? (st.cards[key] || st.cards[track + "-" + i] || null) : null;
        var due = rec && rec.due ? diaDoVencimento(rec.due, hoje) : hoje;
        if (due > hoje) return;
        itens.push({
          id: "card:" + key, tipo: "card", tipoLabel: "Cartão", track: track,
          materia: D.TRILHAS[track].nome,
          pergunta: String(card[0] || "Cartão"),
          apoio: "Responda de memória antes de revelar.",
          resposta: String(card[1] || ""), extra: "",
          link: "#/materia/" + track + "/aulas", linkTexto: "Ver aulas de " + D.TRILHAS[track].nome,
          cardKey: key, cardIndex: i, due: due, ordem: 2, raw: rec || { level: 0 }, level: rec ? (Number(rec.level) || 0) : 0
        });
      });
    });

    if (filtro) itens = itens.filter(function (it) { return it.track === filtro; });
    itens.sort(function (a, b) {
      return String(a.due).localeCompare(String(b.due)) || (a.ordem - b.ordem) || String(a.pergunta).localeCompare(String(b.pergunta), "pt-BR");
    });

    var proxima = null;
    function considerar(d) {
      var s = String(d || "").slice(0, 10);
      if (s && s > hoje && (!proxima || s < proxima)) proxima = s;
    }
    if (!filtro) {
      erros.forEach(function (m) { if (m && !m.corrected) considerar(m.nextReview); });
      Object.keys(lr).forEach(function (id) { var r = lr[id]; if (r && typeof r === "object") considerar(r.nextReview); });
      Object.keys(cards).forEach(function (track) {
        if (!D.TRILHAS[track] || !cartaoElegivel(st, track) || !Array.isArray(cards[track])) return;
        cards[track].forEach(function (_, i) {
          var rec = st.cards && (st.cards["flash:" + track + ":" + i] || st.cards[track + "-" + i]);
          if (rec && rec.due) considerar(diaDoVencimento(rec.due, hoje));
        });
      });
    }
    var temAtividade = D.aulasConcluidas(st).length > 0 || erros.length > 0 || Object.keys(lr).length > 0 ||
      Object.keys(st.cards || {}).length > 0 ||
      D.TRILHA_KEYS.some(function (k) { return D.resumoDominioMateria(k, st).ativos > 0; });

    return { hoje: hoje, itens: itens, total: itens.length, nextDue: proxima, temAtividade: temAtividade };
  }

  function previaIntervalo(item, rating) {
    if (item.tipo === "mistake") {
      if (rating === "again" || rating === "hard") return "1 dia";
      return (Number(item.redoCount) || 0) + 1 >= 2 ? "30 dias · sai da fila" : "7 dias";
    }
    var lvl = Math.max(0, Math.min(4, Number(item.level) || 0));
    if (item.tipo === "lesson") {
      if (rating === "again") lvl = 0;
      else if (rating === "hard") lvl = Math.max(0, lvl);
      else if (rating === "good") lvl = Math.min(4, lvl + 1);
      else if (rating === "easy") lvl = Math.min(4, lvl + 2);
    } else {
      if (rating === "again") lvl = 0;
      else if (rating === "hard") lvl = Math.max(0, lvl);
      else if (rating === "good") lvl = Math.min(4, lvl + 1);
      else if (rating === "easy") lvl = Math.min(4, lvl + 2);
    }
    return diasLabel(INTERVALOS[lvl] || 1);
  }

  function revisao(st, opts) {
    var filtro = opts.filtro || "";
    var filaCompleta = montarFila(st, "");
    var fila = filtro ? filaCompleta.itens.filter(function (it) { return it.track === filtro; }) : filaCompleta.itens;
    var total = fila.length;
    var nomeFiltro = filtro && D.TRILHAS[filtro] ? D.TRILHAS[filtro].nome : "";

    var opcoes = '<option value="">Todas as matérias</option>' + D.TRILHA_KEYS.map(function (k) {
      return '<option value="' + k + '"' + (k === filtro ? " selected" : "") + ">" + esc(D.TRILHAS[k].nome) + "</option>";
    }).join("");

    var html = '<div class="pagina-topo"><p class="sobrescrito">Memória de longo prazo</p><h1 tabindex="-1">Revisão espaçada</h1>' +
      "<p>Revise o que você errou e o que está perto de esquecer. Responda de memória, revele a resposta e diga como foi — sem pressa e sem cobrança.</p></div>" +
      '<div class="revisao-barra"><label class="revisao-filtro" for="revisaoFiltro">Matéria<select id="revisaoFiltro">' + opcoes + "</select></label>" +
      '<p class="revisao-metrica" id="revisaoMetrica"><strong>' + total + "</strong> " + plural(total, "item para revisar", "itens para revisar") + "</p></div>";

    if (!total) {
      var vazio = "";
      if (filtro) {
        var acoesFiltro = '<a class="btn btn-primario" href="#/revisao">Ver todas as matérias</a><a class="btn btn-secundario" href="#/materia/' + filtro + '/aulas">Ir para ' + esc(nomeFiltro) + "</a>";
        if (!filaCompleta.total) acoesFiltro = '<a class="btn btn-primario" href="#/revisao">Ver todas as matérias</a>';
        vazio = '<div class="vazio"><h2>Nada para revisar em ' + esc(nomeFiltro) + '</h2><p>Não há erros, aulas nem cartões vencidos nesta matéria hoje. A fila é alimentada pelo que você pratica: errar um exercício ou concluir uma aula agenda a revisão na data certa.</p><div class="vazio-acoes">' + acoesFiltro + "</div></div>";
      } else if (!filaCompleta.temAtividade) {
        var alvo = D.alvoContinuar(st);
        var hrefInicio = alvo.aula ? "#/materia/" + alvo.aula.track + "/aula/" + encodeURIComponent(alvo.aula.id) : "#/";
        vazio = '<div class="vazio"><h2>Sua revisão está vazia</h2><p>Isso é normal no começo: a revisão espaçada se alimenta do que você pratica. Quando você errar um exercício ou concluir uma aula, o item aparece aqui na data certa.</p><p>Próximo passo: comece pela primeira aula da trilha e volte aqui depois de praticar.</p><div class="vazio-acoes"><a class="btn btn-primario" href="' + hrefInicio + '">Começar a estudar</a></div></div>';
      } else {
        var alvo2 = D.alvoContinuar(st);
        var hrefCont = alvo2.aula ? "#/materia/" + alvo2.aula.track + "/aula/" + encodeURIComponent(alvo2.aula.id) : "#/";
        var labelCont = alvo2.aula ? "Continuar estudando" : "Ir para a trilha";
        vazio = '<div class="vazio"><h2>Revisão em dia</h2><p>Você não tem itens vencidos hoje. Seus erros, aulas concluídas e cartões voltam a aparecer aqui nas datas certas.</p>' +
          (filaCompleta.nextDue ? "<p>Próxima revisão: <strong>" + esc(D.fmtDataSP(filaCompleta.nextDue)) + "</strong>.</p>" : "") +
          '<div class="vazio-acoes"><a class="btn btn-primario" href="' + hrefCont + '">' + labelCont + "</a></div></div>";
      }
      return {
        html: html + vazio, titulo: "Revisão espaçada", nav: "revisao", modoFoco: false, foco: "#conteudo h1",
        vazia: true, total: 0
      };
    }

    var item = fila[0];
    var revelado = !!opts.revelado;
    var aviso = opts.aviso ? '<p class="mental-feedback" id="revisaoAviso" role="status">' + esc(opts.aviso) + "</p>" : "";
    var botoes = [["again", "Errei"], ["hard", "Difícil"], ["good", "Bom"], ["easy", "Fácil"]].map(function (b) {
      return '<button type="button" class="btn-nota" data-acao="revisar" data-nota="' + b[0] + '"' + (revelado ? "" : " disabled") + "><strong>" + b[1] + "</strong><span>" + esc(previaIntervalo(item, b[0])) + "</span></button>";
    }).join("");

    var card = '<article class="rev-card" data-revisao-tipo="' + item.tipo + '">' +
      '<div class="rev-topo"><span class="selo">' + esc(item.tipoLabel) + '</span><span class="rev-materia">' + esc(item.materia) + '</span><span class="rev-posicao">Item 1 de ' + total + "</span></div>" +
      '<h2 class="rev-pergunta" id="passoTitulo" tabindex="-1">' + inline(item.pergunta) + "</h2>" +
      (item.apoio ? '<p class="rev-apoio">' + esc(item.apoio) + "</p>" : "") +
      (item.link ? '<a class="rev-aula-link" href="' + item.link + '">' + esc(item.linkTexto) + "</a>" : "") +
      (revelado
        ? '<div class="rev-resposta" id="revResposta" tabindex="-1" role="status"><p class="rev-resposta-rotulo">Resposta</p><p class="rev-resposta-texto">' + inline(item.resposta) + "</p>" +
          (item.extra ? '<p class="rev-resposta-extra">' + inline(item.extra) + "</p>" : "") + "</div>"
        : '<div class="eu-acoes"><button type="button" class="btn btn-primario" id="revelarResposta" data-acao="revelar">Revelar resposta</button></div>') +
      '<p class="rev-dica">' + (revelado ? "Agora escolha com honestidade: o intervalo seguinte aparece em cada botão." : "Primeiro revele a resposta; depois avalie sem se punir.") + "</p>" +
      '<div class="rev-avaliacao" role="group" aria-label="Como você foi?">' + botoes + "</div>" +
      "</article>";

    return {
      html: html + aviso + card, titulo: "Revisão espaçada", nav: "revisao", modoFoco: false, foco: revelado ? "#revResposta" : "#passoTitulo",
      vazia: false, total: total
    };
  }

  /* ============================================================
     EU
     ============================================================ */
  function eu(st) {
    var tema = st.theme === "light" ? "light" : "dark";
    var fs = Number(st.settings && st.settings.fontScale);
    if (!(fs >= 16 && fs <= 22)) fs = 18;

    var linhas = D.TRILHA_KEYS.map(function (k) {
      var r = D.resumoMateria(k);
      var dom = D.resumoDominioMateria(k, st);
      var feitas = (D.AULAS_POR_TRILHA[k] || []).filter(function (a) { return D.aulaConcluida(st, a.id); }).length;
      var min = D.minutosEstudados(k, st);
      return '<li class="eu-materia"><div class="eu-materia-info">' +
        '<a class="eu-materia-nome" href="#/materia/' + k + '">' + esc(D.TRILHAS[k].nome) + "</a>" +
        '<span class="eu-materia-meta">' + feitas + " de " + r.aulas + " aulas concluídas · " + esc(D.fmtDuracao(min)) + " estudados</span>" +
        "</div>" +
        '<span class="eu-materia-lado">' + U.dominioSelo(dom.nivel) + "</span></li>";
    }).join("");

    var conquistas = D.conquistas(st).map(function (c) {
      var ic = c.alcancada ? '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.5 4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' : "";
      return '<li class="conquista' + (c.alcancada ? " alcancada" : "") + '"><span class="conquista-marca" aria-hidden="true">' + ic + "</span><div>" +
        "<h3>" + esc(c.titulo) + "</h3><p>" + esc(c.descricao) + '</p><p class="conquista-estado">' + esc(c.textoProgresso) + "</p></div></li>";
    }).join("");

    var grupos = [];
    D.FERRAMENTAS.forEach(function (f) {
      var g = grupos.filter(function (x) { return x.nome === f.grupo; })[0];
      if (!g) { g = { nome: f.grupo, itens: [] }; grupos.push(g); }
      g.itens.push(f);
    });
    var ferramentasHtml = grupos.map(function (g) {
      return '<div class="ferramenta-grupo"><h3>' + esc(g.nome) + "</h3>" + g.itens.map(function (f) {
        return '<a class="ferramenta-card" href="' + f.href + '"><h4>' + esc(f.nome) + "</h4><p>" + esc(f.descricao) + "</p></a>";
      }).join("") + "</div>";
    }).join("");

    var html = '<div class="pagina-topo"><p class="sobrescrito">Seu progresso</p><h1 tabindex="-1">Eu</h1>' +
      "<p>Aqui ficam seu progresso, suas conquistas e seus ajustes. Nada aqui é uma competição: o ritmo é seu.</p></div>" +

      '<section class="eu-secao" aria-labelledby="euProgresso"><h2 id="euProgresso">Progresso por matéria</h2>' +
      '<p class="secao-intro">O domínio sobe só com prática certa. O tempo estudado soma as sessões de foco registradas em cada matéria.</p>' +
      U.legendaDominio() +
      '<ul class="eu-materias">' + linhas + "</ul></section>" +

      '<section class="eu-secao" aria-labelledby="euConquistas"><h2 id="euConquistas">Conquistas</h2>' +
      '<p class="secao-intro">Elas ficam guardadas no seu progresso e nunca são perdidas. As ainda não alcançadas mostram o quanto falta, sem cobrança.</p>' +
      '<ul class="conquistas">' + conquistas + "</ul></section>" +

      '<section class="eu-secao" aria-labelledby="euAparencia"><h2 id="euAparencia">Aparência e leitura</h2>' +
      '<p class="secao-intro">Escolha o tema e o tamanho do texto que deixam a leitura confortável para você.</p>' +
      '<div class="caixa">' +
      '<fieldset><legend>Tema</legend><div class="segmento">' +
      '<label><input type="radio" name="tema" value="light"' + (tema === "light" ? " checked" : "") + '><span>Claro</span></label>' +
      '<label><input type="radio" name="tema" value="dark"' + (tema === "dark" ? " checked" : "") + '><span>Escuro</span></label>' +
      "</div></fieldset>" +
      '<fieldset><legend>Tamanho do texto</legend><div class="escala-linha">' +
      '<input type="range" id="fontScale" min="16" max="22" step="1" value="' + fs + '" aria-label="Tamanho do texto em pixels">' +
      '<output id="fontScaleOut" for="fontScale">' + fs + " px</output></div></fieldset>" +
      "</div></section>" +

      '<section class="eu-secao" aria-labelledby="euBackup"><h2 id="euBackup">Backup do progresso</h2>' +
      '<p class="secao-intro">Seu progresso fica salvo neste navegador. Exporte um arquivo para guardar uma cópia ou importe para restaurar em outro dispositivo.</p>' +
      '<div class="caixa"><div class="eu-acoes">' +
      '<button type="button" class="btn btn-secundario" id="exportarBackup" data-acao="exportar">Exportar progresso</button>' +
      '<label class="btn btn-secundario arquivo-btn">Importar progresso<input type="file" id="importarBackup" accept=".json,application/json"></label>' +
      '</div><p class="campo-ajuda" style="margin-top:.7rem">A importação valida o arquivo antes de trocar seus dados e guarda uma cópia de segurança do progresso atual.</p>' +
      '<p class="mensagem-erro" id="backupErro" role="alert"></p></div></section>' +

      '<section class="eu-secao" aria-labelledby="euFerramentas"><h2 id="euFerramentas">Ferramentas</h2>' +
      '<p class="secao-intro">Atalhos reais para estudar e praticar. O que você está usando fica guardado neste navegador.</p>' +
      ferramentasHtml + "</section>";

    return { html: html, titulo: "Eu", nav: "eu", modoFoco: false, foco: "#conteudo h1" };
  }

  /* ============================================================
     FERRAMENTAS (dentro de Eu)
     ============================================================ */
  function topoFerramenta(tool) {
    return '<p><a class="link-abrir" href="#/eu">← Voltar para Eu</a></p>' +
      '<div class="ferramenta-topo"><p class="sobrescrito">Eu · Ferramenta</p><h1 id="passoTitulo" tabindex="-1">' + esc(tool.nome) + "</h1>" +
      "<p>" + esc(tool.descricao) + "</p></div>";
  }

  function ferramentaFoco(st, tool, ctx) {
    var html = topoFerramenta(tool);
    if (ctx && ctx.ativa) {
      var restante = Math.max(0, Number(ctx.restanteMs) || 0);
      var seg = Math.ceil(restante / 1000);
      var mm = Math.floor(seg / 60), ss = seg % 60;
      var tn = D.TRILHAS[ctx.ativa.track] ? D.TRILHAS[ctx.ativa.track].nome : ctx.ativa.track;
      html += '<div class="ferramenta-caixa">' +
        '<p class="sobrescrito">Sessão em andamento</p>' +
        '<div class="relogio" id="focoRelogio" role="timer" aria-label="Tempo restante da sessão de foco">' + String(mm).padStart(2, "0") + ":" + String(ss).padStart(2, "0") + "</div>" +
        '<p class="foco-andamento-info">Estudando <strong>' + esc(tn) + "</strong> · bloco de " + esc(String(ctx.ativa.duracaoMin)) + " min</p>" +
        '<div class="eu-acoes"><button type="button" class="btn btn-secundario" id="cancelarFoco" data-acao="foco-cancelar">Cancelar sessão</button></div>' +
        '<p class="campo-ajuda" style="margin-top:.8rem">O tempo só entra no seu progresso quando o bloco termina. Se você fechar a aba, a contagem continua pelo relógio.</p>' +
        "</div>";
    } else {
      if (ctx && ctx.concluido) {
        var tc = D.TRILHAS[ctx.concluido.track] ? D.TRILHAS[ctx.concluido.track].nome : ctx.concluido.track;
        html += '<div class="lab-concluido" role="status">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="m7.5 12.5 3 3 6-6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          "<div><h2>Sessão concluída</h2><p>" + ctx.concluido.min + " min registrados em " + esc(tc) + ".</p></div></div>";
      }
      var prefs = ctx && ctx.prefs ? ctx.prefs : {};
      var dur = [15, 25, 45].indexOf(Number(prefs.duracaoMin)) !== -1 ? Number(prefs.duracaoMin) : 25;
      var track = prefs.track && D.TRILHAS[prefs.track] ? prefs.track : D.TRILHA_KEYS[0];
      html += '<form class="ferramenta-caixa" id="focoForm" novalidate>' +
        '<div class="campo"><label for="focoMateria">Matéria</label><select id="focoMateria">' +
        D.TRILHA_KEYS.map(function (k) { return '<option value="' + k + '"' + (k === track ? " selected" : "") + ">" + esc(D.TRILHAS[k].nome) + "</option>"; }).join("") +
        "</select></div>" +
        '<fieldset><legend>Duração do bloco</legend><div class="segmento" role="radiogroup" aria-label="Duração do bloco">' +
        [15, 25, 45].map(function (m) {
          return '<label><input type="radio" name="focoDuracao" value="' + m + '"' + (m === dur ? " checked" : "") + "><span>" + m + " min</span></label>";
        }).join("") +
        "</div></fieldset>" +
        '<div class="eu-acoes" style="margin-top:1.1rem"><button type="submit" class="btn btn-primario" id="iniciarFoco">Iniciar sessão de foco</button></div>' +
        '<p class="mensagem-erro" id="focoErro" role="alert"></p>' +
        '<p class="campo-ajuda" style="margin-top:.6rem">Ao terminar, o tempo entra no seu progresso, no tempo estudado da matéria e na meta semanal.</p>' +
        "</form>";
    }
    return { html: topoFerramentaWrap(html, tool), titulo: tool.nome, nav: "eu", modoFoco: false, foco: "#passoTitulo" };
  }
  function topoFerramentaWrap(html, tool) { return html; }

  function ferramentaMeta(st, tool) {
    var horas = Number(Storage.getWeeklyHours()) || 0;
    var meta = Number(st.weeklyGoal) || 7;
    var p = meta > 0 ? Math.min(100, (horas / meta) * 100) : 0;
    var html = topoFerramenta(tool) +
      '<div class="ferramenta-caixa">' +
      '<p class="sobrescrito">Esta semana</p>' +
      '<div class="meta-numeros"><strong>' + esc(D.fmtHoras(horas)) + ' h</strong><span>de ' + esc(D.fmtHoras(meta)) + " h de meta</span></div>" +
      U.barra(p, "Meta semanal: " + D.fmtHoras(horas) + " de " + D.fmtHoras(meta) + " horas", Math.round(p), 100) +
      '<p class="campo-ajuda" style="margin-top:.7rem">' + (horas >= meta ? "Meta da semana alcançada. Você pode aumentar a meta se quiser." : "Faltam " + esc(D.fmtHoras(Math.max(0, meta - horas))) + " h para bater a meta desta semana.") + "</p>" +
      '<form id="metaForm" class="meta-form" novalidate>' +
      '<div class="campo"><label for="metaHoras">Meta semanal (horas)</label><input type="number" id="metaHoras" min="1" max="60" step="1" inputmode="numeric" value="' + meta + '"></div>' +
      '<button type="submit" class="btn btn-primario">Salvar meta</button>' +
      "</form>" +
      '<p class="mensagem-erro" id="metaErro" role="alert"></p>' +
      '<p class="campo-ajuda" style="margin-top:.6rem">A semana vai de segunda a domingo, no horário de São Paulo. O total soma o tempo registrado nas sessões de foco e em outras atividades concluídas.</p>' +
      "</div>";
    return { html: html, titulo: tool.nome, nav: "eu", modoFoco: false, foco: "#passoTitulo" };
  }

  function estadoMentalVazio() {
    var ops = ["+", "−", "×"];
    var qs = [];
    var seed = (Date.now() % 2147483647) || 1;
    function rnd(max) { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 8) % max; }
    for (var i = 0; i < 5; i++) {
      var op = ops[rnd(3)];
      var a, b;
      if (op === "×") { a = 2 + rnd(9); b = 2 + rnd(9); }
      else { a = 5 + rnd(36); b = 2 + rnd(20); }
      var resp = op === "+" ? a + b : (op === "−" ? a - b : a * b);
      qs.push({ a: a, b: b, op: op, resp: resp });
    }
    return { qs: qs, idx: 0, acertos: 0, respondidas: 0, respondida: false, feedback: "", feedbackTipo: "", inicioPergunta: Date.now(), respostaAtual: "" };
  }

  function ferramentaMental(st, tool, ctx) {
    var e = ctx && ctx.estado ? ctx.estado : estadoMentalVazio();
    var stats = Storage.getMentalMathStats();
    var hist = stats.total > 0
      ? "Histórico: " + stats.correct + " " + plural(stats.correct, "acerto", "acertos") + " em " + stats.total + " " + plural(stats.total, "conta", "contas") + " (" + String(stats.accuracy).replace(".", ",") + "% de acerto)."
      : "Histórico: você ainda não respondeu contas neste navegador.";
    var html = topoFerramenta(tool) + '<div class="ferramenta-caixa">';
    if (e.respondidas >= 5) {
      html += '<p class="sobrescrito">Treino concluído</p>' +
        "<h2>" + e.acertos + " de 5 acertos</h2>" +
        "<p>Você respondeu as cinco contas deste treino. O resultado já foi somado ao seu histórico.</p>";
      if (e.feedback) html += '<p class="mental-feedback ' + (e.feedbackTipo === "certo" ? "certo" : "errado") + '" role="status">' + esc(e.feedback) + "</p>";
      html += '<div class="eu-acoes" style="margin-top:.8rem"><button type="button" class="btn btn-primario" id="mentalNovo" data-acao="mental-novo">Novo treino</button></div>';
    } else {
      var q = e.qs[e.idx] || { a: 1, b: 1, op: "+", resp: 2 };
      html += '<p class="conta-progresso">Conta ' + (e.idx + 1) + " de 5</p>" +
        '<div class="conta" id="contaMental">' + q.a + " " + q.op + " " + q.b + (e.respondida ? " = " + q.resp : " = ?") + "</div>";
      if (e.respondida) {
        html += '<p class="mental-feedback ' + (e.feedbackTipo === "certo" ? "certo" : "errado") + '" role="status">' + esc(e.feedback) + "</p>" +
          '<div class="eu-acoes"><button type="button" class="btn btn-primario" id="mentalProxima" data-acao="mental-proxima">Próxima conta</button></div>';
      } else {
        html += '<form id="mentalForm" class="mental-form" novalidate>' +
          '<label class="sr-only" for="mentalResposta">Sua resposta para ' + q.a + " " + q.op + " " + q.b + "</label>" +
          '<input type="text" id="mentalResposta" inputmode="numeric" autocomplete="off" spellcheck="false" placeholder="Resultado" value="' + esc(e.respostaAtual || "") + '">' +
          '<button type="submit" class="btn btn-primario">Conferir</button>' +
          "</form>";
      }
      html += '<p class="mensagem-erro" id="mentalErro" role="alert"></p>';
    }
    html += "</div>" + '<p class="mental-historico" id="mentalHistorico">' + esc(hist) + "</p>";
    var focoMental = e.respondidas >= 5 ? "#mentalNovo" : (e.respondida ? "#mentalProxima" : "#mentalResposta");
    return { html: html, titulo: tool.nome, nav: "eu", modoFoco: false, foco: focoMental };
  }

  function ferramenta(st, key, ctx) {
    var tool = D.FERRAMENTAS.filter(function (f) { return f.chave === key; })[0];
    if (!tool) return null;
    if (key === "foco") return ferramentaFoco(st, tool, ctx);
    if (key === "meta") return ferramentaMeta(st, tool, ctx);
    if (key === "mental") return ferramentaMental(st, tool, ctx);
    return null;
  }

  /* ============================================================
     BUSCA (conteúdo do overlay)
     ============================================================ */
  function resultadosBusca(res, escopo, consulta, nomeEscopo) {
    var c = String(consulta || "").trim();
    if (!c) {
      return '<p class="busca-inicial">' + (escopo
        ? "Digite para buscar aulas, labs, resumos e projetos de " + esc(nomeEscopo) + "."
        : "Digite para buscar matérias, aulas, labs, resumos, projetos e ferramentas.") + "</p>";
    }
    if (!res || !res.total) {
      return '<div class="busca-inicial" role="status"><p>Nenhum resultado para “' + esc(c) + '”' + (escopo ? " em " + esc(nomeEscopo) : "") + ".</p><p>Tente outra palavra, verifique a acentuação ou " + (escopo ? "busque em todas as matérias." : "use um termo mais curto.") + "</p></div>";
    }
    var html = '<p class="busca-status" role="status">' + res.total + " " + plural(res.total, "resultado", "resultados") + " para “" + esc(c) + "”" + (escopo ? " em " + esc(nomeEscopo) : "") + "</p>";
    res.grupos.forEach(function (g, gi) {
      if (!g.itens.length) return;
      html += '<section class="busca-grupo" aria-labelledby="buscaGrupo' + gi + '"><h3 id="buscaGrupo' + gi + '">' + esc(g.tipo) + "<span>" + g.total + "</span></h3><ul>" +
        g.itens.map(function (it) {
          return '<li><a class="busca-item" href="' + esc(it.href) + '" data-busca-item="1"><span class="busca-item-titulo">' + esc(it.titulo) + "</span>" +
            (it.subtitulo ? '<span class="busca-item-sub">' + esc(it.subtitulo) + "</span>" : "") +
            (it.descricao ? '<span class="busca-item-desc">' + esc(it.descricao) + "</span>" : "") + "</a></li>";
        }).join("") + "</ul>" +
        (g.ocultos > 0 ? '<p class="busca-ocultos">Mais ' + g.ocultos + " " + plural(g.ocultos, "resultado", "resultados") + " — refine a busca para ver.</p>" : "") +
        "</section>";
    });
    return html;
  }

  function naoEncontrado(msg) {
    return {
      html: '<section class="nao-encontrado"><p class="sobrescrito">Página não encontrada</p><h1 tabindex="-1">Não encontramos este conteúdo</h1>' +
        "<p>" + esc(msg || "O endereço pode estar incompleto ou o conteúdo não existe mais.") + "</p>" +
        '<div class="vazio-acoes"><a class="btn btn-primario" href="#/">Ir para o início</a><a class="btn btn-secundario" href="#/revisao">Abrir revisão</a></div></section>',
      titulo: "Página não encontrada", nav: "inicio", modoFoco: false, foco: "#conteudo h1"
    };
  }

  window.ForjaPaginas = {
    montarFila: montarFila,
    previaIntervalo: previaIntervalo,
    revisao: revisao,
    eu: eu,
    ferramenta: ferramenta,
    estadoMentalVazio: estadoMentalVazio,
    resultadosBusca: resultadosBusca,
    naoEncontrado: naoEncontrado
  };
})();
