# PROMPT ROBUSTO — MISSÃO NOTURNA FORGE (ESTUDOS)

> Missão única, sem parada, sem pedir "vai" entre blocos.
> Relatório final único + arquivo de pendências ao acordar.

## ARRANQUE (colar no loop da Forge)

```text
Missão noturna robusta da Forge. Salva este arquivo em
docs/PROMPT-MISSAO-NOTURNA-FORGE.md como primeiro passo, prova
linhas e SHA-256, lê inteiro antes de tocar em código. Executa
as frentes 1 a 6 em sequência, sem parar, sem relatório parcial,
sem pedir vai. Regras: forge.study.* intocável em formato e
significado, contadores 13/563/5630/233/24 intactos, conteúdo
563/563 aprofundado intacto, worktree sujo fora dos commits,
commit por bloco só com arquivos do bloco, push em main, bump
de SW a partir da versão real, prova ao vivo cache-busted.
Nada de prova fabricada: sem browser, declara exato. No final,
além do relatório, cria docs/PENDENCIAS-FINAL.md com tudo que
ficou pendente, bloqueado ou inconclusivo, causa e próximo
passo de cada item.
```

---

## 1. ESTADO DE PARTIDA (VERIFICAR, NÃO PRESUMIR)

1. Branch, HEAD, relação com origin/main, versão real do SW
   (esperado forge-v131 ou maior).
2. Smoke inicial verde: `node tests/forge-study-smoke.mjs` e
   `node tests/forge-audit-v124-smoke.mjs`. Vermelho inicial se
   corrige na raiz antes dos blocos.
3. Spec de melhorias: se `docs/PROMPT-FORGE-MELHORIAS-AUDITORIA-V124.md`
   ainda tiver 174 linhas, registra como pendência do Joao e segue
   executando esta missão, que cobre os blocos restantes.

## 2. FRENTE 1 — FECHAR A AUDITORIA VISUAL V124

Confirmar e fechar, com prova por script e arquivo servido:

1. Home: 1 H1, 1 CTA primário acima da dobra, módulos secundários
   recolhidos em seções, onboarding some após primeira aula,
   progresso por matéria com 13 matérias somando 563.
2. Trilhas: accordion fechado, próxima aula em destaque, bloqueada
   sem botão, uma ação visível por aula, nós do DOM medidos.
3. Aula: anterior/próxima com títulos, bordas corretas, deep-link
   recarregável, breadcrumb clicável.
4. Modo foco: aula nova abre na etapa 1, retomada só com progresso
   real, etapa atual destacada, um botão primário por vez.
5. Busca: normalização sem acento, palavras AND, agrupada com
   contexto, estado vazio com sugestões, casos de teste verdes.
6. Sidebar: alinhada, badge explicado ou removido, item ativo
   marcado, grupo atual expandido.
7. Aula sem duplicação: objetivo uma vez, pendências uma lista só,
   sem "false/1", sem texto colado, coluna de leitura única,
   capitular corrigida ou removida, código inline legível.
8. Contadores e zeros: um número por conceito, zero vira convite,
   anti-flash intacto.
9. Mobile 375px: home, trilhas, aula, busca e foco sem rolagem
   horizontal, sidebar em gaveta, alvos ≥ 44px, com evidência
   Playwright ou declaração exata do limite.

## 3. FRENTE 2 — APROFUNDAMENTO 563/563 DESCOBRÍVEL

1. Auditar as 563 aulas: quantas renderizam Aprofundamento e por
   que as demais não renderizam, dado ausente ou template.
2. Toda aula com dado mostra a seção recolhível opcional depois
   do caminho principal; aula sem dado não mostra seção vazia.
3. Moldura genérica repetida encolhe; núcleo específico lidera.
4. Contagem real X/563 no relatório, com causa das ausências.

## 4. FRENTE 3 — ESTUDO QUE DOMINA (TDAH)

1. Revisão espaçada acionável: fila de hoje com um item por vez,
   errei/difícil/bom/fácil reagendando, sem parede de pendências.
2. Plano do dia curto e claro: o que fazer agora, quanto falta,
   tempo estimado, um passo por vez.
3. Progresso e salvamento perfeitos: autosave, flush ao sair,
   import/export validado, multi-aba sem perda, chaves aditivas
   documentadas.
4. Tipografia de leitura suave e consistente nos dois temas,
   contraste AA, foco visível, reduced-motion respeitado.

## 5. FRENTE 4 — QUALIDADE MEDIDA

1. Acessibilidade AA medida nas telas principais, dois temas.
2. Performance medida: primeiro paint, peso dos assets, tempo de
   busca sobre 563 aulas, nós do DOM das trilhas.
3. Offline real: home e aula visitada abrindo sem rede, SW
   network-first sem servir shell antigo.
4. Console limpo nas telas principais ou lista exata de avisos.
5. Abrir uma aula de cada uma das 13 matérias por script e provar
   render sem erro.

## 6. FRENTE 5 — REGRESSÕES QUE NÃO VOLTAM

Mojibake zero não-vendor, anti-flash canônico, Focus sem 404 e no
precache, aula de C sem malloc fora de contexto, smokes de matéria
verdes, forge.study.* intacto, contadores intactos. Cada prova com
exit code registrado.

## 7. FRENTE 6 — RELATÓRIO + PENDENCIAS-FINAL.md

1. Relatório final único: tabela achado → correção → prova, mapa
   da home antes/depois, nós do DOM, casos de busca, contagem de
   Aprofundamento, smokes com exit codes, versão do SW servida.
2. **`docs/PENDENCIAS-FINAL.md`** para o Joao abrir ao acordar:
   - tudo pendente, bloqueado ou inconclusivo;
   - causa exata com evidência;
   - o que depende dele, incluindo salvar a spec de 504 linhas;
   - próximo passo objetivo por item, em ordem de prioridade;
   - o que já está pronto e não precisa mexer.
3. Sem maquiagem: sem prova visual é pendência declarada, nunca
   pronto. Se tudo fechar, o arquivo diz isso com a prova.
