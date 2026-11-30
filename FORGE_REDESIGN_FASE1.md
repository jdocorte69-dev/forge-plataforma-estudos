# FORGE — Redesign incremental · Fase 1 (auditoria + primeira entrega)

**Data:** 2026-11-29  
**Status:** **GO CONDICIONAL** — testes locais verdes e sem regressões medidas; condicional por riscos externos e pelo escopo de redesign ainda não implementado.  
**Deploy/commit/push:** não executados. Nenhuma operação destrutiva, reset, clean ou migração foi realizada.

---

## 1. Diagnóstico (Fase 0)

Auditoria somente leitura de frontend, dados/backend e UX/acessibilidade, com baselines coletados em navegador real (Playwright/Chromium headless) e testes locais.

### Fatos verificados

| Área | Evidência | Achado |
|---|---|---|
| Arquitetura | `index.html:11-20`, `js/app.js:1836-1942` | 6 camadas CSS aditivas; 26 scripts `defer` no HTML + 43 módulos em `DEFERRED_SCRIPTS`, carregados em tarefas separadas; `window.forgeReady` é o sinal canônico de prontidão. |
| Rotas | `js/app.js:206-334`, `:363-364`, `:862-924` | 42 rotas em `renderers`; contrato `data-page` + `view.dataset.page` + `ForgeNav`; sem hash routing. |
| Persistência | `js/storage.js:13-15`, `:284-349`, `:730-771`, `:1490-1608` | `forge.study.v10`, migrações v4→v10, legados preservados, export/import com backup. Books em IndexedDB (`js/books-store.js`). |
| Backend | `focus/app.js:26-37`, `:129-174`, `:760-775`; `D:\João\forge-platform\forge_api.py:115-250` | Não há backend no repositório. O backend local é externo e opcional; `/focus/` degrada para modo offline com filas `forge_reviews/errors/insights`. |
| Service workers | `sw.js:5,164`; `focus/sw.js:8-10,49` | `forge-v15` e `forge-v8-0001`; guarda `/focus/` no SW raiz e caminhos relativos no SW do subapp. Preservados. |
| Painel | `index.html:139-156`; `js/app.js:382-404`; `js/dashboard-widgets.js:76-157` | Dois heróis simultâneos: um estático fixo ("Peano e Aritmética") e um derivado de `priorityAction()` (ex.: "Caça-bugs"). |
| Onboarding | `index.html:127-128`; `js/forge8-ui.js:158-169` | Passos 2 e 3 existiam vazios no primeiro paint; só eram preenchidos após hidratação. |
| Busca | `index.html:106`; `js/library-rich.js:475-567`; `js/app.js:1841,1938` | `GlobalSearch` é real, mas carrega em tempo ocioso; clique antes disso era no-op silencioso. |
| Navegação foco | `index.html:73,182`; `js/app.js:944` | Duas entradas para a mesma micro-sessão interna e uma para o app `/focus/`, Sem rótulos que distingam as experiências. |
| Acessibilidade | `tests/forge_axe_audit.py`; `index.html:62,109`; `js/app.js:51-89` | Skip links, modal com focus trap, `:focus-visible`, alto contraste, 7 blocos `prefers-reduced-motion`. |
| Baseline de testes | execução local | Antes: smoke Node 44/47, browser 58/59. Depois da correção dos asserts desatualizados: 47/47 e 59/59. `forge_axe_audit.py` → 264/264. |

### Hipóteses que foram confirmadas em runtime

- O botão "Foco" dentro do subapp `/focus/` (`data-tab="tab-foco"`) **não está morto**: aplica `body.show-dock` e esconde as abas. É um modo dock intencional.
- Os dois heróis do painel realmente aparecem juntos após `forgeReady` (medido em 1440×900 e 375×812).
- A busca aceitava clique antes de `GlobalSearch` existir (`disabled=false`, título "Buscar (Ctrl+K)").

---

## 2. Plano priorizado (impacto × risco)

| Prioridade | Ação | Status |
|---|---|---|
| P0 | Dar papéis distintos aos dois heróis ("Continuar" vs. "Próxima ação recomendada") e ligar o herói de Continuar à aula real | **Entregue** |
| P0 | Impedir clique silencioso na busca antes de `forgeReady` | **Entregue** |
| P0 | Preencher passos 2–3 do onboarding no primeiro paint | **Entregue** |
| P1 | Rotular as entradas de foco (micro-sessão vs. app adaptativo) | **Entregue** |
| P0 | Corrigir asserts desatualizados de versão do SW nos testes | **Entregue** (47/47 e 59/59) |
| P1 | Separar "expandir grupo" de "navegar para destino padrão" na sidebar (`js/forge8-ui.js:461-475`) | Não feito — muda comportamento de navegação; precisa de teste dedicado |
| P1 | Tornar visível falha de escrita do `Storage.save()` (`js/storage.js:1490-1511`) | Não feito — exige tocar em vários call sites |
| P2 | Stepper da sala F10 com validação real de etapa (`js/forge10-ui.js:224-230`) | Não feito — escopo maior |
| P2 | Consolidar tokens/foco/redução de movimento em folha final sem alterar cascata | Não feito — risco de cascata |

---

## 3. Implementação entregue

### 3.1 Painel: dois heróis, dois papéis

Em vez de remover um herói (o que quebraria os asserts existentes em `tests/forge_browser_validation.py:739,973`), cada um recebeu um papel claro e dados reais:

- `index.html:156-166` — herói de **Continuar**: kicker "Continuar · exatamente onde você parou", título/descrição genéricos no primeiro paint e CTA `data-resume-cta`.
- `js/app.js:548-581` — `syncResumeHero()` preenche título com `nextLessonId()`, descrição com trilha/módulo reais, anel com `totalDone()/lessons.length` e liga o CTA a `Focus.open(next, "dashboard")` com fallback para `ForgeNav.go("study")`. Chamado em `js/app.js:495` (cada render do painel) e `:525` (após rebuild dos módulos diferidos).
- `js/app.js:388-396` — bloco reinserido ao voltar ao painel espelha o markup inicial.
- `js/dashboard-widgets.js:144` — herói de **Próxima ação recomendada**: prefixo explícito no kicker; a decisão continua vinda de `priorityAction()` (`js/dashboard-widgets.js:76-134`), com justificativa em `meta`.
- `js/forge7-ui.js:271-289` continua atualizando o anel; `syncResumeHero()` roda depois e é a fonte final.

Antes: "Peano e Aritmética" + "Encontre o defeito antes que ele vire hábito" (dois "próximos passos" concorrentes).  
Depois: "O terminal e o shell · Linux · Fundamentos do terminal · etapa salva pronta para continuar" + "Próxima ação recomendada · Caça-bugs · rotina diária".

### 3.2 Busca com estado honesto

- `index.html:106` — `#searchBtn` nasce `disabled` com `title="Carregando busca…"`.
- `js/app.js:1950-1957` — etapa final de inicialização habilita o botão e restaura o título antes de `forgeReady` resolver.
- `Ctrl/⌘+K` continua funcionando via `js/library-rich.js:553-567` assim que o módulo carrega.

### 3.3 Onboarding no primeiro paint

- `index.html:118` — kicker alinhado entre HTML e JS ("Boas-vindas à Forge 10.0 · Escolha seu ponto de partida"; `js/forge8-ui.js:152`).
- `index.html:128-142` — passo 2 com 3 opções (`data-f8-entry`), `index.html:144-152` — passo 3 com 3 metas (`data-f8-goal`), mesmos atributos usados pela delegação em `js/forge8-ui.js:499-511`.
- `js/forge8-ui.js:178-193` continua sem redesenhar o painel no passo 0 (evita CLS); em passos retomados, `renderOnboard()` segue gerando o markup completo.

### 3.4 Rótulos das entradas de foco

- `index.html:73` — sidebar: "◉ Foco rápido · micro-sessão" (rota interna) e "◉ Foco adaptativo · app" (link `./focus/index.html`) com `aria-label` e `title` explícitos.
- `index.html:182` — barra inferior mantém "Foco" visível (espaço de 375 px), mas com `aria-label`/`title` "Foco rápido: micro-sessão nesta página".
- `js/app.js:944` — modal "Mais páginas": "◉ Foco adaptativo · app completo ↗".

### 3.5 Testes alinhados à versão atual do service worker

- `tests/forge-study-smoke.mjs:26` — helper `swVersion()` lê `const VERSION = "forge-vN"` de `sw.js`; as três verificações (`:523`, `:859`, `:1132`) passaram a exigir piso `>= v11` em vez de `v10`/`v11` fixos.
- `tests/forge_browser_validation.py:884,892,905,908` — o teste offline descobre a chave de cache com regex `/^forge-v[0-9]+-cache$/`, valida o formato `forge-vN-cache` das chaves e reporta a versão encontrada; rótulo atualizado para "cache versionado".
- Nenhum teste foi removido ou relaxado quanto a manifesto, SWR, 233 resumos e leitura offline.

---

## 4. Testes executados (resultados reais)

| Comando | Resultado | Observação |
|---|---|---|
| Script de verificação da entrega (Playwright, 1440×900 e 375×812) | **20/20 PASS** | Inclui: busca desabilitada/habilitada, abertura do modal de busca, 3+3 opções de onboarding, persistência (`isFirstVisit=false`, `entryPoint=placement`, `dailyGoal=leve`, 30 min), papéis dos heróis, `overflow=0`, 0 erros de console, 0 HTTP ≥400. |
| `node tests/forge-study-smoke.mjs` | **47/47** | Antes 44/47. Os 3 asserts congelados em `forge-v10`/`forge-v11` foram substituídos por piso `>= v11`, lido de `sw.js:5` (`tests/forge-study-smoke.mjs:26,523,859,1132`). |
| `python tests/forge_browser_validation.py` (`FORGE_BASE=...8765`) | **59/59** | Antes 58/59. O teste de cache agora descobre a versão em `caches.keys()` em vez de fixar `forge-v11` (`tests/forge_browser_validation.py:884,892,905,908`). `console.error=0`, `pageerror=0`. |
| `python tests/forge_axe_audit.py` (`FORGE_AXE_PATH=...axe.min.js`) | **264/264 sem violações** | Temas claro/escuro, múltiplas rotas e viewports desktop/mobile. |

Correções feitas durante a validação: (1) `syncResumeHero()` chamava `ring.style.setProperty` sem guarda; o DOM simulado do smoke Node não implementa esse método — verificação de tipo adicionada em `js/app.js:566-571`. (2) Quatro asserts de versão de cache estavam congelados em versões antigas; agora validam o piso funcional sem impedir bumps legítimos do SW.

### Fluxos verificados de ponta a ponta

abrir → heróis com papéis distintos → buscar (abre modal) → onboarding (3 etapas) → salvar → recarregar → estado persistido → erro/recuperação (0 erros de console).

---

## 5. Limitações, riscos e testes faltantes

1. **Testes desatualizados — resolvidos:** os 4 asserts que citavam versões antigas do SW foram ajustados para exigir o piso funcional (`>= v11`) e detectar a versão instalada, sem enfraquecer as verificações de manifesto, SWR e leitura offline. Nenhum teste foi removido.
2. **Backend externo não executado:** `D:\João\forge-platform\forge_api.py` foi auditado por leitura, mas nenhum servidor foi iniciado. O erro `ERR_CONNECTION_REFUSED` no `/focus/` em `http://` local é esperado quando o backend não está ativo; em `github.io` a guarda evita a chamada (`focus/app.js:132-140`).
3. **Segurança do backend externo (fora do repo):** `forge_api.py:52-59,261` usa CORS `*` com credenciais e escuta `0.0.0.0` sem autenticação; `forge.py` (stdlib) não implementa `/sync`, enquanto `focus/app.js:161` o utiliza. Recomenda-se corrigir em projeto separado, com autorização.
4. **Persistência:** `Storage.save()` retorna `false` em falha de validaçāo/cota (`js/storage.js:1490-1511`) e vários chamadores ignoram o retorno. Não alterado nesta entrega.
5. **Não implementado nesta fase:** stepper validado da sala, evidências N0–N8 ampliadas, visualizações por disciplina, laboratórios/projetos adicionais, tutor contextual com IA. Nada disso foi simulated ou apresentado como concluído.
6. **A auditoria de IA/privacidade não encontrou providers/keys**, mas varredura por padrões não prova ausência; nenhuma integração nova foi adicionada.

---

## 6. Como reproduzir

```powershell
python -m http.server 8765 --directory "D:\João\Desktop\ESTUDOS"
$env:PYTHONIOENCODING='utf-8'
$env:FORGE_BASE='http://127.0.0.1:8765/index.html'
node "D:\João\Desktop\ESTUDOS\tests\forge-study-smoke.mjs"
python "D:\João\Desktop\ESTUDOS\tests\forge_browser_validation.py"
$env:FORGE_AXE_PATH='C:\Users\João\AppData\Local\Temp\opencode\axe.min.js'
python "D:\João\Desktop\ESTUDOS\tests\forge_axe_audit.py"
```

---

## 7. Próximos passos (em ordem de risco)

1. **Separar expandir grupo de navegar** na sidebar (`js/forge8-ui.js:461-475`), com teste de teclado e de `aria-expanded`.
2. **Tornar falhas de `Storage.save()` visíveis** e evitar divergência entre memória e disco.
3. **Implementar gating real do stepper da sala F10** (`js/forge10-ui.js:224-230`), mantendo as 12 etapas e o tutor existentes.
4. **Endereçar o backend externo** (bind local, auth, CORS e `/sync` no modo stdlib) em projeto separado.

**GO CONDICIONAL:** a plataforma permaneceu funcional após a entrega; novas interações foram verificadas em navegador real. Não há autorização para commit, push ou deploy.
