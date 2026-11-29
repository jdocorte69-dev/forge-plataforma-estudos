/* ============================================================
   FORGE 10.0 — data-master.js
   Volume 7: treinamento avançado (módulos A, B e C) e Simulado
   Final Integrado de Nível Master com 50 questões e gabarito
   comentado. Dados locais, sem CDN, sem fetch e sem segredos.
   ============================================================ */

(function (global) {
  "use strict";

  const MASTER_MODULES = [
    {
      id: "A",
      title: "Como bancos de dados funcionam por dentro",
      subtitle: "B+ Trees, LSM-Trees, WAL, MVCC e níveis de isolamento ACID",
      problem: "Por que buscar 1 registro entre 1 bilhão leva milissegundos em vez de horas?",
      sections: [
        {
          id: "A1", title: "A autópsia física de uma página de 4 KB",
          paragraphs: [
            "Um SSD NVMe não lê bytes soltos: ele transfere blocos fixos. O banco de dados alinha suas páginas a esse tamanho para transformar uma busca lógica em poucas leituras físicas.",
            "Um arquivo texto com 1 bilhão de registros de 100 bytes ocupa cerca de 100 GB. Uma varredura sequencial a 3 GB/s leva mais de 33 segundos. Com um índice B+ Tree, a mesma busca resolve em 3 ou 4 leituras de página, porque cada nível reduz o espaço de busca por um fator de centenas."
          ],
          evidence: ["paginas", "ALINHAMENTO", "indice", "4 KB", "B+ TREE"]
        },
        {
          id: "A2", title: "B+ Tree: por que as folhas guardam os dados",
          paragraphs: [
            "Na B+ Tree, nós internos contêm apenas chaves de roteamento; registros e ponteiros para registros vivem exclusivamente nas folhas. Isso aumenta o fator de ramificação: com chave de 8 bytes e ponteiro de 8 bytes, uma página de 4 KB acomoda mais de 250 chaves.",
            "Com fan-out 250 e altura 3, a árvore indexa aproximadamente 250³ (15,6 milhões) de folhas. Folhas encadeadas permitem range queries sem voltar à raiz: depois do primeiro acesso, basta seguir o ponteiro da folha seguinte.",
            "Árvore B clássica e B+ Tree não são sinônimos: a primeira guarda dados em qualquer nó; a segunda reserva os dados para as folhas e por isso é a escolha de PostgreSQL, MySQL InnoDB e SQLite."
          ],
          evidence: ["FAN-OUT", "FOLHAS ENCADEADAS", "RANGE QUERY", "POSTGRESQL"]
        },
        {
          id: "A3", title: "LSM-Tree: trocar escrita aleatória por escrita sequencial",
          paragraphs: [
            "B+ Trees sofrem com escrita aleatória: alterar uma folha exige sobrescrever uma página em posição arbitrária. LSM-Trees (RocksDB, Cassandra, LevelDB) anexam inserts a um WAL e os mantêm em uma MemTable ordenada na RAM.",
            "Quando a MemTable enche, ela é despejada como SSTable imutável e ordenada. A compactação em segundo plano mescla SSTables antigas e elimina versões obsoletas. O custo é amplificação de leitura e escrita durante a compactação.",
            "O filtro de Bloom responde com certeza que uma chave NÃO está em uma SSTable, ou que TALVEZ está. A taxa de falsos positivos é p ≈ (1 − e^(−kn/m))^k, onde m é bits, n chaves e k funções hash."
          ],
          evidence: ["MEMTABLE", "SSTABLE", "COMPACTAÇÃO", "FILTER BLOOM"]
        },
        {
          id: "A4", title: "MVCC e oWAL: durabilidade sem bloquear leitores",
          paragraphs: [
            "MVCC não sobrescreve a linha: cria uma nova versão com marcadores de visibilidade xmin e xmax. Leitores enxergam o snapshot coerente do seu início de transação, enquanto escritores avançam sem bloqueá-los.",
            "O WAL é um log sequencial de pré-escrita. A regra de ouro: o registro da intenção precisa estar durável antes da mutação da página de dados. Sem ela, uma queda de energia pode deixar uma página parcialmente alterada e sem como desfazer a operação."
          ],
          evidence: ["MVCC", "XMIN", "XMAX", "WAL", "WRITE-AHEAD"]
        },
        {
          id: "A5", title: "Anomalias e níveis de isolamento",
          paragraphs: [
            "Dirty Read: ler alteração não confirmada; evitado em Read Committed. Non-Repeatable Read: reler a mesma linha e encontrar valor diferente; evitado em Repeatable Read.",
            "Phantom Read: reexecutar busca por faixa e encontrar linhas novas; evitado em Serializable. Write Skew: duas transações leem o mesmo estado, decidem regras opostas e atualizam linhas diferentes, violando um invariante global; resolvido em Serializable via SSI.",
            "Aumentar o isolamento reduz anomalias, mas aumenta abortos e contenção. A escolha é uma decisão de engenharia baseada no invariante de negócio, não uma crença de que 'serializável é sempre melhor'."
          ],
          evidence: ["DIRTY READ", "PHANTOM READ", "WRITE SKEW", "SSI", "SERIALIZABLE"]
        }
      ],
      glossary: [
        { term: "Fan-out", definition: "Número de filhos por nó interno; quanto maior, mais rasa a árvore." },
        { term: "Amplificação de escrita", definition: "Razão entre bytes escritos no storage e bytes lógicos enviados pela aplicação." },
        { term: "Snapshot", definition: "Conjunto de versões visíveis para uma transação em um instante lógico." }
      ],
      masteryCriteria: [
        "Explicar por que folhas encadeadas tornam range queries eficientes.",
        "Comparar B+ Tree e LSM-Tree com base em padrão de acesso, não em moda tecnológica.",
        "Demonstrar a regra write-ahead em um cenário de queda de energia.",
        "Classificar uma anomalia de isolamento e justificar o nível mínimo que a elimina."
      ]
    },
    {
      id: "B",
      title: "Sistemas distribuídos e consenso",
      subtitle: "Relógios lógicos, CAP, PACELC, Raft e consistent hashing",
      problem: "Como ordenar eventos e concordar sobre um log quando nenhum relógio é exato e a rede falha?",
      sections: [
        {
          id: "B1", title: "O tempo físico falha; o tempo lógico aparece",
          paragraphs: [
            "Relógios de quartzo sofrem drift com temperatura. NTP adiciona latência variável. Assim, duas máquinas não conseguem determinar com certeza qual evento aconteceu primeiro apenas comparando timestamps.",
            "Relógios de Lamport mantêm um contador L: evento local incrementa; enviar mensagem carrega L; receber faz L = max(L_local, L_msg) + 1. Isso garante ordem parcial: se a causa b, então L(a) < L(b). A recíproca não é válida: L(a) < L(b) não prova causalidade.",
            "Vector Clocks mantêm um vetor por nó. Comparando vetores, é possível distinguir causalidade de concorrência; eventos concorrentes representam conflito de escrita que precisa de regra de negócio ou CRDT."
          ],
          evidence: ["LAMPORT", "MAX(L_LOCAL, L_MSG)+1", "VECTOR CLOCK", "CONCORRÊNCIA"]
        },
        {
          id: "B2", title: "CAP e PACELC: a escolha não desaparece na calmaria",
          paragraphs: [
            "CAP afirma que, sob partição de rede, o sistema escolhe entre consistência e disponibilidade. Como P é inevitável, a pergunta real é qual propriedade o negócio aceita perder durante a falha.",
            "PACELC completa a análise: If Partition, escolha A ou C; Else, Latency ou Consistency. Um sistema PA/EL prioriza disponibilidade na partição e baixa latência no estado normal (DynamoDB, Cassandra). Um sistema PC/EC prioriza consistência nos dois estados (exemplo citado: MongoDB em configuração adequada).",
            "Rotular um banco como 'CAP livre' é erro conceitual: o teorema não pede duas propriedades ao acaso e não trata de disponibilidade geral, mas de disponibilidade durante partição."
          ],
          evidence: ["CAP", "PACELC", "PA/EL", "PC/EC", "PARTIÇÃO"]
        },
        {
          id: "B3", title: "Raft: eleição, replicação e segurança",
          paragraphs: [
            "Raft decompõe consenso em três subproblemas: eleição de líder, replicação de log e segurança. Nós são Leader, Follower ou Candidate. Sem heartbeats dentro do election timeout (aleatorizado entre 150 e 300 ms), o Follower vira Candidate, incrementa o termo e pede votos.",
            "Quorum é maioria absoluta: N/2 + 1. Em cluster de 5, são necessários 3 votos. Isso explica por que clusters pares não são vantajosos: adicionar o quarto nó aumenta custo sem aumentar tolerância a falhas.",
            "O líder anexa comandos ao log e envia AppendEntries. Só faz commit depois que a maioria confirma. A regra de segurança vote apenas para candidato com log tão atualizado quanto o próprio; assim, todo líder contém as entradas já confirmadas."
          ],
          evidence: ["ELECTION TIMEOUT", "QUORUM", "APPENDENTRIES", "COMMIT", "TERM"]
        },
        {
          id: "B4", title: "Consistent hashing e nós virtuais",
          paragraphs: [
            "Usar hash(chave) mod N é frágil: mudar N remapeia quase todas as chaves e dispara uma tempestade de cache miss.",
            "Consistent hashing projeta chaves e servidores em um anel de 0 a 2³²−1. A chave vai para o primeiro servidor no sentido horário. Nós virtuais (vnodes) distribuem a carga e reduzem o desbalanceamento quando um servidor físico entra ou sai.",
            "Critério de domínio: saber calcular quantas chaves são afetadas ao adicionar um nó e explicar por que réplicas em posições distintas do anel melhoram durabilidade."
          ],
          evidence: ["ANEL DE HASH", "VNODES", "REMAPEAMENTO", "CACHE MISS"]
        }
      ],
      glossary: [
        { term: "Quorum", definition: "Maioria absoluta de nós necessária para eleger ou confirmar uma entrada." },
        { term: "Linearizabilidade", definition: "Cada operação parece acontecer em um único instante entre invocação e resposta." },
        { term: "Split brain", definition: "Duas partições acreditam ser líderes; evitado por quorum." }
      ],
      masteryCriteria: [
        "Construir manualmente os relógios de Lamport para um cenário de 3 eventos com mensagem.",
        "Decidir PA/EL ou PC/EC a partir de requisitos reais de latência e durabilidade.",
        "Simular eleição Raft com 5 nós e justificar o quorum de 3.",
        "Explicar por que vnodes reduzem o remapeamento ao escalar o cluster."
      ]
    },
    {
      id: "C",
      title: "Engenharia reversa defensiva e mitigações binárias",
      subtitle: "ELF, GOT/PLT, stack canaries, NX/DEP, ASLR, ROP e CET",
      problem: "Como um binário executa código de terceiros e o que impede um overflow de virar execução arbitrária?",
      sections: [
        {
          id: "C1", title: "Anatomia de um ELF",
          paragraphs: [
            "O ELF começa com bytes mágicos 0x7F 'E' 'L' 'F'. O ELF Header guarda arquitetura, endianness, ponto de entrada e ponteiros para as tabelas.",
            "Program Headers são a visão de execução usada por execve: definem segmentos mapeados e permissões. .text é read/execute; .rodata é read-only; .data e .bss são read/write. Section Headers são a visão de linkagem, usada por compilador e depuradores.",
            "Confundir segmento e seção é erro comum: o carregador do sistema operacional lê program headers; o linker lê section headers."
          ],
          evidence: ["0X7F ELF", "PROGRAM HEADERS", "SECTION HEADERS", "RIP"]
        },
        {
          id: "C2", title: "Dynamic linking, PLT e GOT",
          paragraphs: [
            "Chamar printf@plt não significa que o código da função esteja no executável. A PLT contém stubs executáveis; a GOT contém endereços em memória gravável.",
            "No primeiro chamado, a GOT aponta de volta para a PLT, que aciona o dynamic linker. Ele resolve printf na libc já carregada e sobrescreve a entrada da GOT. Nas chamadas seguintes, o salto é direto: lazy binding.",
            "Por que isso importa para defesa? A GOT é gravável por definição; proteções como RELRO reduzem a janela de sobrescrita de ponteiros de função."
          ],
          evidence: ["PLT", "GOT", "LAZY BINDING", "RELRO", "LD-LINUX.SO"]
        },
        {
          id: "C3", title: "As mitigações e o que cada uma bloqueia",
          paragraphs: [
            "Stack canary (-fstack-protector) coloca valor aleatório antes de RBP/RIP e o verifica antes do RET. Um overflow que sobrescreve o endereço de retorno corrompe o canário e aborta o processo.",
            "NX/DEP marca stack e heap como não executáveis: shellcode injetado gera page fault. ASLR aleatoriza stack, heap e bibliotecas a cada execução, quebrando endereços fixos.",
            "ROP contorna NX reaproveitando gadgets já executáveis que terminam em RET. CET/Shadow Stack guarda uma segunda pilha inacessível por software; se o RIP da pilha normal divergir da cópia no RET, a CPU aborta. Mitigações são camadas, não substitutas de código seguro."
          ],
          evidence: ["CANARY", "NX/DEP", "ASLR", "ROP GADGET", "SHADOW STACK"]
        }
      ],
      glossary: [
        { term: "Gadget", definition: "Pequeno trecho de código existente que termina em RET e pode ser encadeado em ROP." },
        { term: "Lazy binding", definition: "Resolução de endereço de função apenas na primeira chamada." },
        { term: "Shadow Stack", definition: "Pilha separada, protegida por hardware, com cópias dos endereços de retorno." }
      ],
      masteryCriteria: [
        "Diferenciar program headers de section headers e dizer quem usa cada um.",
        "Descrever a sequência completa do lazy binding PLT → GOT → linker → GOT.",
        "Explicar por que ROP derrota NX mas é derrotado por CET.",
        "Justificar por que nenhuma mitigação substitui validação de limites no código C."
      ]
    }
  ];

  const EXAM_BLOCKS = [
    { id: 1, title: "Cálculo mental, axiomas de Peano, lógica e teoria dos números", range: [1, 10] },
    { id: 2, title: "Álgebra linear, probabilidade/Bayes e cálculo multivariado", range: [11, 20] },
    { id: 3, title: "C17, ponteiros, memória, estruturas de dados e algoritmos", range: [21, 30] },
    { id: 4, title: "Arquitetura, silício, Assembly e sistemas operacionais", range: [31, 40] },
    { id: 5, title: "Redes, criptografia, IA, literatura, filosofia e fé", range: [41, 50] }
  ];

  const q = (id, block, area, question, options, answer, comment) =>
    ({ id, block, area, question, options, answer, comment });

  const MASTER_EXAM = {
    version: "10.0.0",
    title: "Simulado Final Integrado de Nível Master",
    instructions: "50 questões de 4 alternativas. Responde, corrige e lê o gabarito comentado. Nenhuma questão depende de rede.",
    blocks: EXAM_BLOCKS,
    questions: [
      q(1, 1, "Cálculo mental", "Pelo método de ajuste de diferença, qual é o valor exato de 88² e a sequência correta?", ["7644 — 80 × 96 e soma 44", "7744 — (86 × 90) + 2²", "7844 — 88 × 80 + 8²", "7734 — complemento de 100 subtraindo 26"], 1, "Com d=2, a²=(a−d)(a+d)+d²=(86×90)+4=7740+4=7744. A erra a soma final, C usa a fórmula errada e D inventa um complemento inválido."),
      q(2, 1, "Cálculo mental", "Pelo algoritmo Doomsday de Conway, em que dia caiu 20/07/1969?", ["Segunda-feira", "Sexta-feira", "Domingo", "Terça-feira"], 2, "Âncora 1900=quarta; 69/12=5, 69 mod 12=9, 9/4=2; 3+16=19 mod 7=5 (sexta). 11/07 é sexta, 18/07 sexta e 20/07 domingo."),
      q(3, 1, "Lógica / Peano", "Como se define formalmente o número 2 e a soma 1+1 nos axiomas de Peano?", ["2 é primitivo e 1+1 é empírico", "1=S(0), 2=S(S(0)) e 1+1=S(1+0)=2", "2 é uma integral constante", "Só ZF prova 1+1"], 1, "A adição é recursiva: a+0=a e a+S(b)=S(a+b). Logo 1+1=1+S(0)=S(1+0)=S(1)=2."),
      q(4, 1, "Teoria dos números", "Qual é o inverso multiplicativo de 7 em Z31?", ["5", "9", "13", "22"], 1, "Euclides estendido: 31=4·7+3; 7=2·3+1; 1=9·7−2·31. Teste: 7·9=63=2·31+1."),
      q(5, 1, "Teoria dos números", "Qual é o resto de 3¹⁰⁰ na divisão por 13?", ["1", "3", "7", "9"], 1, "Fermat: 3¹²≡1 (mod 13). Como 100=12·8+4, 3¹⁰⁰≡3⁴=81≡3 (mod 13)."),
      q(6, 1, "Lógica", "Qual é a contrapositiva correta de 'se há data race, então o resultado é indeterminado'?", ["Se indeterminado, então há data race", "Se não é indeterminado, então não há data race", "Se não há data race, então não é indeterminado", "Indeterminado ou data race"], 1, "A contrapositiva de P→Q é ¬Q→¬P. A é a recíproca, C é a inversa e D não é equivalente à implicação original."),
      q(7, 1, "Cálculo mental", "Quanto é 98 × 97 pelo método dos complementos de 100?", ["9506", "9406", "9606", "9516"], 0, "Desvios −2 e −3: parte alta 100−5=95; parte baixa (−2)(−3)=06; resultado 9506."),
      q(8, 1, "Teoria dos números", "Quantos divisores positivos tem 360?", ["12", "18", "24", "36"], 2, "360=2³·3²·5¹. Produto dos expoentes+1: (3+1)(2+1)(1+1)=4·3·2=24."),
      q(9, 1, "Lógica", "Qual é a diferença essencial da indução forte em relação à indução simples?", ["Assume P(k) para todo k≤n", "Não exige caso base", "Só prova desigualdades", "Atua sobre reais contínuos"], 0, "Na indução simples assume-se apenas P(n); na forte assume-se que a propriedade vale desde a base até n. O caso base continua obrigatório."),
      q(10, 1, "Teoria dos números", "Qual é o valor da fração contínua [1;1,1,1,...]?", ["(1+√5)/2", "√2", "e", "π/2"], 0, "x=1+1/x implica x²−x−1=0. Como x>0, x=(1+√5)/2, a razão áurea."),
      q(11, 2, "Álgebra linear", "Para A=[[4,1],[2,3]], quais são autovalores e autovetores?", ["λ=5 com [1,1]; λ=2 com [1,−2]", "λ=6 e λ=1", "λ=4 e λ=3", "λ=5 com [1,−1]; λ=2 com [2,1]"], 0, "det(A−λI)=λ²−7λ+10=(λ−5)(λ−2). Para λ=5, y=x; para λ=2, y=−2x."),
      q(12, 2, "Probabilidade", "Doença com prevalência 0,1%, sensibilidade 99% e especificidade 99%. Teste positivo: qual P(doente|positivo)?", ["99,0%", "50,0%", "≈9,01%", "1,0%"], 2, "Bayes: 0,99·0,001 / (0,99·0,001 + 0,01·0,999)=0,00099/0,01098≈9,01%. Ignorar a taxa base gera a ilusão dos 99%."),
      q(13, 2, "Cálculo multivariado", "Qual é ∇f(1,2) para f(x,y)=x³+y³−3xy?", ["(−3, 9)", "(3, 3)", "(0, 0)", "(6, 12)"], 0, "∂f/∂x=3x²−3y=−3; ∂f/∂y=3y²−3x=9. O gradiente aponta a direção de maior crescimento."),
      q(14, 2, "Machine learning", "Por que o gradiente descendente usa w := w − α·∇L(w)?", ["O gradiente aponta a maior subida; subtraí-lo desce a perda", "Somar estouraria RAM", "α é matriz de rotação", "A derivada é sempre negativa"], 0, "O gradiente dá a direção de maior crescimento da perda. Minimizar exige caminhar no sentido oposto, com α controlando o passo."),
      q(15, 2, "Cálculo", "Quanto vale ∫₀¹ (2x−2x²) dx?", ["1/3", "1/2", "1/6", "0"], 0, "Antiderivada x²−(2/3)x³. Em 1: 1−2/3=1/3; em 0: 0. É a área entre 2x−x² e x² em [0,1]."),
      q(16, 2, "Cálculo", "Qual é lim(x→0) (1−cos x)/x²?", ["1/2", "1", "0", "Infinito"], 0, "Duas aplicações de L'Hôpital: (1−cos x)/x² → sen x/(2x) → cos x/2 → 1/2. Taylor dá o mesmo resultado."),
      q(17, 2, "Álgebra linear", "O que a SVD A=UΣVᵀ garante para qualquer matriz real m×n?", ["Só existe se quadrada e simétrica", "Rotações ortogonais U,Vᵀ e Σ diagonal com σᵢ≥0", "Valores singulares complexos", "Σ traz autovalores de A⁻¹"], 1, "SVD vale para qualquer matriz real; U e Vᵀ são ortogonais e Σ contém valores singulares não negativos ordenados."),
      q(18, 2, "Probabilidade", "X e Y independentes com Var(X)=4 e Var(Y)=9. Qual é Var(3X−2Y)?", ["6", "0", "72", "36"], 2, "Var(aX+bY)=a²Var(X)+b²Var(Y)=9·4+4·9=72. Sinais não se subtraem; coeficientes são elevados ao quadrado."),
      q(19, 2, "Álgebra linear", "Qual é o determinante de uma matriz triangular n×n?", ["Soma dos elementos", "Produto da diagonal principal", "Sempre 1", "Sempre 0"], 1, "Por cofatores ou eliminação, o determinante de matriz triangular é o produto dos elementos da diagonal."),
      q(20, 2, "Estatística", "O que afirma o Teorema Central do Limite para a média de N variáveis i.i.d.?", ["Uniforme em [0,1]", "Normal(μ, σ²/N) quando N cresce", "Poisson(λ=Nμ)", "Binomial convergente"], 1, "A média amostral tende à Normal centrada em μ com variância σ²/N, mesmo que a distribuição original seja assimétrica, desde que σ² seja finita."),
      q(21, 3, "C17", "O que acontece ao ler o ponteiro retornado por 'char *f(void){char msg[]=\"Erro\"; return msg;}'?", ["String válida garantida", "Comportamento indefinido: dangling stack pointer", "Vazamento de heap", "Erro de compilação obrigatório"], 1, "msg vive no stack frame da função; após RET o ponteiro aponta para memória inválida. Use malloc, static ou buffer do chamador."),
      q(22, 3, "C17", "O que faz while (*dest++ = *src++);?", ["Laço infinito", "Copia a string incluindo o '\\0'", "Compara strings", "Inverte a string"], 1, "A cada iteração copia o caractere, incrementa ambos e avalia o valor copiado. Quando o '\\0' é copiado, a condição vira falsa e o terminador já está no destino."),
      q(23, 3, "C17 / memória", "Qual é a diferença entre int arr[1000] e malloc(1000*sizeof(int))?", ["Stack via syscall; heap via CPU", "Stack automática e limitada; heap manual até free()", "Heap 100× mais rápida", "Ambos em .text"], 1, "Stack ajusta RSP e tem escopo local e tamanho limitado; heap vem do alocador da libc, persiste e exige free()."),
      q(24, 3, "Estruturas de dados", "Pior caso de busca em tabela hash com chaining quando todas as chaves colidem?", ["O(1)", "O(log N)", "O(N)", "O(N log N)"], 2, "Com todas as chaves no mesmo bucket, percorre-se uma lista de N elementos. O(1) é apenas o caso médio com hash uniforme."),
      q(25, 3, "Algoritmos", "Como o QuickSort chega a O(N log N) e qual é seu pior caso?", ["Médio O(N log N) com pivô balanceado; pior O(N²)", "Médio O(N²); pior O(N log N)", "Pior O(N)", "Sempre O(1) com SIMD"], 0, "Pivô equilibrado gera árvore de recursão de altura log N com N comparações por nível. Pivô sempre extremo em vetor ordenado degrada para O(N²)."),
      q(26, 3, "Estruturas de dados", "Qual travessia visita uma BST em ordem crescente?", ["Pré-ordem", "Em-ordem", "Pós-ordem", "BFS"], 1, "Em-ordem visita esquerda, nó, direita. A propriedade BST garante que isso produza as chaves ordenadas."),
      q(27, 3, "Segurança C", "O que caracteriza Use-After-Free?", ["Esquecer free()", "Acessar ponteiro após free()", "Chamar free() na stack", "Usar calloc()"], 1, "UAF é desreferenciar um dangling pointer cujo bloco já voltou ao alocador e pode ter sido reutilizado. Esquecer free() é memory leak."),
      q(28, 3, "Programação dinâmica", "Qual é a diferença entre memoization e tabulation?", ["Top-down usa laços; bottom-up recursão", "Top-down recursa com cache; bottom-up preenche tabela", "Top-down exige GPU", "São idênticas em espaço"], 1, "Memoization parte do problema final e guarda resultados sob demanda; tabulation resolve subproblemas menores iterativamente de baixo para cima."),
      q(29, 3, "C17", "O que significa const char *buffer em void processar(const char *buffer)?", ["Ponteiro em Flash", "A função promete não modificar os caracteres apontados", "Passagem por valor obrigatória", "Exige free() antes de sair"], 1, "O qualificador torna os dados apontados imutáveis para a função; buffer[0]='A' causaria erro de compilação."),
      q(30, 3, "C17", "Se realloc(ptr,new_size) retorna NULL, o que acontece?", ["Bloco antigo é liberado", "Bloco antigo permanece válido; sobrescrever ptr vaza memória", "Crash imediato", "SO aumenta swap"], 1, "realloc falha sem liberar o bloco original. Use temporário: void *tmp=realloc(ptr,n); if(tmp) ptr=tmp;"),
      q(31, 4, "Arquitetura", "Como são os bits do IEEE 754 float32 e o que é 1.0/0.0?", ["1 sinal, 8 expoente (bias 127), 23 fração; +Inf", "16 inteiros e 16 fração; crash", "8 sinal e 24 mantissa; 0.0", "32 mantissa; NaN"], 0, "Float32: sinal, expoente com viés 127 e mantissa com bit implícito. +1/0 gera +Inf; 0/0 gera NaN."),
      q(32, 4, "Pipeline", "O que é um hazard RAW e como é resolvido sem stall?", ["Leitura antes da escrita; data forwarding", "Salto inválido; reboot CPU", "Duas threads no arquivo; fechar socket", "Cache cheio; desativar RAM"], 0, "I2 lê R1 no Decode enquanto I1 ainda calcula R1 no Execute. O bypass encaminha a saída da ALU direto para a próxima instrução."),
      q(33, 4, "Assembly / ABI", "Na System V AMD64, quais registradores recebem os 6 primeiros args inteiros?", ["%eax...%edi", "%rdi, %rsi, %rdx, %rcx, %r8, %r9", "Todos na stack", "%rax, %rbx, %rsp..."], 1, "A ABI AMD64 usa essa ordem estrita; argumentos seguintes vão na stack e o retorno em %rax."),
      q(34, 4, "Sistema operacional", "O que faz execve('/bin/sh', argv, envp)?", ["Cria processo filho", "Substitui a imagem do processo atual mantendo o PID", "Envia SIGKILL", "Abre socket na porta 80"], 1, "execve recarrega .text, dados, stack e heap e redefine RIP, preservando o PID. Quem duplica o processo é fork()."),
      q(35, 4, "Sistema operacional", "Qual é o papel da MMU e da TLB?", ["Traduz endereços virtuais em físicos; TLB cacheia traduções", "Controla temperatura", "Formata disco no boot", "Criptografa Assembly"], 0, "A MMU usa a tabela de páginas; a TLB é um cache no chip que evita consultar a RAM a cada acesso."),
      q(36, 4, "RISC-V", "Por que x0 é especial no RV32I?", ["Guarda endereço de retorno", "É fixo em zero: lê 0 e descarta escritas", "Guarda flags da ALU", "Único com acesso à RAM"], 1, "x0 é hardwired a zero. add x0,x0,x0 é NOP; add x2,x1,x0 é MV; gravar em x0 descarta o resultado."),
      q(37, 4, "Sistema operacional", "O que é um page fault?", ["Fatal, exige trocar RAM", "MMU sinaliza página válida ainda não carregada; kernel traz da memória secundária", "Divisão por zero", "Falha de bateria"], 1, "Page fault faz parte da memória virtual e da alocação preguiçosa: o kernel aloca/carrega a página, atualiza a tabela e reexecuta a instrução."),
      q(38, 4, "Sistema operacional", "Threads de usuário vs kernel no context switch?", ["Usuário não entra no Ring 0; kernel exige syscall e Ring 0", "Usuário não tem registradores", "Kernel não pode ser interrompida", "Ambas exigem reboot"], 0, "User threads trocam registradores em Ring 3. Kernel threads passam por syscall, salvam estado de hardware e podem trocar %cr3."),
      q(39, 4, "Sistema operacional", "O que o LRU prevê?", ["Mantém as antigas e descarta as recentes", "Descarta a página há mais tempo sem acesso", "Parar o disco", "Executar 16 bits"], 1, "Localidade temporal: o que foi usado agora tende a repetir. LRU escolhe para evict a página menos recentemente usada."),
      q(40, 4, "C17 / alinhamento", "Por que struct {char a; uint64_t b; char c;} ocupa 24 bytes em x86-64?", ["Bug do GCC", "Alinhamento de 8: 7 bytes após a e 7 no fim", "RAM só em múltiplos de 100", ".bss duplica a struct"], 1, "b precisa de offset múltiplo de 8 e o total múltiplo do maior alinhamento. Reordenando para b,a,c o total cai para 16 bytes."),
      q(41, 5, "Redes", "Rede, broadcast e IPs úteis de 172.16.45.10/22?", ["172.16.44.0 | 172.16.47.255 | 1022", "172.16.45.0 | 172.16.45.255 | 254", "172.16.0.0 | 172.16.255.255 | 65534", "172.16.40.0 | 172.16.43.255 | 510"], 0, "Máscara 255.255.252.0, blocos de 4 no 3º octeto. 45 está em 44–47; 10 bits de host dão 1024 endereços e 1022 utilizáveis."),
      q(42, 5, "Criptografia", "Como o TLS 1.3 garante forward secrecy?", ["MD5 com senha", "RSA estático reutilizado", "ECDHE com chaves efêmeras por sessão", "Desativa criptografia"], 2, "ECDHE gera par temporário descartado ao fim da sessão. Roubar a chave privada de longo prazo não decifra tráfego passado."),
      q(43, 5, "Criptografia", "Por que Argon2id é recomendado para hashing de senhas?", ["É 1000× mais rápido que SHA-256", "É memory-hard e parametrizável em tempo/paralelismo", "Não usa salt", "SHA-256 foi quebrado"], 1, "Argon2id consome RAM de forma intensiva e configurável, encarecendo GPUs e ASICs; também combina resistência a canal lateral. Salt continua obrigatório."),
      q(44, 5, "Inteligência artificial", "Para que serve a divisão por √d_k no attention?", ["Acelerar GPU", "Evitar saturação do softmax com dot products grandes", "Converter para INT8", "Eliminar backprop"], 1, "Com variância 1 por componente, Q·Kᵀ tem variância d_k. Sem escala, softmax satura e os gradientes desaparecem."),
      q(45, 5, "Inteligência artificial", "O que é quantização GGUF INT4?", ["Compilar Python para C++", "Pesos FP16 → INT4 com escala, reduzindo VRAM", "Remover 50% das camadas", "ZIP que exige descompactar tudo"], 1, "INT4 mapeia pesos contínuos para inteiros de 4 bits em blocos com fatores de escala, reduzindo muito a memória com perda pequena de acurácia."),
      q(46, 5, "Literatura", "Qual é a falha da tese dos 'homens extraordinários' em Crime e Castigo?", ["A polícia descobre rápido", "Tratar a vida de forma utilitarista e abstrata, ignorando a consciência moral", "Esquecer dinheiro no cofre", "Confiar em Porfíry"], 1, "Raskólnikov tenta se colocar acima da lei moral; a obra desmonta a ilusão niilista pelo colapso psíquico e pela redenção representada por Sônia."),
      q(47, 5, "Filosofia", "Qual é a estrutura da Primeira Via na Suma Teológica?", ["Argumento ontológico", "Primeiro Motor Imóvel: evitar regresso infinito de motores", "Aposta de Pascal", "Prova teleológica"], 1, "A Primeira Via parte do movimento (potência → ato) e exige um primeiro motor não movido, ato puro. Ontológico é Anselmo; aposta é Pascal; teleológica é a Quinta Via."),
      q(48, 5, "Filosofia", "Na Alegoria da Caverna, qual é a diferença entre doxa e episteme?", ["Doxa é ciência; episteme é ilusão", "Doxa são sombras/opinião; episteme é o conhecimento das Formas", "São sinônimos", "Episteme é retórica sofística"], 1, "Doxa é o conhecimento mutável dos sentidos; episteme é o saber inteligível das Ideias, iluminado pela Ideia do Bem."),
      q(49, 5, "Filosofia / fé", "O que C.S. Lewis alerta em A Abolição do Homem?", ["Ciência criará moral perfeita", "Reduzir valores a condicionamentos produz 'homens sem peito'", "Focar só matemática", "Subjetivismo é indispensável"], 1, "A destruição do Tao (valores objetivos) corta os afetos morais, deixando intelectos sem freio de caráter e vulneráveis à tirania."),
      q(50, 5, "Filosofia / fé", "O que é eudaimonia na Ética a Nicômaco?", ["Prazer momentâneo e riqueza", "Atividade da alma conforme a virtude, regida pela razão", "Sorte aleatória dos deuses", "Eliminação das emoções"], 1, "Eudaimonia é florescimento humano: atividade duradoura da razão segundo arete e phronesis, não emoção passageira nem hedonismo.")
    ]
  };

  function validateExam(exam = MASTER_EXAM) {
    const errors = [];
    if (!exam || !Array.isArray(exam.questions)) return ["banco ausente"];
    if (exam.questions.length !== 50) errors.push("esperadas 50 questões");
    exam.questions.forEach((item, index) => {
      if (item.id !== index + 1) errors.push(`id inválido na posição ${index}`);
      if (!Array.isArray(item.options) || item.options.length !== 4) errors.push(`questão ${item.id} sem 4 alternativas`);
      if (!Number.isInteger(item.answer) || item.answer < 0 || item.answer > 3) errors.push(`gabarito inválido na questão ${item.id}`);
      if (typeof item.comment !== "string" || item.comment.length < 40) errors.push(`comentário ausente na questão ${item.id}`);
    });
    const blocks = exam.blocks.reduce((sum, b) => sum + (b.range[1] - b.range[0] + 1), 0);
    if (blocks !== 50) errors.push("blocos não cobrem 50 questões");
    return errors;
  }

  const api = { MASTER_MODULES, MASTER_EXAM, EXAM_BLOCKS, validateExam };
  global.MASTER_EXAM = MASTER_EXAM;
  global.FORGE10_MASTER = api;
})(typeof window !== "undefined" ? window : globalThis);
