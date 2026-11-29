# Caderno Digital de Síntese Filosófica e Científica — Projeto 8

Projeto integrador final do Volume 6, §2, escrito como projeto autônomo dentro de
`projects/ensaios-integradores/`. Nenhum arquivo fora desta pasta é alterado.

## Como usar

1. Leia `ENSAIO_INTEGRADOR.md` uma vez com o cronômetro desligado e uma segunda vez
   com lápis na mão: marque cada afirmação que você não conseguiria explicar sem
   consultar o texto.
2. Feche o ensaio e abra `DEFESA_ORAL_10MIN.md`. Cronometre os dez blocos em voz
   alta. As pausas escritas entre colchetes são parte da nota: elas indicam que
   você está reconstruindo o argumento, não lendo.
3. Peça a outra pessoa que escolha duas das dez perguntas finais e responda em
   até noventa segundos, sem consulta.
4. Rode as verificações:

```sh
python tests/test_ensaios.py
```

O comando imprime uma linha por verificação e termina com
`N/N verificações concluídas com sucesso.` quando o projeto está íntegro.
Não há dependências externas nem acesso à rede.

## Estrutura

| Arquivo | Função |
| --- | --- |
| `ENSAIO_INTEGRADOR.md` | Texto autoral em seis seções obrigatórias, com referências finais |
| `DEFESA_ORAL_10MIN.md` | Roteiro de defesa em dez minutos e dez perguntas com respostas |
| `tests/test_ensaios.py` | Quatorze verificações determinísticas do conteúdo |
| `README.md` | Este guia |

Ordem do ensaio:

1. Introdução — unidade do saber e superação da falsa separação entre ciências exatas e humanidades.
2. Eixo 1 — Da Matéria ao Símbolo — silício, Peano, meio-adder e completude de Turing.
3. Eixo 2 — A Razoabilidade Inesperada da Matemática — cálculo, álgebra linear, física e modelos.
4. Eixo 3 — A Ética da Tecnologia e a Imagem Moral — reducionismo, abolição do homem e virtudes.
5. Eixo 4 — Fides et Ratio — cinco vias, inquietude agostiniana e distinção dos tipos de afirmação.
6. Conclusão — compromisso do autodidata com verdade, sabedoria e serviço.

Regra de citação adotada: paráfrase com autor e obra; nenhuma frase é apresentada
como transcrição literal sem conferência da edição. A fórmula sobre Ivan
Karamázov, por exemplo, é tratada como paráfrase de personagem, não como citação
de Dostoiévski.

## Aceite — mapeamento

| Critério exigido | Onde está | Verificação |
| --- | --- | --- |
| Estrutura obrigatória com as seis seções na ordem | `ENSAIO_INTEGRADOR.md` | 1 e 2 |
| Texto autoral denso, 2500–4000 palavras | Corpo do ensaio | 4 |
| Eixo 1 com Peano, meio-adder e Turing-completude | Seção 2 | 9 |
| Eixo 2 com cálculo, álgebra linear e previsão física | Seção 3 | 9 |
| Eixo 3 com reducionismo, abolição do homem e virtudes aristotélicas | Seção 4 | 9 |
| Eixo 4 com cinco vias e inquietude agostiniana | Seção 5 | 9 |
| Conclusão com verdade, sabedoria e serviço | Seção 6 | 2 e 14 |
| ≥6 autores da Trilha 14 citados com obra | Corpo e `Referências citadas` | 3, 6 e 7 |
| Sem marcadores de preenchimento, jargão vazio ou citação literal inventada | Três arquivos | 5, 10 e 11 |
| Defesa oral de 10 minutos segmentada por minuto | `DEFESA_ORAL_10MIN.md` | 8 e 14 |
| Perguntas prováveis com respostas | `DEFESA_ORAL_10MIN.md` | 12 |
| Documentação de uso, estrutura e aceite | Este arquivo | 13 |

Autores do cânone citados no ensaio: Aristóteles, Santo Agostinho, Boécio,
Santo Tomás de Aquino, Blaise Pascal, Søren Kierkegaard, Fiódor Dostoiévski,
G. K. Chesterton, C. S. Lewis e J. R. R. Tolkien. Desses, Aristóteles,
Agostinho, Boécio, Aquino, Pascal, Dostoiévski, Chesterton e Lewis constam da
Trilha 14 em `js/data-trilha14.js` e aparecem no corpo com obra e paráfrase;
Kierkegaard e Tolkien completam o cânone indicado na especificação do projeto.
