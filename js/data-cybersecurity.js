/* ============================================================
   FORGE — data-cybersecurity.js
   Trilha Cybersecurity: CS.N1 a CS.N8 (48 aulas).

   Esta trilha é independente e tem progressão interna própria
   (CS.N1–CS.N8). Na estrutura geral ela ocupa o nível N6.

   Regras de segurança da trilha:
   - Conteúdo exclusivamente educacional e defensivo.
   - Prática apenas em VM própria, container isolado, CTF autorizado,
     aplicação de treinamento controlada ou laboratório explicitamente
     autorizado.
   - Ataque e defesa são apresentados juntos, em ambiente controlado.
   - Não há instruções para comprometer sistemas reais de terceiros,
     malware operacional ou exploits direcionados.
   ============================================================ */

const CS_MODULES = [];

/* ============================================================
   CS.N1 — FUNDAMENTOS DE SEGURANÇA DIGITAL
   ============================================================ */

CS_MODULES.push(GM("CS.N1 — Fundamentos de segurança digital", [
  [
    "O que é Cybersecurity e o triângulo CIA",
    "Por que uma empresa pode perder milhões mesmo sem nenhum invasor derrubar um servidor?",
    "Segurança é tratada como sinônimo de 'esconder dados', então controles de disponibilidade e integridade ficam de fora e o prejuízo aparece por outro eixo.",
    "Segurança é manter três promessas ao mesmo tempo: quem pode ler, quem pode alterar e quem pode usar o serviço.",
    "Confidencialidade protege contra leitura não autorizada; integridade protege contra alteração não autorizada ou não detectada; disponibilidade garante acesso legítimo quando necessário. Um incidente pode ferir mais de um eixo: ransomware ataca disponibilidade e integridade; vazamento de token ataca confidencialidade; log apagado ataca integridade e auditoria.\n\nRequisitos verificáveis substituem frases vagas. Em vez de 'o sistema deve ser seguro', escreva 'somente o dono lê o registro' ou 'o serviço responde em 99,9% dos minutos'. Assim o controle pode ser testado, monitorado e priorizado.",
    "Explique, sem consultar, um incidente que fere confidencialidade e outro que fere disponibilidade, dizendo qual controle reduz cada risco.",
    [
      ["confidencialidade", "Propriedade de manter a informação acessível apenas a quem tem autorização."],
      ["integridade", "Propriedade de preservar correção e completude dos dados contra alteração não autorizada."],
      ["disponibilidade", "Propriedade de manter o serviço utilizável por usuários legítimos quando necessário."],
      ["triângulo CIA", "Modelo que organiza requisitos de segurança em confidencialidade, integridade e disponibilidade."],
      ["requisito verificável", "Afirmação com condição e medida que permitem teste objetivo."]
    ],
    {
      lab: "Liste cinco ativos de um sistema de estudos e classifique o eixo CIA mais crítico de cada um, justificando em uma frase.",
      ref: "NIST CSF 2.0 — https://www.nist.gov/cyberframework; OWASP ASVS — https://owasp.org/www-project-application-security-verification-standard/",
      tags: ["cs", "cs-n1", "fundamentos", "cia"],
      effort: 14,
      examples: [
        ["Token de sessão vazado", "Confidencialidade comprometida: terceiro passa a agir como o usuário."],
        ["Backup sobrescrito por engano", "Integridade e disponibilidade: perde-se a recuperação e a trilha de auditoria."]
      ],
      errors: [
        "Tratar segurança como sinônimo apenas de sigilo.",
        "Escrever requisitos como 'ser seguro' sem condição observável.",
        "Ignorar que um controle pode prejudicar outro eixo, como criptografia que dificulta recuperação."
      ]
    }
  ],
  [
    "Ameaça, vulnerabilidade, risco e impacto",
    "Por que duas empresas com a mesma falha sofrem consequências completamente diferentes?",
    "Times misturam os termos e tratam toda vulnerabilidade como risco máximo, gastando recursos no que não importa e ignorando o que importa.",
    "Risco nasce do encontro entre uma ameaça que existe, uma vulnerabilidade explorável e um ativo que importa.",
    "Ameaça é o agente ou evento capaz de causar dano; vulnerabilidade é a fraqueza que permite o dano; risco combina probabilidade e impacto no contexto do ativo. Um servidor sem patch em uma rede isolada tem vulnerabilidade alta e risco baixo; o mesmo servidor exposto na internet tem risco alto.\n\nA análise de risco prioriza: qual ativo, qual ameaça realista, qual impacto, qual custo de mitigação. Aceitar, reduzir, transferir ou evitar são decisões explícitas. Sem essa conta, segurança vira medo e compra de ferramentas sem critério.",
    "Diferencie ameaça, vulnerabilidade, risco e impacto usando um exemplo de uma biblioteca pública com computadores de consulta.",
    [
      ["ameaça", "Agente, evento ou condição capaz de explorar uma fraqueza e causar dano."],
      ["vulnerabilidade", "Fraqueza concreta que pode ser explorada ou disparada por uma ameaça."],
      ["risco", "Combinação de probabilidade e impacto de uma ameaça explorar uma vulnerabilidade sobre um ativo."],
      ["impacto", "Consequência mensurável de um evento de segurança sobre pessoas, operação, dinheiro ou reputação."],
      ["aceitação de risco", "Decisão documentada de conviver com um risco residual porque o custo de mitigar supera o benefício."]
    ],
    {
      lab: "Monte uma matriz 3x3 de probabilidade e impacto para cinco riscos de um laboratório doméstico e justifique a prioridade de dois deles.",
      ref: "NIST SP 800-30 Rev. 1 — https://csrc.nist.gov/pubs/sp/800/30/r1/final; ISO/IEC 27005 (visão geral).",
      tags: ["cs", "cs-n1", "risco"],
      effort: 16,
      examples: [
        ["Notebook sem senha em casa", "Ameaça: visita curiosa; vulnerabilidade: sessão aberta; risco depende do que está logado."],
        ["Servidor de testes exposto", "Vulnerabilidade alta, mas risco pode ser baixo se não há dados e há segmentação."]
      ],
      errors: [
        "Chamar toda vulnerabilidade de risco crítico sem considerar exposição e ativo.",
        "Ignorar o custo da mitigação ao priorizar.",
        "Não registrar quem aceitou o risco residual."
      ]
    }
  ],
  [
    "Senhas fortes, gerenciadores e o mito da troca periódica",
    "Por que pessoas trocam senhas a cada 90 dias e continuam sendo comprometidas?",
    "Regras de complexidade geram senhas previsíveis e reutilizadas; a troca obrigatória produz variações óbvias e aumenta o suporte.",
    "O que protege uma conta é comprimento, unicidade e ausência de vazamento conhecido — não uma sopa de símbolos trocada no prazo.",
    "Senhas longas aumentam o custo de força bruta; unicidade impede que um vazamento abra várias contas; gerenciadores permitem senhas aleatórias sem memorização. A verificação contra listas de senhas vazadas é mais eficaz que exigir símbolos. A troca periódica só se justifica quando há suspeita de comprometimento.\n\nMFA reduz o impacto de uma senha vazada, mas não substitui a higiene. O gerenciador deve ser protegido por uma senha mestra forte e MFA, com backup seguro e recuperação planejada.",
    "Explique por que uma senha de 20 caracteres aleatórios é melhor que 'Senha@2026!' e por que reutilizá-la em dois sites anula parte do ganho.",
    [
      ["entropia", "Medida da imprevisibilidade de uma senha; cresce com comprimento e aleatoriedade."],
      ["senha única", "Senha usada em apenas um serviço, para que um vazamento não se propague."],
      ["gerenciador de senhas", "Ferramenta que gera, armazena e preenche credenciais sob uma senha mestra."],
      ["credential stuffing", "Reuso de credenciais vazadas para tentar entrar em outros serviços."],
      ["verificação de vazamento", "Consulta a bases de senhas comprometidas para bloquear ou alertar o usuário."]
    ],
    {
      lab: "Audite suas próprias contas (sem registrar senhas): identifique reuso, ative um gerenciador e verifique se a senha mestra tem MFA.",
      ref: "NIST SP 800-63B — https://pages.nist.gov/800-63-4/sp800-63b.html; Have I Been Pwned — https://haveibeenpwned.com/",
      tags: ["cs", "cs-n1", "senhas", "autenticacao"],
      effort: 18,
      examples: [
        ["Senha reutilizada", "Um vazamento em fórum antigo vira chave para o e-mail principal."],
        ["Senha longa memorável", "Frase de quatro palavras aleatórias supera complexidade curta."]
      ],
      errors: [
        "Acreditar que símbolos obrigatórios garantem força.",
        "Guardar senhas em planilha ou bloco de notas sem proteção.",
        "Usar a mesma senha mestra do gerenciador em outro serviço."
      ]
    }
  ],
  [
    "MFA, 2FA e passkeys: o que realmente muda",
    "Se a senha vazou, por que algumas contas continuam seguras e outras não?",
    "MFA é tratado como selo de segurança, mas SMS, TOTP e passkeys oferecem garantias diferentes contra phishing e SIM swap.",
    "O segundo fator só ajuda se não puder ser obtido pelo mesmo canal da senha nem entregue a um site falso.",
    "2FA exige dois fatores de categorias diferentes: algo que você sabe, tem ou é. TOTP gera códigos por tempo e resiste a SIM swap, mas ainda pode ser digitado em um site de phishing. Passkeys usam chave pública vinculada ao domínio e resistem a phishing porque o navegador não assina para outro domínio. SMS é melhor que nada, porém vulnerável a troca de chip e interceptação.\n\nA ordem prática é: ativar MFA em e-mail, banco e gerenciador; preferir passkeys ou app autenticador; guardar códigos de recuperação offline; remover fatores antigos.",
    "Compare TOTP e passkey diante de um site de phishing: o que o atacante consegue e o que não consegue?",
    [
      ["MFA", "Autenticação que exige dois ou mais fatores independentes."],
      ["TOTP", "Código temporário derivado de um segredo compartilhado e do relógio."],
      ["passkey", "Credencial baseada em chave pública vinculada ao domínio, resistente a phishing."],
      ["SIM swap", "Ataque em que o número de telefone é transferido para um chip controlado pelo atacante."],
      ["código de recuperação", "Código de uso único para recuperar acesso quando o segundo fator não está disponível."]
    ],
    {
      lab: "Ative MFA em uma conta de teste, baixe os códigos de recuperação e simule a perda do celular no laboratório.",
      ref: "FIDO Alliance — https://fidoalliance.org/passkeys/; CISA MFA — https://www.cisa.gov/mfa",
      tags: ["cs", "cs-n1", "mfa", "passkeys"],
      effort: 18,
      examples: [
        ["Phishing com TOTP", "O site falso recebe senha e código e entra imediatamente."],
        ["Passkey em domínio falso", "O navegador não encontra credencial para o domínio errado e o ataque falha."]
      ],
      errors: [
        "Achar que SMS é equivalente a passkey.",
        "Não guardar códigos de recuperação.",
        "Aprovar um push de MFA sem verificar o contexto do login."
      ]
    }
  ],
  [
    "Phishing e engenharia social: reconhecer antes de clicar",
    "Por que pessoas treinadas ainda clicam em links falsos?",
    "O ataque explora pressa, autoridade e medo; treinar apenas 'não clique' não ensina a verificar canal e contexto.",
    "Phishing é um problema de verificação de identidade e urgência fabricada, não de inteligência da vítima.",
    "Sinais úteis: domínio diferente do oficial, remetente que não corresponde, urgência incomum, pedido de senha ou código, anexo inesperado, erro de contexto. Verifique por canal independente: abra o site digitando o endereço, ligue para o número conhecido, confirme com a pessoa por outro meio. Não use contatos fornecidos na mensagem suspeita.\n\nEm uma organização, o objetivo é reduzir tempo de detecção e relato. Botão de reporte, simulações educativas e processo claro valem mais que culpar quem clicou.",
    "Explique três verificações independentes que você faria antes de pagar um boleto recebido por e-mail.",
    [
      ["phishing", "Mensagem que se passa por fonte confiável para obter credenciais, dinheiro ou execução de ação."],
      ["engenharia social", "Manipulação psicológica para induzir alguém a revelar informação ou executar ação."],
      ["pretexting", "Criação de um contexto falso, como falso suporte ou falsa cobrança, para justificar o pedido."],
      ["verificação por canal independente", "Confirmar uma solicitação por um meio que não foi controlado pela mensagem suspeita."],
      ["reporte", "Ação de encaminhar a mensagem suspeita ao time de segurança sem interagir com os links."]
    ],
    {
      lab: "Analise cinco mensagens de treinamento controladas, marque os sinais e escreva o canal de verificação correto para cada uma.",
      ref: "CISA Phishing Guidance — https://www.cisa.gov/phishing; APWG — https://apwg.org/",
      tags: ["cs", "cs-n1", "phishing", "engenharia-social"],
      effort: 16,
      examples: [
        ["Falsa entrega", "SMS com link de rastreio e taxa pequena; o objetivo é capturar cartão."],
        ["Falso suporte", "Ligação pedindo código de acesso remoto; a verificação é desligar e ligar para o canal oficial."]
      ],
      errors: [
        "Julgar legitimidade pelo logotipo da mensagem.",
        "Clicar para 'verificar' se é golpe.",
        "Fornecer código de MFA a quem ligou."
      ]
    }
  ],
  [
    "Higiene digital, atualizações e privacidade básica",
    "Por que uma atualização aparentemente chata é um dos controles de segurança mais eficazes?",
    "Atualizações são adiadas por medo de quebrar algo, enquanto vulnerabilidades conhecidas continuam exploráveis por qualquer atacante automatizado.",
    "A maior parte dos incidentes evita-se com manutenção chata: atualizar, reduzir exposição, separar contas e fazer backup.",
    "Higiene digital é um conjunto de hábitos verificáveis: aplicar patches, remover software sem uso, usar contas separadas para administração e uso diário, revisar permissões de aplicativos, bloquear tela, criptografar disco e manter backup testado. Privacidade básica inclui minimizar dados compartilhados e revisar quem tem acesso.\n\nNão é necessário transformar a vida em fortaleza. Priorize o que reduz risco real: e-mail, banco, gerenciador de senhas e backup. O resto é incremental.",
    "Liste cinco hábitos de higiene digital e diga qual ameaça concreta cada um reduz.",
    [
      ["patch", "Atualização que corrige falha ou melhora o software; reduz janela de exploração."],
      ["menor exposição", "Reduzir serviços, contas e permissões ao mínimo necessário."],
      ["conta administrativa separada", "Conta usada apenas para administração, limitando dano no uso diário."],
      ["criptografia de disco", "Proteção de dados em repouso caso o dispositivo seja perdido ou roubado."],
      ["backup testado", "Cópia cuja restauração foi verificada, não apenas criada."]
    ],
    {
      lab: "Faça um checklist pessoal com 10 itens, marque o que já está feito e escolha um item para concluir nesta semana.",
      ref: "CISA Secure Our World — https://www.cisa.gov/secure-our-world; NIST Privacy Framework — https://www.nist.gov/privacy-framework",
      tags: ["cs", "cs-n1", "higiene", "privacidade"],
      effort: 14,
      examples: [
        ["Atualização atrasada", "Falha conhecida explorada por bot semanas após o patch existir."],
        ["Permissão de app", "Aplicativo de lanterna com acesso a contatos amplia exposição sem necessidade."]
      ],
      errors: [
        "Adiar atualizações indefinidamente.",
        "Usar a mesma conta administrativa para navegar e instalar software.",
        "Considerar backup feito sem nunca testar restauração."
      ]
    }
  ]
]));

/* ============================================================
   CS.N2 — SISTEMAS, REDE E SUPERFÍCIE DE ATAQUE
   ============================================================ */

CS_MODULES.push(GM("CS.N2 — Sistemas, rede e superfície de ataque", [
  [
    "Arquivos, diretórios, processos e usuários",
    "Como um programa que você executa vira um processo com permissões e arquivos abertos?",
    "O usuário vê ícones e janelas, mas a segurança acontece sobre processos, descritores e credenciais que quase nunca aparecem na interface.",
    "Todo acesso passa por um processo que age em nome de um usuário e é limitado pelas permissões desse usuário.",
    "O kernel identifica cada processo por PID e mantém, entre outros, o usuário efetivo, o diretório de trabalho, a tabela de descritores e o espaço de memória. Arquivos e diretórios têm dono, grupo e bits de permissão. Quando um processo abre um arquivo, recebe um descritor; fechar o descritor libera o recurso.\n\nComandos de leitura segura: id, ps, ls -l, stat, lsof, ss. Em laboratório, execute-os no próprio ambiente e relacione cada linha a um conceito: quem sou eu, o que este processo pode acessar, quem pode ler este arquivo.",
    "Explique a diferença entre usuário real, usuário efetivo e processo, e por que um binário setuid muda a resposta.",
    [
      ["processo", "Programa em execução com PID, memória, descritores e credenciais próprios."],
      ["usuário efetivo", "Identidade usada pelo kernel para decidir permissões de acesso do processo."],
      ["descritor de arquivo", "Identificador inteiro que representa um recurso aberto pelo processo."],
      ["permissão de arquivo", "Regra de leitura, escrita e execução associada a dono, grupo e outros."],
      ["setuid", "Bit que faz um executável rodar com o usuário efetivo do dono, exigindo análise de risco."]
    ],
    {
      lab: "No laboratório Linux, execute id, ps -eo pid,user,comm e ls -l em um diretório de teste; explique três linhas observadas.",
      ref: "The Linux Programming Interface — https://man7.org/tlpi/; man 7 credentials",
      tags: ["cs", "cs-n2", "sistemas", "processos"],
      effort: 16,
      examples: [
        ["Processo do usuário", "Não consegue escrever em /etc porque o kernel compara o UID efetivo com as permissões."],
        ["Arquivo com dono e grupo", "Um colega do grupo lê, mas outros não, conforme os bits definidos."]
      ],
      errors: [
        "Confundir arquivo com processo que o mantém aberto.",
        "Achar que fechar a janela encerra necessariamente todos os processos filhos.",
        "Ignorar o usuário efetivo ao analisar um binário setuid."
      ]
    }
  ],
  [
    "Permissões Linux e o princípio do menor privilégio",
    "Por que um script de estudo não deveria rodar como root?",
    "Rodar tudo como administrador resolve o sintoma imediato e transforma qualquer erro ou comprometimento em dano total.",
    "Permissão é uma decisão explícita sobre quem pode ler, escrever e executar; conceder menos é mais seguro e mais fácil de auditar.",
    "O modelo Unix usa dono, grupo e outros com bits r, w e x; octal representa 4, 2 e 1. Diretórios usam x para atravessar e w para criar ou remover entradas. chmod altera bits, chown altera dono, umask define permissões iniciais. sudo eleva privilégio de forma controlada e registra uso.\n\nMenor privilégio significa dar a cada conta e processo apenas o necessário. Em laboratório, crie um usuário sem sudo, um diretório 750 e um arquivo 640; verifique o acesso com outro usuário.",
    "Explique por que 777 em um diretório de projeto é pior que 750, mesmo quando 'todo mundo precisa acessar'.",
    [
      ["chmod", "Comando que altera bits de permissão de arquivos e diretórios."],
      ["chown", "Comando que altera dono e grupo de um arquivo."],
      ["umask", "Máscara que remove permissões padrão na criação de novos arquivos."],
      ["sudo", "Mecanismo controlado de execução com privilégios elevados, sujeito a política e auditoria."],
      ["menor privilégio", "Princípio de conceder apenas o acesso necessário para a tarefa e pelo tempo necessário."]
    ],
    {
      lab: "Em um diretório temporário, crie arquivo 640 e diretório 750, confirme com stat e teste o acesso com um segundo usuário do laboratório.",
      ref: "Linux man-pages — https://man7.org/linux/man-pages/man1/chmod.1.html; CIS Benchmarks — https://www.cisecurity.org/cis-benchmarks",
      tags: ["cs", "cs-n2", "permissoes", "linux"],
      effort: 18,
      examples: [
        ["Diretório 750", "Dono entra e escreve; grupo entra e lê; outros não atravessam."],
        ["Arquivo 640", "Dono lê e escreve; grupo lê; outros não acessam."]
      ],
      errors: [
        "Usar chmod 777 para resolver qualquer erro de acesso.",
        "Esquecer que x em diretório significa atravessar, não executar arquivo.",
        "Dar sudo permanente para evitar configurar grupo correto."
      ]
    }
  ],
  [
    "IP, DNS, portas, TCP e UDP",
    "Como o navegador encontra um servidor e entrega bytes na aplicação certa?",
    "Endereço, nome e porta são confundidos, então falhas de DNS, rota e serviço parecem o mesmo problema.",
    "Um destino é a combinação de endereço IP e porta; o DNS traduz nomes, o TCP ou UDP transporta, e a aplicação conversa por uma porta.",
    "IPv4 tem 32 bits; IPv6 tem 128. O DNS resolve nomes em endereços por consultas recursivas e cache. Portas identificam serviços no host; TCP estabelece conexão com handshake e garante ordem; UDP envia datagramas sem garantia. HTTP usa TCP na porta 80, HTTPS na 443, DNS na 53.\n\nDiagnóstico em camadas: resolver nome (dig), testar rota (ping, traceroute), testar porta (nc -vz), testar aplicação (curl -v). Cada teste responde uma pergunta diferente.",
    "Explique por que 'o site está fora do ar' pode ser DNS, rota, porta fechada ou aplicação lenta, e qual comando distingue cada caso.",
    [
      ["endereço IP", "Identificador lógico de uma interface em uma rede."],
      ["DNS", "Sistema distribuído que traduz nomes de domínio em endereços e outros registros."],
      ["porta", "Número que identifica um serviço ou processo dentro de um host."],
      ["TCP", "Protocolo orientado a conexão com entrega ordenada e confiável."],
      ["UDP", "Protocolo de datagramas sem conexão nem garantia de entrega."]
    ],
    {
      lab: "No laboratório, consulte o DNS de um domínio, teste a porta 443 e capture a saída de curl -v; relacione cada etapa.",
      ref: "RFC 791 — https://www.rfc-editor.org/rfc/rfc791; RFC 9293 — https://www.rfc-editor.org/rfc/rfc9293; Cloudflare Learning — https://www.cloudflare.com/learning/",
      tags: ["cs", "cs-n2", "redes", "dns", "tcp"],
      effort: 20,
      examples: [
        ["DNS falha", "dig não resolve; ping por IP funciona, mas o nome não."],
        ["Porta fechada", "DNS resolve e ping funciona, mas nc -vz falha na 443."]
      ],
      errors: [
        "Concluir que o servidor caiu sem testar DNS e porta.",
        "Confundir porta com protocolo.",
        "Assumir que UDP é sempre mais rápido e adequado."
      ]
    }
  ],
  [
    "Cliente, servidor e HTTP/HTTPS",
    "O que exatamente acontece entre digitar uma URL e ver a página?",
    "O usuário vê uma tela, mas a segurança depende de cabeçalhos, cookies, TLS e validação do servidor.",
    "HTTP é um protocolo de requisição e resposta; HTTPS é HTTP dentro de um túnel TLS autenticado.",
    "Uma requisição tem método, caminho, versão e cabeçalhos; a resposta tem status, cabeçalhos e corpo. Cookies mantêm estado e precisam de atributos Secure, HttpOnly e SameSite. HTTPS protege confidencialidade e integridade em trânsito e autentica o servidor via certificado. Cabeçalhos como HSTS, CSP e X-Content-Type-Options reduzem classes de ataque.\n\nEm laboratório, use curl -I para ler cabeçalhos, inspecione o certificado e compare HTTP com HTTPS. Nunca envie credenciais reais em testes.",
    "Explique o que o cadeado do navegador garante e o que ele não garante sobre a idoneidade do site.",
    [
      ["requisição HTTP", "Mensagem com método, caminho, versão e cabeçalhos enviada pelo cliente."],
      ["status HTTP", "Código de três dígitos que resume o resultado da requisição."],
      ["cookie", "Pequeno estado enviado pelo servidor e devolvido pelo cliente em requisições seguintes."],
      ["TLS", "Protocolo que protege confidencialidade, integridade e autenticação em trânsito."],
      ["HSTS", "Cabeçalho que instrui o navegador a usar apenas HTTPS para o domínio."]
    ],
    {
      lab: "Execute curl -I em um site de treinamento, identifique três cabeçalhos de segurança e explique o efeito de cada um.",
      ref: "RFC 9110 — https://www.rfc-editor.org/rfc/rfc9110; OWASP Secure Headers — https://owasp.org/www-project-secure-headers/",
      tags: ["cs", "cs-n2", "http", "https"],
      effort: 18,
      examples: [
        ["Cookie sem HttpOnly", "Script injetado consegue ler o cookie de sessão."],
        ["HSTS ausente", "Primeira requisição pode ser interceptada e redirecionada."]
      ],
      errors: [
        "Achar que HTTPS torna o site confiável ou seguro por si só.",
        "Ignorar atributos de cookie.",
        "Testar cabeçalhos em produção de terceiros sem autorização."
      ]
    }
  ],
  [
    "Firewall: política padrão, allow e deny",
    "Por que uma regra 'negar tudo' no fim é mais segura que uma lista de bloqueios?",
    "Listas de bloqueio tentam adivinhar o mal e envelhecem; a política padrão define o que é permitido e deixa o resto fechado.",
    "Firewall eficaz começa negando por padrão e libera apenas o necessário, com origem, destino, porta e protocolo explícitos.",
    "Regras avaliam tráfego em ordem e param no primeiro casamento. A política padrão deve ser DROP ou REJECT para entrada. Libere serviços específicos, restrinja origem quando possível e registre o que for negado. Em Linux, nftables é o mecanismo moderno; ufw é uma interface simplificada. Nunca aplique regras remotamente sem uma sessão de recuperação.\n\nEm laboratório, valide a sintaxe com nft -c -f regras.nft e simule pacotes com um avaliador local. Não altere o firewall do host.",
    "Explique a diferença entre negar por padrão e bloquear uma lista de IPs, e por que a primeira escala melhor.",
    [
      ["política padrão", "Ação aplicada quando nenhuma regra específica casa com o tráfego."],
      ["allowlist", "Modelo que permite apenas o que foi explicitamente autorizado."],
      ["denylist", "Modelo que bloqueia itens conhecidos, deixando o resto permitido."],
      ["nftables", "Framework de filtragem de pacotes do kernel Linux, sucessor do iptables."],
      ["regra stateful", "Regra que considera o estado da conexão, permitindo respostas de conexões estabelecidas."]
    ],
    {
      lab: "Escreva um conjunto nftables para um servidor de laboratório com SSH e HTTP, valide a sintaxe sem aplicar e justifique cada regra.",
      ref: "nftables wiki — https://wiki.nftables.org/; Ubuntu Firewall — https://ubuntu.com/server/docs/security-firewall",
      tags: ["cs", "cs-n2", "firewall", "redes"],
      effort: 22,
      examples: [
        ["Servidor web", "Permitir 443 de qualquer origem; negar o resto na entrada."],
        ["Administração", "Permitir SSH apenas da rede de gestão, não da internet."]
      ],
      errors: [
        "Aplicar regra remota sem acesso alternativo.",
        "Esquecer tráfego de resposta e quebrar conexões estabelecidas.",
        "Criar regra ampla demais para 'funcionar'."
      ]
    }
  ],
  [
    "Inventário de ativos e superfície de ataque",
    "Como defender o que você não sabe que existe?",
    "Serviços esquecidos, contas antigas e dispositivos pessoais permanecem expostos porque ninguém mantém um inventário.",
    "Superfície de ataque é tudo que pode ser alcançado ou usado por um atacante; inventário é a lista que torna essa superfície visível.",
    "Inventarie hardware, sistemas, serviços, portas, contas, dados e dependências. Para cada ativo, registre dono, criticidade, exposição e controles. Reduza a superfície removendo o que não é necessário, desativando serviços, fechando portas e revogando acessos. Revise periodicamente.\n\nNo laboratório, use ss -lntup e ps para listar serviços locais; não escaneie redes de terceiros. O resultado é um inventário com justificativa para cada serviço mantido.",
    "Explique como um serviço de teste esquecido se torna superfície de ataque e qual decisão de inventário o teria evitado.",
    [
      ["ativo", "Recurso com valor para a organização: dado, serviço, pessoa, dispositivo ou reputação."],
      ["superfície de ataque", "Conjunto de pontos alcançáveis que um atacante pode tentar explorar."],
      ["inventário", "Registro atualizado de ativos, donos, exposição e controles."],
      ["serviço exposto", "Processo que aceita conexões em uma interface e porta alcançáveis."],
      ["redução de superfície", "Remoção ou restrição de componentes desnecessários para diminuir oportunidades de ataque."]
    ],
    {
      lab: "Crie um inventário CSV com 10 ativos do seu laboratório, incluindo dono, exposição, criticidade e ação de redução.",
      ref: "CIS Controls v8 — https://www.cisecurity.org/controls; NIST SP 800-53 (inventário de ativos).",
      tags: ["cs", "cs-n2", "inventario", "superficie"],
      effort: 20,
      examples: [
        ["Servidor de teste antigo", "Porta 8080 aberta sem autenticação; deve ser desligado ou restrito."],
        ["Conta de convidado", "Acesso antigo ainda ativo; revisão trimestral revoga."]
      ],
      errors: [
        "Inventariar apenas hardware e esquecer contas e dados.",
        "Não atribuir dono a cada ativo.",
        "Escanear redes sem autorização."
      ]
    }
  ]
]));

/* ============================================================
   CS.N3 — FUNDAMENTOS TÉCNICOS DE PROTEÇÃO
   ============================================================ */

CS_MODULES.push(GM("CS.N3 — Fundamentos técnicos de proteção", [
  [
    "Hash e integridade: a impressão digital dos dados",
    "Como saber se um arquivo baixado é exatamente o que o autor publicou?",
    "Tamanho e nome podem ser iguais; comparar visualmente não detecta um byte alterado.",
    "Uma função de hash resume qualquer entrada em um valor de tamanho fixo; mudar um bit muda o resumo de forma imprevisível.",
    "SHA-256 produz 256 bits. Propriedades desejadas: determinismo, resistência a pré-imagem, a segunda pré-imagem e a colisões. Hash não é criptografia reversível e não esconde conteúdo por si só. Para verificar integridade, compare o hash calculado com um valor confiável obtido por canal independente.\n\nMD5 e SHA-1 são inadequados para segurança. Em laboratório, use sha256sum em um arquivo, altere uma cópia e compare os resumos. Registre o valor esperado antes da alteração.",
    "Explique por que comparar o hash publicado no mesmo site do download não prova necessariamente a integridade.",
    [
      ["função de hash", "Função que mapeia entrada de tamanho arbitrário para resumo de tamanho fixo."],
      ["SHA-256", "Função de hash criptográfica que produz 256 bits, amplamente usada para integridade."],
      ["colisão", "Situação em que duas entradas diferentes produzem o mesmo resumo."],
      ["pré-imagem", "Entrada que gera um resumo específico; resistência significa que é inviável encontrá-la."],
      ["verificação de integridade", "Comparação do hash calculado com um valor de referência confiável."]
    ],
    {
      lab: "Calcule o SHA-256 de um arquivo de teste, altere um único byte em uma cópia e compare os resumos com sha256sum.",
      ref: "FIPS 180-4 — https://csrc.nist.gov/pubs/fips/180-4/upd1/final; man sha256sum",
      tags: ["cs", "cs-n3", "hash", "integridade"],
      effort: 16,
      examples: [
        ["Download verificado", "O hash calculado coincide com o publicado em canal independente."],
        ["Um byte alterado", "O resumo muda completamente, revelando a modificação."]
      ],
      errors: [
        "Usar MD5 para decisões de segurança.",
        "Comparar hashes visualmente sem normalizar maiúsculas e espaços.",
        "Confundir hash com criptografia reversível."
      ]
    }
  ],
  [
    "Salt, pepper e armazenamento de senhas",
    "Por que duas pessoas com a mesma senha não devem ter o mesmo hash no banco?",
    "Hash puro permite tabelas pré-computadas e revela que duas contas compartilham a mesma senha.",
    "Salt único por usuário torna cada hash distinto; um KDF lento e configurável encarece o ataque.",
    "Salt é um valor aleatório único armazenado junto ao hash. Pepper é um segredo adicional mantido fora do banco. KDFs como bcrypt, scrypt e Argon2 são deliberadamente lentos e ajustáveis em memória e tempo. Nunca invente criptografia; use bibliotecas estabelecidas e parâmetros atuais.\n\nEm laboratório, gere hashes com salt para a mesma senha e observe que são diferentes. Meça o custo de verificação e discuta por que aumentar o custo afeta também o login legítimo.",
    "Explique o que o salt resolve e o que ele não resolve contra um atacante que obtém o banco inteiro.",
    [
      ["salt", "Valor aleatório único por credencial, armazenado com o hash para impedir reutilização de tabelas."],
      ["pepper", "Segredo adicional global mantido separado do banco de dados."],
      ["KDF", "Função de derivação de chave deliberadamente custosa, usada para senhas."],
      ["bcrypt", "KDF baseado em Blowfish, com custo ajustável e salt embutido."],
      ["Argon2", "KDF moderno com parâmetros de memória, tempo e paralelismo."]
    ],
    {
      lab: "Gere dois hashes Argon2 ou bcrypt da mesma senha com salts diferentes e compare tempo e resultado em ambiente controlado.",
      ref: "OWASP Password Storage Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html",
      tags: ["cs", "cs-n3", "senhas", "kdf"],
      effort: 20,
      examples: [
        ["Salt único", "Duas contas com 'senha123' têm hashes completamente diferentes."],
        ["Pepper vazado junto", "Se o pepper está no mesmo banco, perde parte do benefício."]
      ],
      errors: [
        "Usar SHA-256 puro para senhas.",
        "Reutilizar o mesmo salt para todos os usuários.",
        "Guardar pepper no mesmo backup do banco."
      ]
    }
  ],
  [
    "Criptografia simétrica: uma chave para cifrar e decifrar",
    "Como proteger dados em repouso sem tornar o sistema lento demais?",
    "Criptografia assimétrica é custosa para grandes volumes; usar a chave errada para o trabalho errado gera lentidão ou proteção insuficiente.",
    "Para grandes volumes, use cifra simétrica autenticada; a chave é o segredo que precisa ser protegido e rotacionado.",
    "AES é o padrão simétrico moderno. Modos como GCM e ChaCha20-Poly1305 fornecem confidencialidade e autenticação. Nunca use ECB para dados reais; ele revela padrões. IVs e nonces devem ser únicos por operação. A gestão de chaves é tão importante quanto o algoritmo.\n\nEm laboratório, cifre um arquivo com uma ferramenta estabelecida (openssl ou age), decifre e altere um byte para observar a falha de autenticação. Não implemente seu próprio algoritmo.",
    "Explique por que AES-GCM detecta alteração e por que reutilizar nonce com a mesma chave é grave.",
    [
      ["criptografia simétrica", "Cifra que usa a mesma chave para cifrar e decifrar."],
      ["AES", "Padrão de cifra de bloco amplamente usado com chaves de 128, 192 ou 256 bits."],
      ["modo GCM", "Modo de operação que combina cifra e autenticação."],
      ["nonce", "Valor usado uma única vez por operação criptográfica para evitar repetição."],
      ["gestão de chaves", "Conjunto de práticas para gerar, armazenar, rotacionar e revogar chaves."]
    ],
    {
      lab: "Cifre um arquivo de teste com openssl enc ou age em diretório temporário, decifre e verifique a falha ao alterar um byte.",
      ref: "NIST SP 800-38D — https://csrc.nist.gov/pubs/sp/800/38/d/final; OpenSSL docs — https://docs.openssl.org/",
      tags: ["cs", "cs-n3", "criptografia", "aes"],
      effort: 20,
      examples: [
        ["Backup cifrado", "Arquivo protegido em repouso; a chave fica em local separado."],
        ["ECB em imagem", "Padrões visuais permanecem visíveis, revelando estrutura."]
      ],
      errors: [
        "Usar ECB porque é simples.",
        "Reutilizar IV ou nonce.",
        "Guardar a chave junto ao arquivo cifrado."
      ]
    }
  ],
  [
    "Criptografia assimétrica, PKI e certificados",
    "Como dois desconhecidos combinam uma chave segura sem se encontrar?",
    "Trocar uma chave por mensagem comum permite interceptação; confiar em qualquer chave recebida permite personificação.",
    "Chaves públicas permitem cifrar ou verificar assinaturas; a confiança vem de uma cadeia de certificação e de verificação de identidade.",
    "RSA e ECC oferecem pares de chaves. Assinaturas digitais provam autoria e integridade; cifragem com chave pública protege segredo. PKI organiza autoridades certificadoras, certificados X.509, revogação e políticas. O navegador confia em CAs raiz e valida cadeia, nome, validade e revogação.\n\nEm laboratório, inspecione um certificado com openssl s_client e openssl x509 -text. Identifique titular, emissor, validade, extensões e cadeia. Não teste em serviços de terceiros sem autorização.",
    "Explique o que um certificado prova e o que ele não prova sobre a honestidade do site.",
    [
      ["criptografia assimétrica", "Sistema com par de chaves, uma pública e uma privada, com usos distintos."],
      ["assinatura digital", "Valor criptográfico que permite verificar autoria e integridade de dados."],
      ["certificado X.509", "Estrutura que liga uma chave pública a uma identidade e é assinada por uma CA."],
      ["PKI", "Infraestrutura de chaves públicas: políticas, CAs, certificados e revogação."],
      ["cadeia de confiança", "Sequência de certificados que conecta o certificado do servidor a uma raiz confiável."]
    ],
    {
      lab: "Inspecione o certificado de um site de treinamento com openssl s_client e identifique titular, emissor, validade e extensões.",
      ref: "RFC 5280 — https://www.rfc-editor.org/rfc/rfc5280; Let's Encrypt — https://letsencrypt.org/how-it-works/",
      tags: ["cs", "cs-n3", "pki", "certificados"],
      effort: 20,
      examples: [
        ["Certificado expirado", "A cadeia pode ser válida, mas a validade temporal falha."],
        ["Nome divergente", "Certificado válido para outro domínio não autentica o site esperado."]
      ],
      errors: [
        "Achar que cadeado significa site idôneo.",
        "Ignorar revogação e validade.",
        "Aceitar certificado autoassinado em produção sem política."
      ]
    }
  ],
  [
    "TLS/HTTPS na prática",
    "O que acontece no handshake TLS e por que a versão importa?",
    "HTTPS é visto como um selo binário, mas versões antigas e configurações fracas mantêm ataques viáveis.",
    "TLS 1.3 combina autenticação do servidor, acordo de chaves efêmero e cifra autenticada em um handshake mais curto.",
    "O cliente envia ClientHello com versões e suítes; o servidor responde com certificado e parâmetros; ambos derivam segredos e passam a cifrar. TLS 1.3 remove algoritmos legados e reduz round-trips. Forward secrecy garante que a chave privada comprometida no futuro não decifre sessões passadas.\n\nEm laboratório, use openssl s_client -tls1_3 e um servidor local. Observe a negociação, o certificado e os segredos. Não intercepte tráfego de terceiros.",
    "Explique forward secrecy e por que ela limita o dano de uma chave privada vazada no futuro.",
    [
      ["handshake TLS", "Negociação inicial que autentica o servidor e estabelece chaves de sessão."],
      ["suíte de cifras", "Combinação de algoritmos de troca de chave, cifra e autenticação."],
      ["forward secrecy", "Propriedade que impede que a chave privada de longo prazo decifre sessões antigas."],
      ["SNI", "Extensão que informa o nome do servidor durante o handshake."],
      ["HSTS", "Política que força HTTPS e reduz downgrade."]
    ],
    {
      lab: "Suba um servidor TLS local de teste, conecte com openssl s_client e registre versão, suíte e certificado negociados.",
      ref: "RFC 8446 — https://www.rfc-editor.org/rfc/rfc8446; SSL Labs — https://www.ssllabs.com/ssltest/",
      tags: ["cs", "cs-n3", "tls", "https"],
      effort: 22,
      examples: [
        ["TLS 1.2 mal configurado", "Suítes fracas ou ausência de forward secrecy ampliam risco."],
        ["TLS 1.3", "Handshake reduzido e algoritmos legados removidos."]
      ],
      errors: [
        "Aceitar qualquer versão de TLS para 'compatibilidade'.",
        "Ignorar renovação de certificado.",
        "Testar interceptação em redes de terceiros."
      ]
    }
  ],
  [
    "Backup, recuperação e a regra 3-2-1",
    "Se o disco morrer agora, quanto tempo você leva para voltar a estudar?",
    "Backup é criado e nunca testado; ransomware ou falha física revelam que a cópia também estava acessível ou corrompida.",
    "Backup só existe quando a restauração é testada; 3 cópias, 2 mídias e 1 fora do local reduzem falhas correlacionadas.",
    "Defina RPO (quanto dado pode perder) e RTO (quanto tempo pode ficar fora). Separe cópias online, offline e imutáveis. Criptografe backups e proteja as chaves. Teste restauração periodicamente e registre o resultado. Para o laboratório, use um diretório temporário e uma cópia em outro local lógico.\n\nEm laboratório, crie um arquivo, faça backup, apague o original, restaure e compare hashes. Depois simule um backup corrompido e verifique se o processo detecta.",
    "Explique por que uma cópia no mesmo disco não é backup e como a regra 3-2-1 reduz risco.",
    [
      ["RPO", "Quantidade máxima de dados que se aceita perder em uma recuperação."],
      ["RTO", "Tempo máximo aceitável para restaurar o serviço."],
      ["backup imutável", "Cópia que não pode ser alterada ou apagada durante a janela de retenção."],
      ["restauração testada", "Procedimento executado e verificado, não apenas planejado."],
      ["regra 3-2-1", "Três cópias, em duas mídias diferentes, com uma fora do local."]
    ],
    {
      lab: "Crie um backup de diretório de teste, apague o original, restaure e compare o hash do arquivo antes e depois.",
      ref: "CISA Backup — https://www.cisa.gov/stopransomware/data-backups; NIST SP 800-34 Rev. 1.",
      tags: ["cs", "cs-n3", "backup", "recuperacao"],
      effort: 18,
      examples: [
        ["Cópia no mesmo SSD", "Falha do disco elimina original e backup juntos."],
        ["Backup imutável", "Ransomware não consegue sobrescrever a cópia dentro da retenção."]
      ],
      errors: [
        "Nunca testar a restauração.",
        "Manter backup sempre montado e acessível ao sistema comprometido.",
        "Guardar a chave de criptografia junto ao backup."
      ]
    }
  ]
]));

/* ============================================================
   CS.N4 — HARDENING E CONTROLE DE ACESSO
   ============================================================ */

CS_MODULES.push(GM("CS.N4 — Hardening e controle de acesso", [
  [
    "Controle de acesso: RBAC, ABAC e o menor privilégio",
    "Por que dar permissão de administrador a todo mundo 'para não travar' cria um incidente esperando acontecer?",
    "Controle de acesso baseado em cargos vira lista de exceções; sem revisão, permissões acumulam e ninguém sabe quem pode o quê.",
    "Acesso deve ser explícito, mínimo, revisável e temporário quando possível.",
    "RBAC concede permissões a papéis e associa usuários a papéis; ABAC decide por atributos como departamento, horário e sensibilidade. O princípio do menor privilégio limita o dano de erro ou comprometimento. Revisões periódicas, separação de funções e contas nominativas tornam o acesso auditável.\n\nEm laboratório, desenhe uma matriz de papéis para uma biblioteca: leitor, bibliotecário e administrador. Verifique se cada operação tem apenas os papéis necessários e se há acúmulo indevido.",
    "Explique por que uma conta compartilhada impede responsabilização e qual alternativa usar.",
    [
      ["RBAC", "Modelo de acesso baseado em papéis atribuídos a usuários."],
      ["ABAC", "Modelo de acesso baseado em atributos do sujeito, recurso e contexto."],
      ["separação de funções", "Divisão de tarefas críticas para que uma pessoa não controle todo o processo."],
      ["conta nominativa", "Conta individual que permite atribuir ações a uma pessoa."],
      ["revisão de acesso", "Processo periódico de confirmar, ajustar ou revogar permissões."]
    ],
    {
      lab: "Monte uma matriz RBAC de três papéis e cinco operações; aponte duas permissões excessivas e corrija.",
      ref: "NIST RBAC — https://csrc.nist.gov/projects/role-based-access-control; OWASP Access Control — https://owasp.org/Top10/A01_2021-Broken_Access_Control/",
      tags: ["cs", "cs-n4", "acesso", "rbac"],
      effort: 18,
      examples: [
        ["Bibliotecário", "Gerencia empréstimos, mas não altera configurações do sistema."],
        ["Conta compartilhada", "Não se sabe quem apagou o registro; auditoria perde valor."]
      ],
      errors: [
        "Criar papel 'admin' para tudo.",
        "Nunca revogar acesso de quem mudou de função.",
        "Compartilhar credenciais entre a equipe."
      ]
    }
  ],
  [
    "Linux hardening: usuários, sudo e SSH",
    "Por que o servidor recém-instalado já precisa de ajustes antes de ficar exposto?",
    "Configurações padrão priorizam conveniência; SSH com senha, root remoto e sudo amplo facilitam a vida do atacante.",
    "Hardening é reduzir opções: menos contas, menos serviços, autenticação forte e privilégio mínimo.",
    "Checklist: desabilitar login remoto de root, exigir chave SSH, desativar autenticação por senha quando possível, limitar sudo a comandos necessários, remover contas e serviços sem uso, aplicar atualizações e configurar firewall. Registre o estado antes e depois para comparar.\n\nEm laboratório, audite um container ou VM descartável. Não altere o SSH do host. Use sshd -T para ler a configuração efetiva e diff para documentar mudanças.",
    "Explique três mudanças de SSH que reduzem risco e o efeito de cada uma.",
    [
      ["PermitRootLogin", "Diretiva do sshd que controla login direto como root."],
      ["chave SSH", "Credencial assimétrica usada para autenticação sem transmitir senha."],
      ["sudoers", "Arquivo de política que define quem pode executar o quê com privilégio elevado."],
      ["serviço desnecessário", "Processo ativo que amplia superfície sem função no sistema."],
      ["hardening", "Processo de reduzir configurações e exposições a um estado mais seguro e documentado."]
    ],
    {
      lab: "Em VM descartável, leia sshd -T, proponha três mudanças e escreva o diff esperado sem aplicar no host.",
      ref: "CIS Benchmarks — https://www.cisecurity.org/cis-benchmarks; Ubuntu OpenSSH — https://ubuntu.com/server/docs/openssh-server",
      tags: ["cs", "cs-n4", "hardening", "ssh"],
      effort: 22,
      examples: [
        ["Root remoto desabilitado", "Atacante precisa de uma conta nominativa e de outro caminho de elevação."],
        ["Senha SSH desabilitada", "Força bruta por senha deixa de funcionar; a chave vira o fator."]
      ],
      errors: [
        "Alterar SSH remoto sem testar a nova sessão antes de fechar a antiga.",
        "Dar sudo ALL sem necessidade.",
        "Desabilitar senha sem garantir que a chave funciona."
      ]
    }
  ],
  [
    "Atualizações, patches e gestão de vulnerabilidades",
    "Como decidir qual falha corrigir primeiro quando existem centenas?",
    "Tratar todo CVE como urgência máxima paralisa; ignorar CVEs conhecidas deixa portas abertas por meses.",
    "Priorize por exploração real, exposição, criticidade do ativo e existência de mitigação — não apenas pela nota CVSS.",
    "Gestão de vulnerabilidades inclui inventário, descoberta, priorização, correção, verificação e acompanhamento. CVSS mede severidade técnica, mas o contexto (internet exposta, dados sensíveis, exploit público) muda a urgência. EPSS estima probabilidade de exploração. Patch management precisa de janela, teste e rollback.\n\nEm laboratório, escolha cinco CVEs fictícias ou reais e ordene por risco contextual, justificando cada posição. Não escaneie sistemas de terceiros.",
    "Explique por que um CVE 9.8 em sistema isolado pode ser menos urgente que um 6.5 exposto na internet.",
    [
      ["CVE", "Identificador público de uma vulnerabilidade específica."],
      ["CVSS", "Sistema de pontuação de severidade técnica de vulnerabilidades."],
      ["EPSS", "Estimativa de probabilidade de exploração de uma vulnerabilidade nos próximos dias."],
      ["patch management", "Processo de planejar, testar, aplicar e verificar atualizações."],
      ["risco contextual", "Prioridade que combina severidade com exposição, ativo e ameaça real."]
    ],
    {
      lab: "Ordene cinco vulnerabilidades fictícias por risco contextual e registre a justificativa e a mitigação temporária de cada uma.",
      ref: "CISA KEV — https://www.cisa.gov/known-exploited-vulnerabilities-catalog; FIRST CVSS — https://www.first.org/cvss/; EPSS — https://www.first.org/epss/",
      tags: ["cs", "cs-n4", "vulnerabilidades", "patch"],
      effort: 20,
      examples: [
        ["CVE com exploit público", "A probabilidade sobe e a janela de exposição precisa encolher."],
        ["Sistema legado isolado", "Risco menor se não há rede nem dados sensíveis."]
      ],
      errors: [
        "Priorizar apenas pela nota CVSS.",
        "Aplicar patch em produção sem teste e rollback.",
        "Achar que atualizar uma vez resolve para sempre."
      ]
    }
  ],
  [
    "Auditoria e logs no Linux",
    "Como provar o que aconteceu em um servidor depois de um incidente?",
    "Logs são ignorados até serem necessários; sem retenção, relógio sincronizado e proteção, a evidência desaparece.",
    "Log útil responde quem, o quê, quando, onde e como — e precisa estar íntegro e retido.",
    "journalctl consulta o journal do systemd; /var/log guarda logs de serviços e autenticação; auditd registra chamadas e eventos de segurança. Configure retenção, rotação e envio para um destino separado. Sincronize o relógio e proteja contra alteração. Não registre segredos em log.\n\nEm laboratório, use journalctl --since e grep em logs de teste. Construa uma linha do tempo de um evento simulado e destaque lacunas.",
    "Explique por que um log local pode ser insuficiente durante um incidente e o que fazer para preservá-lo.",
    [
      ["journalctl", "Ferramenta de consulta ao journal do systemd."],
      ["auditd", "Serviço de auditoria do Linux que registra eventos de segurança configurados."],
      ["rotação de logs", "Política que evita crescimento infinito e preserva janelas de retenção."],
      ["linha do tempo", "Sequência ordenada de eventos usada para reconstruir um incidente."],
      ["integridade de log", "Garantia de que registros não foram alterados ou apagados indevidamente."]
    ],
    {
      lab: "Analise um log de autenticação de laboratório e monte uma linha do tempo com cinco eventos relevantes.",
      ref: "man journalctl; auditd docs — https://github.com/linux-audit/audit-documentation",
      tags: ["cs", "cs-n4", "logs", "auditoria"],
      effort: 20,
      examples: [
        ["Falhas seguidas", "Várias tentativas do mesmo IP em curto intervalo sugerem força bruta."],
        ["Sudo registrado", "A trilha mostra quem elevou privilégio e qual comando executou."]
      ],
      errors: [
        "Guardar log apenas no host comprometido.",
        "Registrar senhas ou tokens em texto claro.",
        "Ignorar diferença de fuso horário entre fontes."
      ]
    }
  ],
  [
    "Segmentação de rede e defesa em profundidade",
    "Por que uma única senha vazada não deveria dar acesso a toda a empresa?",
    "Redes planas permitem movimento lateral; um endpoint comprometido alcança servidores e dados sem barreira.",
    "Defesa em profundidade combina camadas independentes: segmentação, autenticação, privilégio mínimo, monitoramento e recuperação.",
    "Segmente por função e sensibilidade: usuários, servidores, gestão, convidados e IoT. Aplique regras de firewall entre segmentos, autenticação forte e monitoramento. VLAN não é fronteira de segurança por si só; combine com controle de tráfego. Zero Trust questiona confiança implícita e verifica cada acesso.\n\nEm laboratório, desenhe uma rede com quatro segmentos e defina quais fluxos são permitidos. Simule a decisão com uma tabela, sem alterar a rede real.",
    "Explique como a segmentação reduz movimento lateral e por que ela não substitui autenticação forte.",
    [
      ["segmentação", "Divisão da rede em zonas com controles de tráfego entre elas."],
      ["movimento lateral", "Deslocamento do atacante de um host comprometido para outros sistemas."],
      ["defesa em profundidade", "Camadas independentes de controle para que uma falha não comprometa tudo."],
      ["Zero Trust", "Modelo que não confia implicitamente em rede interna e verifica cada acesso."],
      ["VLAN", "Domínio lógico de camada 2; organiza tráfego, mas não é firewall por si só."]
    ],
    {
      lab: "Desenhe quatro segmentos e uma matriz de fluxos permitidos; justifique duas negações que reduzem movimento lateral.",
      ref: "NIST SP 800-207 Zero Trust — https://csrc.nist.gov/pubs/sp/800/207/final; CISA Segmentation — https://www.cisa.gov/zero-trust-maturity-model",
      tags: ["cs", "cs-n4", "segmentacao", "zero-trust"],
      effort: 20,
      examples: [
        ["Rede de gestão isolada", "Comprometimento de usuário não alcança interfaces administrativas."],
        ["IoT separado", "Dispositivo inseguro não conversa diretamente com servidores de dados."]
      ],
      errors: [
        "Achar que VLAN sozinha impede movimento lateral.",
        "Permitir 'any to any' entre segmentos para simplificar.",
        "Esquecer tráfego de gestão e backup."
      ]
    }
  ],
  [
    "Wi-Fi, dispositivos e endpoints",
    "Por que a segurança da casa começa no roteador e no notebook, não apenas no site que você visita?",
    "Dispositivos desatualizados e Wi-Fi mal configurado são pontos de entrada que ficam fora do radar.",
    "Endpoint e rede local são parte da superfície: firmware, senha do roteador, criptografia Wi-Fi e atualizações importam.",
    "Use WPA2 ou WPA3, senha longa e única para o Wi-Fi, firmware atualizado, rede de convidados separada e administração do roteador protegida. Em endpoints: disco criptografado, bloqueio de tela, atualizações, antivírus quando apropriado, remoção de software sem uso e permissões mínimas de aplicativos. Revise dispositivos IoT e senhas padrão.\n\nEm laboratório, audite as configurações do seu próprio roteador (sem alterar sem necessidade) e produza um checklist. Para mudanças, faça uma por vez e registre como reverter.",
    "Liste cinco controles de segurança para uma rede doméstica e explique o risco que cada um reduz.",
    [
      ["WPA3", "Padrão de segurança Wi-Fi mais recente, com proteções contra ataques de handshake."],
      ["firmware", "Software embarcado do dispositivo; atualizações corrigem falhas."],
      ["rede de convidados", "SSID separado que isola visitantes e dispositivos de menor confiança."],
      ["criptografia de disco", "Proteção de dados em repouso em caso de perda ou roubo."],
      ["senha padrão", "Credencial de fábrica que deve ser trocada antes de expor o dispositivo."]
    ],
    {
      lab: "Produza um checklist de 10 itens para roteador e notebook, marcando o que já está configurado e o que será feito com rollback.",
      ref: "CISA Home Network Security — https://www.cisa.gov/secure-our-world/secure-your-home-network; Wi-Fi Alliance WPA3.",
      tags: ["cs", "cs-n4", "wifi", "endpoint"],
      effort: 18,
      examples: [
        ["Roteador com senha padrão", "Qualquer pessoa próxima pode alterar DNS e redirecionar tráfego."],
        ["Rede de convidados", "Visita comprometida não alcança os dispositivos da casa."]
      ],
      errors: [
        "Usar WEP ou WPA antigo por compatibilidade.",
        "Nunca atualizar firmware do roteador.",
        "Conectar IoT diretamente à rede principal sem necessidade."
      ]
    }
  ]
]));

/* ============================================================
   CS.N5 — SEGURANÇA DE APLICAÇÕES E APIs
   ============================================================ */

CS_MODULES.push(GM("CS.N5 — Segurança de aplicações e APIs", [
  [
    "OWASP Top 10: o mapa das falhas mais comuns",
    "Por que tantas aplicações diferentes falham das mesmas dez maneiras?",
    "Times tratam cada bug como caso único e perdem a visão das classes de falha que aparecem em toda parte.",
    "O OWASP Top 10 é um mapa de categorias de risco, não uma lista de vulnerabilidades específicas nem um checklist completo.",
    "As categorias atuais incluem controle de acesso quebrado, falhas criptográficas, injeção, design inseguro, configuração incorreta, componentes vulneráveis, falhas de autenticação, falhas de integridade de software e dados, falhas de logging e monitoramento, e SSRF. Cada categoria pede controles em camadas: requisito, código, teste, configuração e monitoramento.\n\nEm laboratório, use uma aplicação de treinamento deliberadamente vulnerável e mapeie cada achado para uma categoria. Não teste sistemas de terceiros.",
    "Escolha três categorias do OWASP Top 10 e explique um controle preventivo e um teste para cada.",
    [
      ["OWASP Top 10", "Documento que organiza as categorias de risco mais críticas em aplicações web."],
      ["controle de acesso quebrado", "Falha que permite a um usuário realizar ações além das suas permissões."],
      ["design inseguro", "Ausência de decisões de segurança na modelagem, antes do código."],
      ["configuração incorreta", "Ajuste inseguro de servidor, framework, nuvem ou permissões."],
      ["SSRF", "Falha em que a aplicação é induzida a fazer requisições para destinos não previstos."]
    ],
    {
      lab: "Em aplicação de treinamento local, identifique cinco achados e associe cada um a uma categoria OWASP com evidência.",
      ref: "OWASP Top 10 — https://owasp.org/www-project-top-ten/; OWASP Juice Shop — https://owasp.org/www-project-juice-shop/",
      tags: ["cs", "cs-n5", "owasp", "aplicacoes"],
      effort: 22,
      examples: [
        ["IDOR", "Trocar o ID na URL e acessar dados de outro usuário revela controle de acesso quebrado."],
        ["Configuração de debug", "Mensagens detalhadas expõem stack e caminhos internos."]
      ],
      errors: [
        "Tratar OWASP Top 10 como lista completa.",
        "Corrigir apenas a instância do bug sem a classe.",
        "Testar aplicações de terceiros sem autorização."
      ]
    }
  ],
  [
    "Injeção e validação de entrada",
    "Por que concatenar texto do usuário em uma consulta SQL ainda derruba sistemas?",
    "A entrada é tratada como dado confiável; a aplicação monta comandos e o atacante muda a estrutura da consulta.",
    "A defesa principal é separar código de dados: consultas parametrizadas, validação e codificação no contexto certo.",
    "SQL injection ocorre quando entrada altera a sintaxe da consulta. Prepared statements vinculam parâmetros e impedem isso. Validação por allowlist reduz entradas inesperadas, mas não substitui parametrização. Comandos de sistema, templates e LDAP têm regras próprias. Nunca monte comandos por concatenação.\n\nEm laboratório, use uma aplicação local com banco de teste. Compare uma consulta concatenada com uma parametrizada e mostre por que a segunda resiste. Não execute ataques contra sistemas reais.",
    "Explique por que validar a entrada não basta e por que parametrizar a consulta é a defesa estrutural.",
    [
      ["injeção", "Falha em que entrada não confiável altera a estrutura de um comando ou consulta."],
      ["consulta parametrizada", "Consulta em que dados são vinculados separadamente da sintaxe."],
      ["allowlist", "Validação que aceita apenas valores explicitamente permitidos."],
      ["codificação de saída", "Transformação de dados para o contexto de destino, como HTML ou SQL."],
      ["defesa em profundidade", "Combinação de validação, parametrização e monitoramento."]
    ],
    {
      lab: "Em app local de treinamento, substitua uma consulta concatenada por parametrizada e prove que a entrada maliciosa vira dado.",
      ref: "OWASP SQL Injection — https://owasp.org/www-community/attacks/SQL_Injection; OWASP Query Parameterization — https://cheatsheetseries.owasp.org/cheatsheets/Query_Parameterization_Cheat_Sheet.html",
      tags: ["cs", "cs-n5", "injecao", "sql"],
      effort: 22,
      examples: [
        ["Consulta concatenada", "A entrada ' OR 1=1 -- altera a condição e retorna tudo."],
        ["Consulta parametrizada", "O mesmo texto é tratado como valor e não muda a sintaxe."]
      ],
      errors: [
        "Usar escape manual em vez de parametrização.",
        "Confiar apenas em validação no cliente.",
        "Registrar a consulta com dados sensíveis."
      ]
    }
  ],
  [
    "Autenticação e sessão em aplicações",
    "Por que um login aparentemente correto ainda permite sequestro de sessão?",
    "A autenticação é tratada como tela de login, enquanto tokens, cookies e expiração determinam o acesso real.",
    "Autenticar é provar identidade; manter sessão é transportar essa prova sem permitir roubo ou fixação.",
    "Senhas devem ser verificadas com KDF; MFA reduz impacto de vazamento. Sessões precisam de identificadores imprevisíveis, expiração, renovação após login, invalidação no logout e cookies Secure, HttpOnly e SameSite. Evite session fixation e não coloque tokens em URLs. Proteja fluxos de recuperação.\n\nEm laboratório, inspecione cookies de uma app de treinamento e verifique atributos. Simule expiração e logout e confirme que o token antigo deixa de funcionar.",
    "Explique a diferença entre autenticação, autorização e sessão, e um erro comum em cada.",
    [
      ["autenticação", "Processo de provar que um sujeito é quem diz ser."],
      ["sessão", "Estado que mantém a identidade provada entre requisições."],
      ["session fixation", "Ataque que força um identificador de sessão conhecido antes do login."],
      ["cookie HttpOnly", "Cookie inacessível a JavaScript, reduzindo roubo por XSS."],
      ["SameSite", "Atributo que limita envio de cookies em requisições entre sites."]
    ],
    {
      lab: "Em app local, inspecione cookies, simule logout e verifique se o identificador antigo é rejeitado.",
      ref: "OWASP Session Management — https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html; NIST SP 800-63B.",
      tags: ["cs", "cs-n5", "autenticacao", "sessao"],
      effort: 20,
      examples: [
        ["Cookie sem Secure", "Pode ser enviado em HTTP e interceptado na rede."],
        ["Logout incompleto", "Token continua válido e permite retomar a sessão."]
      ],
      errors: [
        "Guardar token em localStorage sem necessidade.",
        "Não invalidar sessão no servidor.",
        "Colocar token em URL e vazar em logs."
      ]
    }
  ],
  [
    "Autorização, IDOR e segurança de APIs",
    "Por que esconder o botão não protege o endpoint?",
    "A interface esconde ações, mas a API continua aceitando requisições diretas sem verificar o dono do recurso.",
    "Toda requisição precisa ser autorizada no servidor, por recurso e por ação, independentemente da interface.",
    "IDOR ocorre quando um identificador previsível permite acessar recurso de outro usuário. A correção é verificar propriedade e permissão no servidor. APIs exigem autenticação, escopo, rate limit, validação de esquema e respostas consistentes. Não confie em campos enviados pelo cliente para decidir papel ou preço. Registre acessos negados.\n\nEm laboratório, use uma API de treinamento com dois usuários e tente acessar o recurso do outro. Corrija a verificação e repita o teste.",
    "Explique por que verificar permissão no cliente é irrelevante para a segurança.",
    [
      ["autorização", "Decisão sobre o que um sujeito autenticado pode fazer."],
      ["IDOR", "Acesso a objeto por identificador sem verificar se o solicitante tem permissão."],
      ["escopo de token", "Conjunto de permissões concedidas a um token de acesso."],
      ["rate limit", "Limite de requisições para reduzir abuso e força bruta."],
      ["validação de esquema", "Verificação da forma e dos tipos dos dados recebidos pela API."]
    ],
    {
      lab: "Com dois usuários de teste, tente acessar o recurso do outro; registre a falha, corrija no servidor e repita.",
      ref: "OWASP API Security Top 10 — https://owasp.org/www-project-api-security/; OWASP Authorization Cheat Sheet.",
      tags: ["cs", "cs-n5", "api", "idor"],
      effort: 22,
      examples: [
        ["URL com ID alheio", "A API retorna dados de outro usuário se não verificar propriedade."],
        ["Papel no corpo da requisição", "Cliente envia role=admin e servidor confia, escalando privilégio."]
      ],
      errors: [
        "Confiar em validação apenas no frontend.",
        "Usar IDs sequenciais sem verificação de dono.",
        "Retornar mensagens que revelam existência de recursos."
      ]
    }
  ],
  [
    "XSS, CSRF e cabeçalhos de segurança",
    "Como uma página aparentemente confiável executa código de outra pessoa no seu navegador?",
    "A aplicação mistura dados com HTML sem codificar; o navegador interpreta entrada como código.",
    "XSS é tratado codificando a saída no contexto certo e aplicando CSP; CSRF é tratado com tokens e SameSite.",
    "XSS refletido vem da requisição, armazenado fica no banco e DOM-based ocorre no cliente. Codificação de saída por contexto, sanitização de HTML quando necessário e CSP reduzem execução. CSRF explora cookies enviados automaticamente; tokens anti-CSRF e SameSite bloqueiam requisições não intencionais. Cabeçalhos como CSP, HSTS, X-Content-Type-Options e Referrer-Policy endurecem o navegador.\n\nEm laboratório, use uma app de treinamento e injete um texto inofensivo em um campo; observe codificação e CSP. Nunca use payloads contra sites reais.",
    "Explique por que codificar a saída é mais importante que bloquear '<script>' na entrada.",
    [
      ["XSS", "Execução de script não confiável no contexto de uma página confiável."],
      ["codificação de saída", "Conversão de caracteres especiais conforme o contexto de destino."],
      ["CSP", "Política que restringe origens e tipos de conteúdo executáveis na página."],
      ["CSRF", "Requisição forjada que usa credenciais automaticamente enviadas pelo navegador."],
      ["SameSite", "Atributo de cookie que reduz envio em contextos entre sites."]
    ],
    {
      lab: "Em app local, injete texto inofensivo em um campo, observe a codificação e proponha uma CSP mínima.",
      ref: "OWASP XSS Prevention — https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html; MDN CSP — https://developer.mozilla.org/docs/Web/HTTP/CSP",
      tags: ["cs", "cs-n5", "xss", "csrf"],
      effort: 22,
      examples: [
        ["Comentário com script", "Sem codificação, o navegador executa o conteúdo no domínio da app."],
        ["Token anti-CSRF", "Requisição forjada não possui o token e é rejeitada."]
      ],
      errors: [
        "Filtrar apenas a palavra script.",
        "Usar innerHTML com dados não confiáveis.",
        "Desabilitar CSP para 'resolver' um erro."
      ]
    }
  ],
  [
    "Segredos, dependências e supply chain",
    "Por que um projeto seguro pode ser comprometido por uma biblioteca que você nem sabia que existia?",
    "Dependências são adicionadas sem análise, segredos vão para o repositório e builds não são reproduzíveis.",
    "Segurança de supply chain é saber o que entra no build, de onde vem e o que pode alterá-lo.",
    "Nunca versione segredos; use variáveis de ambiente ou cofres e rotacione se vazarem. Fixe versões, verifique integridade, monitore CVEs e remova dependências sem uso. Gere SBOM, assine artefatos quando possível e proteja o pipeline. Revise permissões de CI e tokens de publicação.\n\nEm laboratório, rode uma verificação de dependências em um projeto de teste e procure segredos com padrões conhecidos. Não faça commit de chaves reais; use valores fictícios.",
    "Explique três controles que reduzem risco de supply chain e o que cada um detecta.",
    [
      ["segredo", "Credencial ou chave que deve permanecer fora do código e do histórico."],
      ["SBOM", "Inventário de componentes e versões que compõem um software."],
      ["dependência transitiva", "Biblioteca trazida indiretamente por outra dependência."],
      ["build reprodutível", "Build que pode ser repetido com o mesmo resultado e insumos verificáveis."],
      ["assinatura de artefato", "Prova criptográfica de origem e integridade de um pacote."]
    ],
    {
      lab: "Em projeto de teste, procure segredos fictícios com padrões, liste dependências e registre uma ação de redução de risco.",
      ref: "SLSA — https://slsa.dev/; OWASP Dependency-Check — https://owasp.org/www-project-dependency-check/; CISA SBOM — https://www.cisa.gov/sbom",
      tags: ["cs", "cs-n5", "supply-chain", "segredos"],
      effort: 20,
      examples: [
        ["Chave no Git", "Mesmo removida depois, permanece no histórico e deve ser rotacionada."],
        ["Dependência sem uso", "Amplia superfície e risco de CVE sem benefício."]
      ],
      errors: [
        "Achar que apagar o arquivo remove o segredo do histórico.",
        "Usar versão flutuante em produção sem lockfile.",
        "Dar permissão de escrita ampla ao token de CI."
      ]
    }
  ]
]));

/* ============================================================
   CS.N6 — DETECÇÃO, SOC E ANÁLISE DE LOGS
   ============================================================ */

CS_MODULES.push(GM("CS.N6 — Detecção, SOC e análise de logs", [
  [
    "Anatomia de um log e construção de linha do tempo",
    "Por que dois analistas olham o mesmo log e chegam a conclusões diferentes?",
    "Logs têm formatos, fusos e níveis distintos; sem normalização, eventos importantes se perdem no ruído.",
    "Um log é um registro estruturado de evento; detectar exige saber o que é normal e comparar com uma linha do tempo confiável.",
    "Campos úteis: timestamp com fuso, host, usuário, processo, origem, ação, resultado e identificador de correlação. Normalize horários para UTC, preserve o original e registre a fonte. Separe eventos informativos de alertas. Construa a linha do tempo antes de concluir causalidade.\n\nEm laboratório, analise um arquivo de log de exemplo e produza uma tabela com cinco eventos, incluindo o que está faltando para confirmar a hipótese.",
    "Explique por que normalizar o horário e registrar a fonte são passos obrigatórios antes de concluir o que aconteceu.",
    [
      ["evento de log", "Registro estruturado de algo que ocorreu em um sistema ou aplicação."],
      ["timestamp", "Marca temporal do evento, idealmente com fuso ou em UTC."],
      ["correlação", "Ligação de eventos de fontes diferentes pelo mesmo identificador ou contexto."],
      ["ruído", "Eventos legítimos ou irrelevantes que dificultam a detecção."],
      ["linha do tempo", "Ordenação de eventos usada para reconstruir uma sequência."]
    ],
    {
      lab: "Analise um log de exemplo, normalize os horários e monte uma linha do tempo com cinco eventos e lacunas.",
      ref: "NIST SP 800-92 — https://csrc.nist.gov/pubs/sp/800/92/final; MITRE ATT&CK — https://attack.mitre.org/",
      tags: ["cs", "cs-n6", "logs", "deteccao"],
      effort: 20,
      examples: [
        ["Fuso diferente", "Dois hosts registram o mesmo evento com horas aparentemente incompatíveis."],
        ["ID de correlação", "Permite juntar requisição, autenticação e erro no mesmo fluxo."]
      ],
      errors: [
        "Comparar horários sem normalizar fuso.",
        "Descartar o log original ao normalizar.",
        "Concluir causalidade apenas por proximidade temporal."
      ]
    }
  ],
  [
    "Análise de autenticação e detecção de força bruta",
    "Como distinguir um usuário esquecido de um ataque de força bruta?",
    "Contar falhas isoladas não basta; é preciso olhar distribuição por origem, alvo, intervalo e sucesso posterior.",
    "Força bruta é um padrão: muitas tentativas em pouco tempo, contra uma ou várias contas, com possível sucesso no fim.",
    "Agrupe falhas por IP, usuário e janela temporal. Compare com a linha de base. Um único IP tentando muitas contas sugere password spraying; muitas tentativas em uma conta sugerem brute force; falhas distribuídas podem indicar botnet. Sucesso após sequência de falhas merece investigação. Correlacione com VPN, aplicação e logs de rede.\n\nEm laboratório, use um log sintético e calcule top origens, contas mais visadas e intervalos. Defina um limiar justificado e teste falsos positivos.",
    "Explique a diferença entre brute force e password spraying e por que a segunda pode escapar de limiares simples.",
    [
      ["brute force", "Tentativa repetida de muitas senhas contra uma conta ou serviço."],
      ["password spraying", "Tentativa de poucas senhas comuns contra muitas contas."],
      ["limiar", "Valor de corte usado para transformar contagem em alerta."],
      ["falso positivo", "Alerta disparado por comportamento legítimo."],
      ["linha de base", "Comportamento normal de referência para comparação."]
    ],
    {
      lab: "Com um log sintético de autenticação, calcule top 5 IPs, contas visadas e proponha dois limiares com justificativa.",
      ref: "MITRE ATT&CK Brute Force — https://attack.mitre.org/techniques/T1110/; OWASP Credential Stuffing — https://owasp.org/www-community/attacks/Credential_stuffing",
      tags: ["cs", "cs-n6", "autenticacao", "brute-force"],
      effort: 22,
      examples: [
        ["Muitas falhas, um IP", "Padrão compatível com força bruta contra uma conta."],
        ["Uma senha, muitos usuários", "Padrão compatível com password spraying."]
      ],
      errors: [
        "Alertar apenas pelo total diário de falhas.",
        "Ignorar sucesso após falhas.",
        "Bloquear automaticamente sem plano de recuperação."
      ]
    }
  ],
  [
    "SOC, SIEM e triagem de alertas",
    "Por que um SOC com mil alertas por dia pode estar menos seguro que um com dez bem escolhidos?",
    "Alertas sem contexto e prioridade geram fadiga; analistas param de investigar e o incidente real passa.",
    "SOC é um processo de pessoas, regras e ferramentas; SIEM agrega e correlaciona, mas a triagem decide o que importa.",
    "Um SIEM coleta logs, normaliza, correlaciona e gera alertas. Triagem classifica por severidade, confiança e impacto, documenta decisão e encaminha. Métricas úteis: tempo para detectar, tempo para triar, taxa de falsos positivos e cobertura de cenários. Automatize enriquecimento, não a decisão cega.\n\nEm laboratório, simule cinco alertas com contexto e classifique em verdadeiro positivo, falso positivo ou inconclusivo, registrando a próxima ação.",
    "Explique por que reduzir alertas ruidosos pode aumentar a segurança real.",
    [
      ["SOC", "Centro de operações de segurança que monitora, detecta e responde a incidentes."],
      ["SIEM", "Plataforma que agrega logs e correlaciona eventos para gerar alertas."],
      ["triagem", "Análise inicial que classifica e encaminha um alerta."],
      ["fadiga de alertas", "Perda de atenção causada por volume excessivo de notificações."],
      ["tempo médio de detecção", "Métrica que mede quanto tempo o time leva para identificar um incidente."]
    ],
    {
      lab: "Classifique cinco alertas simulados, registre evidência mínima e a próxima ação de cada um.",
      ref: "NIST SP 800-61 Rev. 3 — https://csrc.nist.gov/pubs/sp/800/61/r3/final; MITRE SOC assessments.",
      tags: ["cs", "cs-n6", "soc", "siem"],
      effort: 20,
      examples: [
        ["Alerta de login impossível", "Contexto de VPN e horário pode explicar; inconclusivo sem mais dados."],
        ["Malware conhecido", "Hash em lista de ameaças e execução confirmada elevam prioridade."]
      ],
      errors: [
        "Fechar alerta sem registrar justificativa.",
        "Automatizar bloqueio sem plano de reversão.",
        "Medir sucesso apenas por quantidade de alertas."
      ]
    }
  ],
  [
    "IOC, threat intelligence e falsos positivos",
    "Como usar indicadores de comprometimento sem transformar a defesa em lista infinita de bloqueios?",
    "IOCs envelhecem e podem ser compartilhados por atacantes; bloquear tudo gera indisponibilidade e falsa sensação de segurança.",
    "IOC é uma pista, não uma prova; valor depende de contexto, confiança da fonte e tempo.",
    "Indicadores incluem hashes, domínios, IPs, URLs e padrões de comportamento (TTPs). TTPs são mais duráveis que IOCs efêmeros. Avalie fonte, data, confiança e falso positivo antes de bloquear. Correlacione com telemetria local. Registre a decisão e revise periodicamente.\n\nEm laboratório, avalie cinco IOCs fictícios com data e fonte, classifique a confiança e proponha uma ação proporcional para cada.",
    "Explique por que um TTP tende a ser mais útil para detecção duradoura que um IP específico.",
    [
      ["IOC", "Indicador observável de possível comprometimento, como hash, domínio ou IP."],
      ["TTP", "Tática, técnica e procedimento usado por um adversário."],
      ["threat intelligence", "Informação sobre ameaças, contexto e adversários usada para decisão."],
      ["confiança da fonte", "Grau de credibilidade atribuído à origem de um indicador."],
      ["enriquecimento", "Adição de contexto a um alerta ou indicador para melhorar a decisão."]
    ],
    {
      lab: "Avalie cinco IOCs fictícios com fonte e data; atribua confiança e ação proporcional sem bloquear serviços críticos.",
      ref: "MITRE ATT&CK — https://attack.mitre.org/; MISP — https://www.misp-project.org/",
      tags: ["cs", "cs-n6", "ioc", "threat-intel"],
      effort: 20,
      examples: [
        ["IP malicioso", "Pode ser compartilhado ou dinâmico; bloqueio cego pode afetar usuários legítimos."],
        ["TTP de persistência", "Detecção por comportamento sobrevive à troca de infraestrutura."]
      ],
      errors: [
        "Bloquear todo IOC recebido sem validação.",
        "Ignorar data de validade do indicador.",
        "Não registrar a origem da decisão."
      ]
    }
  ],
  [
    "IDS/IPS e detecção de rede",
    "Como detectar tráfego malicioso sem inspecionar manualmente cada pacote?",
    "Regras de assinatura geram alertas, mas tráfego cifrado e comportamento legítimo anômalo exigem correlação e contexto.",
    "IDS observa e alerta; IPS bloqueia; ambos dependem de regras, posicionamento e ajuste para não virar ruído.",
    "Sensores em linha ou espelho capturam tráfego. Assinaturas detectam padrões conhecidos; anomalias detectam desvios. TLS limita inspeção sem chaves. Posicione sensores em pontos de valor, ajuste regras ao ambiente e teste com tráfego sintético. Nunca capture tráfego de terceiros sem autorização.\n\nEm laboratório, analise um PCAP de exemplo fornecido pelo material e escreva três regras conceituais. Se Suricata não estiver instalado, não instale às cegas: valide a lógica em papel e registre a limitação.",
    "Explique a diferença entre IDS e IPS e o custo de colocar um IPS mal ajustado em produção.",
    [
      ["IDS", "Sistema que detecta e alerta sobre tráfego suspeito sem bloquear."],
      ["IPS", "Sistema que detecta e pode bloquear tráfego em linha."],
      ["assinatura", "Padrão conhecido usado para detectar atividade maliciosa."],
      ["detecção por anomalia", "Identificação de desvio em relação a um comportamento de base."],
      ["PCAP", "Arquivo de captura de pacotes usado para análise."]
    ],
    {
      lab: "Analise um PCAP de exemplo e escreva três regras conceituais com justificativa; não capture redes de terceiros.",
      ref: "Suricata docs — https://docs.suricata.io/; Wireshark — https://www.wireshark.org/docs/",
      tags: ["cs", "cs-n6", "ids", "rede"],
      effort: 22,
      examples: [
        ["Assinatura de scanner", "Muitas tentativas de conexão em portas diferentes em curto intervalo."],
        ["IPS bloqueando demais", "Regra ampla derruba serviço legítimo e gera indisponibilidade."]
      ],
      errors: [
        "Instalar IPS em produção sem modo de observação.",
        "Capturar tráfego de rede alheia.",
        "Ignorar TLS ao interpretar ausência de alertas."
      ]
    }
  ],
  [
    "Threat hunting introdutório",
    "Como procurar ameaça que nenhum alerta disparou?",
    "Detecção reativa espera a regra; hunting parte de hipótese e procura evidência no telemetria existente.",
    "Hunting é investigação orientada por hipótese: formule, colete evidência, teste e converta achados em detecção.",
    "Comece por um TTP relevante e uma hipótese falsificável: 'se houve execução de PowerShell ofuscado, deve haver eventos X e Y'. Verifique cobertura de dados, execute consultas, registre resultados positivos e negativos. Achado vira regra, melhoria de log ou ação de hardening. Evite hunting sem pergunta.\n\nEm laboratório, escolha um TTP e escreva uma hipótese, as fontes necessárias e o critério de sucesso. Execute apenas em dados sintéticos ou do seu ambiente.",
    "Explique o que transforma um exercício de hunting em melhoria permanente de detecção.",
    [
      ["threat hunting", "Busca proativa por ameaças não detectadas, orientada por hipótese."],
      ["hipótese", "Afirmação testável sobre comportamento esperado se uma ameaça estiver presente."],
      ["cobertura de telemetria", "Quais eventos e fontes estão disponíveis para investigação."],
      ["TTP", "Tática, técnica e procedimento observável de um adversário."],
      ["detecção", "Regra ou lógica que identifica o comportamento investigado."]
    ],
    {
      lab: "Formule uma hipótese de hunting para um TTP, liste fontes necessárias e defina critério de sucesso em dados sintéticos.",
      ref: "MITRE ATT&CK — https://attack.mitre.org/; Squid Game of Threat Hunting (conceitos).",
      tags: ["cs", "cs-n6", "threat-hunting", "deteccao"],
      effort: 22,
      examples: [
        ["Hipótese de persistência", "Se um serviço foi criado fora do padrão, deve haver evento de criação e execução."],
        ["Hipótese descartada", "Resultado negativo também melhora cobertura e confiança."]
      ],
      errors: [
        "Fazer hunting sem hipótese e chamar de investigação.",
        "Ignorar fontes ausentes e concluir ausência de ameaça.",
        "Não converter achado em regra ou ação."
      ]
    }
  ]
]));

/* ============================================================
   CS.N7 — RESPOSTA A INCIDENTES E FORENSE
   ============================================================ */

CS_MODULES.push(GM("CS.N7 — Resposta a incidentes e forense", [
  [
    "Ciclo de resposta a incidentes",
    "Por que times técnicos apagam a evidência justamente quando mais precisam dela?",
    "A urgência leva a reiniciar, apagar ou isolar sem registrar; depois não se sabe a extensão nem a causa.",
    "Resposta a incidentes é um ciclo: preparar, detectar e analisar, conter, erradicar, recuperar e aprender.",
    "O NIST organiza o ciclo em preparação, detecção e análise, contenção/erradicação/recuperação e atividades pós-incidente. Cada fase tem decisões e evidências. Conter cedo demais pode destruir telemetria; conter tarde pode ampliar dano. A decisão depende de criticidade e do que se quer preservar.\n\nEm laboratório, use um incidente simulado e registre, em cada fase, a ação, o responsável, a evidência e o critério para avançar. Não simule em sistemas reais.",
    "Explique por que a ordem entre conter e preservar evidência pode variar conforme o incidente.",
    [
      ["preparação", "Fase anterior ao incidente: papéis, contatos, ferramentas, acessos e playbooks."],
      ["detecção e análise", "Fase de confirmar o incidente e entender escopo e causa."],
      ["contenção", "Ação para limitar propagação e dano."],
      ["erradicação", "Remoção da causa e dos artefatos maliciosos."],
      ["lições aprendidas", "Revisão pós-incidente que gera melhorias verificáveis."]
    ],
    {
      lab: "Para um incidente simulado, escreva uma ação e uma evidência por fase do ciclo NIST, com critério de avanço.",
      ref: "NIST SP 800-61 Rev. 3 — https://csrc.nist.gov/pubs/sp/800/61/r3/final",
      tags: ["cs", "cs-n7", "incidentes", "nist"],
      effort: 22,
      examples: [
        ["Contenção imediata", "Isolar host preserva rede, mas pode apagar sessão e memória."],
        ["Preservação primeiro", "Coletar memória e logs antes de desligar permite análise posterior."]
      ],
      errors: [
        "Reiniciar antes de coletar evidência volátil.",
        "Conter sem comunicar responsáveis.",
        "Encerrar sem registrar lições aprendidas."
      ]
    }
  ],
  [
    "Preparação, playbooks e comunicação",
    "Por que o incidente parece caótico mesmo com pessoas competentes?",
    "Sem papéis, contatos e critérios definidos, cada um age por conta própria e a comunicação chega tarde.",
    "Preparação é decidir antes da crise: quem decide, quem executa, como comunicar e o que priorizar.",
    "Um playbook descreve gatilhos, passos, responsáveis, evidências e critérios de escalada. A comunicação deve ter porta-voz, canal e cadência, incluindo jurídico, liderança e clientes quando aplicável. Testes de mesa revelam lacunas sem custo real. Mantenha contatos offline e um canal alternativo.\n\nEm laboratório, monte um playbook de uma página para 'credencial comprometida' com gatilho, contenção, comunicação e recuperação.",
    "Explique por que um playbook precisa de critérios de escalada e de um responsável por decisão.",
    [
      ["playbook", "Procedimento documentado para responder a um tipo de incidente."],
      ["escalada", "Encaminhamento a um nível de decisão ou autoridade superior."],
      ["teste de mesa", "Simulação discursiva de incidente para validar processo e comunicação."],
      ["porta-voz", "Pessoa autorizada a comunicar externamente sobre o incidente."],
      ["canal alternativo", "Meio de comunicação que não depende da infraestrutura possivelmente comprometida."]
    ],
    {
      lab: "Escreva um playbook de uma página para credencial comprometida, incluindo gatilho, papéis, contenção e comunicação.",
      ref: "CISA Incident Response Playbooks — https://www.cisa.gov/resources-tools/resources/federal-government-cybersecurity-incident-and-vulnerability-response-playbooks",
      tags: ["cs", "cs-n7", "playbook", "comunicacao"],
      effort: 20,
      examples: [
        ["Credencial vazada", "Revogar sessões, rotacionar segredo, revisar acessos e comunicar donos."],
        ["Teste de mesa", "Revela que ninguém sabia quem autoriza desligar produção."]
      ],
      errors: [
        "Playbook sem critério de quando ativar.",
        "Comunicação improvisada por várias pessoas.",
        "Depender apenas do e-mail corporativo durante o incidente."
      ]
    }
  ],
  [
    "Contenção, erradicação e recuperação",
    "Como voltar a operar sem reintroduzir a causa do incidente?",
    "Recuperar rápido demais a partir de backup infectado ou sem corrigir a causa reinicia o ciclo.",
    "Recuperação segura exige causa identificada, ambiente limpo, credenciais novas e verificação antes de reabrir.",
    "Contenção pode ser isolamento de host, bloqueio de conta, segmentação ou desligamento controlado. Erradicação remove malware, corrige falha e elimina persistência. Recuperação restaura serviço com monitoramento reforçado. Rotacione credenciais, valide integridade e acompanhe indicadores por um período.\n\nEm laboratório, simule um host comprometido com arquivos de teste e execute um plano de recuperação em diretório isolado, documentando cada verificação.",
    "Explique por que restaurar backup sem rotacionar credenciais pode reintroduzir o comprometimento.",
    [
      ["contenção", "Ação que limita alcance e propagação do incidente."],
      ["erradicação", "Remoção da causa raiz e dos artefatos do atacante."],
      ["recuperação", "Restauração controlada do serviço com verificação."],
      ["persistência", "Mecanismo que mantém o atacante ativo após reinício ou limpeza parcial."],
      ["verificação pós-recuperação", "Conjunto de testes que confirma que o serviço está limpo e funcional."]
    ],
    {
      lab: "Simule recuperação em diretório isolado: restaure dados, rotacione segredo fictício e valide com checklist.",
      ref: "NIST SP 800-61 Rev. 3; CISA Recovery — https://www.cisa.gov/stopransomware",
      tags: ["cs", "cs-n7", "contencao", "recuperacao"],
      effort: 22,
      examples: [
        ["Backup infectado", "Restaurar sem escanear e sem corrigir a falha reintroduz o malware."],
        ["Credenciais antigas", "Conta comprometida continua válida após a restauração."]
      ],
      errors: [
        "Reabrir serviço sem varredura e monitoramento.",
        "Não rotacionar chaves e senhas.",
        "Considerar o incidente encerrado antes da verificação."
      ]
    }
  ],
  [
    "Forense digital introdutória e cadeia de custódia",
    "Como uma análise técnica se torna evidência confiável?",
    "Coleta sem registro de quem, quando e como permite contestação e perda de valor probatório.",
    "Forense é responder o que aconteceu com método, preservando integridade e rastreabilidade da evidência.",
    "A cadeia de custódia registra coleta, transferência, armazenamento e acesso. Use hashes para integridade, ferramentas documentadas e ordem de volatilidade: memória, rede, disco, logs remotos. Não altere o original; trabalhe em cópia. Em laboratório, colete um arquivo de teste, calcule hash, registre formulário e faça análise na cópia.",
    "Explique por que o hash e o formulário de custódia são necessários mesmo quando a análise técnica está correta.",
    [
      ["forense digital", "Aplicação de método científico e técnico para reconstruir eventos em dispositivos."],
      ["cadeia de custódia", "Registro cronológico de posse e manipulação de evidência."],
      ["ordem de volatilidade", "Prioridade de coleta do que se perde primeiro, como memória e conexões."],
      ["imagem forense", "Cópia bit a bit de uma mídia para análise sem alterar o original."],
      ["hash de evidência", "Resumo criptográfico que permite verificar integridade da coleta."]
    ],
    {
      lab: "Colete um arquivo de teste, calcule SHA-256, preencha um formulário de custódia e analise apenas a cópia.",
      ref: "NIST SP 800-86 — https://csrc.nist.gov/pubs/sp/800/86/final; SWGDE Best Practices.",
      tags: ["cs", "cs-n7", "forense", "custodia"],
      effort: 24,
      examples: [
        ["Coleta de memória", "Feita antes de desligar, pois o conteúdo volátil se perde."],
        ["Análise em cópia", "O original permanece intacto e verificável por hash."]
      ],
      errors: [
        "Analisar diretamente o original.",
        "Não registrar horário e responsável pela coleta.",
        "Usar ferramenta sem documentar versão e parâmetros."
      ]
    }
  ],
  [
    "Threat modeling com STRIDE",
    "Como encontrar problemas de segurança antes de escrever o código?",
    "Revisões tardias encontram falhas caras; sem modelo, a equipe testa só o que já pensou.",
    "Threat modeling é perguntar sistematicamente o que pode dar errado em cada componente, fluxo e fronteira de confiança.",
    "STRIDE cobre spoofing, tampering, repudiation, information disclosure, denial of service e elevation of privilege. Desenhe fluxo de dados, marque fronteiras de confiança, liste ativos e entradas, gere ameaças por categoria e priorize com probabilidade e impacto. Cada ameaça recebe controle e teste.\n\nEm laboratório, modele uma aplicação fictícia de três camadas. Produza uma tabela com componente, ameaça STRIDE, cenário, controle e teste de verificação.",
    "Explique o que é uma fronteira de confiança e por que ela concentra ameaças.",
    [
      ["threat modeling", "Processo estruturado de identificar ameaças e controles antes da implementação."],
      ["STRIDE", "Categorias de ameaça: spoofing, tampering, repudiation, information disclosure, denial of service e elevation of privilege."],
      ["fronteira de confiança", "Limite onde o nível de confiança muda entre componentes ou usuários."],
      ["fluxo de dados", "Caminho percorrido pela informação entre componentes."],
      ["controle", "Medida que reduz probabilidade ou impacto de uma ameaça."]
    ],
    {
      lab: "Modele uma app fictícia de três camadas com STRIDE e produza uma tabela de ameaça, controle e teste.",
      ref: "OWASP Threat Modeling — https://owasp.org/www-community/Threat_Modeling; Microsoft STRIDE — https://learn.microsoft.com/security/engineering/threat-modeling",
      tags: ["cs", "cs-n7", "threat-modeling", "stride"],
      effort: 24,
      examples: [
        ["Fronteira navegador-servidor", "Toda entrada do cliente é não confiável e precisa validação no servidor."],
        ["Elevação de privilégio", "Endpoint administrativo sem verificação de papel permite ação indevida."]
      ],
      errors: [
        "Fazer modelo sem desenhar fluxo e fronteiras.",
        "Listar ameaças genéricas sem cenário.",
        "Não associar cada ameaça a um teste."
      ]
    }
  ],
  [
    "Zero-day, divulgação responsável e mitigação sem patch",
    "O que fazer quando a falha é real, pública e ainda não existe correção?",
    "Divulgar sem coordenação expõe usuários; esconder indefinidamente também. Sem patch, é preciso reduzir exposição e detectar exploração.",
    "Zero-day é vulnerabilidade explorada antes de correção pública; a resposta é reduzir superfície, compensar com controles e coordenar divulgação.",
    "Mitigações temporárias incluem desativar funcionalidade, restringir acesso por rede, aplicar WAF ou regra de detecção, segmentar e monitorar. Divulgação responsável combina prazo, canal com fornecedor e proteção de usuários. Bug bounty e programas de divulgação coordenada formalizam o processo. Nunca teste em sistemas de terceiros sem autorização.\n\nEm laboratório, para uma falha fictícia, escreva um plano de mitigação em 24h, critérios de detecção e um comunicado sem detalhes exploráveis.",
    "Explique por que 'desligar a funcionalidade' pode ser uma mitigação válida mesmo sem patch.",
    [
      ["zero-day", "Vulnerabilidade sem correção pública disponível no momento da exploração."],
      ["mitigação compensatória", "Controle temporário que reduz risco sem eliminar a causa."],
      ["divulgação responsável", "Processo coordenado de reportar falhas a quem pode corrigi-las."],
      ["bug bounty", "Programa que recompensa relatos de vulnerabilidade dentro de regras."],
      ["redução de exposição", "Restringir alcance ou uso de componente vulnerável."]
    ],
    {
      lab: "Para uma falha fictícia, produza plano de mitigação em 24h, regra de detecção conceitual e comunicado sem exploit.",
      ref: "CISA Coordinated Vulnerability Disclosure — https://www.cisa.gov/coordinated-vulnerability-disclosure-process; ISO/IEC 29147.",
      tags: ["cs", "cs-n7", "zero-day", "divulgacao"],
      effort: 24,
      examples: [
        ["Desativar upload", "Elimina vetor até existir correção, com impacto operacional documentado."],
        ["Regra de detecção", "Alerta sobre padrão de exploração conhecido, sem publicar payload."]
      ],
      errors: [
        "Publicar detalhes exploráveis antes de correção.",
        "Testar a falha em sistemas de terceiros.",
        "Prometer mitigação sem validar impacto operacional."
      ]
    }
  ]
]));

/* ============================================================
   CS.N8 — MATURIDADE, CTF E PROJETOS
   ============================================================ */

CS_MODULES.push(GM("CS.N8 — Maturidade, CTF e projetos", [
  [
    "Blue team e defesa em profundidade",
    "Por que investir em um único controle milagroso costuma falhar?",
    "Nenhum controle cobre tudo; atacante escolhe o caminho mais fraco e a defesa precisa sobreviver a uma falha.",
    "Blue team combina prevenção, detecção, resposta e recuperação em camadas independentes e mensuráveis.",
    "Camadas incluem identidade, endpoint, rede, aplicação, dados, pessoas e processo. Cada camada tem controles preventivos, detectivos e corretivos. A eficácia é medida por cobertura de cenários, tempo de detecção e capacidade de recuperação, não por quantidade de ferramentas. Exercícios de purple team validam se a detecção enxerga o ataque simulado.\n\nEm laboratório, escolha três TTPs e mapeie controle preventivo, detecção e resposta para cada. Registre lacunas honestamente.",
    "Explique por que detecção e recuperação são tão importantes quanto prevenção.",
    [
      ["blue team", "Time responsável por defesa, monitoramento e resposta."],
      ["purple team", "Colaboração entre ataque e defesa para validar detecção e controles."],
      ["defesa em profundidade", "Camadas independentes para que uma falha não comprometa todo o sistema."],
      ["cobertura de detecção", "Proporção de comportamentos relevantes que geram alerta."],
      ["recuperação", "Capacidade de restaurar serviço e dados após um incidente."]
    ],
    {
      lab: "Mapeie três TTPs para prevenção, detecção e resposta; destaque uma lacuna e uma ação de melhoria.",
      ref: "MITRE ATT&CK — https://attack.mitre.org/; MITRE D3FEND — https://d3fend.mitre.org/",
      tags: ["cs", "cs-n8", "blue-team", "defesa"],
      effort: 22,
      examples: [
        ["Credencial comprometida", "Prevenção: MFA; detecção: login anômalo; resposta: revogar sessão."],
        ["Lacuna de telemetria", "Sem log de processo, uma execução suspeita passa invisível."]
      ],
      errors: [
        "Comprar ferramenta sem definir caso de uso.",
        "Medir segurança por quantidade de alertas.",
        "Assumir que prevenção é suficiente."
      ]
    }
  ],
  [
    "CTF defensivo e laboratório autorizado",
    "Como praticar segurança sem cruzar a linha ética ou legal?",
    "A tentação de testar em alvos reais é alta; sem escopo e autorização, a prática vira crime ou dano.",
    "CTF defensivo treina análise, detecção e resposta em ambiente isolado, com alvo, regras e evidência definidos.",
    "Um CTF defensivo pode pedir para analisar logs, identificar IOC, corrigir configuração ou propor detecção. Regras incluem escopo, proibição de atacar infraestrutura do evento, respeito a dados e limite de tempo. Plataformas como PicoCTF e ambientes de treinamento oferecem desafios legais. Documente hipótese, evidência e conclusão.\n\nNo laboratório externo, execute o desafio local fornecido em lab/cybersecurity/ctf-defensivo. Não ataque redes ou sistemas de terceiros.",
    "Explique os elementos mínimos de escopo e autorização antes de qualquer teste de segurança.",
    [
      ["CTF", "Competição de segurança com desafios e ambiente controlado."],
      ["escopo", "Limite explícito do que pode ser testado e do que está fora."],
      ["autorização", "Permissão formal de quem controla o alvo para realizar o teste."],
      ["ambiente isolado", "Rede ou máquina separada que impede impacto em sistemas reais."],
      ["evidência", "Registro verificável que sustenta a conclusão do desafio."]
    ],
    {
      lab: "Resolva o CTF defensivo local: analise os logs fornecidos, identifique o padrão e valide a flag no script de verificação.",
      ref: "PicoCTF — https://picoctf.org/; OWASP Juice Shop — https://owasp.org/www-project-juice-shop/",
      tags: ["cs", "cs-n8", "ctf", "laboratorio"],
      effort: 26,
      examples: [
        ["Desafio de log", "Identificar IP com padrão de spraying e horário do primeiro sucesso."],
        ["Desafio de hardening", "Corrigir permissões de um diretório de teste e provar com stat."]
      ],
      errors: [
        "Testar alvos fora do escopo.",
        "Publicar soluções com dados de outras pessoas.",
        "Confundir desafio controlado com autorização para atacar terceiros."
      ]
    }
  ],
  [
    "Gestão de vulnerabilidades e priorização",
    "Como sair de uma lista de mil CVEs para um plano executável?",
    "Relatórios sem contexto geram pânico ou negligência; priorização precisa de exposição, exploração e impacto.",
    "Gestão de vulnerabilidades é um ciclo contínuo: descobrir, validar, priorizar, corrigir, verificar e comunicar.",
    "Combine inventário, scanner, validação manual, CVSS, EPSS, KEV e criticidade do ativo. Defina SLAs por risco, não por nota isolada. Registre exceções e mitigações temporárias. Verifique a correção e meça tendência. Evite varreduras não autorizadas e falsos positivos tratados como verdade.\n\nEm laboratório, peça uma lista fictícia de 10 achados e produza um plano de 30 dias com prioridade, responsável e verificação.",
    "Explique por que uma vulnerabilidade sem exploração conhecida ainda pode ser prioritária.",
    [
      ["gestão de vulnerabilidades", "Processo contínuo de identificar, priorizar e corrigir fraquezas."],
      ["falso positivo", "Achado que não representa vulnerabilidade real no contexto."],
      ["SLA de correção", "Prazo acordado para corrigir uma vulnerabilidade conforme risco."],
      ["KEV", "Catálogo de vulnerabilidades sabidamente exploradas."],
      ["mitigação temporária", "Controle que reduz risco enquanto a correção definitiva não é aplicada."]
    ],
    {
      lab: "Priorize 10 achados fictícios em um plano de 30 dias com responsável, prazo, mitigação e verificação.",
      ref: "CISA KEV — https://www.cisa.gov/known-exploited-vulnerabilities-catalog; FIRST EPSS — https://www.first.org/epss/",
      tags: ["cs", "cs-n8", "vulnerabilidades", "priorizacao"],
      effort: 22,
      examples: [
        ["Achado crítico isolado", "Pode esperar se não há exposição e o ativo é descartável."],
        ["Achado médio exposto", "Sobe de prioridade se há exploit público e dados sensíveis."]
      ],
      errors: [
        "Priorizar só por CVSS.",
        "Não validar achados do scanner.",
        "Fechar item sem verificar a correção."
      ]
    }
  ],
  [
    "Métricas, maturidade e relatórios executivos",
    "Como comunicar risco de segurança para quem decide orçamento?",
    "Relatórios técnicos cheios de jargão não geram decisão; números sem contexto viram teatro.",
    "Métricas úteis ligam controle a risco de negócio: cobertura, tempo de detecção, tempo de recuperação e exposição.",
    "Escolha poucas métricas com definição estável e tendência. Evite métricas que incentivam comportamento errado, como contar apenas vulnerabilidades fechadas. Um relatório executivo traz contexto, risco, evidências, decisões solicitadas e próximos passos. Maturidade (por exemplo, C2M2 ou NIST CSF) orienta evolução por estágios.\n\nEm laboratório, escreva um resumo de uma página para um incidente simulado: impacto, causa, ação tomada, risco residual e pedido de decisão.",
    "Explique por que 'número de ataques bloqueados' é uma métrica fraca para decisão executiva.",
    [
      ["métrica de segurança", "Medida definida e repetível que informa risco ou eficácia de controle."],
      ["risco residual", "Risco que permanece após os controles aplicados."],
      ["maturidade", "Estágio de evolução de processos e controles de segurança."],
      ["relatório executivo", "Comunicação concisa de risco, impacto e decisão necessária."],
      ["tendência", "Direção de uma métrica ao longo do tempo, mais útil que um valor isolado."]
    ],
    {
      lab: "Escreva um resumo executivo de uma página para um incidente simulado com risco residual e decisão solicitada.",
      ref: "NIST CSF 2.0 — https://www.nist.gov/cyberframework; C2M2 — https://www.energy.gov/ceser/cybersecurity-capability-maturity-model",
      tags: ["cs", "cs-n8", "metricas", "maturidade"],
      effort: 20,
      examples: [
        ["Tempo de detecção", "Mostra capacidade de enxergar incidentes e priorizar telemetria."],
        ["Risco residual aceito", "Documenta decisão consciente e responsável."]
      ],
      errors: [
        "Usar métricas sem definição.",
        "Esconder risco residual para parecer melhor.",
        "Relatório sem decisão solicitada."
      ]
    }
  ],
  [
    "Projeto final defensivo",
    "Como provar que você sabe defender, e não apenas repetir conceitos?",
    "Cursos acumulam teoria; sem entrega verificável, não há evidência de competência.",
    "O projeto final integra hardening, threat model, detecção, resposta e comunicação em um artefato reproduzível.",
    "Entregáveis: VM ou container endurecido com checklist antes/depois; threat model STRIDE de uma aplicação de três camadas; três regras de detecção justificadas; playbook de resposta; relatório executivo; e apresentação de 15 minutos. Tudo em ambiente autorizado e com dados fictícios. A avaliação usa rubrica e execução, não apenas texto.\n\nUse os laboratórios internos e externos da FORGE. Registre comandos, saídas, limitações e como reverter.",
    "Descreva os cinco artefatos do projeto final e como cada um será verificado.",
    [
      ["hardening", "Configuração endurecida com evidência antes/depois."],
      ["threat model", "Modelo STRIDE com fronteiras, ameaças, controles e testes."],
      ["regra de detecção", "Lógica que identifica comportamento relevante com justificativa."],
      ["playbook", "Procedimento de resposta com papéis, gatilhos e comunicação."],
      ["relatório executivo", "Síntese de risco, impacto e decisão para liderança."]
    ],
    {
      lab: "Execute o projeto final no laboratório: hardening em ambiente isolado, threat model, 3 regras, playbook e relatório.",
      ref: "NIST CSF 2.0; OWASP ASVS; CIS Benchmarks; MITRE ATT&CK.",
      tags: ["cs", "cs-n8", "projeto", "defensivo"],
      effort: 90,
      examples: [
        ["Antes/depois", "diff de configuração com justificativa e rollback."],
        ["Detecção validada", "Regra testada com evento sintético e falso positivo documentado."]
      ],
      errors: [
        "Entregar texto sem execução.",
        "Usar dados reais ou sistemas de terceiros.",
        "Não documentar limitações e riscos residuais."
      ]
    }
  ],
  [
    "Carreira, ética e próximos passos",
    "Como continuar aprendendo segurança sem se perder em ferramentas e hype?",
    "A área muda rápido; sem fundamentos e ética, a prática vira colecionismo de exploits e risco legal.",
    "Base sólida em sistemas, redes, código e método vale mais que ferramenta da moda; ética e escopo sustentam a carreira.",
    "Trilhas úteis: blue team, AppSec, GRC, forense, resposta a incidentes, segurança de nuvem e pesquisa. Construa portfólio com laboratórios reproduzíveis, write-ups éticos e projetos verificáveis. Pratique comunicação escrita. Mantenha aprendizado contínuo com fontes primárias. Nunca teste sem autorização.\n\nPróximos passos sugeridos: escolher uma especialização N7, repetir o laboratório de hardening, contribuir com um projeto open source defensivo e escrever um post técnico com evidências.",
    "Explique como você vai demonstrar competência em segurança nos próximos seis meses sem depender de certificado.",
    [
      ["blue team", "Caminho de defesa, detecção e resposta."],
      ["AppSec", "Segurança de aplicações integrada ao desenvolvimento."],
      ["GRC", "Governança, risco e conformidade."],
      ["write-up ético", "Relato técnico que não expõe terceiros nem facilita abuso."],
      ["portfólio verificável", "Conjunto de artefatos executáveis e documentados que provam competência."]
    ],
    {
      lab: "Escolha uma especialização N7, defina um projeto de 6 meses e um critério de evidência verificável.",
      ref: "NICE Framework — https://www.nist.gov/nice; OWASP — https://owasp.org/",
      tags: ["cs", "cs-n8", "carreira", "etica"],
      effort: 24,
      examples: [
        ["Portfólio defensivo", "Laboratório de detecção com regras, testes e relatório."],
        ["Especialização", "Escolher AppSec e entregar uma revisão de segurança de app de treinamento."]
      ],
      errors: [
        "Colecionar certificados sem prática.",
        "Publicar conteúdo que facilita abuso.",
        "Testar sistemas sem autorização."
      ]
    }
  ]
]));

/* ============================================================
   REGISTRO DA TRILHA E CHECKPOINTS
   ============================================================ */

CURRICULUM.cs = {
  name: "Cybersecurity (CS.N1–CS.N8)",
  icon: "🛡",
  modules: CS_MODULES
};

window.CYBERSECURITY_CHECKPOINTS = [
  { level: "CS.N1", module: "CS.N1 — Fundamentos de segurança digital", quiz: 15, lab: "checklist pessoal + MFA em conta de teste", feynman: "Diferença entre ameaça, vulnerabilidade, risco e impacto (30+ caracteres).", blocking: false },
  { level: "CS.N2", module: "CS.N2 — Sistemas, rede e superfície de ataque", quiz: 12, lab: "inventário de ativos do laboratório + validação de firewall", feynman: "Relação entre permissões e superfície de ataque (25+ caracteres).", blocking: false },
  { level: "CS.N3", module: "CS.N3 — Fundamentos técnicos de proteção", quiz: 15, lab: "hash e integridade + inspeção de certificado", feynman: "Por que hash não é criptografia e o que o salt resolve (30+ caracteres).", blocking: false },
  { level: "CS.N4", module: "CS.N4 — Hardening e controle de acesso", quiz: 15, lab: "hardening de VM descartável com diff antes/depois", feynman: "Menor privilégio aplicado a um serviço real (30+ caracteres).", blocking: false },
  { level: "CS.N5", module: "CS.N5 — Segurança de aplicações e APIs", quiz: 20, lab: "app de treinamento: identificar, corrigir e validar uma falha", feynman: "Por que autorização precisa ser verificada no servidor (30+ caracteres).", blocking: false },
  { level: "CS.N6", module: "CS.N6 — Detecção, SOC e análise de logs", quiz: 15, lab: "análise de log sintético + triagem de 5 alertas", feynman: "Diferença entre IOC e TTP (25+ caracteres).", blocking: false },
  { level: "CS.N7", module: "CS.N7 — Resposta a incidentes e forense", quiz: 15, lab: "playbook + coleta com cadeia de custódia + threat model STRIDE", feynman: "Fases da resposta a incidentes e critério de avanço (30+ caracteres).", blocking: false },
  { level: "CS.N8", module: "CS.N8 — Maturidade, CTF e projetos", quiz: 20, lab: "CTF defensivo + projeto final defensivo", feynman: "Como medir maturidade sem contar apenas ferramentas (30+ caracteres).", blocking: false }
];

window.CYBERSECURITY_SAFETY = [
  "Prática apenas em VM própria, container isolado, CTF autorizado ou aplicação de treinamento controlada.",
  "Nunca testar sistemas, redes ou contas de terceiros sem autorização escrita.",
  "Não produzir malware operacional nem exploits direcionados a alvos reais.",
  "Apresentar ataque e defesa juntos, com mitigação e detecção.",
  "Registrar evidência, limitações e como reverter qualquer mudança de laboratório."
];

