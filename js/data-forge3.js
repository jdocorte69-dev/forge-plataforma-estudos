/* ============================================================
   FORGE — data-forge3.js
   Helper pedagógico das 5 Camadas da Gênese (FORGE 3.0).
   Todas as aulas novas usam G5(): problema real → impasse →
   salto de intuição → formalização → teste de Feynman.
   ============================================================ */

function G5(spec) {
  const s = spec || {};
  const layers = [
    ["Problema Real", s.problem || ""],
    ["Impasse", s.impasse || ""],
    ["Salto de Intuição", s.insight || ""],
    ["Formalização", s.formal || ""],
    ["Teste de Feynman", s.feynman || ""]
  ];
  const lesson = L(
    s.title || "Aula FORGE 3.0",
    s.problem || "",
    s.prereq || "Conceitos introdutórios da própria trilha.",
    s.insight || "",
    s.formal || "",
    s.facts || [],
    Object.assign({
      ex: s.examples || [[ "Aplicação imediata", s.feynman || s.insight || "" ]],
      er: s.errors || [],
      lab: s.lab || "Aplique o conceito no simulador desta trilha e registre o que observou.",
      ref: s.ref || "Consulte a biblioteca interna e a documentação oficial do tema.",
      derivation: s.formal || "",
      workedExamples: (s.examples && s.examples.length ? s.examples : (s.workedExamples && s.workedExamples.length ? s.workedExamples : [
        `Exemplo 1 ? ${s.title || 'conceito'}: parta do problema "${String(s.problem||'').slice(0,140)}". Passo 1: identifique o estado inicial. Passo 2: aplique a ideia central (${String(s.insight||'').slice(0,140)}). Passo 3: verifique o resultado comparando com o caso ing?nuo/limite.`,
        `Exemplo 2 ? verifica??o: pegue um caso concreto pequeno, execute o mecanismo descrito em "${s.title||''}" passo a passo e confirme que a sa?da bate com a defini??o formal.`,
        `Exemplo 3 ? erro comum: reproduza uma situa??o onde o gargalo/armadilha aparece e mostre como a regra desta aula evita o erro.`
      ])),
      recallQuestions: (s.recallQuestions && s.recallQuestions.length ? s.recallQuestions : [
        s.feynman || `Explique ${s.title||'o conceito'} com suas palavras.`,
        `Qual ? o problema que ${s.title||'este conceito'} resolve?`,
        `Qual o impasse/gargalo que motiva ${s.title||'este conceito'}?`,
        `D? um exemplo concreto de ${s.title||'este conceito'} e verifique.`
      ]),
      masteryCriteria: [
        "Explica o problema sem jargão e identifica o gargalo da solução ingênua.",
        "Reconhece a ideia central e a representa com símbolos ou código.",
        "Resolve ao menos 8 de 10 questões e escreve uma síntese Feynman ≥ 30 caracteres."
      ],
      tags: s.tags || ["forge3"],
      estimatedEffort: Number(s.effort) || 12,
      tdahTips: (s.tdahTips && s.tdahTips.length ? s.tdahTips : [
        `Fa?a 1 diagrama/rascunho de "${s.title||'este tema'}" antes de ler a formaliza??o.`,
        "Use bloco de 15 min: problema ? intui??o ? 1 exemplo ? pausa.",
        `Se travar, volte ao 'Problema Real' e explique em voz alta o que ${s.title||'o conceito'} resolve.`
      ]),
      mustKnowCommands: (s.mustKnowCommands && s.mustKnowCommands.length ? s.mustKnowCommands : (s.commands && s.commands.length ? s.commands : (() => {
        const tags = (s.tags||[]).join(' ').toLowerCase();
        if(tags.match(/hardware|sil?cio|cpu|cache|pipeline|risc|arm|x86|mem?ria|instru/)) return ["Identifique o n?vel (porta/ISA/microarquitetura/cache).","Trace o sinal/dado ciclo a ciclo.","Verifique com caso limite (overflow/hazard/miss)."];
        if(tags.match(/assembly|registr|syscall|stack|bin?rio|elf|revers/)) return ["objdump -d ./bin","gdb ./bin (break/run/si/info registers)","strace ./prog (syscalls)"];
        if(tags.match(/ia|ml|llm|tensor|rede|modelo|token|embed/)) return ["Defina baseline + m?trica no conjunto de valida??o.","Separe treino/val/test (sem leakage).","Me?a custo/lat?ncia al?m da qualidade."];
        if(tags.match(/cyber|seguran|crypto|rede|forense|malware|owasp/)) return ["Trabalhe s? em lab/ambiente autorizado.","Colete evid?ncia (log/hash/timestamp).","Aplique menor privil?gio e verifique mitiga??o."];
        return ["Identifique entrada, sa?da e invariante do conceito.","Trace um caso pequeno passo a passo (estado antes/depois).","Verifique com um contraexemplo ou caso-limite."];
      })())),
      pitfalls: (s.pitfalls && s.pitfalls.length ? s.pitfalls : (s.errors && s.errors.length ? s.errors : (() => {
        const tags = (s.tags||[]).join(' ').toLowerCase();
        if(tags.match(/hardware|sil?cio|cpu|cache|pipeline|risc|arm|x86|mem?ria|instru/)) return ["Confundir lat?ncia com throughput.","Ignorar hazard/condi??o de corrida de pipeline/cache.","Generalizar comportamento sem medir no n?vel correto."];
        if(tags.match(/assembly|registr|syscall|stack|bin?rio|elf|revers/)) return ["Confundir sintaxe AT&T vs Intel.","Desalinhar stack/violar ABI.","Ignorar registradores clobbered por syscall/call."];
        if(tags.match(/ia|ml|llm|tensor|rede|modelo|token|embed/)) return ["Data leakage (treino v? teste).","Otimizar m?trica errada/ignorar baseline.","Confiar em sa?da sem valida??o/custo real."];
        if(tags.match(/cyber|seguran|crypto|rede|forense|malware|owasp/)) return ["Testar fora de ambiente autorizado (anti?tico/ilegal).","Tratar aus?ncia de alerta como aus?ncia de risco.","Confiar em controle ?nico sem defesa em profundidade."];
        return ["Confundir defini??o formal com intui??o informal.","Pular o caso-limite/borda ao testar.","Aceitar resultado sem verificar contra o problema original."];
      })()))
    }, s.opts || {})
  );
  lesson.genesis = layers.map(([label, text], i) => ({
    step: i + 1,
    label,
    text
  }));
  lesson.feynmanPrompt = s.feynman || "";
  lesson.phase3 = true;
  return lesson;
}

// As trilhas 10–12 usam uma forma compacta: cada aula é um array
// [título, problema, impasse, intuição, formalização, Feynman, fatos, opções].
// Normalizamos essa tupla para o mesmo objeto G5 usado pelas aulas detalhadas.
function normalizeG5(spec) {
  if (!Array.isArray(spec)) return spec || {};
  const [title, problem, impasse, insight, formal, feynman, facts, opts] = spec;
  return Object.assign({ title, problem, impasse, insight, formal, feynman, facts }, opts || {});
}

// Constrói um módulo completo a partir de uma lista de especificações G5.
function GM(name, lessons) {
  return { name, lessons: (lessons || []).map(spec => G5(normalizeG5(spec))) };
}
