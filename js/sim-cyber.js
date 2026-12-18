/* ============================================================
   FORGE — sim-cyber.js
   Simuladores internos de Cybersecurity.

   Tudo aqui roda no navegador, sem rede. Os rótulos distinguem
   SIMULAÇÃO de execução real: a execução real vive em
   lab/cybersecurity/ (WSL2/Ubuntu) e nos projetos executáveis.
   ============================================================ */

(function () {
  "use strict";

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function modal(html) {
    if (typeof openModal === "function") { openModal(html); return; }
    var view = document.getElementById("view");
    if (view) view.innerHTML = html;
  }

  function shell(title, intro, body) {
    return '<div class="eyebrow">Laboratório interno · simulação</div>' +
      '<h2>' + esc(title) + '</h2>' +
      '<p class="muted">' + esc(intro) + '</p>' +
      body;
  }

  function out(id, html) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function val(id) {
    var el = document.getElementById(id);
    return el ? String(el.value || "") : "";
  }

  function checked(id) {
    var el = document.getElementById(id);
    return !!(el && el.checked);
  }

  /* ---------------------------- HASH ---------------------------- */

  function hashScreen() {
    return shell(
      "Hash e integridade (SHA-256 real no navegador)",
      "Calcule o SHA-256 de um texto ou arquivo de teste. A comparação com um valor esperado é o que verifica integridade; o hash sozinho não prova confiança.",
      '<label class="small" for="cyText">Texto de teste</label>' +
      '<textarea class="field" id="cyText" rows="3">forge</textarea>' +
      '<div class="actions"><button type="button" onclick="CyberLab.hashRun()">Calcular SHA-256</button></div>' +
      '<label class="small" for="cyFile">Ou arquivo pequeno de teste (opcional)</label>' +
      '<input class="field" type="file" id="cyFile" onchange="CyberLab.hashFile()">' +
      '<label class="small" for="cyExpected">Hash esperado (opcional)</label>' +
      '<input class="field" id="cyExpected" placeholder="cole aqui o SHA-256 de referência">' +
      '<div class="actions"><button type="button" class="secondary" onclick="CyberLab.hashCheck()">Comparar com o esperado</button></div>' +
      '<div id="cyHashOut" class="card section" aria-live="polite"><p class="muted">O resultado aparecerá aqui.</p></div>'
    );
  }

  function sha256Hex(buffer) {
    if (!(window.crypto && window.crypto.subtle)) {
      return Promise.reject(new Error("Web Crypto indisponível neste contexto. Abra a FORGE em https ou localhost, ou use o laboratório externo."));
    }
    return window.crypto.subtle.digest("SHA-256", buffer).then(function (digest) {
      return Array.prototype.map.call(new Uint8Array(digest), function (b) {
        return b.toString(16).padStart(2, "0");
      }).join("");
    });
  }

  function showHash(hash, source) {
    window.__cyLastHash = hash;
    out("cyHashOut", '<p><strong>Fonte:</strong> ' + esc(source) + '</p>' +
      '<p class="small"><strong>SHA-256:</strong> <code style="word-break:break-all">' + esc(hash) + '</code></p>');
  }

  function hashRun() {
    var text = val("cyText");
    sha256Hex(new TextEncoder().encode(text)).then(function (hash) {
      showHash(hash, "texto (" + text.length + " caracteres)");
    }).catch(function (err) { out("cyHashOut", '<p class="pill warn">' + esc(err.message) + '</p>'); });
  }

  function hashFile() {
    var input = document.getElementById("cyFile");
    if (!input || !input.files || !input.files[0]) return;
    var file = input.files[0];
    if (file.size > 8 * 1024 * 1024) {
      out("cyHashOut", '<p class="pill warn">Arquivo grande demais para o simulador (limite 8 MB). Use o laboratório externo.</p>');
      return;
    }
    file.arrayBuffer().then(function (buf) {
      return sha256Hex(buf).then(function (hash) { showHash(hash, file.name + " (" + file.size + " bytes)"); });
    }).catch(function (err) { out("cyHashOut", '<p class="pill warn">' + esc(err.message) + '</p>'); });
  }

  function hashCheck() {
    var expected = val("cyExpected").trim().toLowerCase().replace(/\s+/g, "");
    var actual = String(window.__cyLastHash || "").toLowerCase();
    if (!expected) { out("cyHashOut", '<p class="pill warn">Informe um hash esperado para comparar.</p>'); return; }
    if (!actual) { out("cyHashOut", '<p class="pill warn">Calcule um hash primeiro.</p>'); return; }
    var ok = expected === actual;
    out("cyHashOut", '<p class="pill ' + (ok ? "success" : "warn") + '">' + (ok ? "HASH CONFERE" : "HASH DIVERGE") + '</p>' +
      '<p class="small">Esperado: <code style="word-break:break-all">' + esc(expected) + '</code></p>' +
      '<p class="small">Calculado: <code style="word-break:break-all">' + esc(actual) + '</code></p>' +
      '<p class="small muted">' + (ok ? "A integridade em relação a este valor de referência está confirmada." : "O conteúdo difere do valor de referência ou o valor está incorreto.") + '</p>');
  }

  /* ------------------------- PERMISSÕES ------------------------- */

  function permScreen() {
    return shell(
      "Permissões Linux (rwx ↔ octal)",
      "Converta permissões e justifique menor privilégio. Este é um cálculo simulado; a execução real usa um diretório temporário no laboratório externo.",
      '<label class="small" for="cyPerm">Permissão octal (ex.: 640) ou simbólica (ex.: rw-r-----)</label>' +
      '<input class="field" id="cyPerm" value="640">' +
      '<div class="actions"><button type="button" onclick="CyberLab.permRun()">Converter e explicar</button></div>' +
      '<div id="cyPermOut" class="card section" aria-live="polite"><p class="muted">O resultado aparecerá aqui.</p></div>'
    );
  }

  function bitsToRwx(bits) {
    return (bits & 4 ? "r" : "-") + (bits & 2 ? "w" : "-") + (bits & 1 ? "x" : "-");
  }

  function permExplain(triple, who) {
    var read = triple[0] === "r", write = triple[1] === "w", exec = triple[2] === "x";
    var parts = [];
    parts.push(read ? "ler" : "não ler");
    parts.push(write ? "escrever" : "não escrever");
    parts.push(exec ? "executar/atravessar" : "não executar/atravessar");
    return who + ": " + parts.join(", ");
  }

  function permRun() {
    var raw = val("cyPerm").trim();
    var octal, symbolic;
    if (/^[0-7]{3}$/.test(raw)) {
      octal = raw;
      symbolic = bitsToRwx(Number(raw[0])) + bitsToRwx(Number(raw[1])) + bitsToRwx(Number(raw[2]));
    } else if (/^[r-][w-][x-][r-][w-][x-][r-][w-][x-]$/.test(raw)) {
      symbolic = raw;
      octal = String((raw[0] === "r" ? 4 : 0) + (raw[1] === "w" ? 2 : 0) + (raw[2] === "x" ? 1 : 0)) +
        String((raw[3] === "r" ? 4 : 0) + (raw[4] === "w" ? 2 : 0) + (raw[5] === "x" ? 1 : 0)) +
        String((raw[6] === "r" ? 4 : 0) + (raw[7] === "w" ? 2 : 0) + (raw[8] === "x" ? 1 : 0));
    } else {
      out("cyPermOut", '<p class="pill warn">Formato inválido. Use três dígitos octais (000–777) ou nove caracteres rwx.</p>');
      return;
    }
    var worldWritable = Number(octal[2]) >= 2;
    out("cyPermOut", '<p><strong>Octal:</strong> <code>' + esc(octal) + '</code> · <strong>Simbólico:</strong> <code>' + esc(symbolic) + '</code></p>' +
      '<ul class="small">' +
      '<li>' + esc(permExplain(symbolic.slice(0, 3), "Dono")) + '</li>' +
      '<li>' + esc(permExplain(symbolic.slice(3, 6), "Grupo")) + '</li>' +
      '<li>' + esc(permExplain(symbolic.slice(6, 9), "Outros")) + '</li>' +
      '</ul>' +
      (worldWritable ? '<p class="pill warn">Atenção: outros podem escrever. Em diretório compartilhado isso permite remover ou substituir arquivos.</p>' : '<p class="small muted">Sem escrita por outros: configuração mais restrita.</p>') +
      '<p class="small muted">Lembrete: em diretório, x significa atravessar; em arquivo, executar.</p>');
  }

  /* ---------------------------- LOGS ---------------------------- */

  var SAMPLE_LOG = [
    "2026-12-01T10:00:01Z sshd[101]: Failed password for alice from 203.0.113.9 port 50001 ssh2",
    "2026-12-01T10:00:02Z sshd[102]: Failed password for bob from 203.0.113.9 port 50002 ssh2",
    "2026-12-01T10:00:03Z sshd[103]: Failed password for carol from 203.0.113.9 port 50003 ssh2",
    "2026-12-01T10:00:04Z sshd[104]: Failed password for dave from 203.0.113.9 port 50004 ssh2",
    "2026-12-01T10:00:09Z sshd[105]: Accepted password for carol from 203.0.113.9 port 50009 ssh2",
    "2026-12-01T10:01:10Z sshd[106]: Failed password for alice from 198.51.100.7 port 50100 ssh2",
    "2026-12-01T10:01:12Z sshd[107]: Failed password for alice from 198.51.100.7 port 50102 ssh2",
    "2026-12-01T10:01:14Z sshd[108]: Failed password for alice from 198.51.100.7 port 50104 ssh2",
    "2026-12-01T10:02:00Z sshd[109]: Accepted publickey for alice from 192.0.2.10 port 50110 ssh2"
  ].join("\n");

  function logsScreen() {
    return shell(
      "Análise de logs e detecção de força bruta",
      "Log sintético. Conte falhas por IP, procure sucesso após falhas e diferencie evidência de suposição. Nenhum dado real é usado.",
      '<label class="small" for="cyLog">Log de autenticação</label>' +
      '<textarea class="field" id="cyLog" rows="9">' + esc(SAMPLE_LOG) + '</textarea>' +
      '<div class="actions"><button type="button" onclick="CyberLab.logsRun()">Analisar</button></div>' +
      '<div id="cyLogOut" class="card section" aria-live="polite"><p class="muted">O resultado aparecerá aqui.</p></div>'
    );
  }

  function logsRun() {
    var lines = val("cyLog").split(/\r?\n/).filter(Boolean);
    var fails = {}, successes = {};
    var failRe = /Failed password for (?:invalid user )?(\S+) from ([\d.]+)/;
    var okRe = /Accepted (?:password|publickey) for (\S+) from ([\d.]+)/;
    lines.forEach(function (line) {
      var m = line.match(failRe);
      if (m) {
        fails[m[2]] = fails[m[2]] || { count: 0, users: {} };
        fails[m[2]].count += 1;
        fails[m[2]].users[m[1]] = (fails[m[2]].users[m[1]] || 0) + 1;
        return;
      }
      var s = line.match(okRe);
      if (s) {
        successes[s[2]] = successes[s[2]] || [];
        successes[s[2]].push(s[1]);
      }
    });
    var rows = Object.keys(fails).map(function (ip) {
      var users = Object.keys(fails[ip].users);
      return { ip: ip, count: fails[ip].count, users: users.length, success: (successes[ip] || []) };
    }).sort(function (a, b) { return b.count - a.count; });
    if (!rows.length) {
      out("cyLogOut", '<p class="pill warn">Nenhuma falha de autenticação reconhecida no texto.</p>');
      return;
    }
    var top = rows[0];
    var html = '<table class="small" style="width:100%;border-collapse:collapse">' +
      '<thead><tr><th align="left">IP</th><th align="left">Falhas</th><th align="left">Contas</th><th align="left">Sucesso posterior</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td><code>' + esc(r.ip) + '</code></td><td>' + r.count + '</td><td>' + r.users + '</td><td>' + (r.success.length ? esc(r.success.join(", ")) : "—") + '</td></tr>';
      }).join("") + '</tbody></table>';
    html += '<p class="small"><strong>Maior origem de falhas:</strong> <code>' + esc(top.ip) + '</code> (' + top.count + ' falhas, ' + top.users + ' contas).</p>';
    html += '<p class="small">' + (top.users >= 3 ? '<span class="pill warn">Padrão compatível com password spraying</span>' : '<span class="pill">Padrão concentrado em poucas contas</span>') + '</p>';
    html += '<p class="small muted">Conclusão possível: há tentativas anômalas. Confirmação exige contexto de VPN, horário e política de bloqueio. O log não prova autoria.</p>';
    out("cyLogOut", html);
  }

  /* -------------------------- FIREWALL -------------------------- */

  function ipToInt(ip) {
    var p = String(ip).trim().split(".");
    if (p.length !== 4) return null;
    var n = p.map(Number);
    if (n.some(function (x) { return !Number.isInteger(x) || x < 0 || x > 255; })) return null;
    return ((n[0] * 256 + n[1]) * 256 + n[2]) * 256 + n[3];
  }

  function inCidr(ip, cidr) {
    if (!cidr || cidr === "any" || cidr === "0.0.0.0/0") return true;
    var parts = cidr.split("/");
    var base = ipToInt(parts[0]);
    var target = ipToInt(ip);
    if (base === null || target === null) return false;
    var prefix = parts.length > 1 ? Number(parts[1]) : 32;
    if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return false;
    var mask = prefix === 0 ? 0 : (0xFFFFFFFF << (32 - prefix)) >>> 0;
    return (base & mask) === (target & mask);
  }

  var SAMPLE_RULES = [
    "allow tcp 443 any",
    "allow tcp 22 192.168.15.0/24",
    "deny all"
  ].join("\n");

  function fwScreen() {
    return shell(
      "Firewall: política padrão e avaliação de pacotes",
      "Simulação de avaliação. A primeira regra que casa decide; se nenhuma casar, vale a política padrão. Não altera nenhum firewall real.",
      '<label class="small" for="cyRules">Regras (uma por linha: allow|deny proto porta origem)</label>' +
      '<textarea class="field" id="cyRules" rows="5">' + esc(SAMPLE_RULES) + '</textarea>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap">' +
      '<label class="small">Protocolo <input class="field" id="cyProto" value="tcp" style="max-width:90px"></label>' +
      '<label class="small">Porta <input class="field" id="cyPort" value="443" style="max-width:90px"></label>' +
      '<label class="small">Origem <input class="field" id="cySrc" value="198.51.100.7" style="max-width:170px"></label>' +
      '</div>' +
      '<div class="actions"><button type="button" onclick="CyberLab.fwRun()">Avaliar pacote</button></div>' +
      '<div id="cyFwOut" class="card section" aria-live="polite"><p class="muted">O resultado aparecerá aqui.</p></div>'
    );
  }

  function fwRun() {
    var rules = val("cyRules").split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean);
    var proto = val("cyProto").trim().toLowerCase();
    var port = Number(val("cyPort"));
    var src = val("cySrc").trim();
    var verdict = null, matched = null;
    for (var i = 0; i < rules.length; i++) {
      var parts = rules[i].split(/\s+/);
      var action = (parts[0] || "").toLowerCase();
      if (action !== "allow" && action !== "deny") continue;
      if ((parts[1] || "").toLowerCase() === "all") { verdict = action; matched = rules[i]; break; }
      var rproto = (parts[1] || "").toLowerCase();
      var rport = parts[2] || "";
      var rsrc = parts[3] || "any";
      var portOk = rport === "any" || rport === "*" || Number(rport) === port;
      if ((rproto === proto || rproto === "any") && portOk && inCidr(src, rsrc)) {
        verdict = action; matched = rules[i]; break;
      }
    }
    var html = '<p class="small"><strong>Pacote:</strong> ' + esc(proto) + ' ' + esc(src) + ' → porta ' + esc(port) + '</p>';
    if (verdict) {
      html += '<p class="pill ' + (verdict === "allow" ? "success" : "warn") + '">' + (verdict === "allow" ? "PERMITIDO" : "NEGADO") + '</p>' +
        '<p class="small">Regra que casou: <code>' + esc(matched) + '</code></p>';
    } else {
      html += '<p class="pill warn">NEGADO pela política padrão (nenhuma regra casou)</p>';
    }
    html += '<p class="small muted">A ordem importa: uma regra ampla antes da específica pode tornar a específica inalcançável.</p>';
    out("cyFwOut", html);
  }

  /* -------------------------- PHISHING -------------------------- */

  var PHISH = [
    { id: "p1", from: "suporte@entregas-seguras.example", subject: "Sua encomenda está retida — taxa de R$ 3,90", body: "Clique em http://entregas-seguras.example/rastreio para pagar a taxa em 2 horas.", correct: "suspect" },
    { id: "p2", from: "professor@universidade.example", subject: "Material da aula de amanhã", body: "Segue o PDF no ambiente oficial da disciplina. Qualquer dúvida, responda por lá.", correct: "legit" },
    { id: "p3", from: "seguranca@banco.example", subject: "Acesso bloqueado: confirme seu token agora", body: "Ligue para o número na mensagem e informe o código de 6 dígitos para desbloquear.", correct: "suspect" }
  ];

  function phishScreen() {
    var body = PHISH.map(function (m) {
      return '<div class="card section" style="margin:8px 0"><p class="small"><strong>De:</strong> ' + esc(m.from) + '<br><strong>Assunto:</strong> ' + esc(m.subject) + '</p>' +
        '<p class="small">' + esc(m.body) + '</p>' +
        '<div class="actions"><label class="small"><input type="radio" name="' + m.id + '" value="legit"> Legítima</label>' +
        '<label class="small"><input type="radio" name="' + m.id + '" value="suspect"> Suspeita</label></div></div>';
    }).join("");
    return shell(
      "Análise de phishing com amostras controladas",
      "Amostras fictícias. Classifique cada mensagem e escreva a verificação independente que usaria. Não clique em links.",
      body +
      '<label class="small" for="cyPhishWhy">Verificação independente que você usaria</label>' +
      '<textarea class="field" id="cyPhishWhy" rows="3" placeholder="Ex.: abrir o site oficial digitando o endereço, ligar para o canal conhecido..."></textarea>' +
      '<div class="actions"><button type="button" onclick="CyberLab.phishRun()">Corrigir</button></div>' +
      '<div id="cyPhishOut" class="card section" aria-live="polite"></div>'
    );
  }

  function phishRun() {
    var score = 0;
    var details = PHISH.map(function (m) {
      var selected = document.querySelector('input[name="' + m.id + '"]:checked');
      var value = selected ? selected.value : "";
      var ok = value === m.correct;
      if (ok) score += 1;
      return '<li>' + esc(m.subject) + ': ' + (ok ? '<span class="pill success">correto</span>' : '<span class="pill warn">rever</span>') + ' (esperado: ' + (m.correct === "suspect" ? "suspeita" : "legítima") + ')</li>';
    }).join("");
    var why = val("cyPhishWhy").trim();
    var html = '<p><strong>Acertos:</strong> ' + score + '/' + PHISH.length + '</p><ul class="small">' + details + '</ul>' +
      '<p class="small ' + (why.length >= 20 ? '' : 'muted') + '"><strong>Verificação:</strong> ' + (why.length >= 20 ? esc(why) : "escreva ao menos 20 caracteres sobre um canal independente.") + '</p>' +
      '<p class="small muted">Regra prática: não use contatos fornecidos na própria mensagem suspeita.</p>';
    out("cyPhishOut", html);
  }

  /* ----------------------------- TLS ---------------------------- */

  function tlsScreen() {
    return shell(
      "Validação simulada de certificado TLS",
      "Simulação de decisão. Informe os campos e veja por que um navegador aceitaria ou rejeitaria. Não intercepta tráfego.",
      '<div class="row" style="gap:8px;flex-wrap:wrap">' +
      '<label class="small">Host esperado <input class="field" id="cyTlsHost" value="app.example"></label>' +
      '<label class="small">CN do certificado <input class="field" id="cyTlsCn" value="app.example"></label>' +
      '<label class="small">SAN contém o host? <select class="field" id="cyTlsSan"><option value="yes">sim</option><option value="no">não</option></select></label>' +
      '</div>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap">' +
      '<label class="small">Válido de <input class="field" id="cyTlsFrom" type="date" value="2026-01-01"></label>' +
      '<label class="small">Válido até <input class="field" id="cyTlsTo" type="date" value="2027-01-01"></label>' +
      '<label class="small">Emitido por CA confiável? <select class="field" id="cyTlsCa"><option value="yes">sim</option><option value="no">não</option></select></label>' +
      '</div>' +
      '<div class="actions"><button type="button" onclick="CyberLab.tlsRun()">Validar</button></div>' +
      '<div id="cyTlsOut" class="card section" aria-live="polite"></div>'
    );
  }

  function tlsRun() {
    var host = val("cyTlsHost").trim().toLowerCase();
    var cn = val("cyTlsCn").trim().toLowerCase();
    var san = val("cyTlsSan") === "yes";
    var from = new Date(val("cyTlsFrom") + "T00:00:00Z").getTime();
    var to = new Date(val("cyTlsTo") + "T23:59:59Z").getTime();
    var ca = val("cyTlsCa") === "yes";
    var now = Date.now();
    var reasons = [];
    if (!ca) reasons.push("cadeia não termina em CA confiável");
    if (!san && cn !== host) reasons.push("nome do host não corresponde ao CN/SAN");
    if (!(now >= from && now <= to)) reasons.push("certificado fora da validade");
    var ok = reasons.length === 0;
    out("cyTlsOut", '<p class="pill ' + (ok ? "success" : "warn") + '">' + (ok ? "ACEITO na simulação" : "REJEITADO na simulação") + '</p>' +
      (ok ? '<p class="small">Conexão autenticada quanto ao domínio e à cadeia.</p>' : '<ul class="small">' + reasons.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join("") + '</ul>') +
      '<p class="small muted">Aceitar o certificado não prova que o site é honesto; prova que a chave pertence ao domínio e que a cadeia é válida.</p>');
  }

  /* ----------------------------- RISCO --------------------------- */

  var RISK_ITEMS = [
    ["Notebook sem criptografia", 2, 3],
    ["Roteador com senha padrão", 2, 2],
    ["Backup nunca testado", 3, 3],
    ["Serviço de teste exposto", 1, 2],
    ["Conta antiga ainda ativa", 2, 1]
  ];

  function riskScreen() {
    var rows = RISK_ITEMS.map(function (item, i) {
      return '<tr><td class="small">' + esc(item[0]) + '</td>' +
        '<td><select class="field" id="cyRiskP' + i + '">' + [1, 2, 3].map(function (n) { return '<option value="' + n + '"' + (n === item[1] ? " selected" : "") + '>' + n + '</option>'; }).join("") + '</select></td>' +
        '<td><select class="field" id="cyRiskI' + i + '">' + [1, 2, 3].map(function (n) { return '<option value="' + n + '"' + (n === item[2] ? " selected" : "") + '>' + n + '</option>'; }).join("") + '</select></td></tr>';
    }).join("");
    return shell(
      "Matriz de risco: probabilidade × impacto",
      "Ajuste probabilidade e impacto (1–3) e veja a priorização. Risco é contextual: o mesmo ativo pode mudar de prioridade.",
      '<table class="small" style="width:100%"><thead><tr><th align="left">Risco</th><th align="left">Prob.</th><th align="left">Impacto</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="actions"><button type="button" onclick="CyberLab.riskRun()">Calcular prioridade</button></div>' +
      '<div id="cyRiskOut" class="card section" aria-live="polite"></div>'
    );
  }

  function riskRun() {
    var rows = RISK_ITEMS.map(function (item, i) {
      var p = Number(val("cyRiskP" + i)) || 1;
      var imp = Number(val("cyRiskI" + i)) || 1;
      return { name: item[0], p: p, i: imp, score: p * imp };
    }).sort(function (a, b) { return b.score - a.score; });
    out("cyRiskOut", '<table class="small" style="width:100%"><thead><tr><th align="left">Risco</th><th>P</th><th>I</th><th>Score</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td>' + esc(r.name) + '</td><td>' + r.p + '</td><td>' + r.i + '</td><td><strong>' + r.score + '</strong></td></tr>';
      }).join("") + '</tbody></table>' +
      '<p class="small"><strong>Prioridade sugerida:</strong> ' + esc(rows[0].name) + ' (score ' + rows[0].score + ').</p>' +
      '<p class="small muted">Aceitar, reduzir, transferir ou evitar são decisões explícitas; registre o risco residual.</p>');
  }

  /* --------------------------- THREAT --------------------------- */

  var STRIDE = [
    ["Spoofing", "Personificação de usuário ou serviço"],
    ["Tampering", "Alteração indevida de dados ou código"],
    ["Repudiation", "Negação de ação sem trilha confiável"],
    ["Information disclosure", "Exposição de informação"],
    ["Denial of service", "Indisponibilidade por esgotamento"],
    ["Elevation of privilege", "Obtenção de permissão superior"]
  ];

  function threatScreen() {
    var body = STRIDE.map(function (s, i) {
      return '<label class="check small"><input type="checkbox" id="cyStride' + i + '"> <strong>' + esc(s[0]) + '</strong> — ' + esc(s[1]) + '</label>';
    }).join("");
    return shell(
      "Threat modeling com STRIDE",
      "Marque as categorias que você conseguiu justificar e escreva o cenário. Cobertura sem cenário não vale.",
      body +
      '<label class="small" for="cyThreatScenario">Cenário (componente, fronteira e ameaça)</label>' +
      '<textarea class="field" id="cyThreatScenario" rows="4" placeholder="Ex.: na fronteira navegador→API, um usuário altera o ID e acessa dados de outro."></textarea>' +
      '<div class="actions"><button type="button" onclick="CyberLab.threatRun()">Avaliar cobertura</button></div>' +
      '<div id="cyThreatOut" class="card section" aria-live="polite"></div>'
    );
  }

  function threatRun() {
    var selected = [];
    STRIDE.forEach(function (s, i) { if (checked("cyStride" + i)) selected.push(s[0]); });
    var scenario = val("cyThreatScenario").trim();
    var ok = selected.length >= 4 && scenario.length >= 40;
    out("cyThreatOut", '<p class="pill ' + (ok ? "success" : "warn") + '">' + selected.length + '/6 categorias marcadas</p>' +
      '<p class="small">Categorias: ' + esc(selected.join(", ") || "nenhuma") + '</p>' +
      '<p class="small ' + (scenario.length >= 40 ? '' : 'muted') + '"><strong>Cenário:</strong> ' + (scenario ? esc(scenario) : "descreva componente, fronteira e ameaça.") + '</p>' +
      '<p class="small muted">Para cada ameaça, defina um controle e um teste verificável.</p>');
  }

  /* -------------------------- INCIDENT -------------------------- */

  var INCIDENT_STEPS = [
    "Registrar horário e preservar logs e memória volátil",
    "Confirmar escopo e identificar contas afetadas",
    "Revogar sessões e rotacionar credenciais",
    "Erradicar persistência e corrigir a causa",
    "Restaurar serviço com monitoramento reforçado",
    "Registrar lições aprendidas e comunicar"
  ];

  function incidentScreen() {
    var rows = INCIDENT_STEPS.map(function (s, i) {
      return '<tr><td class="small">' + esc(s) + '</td><td><select class="field" id="cyInc' + i + '">' +
        [1, 2, 3, 4, 5, 6].map(function (n) { return '<option value="' + n + '">' + n + '</option>'; }).join("") +
        '</select></td></tr>';
    }).join("");
    return shell(
      "Resposta a incidentes: ordenação",
      "Cenário fictício de credencial comprometida. Atribua uma ordem única de 1 a 6 e valide. Não execute contenção real.",
      '<table class="small" style="width:100%"><thead><tr><th align="left">Ação</th><th>Ordem</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="actions"><button type="button" onclick="CyberLab.incidentRun()">Validar ordem</button></div>' +
      '<div id="cyIncOut" class="card section" aria-live="polite"></div>'
    );
  }

  function incidentRun() {
    var order = INCIDENT_STEPS.map(function (_, i) { return Number(val("cyInc" + i)); });
    var unique = new Set(order);
    var correct = order.every(function (n, i) { return n === i + 1; });
    var valid = unique.size === 6 && order.every(function (n) { return n >= 1 && n <= 6; });
    var html = '<p class="pill ' + (correct ? "success" : "warn") + '">' + (correct ? "ORDEM CORRETA" : valid ? "ORDEM DIFERENTE" : "ORDEM INVÁLIDA") + '</p>';
    if (!correct) {
      html += '<p class="small">Ordem esperada: preservar evidência, confirmar escopo, conter/rotacionar, erradicar, recuperar, aprender.</p>';
    }
    html += '<p class="small muted">Em alguns cenários, conter vem antes de preservar; registre o critério e quem decidiu.</p>';
    out("cyIncOut", html);
  }

  /* -------------------------- HARDENING -------------------------- */

  var HARDEN_ITEMS = [
    ["Login remoto de root desabilitado", 3],
    ["Autenticação SSH por chave", 3],
    ["Sudo restrito ao necessário", 3],
    ["Atualizações aplicadas", 3],
    ["Firewall com política padrão deny", 3],
    ["Serviços sem uso removidos", 2],
    ["Logs com retenção e envio externo", 2],
    ["Backup testado", 3],
    ["Contas antigas revogadas", 2],
    ["Disco criptografado", 1]
  ];

  function hardeningScreen() {
    var body = HARDEN_ITEMS.map(function (item, i) {
      return '<label class="check small"><input type="checkbox" id="cyHard' + i + '"> ' + esc(item[0]) + ' <span class="pill">peso ' + item[1] + '</span></label>';
    }).join("");
    return shell(
      "Hardening de servidor Linux",
      "Marque o que está configurado no cenário. A pontuação é uma simulação de cobertura, não uma certificação.",
      body +
      '<div class="actions"><button type="button" onclick="CyberLab.hardeningRun()">Calcular cobertura</button></div>' +
      '<div id="cyHardOut" class="card section" aria-live="polite"></div>'
    );
  }

  function hardeningRun() {
    var total = 0, got = 0, missingCritical = [];
    HARDEN_ITEMS.forEach(function (item, i) {
      total += item[1];
      if (checked("cyHard" + i)) got += item[1];
      else if (item[1] >= 3) missingCritical.push(item[0]);
    });
    var pct = Math.round(got / total * 100);
    out("cyHardOut", '<p><strong>Cobertura:</strong> ' + pct + '% (' + got + '/' + total + ' pontos de peso)</p>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<p class="small"><strong>Críticos pendentes:</strong> ' + esc(missingCritical.join("; ") || "nenhum") + '</p>' +
      '<p class="small muted">Priorize os críticos e registre como reverter cada mudança.</p>');
  }

  /* ----------------------------- CTF ----------------------------- */

  var CTF_LOG = [
    "2026-12-01T03:00:01Z sshd[1]: Failed password for alice from 203.0.113.9 port 40001 ssh2",
    "2026-12-01T03:00:02Z sshd[2]: Failed password for bob from 203.0.113.9 port 40002 ssh2",
    "2026-12-01T03:00:03Z sshd[3]: Failed password for carol from 203.0.113.9 port 40003 ssh2",
    "2026-12-01T03:00:04Z sshd[4]: Failed password for dave from 203.0.113.9 port 40004 ssh2",
    "2026-12-01T03:00:09Z sshd[5]: Accepted password for carol from 203.0.113.9 port 40009 ssh2",
    "2026-12-01T03:05:00Z sshd[6]: Failed password for alice from 198.51.100.7 port 40100 ssh2",
    "2026-12-01T03:05:02Z sshd[7]: Failed password for alice from 198.51.100.7 port 40102 ssh2",
    "2026-12-01T03:05:04Z sshd[8]: Failed password for alice from 198.51.100.7 port 40104 ssh2"
  ].join("\n");

  function ctfScreen() {
    return shell(
      "CTF defensivo: caça ao padrão",
      "Desafio local com log sintético. Identifique o IP com padrão de password spraying e a conta que teve sucesso após as falhas.",
      '<pre class="small" style="white-space:pre-wrap;max-height:220px;overflow:auto">' + esc(CTF_LOG) + '</pre>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap">' +
      '<label class="small">IP <input class="field" id="cyCtfIp" placeholder="203.0.113.x"></label>' +
      '<label class="small">Conta <input class="field" id="cyCtfUser" placeholder="nome"></label>' +
      '</div>' +
      '<div class="actions"><button type="button" onclick="CyberLab.ctfRun()">Validar resposta</button></div>' +
      '<div id="cyCtfOut" class="card section" aria-live="polite"></div>'
    );
  }

  function ctfRun() {
    var ip = val("cyCtfIp").trim();
    var user = val("cyCtfUser").trim().toLowerCase();
    var ok = ip === "203.0.113.9" && user === "carol";
    out("cyCtfOut", '<p class="pill ' + (ok ? "success" : "warn") + '">' + (ok ? "FLAG CORRETA" : "AINDA NÃO") + '</p>' +
      '<p class="small">Padrão: poucas senhas testadas em muitas contas, com sucesso posterior em uma delas.</p>' +
      '<p class="small muted">Evidência: linhas de falha para alice, bob, carol e dave seguidas de Accepted para carol.</p>');
  }

  /* ---------------------------- ROUTER --------------------------- */

  var SCREENS = {
    hash: hashScreen,
    permissions: permScreen,
    logs: logsScreen,
    firewall: fwScreen,
    phishing: phishScreen,
    tls: tlsScreen,
    risk: riskScreen,
    threat: threatScreen,
    incident: incidentScreen,
    hardening: hardeningScreen,
    ctf: ctfScreen
  };

  window.CyberLab = {
    open: function (kind) {
      var fn = SCREENS[String(kind || "")];
      if (!fn) { modal('<p class="pill warn">Simulador não encontrado.</p>'); return; }
      modal(fn());
    },
    hashRun: hashRun,
    hashFile: hashFile,
    hashCheck: hashCheck,
    permRun: permRun,
    logsRun: logsRun,
    fwRun: fwRun,
    phishRun: phishRun,
    tlsRun: tlsRun,
    riskRun: riskRun,
    threatRun: threatRun,
    incidentRun: incidentRun,
    hardeningRun: hardeningRun,
    ctfRun: ctfRun
  };
})();
