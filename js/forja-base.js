/* ============================================================
   FORGE — js/forja-base.js
   Utilidades da interface nova: ícones, domínio, markdown próprio
   com KaTeX local e textos de apoio. Sem dependência de UI antiga.
   ============================================================ */
(function () {
  "use strict";

  var D = window.ForjaDados;
  if (!D) return;
  var esc = D.esc;

  var ICONES = {
    check: '<path d="m5 12.5 4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    seta: '<path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    voltar: '<path d="M19 12H5m0 0 6-6m-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    busca: '<circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m16 16 4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  };

  function svgIcone(nome) {
    return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">' + (ICONES[nome] || "") + "</svg>";
  }

  function svgTrilha(k) {
    var t = D.TRILHAS[k];
    if (!t) return "";
    return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + t.icone + "</svg>";
  }

  function svgEtapa(nome) {
    return '<svg class="cap-seta" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">' + (ICONES[nome] || ICONES.seta) + "</svg>";
  }

  function pips(nivel) {
    var n = Math.max(0, Math.min(4, Number(nivel) || 0));
    var out = '<span class="pips" aria-hidden="true">';
    for (var i = 1; i <= 4; i++) out += '<span class="pip' + (i <= n ? " cheio" : "") + '"' + (i <= n ? ' data-p="' + i + '"' : "") + "></span>";
    return out + "</span>";
  }

  function dominioSelo(nivel) {
    var n = Math.max(0, Math.min(4, Number(nivel) || 0));
    var nome = D.ESCALA_DOMINIO[n] ? D.ESCALA_DOMINIO[n].nome : "não começado";
    return '<span class="dominio-selo">' + pips(n) + "<span>" + esc(nome) + "</span></span>";
  }

  function legendaDominio() {
    var partes = D.ESCALA_DOMINIO.map(function (e, i) {
      var marca = i === 0 ? "" : '<span class="dominio-legenda-seta" aria-hidden="true">→</span>';
      return marca + '<span class="dominio-legenda-item"><span class="pip' + (e.nivel > 0 ? " cheio" : "") + '"' + (e.nivel > 0 ? ' data-p="' + e.nivel + '"' : "") + ' aria-hidden="true"></span>' + esc(e.nome) + "</span>";
    }).join("");
    return '<div class="dominio-legenda" role="note" aria-label="Escala de domínio: não começado, tentado, familiar, proficiente, dominado. O domínio sobe apenas com prática certa."><span class="dominio-legenda-rotulo">Domínio:</span>' + partes + "</div>";
  }

  function barra(pct, rotulo, agora, maximo) {
    var p = Math.max(0, Math.min(100, Number(pct) || 0));
    var aria = ' role="progressbar" aria-valuemin="0" aria-valuemax="' + esc(maximo == null ? 100 : maximo) + '" aria-valuenow="' + esc(agora == null ? Math.round(p) : agora) + '" aria-label="' + esc(rotulo) + '"';
    return '<div class="barra"' + aria + '><span style="width:' + p.toFixed(2).replace(/\.00$/, "") + '%"></span></div>';
  }

  function seloEstagio(estagio) {
    var e = String(estagio || "");
    var cls = /revis/i.test(e) ? "selo-revisao" : (/aprofund/i.test(e) ? "selo-aprof" : "selo-base");
    return '<span class="selo ' + cls + '">' + esc(e || "Base") + "</span>";
  }

  function seloLabTipo(tipo) {
    return '<span class="selo">' + esc(tipo || "Simulado") + "</span>";
  }

  /* ---------- KaTeX local ---------- */
  function renderKatex(expr, display) {
    try {
      if (window.katex && typeof window.katex.renderToString === "function") {
        var html = window.katex.renderToString(String(expr), {
          displayMode: !!display,
          throwOnError: false,
          strict: "ignore",
          output: "html"
        });
        return '<span class="matematica' + (display ? " matematica-bloco" : "") + '">' + html + "</span>";
      }
    } catch (e) { /* fallback literal abaixo */ }
    return '<span class="matematica">' + esc((display ? "$$" : "$") + String(expr) + (display ? "$$" : "$")) + "</span>";
  }

  /* $...$ só vira matemática quando o conteúdo parece fórmula (evita $@, $?, $((...)) do shell). */
  function pareceMatematica(inner) {
    if (!inner || inner.length > 120) return false;
    if (/^[\s@?#!*"'`{}]/.test(inner)) return false;
    if (inner.indexOf("$") !== -1) return false;
    if (inner.slice(0, 2) === "((") return false;
    if (/^\([a-z][a-z0-9_]+\)$/i.test(inner)) return false;
    var semLatex = inner.replace(/\\;/g, "");
    if (/[;`"']/.test(semLatex)) return false;
    return true;
  }

  /* Escapa HTML e aplica negrito, código inline, links http(s), matemática e imagens inexistentes. */
  function inline(raw) {
    var s = String(raw == null ? "" : raw);
    var tokens = [];
    function guardar(html) {
      tokens.push(html);
      return "\u0001" + (tokens.length - 1) + "\u0001";
    }
    var out = "";
    var i = 0;
    while (i < s.length) {
      var ch = s[i];
      if (ch === "`") {
        var mCode = /^(`+)([\s\S]*?)\1/.exec(s.slice(i));
        if (mCode) {
          out += guardar("<code>" + esc(mCode[2]) + "</code>");
          i += mCode[0].length;
          continue;
        }
      }
      if (ch === "$") {
        var prev = i > 0 ? s[i - 1] : "";
        var next = s[i + 1] || "";
        if (next && next !== "$" && !/\s/.test(next) && !/[A-Za-z0-9$\\]/.test(prev)) {
          var j = i + 1;
          var fim = -1;
          while (j < s.length) {
            if (s[j] === "\n") break;
            if (s[j] === "$") {
              var pj = s[j - 1] || "";
              var nj = s[j + 1] || "";
              if (pj !== "$" && nj !== "$" && !/\s/.test(pj)) { fim = j; break; }
            }
            j++;
          }
          if (fim > i + 1) {
            var expr = s.slice(i + 1, fim);
            if (pareceMatematica(expr)) {
              out += guardar(renderKatex(expr, false));
              i = fim + 1;
              continue;
            }
          }
        }
      }
      if (ch === "[") {
        var lm = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/.exec(s.slice(i));
        if (lm) {
          out += guardar('<a href="' + esc(lm[2]) + '" target="_blank" rel="noopener noreferrer">' + esc(lm[1]) + "</a>");
          i += lm[0].length;
          continue;
        }
      }
      if ((ch === "h" || ch === "H") && /^https?:\/\//i.test(s.slice(i)) && (i === 0 || /[\s(>]/.test(s[i - 1]))) {
        var mu = /^https?:\/\/[^\s<>()]+/i.exec(s.slice(i));
        if (mu) {
          var url = mu[0].replace(/[.,;:]+$/, "");
          out += guardar('<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(url) + "</a>");
          i += url.length;
          continue;
        }
      }
      out += ch;
      i++;
    }
    var html = esc(out);
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/\u0001(\d+)\u0001/g, function (_, n) { return tokens[Number(n)] || ""; });
    return html;
  }

  function blocoCodigo(codigo, idioma) {
    return '<div class="bloco-codigo"><div class="bloco-codigo-topo"><span class="idioma-codigo">' + esc(idioma || "código") +
      '</span><button type="button" class="copiar" data-copiar="1">Copiar</button></div><pre tabindex="0" aria-label="Bloco de código"><code>' + esc(codigo) + "</code></pre></div>";
  }

  function md(src, opts) {
    var o = opts || {};
    var lines = String(src == null ? "" : src).replace(/\r\n?/g, "\n").split("\n");
    var html = [];
    var i = 0;
    var pulouH1 = false;
    var start = 0;
    if (o.ocultarH1) {
      while (start < lines.length && !lines[start].trim()) start++;
      if (start < lines.length && /^#\s+/.test(lines[start])) { start++; pulouH1 = true; }
    }
    i = start;
    while (i < lines.length) {
      var line = lines[i];
      if (!line.trim()) { i++; continue; }

      var fence = /^\s*```\s*([A-Za-z0-9_+-]*)\s*$/.exec(line);
      if (fence) {
        var lang = fence[1] || "";
        var buf = [];
        i++;
        while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) { buf.push(lines[i]); i++; }
        if (i < lines.length) i++;
        html.push(blocoCodigo(buf.join("\n"), lang || "código"));
        continue;
      }

      var h = /^(#{1,4})\s+(.+?)\s*#*\s*$/.exec(line);
      if (h) {
        var nivel = h[1].length;
        if (o.ocultarH1 && nivel === 1) { i++; continue; }
        var nh = Math.min(4, Math.max(1, nivel));
        html.push("<h" + nh + ">" + inline(h[2]) + "</h" + nh + ">");
        i++;
        continue;
      }

      if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
        html.push("<hr>");
        i++;
        continue;
      }

      if (/^\s*>\s?/.test(line)) {
        var quote = [];
        while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
          quote.push(lines[i].replace(/^\s*>\s?/, ""));
          i++;
        }
        var qhtml = quote.filter(function (x) { return x.trim(); }).map(function (x) { return "<p>" + inline(x) + "</p>"; }).join("");
        html.push('<blockquote class="md-citacao">' + qhtml + "</blockquote>");
        continue;
      }

      if (line.indexOf("|") !== -1 && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(lines[i + 1])) {
        function celulas(l) {
          var s = l.trim();
          if (s.charAt(0) === "|") s = s.slice(1);
          if (s.charAt(s.length - 1) === "|") s = s.slice(0, -1);
          return s.split("|").map(function (c) { return c.trim(); });
        }
        var head = celulas(line);
        i += 2;
        var rows = [];
        while (i < lines.length && lines[i].trim() && lines[i].indexOf("|") !== -1) {
          rows.push(celulas(lines[i]));
          i++;
        }
        var tabela = '<div class="tabela-rolagem"><table class="md-tabela"><thead><tr>' +
          head.map(function (c) { return "<th>" + inline(c) + "</th>"; }).join("") + "</tr></thead><tbody>" +
          rows.map(function (r) {
            return "<tr>" + head.map(function (_, ci) { return "<td>" + inline(r[ci] || "") + "</td>"; }).join("") + "</tr>";
          }).join("") + "</tbody></table></div>";
        html.push(tabela);
        continue;
      }

      var isUl = /^(\s*)([-*+])\s+(.*)$/.exec(line);
      var isOl = /^(\s*)(\d+)\.\s+(.*)$/.exec(line);
      if ((isUl && !/^\s*[-*+]\s*$/.test(line)) || isOl) {
        var ordenada = !!isOl;
        var itens = [];
        var temTarefa = false;
        while (i < lines.length) {
          var mUl = /^(\s*)([-*+])\s+(.*)$/.exec(lines[i]);
          var mOl = /^(\s*)(\d+)\.\s+(.*)$/.exec(lines[i]);
          if (ordenada && mOl) { itens.push({ texto: mOl[3], tarefa: null }); i++; continue; }
          if (!ordenada && mUl) {
            var txt = mUl[3];
            var mt = /^\[([ xX])\]\s+(.*)$/.exec(txt);
            if (mt) { temTarefa = true; itens.push({ texto: mt[2], tarefa: mt[1].toLowerCase() === "x" }); }
            else itens.push({ texto: txt, tarefa: null });
            i++;
            continue;
          }
          if (!lines[i].trim()) {
            var nextLine = i + 1 < lines.length ? lines[i + 1] : "";
            var nextUl = /^(\s*)[-*+]\s+/.test(nextLine);
            var nextOl = /^(\s*)\d+\.\s+/.test(nextLine);
            if ((ordenada && nextOl) || (!ordenada && nextUl)) { i++; continue; }
          }
          break;
        }
        var classe = temTarefa ? ' class="lista-tarefas"' : "";
        var lis = itens.map(function (it) {
          if (it.tarefa === null) return "<li>" + inline(it.texto) + "</li>";
          return '<li><span class="caixa' + (it.tarefa ? " marcada" : "") + '" aria-hidden="true">' + (it.tarefa ? "✓" : "") + "</span><span>" + inline(it.texto) + "</span></li>";
        }).join("");
        html.push(ordenada ? "<ol>" + lis + "</ol>" : "<ul" + classe + ">" + lis + "</ul>");
        continue;
      }

      var par = [];
      while (i < lines.length) {
        var l = lines[i];
        if (!l.trim()) break;
        if (/^\s*```/.test(l) || /^(#{1,4})\s+/.test(l) || /^\s*>\s?/.test(l) || /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(l)) break;
        if (/^(\s*)([-*+])\s+/.test(l) || /^(\s*)(\d+)\.\s+/.test(l)) break;
        if (l.indexOf("|") !== -1 && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(lines[i + 1])) break;
        par.push(l);
        i++;
      }
      if (par.length) html.push(par.map(function (p) { return "<p>" + inline(p) + "</p>"; }).join(""));
      else i++;
    }
    return html.join("\n");
  }

  function exemplo(ex) {
    if (Array.isArray(ex)) {
      var titulo = String(ex[0] || "").trim();
      var corpo = String(ex[1] || "").trim();
      return {
        titulo: titulo,
        html: (titulo ? "<h3>" + inline(titulo) + "</h3>" : "") + (corpo ? md(corpo) : "")
      };
    }
    var s = String(ex == null ? "" : ex).trim();
    /* Exemplos com bloco de código ou várias linhas passam pelo Markdown
       (bloco de código com botão copiar); os demais seguem em parágrafos. */
    if (s.indexOf("```") !== -1 || s.indexOf("\n") !== -1) return { titulo: "", html: md(s) };
    var partes = s.split(/(?=\s(?:Passo\s+\d+\s*[:(]|Verificação:))/i).map(function (x) { return x.trim(); }).filter(Boolean);
    if (partes.length <= 1) return { titulo: "", html: "<p>" + inline(s) + "</p>" };
    return { titulo: "", html: partes.map(function (p) { return "<p>" + inline(p) + "</p>"; }).join("") };
  }

  function primeiraFrase(s) {
    var t = String(s || "").replace(/\s+/g, " ").trim();
    if (!t) return "";
    var m = /^(.{20,220}?[.!?])(?:\s|$)/.exec(t);
    return m ? m[1] : (t.length > 220 ? t.slice(0, 217) + "…" : t);
  }

  function fmtDataCurtaOuVazio(v) {
    if (!v) return "";
    try { return D.fmtDataCurtaSP(v); } catch (e) { return ""; }
  }

  window.ForjaUI = {
    esc: esc,
    svgIcone: svgIcone,
    svgTrilha: svgTrilha,
    svgEtapa: svgEtapa,
    pips: pips,
    dominioSelo: dominioSelo,
    legendaDominio: legendaDominio,
    barra: barra,
    seloEstagio: seloEstagio,
    seloLabTipo: seloLabTipo,
    inline: inline,
    md: md,
    blocoCodigo: blocoCodigo,
    exemplo: exemplo,
    renderKatex: renderKatex,
    primeiraFrase: primeiraFrase,
    fmtDataCurtaOuVazio: fmtDataCurtaOuVazio
  };
})();
