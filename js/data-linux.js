/* ============================================================
   FORGE — data-linux.js — Trilha Linux (piloto de aprofundamento)
   Enriquecido: derivação, exemplos resolvidos, recall, mastery,
   tags, esforço, dicas TDAH, comandos de cabeça, armadilhas.
   Fontes: ver docs/fontes/linux.md
   ============================================================ */

CURRICULUM.linux = {
  name: "Linux",
  icon: "🐧",
  modules: [
    {
      name: "Fundamentos do terminal",
      lessons: [
        L("O terminal e o shell",
          "Entender o que acontece entre digitar um comando e ver a resposta.",
          "Nenhum. Basta um terminal disponível.",
          "O terminal é uma janela de texto para conversar com o computador. O shell é o intérprete que lê o que você digita e chama os programas certos.",
          "Ao pressionar Enter, o shell divide a linha em comando e argumentos, procura o executável no PATH e o executa como um novo processo. O resultado volta pela saída padrão (stdout); mensagens de erro vão para stderr. O prompt mostra usuário, máquina e diretório atual. Saber ler o prompt e distinguir stdout de stderr evita muita confusão.",
          [
            ["shell", "Intérprete de comandos que lê a linha digitada e executa programas."],
            ["PATH", "Lista de diretórios onde o shell procura executáveis."],
            ["stdout", "Saída padrão, onde o programa escreve resultados normais."],
            ["stderr", "Saída de erro padrão, separada da saída normal."]
,
            ["processo", "Programa em execução, com entrada, saída e código de retorno."]
          ],
          {
            ex: ["`echo $SHELL` mostra qual shell está em uso.", "`printf 'oi\\n' > saida.txt` grava stdout em um arquivo."],
            er: ["Confundir terminal (janela) com shell (programa).", "Ignorar mensagens de stderr achando que o comando 'não fez nada'."],
            lab: "Descubra qual shell você usa, exiba o PATH e rode um comando que gere erro para ver o stderr.",
            ref: "The Linux Command Line (Shotts) cap.1; GNU Bash Manual (bash).",
            derivation: "Fluxo: você digita → shell faz parsing (expansões/aspas) → busca o nome no PATH (ou builtin) → fork/exec cria processo → kernel entrega stdout/stderr ao terminal. Por isso o mesmo comando pode 'não existir' se o PATH estiver errado, e erros aparecem separados (fd 2).",
            workedExamples: [
              "Ex.: `echo $SHELL` → imprime `/bin/bash` (o intérprete ativo). Passo: shell expande $SHELL e o echo escreve em stdout.",
              "Ex.: `ls /naoexiste` → mensagem em stderr e código de saída != 0. Conferir com `echo $?` (mostra o status).",
              "Ex.: `printf 'oi\\n' > saida.txt` → nada no terminal (stdout foi redirecionado), mas `cat saida.txt` mostra `oi`."
            ],
            recallQuestions: ["Qual a diferença entre terminal e shell?", "O que é o PATH e quando ele é consultado?", "Para onde vão stdout e stderr por padrão?", "Como ver o código de saída do último comando?"],
            masteryCriteria: ["Explica o fluxo digitar→executar→resposta.", "Distingue stdout de stderr num exemplo real.", "Localiza qual shell/ PATH está em uso."],
            tags: ["terminal", "shell", "PATH", "stdout", "stderr", "fundamentos"],
            estimatedEffort: 25,
            tdahTips: ["Faça 1 comando por vez e leia a saída antes do próximo.", "Regra de bolso: 'stdout = resultado; stderr = aviso/erro'.", "Use `echo $?` logo após um comando para criar o hábito de checar status."],
            mustKnowCommands: ["echo $SHELL", "echo $PATH", "type ls", "echo $?", "pwd"],
            pitfalls: ["Achar que 'não apareceu nada' = sucesso (pode ter ido para arquivo).", "Confundir terminal com shell.", "Esquecer que comando não encontrado geralmente é PATH/nome errado."]
          }
        ),
        L("Navegação e manipulação de arquivos",
          "Mover-se pela árvore de diretórios e manipular arquivos com segurança.",
          "Conhecer o que é um terminal.",
          "O sistema de arquivos é uma árvore que começa em / (raiz). Você está sempre 'em' algum diretório e os comandos agem a partir daí.",
          "Comandos como pwd, ls, cd, mkdir, cp, mv e rm permitem ver e alterar a árvore. Caminhos absolutos começam em /; caminhos relativos partem do diretório atual. Os atalhos . (aqui) e .. (pai) economizam digitação. Antes de apagar ou mover, confira onde está com pwd e o que existe com ls.",
          [
            ["caminho absoluto", "Endereço completo que começa na raiz /."],
            ["caminho relativo", "Endereço calculado a partir do diretório atual."],
            [". e ..", "Atalhos para o diretório atual e para o diretório pai."],
            ["diretório raiz /", "Topo da árvore do sistema de arquivos."]
,
            ["working directory", "Diretório atual onde os comandos serão executados."]
          ],
          {
            ex: ["`cd /etc && pwd` vai para /etc e confirma a posição.", "`cp arquivo.txt copia.txt` duplica um arquivo no mesmo diretório."],
            er: ["Rodar rm em caminho relativo sem conferir o pwd.", "Confundir / (raiz) com ~ (home do usuário)."],
            lab: "Crie uma pasta de treino, entre nela, crie arquivos, copie, renomeie e remova com cuidado.",
            ref: "The Linux Command Line (Shotts) cap.2-4; man ls/cp/mv.",
            derivation: "A árvore é única e enraizada em `/`. Um caminho relativo é resolvido juntando `pwd + / + caminho`; por isso o mesmo `rm arquivo` age em lugares diferentes conforme o diretório atual. `.` e `..` são entradas reais em cada diretório.",
            workedExamples: [
              "Ex.: `pwd` → `/home/joao`; `cd ..` → `pwd` mostra `/home`. Subiu um nível pelo atalho pai.",
              "Ex.: `mkdir -p treino/docs && cd treino` cria e entra; `touch a.txt && cp a.txt docs/` copia; `ls docs` confirma.",
              "Ex.: `mv a.txt notas.txt` renomeia (move dentro do mesmo dir); `ls` mostra só `notas.txt`."
            ],
            recallQuestions: ["Diferença entre caminho absoluto e relativo?", "O que `.` e `..` significam?", "Como confirmar onde você está antes de apagar?", "Qual o efeito de `mv` no mesmo diretório?"],
            masteryCriteria: ["Navega com cd/pwd sem se perder.", "Cria/copia/move/remove em uma pasta de treino.", "Explica diferença entre / e ~."],
            tags: ["arquivos", "navegação", "paths", "bash"],
            estimatedEffort: 30,
            tdahTips: ["Mantra antes de rm: `pwd` → `ls` → só então `rm`.", "Trabalhe numa pasta de treino (nunca em / ou ~ direto).", "Use Tab para completar nomes e evitar erro de digitação."],
            mustKnowCommands: ["pwd", "ls -la", "cd", "mkdir -p", "cp", "mv", "rm -i", "touch"],
            pitfalls: ["Rodar `rm -rf` no diretório errado.", "Confundir / com ~.", "Achar que `mv` sempre copia (ele move/renomeia)."]
          }
        ),
        L("Permissões e propriedade",
          "Ler e ajustar permissões para controlar quem pode ler, alterar ou executar arquivos.",
          "Navegar por diretórios e listar arquivos.",
          "Cada arquivo tem dono, grupo e três tipos de permissão: ler (r), escrever (w) e executar (x).",
          "As permissões aparecem como rwxr-xr--. O primeiro trio é do dono, o segundo do grupo e o terceiro dos demais. chmod altera permissões (simbólico: u+x; octal: 755). chown muda dono/grupo. Permissões corretas protegem o sistema e também evitam erros como 'permission denied'.",
          [
            ["r, w, x", "Permissões de leitura, escrita e execução."],
            ["chmod", "Comando que altera as permissões de um arquivo."],
            ["chown", "Comando que altera dono e grupo de um arquivo."],
            ["dono e grupo", "Identidades usadas para decidir qual trio de permissões se aplica."]
,
            ["princípio do menor privilégio", "Conceder só as permissões necessárias."]
          ],
          {
            ex: ["`chmod u+x script.sh` permite que o dono execute o script.", "`ls -l` mostra as permissões no início da linha."],
            er: ["Usar chmod 777 por preguiça, abrindo acesso demais.", "Confundir permissão de arquivo com permissão do diretório que o contém."],
            lab: "Crie um script, veja que ele não executa, ajuste com chmod e execute.",
            ref: "man7 chmod(1); man7 umask(2); Linux Journey Permissions; DigitalOcean chmod/chown.",
            derivation: "Cada arquivo guarda bits de modo para 3 classes (u,g,o) x 3 ações (r=4,w=2,x=1). O kernel checa a classe aplicável na abertura/execução. Diretório: r lista, w cria/apaga entradas, x atravessa (cd). Por isso `chmod 644` = rw-r--r-- e `755` = rwxr-xr-x.",
            workedExamples: [
              "Ex.: `ls -l script.sh` mostra `-rw-r--r--`; `chmod u+x script.sh` → `-rwxr--r--`; agora `./script.sh` roda.",
              "Ex.: `chmod 640 segredo.txt` → dono lê/escreve (6), grupo lê (4), outros nada (0). Confirme com `ls -l`.",
              "Ex.: `umask` retorna `0022`; novo arquivo nasce 666-022=644, novo dir 777-022=755 (máscara subtrai)."
            ],
            recallQuestions: ["O que significam r, w e x para arquivos e para diretórios?", "Como ler `rwxr-xr--`?", "Diferença entre chmod simbólico e octal?", "O que o umask faz?"],
            masteryCriteria: ["Lê uma linha de `ls -l` e identifica dono/grupo/outros.", "Ajusta permissão com chmod (simbólico e octal).", "Explica por que 777 é perigoso."],
            tags: ["permissões", "chmod", "chown", "umask", "segurança"],
            estimatedEffort: 35,
            tdahTips: ["Decore o trio: r=4, w=2, x=1 (some).", "Antes de chmod, escreva em voz alta: 'quem precisa de quê?'.", "Evite 777; prefira o mínimo que funciona."],
            mustKnowCommands: ["ls -l", "chmod u+x", "chmod 644", "chmod 755", "chown", "umask", "id"],
            pitfalls: ["Usar 777 para 'resolver' permission denied.", "Confundir permissão do arquivo com a do diretório pai.", "Esquecer o x no diretório (impede cd/atravessar)."]
          }
        ),
        L("Redirecionamento e pipes",
          "Conectar comandos para montar fluxos de trabalho simples.",
          "Executar comandos básicos e entender stdout/stderr.",
          "Cada comando lê de uma entrada e escreve em saídas; o shell permite ligar uma na outra.",
          "O operador > redireciona stdout para arquivo (sobrescreve) e >> anexa. < lê de arquivo. 2> captura stderr. O pipe | liga stdout de um comando na entrada do próximo. Compor comandos pequenos é o estilo Unix: cada um faz uma coisa bem.",
          [
            ["> e >>", "Redirecionam stdout para arquivo, sobrescrevendo ou anexando."],
            ["2>", "Redireciona a saída de erro padrão."],
            ["pipe |", "Conecta a saída de um comando à entrada do próximo."],
            ["stdin", "Entrada padrão, de onde o comando lê dados."]
,
            ["filtro", "Comando que l? entrada, transforma e produz saída (estilo Unix)."]
          ],
          {
            ex: ["`ls -1 | wc -l` conta quantos itens existem no diretório.", "`comando 2> erros.txt` guarda apenas as mensagens de erro."],
            er: ["Usar > quando queria >> e apagar o conteúdo anterior.", "Esquecer de tratar stderr e achar que o pipe pegou o erro."],
            lab: "Liste arquivos, filtre com grep e conte linhas usando pipes.",
            ref: "GNU Bash Manual (Redirections/Pipelines); TLDP Bash Guide cap. redirecionamento.",
            derivation: "Todo processo abre fd 0=stdin,1=stdout,2=stderr. O shell, antes do exec, rearranja esses fds: `>` abre arquivo e duplica em fd1; `2>` em fd2; `|` cria um pipe (kernel buffer) ligando fd1 do esquerdo ao fd0 do direito. Por isso pipe transporta stdout, não stderr.",
            workedExamples: [
              "Ex.: `echo 'ola' > f.txt` cria/sobrescreve; `echo 'mais' >> f.txt` anexa; `cat f.txt` mostra 2 linhas.",
              "Ex.: `ls /naoexiste 2> err.txt` → nada no terminal; `cat err.txt` guarda a mensagem de erro.",
              "Ex.: `ls -1 | wc -l` → ls gera linhas em stdout, pipe entrega ao wc que conta; resultado: número de itens."
            ],
            recallQuestions: ["Diferença entre > e >>?", "Por que `2>` é separado de `>`?", "O que o pipe conecta exatamente?", "Como redirecionar stdout e stderr juntos (bash)?"],
            masteryCriteria: ["Redireciona stdout e stderr separadamente.", "Monta um pipeline de 2-3 comandos.", "Explica por que ordem `> arq 2>&1` importa."],
            tags: ["pipe", "redirecionamento", "stdout", "stderr", "bash"],
            estimatedEffort: 35,
            tdahTips: ["Desenhe mentalmente: comando → (1) tela, (2) arquivo; erro → (2) separado.", "Teste cada comando sozinho antes de montar o pipe.", "Use `cat arquivo` para confirmar o que foi gravado."],
            mustKnowCommands: ["cmd > arq", "cmd >> arq", "cmd 2> err.txt", "cmd1 | cmd2", "cmd > out.txt 2>&1"],
            pitfalls: ["Usar > e perder conteúdo que queria manter (queria >>).", "Achar que pipe pega stderr (não pega).", "Inverter ordem em `2>&1 > arq` (stderr não vai pro arquivo)."]
          }
        )
      ]
    },
    {
      name: "Processos e serviços",
      lessons: [
        L("Processos e sinais",
          "Identificar processos em execução e controlá-los com segurança.",
          "Saber rodar comandos no terminal.",
          "Um processo é um programa em execução. O sistema operacional dá a cada um um PID e recursos.",
          "Ferramentas como ps, top e pgrep mostram processos. Sinais são mensagens enviadas a processos: SIGTERM pede encerramento educado; SIGKILL força a parada. kill envia sinais por PID. Saber observar antes de matar evita derrubar o serviço errado.",
          [
            ["processo", "Programa em execução com PID, memória e estado."],
            ["PID", "Identificador numérico único de um processo."],
            ["sinal", "Notificação enviada a um processo para controlar seu comportamento."],
            ["SIGTERM/SIGKILL", "Pedido de término gentil versus encerramento forçado."]
,
            ["foreground/background", "Execu??o ocupando o terminal ou rodando ao fundo."]
          ],
          {
            ex: ["`ps aux | grep ssh` lista processos relacionados a ssh.", "`kill -TERM 1234` pede que o processo 1234 termine."],
            er: ["Usar kill -9 como primeira tentativa, sem dar chance de salvar estado.", "Matar processo pelo PID errado."],
            lab: "Inicie um processo em segundo plano, encontre seu PID e encerre-o.",
            ref: "man ps/kill; LinuxCommand.org (processos); man7 signal(7).",
            derivation: "Ao executar, o shell faz fork+exec: nasce um processo com PID próprio e um pai (PPID). O kernel agenda CPU e entrega sinais (mensagens assíncronas). SIGTERM (15) pode ser tratado (permite cleanup); SIGKILL (9) não pode ser capturado — por isso é último recurso.",
            workedExamples: [
              "Ex.: `sleep 300 &` cria processo em background; `echo $!` mostra o PID; `ps -p $!` confirma rodando.",
              "Ex.: `kill 1234` (SIGTERM padrão) pede término; se não sair, `kill -9 1234` força (sem cleanup).",
              "Ex.: `ps aux | grep ssh` filtra processos; a coluna PID identifica o alvo antes de sinalizar."
            ],
            recallQuestions: ["O que é PID e PPID?", "Diferença entre SIGTERM e SIGKILL?", "Como achar o PID de um processo?", "Por que evitar kill -9 como 1ª opção?"],
            masteryCriteria: ["Lista e filtra processos (ps/top/pgrep).", "Envia SIGTERM e confirma término.", "Explica risco de matar PID errado."],
            tags: ["processos", "PID", "sinais", "ps", "kill"],
            estimatedEffort: 30,
            tdahTips: ["Regra: observe (ps) → confirme PID → SIGTERM → só então -9.", "Nunca copie um PID de um exemplo antigo; sempre confira ao vivo."],
            mustKnowCommands: ["ps aux", "top", "pgrep -a nome", "kill PID", "kill -9 PID", "sleep 10 &", "jobs"],
            pitfalls: ["Usar kill -9 primeiro e corromper estado.", "Matar o PID errado (confundir processos parecidos).", "Achar que fechar o terminal sempre mata o processo (depende de nohup/job control)."]
          }
        ),
        L("systemd e gerenciamento de serviços",
          "Usar systemctl para iniciar, parar e inspecionar serviços.",
          "Entender o que é um processo.",
          "Em distribuições modernas, o systemd é o primeiro processo (PID 1) e gerencia serviços do sistema.",
          "Um serviço é descrito por uma unit. Com systemctl você inicia (start), para (stop), habilita no boot (enable) e verifica status. Estados como active, inactive e failed indicam a saúde do serviço. O systemd também cuida de dependências entre serviços.",
          [
            ["systemd", "Sistema de init e gerenciador de serviços usado na maioria das distros."],
            ["unit", "Arquivo/objeto que descreve um recurso gerenciado pelo systemd."],
            ["systemctl", "Ferramenta de linha de comando para controlar o systemd."],
            ["enable vs start", "Habilitar no boot é diferente de iniciar agora."]
,
            ["journal", "Registro centralizado de logs mantido pelo systemd."]
          ],
          {
            ex: ["`systemctl status ssh` mostra se o serviço SSH está ativo.", "`sudo systemctl restart nginx` reinicia o servidor web."],
            er: ["Confundir enable (persistir no boot) com start (rodar agora).", "Tentar diagnosticar serviço sem olhar o status e os logs."],
            lab: "Liste serviços ativos e inspecione o status de um serviço do seu sistema.",
            ref: "Red Hat RHEL9 Managing systemd; freedesktop systemctl(1); systemd cheat sheet.",
            derivation: "systemd (PID 1) lê units (arquivos .service) que declaram ExecStart, dependências e restart policy. `start` pede execução agora; `enable` cria symlink no target de boot (não inicia). O gerenciador rastreia estado (active/failed) e código de saída.",
            workedExamples: [
              "Ex.: `systemctl status ssh` → mostra Active (running) / Main PID / últimas linhas de log. Primeiro passo de diagnóstico.",
              "Ex.: `sudo systemctl enable --now nginx` habilita no boot e inicia agora (combina enable+start).",
              "Ex.: serviço falhou: `systemctl status nome` mostra 'failed' e saída; aí `journalctl -u nome -b` detalha a causa."
            ],
            recallQuestions: ["Diferença entre start e enable?", "O que significa um serviço 'failed'?", "Qual o papel do PID 1?", "Onde ver por que um serviço falhou?"],
            masteryCriteria: ["Consulta status de um serviço real.", "Explica enable vs start sem confundir.", "Usa status+logs para um diagnóstico básico."],
            tags: ["systemd", "systemctl", "serviços", "boot", "linux"],
            estimatedEffort: 35,
            tdahTips: ["Sequência fixa: status → logs → ação (restart) → status de novo.", "Lembre: 'enable = no boot; start = agora'."],
            mustKnowCommands: ["systemctl status <svc>", "sudo systemctl start/stop <svc>", "sudo systemctl enable --now <svc>", "systemctl list-units --type=service"],
            pitfalls: ["Achar que enable inicia o serviço agora (não inicia).", "Reiniciar em loop sem ler o status/log.", "Editar unit sem `daemon-reload` (quando aplicável)."]
          }
        ),
        L("Logs e journalctl",
          "Ler logs para entender o que o sistema e os serviços fizeram.",
          "Conhecer systemd e o conceito de serviço.",
          "Logs são o diário do sistema: registram eventos, avisos e erros em ordem temporal.",
          "O journalctl lê o diário do systemd. Você pode filtrar por serviço (-u), por tempo, por prioridade ou pela inicialização atual (-b). Ler logs é a primeira habilidade de diagnóstico: antes de 'chutar' uma solução, veja o que realmente aconteceu.",
          [
            ["log", "Registro cronológico de eventos do sistema ou de um programa."],
            ["journalctl", "Ferramenta para consultar o journal do systemd."],
            ["filtro por unidade", "Seleção de logs de um serviço específico com -u."],
            ["prioridade", "Nível de severidade da mensagem (info, warning, error...)."]
,
            ["boot", "Inicialização do sistema, usada como ponto de recorte dos logs."]
          ],
          {
            ex: ["`journalctl -u ssh -b` mostra logs do SSH desde o boot atual.", "`journalctl -p err` filtra apenas erros."],
            er: ["Ler logs sem filtrar e se perder no volume.", "Ignorar o horário do evento e confundir erros antigos com o problema atual."],
            lab: "Consulte os logs do boot atual e filtre por um serviço específico.",
            ref: "Red Hat RHEL9 Using journalctl/log files; man journalctl(1); SUSE systemd/journal.",
            derivation: "systemd-journald coleta stdout/stderr de serviços, mensagens do kernel e syslog, e guarda com metadados (unidade, PID, prioridade, boot). `journalctl` consulta esse índice estruturado, por isso filtrar por -u/-b/-p é rápido e preciso.",
            workedExamples: [
              "Ex.: `journalctl -u ssh -b` → só mensagens do ssh do boot atual; use PageDown/`q` para navegar.",
              "Ex.: `journalctl -p err -b` → só erros desde o boot; reduz ruído para achar a causa.",
              "Ex.: `journalctl --since '10 min ago'` limita ao intervalo do incidente que você acabou de causar."
            ],
            recallQuestions: ["O que o journalctl consulta?", "Como filtrar logs por serviço e por boot?", "Por que filtrar por tempo ajuda no diagnóstico?", "O que significa prioridade err/warning?"],
            masteryCriteria: ["Filtra logs por unidade e por boot.", "Usa prioridade/tempo para reduzir ruído.", "Relaciona um erro de log a um serviço."],
            tags: ["logs", "journalctl", "diagnóstico", "systemd"],
            estimatedEffort: 30,
            tdahTips: ["Sempre aplique um filtro (-u ou -b) antes de ler.", "Comece pelo fim: `journalctl -u svc -e` (últimas linhas).", "Anote o horário do erro para cruzar com o evento."],
            mustKnowCommands: ["journalctl -b", "journalctl -u <svc> -b", "journalctl -p err -b", "journalctl --since '10 min ago'", "journalctl -e"],
            pitfalls: ["Ler tudo sem filtro e desistir.", "Confundir erro antigo com o incidente atual (cheque timestamp/boot).", "Ignorar logs e 'chutar' a correção."]
          }
        )
      ]
    },
    {
      name: "Redes e segurança",
      lessons: [
        L("Agendamento com cron",
          "Agendar tarefas repetitivas com crontab.",
          "Conhecer comandos básicos e edição de arquivos.",
          "Cron executa comandos em horários definidos, mesmo quando você não está logado.",
          "Cada usuário tem uma crontab com linhas no formato: minuto hora dia-do-mês mês dia-da-semana comando. O daemon cron acorda a cada minuto e dispara o que bate com o horário. É ideal para backups, limpezas e rotinas periódicas.",
          [
            ["cron", "Serviço que executa tarefas agendadas em horários definidos."],
            ["crontab", "Arquivo/tabela de agendamentos de um usuário."],
            ["campo de tempo", "Posição que define minuto, hora, dia, mês ou dia da semana."],
            ["daemon", "Processo que roda em segundo plano prestando serviço."]
,
            ["idempotência prática", "Agendar tarefa que possa rodar de novo sem causar dano."]
          ],
          {
            ex: ["`0 2 * * * /usr/local/bin/backup.sh` roda todo dia às 02:00.", "`*/5 * * * * comando` roda a cada 5 minutos."],
            er: ["Esquecer que cron usa ambiente mínimo (PATH diferente).", "Não registrar log da tarefa e ficar sem saber se rodou."],
            lab: "Crie uma tarefa que escreva a data em um arquivo a cada minuto e verifique o resultado.",
            ref: "Red Hat RHEL7 Automating with cron; crontab(5); Red Hat blog cron.",
            derivation: "crond compara o relógio atual com os 5 campos (min hora dom mês dow). `*` casa qualquer valor; `*/5` passo. O comando roda num shell não-interativo com PATH reduzido — por isso caminhos absolutos e redirecionamento de log são essenciais.",
            workedExamples: [
              "Ex.: `crontab -e` e adicione `* * * * * date >> /tmp/datas.txt` → a cada minuto anexa a data; confira com `tail -f /tmp/datas.txt`.",
              "Ex.: `0 2 * * * /usr/local/bin/backup.sh >> /var/log/backup.log 2>&1` roda às 02:00 e guarda stdout+stderr.",
              "Ex.: `crontab -l` lista agendamentos atuais (não esqueça de conferir depois de editar)."
            ],
            recallQuestions: ["Quais são os 5 campos de tempo do cron?", "Por que usar caminho absoluto no comando do cron?", "Como registrar a saída de uma tarefa agendada?", "Como listar suas crontabs?"],
            masteryCriteria: ["Escreve uma linha de cron válida para um horário dado.", "Agenda, verifica execução e remove a tarefa de teste.", "Explica o problema do PATH no cron."],
            tags: ["cron", "crontab", "agendamento", "automação"],
            estimatedEffort: 30,
            tdahTips: ["Teste o comando manualmente ANTES de agendar.", "Sempre redirecione saída para um log (senão você não vê falhas).", "Use `crontab -l` para confirmar o que ficou salvo."],
            mustKnowCommands: ["crontab -e", "crontab -l", "crontab -r", "systemctl status cron"],
            pitfalls: ["PATH diferente no cron (comando 'não encontrado').", "Não logar saída e não saber se falhou.", "Editar e esquecer de salvar/sair corretamente no editor."]
          }
        ),
        L("Fundamentos de redes TCP/IP",
          "Entender IP, porta, DNS e gateway para diagnosticar conectividade.",
          "Nenhum. Ajuda saber o que é um processo.",
          "Dois computadores conversam por endereços (IP) e portas, seguindo regras (protocolos).",
          "Um IP identifica um host; uma porta identifica um serviço naquele host. DNS traduz nomes em IPs. O gateway leva pacotes para fora da rede local. Ferramentas como ip, ping, ss e curl ajudam a testar cada camada do problema.",
          [
            ["endereço IP", "Identificador de um host em uma rede."],
            ["porta", "Número que identifica um serviço em um host."],
            ["DNS", "Sistema que traduz nomes de domínio em endereços IP."],
            ["gateway", "Roteador que conecta a rede local a outras redes."]
,
            ["interface", "Dispositivo de rede pelo qual o host envia e recebe pacotes."]
          ],
          {
            ex: ["`ip addr` mostra os endereços IP das interfaces.", "`ping -c 3 8.8.8.8` testa conectividade básica."],
            er: ["Confundir falha de DNS com falha de rede.", "Achar que ping usa porta TCP (ele usa ICMP)."],
            lab: "Descubra seu IP, teste ping para um IP e para um nome de domínio.",
            ref: "LinuxDoc Network Admin Guide; man ip/ss; RFC 791 (IP, referência).",
            derivation: "Camadas (modelo prático): link → IP (entrega entre hosts) → TCP/UDP (entrega por porta) → aplicação (HTTP/DNS). Diagnóstico desce/sobe camadas: tem IP? chega no gateway? resolve DNS? porta aberta? Por isso ping (ICMP) pode funcionar mesmo com HTTP quebrado.",
            workedExamples: [
              "Ex.: `ip addr` mostra `inet 192.168.1.10/24` na interface — seu IP local.",
              "Ex.: `ping -c 2 8.8.8.8` OK mas `ping -c 2 google.com` falha → rede ok, DNS é o problema.",
              "Ex.: `ss -tlnp` lista portas TCP em escuta e qual processo as abriu (ex.: :22 sshd)."
            ],
            recallQuestions: ["O que um IP identifica? E uma porta?", "Para que serve o DNS?", "Por que ping pode funcionar e o site não?", "Qual comando mostra portas em escuta?"],
            masteryCriteria: ["Identifica seu IP e gateway.", "Distingue falha de DNS de falha de rede com testes.", "Lista portas em escuta com ss."],
            tags: ["redes", "TCP/IP", "DNS", "porta", "ip", "ss"],
            estimatedEffort: 40,
            tdahTips: ["Diagnostique por camadas: IP → gateway → DNS → porta (uma de cada vez).", "Anote o resultado de cada teste antes do próximo."],
            mustKnowCommands: ["ip addr", "ip route", "ping -c 3 <ip>", "ss -tlnp", "curl -I https://exemplo.com", "resolvectl status"],
            pitfalls: ["Culpar DNS quando era rota/gateway.", "Achar que ping testa porta TCP.", "Confundir IP privado (192.168.x) com IP público."]
          }
        ),
        L("SSH, firewall e acesso remoto",
          "Acessar máquinas com SSH e entender o papel básico do firewall.",
          "Fundamentos de redes e noção de serviço.",
          "SSH cria um canal criptografado para controlar outra máquina pela rede.",
          "O cliente ssh conecta ao servidor sshd, normalmente na porta 22. Chaves SSH autenticam com mais segurança que senha. O firewall filtra conexões por porta/origem: no Ubuntu o ufw simplifica; nftables é o framework moderno no kernel. Regra de ouro: antes de ativar firewall remoto, permita a porta 22 para não se trancar do lado de fora.",
          [
            ["SSH", "Protocolo de acesso remoto seguro com criptografia."],
            ["chave SSH", "Par de chaves usado para autenticação sem senha."],
            ["firewall", "Conjunto de regras que permite ou bloqueia tráfego de rede."],
            ["porta 22", "Porta padrão do serviço SSH."]
,
            ["superfície de ataque", "Conjunto de pontos expostos a tentativa de acesso."]
          ],
          {
            ex: ["`ssh usuario@192.168.1.10` abre uma sessão remota.", "`sudo ufw allow 22/tcp` libera acesso SSH no firewall."],
            er: ["Ativar firewall remoto sem liberar a porta 22 e se trancar do lado de fora.", "Expor SSH com senha fraca na internet."],
            lab: "Revise a configuração de firewall local e simule as regras necessárias para um servidor SSH.",
            ref: "OpenSSH manuais; Ubuntu ufw/firewall docs; LinuxDoc Firewall HOWTO (nftables).",
            derivation: "SSH: cliente negocia criptografia com sshd (porta 22) e autentica (senha ou chave pública). Firewall (netfilter/nftables) avalia pacotes por regras; ufw gera regras por você. 'Default deny' + liberar portas mínimas reduz superfície de ataque. Ordem importa: libere 22 antes de habilitar.",
            workedExamples: [
              "Ex.: `ssh aluno@192.168.1.10` → pede senha/chave e abre shell remoto; `exit` volta.",
              "Ex.: `ssh-keygen -t ed25519` gera par de chaves; `ssh-copy-id usuario@host` instala a pública (login sem senha).",
              "Ex.: `sudo ufw allow 22/tcp && sudo ufw enable` — libera SSH ANTES de ativar; `sudo ufw status` confirma."
            ],
            recallQuestions: ["O que o SSH garante em relação a texto puro?", "Por que chave é melhor que senha?", "Qual a regra de ouro ao ativar firewall remoto?", "Diferença entre ufw e nftables?"],
            masteryCriteria: ["Explica o fluxo de conexão SSH.", "Monta regra ufw que não trava o acesso.", "Sabe checar status do firewall."],
            tags: ["ssh", "firewall", "ufw", "nftables", "segurança", "rede"],
            estimatedEffort: 35,
            tdahTips: ["Checklist antes de `ufw enable`: 1) allow 22  2) status  3) enable.", "Guarde uma sessão SSH aberta enquanto testa firewall."],
            mustKnowCommands: ["ssh user@host", "ssh-keygen -t ed25519", "sudo ufw status", "sudo ufw allow 22/tcp", "sudo ufw enable"],
            pitfalls: ["Ativar firewall remoto sem liberar 22 (lockout).", "Deixar senha fraca no SSH exposto.", "Confundir ufw (frontend) com nftables (kernel) e misturar ferramentas."]
          }
        )
      ]
    },
    {
      name: "Administração avançada",
      lessons: [
        L("Usuários, grupos e sudo",
          "Gerenciar identidades e permissões administrativas com cautela.",
          "Permissões básicas de arquivos.",
          "Linux é multiusuário: cada pessoa e serviço deve ter a identidade e o privilégio mínimos necessários.",
          "Contas ficam em /etc/passwd e grupos em /etc/group. useradd/adduser cria usuários; usermod altera grupos. sudo concede privilégios administrativos de forma auditável. O princípio do menor privilégio reduz danos de erros e invasões.",
          [
            ["usuário", "Identidade com UID usada para autenticação e posse de arquivos."],
            ["grupo", "Conjunto de usuários que compartilha permissões."],
            ["sudo", "Mecanismo para executar comandos com privilégios elevados."],
            ["menor privilégio", "Dar apenas as permissões estritamente necessárias."]
,
            ["auditoria", "Registro de ações administrativas para rastreabilidade."]
          ],
          {
            ex: ["`sudo usermod -aG docker alice` adiciona alice ao grupo docker.", "`id alice` mostra UID e grupos da conta."],
            er: ["Trabalhar logado como root o tempo todo.", "Dar sudo a quem só precisava de um grupo específico."],
            lab: "Inspecione seu usuário com id e entenda de onde vêm as permissões.",
            ref: "Debian Reference (contas); man sudo/sudoers; Linux Journey permissions/users.",
            derivation: "O kernel decide acesso por UID/GID numéricos (não por nome). /etc/passwd mapeia nome→UID; /etc/group define membros. `sudo` verifica /etc/sudoers e executa como root (ou outro), registrando em log — por isso é auditável, diferente de virar root direto.",
            workedExamples: [
              "Ex.: `id` mostra `uid=1000(joao) gid=1000(joao) groups=...,sudo` — suas identidades efetivas.",
              "Ex.: `sudo useradd -m maria && sudo passwd maria` cria usuária com home e define senha.",
              "Ex.: `sudo usermod -aG docker maria` adiciona grupo suplementar (note o -a para não sobrescrever grupos)."
            ],
            recallQuestions: ["O que UID/GID representam?", "Por que sudo é preferível a logar como root?", "O que `usermod -aG` faz?", "O que é princípio do menor privilégio?"],
            masteryCriteria: ["Lê a saída de `id` e explica grupos.", "Descreve como dar acesso mínimo a um usuário.", "Evita uso permanente de root."],
            tags: ["usuários", "grupos", "sudo", "segurança", "admin"],
            estimatedEffort: 35,
            tdahTips: ["Sempre rode `id` antes/depois de mudar grupos para confirmar.", "Regra: precisei de root? use sudo numa linha, não uma sessão root inteira."],
            mustKnowCommands: ["id", "whoami", "sudo <cmd>", "sudo useradd -m <u>", "sudo usermod -aG <grupo> <u>", "groups"],
            pitfalls: ["Usar usermod -G (sem -a) e remover o usuário de outros grupos.", "Ficar logado como root.", "Dar sudo pleno quando bastava um grupo (ex.: docker)."]
          }
        ),
        L("Armazenamento, partições e LVM",
          "Entender como discos viram espaço utilizável pelo sistema.",
          "Navegação no sistema de arquivos.",
          "Um disco precisa ser particionado, formatado com um sistema de arquivos e montado em um diretório.",
          "Partições dividem o disco; o sistema de arquivos (ext4, xfs...) organiza os dados; a montagem conecta esse sistema a um caminho como /home. LVM adiciona uma camada flexível: volumes lógicos podem crescer mais facilmente que partições fixas. df e lsblk ajudam a enxergar o uso.",
          [
            ["partição", "Divisão lógica de um disco."],
            ["sistema de arquivos", "Estrutura que organiza arquivos dentro de uma partição/volume."],
            ["montagem", "Ato de tornar um sistema de arquivos acessível em um diretório."],
            ["LVM", "Gerenciador de volumes lógicos que dá flexibilidade ao armazenamento."]
,
            ["bloco", "Dispositivo que oferece dados em blocos, como discos e SSDs."]
          ],
          {
            ex: ["`lsblk` mostra discos, partições e pontos de montagem.", "`df -h` exibe espaço livre em formato legível."],
            er: ["Confundir disco, partição e ponto de montagem.", "Formatar a partição errada por não conferir o dispositivo."],
            lab: "Use lsblk e df -h para mapear o armazenamento da sua máquina.",
            ref: "man lsblk/df/mount; Red Hat storage docs; ArchWiki (LVM, referência conceitual).",
            derivation: "Caminho dos dados: disco físico → partição (tabela GPT/MBR) → sistema de arquivos (mkfs) → mount em um diretório. LVM insere PV→VG→LV entre disco e FS, permitindo redimensionar LV sem reparticionar. `lsblk` mostra a árvore; `df` mostra uso por FS montado.",
            workedExamples: [
              "Ex.: `lsblk` → vê `sda` com `sda1` montado em `/` e `sda2` em `/home` (disco→partição→ponto de montagem).",
              "Ex.: `df -h` → `/dev/sda1  50G  20G  30G  40% /` (tamanho/usado/livre/uso).",
              "Ex.: `sudo mount /dev/sdb1 /mnt` monta; `umount /mnt` desmonta (sempre confira o dispositivo antes)."
            ],
            recallQuestions: ["Diferença entre disco, partição e montagem?", "O que `df -h` mostra?", "Para que serve o LVM?", "Por que conferir o dispositivo antes de formatar?"],
            masteryCriteria: ["Lê a saída do lsblk identificando discos e montagens.", "Explica o caminho disco→partição→FS→mount.", "Sabe verificar espaço com df -h."],
            tags: ["armazenamento", "partições", "LVM", "mount", "df", "lsblk"],
            estimatedEffort: 40,
            tdahTips: ["Desenhe a árvore: disco > partição > montagem.", "Nunca rode mkfs sem conferir 2x o nome do dispositivo (`lsblk`).", "Use -h (humano) em df/ls para números legíveis."],
            mustKnowCommands: ["lsblk", "df -h", "mount", "umount", "blkid"],
            pitfalls: ["Formatar o dispositivo errado (perda de dados).", "Confundir espaço do disco com espaço da partição montada.", "Achar que desmontar apaga dados (não apaga)."]
          }
        ),
        L("Shell scripting",
          "Automatizar tarefas repetitivas com scripts bash simples e seguros.",
          "Comandos básicos, pipes e permissões.",
          "Um script é um arquivo de comandos executados em sequência pelo shell.",
          "Comece com um shebang (#!/usr/bin/env bash). Use variáveis, condicionais e loops para controlar o fluxo. Cite variáveis (\"$var\") para evitar quebras com espaços. Teste em pequeno antes de automatizar em produção. Scripts transformam conhecimento de terminal em automação reproduzível.",
          [
            ["shebang", "Primeira linha que indica qual interpretador executará o script."],
            ["variável", "Nome que guarda um valor reutilizável no script."],
            ["condicional", "Estrutura que executa blocos diferentes conforme uma condição."],
            ["exit code", "Código numérico que indica sucesso (0) ou falha (não zero)."]
,
            ["idempotência", "Propriedade de poder repetir a ação sem efeitos indesejados extras."]
          ],
          {
            ex: ["`#!/usr/bin/env bash` no topo permite executar com ./script.sh.", "`if [ -f \"$1\" ]; then echo ok; fi` testa se um arquivo existe."],
            er: ["Não citar variáveis e quebrar caminhos com espaço.", "Ignorar códigos de saída e continuar após erro."],
            lab: "Escreva um script que receba um diretório e conte quantos arquivos .txt existem nele.",
            ref: "GNU Bash Manual; TLDP Bash Guide for Beginners; ShellCheck (lint).",
            derivation: "O kernel lê o shebang e invoca o interpretador; o shell executa linha a linha, expandindo variáveis. Cada comando retorna exit code (0=ok, !=0=erro) acessível em `$?`. `set -e`/testes de condição usam isso para controlar fluxo; aspas impedem word-splitting em nomes com espaço.",
            workedExamples: [
              "Ex.: arquivo `oi.sh`:\n```bash\n#!/usr/bin/env bash\necho \"Olá, $(whoami)\"\n```\n`chmod +x oi.sh && ./oi.sh` → imprime saudação.",
              "Ex.: `arq=\"meu arquivo.txt\"; if [ -f \"$arq\" ]; then echo existe; fi` — aspas preservam o espaço.",
              "Ex.: `grep termo f.txt; echo $?` → 0 se achou, 1 se não; use isso em `if` para decidir."
            ],
            recallQuestions: ["Para que serve o shebang?", "Por que citar variáveis em bash?", "O que significa exit code 0?", "Como tornar um script executável?"],
            masteryCriteria: ["Cria e executa um script com shebang.", "Usa variável citada e uma condicional simples.", "Checa exit code de um comando."],
            tags: ["bash", "script", "automação", "shell"],
            estimatedEffort: 45,
            tdahTips: ["Comece com 3 linhas: shebang + um echo + um comando real.", "Rode com `bash -x script.sh` para ver a execução passo a passo (debug).", "Teste em pasta de treino, nunca direto em produção."],
            mustKnowCommands: ["chmod +x script.sh", "./script.sh", "bash -x script.sh", "echo $?", "#!/usr/bin/env bash"],
            pitfalls: ["Variável sem aspas quebra em nomes com espaço.", "Ignorar exit code e seguir após erro.", "Faltar `chmod +x` ou shebang e achar que 'não roda'."]
          }
        ),
        L("Backup e recuperação",
          "Planejar cópias e restaurar dados com confiança.",
          "Arquivos, permissões e uso básico do terminal.",
          "Backup só existe de verdade quando a restauração foi testada.",
          "Uma boa estratégia define o que copiar, para onde, com que frequência e como validar. Ferramentas como tar e rsync copiam arquivos; snapshots e versionamento ajudam em camadas. Regra prática: mantenha cópias em locais diferentes e teste a restauração periodicamente.",
          [
            ["backup", "Cópia de dados feita para permitir recuperação."],
            ["restauração", "Processo de recuperar dados a partir do backup."],
            ["rsync", "Ferramenta de sincronização/cópia incremental de arquivos."],
            ["tar", "Utilitário para empacotar arquivos em um arquivo só (tarball)."]
,
            ["redundância", "Manter mais de uma cópia para resistir a falhas."]
          ],
          {
            ex: ["`tar -czf backup.tar.gz pasta/` cria um arquivo compactado da pasta.", "`rsync -av origem/ destino/` sincroniza preservando atributos."],
            er: ["Nunca testar a restauração.", "Guardar o único backup no mesmo disco do original."],
            lab: "Crie um tarball de uma pasta de teste e restaure em outro local para validar.",
            ref: "man tar/rsync; The Linux Command Line (Shotts) cap. arquivos/arquivamento.",
            derivation: "Backup = cópia + verificação + restauração testada. `tar` empacota (e com -z comprime) preservando estrutura; `rsync` copia só diferenças (incremental) e pode preservar permissões (-a). O risco real não é 'não ter backup', é 'não conseguir restaurar'.",
            workedExamples: [
              "Ex.: `tar -czf backup.tar.gz pasta/` cria; `mkdir restaura && tar -xzf backup.tar.gz -C restaura` extrai; `diff -r pasta/ restaura/pasta/` confirma.",
              "Ex.: `rsync -avh origem/ destino/` sincroniza; rodar de novo copia só o que mudou (incremental).",
              "Ex.: checklist: 1) rodou? 2) arquivo existe? 3) restaurou? 4) conteúdo igual ao original?"
            ],
            recallQuestions: ["Por que testar restauração é obrigatório?", "Diferença entre tar e rsync?", "O que a opção -a do rsync preserva?", "Por que não deixar backup só no mesmo disco?"],
            masteryCriteria: ["Cria um tarball e restaura em outro diretório.", "Usa rsync para sincronizar uma pasta.", "Explica a regra 3-2-1 de forma simples (cópias locais diferentes)."],
            tags: ["backup", "restore", "tar", "rsync", "admin"],
            estimatedEffort: 35,
            tdahTips: ["Sempre feche o ciclo: criar → restaurar → comparar (não pare no 'criar').", "Nomeie backups com data: `backup-2026-12-19.tar.gz`."],
            mustKnowCommands: ["tar -czf bkp.tar.gz pasta/", "tar -xzf bkp.tar.gz -C destino/", "rsync -avh origem/ destino/", "diff -r a/ b/"],
            pitfalls: ["Nunca testar a restauração.", "Backup único no mesmo disco (falha do disco = perde tudo).", "Confundir sincronizar (rsync espelha, pode propagar deleção) com backup versionado."]
          }
        )
      ]
    }
  ]
};
