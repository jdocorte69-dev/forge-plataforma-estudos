/* ============================================================
   FORGE — data-c.js — Trilha C
   ============================================================ */

CURRICULUM.c = {
  name: "C",
  icon: "Ｃ",
  modules: [
    {
      name: "Fundamentos da linguagem C",
      lessons: [
        L("Tipos, variáveis e operadores",
          "Declarar dados corretamente e entender como o compilador os representa.",
          "Nenhum. Noções de lógica ajudam.",
          "Variáveis são caixas nomeadas na memória; o tipo define o tamanho da caixa e o que se pode guardar nela.",
          "C é uma linguagem de tipagem estática: todo dado tem um tipo conhecido em tempo de compilação. int, char, float e double ocupam quantidades diferentes de memória. A declaração reserva espaço; a inicialização coloca um valor. Operadores aritméticos, relacionais e lógicos formam expressões, e conversões implícitas entre tipos podem gerar resultados surpreendentes.",
          [
            ["tipo", "Classificação de um dado que define tamanho e operações permitidas."],
            ["declaração", "Comando que reserva espaço para uma variável com determinado tipo."],
            ["inicialização", "Atribuição de um valor inicial no momento da declaração."],
            ["operador aritmético", "Símbolo como +, -, * e / que realiza cálculo."],
            ["conversão implícita", "Transformação automática de um tipo em outro feita pelo compilador."]
          ],
          {
            ex: [["int idade = 20;", "Declara e inicializa uma variável inteira."], ["double media = (a + b) / 2.0;", "Evita divisão inteira usando 2.0."]],
            er: ["Usar %d para imprimir double.", "Esperar que 5/2 resulte em 2.5 sem conversão para ponto flutuante."],
            lab: "No editor C, declare variáveis de tipos diferentes e observe os avisos do compilador.",
          derivation: "Por que isso funciona assim: C é uma linguagem de tipagem estática, então o compilador precisa conhecer o tipo de cada dado no momento da compilação. O tipo determina o tamanho reservado em memória (por exemplo, `int` e `double` ocupam espaços diferentes) e quais operações fazem sentido sobre aquele valor. A declaração reserva esse espaço; a inicialização define o primeiro valor válido. Em expressões, operadores aritméticos, relacionais e lógicos seguem as regras do tipo, e conversões implícitas podem mudar o resultado (ex.: divisão inteira vs. ponto flutuante). Consequência prática: quando você escolhe o tipo correto e confere o formato de E/S, o comportamento fica previsível — por exemplo, `int idade = 20;` reserva e interpreta bytes como inteiro, e `double media = (a + b) / 2.0;` força cálculo em ponto flutuante.",
          workedExamples: ["Exemplo 1 — Tipos, variáveis e operadores: `int idade = 20;`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de tipo (Classificação de um dado que define tamanho e operações permitidas.). Passo 3 (observação): observe a saída/estado resultante. Declara e inicializa uma variável inteira. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial.", "Exemplo 2 — Tipos, variáveis e operadores: `double media = (a + b) / 2.0;`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de declaração (Comando que reserva espaço para uma variável com determinado tipo.). Passo 3 (observação): observe a saída/estado resultante. Evita divisão inteira usando 2.0. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial."],
          recallQuestions: ["O que é tipo e como isso aparece em Tipos, variáveis e operadores?", "O que é declaração e como isso aparece em Tipos, variáveis e operadores?", "O que é inicialização e como isso aparece em Tipos, variáveis e operadores?", "O que é operador aritmético e como isso aparece em Tipos, variáveis e operadores?", "Em Tipos, variáveis e operadores, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Tipos, variáveis e operadores com minhas palavras e dou um exemplo correto.", "Resolvo um exercício de Tipos, variáveis e operadores sem consulta e verifico o resultado.", "Identifico e corrijo um bug típico relacionado a tipo em Tipos, variáveis e operadores."],
          tags: ["C", "programacao-c", "tipo", "declaração", "tipos", "variáveis"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Tipos, variáveis e operadores antes de ler a teoria toda (ação primeiro).", "Use bloco de 15 min: leia → rode 1 exemplo → anote o que mudou.", "Se travar em Tipos, variáveis e operadores, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["printf(\"x=%d\\n\", x);", "scanf(\"%d\", &x);", "sizeof(int)", "int x = 10;", "double y = (double)5 / 2;", "if (x == 10) { /* ... */ }", "gcc -Wall -Wextra -std=c17 main.c -o app"],
          pitfalls: ["Usar %d para imprimir double (use %f) ou %f para imprimir int.", "Esperar que 5/2 resulte em 2.5 sem conversão para ponto flutuante.", "Confundir assignment (=) com comparação (==) em condicionais.", "Esquecer o & no scanf para variáveis escalares.", "Usar variável não inicializada (valor lixo).", "Estourar o intervalo do tipo (overflow) sem perceber."]
          }),
        L("Controle de fluxo",
          "Controlar a ordem de execução com condicionais e repetições.",
          "Operadores relacionais e lógicos.",
          "Programas raramente são retas: eles decidem e repetem.",
          "if e switch implementam decisões; while, do-while e for implementam repetição. A condição é uma expressão que vira verdadeiro ou falso. Atenção ao uso de = no lugar de ==, erro clássico que atribui em vez de comparar. break interrompe o laço; continue pula para a próxima iteração.",
          [
            ["condicional", "Estrutura que executa um bloco apenas se uma condição for verdadeira."],
            ["switch", "Estrutura que seleciona um caso entre várias opções."],
            ["laço for", "Repetição com inicialização, condição e atualização em uma linha."],
            ["break", "Comando que interrompe imediatamente o laço ou switch atual."],
            ["== vs =", "Comparação de igualdade versus atribuição de valor."]
          ],
          {
            ex: [["if (x == 10)", "Testa se x é igual a 10."], ["for (int i = 0; i < 10; i++)", "Repete dez vezes com i de 0 a 9."]],
            er: ["Escrever if (x = 5) por engano.", "Laços sem condição de parada clara."],
            lab: "Escreva um programa que some os números de 1 a 100 com um laço for.",
          derivation: "Por que controle de fluxo funciona assim: Programas raramente são retas: eles decidem e repetem. Passo a passo do mecanismo: if e switch implementam decisões; while, do-while e for implementam repetição. A condição é uma expressão que vira verdadeiro ou falso. Atenção ao uso de = no lugar de ==, erro clássico que atribui em vez de comparar. break interrompe o laço; continue pula para a próxima iteração. Consequência prática: ao aplicar condicional (Estrutura que executa um bloco apenas se uma condição for verdadeira.), o comportamento fica previsível — por exemplo em `if (x == 10)`, o resultado segue direto dessa regra e você consegue verificar no compilador/execução.",
          workedExamples: ["Exemplo 1 — Controle de fluxo: `if (x == 10)`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de condicional (Estrutura que executa um bloco apenas se uma condição for verdadeira.). Passo 3 (observação): observe a saída/estado resultante. Testa se x é igual a 10. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial.", "Exemplo 2 — Controle de fluxo: `for (int i = 0; i < 10; i++)`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de switch (Estrutura que seleciona um caso entre várias opções.). Passo 3 (observação): observe a saída/estado resultante. Repete dez vezes com i de 0 a 9. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial."],
          recallQuestions: ["O que é condicional e como isso aparece em Controle de fluxo?", "O que é switch e como isso aparece em Controle de fluxo?", "O que é laço for e como isso aparece em Controle de fluxo?", "O que é break e como isso aparece em Controle de fluxo?", "Em Controle de fluxo, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Controle de fluxo com minhas palavras e dou um exemplo correto.", "Resolvo um exercício de Controle de fluxo sem consulta e verifico o resultado.", "Identifico e corrijo um bug típico relacionado a condicional em Controle de fluxo."],
          tags: ["C", "programacao-c", "condicional", "switch", "controle", "fluxo"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Controle de fluxo antes de ler a teoria toda (ação primeiro).", "Use bloco de 15 min: leia → rode 1 exemplo → anote o que mudou.", "Se travar em Controle de fluxo, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["printf(\"x=%d\\n\", x);", "scanf(\"%d\", &x);", "man 3 printf", "gcc -g -O0 -fsanitize=address,undefined main.c -o app", "gdb ./app", "valgrind --leak-check=full ./app", "x |= (1u<<k); /* set bit */"],
          pitfalls: ["Escrever if (x = 5) por engano.", "Laços sem condição de parada clara.", "Ignorar warnings (-Wall -Wextra).", "Confundir = (atribuição) com == (comparação)."]
          }),
        L("Funções e escopo",
          "Dividir programas em funções reutilizáveis e entender visibilidade de variáveis.",
          "Declaração de variáveis e controle de fluxo.",
          "Funções são blocos nomeados que recebem entrada, fazem um trabalho e devolvem um resultado.",
          "Uma função tem nome, tipo de retorno, parâmetros e corpo. Protótipos avisam o compilador antes do uso. Variáveis locais existem apenas dentro da função; variáveis globais são visíveis em todo o arquivo, mas dificultam o raciocínio. Passagem por valor copia o argumento, então a função não altera a variável original.",
          [
            ["função", "Bloco de código reutilizável com nome, parâmetros e retorno."],
            ["protótipo", "Declaração prévia da assinatura de uma função."],
            ["parâmetro", "Variável declarada na definição da função para receber argumentos."],
            ["escopo", "Região do programa onde um identificador é visível."],
            ["passagem por valor", "Mecanismo que copia o valor do argumento para o parâmetro."]
          ],
          {
            ex: [["int soma(int a, int b) { return a+b; }", "Define uma função que retorna a soma de dois inteiros."], ["void imprimir(void)", "Função sem parâmetros e sem valor de retorno."]],
            er: ["Esperar alterar o argumento original em passagem por valor.", "Usar funções antes de declarar ou definir o protótipo."],
          derivation: "Por que funções e escopo funciona assim: Funções são blocos nomeados que recebem entrada, fazem um trabalho e devolvem um resultado. Passo a passo do mecanismo: Uma função tem nome, tipo de retorno, parâmetros e corpo. Protótipos avisam o compilador antes do uso. Variáveis locais existem apenas dentro da função; variáveis globais são visíveis em todo o arquivo, mas dificultam o raciocínio. Passagem por valor copia o argumento, então a função não altera a variável original. Consequência prática: ao aplicar função (Bloco de código reutilizável com nome, parâmetros e retorno.), o comportamento fica previsível — por exemplo em `int soma(int a, int b) { return a+b; }`, o resultado segue direto dessa regra e você consegue verificar no compilador/execução.",
          workedExamples: ["Exemplo 1 — Funções e escopo: `int soma(int a, int b) { return a+b; }`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de função (Bloco de código reutilizável com nome, parâmetros e retorno.). Passo 3 (observação): observe a saída/estado resultante. Define uma função que retorna a soma de dois inteiros. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial.", "Exemplo 2 — Funções e escopo: `void imprimir(void)`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de protótipo (Declaração prévia da assinatura de uma função.). Passo 3 (observação): observe a saída/estado resultante. Função sem parâmetros e sem valor de retorno. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial."],
          recallQuestions: ["O que é função e como isso aparece em Funções e escopo?", "O que é protótipo e como isso aparece em Funções e escopo?", "O que é parâmetro e como isso aparece em Funções e escopo?", "O que é escopo e como isso aparece em Funções e escopo?", "Em Funções e escopo, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Funções e escopo com minhas palavras e dou um exemplo correto.", "Resolvo um exercício de Funções e escopo sem consulta e verifico o resultado.", "Identifico e corrijo um bug típico relacionado a função em Funções e escopo."],
          tags: ["C", "programacao-c", "função", "protótipo", "funções", "escopo"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Funções e escopo antes de ler a teoria toda (ação primeiro).", "Use bloco de 15 min: leia → rode 1 exemplo → anote o que mudou.", "Se travar em Funções e escopo, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["printf(\"x=%d\\n\", x);", "scanf(\"%d\", &x);", "man 3 printf", "FILE *f=fopen(\"a.txt\",\"r\");", "if(!f){perror(\"fopen\");return 1;}", "fclose(f);", "gcc -Wall -Wextra -std=c17 main.c -o app"],
          pitfalls: ["Esperar alterar o argumento original em passagem por valor.", "Usar funções antes de declarar ou definir o protótipo.", "Não checar NULL de fopen nem fechar arquivo (vazamento de recurso).", "Cast escondendo perda de dados ou violando alinhamento/aliasing.", "Ignorar warnings (-Wall -Wextra)."]
          }),
        L("Arrays e strings",
          "Trabalhar com sequências de valores e texto em C.",
          "Laços e funções.",
          "Arrays agrupam elementos do mesmo tipo em posições consecutivas de memória.",
          "O índice começa em zero e não é verificado automaticamente: acessar fora dos limites causa comportamento indefinido. Strings C são arrays de char terminados pelo caractere nulo '\\0'. Funções como strcpy e gets são perigosas por não conhecerem o tamanho do destino; prefira fgets e snprintf.",
          [
            ["array", "Sequência de elementos do mesmo tipo armazenados consecutivamente."],
            ["índice", "Posição de um elemento no array, começando em zero."],
            ["string C", "Array de caracteres terminado pelo caractere nulo."],
            ["caractere nulo", "Valor '\\0' que marca o fim de uma string em C."],
            ["comportamento indefinido", "Situação em que o padrão C não impõe comportamento, podendo falhar de qualquer forma."]
          ],
          {
            ex: [["int v[5] = {1,2,3,4,5};", "Declara um array de cinco inteiros."], ["char nome[50]; fgets(nome, 50, stdin);", "Lê uma linha com limite de tamanho."]],
            er: ["Usar gets.", "Esquecer espaço para o '\\0' ao dimensionar um array de char."],
            lab: "Escreva uma função que conte caracteres de uma string sem usar strlen.",
          derivation: "Por que arrays e strings funciona assim: Arrays agrupam elementos do mesmo tipo em posições consecutivas de memória. Passo a passo do mecanismo: O índice começa em zero e não é verificado automaticamente: acessar fora dos limites causa comportamento indefinido. Strings C são arrays de char terminados pelo caractere nulo '\\0'. Funções como strcpy e gets são perigosas por não conhecerem o tamanho do destino; prefira fgets e snprintf. Consequência prática: ao aplicar array (Sequência de elementos do mesmo tipo armazenados consecutivamente.), o comportamento fica previsível — por exemplo em `int v[5] = {1,2,3,4,5};`, o resultado segue direto dessa regra e você consegue verificar no compilador/execução.",
          workedExamples: ["Exemplo 1 — Arrays e strings: `int v[5] = {1,2,3,4,5};`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de array (Sequência de elementos do mesmo tipo armazenados consecutivamente.). Passo 3 (observação): observe a saída/estado resultante. Declara um array de cinco inteiros. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial.", "Exemplo 2 — Arrays e strings: `char nome[50]; fgets(nome, 50, stdin);`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de índice (Posição de um elemento no array, começando em zero.). Passo 3 (observação): observe a saída/estado resultante. Lê uma linha com limite de tamanho. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial."],
          recallQuestions: ["O que é array e como isso aparece em Arrays e strings?", "O que é índice e como isso aparece em Arrays e strings?", "O que é string C e como isso aparece em Arrays e strings?", "O que é caractere nulo e como isso aparece em Arrays e strings?", "Em Arrays e strings, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Arrays e strings com minhas palavras e dou um exemplo correto.", "Resolvo um exercício de Arrays e strings sem consulta e verifico o resultado.", "Identifico e corrijo um bug típico relacionado a array em Arrays e strings."],
          tags: ["C", "programacao-c", "array", "índice", "arrays", "strings"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Arrays e strings antes de ler a teoria toda (ação primeiro).", "Use bloco de 15 min: leia → rode 1 exemplo → anote o que mudou.", "Se travar em Arrays e strings, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["printf(\"x=%d\\n\", x);", "scanf(\"%d\", &x);", "man 3 printf", "size_t n=strlen(s);", "snprintf(buf,sizeof buf,\"%s\",s);", "man 3 string", "x |= (1u<<k); /* set bit */"],
          pitfalls: ["Usar gets.", "Esquecer espaço para o '\\0' ao dimensionar um array de char.", "Buffer overflow / faltar terminador \\0: usar snprintf/strnlen, nunca gets.", "Off-by-one / acesso fora dos limites; C não checa bounds.", "Não checar retorno de scanf/fgets; aceitar entrada malformada."]
          })
      ]
    },
    {
      name: "Ponteiros e memória",
      lessons: [
        L("Ponteiros e indireção",
          "Entender endereços de memória e acesso indireto a valores.",
          "Variáveis e tipos.",
          "Um ponteiro guarda o endereço de outro objeto, como um cartão com o endereço de uma casa.",
          "O operador & obtém o endereço de uma variável; o operador * acessa o valor apontado. int *p declara p como ponteiro para int. Ponteiros permitem passar argumentos por referência, percorrer arrays e construir estruturas dinâmicas. Um ponteiro não inicializado aponta para um endereço aleatório e nunca deve ser usado.",
          [
            ["ponteiro", "Variável que armazena o endereço de memória de outro objeto."],
            ["operador &", "Operador unário que retorna o endereço de uma variável."],
            ["operador *", "Operador unário que acessa o valor no endereço apontado."],
            ["indireção", "Acesso a um valor por meio de um ponteiro."],
            ["ponteiro nulo", "Ponteiro que não aponta para nenhum objeto válido."]
          ],
          {
            ex: [["int x = 5; int *p = &x;", "p guarda o endereço de x."], ["*p = 10;", "Altera o valor de x por meio do ponteiro."]],
            er: ["Desreferenciar ponteiro não inicializado.", "Confundir o endereço do ponteiro com o endereço apontado."],
            lab: "No simulador, declare uma variável, seu endereço e altere o valor via ponteiro.",
          derivation: "Por que ponteiros e indireção funciona assim: Um ponteiro guarda o endereço de outro objeto, como um cartão com o endereço de uma casa. Passo a passo do mecanismo: O operador & obtém o endereço de uma variável; o operador * acessa o valor apontado. int *p declara p como ponteiro para int. Ponteiros permitem passar argumentos por referência, percorrer arrays e construir estruturas dinâmicas. Um ponteiro não inicializado aponta para um endereço aleatório e nunca deve ser usado. Consequência prática: ao aplicar ponteiro (Variável que armazena o endereço de memória de outro objeto.), o comportamento fica previsível — por exemplo em `int x = 5; int *p = &x;`, o resultado segue direto dessa regra e você consegue verificar no compilador/execução.",
          workedExamples: ["Exemplo 1 — Ponteiros e indireção: `int x = 5; int *p = &x;`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de ponteiro (Variável que armazena o endereço de memória de outro objeto.). Passo 3 (observação): observe a saída/estado resultante. p guarda o endereço de x. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial.", "Exemplo 2 — Ponteiros e indireção: `*p = 10;`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de operador & (Operador unário que retorna o endereço de uma variável.). Passo 3 (observação): observe a saída/estado resultante. Altera o valor de x por meio do ponteiro. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial."],
          recallQuestions: ["O que é ponteiro e como isso aparece em Ponteiros e indireção?", "O que é operador & e como isso aparece em Ponteiros e indireção?", "O que é operador * e como isso aparece em Ponteiros e indireção?", "O que é indireção e como isso aparece em Ponteiros e indireção?", "Em Ponteiros e indireção, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Ponteiros e indireção com minhas palavras e dou um exemplo correto.", "Resolvo um exercício de Ponteiros e indireção sem consulta e verifico o resultado.", "Identifico e corrijo um bug típico relacionado a ponteiro em Ponteiros e indireção."],
          tags: ["C", "programacao-c", "ponteiro", "operador", "ponteiros", "indireção"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Ponteiros e indireção antes de ler a teoria toda (ação primeiro).", "Use bloco de 15 min: leia → rode 1 exemplo → anote o que mudou.", "Se travar em Ponteiros e indireção, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["printf(\"x=%d\\n\", x);", "scanf(\"%d\", &x);", "man 3 printf", "int *p = &x;", "*p = 10;", "printf(\"%p\",(void*)p);", "p = malloc(n*sizeof *p);"],
          pitfalls: ["Desreferenciar ponteiro não inicializado.", "Confundir o endereço do ponteiro com o endereço apontado.", "Desreferenciar ponteiro NULL/não inicializado causa undefined behavior.", "Vazamento (sem free), double-free ou use-after-free corrompe memória.", "Buffer overflow / faltar terminador \\0: usar snprintf/strnlen, nunca gets."]
          }),
        L("Alocação dinâmica",
          "Reservar e liberar memória em tempo de execução com segurança.",
          "Ponteiros.",
          "Às vezes não sabemos quantos elementos precisaremos até o programa estar rodando.",
          "malloc reserva um bloco de memória no heap e retorna um ponteiro genérico, ou NULL se falhar. calloc além de alocar zera o bloco; realloc redimensiona. Toda alocação bem-sucedida deve ser liberada com free. Esquecer free causa vazamento; usar memória após free causa uso inválido. Verificar o retorno é obrigatório.",
          [
            ["heap", "Região de memória usada para alocação dinâmica em tempo de execução."],
            ["malloc", "Função que aloca um bloco de memória e retorna seu endereço."],
            ["calloc", "Função que aloca e inicializa todos os bytes com zero."],
            ["realloc", "Função que altera o tamanho de uma alocação existente."],
            ["free", "Função que devolve ao sistema uma memória previamente alocada."]
          ],
          {
            ex: [["int *v = malloc(n * sizeof(int));", "Aloca espaço para n inteiros."], ["if (!v) return 1;", "Verifica se a alocação falhou."]],
            er: ["Não verificar retorno de malloc.", "Chamar free duas vezes no mesmo ponteiro."],
            lab: "Aloque um array de 10 inteiros, preencha, libere e explique cada linha.",
          derivation: "Por que alocação dinâmica funciona assim: Às vezes não sabemos quantos elementos precisaremos até o programa estar rodando. Passo a passo do mecanismo: malloc reserva um bloco de memória no heap e retorna um ponteiro genérico, ou NULL se falhar. calloc além de alocar zera o bloco; realloc redimensiona. Toda alocação bem-sucedida deve ser liberada com free. Esquecer free causa vazamento; usar memória após free causa uso inválido. Verificar o retorno é obrigatório. Consequência prática: ao aplicar heap (Região de memória usada para alocação dinâmica em tempo de execução.), o comportamento fica previsível — por exemplo em `int *v = malloc(n * sizeof(int));`, o resultado segue direto dessa regra e você consegue verificar no compilador/execução.",
          workedExamples: ["Exemplo 1 — Alocação dinâmica: `int *v = malloc(n * sizeof(int));`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de heap (Região de memória usada para alocação dinâmica em tempo de execução.). Passo 3 (observação): observe a saída/estado resultante. Aloca espaço para n inteiros. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial.", "Exemplo 2 — Alocação dinâmica: `if (!v) return 1;`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de malloc (Função que aloca um bloco de memória e retorna seu endereço.). Passo 3 (observação): observe a saída/estado resultante. Verifica se a alocação falhou. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial."],
          recallQuestions: ["O que é heap e como isso aparece em Alocação dinâmica?", "O que é malloc e como isso aparece em Alocação dinâmica?", "O que é calloc e como isso aparece em Alocação dinâmica?", "O que é realloc e como isso aparece em Alocação dinâmica?", "Em Alocação dinâmica, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Alocação dinâmica com minhas palavras e dou um exemplo correto.", "Resolvo um exercício de Alocação dinâmica sem consulta e verifico o resultado.", "Identifico e corrijo um bug típico relacionado a heap em Alocação dinâmica."],
          tags: ["C", "programacao-c", "heap", "malloc", "alocação", "dinâmica"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Alocação dinâmica antes de ler a teoria toda (ação primeiro).", "Use bloco de 15 min: leia → rode 1 exemplo → anote o que mudou.", "Se travar em Alocação dinâmica, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["printf(\"x=%d\\n\", x);", "scanf(\"%d\", &x);", "man 3 printf", "int *p = &x;", "*p = 10;", "printf(\"%p\",(void*)p);", "p = malloc(n*sizeof *p);"],
          pitfalls: ["Não verificar retorno de malloc.", "Chamar free duas vezes no mesmo ponteiro.", "Desreferenciar ponteiro NULL/não inicializado causa undefined behavior.", "Vazamento (sem free), double-free ou use-after-free corrompe memória.", "Ignorar warnings (-Wall -Wextra)."]
          }),
        L("Structs, typedef e enum",
          "Modelar dados compostos e criar tipos com nomes significativos.",
          "Ponteiros e arrays.",
          "Tipos básicos não bastam para representar conceitos do mundo real como um aluno ou um ponto.",
          "struct agrupa campos de tipos diferentes em um único tipo. typedef cria um apelido para um tipo, melhorando a legibilidade. enum define um conjunto de constantes nomeadas, útil para estados e categorias. O acesso aos campos usa o ponto para estruturas e a seta -> para ponteiros para estruturas.",
          [
            ["struct", "Tipo composto que agrupa campos de diferentes tipos."],
            ["typedef", "Palavra-chave que cria um nome alternativo para um tipo."],
            ["enum", "Tipo que define um conjunto de constantes inteiras nomeadas."],
            ["campo", "Componente nomeado de uma estrutura."],
            ["operador ->", "Acesso a um campo por meio de um ponteiro para estrutura."]
          ],
          {
            ex: [["typedef struct { int x; int y; } Ponto;", "Cria o tipo Ponto com duas coordenadas."], ["Ponto p; p.x = 3;", "Acessa um campo da estrutura."]],
            er: ["Esquecer de alocar a estrutura quando se usa ponteiro.", "Confiar no alinhamento dos campos sem entender o tamanho final."],
          derivation: "Por que structs, typedef e enum funciona assim: Tipos básicos não bastam para representar conceitos do mundo real como um aluno ou um ponto. Passo a passo do mecanismo: struct agrupa campos de tipos diferentes em um único tipo. typedef cria um apelido para um tipo, melhorando a legibilidade. enum define um conjunto de constantes nomeadas, útil para estados e categorias. O acesso aos campos usa o ponto para estruturas e a seta -> para ponteiros para estruturas. Consequência prática: ao aplicar struct (Tipo composto que agrupa campos de diferentes tipos.), o comportamento fica previsível — por exemplo em `typedef struct { int x; int y; } Ponto;`, o resultado segue direto dessa regra e você consegue verificar no compilador/execução.",
          workedExamples: ["Exemplo 1 — Structs, typedef e enum: `typedef struct { int x; int y; } Ponto;`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de struct (Tipo composto que agrupa campos de diferentes tipos.). Passo 3 (observação): observe a saída/estado resultante. Cria o tipo Ponto com duas coordenadas. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial.", "Exemplo 2 — Structs, typedef e enum: `Ponto p; p.x = 3;`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de typedef (Palavra-chave que cria um nome alternativo para um tipo.). Passo 3 (observação): observe a saída/estado resultante. Acessa um campo da estrutura. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial."],
          recallQuestions: ["O que é struct e como isso aparece em Structs, typedef e enum?", "O que é typedef e como isso aparece em Structs, typedef e enum?", "O que é enum e como isso aparece em Structs, typedef e enum?", "O que é campo e como isso aparece em Structs, typedef e enum?", "Em Structs, typedef e enum, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Structs, typedef e enum com minhas palavras e dou um exemplo correto.", "Resolvo um exercício de Structs, typedef e enum sem consulta e verifico o resultado.", "Identifico e corrijo um bug típico relacionado a struct em Structs, typedef e enum."],
          tags: ["C", "programacao-c", "struct", "typedef", "structs"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Structs, typedef e enum antes de ler a teoria toda (ação primeiro).", "Use bloco de 15 min: leia → rode 1 exemplo → anote o que mudou.", "Se travar em Structs, typedef e enum, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["int *p = &x;", "*p = 10;", "printf(\"%p\",(void*)p);", "p = malloc(n*sizeof *p);", "if(!p){perror(\"malloc\");exit(1);}", "free(p); p=NULL;", "typedef struct { int x; } S;"],
          pitfalls: ["Esquecer de alocar a estrutura quando se usa ponteiro.", "Confiar no alinhamento dos campos sem entender o tamanho final.", "Desreferenciar ponteiro NULL/não inicializado causa undefined behavior.", "Vazamento (sem free), double-free ou use-after-free corrompe memória.", "Buffer overflow / faltar terminador \\0: usar snprintf/strnlen, nunca gets."]
          }),
        L("Pré-processador e compilação",
          "Entender as etapas de construção de um programa C e usar diretivas com segurança.",
          "Noção de arquivos e funções.",
          "Antes de compilar de fato, o código passa por um pré-processador que faz substituições de texto.",
          "As etapas são pré-processamento, compilação, montagem e ligação. #include insere o conteúdo de cabeçalhos; #define cria macros, que são substituições textuais sem verificação de tipo. Macros com parâmetros precisam de parênteses para evitar erros de precedência. Compilar com -Wall -Wextra -Werror ajuda a encontrar problemas cedo.",
          [
            ["pré-processador", "Etapa que processa diretivas antes da compilação."],
            ["macro", "Substituição de texto definida por #define."],
            ["#include", "Diretiva que insere o conteúdo de outro arquivo."],
            ["ligação", "Etapa final que resolve referências entre arquivos objetos e bibliotecas."],
            ["-Wall", "Opção do compilador que habilita avisos úteis."]
          ],
          {
            ex: [["#define QUAD(x) ((x)*(x))", "Macro com parênteses para preservar precedência."], ["gcc -Wall -Wextra -o app app.c", "Compila com avisos ampliados."]],
            er: ["Usar macros com efeitos colaterais nos argumentos.", "Ignorar avisos do compilador sistematicamente."],
            lab: "Compile um programa com -Wall e corrija todos os avisos.",
          derivation: "Por que pré-processador e compilação funciona assim: Antes de compilar de fato, o código passa por um pré-processador que faz substituições de texto. Passo a passo do mecanismo: As etapas são pré-processamento, compilação, montagem e ligação. #include insere o conteúdo de cabeçalhos; #define cria macros, que são substituições textuais sem verificação de tipo. Macros com parâmetros precisam de parênteses para evitar erros de precedência. Compilar com -Wall -Wextra -Werror ajuda a encontrar problemas cedo. Consequência prática: ao aplicar pré-processador (Etapa que processa diretivas antes da compilação.), o comportamento fica previsível — por exemplo em `#define QUAD(x) ((x)*(x))`, o resultado segue direto dessa regra e você consegue verificar no compilador/execução.",
          workedExamples: ["Exemplo 1 — Pré-processador e compilação: `#define QUAD(x) ((x)*(x))`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de pré-processador (Etapa que processa diretivas antes da compilação.). Passo 3 (observação): observe a saída/estado resultante. Macro com parênteses para preservar precedência. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial.", "Exemplo 2 — Pré-processador e compilação: `gcc -Wall -Wextra -o app app.c`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de macro (Substituição de texto definida por #define.). Passo 3 (observação): observe a saída/estado resultante. Compila com avisos ampliados. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial."],
          recallQuestions: ["O que é pré-processador e como isso aparece em Pré-processador e compilação?", "O que é macro e como isso aparece em Pré-processador e compilação?", "O que é #include e como isso aparece em Pré-processador e compilação?", "O que é ligação e como isso aparece em Pré-processador e compilação?", "Em Pré-processador e compilação, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Pré-processador e compilação com minhas palavras e dou um exemplo correto.", "Resolvo um exercício de Pré-processador e compilação sem consulta e verifico o resultado.", "Identifico e corrijo um bug típico relacionado a pré-processador em Pré-processador e compilação."],
          tags: ["C", "programacao-c", "processador", "macro", "compilação"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Pré-processador e compilação antes de ler a teoria toda (ação primeiro).", "Use bloco de 15 min: leia → rode 1 exemplo → anote o que mudou.", "Se travar em Pré-processador e compilação, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["int *p = &x;", "*p = 10;", "printf(\"%p\",(void*)p);", "p = malloc(n*sizeof *p);", "if(!p){perror(\"malloc\");exit(1);}", "free(p); p=NULL;", "size_t n=strlen(s);"],
          pitfalls: ["Usar macros com efeitos colaterais nos argumentos.", "Ignorar avisos do compilador sistematicamente.", "Desreferenciar ponteiro NULL/não inicializado causa undefined behavior.", "Vazamento (sem free), double-free ou use-after-free corrompe memória.", "Buffer overflow / faltar terminador \\0: usar snprintf/strnlen, nunca gets."]
          })
      ]
    },
    {
      name: "E/S, estruturas e algoritmos",
      lessons: [
        L("Arquivos e streams",
          "Ler e gravar arquivos de texto e binário usando a biblioteca padrão.",
          "Ponteiros e alocação dinâmica.",
          "Um arquivo é vista como um fluxo de bytes, o que unifica leitura de teclado, arquivo e rede.",
          "FILE* representa um fluxo aberto. fopen recebe o caminho e o modo: r leitura, w escrita, a acréscimo. fgets lê linhas com limite; fscanf lê campos formatados; fprintf escreve formatado. Todo fopen exige fclose. Modos binários evitam traduções de fim de linha no Windows. Erros de E/S devem ser verificados.",
          [
            ["stream", "Fluxo abstrato de dados de entrada ou saída."],
            ["FILE*", "Ponteiro opaco que representa um arquivo aberto."],
            ["modo de abertura", "Sequência como r, w ou a que define operações permitidas."],
            ["fgets", "Função que lê uma linha com limite de caracteres."],
            ["fclose", "Função que fecha um fluxo e libera recursos."]
          ],
          {
            ex: [["FILE *f = fopen(\"dados.txt\", \"r\");", "Abre um arquivo para leitura."], ["while (fgets(linha, 100, f))", "Lê o arquivo linha a linha até o fim."]],
            er: ["Não verificar se fopen retornou NULL.", "Esquecer fclose e esgotar descritores de arquivo."],
          derivation: "Por que arquivos e streams funciona assim: Um arquivo é vista como um fluxo de bytes, o que unifica leitura de teclado, arquivo e rede. Passo a passo do mecanismo: FILE* representa um fluxo aberto. fopen recebe o caminho e o modo: r leitura, w escrita, a acréscimo. fgets lê linhas com limite; fscanf lê campos formatados; fprintf escreve formatado. Todo fopen exige fclose. Modos binários evitam traduções de fim de linha no Windows. Erros de E/S devem ser verificados. Consequência prática: ao aplicar stream (Fluxo abstrato de dados de entrada ou saída.), o comportamento fica previsível — por exemplo em `FILE *f = fopen(\"dados.txt\", \"r\");`, o resultado segue direto dessa regra e você consegue verificar no compilador/execução.",
          workedExamples: ["Exemplo 1 — Arquivos e streams: `FILE *f = fopen(\"dados.txt\", \"r\");`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de stream (Fluxo abstrato de dados de entrada ou saída.). Passo 3 (observação): observe a saída/estado resultante. Abre um arquivo para leitura. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial.", "Exemplo 2 — Arquivos e streams: `while (fgets(linha, 100, f))`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de FILE* (Ponteiro opaco que representa um arquivo aberto.). Passo 3 (observação): observe a saída/estado resultante. Lê o arquivo linha a linha até o fim. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial."],
          recallQuestions: ["O que é stream e como isso aparece em Arquivos e streams?", "O que é FILE* e como isso aparece em Arquivos e streams?", "O que é modo de abertura e como isso aparece em Arquivos e streams?", "O que é fgets e como isso aparece em Arquivos e streams?", "Em Arquivos e streams, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Arquivos e streams com minhas palavras e dou um exemplo correto.", "Resolvo um exercício de Arquivos e streams sem consulta e verifico o resultado.", "Identifico e corrijo um bug típico relacionado a stream em Arquivos e streams."],
          tags: ["C", "programacao-c", "stream", "file", "arquivos", "streams"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Arquivos e streams antes de ler a teoria toda (ação primeiro).", "Use bloco de 15 min: leia → rode 1 exemplo → anote o que mudou.", "Se travar em Arquivos e streams, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["printf(\"x=%d\\n\", x);", "scanf(\"%d\", &x);", "man 3 printf", "typedef struct { int x; } S;", "S s = {0};", "printf(\"%d\", s.x);", "FILE *f=fopen(\"a.txt\",\"r\");"],
          pitfalls: ["Não verificar se fopen retornou NULL.", "Esquecer fclose e esgotar descritores de arquivo.", "Buffer overflow / faltar terminador \\0: usar snprintf/strnlen, nunca gets.", "Não checar retorno de scanf/fgets; aceitar entrada malformada.", "Não checar NULL de fopen nem fechar arquivo (vazamento de recurso)."]
          }),
        L("Listas encadeadas",
          "Implementar estruturas dinâmicas com nós ligados por ponteiros.",
          "Structs, ponteiros e alocação dinâmica.",
          "Diferente de arrays, uma lista encadeada cresce conforme necessário, cada elemento apontando para o próximo.",
          "Cada nó contém dado e ponteiro para o próximo. A lista é representada por um ponteiro para o primeiro nó. Inserir no início é constante; buscar é linear. A vantagem está em inserções e remoções sem realocação de bloco contíguo. Atenção especial ao atualizar a cabeça e ao liberar todos os nós.",
          [
            ["nó", "Elemento de uma lista que contém dado e ponteiro para o próximo."],
            ["cabeça da lista", "Ponteiro para o primeiro nó da estrutura."],
            ["inserção", "Operação que adiciona um novo nó à lista."],
            ["percurso", "Visita sequencial a todos os nós da lista."],
            ["lista duplamente encadeada", "Lista cujos nós apontam para o anterior e o próximo."]
          ],
          {
            ex: [["novo->prox = *cabeca; *cabeca = novo;", "Insere um nó no início da lista."], ["while (atual) { atual = atual->prox; }", "Percorre todos os nós."]],
            er: ["Perder a referência da cabeça da lista.", "Liberar um nó antes de guardar o ponteiro para o próximo."],
          derivation: "Por que listas encadeadas funciona assim: Diferente de arrays, uma lista encadeada cresce conforme necessário, cada elemento apontando para o próximo. Passo a passo do mecanismo: Cada nó contém dado e ponteiro para o próximo. A lista é representada por um ponteiro para o primeiro nó. Inserir no início é constante; buscar é linear. A vantagem está em inserções e remoções sem realocação de bloco contíguo. Atenção especial ao atualizar a cabeça e ao liberar todos os nós. Consequência prática: ao aplicar nó (Elemento de uma lista que contém dado e ponteiro para o próximo.), o comportamento fica previsível — por exemplo em `novo->prox = *cabeca; *cabeca = novo;`, o resultado segue direto dessa regra e você consegue verificar no compilador/execução.",
          workedExamples: ["Exemplo 1 — Listas encadeadas: `novo->prox = *cabeca; *cabeca = novo;`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de nó (Elemento de uma lista que contém dado e ponteiro para o próximo.). Passo 3 (observação): observe a saída/estado resultante. Insere um nó no início da lista. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial.", "Exemplo 2 — Listas encadeadas: `while (atual) { atual = atual->prox; }`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de cabeça da lista (Ponteiro para o primeiro nó da estrutura.). Passo 3 (observação): observe a saída/estado resultante. Percorre todos os nós. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial."],
          recallQuestions: ["O que é nó e como isso aparece em Listas encadeadas?", "O que é cabeça da lista e como isso aparece em Listas encadeadas?", "O que é inserção e como isso aparece em Listas encadeadas?", "O que é percurso e como isso aparece em Listas encadeadas?", "Em Listas encadeadas, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Listas encadeadas com minhas palavras e dou um exemplo correto.", "Resolvo um exercício de Listas encadeadas sem consulta e verifico o resultado.", "Identifico e corrijo um bug típico relacionado a nó em Listas encadeadas."],
          tags: ["C", "programacao-c", "cabeça", "listas", "encadeadas"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Listas encadeadas antes de ler a teoria toda (ação primeiro).", "Use bloco de 15 min: leia → rode 1 exemplo → anote o que mudou.", "Se travar em Listas encadeadas, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["printf(\"x=%d\\n\", x);", "scanf(\"%d\", &x);", "man 3 printf", "int *p = &x;", "*p = 10;", "printf(\"%p\",(void*)p);", "p = malloc(n*sizeof *p);"],
          pitfalls: ["Perder a referência da cabeça da lista.", "Liberar um nó antes de guardar o ponteiro para o próximo.", "Desreferenciar ponteiro NULL/não inicializado causa undefined behavior.", "Vazamento (sem free), double-free ou use-after-free corrompe memória.", "Buffer overflow / faltar terminador \\0: usar snprintf/strnlen, nunca gets."]
          }),
        L("Árvores e grafos",
          "Compreender estruturas hierárquicas e de relacionamentos.",
          "Listas encadeadas e recursividade.",
          "Árvores organizam dados em níveis; grafos generalizam isso permitindo conexões arbitrárias.",
          "Uma árvore binária tem cada nó com até dois filhos. Árvores binárias de busca mantêm a ordem: valores menores à esquerda, maiores à direita, permitindo busca eficiente. Grafos têm vértices e arestas, podendo ser dirigidos ou não. Perfis comuns de travessia são profundidade e largura. Recursividade simplifica muito a implementação dessas estruturas.",
          [
            ["árvore", "Estrutura hierárquica com raiz, nós internos e folhas."],
            ["árvore binária de busca", "Árvore em que cada nó tem até dois filhos e mantém ordem de valores."],
            ["grafo", "Conjunto de vértices ligados por arestas."],
            ["aresta", "Conexão entre dois vértices de um grafo."],
            ["travessia", "Visita sistemática a todos os nós ou vértices."]
          ],
          {
            ex: [["busca em profundidade", "Explora um caminho até o fim antes de voltar."], ["busca em largura", "Explora todos os vizinhos antes de avançar de nível."]],
            er: ["Esquecer caso base em funções recursivas sobre árvores.", "Assumir que uma árvore está balanceada."],
          derivation: "Por que árvores e grafos funciona assim: Árvores organizam dados em níveis; grafos generalizam isso permitindo conexões arbitrárias. Passo a passo do mecanismo: Uma árvore binária tem cada nó com até dois filhos. Árvores binárias de busca mantêm a ordem: valores menores à esquerda, maiores à direita, permitindo busca eficiente. Grafos têm vértices e arestas, podendo ser dirigidos ou não. Perfis comuns de travessia são profundidade e largura. Recursividade simplifica muito a implementação dessas estruturas. Consequência prática: ao aplicar árvore (Estrutura hierárquica com raiz, nós internos e folhas.), o comportamento fica previsível — por exemplo em `busca em profundidade`, o resultado segue direto dessa regra e você consegue verificar no compilador/execução.",
          workedExamples: ["Exemplo 1 — Árvores e grafos: `busca em profundidade`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de árvore (Estrutura hierárquica com raiz, nós internos e folhas.). Passo 3 (observação): observe a saída/estado resultante. Explora um caminho até o fim antes de voltar. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial.", "Exemplo 2 — Árvores e grafos: `busca em largura`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de árvore binária de busca (Árvore em que cada nó tem até dois filhos e mantém ordem de valores.). Passo 3 (observação): observe a saída/estado resultante. Explora todos os vizinhos antes de avançar de nível. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial."],
          recallQuestions: ["O que é árvore e como isso aparece em Árvores e grafos?", "O que é árvore binária de busca e como isso aparece em Árvores e grafos?", "O que é grafo e como isso aparece em Árvores e grafos?", "O que é aresta e como isso aparece em Árvores e grafos?", "Em Árvores e grafos, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Árvores e grafos com minhas palavras e dou um exemplo correto.", "Resolvo um exercício de Árvores e grafos sem consulta e verifico o resultado.", "Identifico e corrijo um bug típico relacionado a árvore em Árvores e grafos."],
          tags: ["C", "programacao-c", "árvore", "árvores", "grafos"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Árvores e grafos antes de ler a teoria toda (ação primeiro).", "Use bloco de 15 min: leia → rode 1 exemplo → anote o que mudou.", "Se travar em Árvores e grafos, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["printf(\"x=%d\\n\", x);", "scanf(\"%d\", &x);", "man 3 printf", "size_t n=strlen(s);", "snprintf(buf,sizeof buf,\"%s\",s);", "man 3 string", "for(size_t i=0;i<n;i++){ /* usar v[i] */ }"],
          pitfalls: ["Esquecer caso base em funções recursivas sobre árvores.", "Assumir que uma árvore está balanceada.", "Buffer overflow / faltar terminador \\0: usar snprintf/strnlen, nunca gets.", "Ignorar warnings (-Wall -Wextra).", "Confundir = (atribuição) com == (comparação)."]
          }),
        L("Ordenação, busca e complexidade",
          "Escolher algoritmos adequados e avaliar seu custo.",
          "Arrays, laços e funções.",
          "Existem várias formas de ordenar; a escolha depende do tamanho dos dados e dos recursos disponíveis.",
          "Bubble sort é simples e quadrático; insertion sort vai bem em arrays pequenos; quicksort e mergesort são da ordem de n log n. Busca linear testa cada elemento; busca binária exige dados ordenados e é logarítmica. A notação Big-O descreve o crescimento do tempo ou memória com o tamanho da entrada, ignorando constantes.",
          [
            ["notação Big-O", "Forma de descrever o crescimento assintótico de um algoritmo."],
            ["busca binária", "Busca que divide repetidamente o intervalo ordenado ao meio."],
            ["quicksort", "Algoritmo de ordenação baseado em particionamento recursivo."],
            ["complexidade de tempo", "Estimativa de quantas operações um algoritmo executa conforme a entrada cresce."],
            ["estabilidade", "Propriedade de manter a ordem relativa de elementos iguais."]
          ],
          {
            ex: [["O(n log n)", "Crescimento típico de algoritmos eficientes de ordenação."], ["busca linear", "Percorre elementos um a um até encontrar o alvo."]],
            er: ["Usar busca binária em array não ordenado.", "Confundir pior caso com caso médio."],
            lab: "Implemente busca linear e binária e compare o número de comparações.",
          derivation: "Por que ordenação, busca e complexidade funciona assim: Existem várias formas de ordenar; a escolha depende do tamanho dos dados e dos recursos disponíveis. Passo a passo do mecanismo: Bubble sort é simples e quadrático; insertion sort vai bem em arrays pequenos; quicksort e mergesort são da ordem de n log n. Busca linear testa cada elemento; busca binária exige dados ordenados e é logarítmica. A notação Big-O descreve o crescimento do tempo ou memória com o tamanho da entrada, ignorando constantes. Consequência prática: ao aplicar notação Big-O (Forma de descrever o crescimento assintótico de um algoritmo.), o comportamento fica previsível — por exemplo em `O(n log n)`, o resultado segue direto dessa regra e você consegue verificar no compilador/execução.",
          workedExamples: ["Exemplo 1 — Ordenação, busca e complexidade: `O(n log n)`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de notação Big-O (Forma de descrever o crescimento assintótico de um algoritmo.). Passo 3 (observação): observe a saída/estado resultante. Crescimento típico de algoritmos eficientes de ordenação. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial.", "Exemplo 2 — Ordenação, busca e complexidade: `busca linear`. Passo 1 (estado inicial): identifique as variáveis/entradas envolvidas. Passo 2 (aplicação): aplique a regra de busca binária (Busca que divide repetidamente o intervalo ordenado ao meio.). Passo 3 (observação): observe a saída/estado resultante. Percorre elementos um a um até encontrar o alvo. Verificação: compare com o esperado; se divergir, confira tipo, limite e condição inicial."],
          recallQuestions: ["O que é notação Big-O e como isso aparece em Ordenação, busca e complexidade?", "O que é busca binária e como isso aparece em Ordenação, busca e complexidade?", "O que é quicksort e como isso aparece em Ordenação, busca e complexidade?", "O que é complexidade de tempo e como isso aparece em Ordenação, busca e complexidade?", "Em Ordenação, busca e complexidade, qual erro típico ocorre e como você detecta/corrige?"],
          masteryCriteria: ["Explico Ordenação, busca e complexidade com minhas palavras e dou um exemplo correto.", "Resolvo um exercício de Ordenação, busca e complexidade sem consulta e verifico o resultado.", "Identifico e corrijo um bug típico relacionado a notação Big-O em Ordenação, busca e complexidade."],
          tags: ["C", "programacao-c", "notação", "busca", "ordenação", "complexidade"],
          estimatedEffort: 35,
          tdahTips: ["Faça 1 exemplo mínimo de Ordenação, busca e complexidade antes de ler a teoria toda (ação primeiro).", "Use bloco de 15 min: leia → rode 1 exemplo → anote o que mudou.", "Se travar em Ordenação, busca e complexidade, reduza para o menor caso que reproduz a dúvida e só então avance."],
          mustKnowCommands: ["printf(\"x=%d\\n\", x);", "scanf(\"%d\", &x);", "man 3 printf", "p = malloc(n*sizeof *p);", "if(!p){perror(\"malloc\");exit(1);}", "free(p); p=NULL;", "size_t n=strlen(s);"],
          pitfalls: ["Usar busca binária em array não ordenado.", "Confundir pior caso com caso médio.", "Vazamento (sem free), double-free ou use-after-free corrompe memória.", "Buffer overflow / faltar terminador \\0: usar snprintf/strnlen, nunca gets.", "Off-by-one / acesso fora dos limites; C não checa bounds."]
          })
      ]
    }
  ]
};
