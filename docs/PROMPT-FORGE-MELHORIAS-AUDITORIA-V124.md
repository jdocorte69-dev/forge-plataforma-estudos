PROMPT — Forge: melhorias da auditoria visual ao vivo (missão única, sem parada)
Origem: auditoria em browser real feita pelo Xodó em 2026-12-20 à noite,
sobre o site ao vivo https://jdocorte69-dev.github.io/forge-plataforma-estudos/
depois do fechamento forge-v124 (smoke 50/50, mojibake zerado, spec em
docs/PROMPT-FORGE-FECHAMENTO-PLATAFORMA.md).
A auditoria navegou home, trilhas, busca, modo foco e a aula
"O terminal e o shell" (Linux), sem marcar aula, sem responder exercício
e sem salvar nada. Este prompt transforma cada achado em correção com
critério de pronto verificável.

Cole o arranque no loop dentro do repo da Forge. Uma missão só:
executa tudo em sequência, sem pedir "vai" entre blocos e sem
relatório parcial. Relatório final único.

0. Arranque (colar no loop)
Missão única de melhorias da Forge a partir da auditoria visual ao vivo
de 2026-12-20. O prompt completo está em
docs/PROMPT-FORGE-MELHORIAS-AUDITORIA-V124.md (se não estiver no repo,
o Joao cola o arquivo; salva em docs/ como primeiro passo, prova
linhas e SHA-256, lê inteiro antes de tocar em código).
Executa os blocos 1 a 10 em sequência, sem pedir vai entre blocos e
sem relatório parcial. Audita o que já existe antes de reimplementar:
corrige na raiz, reaproveita componentes, nada de reescrever a
plataforma. forge.study.* intocável em formato e significado,
contadores 13/563/5630/233/24 intactos, worktree sujo pré-existente
fora dos commits, commit por bloco só com arquivos do bloco, push em
main, bump de SW a partir da versão atual, prova ao vivo
cache-busted de cada bloco corrigido. Smoke 50/50 ou mais no fim,
com testes novos cobrindo busca, navegação anterior/próxima e home.
O que exigir browser e tu não tiveres, declara exato sem fabricar.
Relatório final único com tabela achado -> correção -> prova.

1. Regras que valem para a missão inteira
1.1 Estado de partida (verificar, não presumir)
- git status, branch, HEAD e relação com origin/main. Registra.
- Versão atual do SW em sw.js (esperado: forge-v124 ou maior). Todo bump parte da versão real encontrada, nunca de número decorado.
- Contadores canônicos: 13 trilhas, 563 aulas, 5.630 exercícios, 233 resumos, 24 livros. Se qualquer contagem divergir, para e reporta a divergência com evidência antes de corrigir UI por cima.
- node tests/forge-study-smoke.mjs verde no início (50/50 na v124). Se já estiver vermelho, identifica a falha pelo nome, corrige na raiz e só então começa os blocos.
- Worktree sujo pré-existente (relatórios, planos, lab/, testes auxiliares untracked, docs/FORGE-TUDO-EM-UM-UNICO.md) fica fora de todos os commits. Commit por bloco, só arquivos do bloco.

1.2 Linhas vermelhas
- forge.study.* intocável: nenhuma chave existente muda de nome, formato ou significado. Chave nova só aditiva, documentada no relatório, com migração que preserva progresso existente.
- Conteúdo intocável: nenhuma aula, exercício, resumo ou livro é removido ou encurtado para "limpar a tela". Limpeza é de apresentação (recolher, agrupar, deduplicar exibição), nunca de conteúdo. 563/563 aulas aprofundadas continuam 563/563.
- Sem framework novo, sem build: HTML/CSS/JS puro, como já é. Sem CDN novo, sem dependência externa nova.
- Identidade visual preservada: fundo azul-marinho, títulos serifados, acento coral/rosa, cards com respiro. A auditoria aprovou a identidade; o problema é hierarquia e repetição, não a cara. Não trocar tema, fonte ou paleta nesta missão.
- Acessibilidade não regride: contraste AA nos dois temas, foco visível, alvo de toque ≥ 44px, prefers-reduced-motion respeitado, ARIA existente mantido ou melhorado.
- Nada de prova fabricada: sem browser, declara a lista exata do que ficou sem validação visual. Script não é screenshot.

1.3 Princípio de design da missão (TDAH, estudo que domina)
O usuário estuda para dominar, com TDAH. Cada tela responde em menos de 5 segundos: onde estou, o que faço agora, quanto falta.
- Uma ação primária por tela, visualmente dominante. Todo o resto é secundário (neutro) ou recolhido.
- Botão rosa sólido = ação primária e só ela. Hoje dezenas de botões rosa competem com o mesmo peso; isso acaba nesta missão.
- Zero parede de opções: lista longa vira accordion, aba ou "ver mais". Nada despeja 563 itens numa página.
- Progresso uma vez por conceito: o mesmo número não aparece em 4 cards. Zero não se repete; zero vira convite ("comece sua primeira aula"), não placar de fracasso.
- Navegação sem beco: de qualquer aula dá para ir à anterior e à próxima sem voltar para uma lista gigante.

2. Bloco 1 — Home: uma ação primária, resto recolhido (P0)
Achado da auditoria: A home é uma página infinita de módulos concorrentes: onboarding ("Sua primeira missão"), "Continue de onde parou", 3 cards de escolha, "Comece por aqui", Progresso da jornada, TMV, Pomodoro, Recompensas (com 2 formulários), "Testes desta sessão", cronômetro de prova, "Seu ritmo", progresso por matéria, "Painel de comando 7.0", radar, constelação, heatmap, caça-bugs e laboratório de defeitos. Dois H1 competem ("Sua primeira missão" × "Continue de onde parou") e dezenas de botões rosa têm o mesmo peso. Nada diz "faça só isto agora".
Correção:
- Topo da home = uma decisão só, nesta ordem de prioridade: (1) se há revisão vencida hoje: card primário "Revisar agora" (quantidade + tempo estimado); (2) senão, se há aula em andamento: "Continuar: [título da aula]" com matéria, tempo estimado e barra de progresso da trilha; (3) senão (primeiro uso): "Sua primeira aula: [título]" com o porquê em uma frase. Um H1 só. Um botão primário só acima da dobra.
- Onboarding some depois da primeira aula concluída (ou após dispensado, persistido em chave aditiva documentada). Não volta a competir com "Continuar".
- Todo o resto recolhido em seções/abas nomeadas, por exemplo: "Seu ritmo" (XP, sequência, heatmap, radar, constelação), "Ferramentas" (Pomodoro, cronômetro, TMV), "Recompensas", "Laboratório" (caça-bugs, laboratório de defeitos, painel de comando, testes da sessão). Fechado por padrão, abre com um clique, estado lembrado na sessão. Nenhum módulo é deletado; todos continuam alcançáveis em ≤ 2 cliques a partir da home.
- Progresso por matéria continua listando as 13 matérias somando 563 (correção da v123 não pode regredir), mas dentro da seção recolhível de progresso, não como parede na home.
- Hierarquia de botões: rosa sólido só na ação primária da tela e em confirmações. Ações de módulo viram botão neutro/contorno. Links de navegação são texto, não botão.
- Formulários de Recompensas não aparecem abertos na home; vivem dentro da seção Recompensas.
Critério de pronto:
- Abrir a home: acima da dobra, um H1, uma ação primária, zero formulário aberto, zero módulo de laboratório visível.
- Todos os módulos antigos alcançáveis em ≤ 2 cliques; lista no relatório de onde cada um foi parar (mapa antes → depois).
- Usuário novo e usuário com progresso veem topo coerente com o estado (testar os dois estados por script/fixtures, sem tocar no progresso real de ninguém).
- Smoke verde; contadores intactos; prova ao vivo cache-busted.

3. Bloco 2 — Trilhas: uma por vez, próxima aula em destaque (P0)
Achado: A lista de trilhas despeja 563 aulas / 13 trilhas numa página só, cada card com 3 botões ("Abrir aula", "Estudar no modo foco", "Adicionar flashcards"), inclusive aulas bloqueadas. Rolagem interminável e repetição visual.
Correção:
- Accordion por trilha, fechado por padrão, exceto a trilha da aula atual/recomendada, que abre mostrando o contexto dela.
- Dentro da trilha aberta: módulos como sub-seções recolhíveis; só a próxima aula desbloqueada em destaque (card primário); concluídas com check discreto; bloqueadas esmaecidas com o pré-requisito ("Conclua a aula anterior" já existe, manter).
- Uma ação visível por aula ("Abrir aula"); "Modo foco" e "Flashcards" vão para menu "…" ou aparecem dentro da aula. Aula bloqueada não mostra botão de ação nenhum.
- Cabeçalho da trilha: nome, % e "x/y concluídas" uma vez só (ver Bloco 8), e um único botão de entrada ("Continuar trilha" ou "Começar trilha", nunca os dois).
- Busca/filtro dentro da página de trilhas reaproveita a busca corrigida do Bloco 5, se já existir mecanismo; não criar um segundo sistema de busca.
- Performance: renderizar trilhas fechadas sem montar os 563 cards no DOM de uma vez (lazy por abertura), medido por script (nós no DOM antes/depois).
Critério de pronto:
- Página de trilhas abre curta: 13 cabeçalhos, no máximo uma trilha expandida.
- Nenhuma aula bloqueada com botão de ação; nenhuma aula com 3 botões visíveis.
- Contagem de nós do DOM registrada no relatório (antes/depois).
- Smoke verde; prova ao vivo.

4. Bloco 3 — Aula: anterior/próxima e fim sem beco (P1)
Achado: A aula não tem navegação anterior/próxima: no fim só há "Marcar aula como concluída" e "Adicionar flashcards". Para seguir, é preciso voltar à lista de 563 aulas.
Correção:
- Rodapé de navegação da aula (fixo no mobile, ao fim do conteúdo no desktop, ou fixo nos dois se não cobrir conteúdo): "← Anterior: [título]" e "Próxima: [título] →", respeitando a ordem real da trilha/módulo.
- Próxima bloqueada: mostra o título e o motivo ("conclua esta aula para liberar"), sem virar link morto nem 404.
- Última aula da trilha: "Próxima" vira "Voltar às trilhas" ou aponta para a primeira aula da trilha seguinte sugerida, com o porquê em uma frase. Primeira aula: sem "Anterior" fantasma.
- "Marcar como concluída" continua sendo a ação primária do fim da aula; ao concluir, oferece ir direto para a próxima aula (um clique), sem forçar.
- Deep-link: a URL da aula aberta continua compartilhável/recarregável na mesma aula (hash ou rota existente; se hoje não houver deep-link por aula, implementar de forma aditiva sem quebrar rotas atuais).
- Breadcrumb existente ("LINUX · FUNDAMENTOS DO TERMINAL") mantido e clicável para voltar à trilha já expandida na aula atual.
Critério de pronto:
- De qualquer aula amostrada (primeira, do meio, última de uma trilha), anterior/próxima funcionam e mostram título certo.
- Recarregar a página numa aula reabre a mesma aula.
- Smoke verde, com teste novo cobrindo a lógica de anterior/próxima (incluindo bordas); prova ao vivo.

5. Bloco 4 — Modo foco: abrir onde a pessoa está (P1)
Achado: O modo foco abre direto na "Etapa 6 de 8 · Verificação" (não na etapa 1 nem na etapa atual) e todos os botões de etapa e de timer (15/25/40/50/Iniciar/Pausar/Zerar) são rosa sólidos idênticos: não dá para saber a etapa atual.
Correção:
- Abrir na etapa atual da aula (retomar onde parou) ou na etapa 1 para aula nova. Nunca abrir numa etapa arbitrária. Se a etapa 6 era um estado salvo de teste, garantir que estado salvo é por aula e faz sentido retomar; estado inválido cai para a etapa 1.
- Etapa atual preenchida/destacada; concluídas com check; futuras neutras. Uma olhada diz onde a pessoa está.
- Timer: duração selecionada destacada, demais neutras; um botão primário por vez (Iniciar vira Pausar; Zerar é secundário).
- Sair do modo foco volta para a mesma aula, na mesma posição, sem perder respostas nem progresso parcial.
- O app Focus autônomo (./focus/index.html, corrigido na v123) não regride: continua abrindo sem 404 e no precache do SW.
Critério de pronto:
- Aula nova em modo foco abre na etapa 1; aula em andamento retoma na etapa certa.
- Só um botão rosa sólido visível por vez no modo foco.
- Smoke verde; prova ao vivo.

6. Bloco 5 — Busca que encontra (P1)
Achado: A busca só casa termo exato de título: "variáveis python", "python" e "aprofundamento" retornaram "Nenhum resultado", apesar de existir trilha Python; "terminal" funcionou. Resultados todos em rosa saturado, sem agrupar por trilha/tipo nem mostrar contexto.
Correção:
- Normalização: busca sem acento e sem caixa ("variaveis", "VARIÁVEIS" e "variáveis" encontram o mesmo), por palavras separadas (AND entre termos, ordem livre), com casamento por prefixo de palavra ("vari" encontra "variáveis").
- Índice inclui: título da aula, nome da trilha/matéria, nome do módulo, e termos-chave já existentes nos dados (tags/comandos, se houver campo). "python" encontra a trilha Python e suas aulas; "aprofundamento" encontra as aulas que têm a seção (ou a explicação do Bloco 7, se a seção virar padrão).
- Resultados agrupados por tipo (Trilhas, Aulas, Resumos, Livros/Labs quando aplicável), cada item neutro com hover, etiqueta de tipo/matéria e trecho de contexto com o termo destacado. Nada de parede rosa.
- Estado vazio útil: "Nenhum resultado para X" + sugestões (termos próximos, trilhas) em vez de beco.
- Teclado: Ctrl/Cmd+K abre (já existe), setas navegam, Enter abre, Esc fecha (já existe). Foco inicial no campo (já existe).
- Performance: índice montado uma vez (lazy na primeira abertura da busca é aceitável), busca instantânea ao digitar com debounce curto; medir por script o tempo de montar o índice e de uma busca típica sobre as 563 aulas.
Critério de pronto:
- Casos de teste obrigatórios passando por script: "python", "variáveis python", "variaveis", "terminal", "aprofundamento", termo inexistente (estado vazio com sugestão).
- Teste novo no smoke cobrindo normalização e busca por palavras.
- Smoke verde; prova ao vivo.

7. Bloco 6 — Sidebar e orientação: "onde estou?" (P1)
Achado: Sidebar com 8 grupos em caixa-alta centralizados ("MEU APRENDIZADO", "TRILHAS & GRAFO", "SALA DE ESTUDO ·10"…). O "·10" vermelho não é explicado (parece notificação/erro). Ao navegar para trilhas/aula, os subitens somem (tudo colapsa) e o destaque do grupo ativo é fraco; na aula nenhum item indica "Aula atual".
Correção:
- Alinhamento à esquerda, hierarquia tipográfica clara (grupo pequeno e discreto, item legível), sem caixa-alta centralizada competindo com o conteúdo.
- Badge explicado ou removido: todo número na sidebar tem legenda/tooltip do que conta ("10 revisões hoje") ou some. Vermelho só para algo que exige ação hoje, com o motivo ao lado.
- Item ativo bem marcado (fundo + barra/indicador), e o grupo da tela atual permanece expandido ao navegar; dentro de uma aula, a sidebar indica a trilha e, se viável sem poluir, "Aula atual: [título]" ou o item da trilha destacado.
- Colapsar/expandir grupo é escolha da pessoa e persiste na sessão; navegar não reseta tudo.
- Mobile: sidebar vira gaveta com botão de menu visível (ver Bloco 10); nada de sidebar fixa espremendo o conteúdo.
Critério de pronto:
- Em home, trilhas e aula, dá para dizer onde está só olhando a sidebar.
- Nenhum badge sem legenda.
- Smoke verde; prova ao vivo.

8. Bloco 7 — Aula sem duplicação nem ruído (P2)
Achado: Na aula "O terminal e o shell": pills "Objetivo claro/Pré-requisitos" repetem os cards OBJETIVO/PRÉ-REQUISITOS logo abaixo; no fim, as mesmas 6 pendências de domínio aparecem 3 vezes (tabela de rubrica + "Critérios de domínio" + "Pendências"), com texto colado ("pendenteExercícios ≥8/10…", "Critérios de domíniobloqueado") e bug visível "false/1" na linha ERROS. Corpo da aula ocupa só ~55% da largura enquanto objetivo/pré-requisitos ocupam 100%; capitular rosa quebra a leitura ("O terminal" com "O" gigante; no texto extraído, "Oterminal"; idem "echo$PATH" sem espaço). A seção "Aprofundamento" não existe na aula observada (vai de Intuição a Feynman + Domínio) e não é descobrível.
Correção:
- Uma fonte por informação: objetivo e pré-requisitos aparecem uma vez (card ou pill, não os dois). Pendências de domínio aparecem uma vez, numa lista única com estado por item (pendente/concluído), sem tabela + lista + lista repetindo.
- Bugs de renderização corrigidos na raiz: "false/1" nunca aparece (valor booleano exibido é bug de template; corrigir a formatação e varrer o código por padrões iguais), texto colado sem espaço entre rótulo e valor corrigido em todos os lugares onde o mesmo componente renderiza, não só nesta aula.
- Coluna de leitura única e consistente (~680–760px, centrada na área de conteúdo): objetivo, corpo, exemplos e domínio na mesma largura. Fim do zigue-zague 55%/100%.
- Capitular removida ou corrigida: se ficar, não pode quebrar palavra, seleção de texto nem leitura por leitor de tela; na dúvida, remove. Código inline com espaçamento correto ("echo $PATH" legível, sem colar no texto).
- Aprofundamento padronizado e descobrível: auditar as 563 aulas — quais renderizam a seção e quais não, e por quê (dado ausente × template que não mostra). Toda aula com dado de aprofundamento mostra a seção, como bloco recolhível opcional rotulado "Aprofundamento (opcional)" depois do caminho principal, sem poluir a leitura de quem quer o essencial. Aula sem o dado não mostra seção vazia. Relatório traz a contagem real (X/563 com seção renderizável) e a causa de qualquer ausência. A moldura repetida entre matérias (pendência conhecida) é revisada onde o template gera texto genérico idêntico: o núcleo específico da aula lidera, o genérico encolhe ou some.
- Seções numeradas 1–8 da aula (aprovadas na auditoria) mantidas; numeração coerente com as seções que realmente aparecem.
Critério de pronto:
- Aula amostrada de 3 matérias diferentes (incluindo "O terminal e o shell" e "Tipos, variáveis e operadores" de C): sem duplicação, sem "false/1", sem texto colado, coluna única.
- Contagem de aulas com Aprofundamento renderizável no relatório, com causa das ausências.
- Varredura por script: nenhum template emite "false/" ou "undefined" em texto visível nas aulas amostradas.
- Smoke verde; prova ao vivo.

9. Bloco 8 — Contadores e zeros com clareza (P2)
Achado: Números duplicados/ambíguos: na trilha, "0%" aparece no badge e de novo em "0% concluído"; "Começar trilha" e "Começar agora" coexistem sem diferença clara; na home, XP/sequência/0% repetem-se em vários cards, todos zerados, reforçando sensação de "nada feito".
Correção:
- Um contador por conceito por tela: % da trilha uma vez; XP e sequência num lugar só da home (dentro da seção de ritmo do Bloco 1, com resumo discreto no topo se fizer sentido).
- Zero vira convite: estado inicial mostra "Comece sua primeira aula" / "Sua sequência começa hoje" em vez de fileira de zeros. Depois do primeiro progresso, números reais aparecem.
- Um verbo por ação: "Começar trilha" × "Começar agora" viram um botão só com rótulo que diz o destino ("Começar: [primeira aula]").
- Contadores canônicos do conteúdo (13/563/5630/233/24) e anti-flash da v121/v123 intactos: primeiro paint já mostra o número certo, sem 0/244/"?" piscando.
Critério de pronto:
- Nenhuma tela amostrada repete o mesmo número em dois lugares.
- Estado zerado e estado com progresso testados por fixture.
- Smoke verde; prova ao vivo.

10. Bloco 9 — Regressões que não podem voltar
Antes do relatório final, provar por script e, onde der, ao vivo:
- Mojibake zero nos arquivos não-vendor (scan da v122/v123).
- Anti-flash: fallback canônico 13/563/5630/233/24 no primeiro paint; "Progresso por matéria" com 13 matérias somando 563.
- Link "Foco adaptativo" sem 404; ./focus/* no precache.
- Aula de C "Tipos, variáveis e operadores" sem malloc/free/heap fora de contexto; smokes de matéria verdes.
- forge.study.* intacto: diff não toca chaves nem formato; progresso existente abre igual depois da atualização do SW.
- SW: bump a partir da versão encontrada no início, precache sem asset ausente, offline abrindo home e uma aula já visitada (se houver browser; senão declarar).
- Smoke completo verde (50/50 ou mais, com os testes novos dos Blocos 3 e 5), cada arquivo com exit code registrado.

11. Bloco 10 — Mobile 375px (não auditado, validar agora)
A auditoria foi desktop (1411–1920px); mobile não foi observado. Sidebar fixa larga (~280px) sempre visível e nenhum botão de menu visível sugerem conteúdo espremido em tela estreita.
- Validar em 375px (browser real ou emulação declarada como emulação): home, trilhas, aula, busca, modo foco.
- Sidebar vira gaveta com botão de menu; cards da home em 1 coluna; rodapé anterior/próxima da aula fixo e alcançável com o polegar; alvos de toque ≥ 44px; zero rolagem horizontal.
- Corrigir o que quebrar dentro do escopo dos blocos acima; achado novo fora de escopo entra no relatório como pendência nomeada, não vira reescrita silenciosa.
Critério de pronto:
- Lista de telas validadas em 375px com resultado por tela, ou declaração exata de que não houve como validar.

12. Entrega e relatório final único
- Commit por bloco, só arquivos do bloco, mensagens claras. Push em main. Bump de SW por bloco que muda asset servido (ou um bump final se os blocos saírem juntos — declarar qual).
- Prova ao vivo cache-busted após o push: sw.js servindo a versão nova e cada correção conferível por URL/arquivo servido. O que só browser prova e não houve browser, lista exata.
- Relatório final único com: tabela achado (Blocos 1–8, 10) → correção → prova; mapa de módulos da home antes → depois (Bloco 1); nós do DOM da página de trilhas antes/depois (Bloco 2); casos de busca testados com resultado (Bloco 5); contagem de aulas com Aprofundamento renderizável (Bloco 7); smokes com exit codes; contadores; forge.study.* intacto; pendências honestas nomeadas, sem maquiagem.
- Parar só por: risco real de perda de progresso, quebra do site ao vivo, ou bloqueio externo evidenciado. Fora isso, a missão roda até o fim sem pedir "vai".
