/* ============================================================
   FORGE — data-math.js — Trilha Matemática (parte 1)
   ============================================================ */

CURRICULUM.math = {
  name: "Matemática",
  icon: "∑",
  modules: [
    {
      name: "Aritmética e números",
      lessons: [
        L("Operações e precedência",
          "Calcular expressões numéricas respeitando a ordem das operações.",
          "Contar e comparar números.",
          "A ordem em que fazemos as contas muda o resultado; por isso existe um protocolo.",
          "A precedência é: parênteses, potências, multiplicação e divisão, adição e subtração, sempre da esquerda para a direita em cada nível. Propriedades como comutativa, associativa e distributiva permitem reorganizar cálculos com segurança. A divisão por zero não está definida.",
          [
            ["precedência", "Ordem estabelecida para resolver operações em uma expressão."],
            ["propriedade distributiva", "Regra a(b+c) = ab + ac usada para expandir produtos."],
            ["parênteses", "Delimitadores que forçam uma operação a ser feita primeiro."],
            ["divisão por zero", "Operação indefinida no conjunto dos números reais."],
            ["associatividade", "Propriedade que permite mudar o agrupamento sem alterar o resultado."]
          ],
          {
            ex: [["2 + 3 × 4", "14, pois a multiplicação vem antes da adição."], ["(2 + 3) × 4", "20, pois os parênteses mudam a ordem."]],
            er: ["Somar antes de multiplicar.", "Distribuir apenas um dos termos."],
            lab: "Resolva 8 ÷ 2 × (2 + 2) e justifique cada passo."
          ,
          derivation: "Por que operações e precedência funciona assim: A ordem em que fazemos as contas muda o resultado; por isso existe um protocolo. Passo a passo do mecanismo: A precedência é: parênteses, potências, multiplicação e divisão, adição e subtração, sempre da esquerda para a direita em cada nível. Propriedades como comutativa, associativa e distributiva permitem reorganizar cálculos com segurança. A divisão por zero não está definida. Consequência prática: ao aplicar precedência (Ordem estabelecida para resolver operações em uma expressão.), o comportamento fica previsível — por exemplo em `2 + 3 × 4`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Operações e precedência: `2 + 3 × 4`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de precedência (Ordem estabelecida para resolver operações em uma expressão.). Passo 3 (observação): observe a saída/estado. 14, pois a multiplicação vem antes da adição. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Operações e precedência: `(2 + 3) × 4`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de propriedade distributiva (Regra a(b+c) = ab + ac usada para expandir produtos.). Passo 3 (observação): observe a saída/estado. 20, pois os parênteses mudam a ordem. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é precedência e como isso aparece em Operações e precedência?","O que é propriedade distributiva e como isso aparece em Operações e precedência?","O que é parênteses e como isso aparece em Operações e precedência?","O que é divisão por zero e como isso aparece em Operações e precedência?","Em Operações e precedência, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Operações e precedência com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Operações e precedência sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a precedência em Operações e precedência."],
          tags: ["matematica","precedência","propriedade","operações"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Operações e precedência antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Operações e precedência, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Defina as variáveis e condições do problema.","Aplique o teorema/definição passo a passo.","Verifique o resultado por substituição/caso limite.","log_a(b)=c <=> a^c=b","Verifique domínio: b>0, a>0, a!=1"],
          pitfalls: ["Somar antes de multiplicar.","Distribuir apenas um dos termos.","Dividir por zero ou esquecer domínio (raiz de negativo em R).","Pular a condição de existência (domínio/divisão por zero).","Confundir condição necessária com suficiente."]}),
        L("Frações e números decimais",
          "Converter, comparar e operar frações e decimais.",
          "Operações básicas.",
          "Uma fração representa partes de um todo; um decimal é outra forma de escrever a mesma ideia.",
          "A fração a/b tem numerador a e denominador b, que não pode ser zero. Somar ou subtrair exige denominador comum. Multiplicar frações multiplica numeradores e denominadores; dividir multiplica pela recíproca. Decimais finitos viram frações com potência de 10 no denominador, e dízimas periódicas exigem estratégia algébrica.",
          [
            ["fração", "Representação de uma razão entre duas quantidades, com denominador não nulo."],
            ["denominador comum", "Denominador igual usado para somar ou subtrair frações."],
            ["recíproca", "Inverso de um número; o produto dele pelo original é 1."],
            ["dízima periódica", "Decimal cuja parte fracionária se repete indefinidamente."],
            ["simplificação", "Redução de uma fração dividindo numerador e denominador pelo mesmo fator."]
          ],
          {
            ex: [["1/2 + 1/3", "5/6, usando denominador comum 6."], ["0,75", "Fração 3/4 na forma decimal."]],
            er: ["Somar numeradores e denominadores diretamente.", "Arredondar dízimas antes de operar."]
          ,
          derivation: "Por que frações e números decimais funciona assim: Uma fração representa partes de um todo; um decimal é outra forma de escrever a mesma ideia. Passo a passo do mecanismo: A fração a/b tem numerador a e denominador b, que não pode ser zero. Somar ou subtrair exige denominador comum. Multiplicar frações multiplica numeradores e denominadores; dividir multiplica pela recíproca. Decimais finitos viram frações com potência de 10 no denominador, e dízimas periódicas exigem estratégia algébrica. Consequência prática: ao aplicar fração (Representação de uma razão entre duas quantidades, com denominador não nulo.), o comportamento fica previsível — por exemplo em `1/2 + 1/3`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Frações e números decimais: `1/2 + 1/3`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de fração (Representação de uma razão entre duas quantidades, com denominador não nulo.). Passo 3 (observação): observe a saída/estado. 5/6, usando denominador comum 6. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Frações e números decimais: `0,75`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de denominador comum (Denominador igual usado para somar ou subtrair frações.). Passo 3 (observação): observe a saída/estado. Fração 3/4 na forma decimal. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é fração e como isso aparece em Frações e números decimais?","O que é denominador comum e como isso aparece em Frações e números decimais?","O que é recíproca e como isso aparece em Frações e números decimais?","O que é dízima periódica e como isso aparece em Frações e números decimais?","Em Frações e números decimais, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Frações e números decimais com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Frações e números decimais sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a fração em Frações e números decimais."],
          tags: ["matematica","fração","denominador","frações","números","decimais"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Frações e números decimais antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Frações e números decimais, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Defina as variáveis e condições do problema.","Aplique o teorema/definição passo a passo.","Verifique o resultado por substituição/caso limite."],
          pitfalls: ["Somar numeradores e denominadores diretamente.","Arredondar dízimas antes de operar.","Dividir por zero ou esquecer domínio (raiz de negativo em R).","Pular a condição de existência (domínio/divisão por zero).","Confundir condição necessária com suficiente."]}),
        L("Porcentagem e juros",
          "Resolver problemas de porcentagem, aumento, desconto e juros.",
          "Frações e decimais.",
          "Porcentagem é uma fração com denominador 100, usada para comparar partes de um todo.",
          "Calcular p% de x é multiplicar x por p/100. Um aumento de p% equivale a multiplicar por (1 + p/100); um desconto, por (1 - p/100). Aumentos e descontos sucessivos não se cancelam, pois incidem sobre bases diferentes. Juros simples crescem linearmente; juros compostos crescem exponencialmente.",
          [
            ["porcentagem", "Razão expressa em relação a 100."],
            ["juros simples", "Juros calculados sempre sobre o capital inicial."],
            ["juros compostos", "Juros calculados sobre capital mais juros acumulados."],
            ["desconto sucessivo", "Sequência de descontos aplicados um sobre o resultado do anterior."],
            ["base de cálculo", "Valor sobre o qual a porcentagem incide."]
          ],
          {
            ex: [["15% de 200", "30."], ["Aumento de 10% seguido de desconto de 10%", "Resultado final é 99% do valor inicial."]],
            er: ["Achar que aumento e desconto de 10% anulam-se.", "Aplicar a porcentagem sobre base errada."],
            lab: "Calcule o preço final de um produto com dois descontos sucessivos."
          ,
          derivation: "Por que porcentagem e juros funciona assim: Porcentagem é uma fração com denominador 100, usada para comparar partes de um todo. Passo a passo do mecanismo: Calcular p% de x é multiplicar x por p/100. Um aumento de p% equivale a multiplicar por (1 + p/100); um desconto, por (1 - p/100). Aumentos e descontos sucessivos não se cancelam, pois incidem sobre bases diferentes. Juros simples crescem linearmente; juros compostos crescem exponencialmente. Consequência prática: ao aplicar porcentagem (Razão expressa em relação a 100.), o comportamento fica previsível — por exemplo em `15% de 200`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Porcentagem e juros: `15% de 200`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de porcentagem (Razão expressa em relação a 100.). Passo 3 (observação): observe a saída/estado. 30. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Porcentagem e juros: `Aumento de 10% seguido de desconto de 10%`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de juros simples (Juros calculados sempre sobre o capital inicial.). Passo 3 (observação): observe a saída/estado. Resultado final é 99% do valor inicial. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é porcentagem e como isso aparece em Porcentagem e juros?","O que é juros simples e como isso aparece em Porcentagem e juros?","O que é juros compostos e como isso aparece em Porcentagem e juros?","O que é desconto sucessivo e como isso aparece em Porcentagem e juros?","Em Porcentagem e juros, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Porcentagem e juros com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Porcentagem e juros sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a porcentagem em Porcentagem e juros."],
          tags: ["matematica","porcentagem","juros"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Porcentagem e juros antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Porcentagem e juros, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Defina as variáveis e condições do problema.","Aplique o teorema/definição passo a passo.","Verifique o resultado por substituição/caso limite.","Ax=b","det(A) / posto(A)","Verifique Av=λv","P(A|B)=P(A∩B)/P(B)"],
          pitfalls: ["Achar que aumento e desconto de 10% anulam-se.","Aplicar a porcentagem sobre base errada.","Somar probabilidades de eventos não disjuntos sem descontar interseção.","Pular a condição de existência (domínio/divisão por zero).","Confundir condição necessária com suficiente."]}),
        L("Razão e proporção",
          "Trabalhar com comparações de grandezas e regra de três.",
          "Frações.",
          "Razão compara duas quantidades; proporção iguala duas razões.",
          "Na proporção a/b = c/d, o produto dos extremos iguala o produto dos meios: ad = bc. Grandezas diretamente proporcionais crescem juntas; inversamente proporcionais, uma cresce enquanto a outra diminui. A regra de três é uma aplicação prática dessa ideia, muito usada em escalas e conversões.",
          [
            ["razão", "Comparação entre duas grandezas por quociente."],
            ["proporção", "Igualdade entre duas razões."],
            ["grandezas diretamente proporcionais", "Grandezas cujos quocientes permanecem constantes."],
            ["grandezas inversamente proporcionais", "Grandezas cujo produto permanece constante."],
            ["escala", "Razão entre uma medida no desenho e a medida real."]
          ],
          {
            ex: [["2/3 = x/12", "x = 8."], ["5 operários fazem uma obra em 12 dias; 10 operários?", "6 dias, relação inversa."]],
            er: ["Trocar direta por inversa.", "Não manter a mesma unidade nas grandezas comparadas."]
          ,
          derivation: "Por que razão e proporção funciona assim: Razão compara duas quantidades; proporção iguala duas razões. Passo a passo do mecanismo: Na proporção a/b = c/d, o produto dos extremos iguala o produto dos meios: ad = bc. Grandezas diretamente proporcionais crescem juntas; inversamente proporcionais, uma cresce enquanto a outra diminui. A regra de três é uma aplicação prática dessa ideia, muito usada em escalas e conversões. Consequência prática: ao aplicar razão (Comparação entre duas grandezas por quociente.), o comportamento fica previsível — por exemplo em `2/3 = x/12`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Razão e proporção: `2/3 = x/12`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de razão (Comparação entre duas grandezas por quociente.). Passo 3 (observação): observe a saída/estado. x = 8. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Razão e proporção: `5 operários fazem uma obra em 12 dias; 10 operários?`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de proporção (Igualdade entre duas razões.). Passo 3 (observação): observe a saída/estado. 6 dias, relação inversa. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é razão e como isso aparece em Razão e proporção?","O que é proporção e como isso aparece em Razão e proporção?","O que é grandezas diretamente proporcionais e como isso aparece em Razão e proporção?","O que é grandezas inversamente proporcionais e como isso aparece em Razão e proporção?","Em Razão e proporção, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Razão e proporção com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Razão e proporção sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a razão em Razão e proporção."],
          tags: ["matematica","razão","proporção"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Razão e proporção antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Razão e proporção, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Defina as variáveis e condições do problema.","Aplique o teorema/definição passo a passo.","Verifique o resultado por substituição/caso limite."],
          pitfalls: ["Trocar direta por inversa.","Não manter a mesma unidade nas grandezas comparadas.","Pular a condição de existência (domínio/divisão por zero).","Confundir condição necessária com suficiente."]}),
        L("Potências e raízes",
          "Manipular potências, radicais e notação científica.",
          "Multiplicação e frações.",
          "Potências são multiplicações repetidas; raízes são a operação inversa.",
          "Para potências de mesma base, somamos expoentes ao multiplicar e subtraímos ao dividir. Elevada a outra potência, multiplicam-se os expoentes. Expoente negativo indica recíproco e expoente fracionário indica raiz. A raiz quadrada de um número negativo não é real. Notação científica escreve números como a × 10ⁿ com 1 ≤ |a| < 10.",
          [
            ["potência", "Produto de um fator por si mesmo várias vezes."],
            ["expoente", "Número que indica quantas vezes a base é multiplicada."],
            ["raiz quadrada", "Número que elevado ao quadrado resulta no radicando."],
            ["expoente negativo", "Expoente que representa o inverso da potência."],
            ["notação científica", "Escrita de números na forma a × 10ⁿ."]
          ],
          {
            ex: [["2³ × 2⁴", "2⁷ = 128."], ["√81", "9."]],
            er: ["Multiplicar expoentes ao multiplicar potências de mesma base.", "Ignorar a restrição do radicando para raízes pares."],
            lab: "Simplifique (3² × 3⁻¹)² e explique cada regra usada."
          ,
          derivation: "Por que potências e raízes funciona assim: Potências são multiplicações repetidas; raízes são a operação inversa. Passo a passo do mecanismo: Para potências de mesma base, somamos expoentes ao multiplicar e subtraímos ao dividir. Elevada a outra potência, multiplicam-se os expoentes. Expoente negativo indica recíproco e expoente fracionário indica raiz. A raiz quadrada de um número negativo não é real. Notação científica escreve números como a × 10ⁿ com 1 ≤ |a| < 10. Consequência prática: ao aplicar potência (Produto de um fator por si mesmo várias vezes.), o comportamento fica previsível — por exemplo em `2³ × 2⁴`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Potências e raízes: `2³ × 2⁴`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de potência (Produto de um fator por si mesmo várias vezes.). Passo 3 (observação): observe a saída/estado. 2⁷ = 128. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Potências e raízes: `√81`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de expoente (Número que indica quantas vezes a base é multiplicada.). Passo 3 (observação): observe a saída/estado. 9. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é potência e como isso aparece em Potências e raízes?","O que é expoente e como isso aparece em Potências e raízes?","O que é raiz quadrada e como isso aparece em Potências e raízes?","O que é expoente negativo e como isso aparece em Potências e raízes?","Em Potências e raízes, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Potências e raízes com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Potências e raízes sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a potência em Potências e raízes."],
          tags: ["matematica","potência","expoente","potências","raízes"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Potências e raízes antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Potências e raízes, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Defina as variáveis e condições do problema.","Aplique o teorema/definição passo a passo.","Verifique o resultado por substituição/caso limite.","log_a(b)=c <=> a^c=b","Verifique domínio: b>0, a>0, a!=1"],
          pitfalls: ["Multiplicar expoentes ao multiplicar potências de mesma base.","Ignorar a restrição do radicando para raízes pares.","Dividir por zero ou esquecer domínio (raiz de negativo em R).","Pular a condição de existência (domínio/divisão por zero).","Confundir condição necessária com suficiente."]})
      ]
    },
    {
      name: "Álgebra",
      lessons: [
        L("Expressões algébricas",
          "Traduzir situações para linguagem algébrica e simplificar expressões.",
          "Aritmética e precedência.",
          "A álgebra permite escrever padrões e relações usando letras no lugar de números.",
          "Variáveis representam valores; termos são produtos de fatores numéricos e literais; coeficiente é o fator numérico. Somar termos semelhantes exige mesma parte literal e mesmo expoente. A tradução de enunciados exige identificar grandezas, escolher símbolos e respeitar a ordem das operações.",
          [
            ["variável", "Símbolo que representa um valor ainda não fixado."],
            ["termo", "Parcela de uma expressão algébrica separada por + ou −."],
            ["coeficiente", "Fator numérico que multiplica a parte literal de um termo."],
            ["termos semelhantes", "Termos com a mesma parte literal e mesmos expoentes."],
            ["tradução algébrica", "Conversão de uma situação em linguagem matemática."]
          ],
          {
            ex: [["3x + 5x", "8x."], ["o dobro de um número mais 7", "2x + 7."]],
            er: ["Somar termos com partes literais diferentes.", "Trocar 'menos que' pela subtração na ordem errada."]
          ,
          derivation: "Por que expressões algébricas funciona assim: A álgebra permite escrever padrões e relações usando letras no lugar de números. Passo a passo do mecanismo: Variáveis representam valores; termos são produtos de fatores numéricos e literais; coeficiente é o fator numérico. Somar termos semelhantes exige mesma parte literal e mesmo expoente. A tradução de enunciados exige identificar grandezas, escolher símbolos e respeitar a ordem das operações. Consequência prática: ao aplicar variável (Símbolo que representa um valor ainda não fixado.), o comportamento fica previsível — por exemplo em `3x + 5x`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Expressões algébricas: `3x + 5x`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de variável (Símbolo que representa um valor ainda não fixado.). Passo 3 (observação): observe a saída/estado. 8x. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Expressões algébricas: `o dobro de um número mais 7`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de termo (Parcela de uma expressão algébrica separada por + ou −.). Passo 3 (observação): observe a saída/estado. 2x + 7. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é variável e como isso aparece em Expressões algébricas?","O que é termo e como isso aparece em Expressões algébricas?","O que é coeficiente e como isso aparece em Expressões algébricas?","O que é termos semelhantes e como isso aparece em Expressões algébricas?","Em Expressões algébricas, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Expressões algébricas com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Expressões algébricas sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a variável em Expressões algébricas."],
          tags: ["matematica","variável","termo","expressões","algébricas"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Expressões algébricas antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Expressões algébricas, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Defina as variáveis e condições do problema.","Aplique o teorema/definição passo a passo.","Verifique o resultado por substituição/caso limite.","log_a(b)=c <=> a^c=b","Verifique domínio: b>0, a>0, a!=1"],
          pitfalls: ["Somar termos com partes literais diferentes.","Trocar 'menos que' pela subtração na ordem errada.","Pular a condição de existência (domínio/divisão por zero).","Confundir condição necessária com suficiente."]}),
        L("Equações lineares e quadráticas",
          "Resolver equações do primeiro e segundo grau e interpretar soluções.",
          "Expressões algébricas.",
          "Resolver uma equação é descobrir quais valores tornam a igualdade verdadeira.",
          "Em equações lineares, isolamos a incógnita usando operações inversas nos dois lados. Equações quadráticas $ax^2+bx+c=0$ podem ser resolvidas por fatoração, completando o quadrado ou pela fórmula de Bhaskara $x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}$. O discriminante $\\Delta=b^2-4ac$ indica a natureza das raízes: duas reais, uma real dupla ou nenhuma real.",
          [
            ["equação", "Igualdade que contém incógnitas."],
            ["raiz", "Valor da incógnita que satisfaz a equação."],
            ["Bhaskara", "Fórmula para resolver equações do segundo grau."],
            ["discriminante", "Valor Δ = b² − 4ac que determina o número de raízes reais."],
            ["equação equivalente", "Equação com o mesmo conjunto solução."]
          ],
          {
            ex: [["2x + 6 = 14", "x = 4."], ["x² − 5x + 6 = 0", "x = 2 ou x = 3."]],
            er: ["Aplicar operação apenas em um lado da equação.", "Esquecer o ± na fórmula de Bhaskara."],
            lab: "Resolva uma equação quadrática e classifique suas raízes pelo discriminante."
          ,
          derivation: "Por que equações lineares e quadráticas funciona assim: Resolver uma equação é descobrir quais valores tornam a igualdade verdadeira. Passo a passo do mecanismo: Em equações lineares, isolamos a incógnita usando operações inversas nos dois lados. Equações quadráticas $ax^2+bx+c=0$ podem ser resolvidas por fatoração, completando o quadrado ou pela fórmula de Bhaskara $x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}$. O discriminante $\\Delta=b^2-4ac$ indica a natureza das raízes: duas reais, uma real dupla ou nenhuma real. Consequência prática: ao aplicar equação (Igualdade que contém incógnitas.), o comportamento fica previsível — por exemplo em `2x + 6 = 14`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Equações lineares e quadráticas: `2x + 6 = 14`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de equação (Igualdade que contém incógnitas.). Passo 3 (observação): observe a saída/estado. x = 4. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Equações lineares e quadráticas: `x² − 5x + 6 = 0`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de raiz (Valor da incógnita que satisfaz a equação.). Passo 3 (observação): observe a saída/estado. x = 2 ou x = 3. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é equação e como isso aparece em Equações lineares e quadráticas?","O que é raiz e como isso aparece em Equações lineares e quadráticas?","O que é Bhaskara e como isso aparece em Equações lineares e quadráticas?","O que é discriminante e como isso aparece em Equações lineares e quadráticas?","Em Equações lineares e quadráticas, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Equações lineares e quadráticas com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Equações lineares e quadráticas sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a equação em Equações lineares e quadráticas."],
          tags: ["matematica","equação","raiz","equações","lineares","quadráticas"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Equações lineares e quadráticas antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Equações lineares e quadráticas, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Defina as variáveis e condições do problema.","Aplique o teorema/definição passo a passo.","Verifique o resultado por substituição/caso limite.","Ax=b","det(A) / posto(A)","Verifique Av=λv","Isole a incógnita passo a passo"],
          pitfalls: ["Aplicar operação apenas em um lado da equação.","Esquecer o ± na fórmula de Bhaskara.","Pular a condição de existência (domínio/divisão por zero).","Confundir condição necessária com suficiente."]}),
        L("Inequações",
          "Resolver desigualdades e representar conjuntos solução.",
          "Equações lineares.",
          "Inequações assemelham-se a igualdades, mas usam desigualdades: em vez de um valor, esperamos um intervalo.",
          "As regras lembram as de equações, com um detalhe crucial: multiplicar ou dividir ambos os lados por número negativo inverte o sinal. Na reta numérica, usamos círculo aberto para < e >, fechado para ≤ e ≥. Sistemas de inequações pedem a interseção dos conjuntos solução.",
          [
            ["inequação", "Expressão com sinal de desigualdade entre dois lados."],
            ["conjunto solução", "Conjunto de valores que satisfazem a inequação."],
            ["inversão do sinal", "Troca de < por > ao multiplicar por número negativo."],
            ["intervalo", "Conjunto de números entre dois extremos."],
            ["interseção", "Parte comum a dois ou mais conjuntos."]
          ],
          {
            ex: [["−2x > 6", "x < −3, invertendo o sinal."], ["x ≥ 2 e x < 5", "Intervalo [2, 5)."]],
            er: ["Esquecer de inverter o sinal ao dividir por negativo.", "Usar colchete em extremo aberto."]
          ,
          derivation: "Por que inequações funciona assim: Inequações assemelham-se a igualdades, mas usam desigualdades: em vez de um valor, esperamos um intervalo. Passo a passo do mecanismo: As regras lembram as de equações, com um detalhe crucial: multiplicar ou dividir ambos os lados por número negativo inverte o sinal. Na reta numérica, usamos círculo aberto para < e >, fechado para ≤ e ≥. Sistemas de inequações pedem a interseção dos conjuntos solução. Consequência prática: ao aplicar inequação (Expressão com sinal de desigualdade entre dois lados.), o comportamento fica previsível — por exemplo em `−2x > 6`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Inequações: `−2x > 6`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de inequação (Expressão com sinal de desigualdade entre dois lados.). Passo 3 (observação): observe a saída/estado. x < −3, invertendo o sinal. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Inequações: `x ≥ 2 e x < 5`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de conjunto solução (Conjunto de valores que satisfazem a inequação.). Passo 3 (observação): observe a saída/estado. Intervalo [2, 5). Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é inequação e como isso aparece em Inequações?","O que é conjunto solução e como isso aparece em Inequações?","O que é inversão do sinal e como isso aparece em Inequações?","O que é intervalo e como isso aparece em Inequações?","Em Inequações, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Inequações com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Inequações sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a inequação em Inequações."],
          tags: ["matematica","inequação","conjunto","inequações"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Inequações antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Inequações, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Defina as variáveis e condições do problema.","Aplique o teorema/definição passo a passo.","Verifique o resultado por substituição/caso limite.","Isole a incógnita passo a passo","Substitua de volta na equação original","Teste caso limite (0,1,-1)"],
          pitfalls: ["Esquecer de inverter o sinal ao dividir por negativo.","Usar colchete em extremo aberto.","Assumir que matriz sem inversa implica sistema sem solução (pode ser indeterminado).","Pular a condição de existência (domínio/divisão por zero).","Confundir condição necessária com suficiente."]}),
        L("Funções e gráficos",
          "Entender a relação de dependência entre grandezas e representá-la graficamente.",
          "Equações e inequações.",
          "Uma função é uma máquina: para cada entrada, produz exatamente uma saída.",
          "O domínio é o conjunto de entradas permitidas; o contradomínio contém as saídas possíveis; a imagem é o conjunto de saídas realmente atingidas. A função afim f(x)=ax+b tem gráfico reta; a quadrática tem gráfico parábola. O teste da linha vertical verifica se uma relação é função.",
          [
            ["função", "Relação que associa a cada elemento do domínio um único elemento do contradomínio."],
            ["domínio", "Conjunto de valores de entrada permitidos."],
            ["imagem", "Conjunto de valores de saída realmente obtidos."],
            ["função afim", "Função da forma f(x) = ax + b, cujo gráfico é uma reta."],
            ["teste da linha vertical", "Critério que verifica se uma curva representa uma função."]
          ],
          {
            ex: [["f(x) = 2x + 3, f(4)", "11."], ["f(x) = x²", "Parábola com vértice na origem."]],
            er: ["Confundir domínio com imagem.", "Achar que toda relação é função."],
            lab: "Construa a tabela de valores de f(x)=x²−1 e esboce o gráfico."
          ,
          derivation: "Por que funções e gráficos funciona assim: Uma função é uma máquina: para cada entrada, produz exatamente uma saída. Passo a passo do mecanismo: O domínio é o conjunto de entradas permitidas; o contradomínio contém as saídas possíveis; a imagem é o conjunto de saídas realmente atingidas. A função afim f(x)=ax+b tem gráfico reta; a quadrática tem gráfico parábola. O teste da linha vertical verifica se uma relação é função. Consequência prática: ao aplicar função (Relação que associa a cada elemento do domínio um único elemento do contradomínio.), o comportamento fica previsível — por exemplo em `f(x) = 2x + 3, f(4)`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Funções e gráficos: `f(x) = 2x + 3, f(4)`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de função (Relação que associa a cada elemento do domínio um único elemento do contradomínio.). Passo 3 (observação): observe a saída/estado. 11. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Funções e gráficos: `f(x) = x²`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de domínio (Conjunto de valores de entrada permitidos.). Passo 3 (observação): observe a saída/estado. Parábola com vértice na origem. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é função e como isso aparece em Funções e gráficos?","O que é domínio e como isso aparece em Funções e gráficos?","O que é imagem e como isso aparece em Funções e gráficos?","O que é função afim e como isso aparece em Funções e gráficos?","Em Funções e gráficos, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Funções e gráficos com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Funções e gráficos sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a função em Funções e gráficos."],
          tags: ["matematica","função","domínio","funções","gráficos"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Funções e gráficos antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Funções e gráficos, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Defina as variáveis e condições do problema.","Aplique o teorema/definição passo a passo.","Verifique o resultado por substituição/caso limite."],
          pitfalls: ["Confundir domínio com imagem.","Achar que toda relação é função.","Pular a condição de existência (domínio/divisão por zero).","Confundir condição necessária com suficiente."]}),
        L("Polinômios e fatoração",
          "Operar e fatorar polinômios, conectando raízes e divisibilidade.",
          "Expressões algébricas e funções.",
          "Fatorar é escrever um polinômio como produto de fatores mais simples.",
          "O grau é o maior expoente. Produtos notáveis aceleram a fatoração: diferença de quadrados, quadrado da soma e da diferença. O teorema do resto liga a divisão por (x-a) ao valor P(a). Se P(a)=0, então (x-a) é fator. A fatoração é a ponte entre equações e gráficos, pois revela as raízes.",
          [
            ["polinômio", "Soma de termos da forma aₙxⁿ com expoentes inteiros não negativos."],
            ["grau", "Maior expoente com coeficiente não nulo."],
            ["produto notável", "Identidade algébrica de uso frequente."],
            ["teorema do resto", "Resultado que liga o resto da divisão por x−a ao valor P(a)."],
            ["fatoração", "Escrita de um polinômio como produto de fatores."]
          ],
          {
            ex: [["x² − 9", "(x−3)(x+3)."], ["P(x) = x² − 1, P(1)", "0, logo x−1 é fator."]],
            er: ["Achar que x² + 9 é diferença de quadrados reais.", "Parar a fatoração antes do fim."]
          ,
          derivation: "Por que polinômios e fatoração funciona assim: Fatorar é escrever um polinômio como produto de fatores mais simples. Passo a passo do mecanismo: O grau é o maior expoente. Produtos notáveis aceleram a fatoração: diferença de quadrados, quadrado da soma e da diferença. O teorema do resto liga a divisão por (x-a) ao valor P(a). Se P(a)=0, então (x-a) é fator. A fatoração é a ponte entre equações e gráficos, pois revela as raízes. Consequência prática: ao aplicar polinômio (Soma de termos da forma aₙxⁿ com expoentes inteiros não negativos.), o comportamento fica previsível — por exemplo em `x² − 9`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Polinômios e fatoração: `x² − 9`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de polinômio (Soma de termos da forma aₙxⁿ com expoentes inteiros não negativos.). Passo 3 (observação): observe a saída/estado. (x−3)(x+3). Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Polinômios e fatoração: `P(x) = x² − 1, P(1)`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de grau (Maior expoente com coeficiente não nulo.). Passo 3 (observação): observe a saída/estado. 0, logo x−1 é fator. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é polinômio e como isso aparece em Polinômios e fatoração?","O que é grau e como isso aparece em Polinômios e fatoração?","O que é produto notável e como isso aparece em Polinômios e fatoração?","O que é teorema do resto e como isso aparece em Polinômios e fatoração?","Em Polinômios e fatoração, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Polinômios e fatoração com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Polinômios e fatoração sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a polinômio em Polinômios e fatoração."],
          tags: ["matematica","polinômio","grau","polinômios","fatoração"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Polinômios e fatoração antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Polinômios e fatoração, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Defina as variáveis e condições do problema.","Aplique o teorema/definição passo a passo.","Verifique o resultado por substituição/caso limite.","Base: n=n0","Hipótese: assume para n","Passo: prove para n+1","log_a(b)=c <=> a^c=b"],
          pitfalls: ["Achar que x² + 9 é diferença de quadrados reais.","Parar a fatoração antes do fim.","Dividir por zero ou esquecer domínio (raiz de negativo em R).","Pular a condição de existência (domínio/divisão por zero).","Confundir condição necessária com suficiente."]})
      ]
    },
    {
      name: "Geometria e trigonometria",
      lessons: [
        L("Geometria plana",
          "Calcular áreas, perímetros e ângulos de figuras planas.",
          "Aritmética e equações.",
          "A geometria plana mede formas que cabem em uma folha de papel.",
          "Triângulos têm soma de ângulos internos igual a 180°. O teorema de Pitágoras liga os lados de triângulos retângulos: $a^2 + b^2 = c^2$. Áreas de retângulo, triângulo, círculo e trapézio têm fórmulas próprias. Comprimentos de arco e áreas de setor conectam círculos a ângulos.",
          [
            ["teorema de Pitágoras", "Relação a² + b² = c² válida em triângulos retângulos."],
            ["soma dos ângulos internos", "180° para qualquer triângulo no plano euclidiano."],
            ["área", "Medida da região ocupada por uma figura."],
            ["perímetro", "Soma dos comprimentos dos lados de uma figura."],
            ["semelhança", "Relação entre figuras com mesma forma e proporção de lados."]
          ],
          {
            ex: [["Triângulo retângulo com catetos 3 e 4", "Hipotenusa 5."], ["Círculo de raio 2", "Área 4π."]],
            er: ["Aplicar Pitágoras em triângulo não retângulo.", "Confundir raio com diâmetro."],
            lab: "Calcule a área de um terreno retangular com um canteiro circular."
          ,
          derivation: "Por que geometria plana funciona assim: A geometria plana mede formas que cabem em uma folha de papel. Passo a passo do mecanismo: Triângulos têm soma de ângulos internos igual a 180°. O teorema de Pitágoras liga os lados de triângulos retângulos: $a^2 + b^2 = c^2$. Áreas de retângulo, triângulo, círculo e trapézio têm fórmulas próprias. Comprimentos de arco e áreas de setor conectam círculos a ângulos. Consequência prática: ao aplicar teorema de Pitágoras (Relação a² + b² = c² válida em triângulos retângulos.), o comportamento fica previsível — por exemplo em `Triângulo retângulo com catetos 3 e 4`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Geometria plana: `Triângulo retângulo com catetos 3 e 4`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de teorema de Pitágoras (Relação a² + b² = c² válida em triângulos retângulos.). Passo 3 (observação): observe a saída/estado. Hipotenusa 5. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Geometria plana: `Círculo de raio 2`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de soma dos ângulos internos (180° para qualquer triângulo no plano euclidiano.). Passo 3 (observação): observe a saída/estado. Área 4π. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é teorema de Pitágoras e como isso aparece em Geometria plana?","O que é soma dos ângulos internos e como isso aparece em Geometria plana?","O que é área e como isso aparece em Geometria plana?","O que é perímetro e como isso aparece em Geometria plana?","Em Geometria plana, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Geometria plana com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Geometria plana sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a teorema de Pitágoras em Geometria plana."],
          tags: ["matematica","teorema","soma","geometria","plana"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Geometria plana antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Geometria plana, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Defina as variáveis e condições do problema.","Aplique o teorema/definição passo a passo.","Verifique o resultado por substituição/caso limite.","∫ f(x) dx = F(x)+C","Verifique derivando o resultado (F'=f)","Base: n=n0","Hipótese: assume para n"],
          pitfalls: ["Aplicar Pitágoras em triângulo não retângulo.","Confundir raio com diâmetro.","Pular a condição de existência (domínio/divisão por zero).","Confundir condição necessária com suficiente."]}),
        L("Geometria espacial",
          "Trabalhar com volumes e áreas de sólidos e com posições de pontos no espaço.",
          "Geometria plana e raízes.",
          "A geometria espacial estende as ideias do plano para três dimensões.",
          "Prisma, pirâmide, cilindro, cone e esfera têm fórmulas de volume e área superficial. O princípio de Cavalieri compara volumes por seções paralelas. Distância entre pontos no espaço generaliza Pitágoras: √(Δx²+Δy²+Δz²). A visualização é mais difícil, então esquemas ajudam muito.",
          [
            ["volume", "Medida do espaço ocupado por um sólido."],
            ["prisma", "Sólido com duas bases paralelas e congruentes."],
            ["pirâmide", "Sólido com uma base poligonal e vértice comum."],
            ["esfera", "Conjunto de pontos a uma distância constante de um centro."],
            ["distância no espaço", "Generalização tridimensional do teorema de Pitágoras."]
          ],
          {
            ex: [["Cubo de aresta 3", "Volume 27."], ["Distância entre (0,0,0) e (1,2,2)", "3."]],
            er: ["Usar área da base em vez de volume.", "Esquecer o fator 1/3 em pirâmides e cones."]
          ,
          derivation: "Por que geometria espacial funciona assim: A geometria espacial estende as ideias do plano para três dimensões. Passo a passo do mecanismo: Prisma, pirâmide, cilindro, cone e esfera têm fórmulas de volume e área superficial. O princípio de Cavalieri compara volumes por seções paralelas. Distância entre pontos no espaço generaliza Pitágoras: √(Δx²+Δy²+Δz²). A visualização é mais difícil, então esquemas ajudam muito. Consequência prática: ao aplicar volume (Medida do espaço ocupado por um sólido.), o comportamento fica previsível — por exemplo em `Cubo de aresta 3`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Geometria espacial: `Cubo de aresta 3`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de volume (Medida do espaço ocupado por um sólido.). Passo 3 (observação): observe a saída/estado. Volume 27. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Geometria espacial: `Distância entre (0,0,0) e (1,2,2)`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de prisma (Sólido com duas bases paralelas e congruentes.). Passo 3 (observação): observe a saída/estado. 3. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é volume e como isso aparece em Geometria espacial?","O que é prisma e como isso aparece em Geometria espacial?","O que é pirâmide e como isso aparece em Geometria espacial?","O que é esfera e como isso aparece em Geometria espacial?","Em Geometria espacial, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Geometria espacial com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Geometria espacial sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a volume em Geometria espacial."],
          tags: ["matematica","volume","prisma","geometria","espacial"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Geometria espacial antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Geometria espacial, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Defina as variáveis e condições do problema.","Aplique o teorema/definição passo a passo.","Verifique o resultado por substituição/caso limite.","∫ f(x) dx = F(x)+C","Verifique derivando o resultado (F'=f)"],
          pitfalls: ["Usar área da base em vez de volume.","Esquecer o fator 1/3 em pirâmides e cones.","Pular a condição de existência (domínio/divisão por zero).","Confundir condição necessária com suficiente."]}),
        L("Trigonometria",
          "Entender seno, cosseno e tangente e aplicá-los em triângulos e ciclo unitário.",
          "Geometria plana e semelhança.",
          "Trigonometria relaciona ângulos e comprimentos, permitindo medir o que não se alcança diretamente.",
          "Em triângulo retângulo, seno é cateto oposto sobre hipotenusa, cosseno é cateto adjacente sobre hipotenusa e tangente é a razão entre eles. No ciclo unitário, essas razões viram coordenadas. A identidade fundamental $\\sin^2\\theta + \\cos^2\\theta = 1$ é a versão trigonométrica de Pitágoras. Ângulos podem ser medidos em graus ou radianos.",
          [
            ["seno", "Razão entre cateto oposto e hipotenusa."],
            ["cosseno", "Razão entre cateto adjacente e hipotenusa."],
            ["tangente", "Razão entre seno e cosseno."],
            ["ciclo unitário", "Círculo de raio 1 usado para definir funções trigonométricas."],
            ["radiano", "Unidade de medida de ângulo baseada no raio do círculo."]
          ],
          {
            ex: [["sen 30°", "1/2."], ["sen²θ + cos²θ", "1."]],
            er: ["Inverter adjacente e oposto.", "Misturar graus e radians na calculadora."],
            lab: "Meça a altura de um objeto usando tangente e uma distância conhecida."
          ,
          derivation: "Por que trigonometria funciona assim: Trigonometria relaciona ângulos e comprimentos, permitindo medir o que não se alcança diretamente. Passo a passo do mecanismo: Em triângulo retângulo, seno é cateto oposto sobre hipotenusa, cosseno é cateto adjacente sobre hipotenusa e tangente é a razão entre eles. No ciclo unitário, essas razões viram coordenadas. A identidade fundamental $\\sin^2\\theta + \\cos^2\\theta = 1$ é a versão trigonométrica de Pitágoras. Ângulos podem ser medidos em graus ou radianos. Consequência prática: ao aplicar seno (Razão entre cateto oposto e hipotenusa.), o comportamento fica previsível — por exemplo em `sen 30°`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Trigonometria: `sen 30°`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de seno (Razão entre cateto oposto e hipotenusa.). Passo 3 (observação): observe a saída/estado. 1/2. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Trigonometria: `sen²θ + cos²θ`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de cosseno (Razão entre cateto adjacente e hipotenusa.). Passo 3 (observação): observe a saída/estado. 1. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é seno e como isso aparece em Trigonometria?","O que é cosseno e como isso aparece em Trigonometria?","O que é tangente e como isso aparece em Trigonometria?","O que é ciclo unitário e como isso aparece em Trigonometria?","Em Trigonometria, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Trigonometria com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Trigonometria sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a seno em Trigonometria."],
          tags: ["matematica","seno","cosseno","trigonometria"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Trigonometria antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Trigonometria, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Defina as variáveis e condições do problema.","Aplique o teorema/definição passo a passo.","Verifique o resultado por substituição/caso limite.","sen^2+cos^2=1","Verifique em ângulos notáveis (0,30,45,60,90)"],
          pitfalls: ["Inverter adjacente e oposto.","Misturar graus e radians na calculadora.","Pular a condição de existência (domínio/divisão por zero).","Confundir condição necessária com suficiente."]}),
        L("Vetores no plano e no espaço",
          "Representar e operar vetores, entendendo magnitude e direção.",
          "Geometria espacial e trigonometria.",
          "Vetores descrevem grandezas que têm tamanho e direção, como deslocamento e velocidade.",
          "Um vetor pode ser escrito por componentes. Soma e subtração operam componente a componente; produto por escalar multiplica cada componente. O produto escalar mede alinhamento e é zero quando os vetores são perpendiculares. O produto vetorial no espaço gera um vetor perpendicular ao plano definido por dois vetores.",
          [
            ["vetor", "Grandeza com magnitude e direção."],
            ["componente", "Coordenada de um vetor em um dos eixos."],
            ["módulo", "Comprimento ou magnitude de um vetor."],
            ["produto escalar", "Operação que resulta em um escalar e mede alinhamento."],
            ["vetor unitário", "Vetor de módulo igual a 1."]
          ],
          {
            ex: [["(1,2) + (3,−1)", "(4,1)."], ["Produto escalar de (1,0) e (0,1)", "0, são perpendiculares."]],
            er: ["Confundir vetor com ponto.", "Esquecer de normalizar ao buscar vetor unitário."]
          ,
          derivation: "Por que vetores no plano e no espaço funciona assim: Vetores descrevem grandezas que têm tamanho e direção, como deslocamento e velocidade. Passo a passo do mecanismo: Um vetor pode ser escrito por componentes. Soma e subtração operam componente a componente; produto por escalar multiplica cada componente. O produto escalar mede alinhamento e é zero quando os vetores são perpendiculares. O produto vetorial no espaço gera um vetor perpendicular ao plano definido por dois vetores. Consequência prática: ao aplicar vetor (Grandeza com magnitude e direção.), o comportamento fica previsível — por exemplo em `(1,2) + (3,−1)`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Vetores no plano e no espaço: `(1,2) + (3,−1)`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de vetor (Grandeza com magnitude e direção.). Passo 3 (observação): observe a saída/estado. (4,1). Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Vetores no plano e no espaço: `Produto escalar de (1,0) e (0,1)`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de componente (Coordenada de um vetor em um dos eixos.). Passo 3 (observação): observe a saída/estado. 0, são perpendiculares. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é vetor e como isso aparece em Vetores no plano e no espaço?","O que é componente e como isso aparece em Vetores no plano e no espaço?","O que é módulo e como isso aparece em Vetores no plano e no espaço?","O que é produto escalar e como isso aparece em Vetores no plano e no espaço?","Em Vetores no plano e no espaço, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Vetores no plano e no espaço com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Vetores no plano e no espaço sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a vetor em Vetores no plano e no espaço."],
          tags: ["matematica","vetor","componente","vetores","plano","espaço"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Vetores no plano e no espaço antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Vetores no plano e no espaço, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Defina as variáveis e condições do problema.","Aplique o teorema/definição passo a passo.","Verifique o resultado por substituição/caso limite.","Ax=b","det(A) / posto(A)","Verifique Av=λv"],
          pitfalls: ["Confundir vetor com ponto.","Esquecer de normalizar ao buscar vetor unitário.","Pular a condição de existência (domínio/divisão por zero).","Confundir condição necessária com suficiente."]}),
        L("Geometria analítica",
          "Descrever retas, círculos e distâncias por meio de coordenadas.",
          "Funções e vetores.",
          "A geometria analítica traduz formas em equações, permitindo resolver problemas com álgebra.",
          "A distância entre dois pontos vem de Pitágoras. A equação da reta pode ser explícita y=mx+b, onde m é a inclinação, ou geral Ax+By+C=0. Retas paralelas têm mesma inclinação; perpendiculares têm inclinações cujo produto é −1. O círculo de centro (a,b) e raio r satisfaz (x−a)²+(y−b)²=r².",
          [
            ["inclinação", "Coeficiente angular m da reta, razão entre variações de y e x."],
            ["equação explícita da reta", "Forma y = mx + b."],
            ["distância entre pontos", "Comprimento do segmento ligando dois pontos."],
            ["ponto médio", "Ponto equidistante de dois pontos dados."],
            ["equação do círculo", "Relação (x−a)² + (y−b)² = r²."]
          ],
          {
            ex: [["Reta por (0,1) com inclinação 2", "y = 2x + 1."], ["Distância entre (0,0) e (3,4)", "5."]],
            er: ["Trocar a ordem na fórmula da inclinação.", "Esquecer o sinal do termo independente."]
          ,
          derivation: "Por que geometria analítica funciona assim: A geometria analítica traduz formas em equações, permitindo resolver problemas com álgebra. Passo a passo do mecanismo: A distância entre dois pontos vem de Pitágoras. A equação da reta pode ser explícita y=mx+b, onde m é a inclinação, ou geral Ax+By+C=0. Retas paralelas têm mesma inclinação; perpendiculares têm inclinações cujo produto é −1. O círculo de centro (a,b) e raio r satisfaz (x−a)²+(y−b)²=r². Consequência prática: ao aplicar inclinação (Coeficiente angular m da reta, razão entre variações de y e x.), o comportamento fica previsível — por exemplo em `Reta por (0,1) com inclinação 2`, o resultado segue direto dessa regra e você consegue verificar de forma concreta.",
          workedExamples: ["Exemplo 1 — Geometria analítica: `Reta por (0,1) com inclinação 2`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de inclinação (Coeficiente angular m da reta, razão entre variações de y e x.). Passo 3 (observação): observe a saída/estado. y = 2x + 1. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial.","Exemplo 2 — Geometria analítica: `Distância entre (0,0) e (3,4)`. Passo 1 (estado inicial): identifique as variáveis/entradas. Passo 2 (aplicação): aplique a regra de equação explícita da reta (Forma y = mx + b.). Passo 3 (observação): observe a saída/estado. 5. Verificação: compare com o esperado; se divergir, confira premissas, limites e condição inicial."],
          recallQuestions: ["O que é inclinação e como isso aparece em Geometria analítica?","O que é equação explícita da reta e como isso aparece em Geometria analítica?","O que é distância entre pontos e como isso aparece em Geometria analítica?","O que é ponto médio e como isso aparece em Geometria analítica?","Em Geometria analítica, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Geometria analítica com minhas palavras e dou um exemplo correto.","Resolvo um exercício de Geometria analítica sem consulta e verifico o resultado.","Identifico e corrijo um erro típico relacionado a inclinação em Geometria analítica."],
          tags: ["matematica","inclinação","equação","geometria","analítica"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Geometria analítica antes de ler a teoria toda (ação primeiro).","Use bloco de 15 min: leia → faça 1 exemplo → anote o que mudou.","Se travar em Geometria analítica, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["Defina as variáveis e condições do problema.","Aplique o teorema/definição passo a passo.","Verifique o resultado por substituição/caso limite.","Isole a incógnita passo a passo","Substitua de volta na equação original","Teste caso limite (0,1,-1)","log_a(b)=c <=> a^c=b"],
          pitfalls: ["Trocar a ordem na fórmula da inclinação.","Esquecer o sinal do termo independente.","Pular a condição de existência (domínio/divisão por zero).","Confundir condição necessária com suficiente."]})
      ]
    }
  ]
};
