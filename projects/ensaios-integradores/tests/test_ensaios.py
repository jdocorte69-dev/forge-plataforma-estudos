"""Verificações determinísticas do Projeto 8 (Volume 6, §2).

Execução:
    python tests/test_ensaios.py

O script não depende de pacotes externos, não usa rede e não modifica arquivos.
Cada verificação imprime uma linha com OK ou FALHA e termina com
``N/N verificações concluídas com sucesso.`` quando tudo passa.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parents[1]
ENSAIO = ROOT / "ENSAIO_INTEGRADOR.md"
DEFESA = ROOT / "DEFESA_ORAL_10MIN.md"
README = ROOT / "README.md"

SECOES_OBRIGATORIAS = [
    "## 1. Introdução",
    "## 2. Eixo 1 — Da Matéria ao Símbolo",
    "## 3. Eixo 2 — A Razoabilidade Inesperada da Matemática",
    "## 4. Eixo 3 — A Ética da Tecnologia e a Imagem Moral",
    "## 5. Eixo 4 — Fides et Ratio",
    "## 6. Conclusão",
    "## Referências citadas",
]

EIXOS = SECOES_OBRIGATORIAS[1:5]

# (alcunhas presentes no texto, obras que devem aparecer nas proximidades)
AUTORES_TRILHA14 = [
    (("Aristóteles",), ("Ética a Nicômaco", "Metafísica")),
    (("Santo Agostinho", "Agostinho"), ("Confissões",)),
    (("Boécio",), ("Consolação da Filosofia",)),
    (("Tomás de Aquino", "Aquino"), ("Suma Teológica",)),
    (("Blaise Pascal", "Pascal"), ("Pensamentos",)),
    (("Kierkegaard",), ("A Doença até a Morte", "O Conceito de Angústia")),
    (("Dostoiévski",), ("Os Irmãos Karamázov",)),
    (("Chesterton",), ("Ortodoxia", "O Homem Eterno")),
    (("C. S. Lewis", "Lewis"), ("A Abolição do Homem", "Cristianismo Puro e Simples", "O Leão, a Feiticeira e o Guarda-Roupa")),
    (("Tolkien",), ("On Fairy-Stories", "O Senhor dos Anéis")),
]

MARCADORES_PLACEHOLDER = [
    "TODO", "TBD", "FIXME", "XXX", "Lorem ipsum", "[preencher", "em breve", "A definir",
]

# Expressões que normalmente indicam texto vazio, não argumento.
BANDEIRAS_JARGAO = [
    "sinergia", "paradigma", "holístico", "interdisciplinaridade", "transdisciplinar",
    "em um mundo cada vez mais", "epistemologias do saber", "o saber como tal",
    "discurso discursivo", "complexidade inerente", "nova era", "jogo de espelhos",
    "elevar a discussão", "colocar em perspectiva", "em última instância",
    "diálogo entre saberes", "a tecnologia como tal", "a busca da verdade como valor",
]

PALAVRA = re.compile(r"[A-Za-zÀ-ÿ0-9][A-Za-zÀ-ÿ0-9'-]*")
JANELA_CITACAO = 220


def ler(caminho: Path) -> str:
    return caminho.read_text(encoding="utf-8")


def contar_palavras(texto: str) -> int:
    return len(PALAVRA.findall(texto))


def corpo_ensaios(texto: str) -> str:
    """Texto das seis seções obrigatórias, sem as referências finais."""
    inicio = texto.index(SECOES_OBRIGATORIAS[0])
    fim = texto.index(SECOES_OBRIGATORIAS[-1])
    return texto[inicio:fim]


def fatia_secao(texto: str, cabecalho: str, proximo: str | None) -> str:
    inicio = texto.index(cabecalho) + len(cabecalho)
    fim = texto.index(proximo, inicio) if proximo else len(texto)
    return texto[inicio:fim]


def autores_bem_citados(corpo: str) -> list[tuple[str, str]]:
    """Devolve (autor, obra) para cada autor com obra citada nas proximidades."""
    encontrados: list[tuple[str, str]] = []
    for aliases, obras in AUTORES_TRILHA14:
        for alias in aliases:
            for match in re.finditer(re.escape(alias), corpo):
                janela = corpo[match.end():match.end() + JANELA_CITACAO]
                obra = next((o for o in obras if o in janela), None)
                if obra:
                    encontrados.append((alias, obra))
                    break
            else:
                continue
            break
    return encontrados


resultados: list[tuple[str, bool, str]] = []


def verificar(nome: str, condicao: bool, detalhe: str = "") -> None:
    resultados.append((nome, bool(condicao), detalhe))


def main() -> int:
    ensaio = ler(ENSAIO)
    defesa = ler(DEFESA)
    readme = ler(README)
    corpo = corpo_ensaios(ensaio)

    # 1 — todas as seções obrigatórias
    faltantes = [s for s in SECOES_OBRIGATORIAS if s not in ensaio]
    verificar("seções obrigatórias presentes", not faltantes,
              "faltam: " + ", ".join(faltantes) if faltantes else "7/7 seções")

    # 2 — ordem das seções
    posicoes = [ensaio.find(s) for s in SECOES_OBRIGATORIAS]
    verificar("seções na ordem exigida", all(p >= 0 for p in posicoes) and posicoes == sorted(posicoes),
              "índices: " + str(posicoes))

    # 3 — ao menos seis autores da Trilha 14, cada um com obra nas proximidades
    citados = autores_bem_citados(corpo)
    verificar("≥6 autores da Trilha 14 citados com obra", len(citados) >= 6,
              f"{len(citados)} autores: " + ", ".join(a for a, _ in citados))

    # 4 — extensão do ensaio
    n_palavras = contar_palavras(corpo)
    verificar("ensaio entre 2500 e 4000 palavras", 2500 <= n_palavras <= 4000,
              f"{n_palavras} palavras no corpo")

    # 5 — ausência de placeholders
    encontrados_placeholder = []
    for nome, texto in (("ENSAIO_INTEGRADOR.md", ensaio), ("DEFESA_ORAL_10MIN.md", defesa), ("README.md", readme)):
        for marcador in MARCADORES_PLACEHOLDER:
            if marcador in texto if marcador == "TODO" else marcador.lower() in texto.lower():
                encontrados_placeholder.append(f"{nome}:{marcador}")
    verificar("sem texto de preenchimento (TODO/Lorem/etc.)", not encontrados_placeholder,
              ", ".join(encontrados_placeholder) if encontrados_placeholder else "nenhum marcador")

    # 6 — referências citadas
    ref_inicio = ensaio.index(SECOES_OBRIGATORIAS[-1])
    referencias = ensaio[ref_inicio:]
    entradas = re.findall(r"^\d+\.\s", referencias, flags=re.M)
    verificar("Referências citadas presente e numerada (≥6 entradas)", len(entradas) >= 6,
              f"{len(entradas)} entradas")

    # 7 — cada autor citado também consta das referências finais
    ausentes_ref = []
    for aliases, obras in AUTORES_TRILHA14:
        if any(a in corpo for a in aliases):
            if not (any(a in referencias for a in aliases) and any(o in referencias for o in obras)):
                ausentes_ref.append(aliases[0])
    verificar("todos os autores do corpo aparecem nas referências", not ausentes_ref,
              "ausentes: " + ", ".join(ausentes_ref) if ausentes_ref else "10/10")

    # 8 — dez marcadores de minuto na defesa
    minutos = [int(m) for m in re.findall(r"^## Minuto (\d{1,2})\b", defesa, flags=re.M)]
    verificar("defesa com 10 marcadores de minuto (1 a 10)", minutos == list(range(1, 11)),
              str(minutos))

    # 9 — cada Eixo com pelo menos 300 palavras
    contagens = []
    for i, cabecalho in enumerate(EIXOS):
        proximo = SECOES_OBRIGATORIAS[2 + i]
        contagens.append((cabecalho.split("—")[0].strip(), contar_palavras(fatia_secao(ensaio, cabecalho, proximo))))
    verificar("cada Eixo com ≥300 palavras", all(n >= 300 for _, n in contagens),
              ", ".join(f"{s}: {n}" for s, n in contagens))

    # 10 — sem jargão vazio
    achados = [f for f in BANDEIRAS_JARGAO if f in corpo.lower()]
    verificar("sem bandeiras de jargão vazio", not achados,
              "encontrados: " + ", ".join(achados) if achados else "0 bandeiras")

    # 11 — nenhuma citação literal inventada (aspas simples/doubles no corpo)
    aspas = re.findall(r"«[^»]+»|\"[^\"]+\"|“[^”]+”", corpo)
    verificar("sem citações literais inventadas no ensaio", not aspas,
              "trechos entre aspas: " + str(len(aspas)))

    # 12 — perguntas e respostas na defesa
    perguntas = re.findall(r"^### P\d+\s", defesa, flags=re.M)
    respostas = re.findall(r"^Resposta:\s", defesa, flags=re.M)
    verificar("defesa com ≥8 perguntas e respostas", len(perguntas) >= 8 and len(respostas) >= 8,
              f"{len(perguntas)} perguntas, {len(respostas)} respostas")

    # 13 — README documenta uso, estrutura e aceite
    exigencias_readme = ["python tests/test_ensaios.py", "Eixo 1", "Eixo 2", "Eixo 3", "Eixo 4",
                         "Aceite", "DEFESA_ORAL_10MIN.md", "ENSAIO_INTEGRADOR.md"]
    faltam_readme = [e for e in exigencias_readme if e not in readme]
    verificar("README com uso, estrutura e mapeamento de aceite", not faltam_readme,
              "faltam: " + ", ".join(faltam_readme) if faltam_readme else "completo")

    # 14 — defesa cobre as seis partes do ensaio
    temas = ["introdução", "silício", "matemática", "ética", "Fides et Ratio", "conclusão"]
    faltam_tema = [t for t in temas if t.lower() not in defesa.lower()]
    verificar("defesa cobre os seis movimentos do ensaio", not faltam_tema,
              "faltam: " + ", ".join(faltam_tema) if faltam_tema else "6/6 temas")

    for nome, ok, detalhe in resultados:
        print(f"[{'OK' if ok else 'FALHA'}] {nome}" + (f" — {detalhe}" if detalhe else ""))

    aprovadas = sum(1 for _, ok, _ in resultados if ok)
    total = len(resultados)
    if aprovadas == total:
        print(f"{aprovadas}/{total} verificações concluídas com sucesso.")
        return 0
    print(f"{aprovadas}/{total} verificações concluídas com sucesso.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
