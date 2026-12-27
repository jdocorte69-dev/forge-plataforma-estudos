/* ============================================================
   FORGE — js/forja-vistas.js
   Marcação das telas: Home, Matéria (5 abas + leitor), Aula e Lab.
   Funções puras: recebem estado/dados e devolvem HTML + metadados.
   ============================================================ */
(function () {
  "use strict";

  var D = window.ForjaDados;
  var U = window.ForjaUI;
  if (!D || !U) return;
  var esc = D.esc;
  var inline = U.inline;
  var md = U.md;

  function plural(n, um, varios) { return D.plural(n, um, varios); }
  function pct(parte, total) { return total > 0 ? (parte / total) * 100 : 0; }

  function estadoAula(st, aula) {
    if (D.aulaConcluida(st, aula.id)) return { cls: "concluida", rotulo: "Concluída", extra: "", icone: "check" };
    var s = D.sessaoDaAula(st, aula.id);
    if (s && typeof s === "object" && !s.concluida) {
      var passos = D.montarPassosAula(aula);
      var p = Math.max(0, Math.min(passos.length - 1, Math.floor(Number(s.passo) || 0)));
      return { cls: "andamento", rotulo: "Em andamento", extra: "passo " + (p + 1) + " de " + passos.length, icone: "" };
    }
    if (D.nivelAula(aula.id, st) > 0) return { cls: "tentada", rotulo: "Tentada", extra: "", icone: "" };
    return { cls: "", rotulo: "Não iniciada", extra: "", icone: "" };
  }

  function seloEstadoAula(e) {
    var ic = e.icone === "check" ? U.svgIcone("check") : "";
    return '<span class="aula-estado ' + e.cls + '" aria-hidden="true">' + ic + "</span>";
  }

  /* ============================================================
     HOME
     ============================================================ */
  function home(st) {
    var alvo = D.alvoContinuar(st);
    var sobrescrito = "Começar";
    var titulo = "";
    var meta = [];
    var botao = "Começar";
    var href = "#/revisao";

    if (alvo.tipo === "revisao") {
      sobrescrito = "Revisão";
      titulo = "Sua fila de revisão";
      meta = ["Revise o que você errou e o que está perto de esquecer."];
      botao = "Abrir revisão";
    } else {
      var aula = alvo.aula;
      var tn = D.TRILHAS[aula.track] ? D.TRILHAS[aula.track].nome : aula.track;
      href = "#/materia/" + aula.track + "/aula/" + encodeURIComponent(aula.id);
      titulo = aula.title;
      if (alvo.motivo === "sessao" && alvo.sessao) {
        var passos = D.montarPassosAula(aula);
        var s = D.normalizarSessao(alvo.sessao, aula, st);
        var atual = passos[s.passo];
        var restantes = passos.length - s.passo;
        var minRestante = 0;
        if (atual && atual.tipo === "exercicio") {
          var ex = aula.exercises && aula.exercises[atual.indice];
          minRestante = ex ? 1 : 0;
        } else if (atual) {
          var fracao = atual.tipo === "ideia" ? 0.35 : 0.25;
          minRestante = Math.max(1, Math.round((Number(aula.estimatedEffort) || 10) * fracao * (restantes / passos.length) * 2));
        }
        sobrescrito = "Continuar de onde parou";
        botao = "Continuar";
        meta = [tn, "Passo " + (s.passo + 1) + " de " + passos.length, "cerca de " + D.fmtDuracao(minRestante) + " restantes"];
      } else if (alvo.motivo === "proxima") {
        sobrescrito = "Continuar";
        botao = "Continuar";
        meta = [tn, "Aula de " + D.fmtDuracao(aula.estimatedEffort)];
      } else {
        sobrescrito = "Começar";
        botao = "Começar";
        meta = [tn, "Aula de " + D.fmtDuracao(aula.estimatedEffort)];
      }
    }

    var card = '<div class="continuar-card">' +
      '<div class="continuar-info">' +
      '<p class="sobrescrito">' + esc(sobrescrito) + "</p>" +
      "<h2>" + esc(titulo) + "</h2>" +
      '<p class="continuar-meta">' + meta.map(function (m) { return "<span>" + esc(m) + "</span>"; }).join('<span class="ponto" aria-hidden="true">·</span>') + "</p>" +
      "</div>" +
      '<a class="btn btn-primario btn-continuar" id="continuarBtn" href="' + href + '">' + esc(botao) + "</a>" +
      "</div>";

    var cards = D.TRILHA_KEYS.map(function (k, i) {
      var t = D.TRILHAS[k];
      var r = D.resumoMateria(k);
      var dom = D.resumoDominioMateria(k, st);
      var feitas = (D.AULAS_POR_TRILHA[k] || []).filter(function (a) { return D.aulaConcluida(st, a.id); }).length;
      var p = pct(feitas, r.aulas);
      return '<li class="materia-card" style="--tom:' + esc(t.tom) + '">' +
        '<a class="materia-link" href="#/materia/' + k + '">' +
        '<span class="materia-topo"><span class="materia-icone" aria-hidden="true">' + U.svgTrilha(k) + '</span><span class="materia-etapa">Etapa ' + (i + 1) + " de 13</span></span>" +
        '<span class="materia-nome">' + esc(t.nome) + "</span>" +
        '<span class="materia-frase">' + esc(t.frase) + "</span>" +
        (t.par ? '<span class="materia-par"><span class="materia-par-rotulo">Matérias parecidas: </span>' + esc(t.par) + "</span>" : "") +
        '<span class="materia-meta"><span>' + r.aulas + " " + plural(r.aulas, "aula", "aulas") + '</span><span class="ponto" aria-hidden="true">·</span><span>' + esc(D.fmtDuracao(r.minutos)) + " no total</span></span>" +
        '<span class="materia-progresso">' +
        U.barra(p, "Progresso em " + t.nome + ": " + feitas + " de " + r.aulas + " aulas", feitas, r.aulas) +
        '<span class="materia-progresso-linha"><span>' + feitas + " de " + r.aulas + " aulas</span>" + U.dominioSelo(dom.nivel) + "</span>" +
        "</span>" +
        "</a></li>";
    }).join("");

    var html = '<section class="home-saudacao">' +
      '<h1 tabindex="-1">' + esc(D.saudacaoSP()) + ".</h1>" +
      "<p>Escolha uma matéria ou continue de onde parou.</p>" +
      "</section>" +
      card +
      '<button type="button" class="home-busca" id="homeBusca" data-abrir-busca="1" aria-haspopup="dialog" aria-controls="buscaOverlay">' +
      U.svgIcone("busca") + "<span>Buscar matéria, aula, lab ou ferramenta</span><kbd>/</kbd></button>" +
      '<section aria-labelledby="trilhaTitulo">' +
      '<div class="trilha-cabecalho"><div class="trilha-cabecalho-texto"><h2 id="trilhaTitulo">Trilha de aprendizado</h2>' +
      '<p class="trilha-explica">As 13 matérias seguem uma ordem sugerida: cada etapa usa o que veio antes, da base matemática até inteligência artificial.</p></div>' +
      U.legendaDominio() + "</div>" +
      '<ol class="materias-grade">' + cards + "</ol>" +
      "</section>";

    return { html: html, titulo: null, nav: "inicio", modoFoco: false, foco: "#conteudo h1" };
  }

  /* ============================================================
     PÁGINA DA MATÉRIA
     ============================================================ */
  function cabecalhoMateria(st, k) {
    var t = D.TRILHAS[k];
    var idx = D.TRILHA_KEYS.indexOf(k);
    var res = D.resumoMateria(k);
    var aulas = D.AULAS_POR_TRILHA[k] || [];
    var feitas = aulas.filter(function (a) { return D.aulaConcluida(st, a.id); }).length;
    var dom = D.resumoDominioMateria(k, st);
    var alvo = D.alvoMateria(k, st);
    var label = "Começar";
    var href = alvo.aula ? "#/materia/" + k + "/aula/" + encodeURIComponent(alvo.aula.id) : "#/materia/" + k + "/aulas";
    if (alvo.tipo === "continuar") {
      if (alvo.sessao) {
        var passos = D.montarPassosAula(alvo.aula);
        var s = D.normalizarSessao(alvo.sessao, alvo.aula, st);
        label = "Continuar aula (passo " + (s.passo + 1) + " de " + passos.length + ")";
      } else label = "Continuar";
    } else if (alvo.tipo === "rever") {
      label = "Rever aulas";
    }
    var numeros = [
      res.aulas + " " + plural(res.aulas, "aula", "aulas"),
      res.labs + " " + plural(res.labs, "lab", "labs"),
      res.exercicios + " " + plural(res.exercicios, "exercício", "exercícios"),
      D.fmtDuracao(res.minutos) + " de estudo"
    ];
    return '<nav class="migalhas" aria-label="Você está aqui"><a href="#/">Matérias</a><span class="migalhas-sep" aria-hidden="true">→</span><span aria-current="page">' + esc(t.nome) + "</span></nav>" +
      '<header class="materia-cabecalho" style="--tom:' + esc(t.tom) + '">' +
      '<div class="materia-cabecalho-topo"><span class="materia-cabecalho-icone" aria-hidden="true">' + U.svgTrilha(k) + "</span>" +
      '<div><p class="sobrescrito">Etapa ' + (idx + 1) + " de 13</p><h1 tabindex=\"-1\">" + esc(t.nome) + "</h1></div></div>" +
      '<p class="materia-saber"><span class="materia-saber-rotulo">O que você vai saber fazer</span>' + esc(t.saberFazer) + "</p>" +
      '<p class="materia-frase">' + esc(t.frase) + "</p>" +
      '<p class="materia-posicao">' + esc(t.porque) + "</p>" +
      (t.par ? '<p class="materia-par-pagina"><strong>Matérias parecidas:</strong> ' + esc(t.par) + "</p>" : "") +
      '<p class="materia-numeros">' + numeros.map(function (n) { return "<span>" + esc(n) + "</span>"; }).join('<span class="ponto" aria-hidden="true">·</span>') + "</p>" +
      '<div class="materia-progresso-bloco">' +
      '<div class="materia-progresso-texto"><span>' + feitas + " de " + res.aulas + " aulas concluídas</span>" + U.dominioSelo(dom.nivel) + "</div>" +
      U.barra(pct(feitas, res.aulas), "Progresso em " + t.nome + ": " + feitas + " de " + res.aulas + " aulas", feitas, res.aulas) +
      U.legendaDominio() +
      "</div>" +
      '<div class="materia-acoes">' +
      '<a class="btn btn-primario" id="btnMateriaContinuar" href="' + href + '">' + esc(label) + "</a>" +
      '<button type="button" class="btn btn-secundario" data-abrir-busca="1" data-escopo="' + k + '">Buscar nesta matéria</button>' +
      "</div></header>";
  }

  function abasMateria(k, ativa) {
    return '<nav class="abas" aria-label="Seções de ' + esc(D.TRILHAS[k].nome) + '">' +
      D.TABS.map(function (tab) {
        return '<a class="aba" href="#/materia/' + k + "/" + tab + '"' + (tab === ativa ? ' aria-current="page"' : "") + ">" + esc(D.TAB_LABEL[tab]) + "</a>";
      }).join("") + "</nav>";
  }

  function abaAulas(st, k, alvoAula) {
    var mods = D.MODULOS_POR_TRILHA[k] || [];
    var totalAulas = (D.AULAS_POR_TRILHA[k] || []).length;
    var abertoMi = alvoAula ? alvoAula.mi : 0;
    var blocos = mods.map(function (mod) {
      var feitas = mod.aulas.filter(function (a) { return D.aulaConcluida(st, a.id); }).length;
      var itens = mod.aulas.map(function (a) {
        var e = estadoAula(st, a);
        var metaTxt = e.rotulo + (e.extra ? " · " + e.extra : "") + " · " + D.fmtDuracao(a.estimatedEffort);
        var busca = D.fold(a.title + " " + (a.objective || ""));
        return '<li><a class="aula-link" href="#/materia/' + k + "/aula/" + encodeURIComponent(a.id) + '" data-aula-id="' + esc(a.id) + '" data-busca-aula="' + esc(busca) + '">' +
          seloEstadoAula(e) +
          '<span class="aula-titulo"><span class="sr-only">' + esc(e.rotulo) + ": </span>" + esc(a.title) + "</span>" +
          '<span class="aula-meta">' + esc(metaTxt) + "</span></a></li>";
      }).join("");
      var aberto = mod.mi === abertoMi;
      return '<details class="capitulo" data-capitulo="' + mod.mi + '"' + (aberto ? ' open data-inicial-open="1"' : ' data-inicial-open="0"') + ">" +
        "<summary>" + U.svgEtapa("seta") + U.seloEstagio(mod.estagio) +
        '<span class="cap-nome">' + esc(mod.nome) + "</span>" +
        '<span class="cap-meta">' + feitas + " de " + mod.aulas.length + " aulas · " + esc(D.fmtDuracao(mod.minutos)) + "</span>" +
        "</summary>" +
        '<div class="capitulo-corpo"><ul class="aulas-lista">' + itens + "</ul></div></details>";
    }).join("");

    return '<p class="aba-nota"><strong>Base</strong> firma o essencial. <strong>Aprofundamento</strong> amplia o assunto. <strong>Revisão e aprofundamento</strong> retoma e conecta o que você já viu.</p>' +
      '<div class="filtro-campo">' + U.svgIcone("busca") +
      '<label class="sr-only" for="filtroAulas">Filtrar aulas desta matéria</label>' +
      '<input type="search" id="filtroAulas" placeholder="Filtrar aulas desta matéria" autocomplete="off" spellcheck="false">' +
      "</div>" +
      '<p class="filtro-contagem" id="filtroContagem" aria-live="polite">' + totalAulas + " " + plural(totalAulas, "aula", "aulas") + " em " + mods.length + " " + plural(mods.length, "módulo", "módulos") + "</p>" +
      '<div id="listaCapitulos">' + blocos + "</div>" +
      '<div class="vazio" id="filtroVazio" hidden><h3>Nenhuma aula encontrada</h3><p>Tente outra palavra ou limpe o filtro para ver todas as aulas desta matéria.</p></div>';
  }

  function abaCapitulosLivro(k, book) {
    var chs = Array.isArray(book.chapters) ? book.chapters : [];
    return '<ul class="capitulos-lista">' + chs.map(function (ch) {
      return '<li><a href="' + esc(D.urlResumo(k, book, ch)) + '">' + esc(D.rotuloCapitulo(ch)) + "</a></li>";
    }).join("") + "</ul>";
  }

  function abaResumos(st, k) {
    var resumos = D.summaryBooksForTrack(k);
    var analises = D.analysesForTrack(k);
    var livros = D.booksForTrack(k);
    var fontes = D.FONTES_POR_TRILHA[k] || [];
    var partes = [];

    if (resumos.length) {
      partes.push('<section class="card-simples-secao"><h2>Resumos de livros</h2><p class="secao-intencao secao-intro">Leia os capítulos aqui mesmo, sem sair da matéria.</p>' +
        resumos.map(function (b) {
          var chs = Array.isArray(b.chapters) ? b.chapters : [];
          return '<details class="resumo-livro"><summary>' + U.svgEtapa("seta") +
            '<span class="resumo-livro-titulo">' + esc(b.title) + "</span>" +
            '<span class="resumo-livro-autor">' + esc(b.author || "") + (b.level ? " · " + esc(b.level) : "") + "</span>" +
            '<span class="cap-meta">' + chs.length + " " + plural(chs.length, "capítulo", "capítulos") + "</span></summary>" +
            '<div class="resumo-livro-corpo">' +
            (chs[0] ? '<p><a class="btn btn-secundario btn-pequeno" href="' + esc(D.urlResumo(k, b, chs[0])) + '">Abrir leitor</a></p>' : "") +
            abaCapitulosLivro(k, b) +
            "</div></details>";
        }).join("") + "</section>");
    }

    if (analises.length) {
      partes.push('<section class="card-simples-secao"><h2>Análises de livros</h2><p class="secao-intro">Resumos críticos com ideias-chave e exercícios.</p>' +
        analises.map(function (b) {
          var sum = Array.isArray(b.summary) ? b.summary : (b.summary ? [b.summary] : []);
          var ideias = Array.isArray(b.keyIdeas) ? b.keyIdeas : [];
          var exs = Array.isArray(b.exercises) ? b.exercises : (b.exercises ? [b.exercises] : []);
          return '<details class="analise"><summary>' + U.svgEtapa("seta") +
            '<span class="resumo-livro-titulo">' + esc(b.title) + "</span>" +
            '<span class="resumo-livro-autor">' + esc(b.author || "") + (b.year ? " · " + esc(String(b.year)) : "") + "</span></summary>" +
            '<div class="analise-corpo">' +
            sum.map(function (p) { return "<p>" + inline(p) + "</p>"; }).join("") +
            (ideias.length ? '<p class="analise-rotulo">Ideias-chave</p><ul>' + ideias.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul>" : "") +
            (exs.length ? '<p class="analise-rotulo">Exercícios</p><ul>' + exs.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul>" : "") +
            (b.source ? '<p class="analise-rotulo">Fonte</p><p>' + inline(b.source) + "</p>" : "") +
            "</div></details>";
        }).join("") + "</section>");
    }

    if (livros.length) {
      partes.push('<section class="card-simples-secao"><h2>Livros e materiais</h2><p class="secao-intro">Obras indicadas para estudar esta matéria.</p>' +
        '<ul class="lista-simples">' + livros.map(function (b) {
          var url = D.urlSegura(b.url);
          var meta = [b.author, b.level, b.license].filter(Boolean).map(esc).join(" · ");
          return "<li><div>" +
            (url ? '<a class="lista-simples-titulo" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(b.title) + "</a>" : '<span class="lista-simples-titulo">' + esc(b.title) + "</span>") +
            (b.original && b.original !== b.title ? ' <span class="lista-simples-meta">(' + esc(b.original) + ")</span>" : "") +
            (b.note ? '<span class="lista-simples-nota">' + esc(b.note) + "</span>" : "") +
            (meta ? '<span class="lista-simples-meta">' + meta + "</span>" : "") +
            "</div></li>";
        }).join("") + "</ul></section>");
    }

    if (fontes.length) {
      partes.push('<section class="card-simples-secao"><h2>Fontes para estudar</h2><p class="secao-intro">Cursos, documentação e referências externas verificadas.</p>' +
        '<ul class="lista-simples">' + fontes.map(function (r) {
          var url = D.urlSegura(r.url);
          var meta = [r.author, r.type, r.language === "pt-BR" ? "português" : (r.language === "en" ? "inglês" : r.language), r.free ? "gratuito" : "", r.level && r.level !== "Todos" ? r.level : ""].filter(Boolean).map(esc).join(" · ");
          return "<li><div>" +
            (url ? '<a class="lista-simples-titulo" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.title) + "</a>" : '<span class="lista-simples-titulo">' + esc(r.title) + "</span>") +
            (r.note ? '<span class="lista-simples-nota">' + esc(r.note) + "</span>" : "") +
            (meta ? '<span class="lista-simples-meta">' + meta + "</span>" : "") +
            "</div></li>";
        }).join("") + "</ul></section>");
    }

    if (!partes.length) {
      return '<div class="vazio"><h2>Ainda não há resumos ou fontes nesta matéria</h2><p>Nada foi inventado para preencher espaço: quando houver um resumo, livro ou fonte verificada, ele aparece aqui.</p><div class="vazio-acoes"><a class="btn btn-secundario" href="#/materia/' + k + '/aulas">Ver aulas</a></div></div>';
    }
    return partes.join("");
  }

  function leitorResumo(st, k, book, cap) {
    var chs = Array.isArray(book.chapters) ? book.chapters : [];
    var idx = chs.indexOf(cap);
    var prev = idx > 0 ? chs[idx - 1] : null;
    var next = idx >= 0 && idx < chs.length - 1 ? chs[idx + 1] : null;
    var navTop = '<nav class="leitor-nav" aria-label="Capítulos do resumo">' +
      '<a class="link-abrir" href="' + esc(D.urlResumo(k, book)) + '">← Todos os resumos</a>' +
      (prev ? '<a class="link-abrir" href="' + esc(D.urlResumo(k, book, prev)) + '">← Anterior: ' + esc(D.rotuloCapitulo(prev)) + "</a>" : "") +
      (next ? '<a class="link-abrir" href="' + esc(D.urlResumo(k, book, next)) + '">Próximo: ' + esc(D.rotuloCapitulo(next)) + " →</a>" : "") +
      "</nav>";
    return '<div class="leitor-topo"><div>' +
      '<p class="leitor-livro">' + esc(book.title) + " · " + esc(book.author || "") + (book.level ? " · " + esc(book.level) : "") + "</p>" +
      '<h2 class="leitor-capitulo" id="passoTitulo" tabindex="-1">' + esc(D.rotuloCapitulo(cap)) + "</h2>" +
      "</div>" +
      '<a class="btn btn-secundario btn-pequeno" href="#/materia/' + k + '/resumos">Todos os resumos</a></div>' +
      navTop +
      '<div class="leitor-caixa" id="leitorConteudo" data-leitor-id="' + esc(cap.id) + '" aria-live="polite"><p class="leitor-carregando">Carregando resumo…</p></div>' +
      '<div class="leitor-rodape">' +
      (prev ? '<a class="btn btn-secundario" href="' + esc(D.urlResumo(k, book, prev)) + '">← Capítulo anterior</a>' : '<span></span>') +
      (next ? '<a class="btn btn-secundario" href="' + esc(D.urlResumo(k, book, next)) + '">Próximo capítulo →</a>' : '<a class="btn btn-secundario" href="' + esc(D.urlResumo(k, book)) + '">Voltar ao início do livro</a>') +
      "</div>";
  }

  function abaExercicios(st, k) {
    var aulas = D.AULAS_POR_TRILHA[k] || [];
    var total = D.totalExercicios(aulas);
    var linhas = aulas.map(function (a) {
      return '<li class="exercicio-linha"><div class="exercicio-info">' +
        '<span class="exercicio-titulo">' + esc(a.title) + "</span>" +
        '<span class="exercicio-meta">' + (a.exercises ? a.exercises.length : 0) + " exercícios · " + esc(a.moduleName) + "</span>" +
        '</div><a class="btn btn-secundario btn-pequeno" href="#/materia/' + k + "/aula/" + encodeURIComponent(a.id) + '?exercicios=1">Praticar</a></li>';
    }).join("");
    return '<p class="aba-intro">Cada aula tem 10 exercícios. Praticar de novo não apaga seu progresso nem a sessão da aula.</p>' +
      '<p class="filtro-contagem">' + total + " exercícios em " + aulas.length + " " + plural(aulas.length, "aula", "aulas") + "</p>" +
      '<ul class="lista-cards">' + linhas + "</ul>";
  }

  function abaProjetos(st, k) {
    var projs = D.PROJETOS_POR_TRILHA[k] || [];
    if (!projs.length) {
      return '<div class="vazio"><h2>Ainda não há projetos nesta matéria</h2><p>Os projetos existentes estão nas matérias com que eles se conectam. Nada aqui foi preenchido só para ocupar a aba.</p><div class="vazio-acoes"><a class="btn btn-secundario" href="#/materia/' + k + '/aulas">Ver aulas</a></div></div>';
    }
    return '<p class="aba-intro">Projetos práticos que reúnem o que você aprendeu nesta matéria.</p>' +
      '<ul class="lista-cards">' + projs.map(function (p) {
        return '<li class="card-simples"><div class="card-simples-topo"><span class="selo">' + esc(p.nivel || "Projeto") + "</span></div>" +
          "<h3>" + esc(p.titulo) + "</h3><p>" + esc(p.descricao) + "</p>" +
          (p.entregaveis.length ? '<p class="card-meta">Entregáveis</p><ul class="lista-simples">' + p.entregaveis.map(function (e) { return '<li><span class="lista-simples-nota">' + esc(e) + "</span></li>"; }).join("") + "</ul>" : "") +
          "</li>";
      }).join("") + "</ul>";
  }

  function abaCapitulosLab(st, k) {
    var labs = D.LABS_POR_TRILHA[k] || [];
    if (!labs.length) {
      return '<div class="vazio"><h2>Ainda não há laboratórios nesta matéria</h2><p>Os laboratórios reais desta matéria aparecerão aqui quando forem cadastrados. Nada foi inventado.</p><div class="vazio-acoes"><a class="btn btn-secundario" href="#/materia/' + k + '/aulas">Ver aulas</a></div></div>';
    }
    return '<p class="aba-intro">Laboratórios práticos desta matéria. Cada um abre em tela própria, com passos e evidência.</p>' +
      '<ul class="lista-cards">' + labs.map(function (l) {
        var feito = (st.labDone || []).indexOf(l.id) !== -1;
        return '<li><a class="card-simples" href="#/materia/' + k + "/lab/" + encodeURIComponent(l.id) + '">' +
          '<div class="card-simples-topo"><span class="selo">' + esc(l.level || "Base") + "</span>" + U.seloLabTipo(l.executionLabel) + '<span class="selo">' + l.duracaoMin + " min</span>" + (feito ? '<span class="selo selo-concluido">Concluído</span>' : "") + "</div>" +
          "<h3>" + esc(l.titulo) + "</h3><p>" + esc(l.objective) + "</p>" +
          '<p class="card-meta">' + l.steps.length + " passos · " + esc(l.executionLabel) + "</p></a></li>";
      }).join("") + "</ul>";
  }

  function materia(st, k, rota) {
    var tab = rota.tab || "aulas";
    var t = D.TRILHAS[k];
    var alvoAula = null;
    if (tab === "aulas") {
      var alvo = D.alvoMateria(k, st);
      alvoAula = alvo.aula || null;
      var s = D.sessaoEmAndamentoDaMateria(k, st);
      if (s) alvoAula = s.aula;
    }
    var conteudo = "";
    if (tab === "aulas") conteudo = abaAulas(st, k, alvoAula);
    else if (tab === "labs") conteudo = abaCapitulosLab(st, k);
    else if (tab === "exercicios") conteudo = abaExercicios(st, k);
    else if (tab === "resumos") {
      if (rota.livro && rota.capitulo) conteudo = leitorResumo(st, k, rota.livro, rota.capitulo);
      else conteudo = abaResumos(st, k);
    } else if (tab === "projetos") conteudo = abaProjetos(st, k);

    var tituloPagina = rota.capitulo ? D.rotuloCapitulo(rota.capitulo) + " — " + rota.livro.title : t.nome;
    var html = cabecalhoMateria(st, k) + abasMateria(k, tab) + '<div class="aba-conteudo" data-aba="' + tab + '">' + conteudo + "</div>";
    return { html: html, titulo: tituloPagina, nav: "inicio", modoFoco: false, foco: "#conteudo h1" };
  }

  /* ============================================================
     AULA IMERSIVA
     ============================================================ */
  function dicaConceitual(aula, pergunta) {
    var q = String(pergunta || "").trim();
    var mDef = /^O que significa "(.+)"\?$/.exec(q);
    if (mDef) {
      return '"' + mDef[1] + '" é um dos conceitos-chave de "' + aula.title + '". Antes de olhar as alternativas, lembre o que ele faz ou representa e descarte definições que descrevem outro conceito.';
    }
    var mCon = /^Qual conceito corresponde a:\s*"(.+)"\?$/.exec(q);
    if (mCon) {
      return 'A definição apresentada descreve uma ideia central de "' + aula.title + '". Procure o nome do conceito que combina com o que foi descrito, não apenas uma palavra parecida.';
    }
    return 'Releia o objetivo da aula: ' + (aula.objective || aula.title) + " Pense em qual alternativa responde exatamente ao que o enunciado pede.";
  }

  function opcoesExercicio(aula, idx, userId) {
    var ex = (aula.exercises || [])[idx] || [];
    var arr = [
      { texto: String(ex[1] == null ? "" : ex[1]), certa: true },
      { texto: String(ex[2] == null ? "" : ex[2]), certa: false },
      { texto: String(ex[3] == null ? "" : ex[3]), certa: false }
    ];
    var semente = Storage.fnv1a32(String(userId || "") + "|" + aula.id + "|" + idx);
    return Storage.lcgShuffle(arr, semente);
  }

  function feedbackExercicio(aula, ex, escolhida) {
    var pergunta = String((ex && ex[0]) || "").trim();
    var correta = String((ex && ex[1]) || "").trim();
    var escolha = String(escolhida == null ? "" : escolhida);
    var certo = escolha === correta;
    var mDef = /^O que significa "(.+)"\?$/.exec(pergunta);
    var mCon = /^Qual conceito corresponde a:\s*"(.+)"\?$/.exec(pergunta);
    var html = "";
    var plano = "";
    if (certo) {
      if (mDef) {
        var termo = mDef[1];
        html = 'Você associou <strong>' + inline(termo) + "</strong> à definição correta: " + inline(correta) + ".";
        plano = 'Você associou "' + termo + '" à definição correta: ' + correta;
      } else if (mCon) {
        html = "A definição apresentada corresponde a <strong>" + inline(correta) + "</strong>.";
        plano = "A definição apresentada corresponde a " + correta + ".";
      } else {
        html = "Resposta correta: <strong>" + inline(correta) + "</strong>.";
        plano = "Resposta correta: " + correta + ".";
      }
      if (!mDef && !mCon && aula && aula.objective) {
        html += " Isso confirma o objetivo da aula: " + inline(aula.objective);
        plano += " Isso confirma o objetivo da aula: " + aula.objective;
      }
    } else {
      if (mDef) {
        var termo2 = mDef[1];
        html = "<strong>" + inline(termo2) + "</strong> não significa “" + inline(escolha) + "”: essa é a definição de outro conceito da aula. O correto é: <strong>" + inline(correta) + "</strong>.";
        plano = '"' + termo2 + '" não significa "' + escolha + '": essa é a definição de outro conceito da aula. O correto é: ' + correta + ".";
      } else if (mCon) {
        html = "“" + inline(escolha) + "” é outro conceito da aula; a definição apresentada corresponde a <strong>" + inline(correta) + "</strong>.";
        plano = '"' + escolha + '" é outro conceito da aula; a definição apresentada corresponde a ' + correta + ".";
      } else {
        html = "Sua escolha, “" + inline(escolha) + "”, não corresponde ao que o enunciado pede. A resposta correta é <strong>" + inline(correta) + "</strong>.";
        plano = 'Sua escolha, "' + escolha + '", não corresponde ao que o enunciado pede. A resposta correta é ' + correta + ".";
      }
      html += " Releia a ideia da aula e compare os conceitos com calma: o erro já foi registrado na revisão espaçada.";
      plano += " Releia a ideia da aula e compare os conceitos com calma: o erro já foi registrado na revisão espaçada.";
    }
    return { certo: certo, html: html, plano: plano, correta: correta };
  }

  function cabecalhoFoco(opts) {
    var p = opts.passo + 1;
    var total = opts.total;
    var pctW = total > 0 ? (p / total) * 100 : 0;
    return '<div class="foco-cabeca">' +
      '<div class="foco-topo">' +
      '<a class="foco-sair" href="' + opts.sairHref + '">' + U.svgIcone("voltar") + "Sair</a>" +
      '<div class="foco-contexto"><span class="foco-materia">' + esc(opts.materia) + '</span><span class="foco-titulo">' + esc(opts.titulo) + "</span></div>" +
      '<span class="foco-passo">' + esc(opts.rotuloPasso) + "</span>" +
      "</div>" +
      '<div class="foco-barra" role="progressbar" aria-label="' + esc(opts.rotuloBarra) + '" aria-valuemin="1" aria-valuemax="' + total + '" aria-valuenow="' + p + '"><span style="width:' + pctW.toFixed(2).replace(/\.00$/, "") + '%"></span></div>' +
      "</div>";
  }

  function cabecalhoAula(aula, passo, total, pratica) {
    var t = D.TRILHAS[aula.track];
    return cabecalhoFoco({
      passo: passo,
      total: total,
      materia: t ? t.nome : aula.track,
      titulo: (pratica ? "Modo prática · " : "") + aula.title,
      sairHref: pratica ? "#/materia/" + aula.track + "/exercicios" : "#/materia/" + aula.track + "/aulas",
      rotuloPasso: "Passo " + (passo + 1) + " de " + total,
      rotuloBarra: "Progresso da aula: passo " + (passo + 1) + " de " + total
    });
  }

  function dobra(titulo, corpoHtml, conta) {
    return '<details class="dobra"><summary>' + U.svgEtapa("seta") + "<span>" + esc(titulo) + '</span><span class="dobra-conta">' + esc(conta || "") + "</span></summary>" +
      '<div class="dobra-corpo">' + corpoHtml + "</div></details>";
  }

  function htmlPassoIdeia(aula) {
    var definicoes = Array.isArray(aula.definitions) ? aula.definitions : [];
    var erros = Array.isArray(aula.commonMistakes) ? aula.commonMistakes : (Array.isArray(aula.errors) ? aula.errors : []);
    var blocos = [];
    if (aula.prereq) blocos.push(dobra("Pré-requisito", "<p>" + inline(aula.prereq) + "</p>", ""));
    if (definicoes.length) {
      blocos.push(dobra("Palavras-chave e definições", '<dl class="def-lista">' + definicoes.map(function (d) {
        return "<div><dt>" + inline(d[0]) + "</dt><dd>" + inline(d[1]) + "</dd></div>";
      }).join("") + "</dl>", definicoes.length + " " + plural(definicoes.length, "termo", "termos")));
    }
    if (aula.derivation) blocos.push(dobra("Por que funciona", "<p>" + inline(aula.derivation) + "</p>", ""));
    if (erros.length) blocos.push(dobra("Erros comuns", "<ul>" + erros.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul>", erros.length + " " + plural(erros.length, "cuidado", "cuidados")));
    return '<p class="sobrescrito">Ideia central</p>' +
      '<h2 class="passo-titulo" id="passoTitulo" tabindex="-1">' + esc(aula.title) + "</h2>" +
      (aula.objective ? '<p class="aula-objetivo">' + inline(aula.objective) + "</p>" : "") +
      (aula.intuition ? '<div class="aula-ideia">' + inline(aula.intuition) + "</div>" : "") +
      (aula.explain ? '<div class="leitura md">' + md(aula.explain) + "</div>" : "") +
      blocos.join("");
  }

  function htmlPassoExemplo(aula, ex, exemploIdx, totalExemplos) {
    var e = U.exemplo(ex);
    return '<p class="sobrescrito">Exemplo resolvido ' + (exemploIdx + 1) + " de " + totalExemplos + "</p>" +
      '<h2 class="passo-titulo" id="passoTitulo" tabindex="-1">' + (e.titulo ? inline(e.titulo) : "Exemplo resolvido") + "</h2>" +
      '<div class="passo-exemplo-caixa md">' + (e.titulo ? "" : "") + e.html + "</div>";
  }

  function htmlPassoExercicio(st, aula, exIdx, respostas, dicas, selecaoTexto, pratica) {
    var ex = (aula.exercises || [])[exIdx] || ["", "", "", ""];
    var total = (aula.exercises || []).length;
    var respondida = respostas[exIdx] != null && respostas[exIdx] !== "";
    var escolhida = respondida ? String(respostas[exIdx]) : "";
    var opcoes = opcoesExercicio(aula, exIdx, st.userId || "");
    var d = Math.max(0, Math.min(2, Number(dicas[exIdx]) || 0));
    var fb = respondida ? feedbackExercicio(aula, ex, escolhida) : null;
    var eliminadas = {};
    if (d >= 2 && !respondida) {
      var cont = 0;
      opcoes.forEach(function (o, i) {
        if (!o.certa && cont < 2) { eliminadas[i] = true; cont++; }
      });
    }
    var selecionada = !respondida && selecaoTexto != null && selecaoTexto !== "" && !eliminadas[opcoes.findIndex(function (o) { return o.texto === selecaoTexto; })];
    var opsHtml = opcoes.map(function (o, i) {
      var cls = "opcao";
      var marcadores = [];
      if (respondida) {
        if (o.certa) { cls += " certa"; if (o.texto === escolhida) cls += " selecionada"; marcadores.push("resposta correta"); }
        else if (o.texto === escolhida) { cls += " errada"; marcadores.push("sua resposta"); }
      } else {
        if (eliminadas[i]) cls += " eliminada";
        else if (selecionada && o.texto === selecaoTexto) cls += " selecionada";
      }
      var checked = respondida ? (o.texto === escolhida ? "true" : "false") : (selecionada && o.texto === selecaoTexto ? "true" : "false");
      var disabled = respondida || eliminadas[i] ? " disabled" : "";
      return '<button type="button" class="' + cls + '" role="radio" aria-checked="' + checked + '" data-opcao="' + i + '" data-texto="' + esc(o.texto) + '"' + disabled + ">" +
        '<span class="opcao-marca" aria-hidden="true"></span>' +
        '<span class="opcao-texto">' + inline(o.texto) + (marcadores.length ? ' <span class="sr-only">(' + marcadores.join(", ") + ")</span>" : "") + "</span></button>";
    }).join("");

    var dicaHtml = "";
    if (!respondida) {
      var partes = [];
      if (d >= 1) partes.push('<p class="dica-texto" id="dica-1" tabindex="-1"><span class="dica-rotulo">Dica 1 de 2</span>' + esc(dicaConceitual(aula, ex[0])) + "</p>");
      if (d >= 2) partes.push('<p class="dica-texto" id="dica-2" tabindex="-1"><span class="dica-rotulo">Dica 2 de 2</span>Duas alternativas incorretas foram descartadas. Compare as que restaram com a ideia da aula antes de responder.</p>');
      if (d < 2) partes.push('<button type="button" class="btn-dica" id="btnDica" data-acao="dica">Pedir dica ' + (d + 1) + " de 2</button>");
      dicaHtml = '<div class="dica-area">' + partes.join("") + "</div>";
    }

    var feedbackHtml = "";
    if (respondida && fb) {
      var ic = fb.certo
        ? '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.5 4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7.5v5.5m0 3v.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
      feedbackHtml = '<div class="feedback ' + (fb.certo ? "feedback-certo" : "feedback-errado") + '" id="feedbackExercicio" role="status" tabindex="-1">' +
        '<p class="feedback-titulo">' + ic + (fb.certo ? "Resposta certa" : "Resposta incorreta") + "</p>" +
        '<p class="feedback-texto">' + fb.html + "</p></div>";
    }

    return '<div class="exercicio">' +
      '<p class="exercicio-contagem">Exercício ' + (exIdx + 1) + " de " + total + (pratica ? " · modo prática" : "") + "</p>" +
      '<h2 class="exercicio-pergunta" id="passoTitulo" tabindex="-1">' + inline(ex[0]) + "</h2>" +
      '<div class="opcoes" role="radiogroup" aria-labelledby="passoTitulo" data-opcoes="1">' + opsHtml + "</div>" +
      dicaHtml + feedbackHtml +
      "</div>";
  }

  function htmlConclusao(st, aula, ctx) {
    var rc = ctx.resultadoConclusao;
    var passou = rc.passou;
    var erradas = rc.erradas || [];
    var hrefMateria = "#/materia/" + aula.track + "/aulas";
    var hrefPratica = "#/materia/" + aula.track + "/exercicios";
    var acoes = [];
    if (ctx.pratica) {
      if (passou) {
        acoes.push('<a class="btn btn-primario" href="' + hrefPratica + '">Voltar para os exercícios</a>');
        acoes.push('<button type="button" class="btn btn-secundario" data-acao="refazer">Refazer exercícios</button>');
      } else {
        acoes.push('<button type="button" class="btn btn-primario" data-acao="refazer">Refazer exercícios</button>');
        acoes.push('<a class="btn btn-secundario" href="' + hrefPratica + '">Voltar para os exercícios</a>');
      }
    } else {
      if (passou) {
        if (rc.proximaAula) acoes.push('<a class="btn btn-primario" id="proximaAulaBtn" href="#/materia/' + aula.track + "/aula/" + encodeURIComponent(rc.proximaAula.id) + '">Próxima aula</a>');
        else acoes.push('<a class="btn btn-primario" href="' + hrefMateria + '">Voltar para a matéria</a>');
        acoes.push('<button type="button" class="btn btn-secundario" data-acao="refazer">Refazer exercícios</button>');
        if (rc.proximaAula) acoes.push('<a class="btn btn-secundario" href="' + hrefMateria + '">Voltar para a matéria</a>');
        if (rc.anteriorAula) acoes.push('<a class="btn btn-secundario" href="#/materia/' + aula.track + "/aula/" + encodeURIComponent(rc.anteriorAula.id) + '">Aula anterior</a>');
      } else {
        acoes.push('<button type="button" class="btn btn-primario" data-acao="refazer">Refazer exercícios</button>');
        acoes.push('<a class="btn btn-secundario" href="' + hrefMateria + '">Voltar para a matéria</a>');
      }
    }

    return '<div class="conclusao">' +
      '<p class="sobrescrito">Resultado da aula</p>' +
      '<h2 id="passoTitulo" tabindex="-1">' + (passou ? (rc.jaConcluida ? "Aula concluída" : "Você concluiu a aula") : "Faltou pouco para concluir") + "</h2>" +
      '<p class="conclusao-conta">' + rc.acertos + " de " + rc.total + "</p>" +
      "<p>" + (passou
        ? "Você acertou pelo menos 8 dos " + rc.total + " exercícios e dominou o conteúdo desta aula." +
          (rc.revisaoEm ? " A revisão espaçada fica marcada para " + esc(D.fmtDataSP(rc.revisaoEm)) + "." : " A revisão espaçada foi agendada.")
        : "A regra para concluir é acertar pelo menos 8 dos " + rc.total + " exercícios. Você acertou " + rc.acertos + ". Revise os erros e tente de novo: os erros já entram na revisão espaçada.") + "</p>" +
      (erradas.length ? '<ul class="conclusao-erros">' + erradas.map(function (e) {
        return '<li><button type="button" class="link-botao" data-acao="ir-exercicio" data-indice="' + e.indice + '">Rever exercício ' + (e.indice + 1) + " — " + esc(e.perguntaCurta) + "</button></li>";
      }).join("") + "</ul>" : "") +
      '<div class="conclusao-acoes">' + acoes.join("") + "</div>" +
      (!passou ? '<div class="conclusao-bloco"><h3>Como funciona</h3><p>Você pode refazer os exercícios quantas vezes quiser. O domínio sobe apenas quando você acerta; seus acertos anteriores e seu progresso ficam guardados.</p></div>' : "") +
      "</div>";
  }

  function aula(st, ctx) {
    var a = ctx.aula;
    var passos = ctx.passos;
    var passo = ctx.passo;
    var p = passos[passo];
    var total = passos.length;
    var corpo = "";
    var rodape = "";
    if (!p) p = { tipo: "ideia" };

    if (p.tipo === "ideia") {
      corpo = htmlPassoIdeia(a);
      var exs = (a.workedExamples || []).filter(function (x) { return String(x == null ? "" : x).trim(); });
      var proxLabel = total > 1 ? "Próximo" : "Ver resultado";
      var acoesIdeia = [];
      if (passo > 0) acoesIdeia.push('<button type="button" class="btn btn-secundario" data-acao="passo-anterior">Anterior</button>');
      acoesIdeia.push('<button type="button" class="btn btn-primario btn-proximo" id="proximoPasso" data-acao="proximo">' + proxLabel + "</button>");
      rodape = '<div class="aula-acoes">' + acoesIdeia.join("") + "</div>";
    } else if (p.tipo === "exemplo") {
      var exemplos = (a.workedExamples || []).filter(function (x) { return String(x == null ? "" : x).trim(); }).slice(0, 4);
      corpo = htmlPassoExemplo(a, p.exemplo, p.indice, exemplos.length);
      var acoesEx = [];
      if (passo > 0) acoesEx.push('<button type="button" class="btn btn-secundario" data-acao="passo-anterior">Anterior</button>');
      acoesEx.push('<button type="button" class="btn btn-primario btn-proximo" id="proximoPasso" data-acao="proximo">' + (passo === total - 1 ? "Ver resultado" : "Próximo") + "</button>");
      rodape = '<div class="aula-acoes">' + acoesEx.join("") + "</div>";
    } else if (p.tipo === "exercicio") {
      var idx = p.indice;
      corpo = htmlPassoExercicio(st, a, idx, ctx.respostas, ctx.dicas, ctx.selecaoTexto, ctx.pratica);
      var respondida = ctx.respostas[idx] != null && ctx.respostas[idx] !== "";
      var acoesExr = [];
      if (passo > 0) acoesExr.push('<button type="button" class="btn btn-secundario" data-acao="passo-anterior">Anterior</button>');
      if (respondida) {
        var ultimoExercicio = passo >= total - 2;
        acoesExr.push('<button type="button" class="btn btn-primario btn-proximo" id="proximoPasso" data-acao="proximo">' + (ultimoExercicio ? "Ver resultado" : "Próximo") + "</button>");
      } else {
        var temSel = ctx.selecaoTexto != null && ctx.selecaoTexto !== "";
        acoesExr.push('<button type="button" class="btn btn-primario btn-proximo" id="confirmarResposta" data-acao="confirmar"' + (temSel ? "" : " disabled") + ">Conferir resposta</button>");
      }
      rodape = '<div class="aula-acoes">' + acoesExr.join("") + "</div>";
    } else {
      corpo = htmlConclusao(st, a, ctx);
    }

    var avisoPratica = ctx.pratica ? '<p class="modo-pratica-aviso">Modo prática: você está fazendo só os exercícios. A sessão da aula e o que você já leu continuam guardados.</p>' : "";
    var html = cabecalhoAula(a, passo, total, ctx.pratica) +
      '<div class="foco-wrap">' + avisoPratica + corpo + rodape + "</div>";
    return { html: html, titulo: (ctx.pratica ? "Prática: " : "") + a.title, nav: "inicio", modoFoco: true, foco: "#passoTitulo" };
  }

  /* ============================================================
     LAB IMERSIVO
     ============================================================ */
  function lab(st, ctx) {
    var l = ctx.lab;
    var k = l.track;
    var tn = D.TRILHAS[k] ? D.TRILHAS[k].nome : l.area;
    var nPassos = l.steps.length;
    var totalEtapas = nPassos + 1;
    var passo = Math.max(0, Math.min(nPassos, Number(ctx.passo) || 0));
    var naConclusao = passo >= nPassos;
    var feito = (st.labDone || []).indexOf(l.id) !== -1;
    var passoRotulo = naConclusao ? "Conclusão" : "Passo " + (passo + 1) + " de " + nPassos;

    var cab = cabecalhoFoco({
      passo: passo,
      total: totalEtapas,
      materia: tn,
      titulo: l.titulo,
      sairHref: "#/materia/" + k + "/labs",
      rotuloPasso: passoRotulo,
      rotuloBarra: "Progresso do laboratório: " + (naConclusao ? "conclusão" : "passo " + (passo + 1) + " de " + nPassos)
    });

    var topo = '<div class="lab-cabecalho">' +
      '<p class="sobrescrito">Laboratório · ' + esc(tn) + "</p>" +
      '<h1 id="passoTitulo" tabindex="-1">' + esc(l.titulo) + "</h1>" +
      '<p class="lab-objetivo">' + inline(l.objective) + "</p>" +
      '<div class="lab-meta"><span class="selo">' + esc(l.level || "Base") + "</span>" + U.seloLabTipo(l.executionLabel) +
      '<span class="selo">' + l.duracaoMin + " min</span>" + (feito ? '<span class="selo selo-concluido">Concluído</span>' : "") + "</div>" +
      '<div class="lab-praticar"><h2>O que você vai praticar</h2><ul class="tags">' + (l.concepts || []).map(function (c) { return '<li class="tag">' + esc(c) + "</li>"; }).join("") + "</ul></div>" +
      '<div class="lab-ambiente"><h2>Ambiente e ferramenta</h2>' +
      "<p>" + inline(l.environment) + "</p>" +
      (l.safety ? '<p class="lab-seguranca"><strong>Segurança:</strong> ' + inline(l.safety) + "</p>" : "") +
      '<p class="lab-seguranca"><strong>' + esc(l.executionLabel) + ":</strong> " + esc(l.executionNote) + "</p>" +
      "</div></div>";

    var corpo = "";
    if (!naConclusao) {
      corpo = '<p class="sobrescrito">Passo ' + (passo + 1) + " de " + nPassos + "</p>" +
        '<div class="lab-passo-caixa"><p class="lab-passo-texto">' + inline(l.steps[passo]) + "</p></div>" +
        '<div class="aula-acoes">' +
        (passo > 0 ? '<button type="button" class="btn btn-secundario" data-acao="lab-passo" data-lab-passo="' + (passo - 1) + '">Anterior</button>' : "") +
        '<button type="button" class="btn btn-primario btn-proximo" id="labProximo" data-acao="lab-passo" data-lab-passo="' + (passo + 1) + '">' + (passo === nPassos - 1 ? "Ir para a conclusão" : "Próximo passo") + "</button>" +
        "</div>";
    } else {
      var detalhes = [];
      if (l.prerequisites && l.prerequisites.length) detalhes.push(dobra("Pré-requisitos", "<ul>" + l.prerequisites.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul>", ""));
      if (l.commonErrors && l.commonErrors.length) detalhes.push(dobra("Erros comuns", "<ul>" + l.commonErrors.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul>", l.commonErrors.length + ""));
      if (l.reflection && l.reflection.length) detalhes.push(dobra("Perguntas para refletir", "<ul>" + l.reflection.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul>", ""));
      if (l.extensions && l.extensions.length) detalhes.push(dobra("Para ir além", "<ul>" + l.extensions.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul>", ""));
      var ev = ctx.evidenciaTexto || "";
      corpo = (feito ? '<div class="lab-concluido" role="status">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="m7.5 12.5 3 3 6-6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        "<div><h2>Laboratório concluído</h2><p>Você registrou a evidência e marcou este laboratório como concluído.</p></div></div>" : "") +
        '<div class="lab-passo-caixa">' +
        '<p class="sobrescrito">Conclusão</p>' +
        '<h2 id="labConclusaoTitulo" tabindex="-1">O que você deve ter produzido</h2>' +
        '<p class="lab-objetivo">' + inline(l.expectedResult) + "</p>" +
        '<div class="lab-evidencia-guiada"><strong>Evidência pedida</strong>' + inline(l.evidence) + "</div>" +
        '<div class="campo"><label for="labEvidencia">O que você fez e como comprova</label>' +
        '<span class="campo-ajuda" id="labEvidenciaAjuda">Descreva o resultado ou cole os trechos principais da evidência (mínimo de 10 caracteres).</span>' +
        '<textarea id="labEvidencia" aria-describedby="labEvidenciaAjuda labEvidenciaSalvo" placeholder="Ex.: comandos usados, o que observou e como conferiu o resultado."' + (feito ? "" : "") + ">" + esc(ev) + "</textarea>" +
        '<p class="lab-salvo" id="labEvidenciaSalvo" aria-live="polite">' + (ctx.evidenciaSalva ? "Evidência salva." : "") + "</p></div>" +
        '<p class="mensagem-erro" id="labErro" role="alert">' + esc(ctx.erro || "") + "</p>" +
        (feito
          ? '<div class="aula-acoes"><a class="btn btn-primario" href="#/materia/' + k + '/labs">Voltar para a matéria</a></div>'
          : '<div class="aula-acoes"><button type="button" class="btn btn-primario btn-proximo" id="concluirLab" data-acao="lab-concluir"' + (String(ev).trim().length >= 10 ? "" : " disabled") + ">Concluir laboratório</button></div>") +
        "</div>" +
        detalhes.join("") +
        (passo > 0 || nPassos > 0 ? '<div class="aula-acoes"><button type="button" class="btn btn-secundario" data-acao="lab-passo" data-lab-passo="' + (nPassos - 1) + '">Anterior</button>' +
          '<a class="btn btn-secundario" href="#/materia/' + k + '/labs">Voltar para a matéria</a></div>' : "");
    }

    var html = cab + '<div class="foco-wrap">' + topo + corpo + "</div>";
    return { html: html, titulo: l.titulo, nav: "inicio", modoFoco: true, foco: "#passoTitulo" };
  }

  window.ForjaVistas = {
    home: home,
    materia: materia,
    aula: aula,
    lab: lab,
    estadoAula: estadoAula,
    dicaConceitual: dicaConceitual,
    opcoesExercicio: opcoesExercicio,
    feedbackExercicio: feedbackExercicio
  };
})();
