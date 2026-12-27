# -*- coding: utf-8 -*-
"""FORGE — Reconstrução total do front: prova automatizada da missão
docs/PROMPT-FORGE-RECONSTRUCAO-ROBUSTO.md.

Uso:
    python -X utf8 tests/forge_reconstrucao_proof.py --base http://127.0.0.1:8765 --label local \
        --out docs/premium-proof/reconstrucao/local --json docs/premium-proof/reconstrucao/prova-local.json
    python -X utf8 tests/forge_reconstrucao_proof.py \
        --base https://jdocorte69-dev.github.io/forge-plataforma-estudos --label live \
        --out docs/premium-proof/reconstrucao/live --json docs/premium-proof/reconstrucao/prova-live.json

Requer Playwright (Python), Chrome/Chromium e axe-core local
(FORGE_AXE_PATH, tests/vendor/axe.min.js ou caches locais).
"""
import argparse
import glob
import hashlib
import json
import os
import re
import sys
import tempfile
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_BASE = "http://127.0.0.1:8765"
WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
TRACK_ORDER = [
    "mathfund", "math", "c", "linux", "systems", "arch",
    "assembly", "networks", "databases", "software", "cs", "security", "ai",
]
TRACK_NAMES = {
    "mathfund": "Matemática — Fundamentos",
    "math": "Matemática",
    "c": "Programação em C",
    "linux": "Linux e Terminal",
    "systems": "Sistemas e Arquitetura",
    "arch": "Arquitetura de Computadores",
    "assembly": "Assembly",
    "networks": "Redes de Computadores",
    "databases": "Banco de Dados e SQL",
    "software": "Engenharia de Software",
    "cs": "Cybersecurity",
    "security": "Segurança e Criptografia",
    "ai": "Inteligência Artificial e LLMs",
}
MODULES_COUNT = {"mathfund": 3, "math": 14, "c": 13, "linux": 8, "systems": 6, "arch": 6,
                 "assembly": 7, "networks": 11, "databases": 2, "software": 6, "cs": 8,
                 "security": 8, "ai": 8}
LABS_COUNT = {"mathfund": 3, "math": 12, "c": 14, "linux": 10, "systems": 0, "arch": 0,
              "assembly": 0, "networks": 9, "databases": 0, "software": 8, "cs": 9,
              "security": 2, "ai": 0}
TABS = ["aulas", "labs", "exercicios", "resumos", "projetos"]
TAB_LABELS = ["Aulas", "Labs", "Exercícios", "Resumos", "Projetos"]
CONTADORES = {"materias": 13, "aulas": 563, "labs": 67, "exercicios": 5630, "projetos": 12,
              "resumoLivros": 13, "capitulosResumo": 233, "analises": 14, "fontes": 140}
PAR_TRACKS = ["mathfund", "math", "systems", "arch", "cs", "security"]
TOOL_KEYS = ["foco", "meta", "mental"]
SCALE = ["não começado", "tentado", "familiar", "proficiente", "dominado"]

JARGON_PATTERNS = [
    ("codigo_R", r"\bR(?:[4-9]|1[0-2])\b"),
    ("codigo_T", r"\bT(?:1[0-2])\b"),
    ("codigo_P", r"\bP(?:[2459])\b"),
    ("trilha_num", r"Trilha\s+(?:13|14)\b"),
    ("siglas_antigas", r"\b(?:MF|LX|RC|BD|ES|SA|AC|AS|CY|SI)\b"),
    ("labDone", r"labDone"),
    ("nextReview", r"nextReview"),
    ("TMV", r"\bTMV\b"),
    ("streak", r"\bstreak\b"),
    ("DataURL", r"DataURL|data:image"),
    ("JSON", r"\bJSON\b"),
    ("snapshot", r"snapshot"),
    ("rubrica", r"[Rr]ubrica"),
    ("quadro_branco", r"[Qq]uadro branco"),
    ("mapa_dominio", r"Mapa de dom[ií]nio"),
    ("constelacao", r"[Cc]onstela[cç][aã]o"),
    ("radar", r"\bradar\b"),
    ("area_num", r"[ÁA]REA\s*\d"),
    ("indicadores", r"Indicadores honestos"),
    ("selo_novo", r"\bNOVO\b"),
    ("biblioteca_unificada", r"[Bb]iblioteca unificada"),
    ("ingles_ui", r"\b(?:dashboard|settings|placeholder|loading|snapshot|overview|input|output|backup file|error)\b"),
]
ACCENT_PATTERNS = [
    ("nao", r"\bnao\b"), ("voce", r"\bvoce\b"), ("materia", r"\bmateria\b"), ("materias", r"\bmaterias\b"),
    ("conteudo", r"\bconteudo\b"), ("revisao", r"\brevisao\b"), ("exercicio", r"\bexercicio\b"),
    ("exercicios", r"\bexercicios\b"), ("proximo", r"\bproximo\b"), ("proxima", r"\bproxima\b"),
    ("concluida", r"\bconcluida\b"), ("concluido", r"\bconcluido\b"), ("basico", r"\bbasico\b"),
    ("avancado", r"\bavancado\b"), ("descricao", r"\bdescricao\b"), ("explicacao", r"\bexplicacao\b"),
    ("duracao", r"\bduracao\b"), ("comecar", r"\bcomecar\b"), ("historico", r"\bhistorico\b"),
    ("numero", r"\bnumero\b"), ("numeros", r"\bnumeros\b"), ("ultimo", r"\bultimo\b"),
    ("ultima", r"\bultima\b"), ("pagina", r"\bpagina\b"), ("capitulo", r"\bcapitulo\b"),
    ("capitulos", r"\bcapitulos\b"), ("modulo", r"\bmodulo\b"), ("modulos", r"\bmodulos\b"),
    ("pratica", r"\bpratica\b"), ("dominio", r"\bdominio\b"),
    ("seguranca", r"\bseguranca\b"), ("computacao", r"\bcomputacao\b"),
    ("programacao", r"\bprogramacao\b"), ("inteligencia", r"\binteligencia\b"),
    ("matematica", r"\bmatematica\b"),
    ("relogio", r"\brelogio\b"), ("sessao", r"\bsessao\b"), ("sessoes", r"\bsessoes\b"),
    ("minimo", r"\bminimo\b"), ("maximo", r"\bmaximo\b"),
    ("evidencia", r"\bevidencia\b"), ("laboratorio", r"\blaboratorio\b"),
    ("laboratorios", r"\blaboratorios\b"), ("nivel", r"\bnivel\b"), ("niveis", r"\bniveis\b"),
    ("possivel", r"\bpossivel\b"), ("disponivel", r"\bdisponivel\b"), ("tambem", r"\btambem\b"),
    ("apos", r"\bapos\b"), ("sera", r"\bsera\b"), ("tera", r"\btera\b"), ("ja", r"\bja\b"),
    ("so", r"\bso\b"), ("ate", r"\bate\b"), ("sao", r"\bsao\b"), ("facil", r"\bfacil\b"),
    ("dificil", r"\bdificil\b"),
]

# ------------------------------------------------------------------ JS audits

SNAPSHOT_JS = r"""() => {
  const D = ForjaDados;
  const tracks = {};
  D.TRILHA_KEYS.forEach(k => {
    const t = D.TRILHAS[k];
    const r = D.resumoMateria(k);
    const mods = D.MODULOS_POR_TRILHA[k] || [];
    const books = D.summaryBooksForTrack(k).map(b => ({
      slug: b.slug, title: b.title, author: b.author || '',
      chapters: (b.chapters || []).map(c => ({ id: c.id, slug: D.chapterSlug(c), label: D.rotuloCapitulo(c), kind: c.kind || '' }))
    }));
    tracks[k] = {
      name: t.nome, par: t.par || '', frase: t.frase, saberFazer: t.saberFazer, porque: t.porque,
      lessons: (D.AULAS_POR_TRILHA[k] || []).map(a => ({
        id: a.id, title: a.title, mi: a.mi, exercises: (a.exercises || []).length,
        examples: (a.workedExamples || []).filter(Boolean).length,
        steps: D.montarPassosAula(a).length, firstExercise: D.primeiroPassoExercicio(a)
      })),
      labs: (D.LABS_POR_TRILHA[k] || []).map(l => ({
        id: l.id, title: l.titulo, steps: l.steps.length, objective: l.objective,
        concepts: (l.concepts || []).length, dur: l.duracaoMin, level: l.level,
        firstStep: l.steps[0] || ''
      })),
      projects: (D.PROJETOS_POR_TRILHA[k] || []).map(p => ({ idx: p.idx, title: p.titulo, nivel: p.nivel, entregaveis: p.entregaveis.length })),
      modules: mods.map(m => ({ mi: m.mi, nome: m.nome, estagio: m.estagio, aulas: m.aulas.length })),
      books: books,
      analyses: D.analysesForTrack(k).length,
      counts: { aulas: r.aulas, labs: r.labs, exercicios: r.exercicios, projetos: r.projetos, resumoLivros: r.resumoLivros, analises: r.analises, livros: r.livros, fontes: r.fontes, minutos: r.minutos },
      dominio0: D.resumoDominioMateria(k, Storage.get())
    };
  });
  const allLabs = D.LABS.map(l => l.id);
  const allProjects = D.PROJETOS.map(p => p.idx);
  const allIds = D.AULAS.map(a => a.id);
  return {
    order: D.TRILHA_KEYS.slice(), tabs: D.TABS.slice(), tabLabel: D.TAB_LABEL,
    escala: D.ESCALA_DOMINIO.map(e => e.nome),
    tools: D.FERRAMENTAS.map(f => ({ chave: f.chave, nome: f.nome, grupo: f.grupo, href: f.href, descricao: f.descricao })),
    contadores: D.contadores(),
    labsTotal: allLabs.length, labsUnique: new Set(allLabs).size,
    labsNoTrack: D.LABS.filter(l => !D.TRILHAS[l.track]).length,
    projectsTotal: allProjects.length, projectsUnique: new Set(allProjects).size,
    lessonsTotal: allIds.length, lessonsUnique: new Set(allIds).size,
    exercisesNotTen: D.AULAS.filter(a => !Array.isArray(a.exercises) || a.exercises.length !== 10).map(a => a.id).slice(0, 5),
    tracks: tracks,
    stateKeys: Object.keys(Storage.get()).sort(),
    flashTracks: (() => { try { return Object.keys(FLASHCARDS).sort(); } catch (e) { return []; } })(),
    st: Storage.get()
  };
}"""

HOME_JS = r"""() => {
  const main = document.getElementById('conteudo');
  const cards = Array.from(main.querySelectorAll('a.materia-link'));
  const navTop = Array.from(document.querySelectorAll('.nav-topo [data-nav]'));
  const navBottom = Array.from(document.querySelectorAll('.nav-baixo [data-nav]'));
  const active = Array.from(document.querySelectorAll('[data-nav][aria-current="page"]')).map(a => a.getAttribute('data-nav'));
  const primarios = Array.from(main.querySelectorAll('.btn-primario'));
  return {
    hash: location.hash,
    h1s: Array.from(main.querySelectorAll('h1')).map(h => h.innerText.trim()),
    saudacao: (typeof ForjaDados !== 'undefined' ? ForjaDados.saudacaoSP() : ''),
    cont: {
      id: '#continuarBtn', href: (document.getElementById('continuarBtn') || {}).getAttribute ? document.getElementById('continuarBtn').getAttribute('href') : null,
      text: (document.getElementById('continuarBtn') || {}).innerText || '',
      sobrescrito: (main.querySelector('.continuar-card .sobrescrito') || {}).innerText || '',
      meta: Array.from(main.querySelectorAll('.continuar-card .continuar-meta span:not(.ponto)')).map(s => s.innerText.trim())
    },
    primarios: primarios.map(b => b.id || b.textContent.trim()),
    cards: cards.map(c => ({
      href: c.getAttribute('href'),
      name: (c.querySelector('.materia-nome') || {}).innerText || '',
      frase: (c.querySelector('.materia-frase') || {}).innerText || '',
      par: (c.querySelector('.materia-par') || {}).innerText || '',
      etapa: (c.querySelector('.materia-etapa') || {}).innerText || '',
      meta: (c.querySelector('.materia-meta') || {}).innerText || '',
      prog: (c.querySelector('.materia-progresso-linha') || {}).innerText || '',
      hasSelo: !!c.querySelector('.dominio-selo'),
      bar: !!c.querySelector('[role="progressbar"]')
    })),
    pairs: Array.from(main.querySelectorAll('.materia-par')).map(e => e.innerText.replace(/\s+/g, ' ').trim()),
    legendas: Array.from(main.querySelectorAll('.dominio-legenda')).map(l => Array.from(l.querySelectorAll('.dominio-legenda-item')).map(i => i.innerText.trim())),
    trilhaTitulo: (document.getElementById('trilhaTitulo') || {}).innerText || '',
    trilhaExplica: (main.querySelector('.trilha-explica') || {}).innerText || '',
    homeBusca: (() => { const b = document.getElementById('homeBusca'); return b ? { disabled: b.disabled, text: b.innerText.replace(/\s+/g, ' ').trim() } : null; })(),
    navTop: navTop.map(a => a.innerText.trim()),
    navTopHref: navTop.map(a => a.getAttribute('href')),
    navBottom: navBottom.map(a => a.innerText.trim()),
    active: active,
    text: main.innerText || '',
    docTitle: document.title
  };
}"""

MATERIA_JS = r"""(k) => {
  const main = document.getElementById('conteudo');
  const D = ForjaDados;
  const tabs = Array.from(main.querySelectorAll('nav.abas a.aba')).map(a => ({
    label: a.innerText.trim(), href: a.getAttribute('href'), active: a.getAttribute('aria-current') === 'page'
  }));
  const allLinks = Array.from(main.querySelectorAll('a[href]'));
  const internalMat = allLinks.map(a => a.getAttribute('href') || '').filter(h => h.indexOf('#/materia/') === 0);
  const foreign = Array.from(new Set(internalMat.filter(h => h !== '#/materia/' + k && h.indexOf('#/materia/' + k + '/') !== 0)));
  const otherRoute = Array.from(new Set(allLinks.map(a => a.getAttribute('href') || '').filter(h => /^#\/(revisao|eu|lab|continuar|catalogo)/.test(h))));
  const ext = allLinks.filter(a => /^https?:/.test(a.getAttribute('href') || ''));
  const extBlank = ext.every(a => a.getAttribute('target') === '_blank' && /noopener/.test(a.getAttribute('rel') || ''));
  const numeros = Array.from(main.querySelectorAll('.materia-numeros > span:not(.ponto)')).map(s => s.innerText.trim());
  const activeNav = Array.from(document.querySelectorAll('[data-nav][aria-current="page"]')).map(a => a.getAttribute('data-nav'));
  const tabContent = main.querySelector('.aba-conteudo');
  const tab = tabContent ? tabContent.getAttribute('data-aba') : null;
  const out = {
    h1: (main.querySelector('h1') || {}).innerText || '',
    h1Count: main.querySelectorAll('h1').length,
    migalhas: Array.from(main.querySelectorAll('nav.migalhas a')).map(a => [a.innerText.trim(), a.getAttribute('href')]),
    migalhaAtual: (main.querySelector('nav.migalhas [aria-current="page"]') || {}).innerText || '',
    saberRotulo: (main.querySelector('.materia-saber-rotulo') || {}).innerText || '',
    saber: (main.querySelector('.materia-saber') || {}).innerText || '',
    frase: (main.querySelector('.materia-frase') || {}).innerText || '',
    posicao: (main.querySelector('.materia-posicao') || {}).innerText || '',
    parPagina: (main.querySelector('.materia-par-pagina') || {}).innerText || '',
    numeros: numeros,
    progressoTexto: (main.querySelector('.materia-progresso-texto') || {}).innerText || '',
    hasSelo: !!main.querySelector('.materia-progresso-texto .dominio-selo'),
    legendas: main.querySelectorAll('.dominio-legenda').length,
    continuar: (() => { const a = document.getElementById('btnMateriaContinuar'); return a ? { text: a.innerText.trim(), href: a.getAttribute('href') } : null; })(),
    scopeBtn: (() => { const b = main.querySelector('[data-abrir-busca][data-escopo="' + k + '"]'); return b ? b.innerText.trim() : null; })(),
    tabs: tabs, tabContent: tab, foreign: foreign, otherRoute: otherRoute, extCount: ext.length, extBlank: extBlank,
    activeNav: activeNav, hash: location.hash, docTitle: document.title,
    totalLinks: allLinks.length
  };
  if (tab === 'aulas') {
    const caps = Array.from(main.querySelectorAll('details.capitulo'));
    const lessons = Array.from(main.querySelectorAll('#listaCapitulos a.aula-link'));
    out.aulas = {
      caps: caps.length,
      capsOpen: caps.filter(c => c.open).length,
      lessons: lessons.map(a => a.getAttribute('data-aula-id')),
      lessonHrefs: lessons.map(a => a.getAttribute('href')),
      lessonHrefsOk: lessons.every(a => (a.getAttribute('href') || '').indexOf('#/materia/' + k + '/aula/') === 0),
      states: lessons.filter(a => a.querySelector('.aula-estado')).length,
      capNomes: caps.map(c => (c.querySelector('.cap-nome') || {}).innerText || ''),
      capMetas: caps.map(c => (c.querySelector('.cap-meta') || {}).innerText || ''),
      seloBase: main.querySelectorAll('#listaCapitulos .selo-base').length,
      seloAprof: main.querySelectorAll('#listaCapitulos .selo-aprof').length,
      seloRevisao: main.querySelectorAll('#listaCapitulos .selo-revisao').length,
      abaNota: (main.querySelector('.aba-nota') || {}).innerText || '',
      filtro: !!document.getElementById('filtroAulas'),
      contagem: (document.getElementById('filtroContagem') || {}).innerText || '',
      vazioHidden: (document.getElementById('filtroVazio') || {}).hidden,
      blockText: (main.querySelector('.aba-conteudo') || {}).innerText || ''
    };
  } else if (tab === 'labs') {
    const cards = Array.from(main.querySelectorAll('.aba-conteudo a.card-simples[href*="/lab/"]'));
    out.labs = {
      count: cards.length,
      hrefs: cards.map(a => a.getAttribute('href')),
      titles: cards.map(a => (a.querySelector('h3') || {}).innerText || ''),
      objectives: cards.map(a => (a.querySelector('p:not(.card-meta)') || {}).innerText || ''),
      meta: cards.map(a => (a.querySelector('.card-meta') || {}).innerText || ''),
      selos: cards.map(a => Array.from(a.querySelectorAll('.selo')).map(s => s.innerText.trim())),
      vazio: (() => { const v = main.querySelector('.aba-conteudo .vazio'); return v ? { h2: (v.querySelector('h2') || {}).innerText || '', links: Array.from(v.querySelectorAll('a')).map(a => a.getAttribute('href')) } : null; })()
    };
  } else if (tab === 'exercicios') {
    const rows = Array.from(main.querySelectorAll('.aba-conteudo li.exercicio-linha'));
    out.exercicios = {
      rows: rows.length,
      hrefs: rows.map(r => (r.querySelector('a') || {}).getAttribute ? r.querySelector('a').getAttribute('href') : null),
      titles: rows.map(r => (r.querySelector('.exercicio-titulo') || {}).innerText || ''),
      metas: rows.map(r => (r.querySelector('.exercicio-meta') || {}).innerText || ''),
      contagem: (main.querySelector('.aba-conteudo .filtro-contagem') || {}).innerText || '',
      intro: (main.querySelector('.aba-conteudo .aba-intro') || {}).innerText || ''
    };
  } else if (tab === 'resumos') {
    out.resumos = {
      books: Array.from(main.querySelectorAll('details.resumo-livro')).map(d => ({
        title: (d.querySelector('.resumo-livro-titulo') || {}).innerText || '',
        capitulos: Array.from(d.querySelectorAll('.capitulos-lista a')).map(a => [a.textContent.trim(), a.getAttribute('href')]),
        abrir: (d.querySelector('a.btn') || {}).getAttribute ? (d.querySelector('a.btn') || {}).getAttribute('href') : null
      })),
      analyses: main.querySelectorAll('details.analise').length,
      sections: Array.from(main.querySelectorAll('.aba-conteudo > section > h2')).map(h => h.innerText.trim()),
      hasLeitor: !!document.getElementById('leitorConteudo'),
      vazio: (() => { const v = main.querySelector('.aba-conteudo .vazio'); return v ? { h2: (v.querySelector('h2') || {}).innerText || '', links: Array.from(v.querySelectorAll('a')).map(a => a.getAttribute('href')) } : null; })()
    };
    if (document.getElementById('leitorConteudo')) {
      const box = document.getElementById('leitorConteudo');
      const cap = document.getElementById('passoTitulo');
      out.leitor = {
        livro: (main.querySelector('.leitor-livro') || {}).innerText || '',
        titulo: cap ? cap.innerText.trim() : '',
        dataId: box.getAttribute('data-leitor-id'),
        mdCount: box.querySelectorAll('.md').length,
        text: box.innerText || '',
        loading: !!box.querySelector('.leitor-carregando'),
        navLinks: Array.from(main.querySelectorAll('.leitor-nav a')).map(a => [a.innerText.replace(/\s+/g, ' ').trim(), a.getAttribute('href')]),
        rodapeLinks: Array.from(main.querySelectorAll('.leitor-rodape a')).map(a => [a.innerText.replace(/\s+/g, ' ').trim(), a.getAttribute('href')]),
        topoLinks: Array.from(main.querySelectorAll('.leitor-topo a')).map(a => [a.innerText.trim(), a.getAttribute('href')]),
        hasOldMeta: /(Tema mapeado:|Fonte estruturada:|Gerado em:|Reescrita autoral:)/.test(box.innerText || '')
      };
    }
  } else if (tab === 'projetos') {
    const cards = Array.from(main.querySelectorAll('.aba-conteudo li.card-simples'));
    out.projetos = {
      count: cards.length,
      titles: cards.map(c => (c.querySelector('h3') || {}).innerText || ''),
      selos: cards.map(c => (c.querySelector('.selo') || {}).innerText || ''),
      entregaveis: cards.map(c => c.querySelectorAll('.lista-simples li').length),
      intro: (main.querySelector('.aba-conteudo .aba-intro') || {}).innerText || '',
      vazio: (() => { const v = main.querySelector('.aba-conteudo .vazio'); return v ? { h2: (v.querySelector('h2') || {}).innerText || '', links: Array.from(v.querySelectorAll('a')).map(a => a.getAttribute('href')) } : null; })()
    };
  }
  return out;
}"""

AXE_JS = r"""async (tags) => {
  const res = await axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] });
  return res.violations.map(v => ({
    id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length,
    sample: v.nodes.slice(0, 2).map(n => (n.target || []).join(' ').slice(0, 100) + ' :: ' + String(n.failureSummary || '').replace(/\n/g, ' ').slice(0, 160))
  }));
}"""

STYLE_AUDIT_JS = r"""() => {
  const vis = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 1 && r.height > 1 && s.display !== 'none' && s.visibility !== 'hidden' && Number(s.opacity) > 0.05;
  };
  const normTxt = (el) => (el.innerText || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
  const badGrad = [], badGlass = [], emoji = [], legacyBlue = [];
  const emojiRe = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u;
  const legacyBlueRe = /rgb\(56, 189, 248\)|rgb\(59, 130, 246\)|rgb\(99, 102, 241\)|rgb\(129, 140, 248\)|rgb\(14, 165, 233\)|rgb\(37, 99, 235\)/i;
  const all = [...document.querySelectorAll('#conteudo *, .topo *, .nav-baixo *, #buscaOverlay *')];
  for (const el of all) {
    if (!vis(el)) continue;
    const s = getComputedStyle(el);
    const label = el.id ? ('#' + el.id) : ('.' + String(el.className || '').split(' ').slice(0, 2).join('.'));
    if (/gradient\(/.test(s.backgroundImage)) badGrad.push(label + ' :: ' + s.backgroundImage.slice(0, 70));
    if (s.backdropFilter && s.backdropFilter !== 'none') badGlass.push(label + ' :: ' + s.backdropFilter);
    const paint = s.color + ' ' + s.backgroundColor + ' ' + s.borderColor;
    if (legacyBlueRe.test(paint)) legacyBlue.push(label + ' :: ' + paint.slice(0, 80));
    if (emojiRe.test(normTxt(el)) && el.matches('button, a, summary, h1, h2, h3, h4, .sobrescrito, .selo, .dominio-selo, .foco-passo')) emoji.push(label + ' :: ' + normTxt(el).slice(0, 40));
  }
  return {
    badGrad: [...new Set(badGrad)].slice(0, 8),
    badGlass: [...new Set(badGlass)].slice(0, 8),
    emoji: [...new Set(emoji)].slice(0, 8),
    legacyBlue: [...new Set(legacyBlue)].slice(0, 8)
  };
}"""

OVERFLOW_JS = r"""() => {
  const de = document.documentElement;
  const over = [];
  if (de.scrollWidth > de.clientWidth + 1) {
    document.querySelectorAll('#conteudo *, #buscaOverlay *, .topo *, .nav-baixo *').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.right > de.clientWidth + 1 && r.width > 0) over.push(el.tagName + '.' + (typeof el.className === 'string' ? el.className : '') + ' right=' + Math.round(r.right));
    });
  }
  return { sw: de.scrollWidth, cw: de.clientWidth, over: over.slice(0, 6) };
}"""

TARGETS_JS = r"""() => {
  const out = [];
  const els = document.querySelectorAll('#conteudo a[href], #conteudo button, #conteudo select, #conteudo textarea, #conteudo summary, #conteudo input:not([type=hidden]), .topo a, .topo button, .nav-baixo a');
  els.forEach(el => {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (r.width < 1 || r.height < 1 || cs.visibility === 'hidden' || cs.display === 'none' || el.offsetParent === null) return;
    if (el.matches('input[type=radio], input[type=checkbox]')) return;
    if (el.classList.contains('pular') || el.classList.contains('sr-only')) return;
    if (el.tagName === 'A' && el.closest('p, li') && !el.matches('.btn, .btn-pequeno, .link-botao, .busca-item, .aula-link, .ferramenta-card, .materia-link, .card-simples, .resumo-livro summary, [role=button]')) return;
    if (r.height < 43.5 || r.width < 43.5) out.push([el.tagName, String(el.className).slice(0, 36), (el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 28), Math.round(r.width), Math.round(r.height)]);
  });
  return out.slice(0, 14);
}"""

OVERLAY_TARGETS_JS = r"""() => {
  const out = [];
  document.querySelectorAll('#buscaOverlay a[href], #buscaOverlay button, #buscaOverlay input').forEach(el => {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (r.width < 1 || r.height < 1 || cs.visibility === 'hidden') return;
    if (r.height < 43.5 || r.width < 43.5) out.push([el.tagName, String(el.className).slice(0, 30), (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 24), Math.round(r.width), Math.round(r.height)]);
  });
  return out.slice(0, 10);
}"""

TEXT_JS = r"""(excludeSelectors) => {
  const clone = document.getElementById('conteudo').cloneNode(true);
  (excludeSelectors || []).forEach(sel => { try { clone.querySelectorAll(sel).forEach(el => el.remove()); } catch (e) {} });
  return { full: document.getElementById('conteudo').innerText || '', chrome: clone.innerText || '' };
}"""


def norm(value):
    return re.sub(r"\s+", " ", str(value or "")).strip()


def find_chrome(explicit=None):
    candidates = [
        explicit, os.environ.get("FORGE_CHROME"), os.environ.get("PLAYWRIGHT_CHROME"),
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    ]
    for c in candidates:
        if c and os.path.isfile(c):
            return c
    return None


def find_axe(explicit=None):
    candidates = [explicit, os.environ.get("FORGE_AXE_PATH"), str(ROOT / "tests" / "vendor" / "axe.min.js")]
    for c in candidates:
        if c and os.path.isfile(c):
            return c
    roots = [os.environ.get("LOCALAPPDATA", ""), os.environ.get("TEMP", ""), r"D:\REA\npm-cache", str(ROOT / "node_modules")]
    for root in roots:
        if not root or not os.path.isdir(root):
            continue
        for found in glob.glob(os.path.join(root, "**", "axe.min.js"), recursive=True):
            return found
    raise SystemExit("axe.min.js não encontrado; defina FORGE_AXE_PATH.")


class Proof:
    def __init__(self, args):
        self.args = args
        self.site = args.base.rstrip("/")
        if self.site.endswith("/index.html"):
            self.site = self.site[: -len("/index.html")]
        self.home_url = self.site + "/index.html"
        self.out_dir = Path(args.out)
        if not self.out_dir.is_absolute():
            self.out_dir = ROOT / self.out_dir
        self.out_dir.mkdir(parents=True, exist_ok=True)
        self.json_path = Path(args.json)
        if not self.json_path.is_absolute():
            self.json_path = ROOT / self.json_path
        self.json_path.parent.mkdir(parents=True, exist_ok=True)
        self.checks = []
        self.console_errors = []
        self.console_ignored = []
        self.data = {
            "label": args.label, "base": self.home_url,
            "capturedAt": time.strftime("%Y-%m-%dT%H:%M:%S"),
            "counts": {}, "home": {}, "isolation": {}, "clicks": {},
            "lesson": {}, "lab": {}, "review": {}, "eu": {}, "search": {},
            "content": {}, "responsive": {"overflow": {}, "targets": {}, "axe": {"runs": 0, "violations": []}},
            "style": {"badGrad": [], "badGlass": [], "emoji": [], "legacyBlue": []},
            "sw": {}, "consoleErrors": [], "checks": self.checks,
        }
        self.browser = None
        self.pw = None
        self.chrome = None
        self.axe_path = None
        self.axe_src = None

    # ------------------------------------------------------------------ infra
    def check(self, name, ok, detail=None):
        ok = bool(ok)
        entry = {"name": name, "ok": ok}
        if detail is not None:
            entry["detail"] = detail if isinstance(detail, (str, int, float, bool)) else json.dumps(detail, ensure_ascii=False)[:900]
        self.checks.append(entry)
        print(("PASS " if ok else "FAIL ") + name + ("" if ok else " :: " + str(entry.get("detail", ""))[:700]))
        return ok

    def info(self, key, value):
        self.data[key] = value

    def add_console_error(self, where, text):
        s = str(text)
        if where == "eu-import-bad" and "Erro ao importar" in s:
            self.console_ignored.append({"where": where, "text": s[:300]})
            return
        if where == "sw" and ("504" in s or "Offline" in s):
            self.console_ignored.append({"where": where, "text": s[:300]})
            return
        if len(self.console_errors) < 100:
            self.console_errors.append({"where": where, "text": s[:400]})

    def watch(self, page, where):
        def on_console(m):
            if m.type == "error":
                self.add_console_error(where, m.text)
        def on_pageerror(e):
            self.add_console_error(where, "pageerror: " + str(e))
        page.on("console", on_console)
        page.on("pageerror", on_pageerror)

    def new_context(self, viewport=(1360, 900), accept_downloads=False, permissions=None):
        kw = {"viewport": {"width": viewport[0], "height": viewport[1]}, "locale": "pt-BR",
              "accept_downloads": accept_downloads}
        if permissions:
            kw["permissions"] = permissions
        return self.browser.new_context(**kw)

    def new_page(self, viewport=(1360, 900), theme=None, where="ctx", accept_downloads=False, permissions=None):
        ctx = self.new_context(viewport=viewport, accept_downloads=accept_downloads, permissions=permissions)
        page = ctx.new_page()
        self.watch(page, where)
        page.goto(self.home_url + "#/", wait_until="domcontentloaded")
        page.wait_for_function("window.__forgeReady === true", timeout=90000)
        page.wait_for_timeout(400)
        if theme:
            page.evaluate("(th) => { const s = Storage.get(); s.theme = th; Storage.save(s); document.documentElement.dataset.theme = th; }", theme)
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_timeout(350)
        return ctx, page

    def goto(self, page, route, ms=350, wait_selector=None):
        page.goto(self.home_url + route, wait_until="domcontentloaded")
        page.wait_for_function("window.__forgeReady === true", timeout=90000)
        if wait_selector:
            page.wait_for_selector(wait_selector, timeout=9000)
        page.wait_for_timeout(ms)

    def hash_to(self, page, route, ms=300, wait_selector=None):
        page.evaluate("(h) => { location.hash = h; }", route)
        if wait_selector:
            page.wait_for_selector(wait_selector, timeout=8000)
        page.wait_for_timeout(ms)

    def axe_run(self, page):
        if not page.evaluate("typeof window.axe !== 'undefined'"):
            page.add_script_tag(path=self.axe_path)
        return page.evaluate(AXE_JS, WCAG_TAGS)

    # ------------------------------------------------------------------ static
    def static_checks(self):
        print("\n== checagens estáticas ==")
        idx = (ROOT / "index.html").read_text(encoding="utf-8")
        css = (ROOT / "css" / "forja.css").read_text(encoding="utf-8")
        sw = (ROOT / "sw.js").read_text(encoding="utf-8")
        fd = (ROOT / "js" / "forja-dados.js").read_text(encoding="utf-8")
        fe = (ROOT / "js" / "forja.js").read_text(encoding="utf-8")
        fv = (ROOT / "js" / "forja-vistas.js").read_text(encoding="utf-8")
        fp = (ROOT / "js" / "forja-paginas.js").read_text(encoding="utf-8")
        fb = (ROOT / "js" / "forja-base.js").read_text(encoding="utf-8")
        all_front = "\n".join([fe, fv, fp, fb, fd])
        man = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
        manw = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))

        files_ok = all((ROOT / p).is_file() for p in [
            "index.html", "css/forja.css", "js/forja-dados.js", "js/forja-base.js",
            "js/forja-vistas.js", "js/forja-paginas.js", "js/forja.js"])
        self.check("estático: front novo completo existe (index + css/forja.css + 5 js/forja-*.js)", files_ok)

        styles = re.findall(r'<link[^>]+rel="stylesheet"[^>]*href="([^"]+)"', idx)
        styles += re.findall(r'<link[^>]+href="([^"]+)"[^>]*rel="stylesheet"', idx)
        self.check("estático: só duas folhas de estilo — KaTeX local + css/forja.css", styles == ["vendor/katex/katex.min.css", "css/forja.css"], styles)

        scripts = re.findall(r'<script[^>]*\ssrc="([^"]+)"[^>]*>', idx)
        old_bad = [s for s in scripts if re.search(r'(forge-[^/]*\.css|reorg\.js|app\.js|catalog\.js|forge-ux|forge12|forge13)', s)]
        self.check("estático: zero CSS/JS de interface antiga carregado", not old_bad and "css/forge" not in idx and "reorg.js" not in idx and "js/app.js" not in idx, old_bad)
        expected_tail = ["js/forja-dados.js", "vendor/katex/katex.min.js", "js/forja-base.js", "js/forja-vistas.js", "js/forja-paginas.js", "js/forja.js"]
        tail = scripts[-6:]
        defers = re.findall(r'<script defer src="([^"]+)"', idx)
        self.check("estático: ordem dos scripts do front novo (dados → katex → base → vistas → páginas → controlador), todos defer",
                   tail == expected_tail and len(defers) == len(scripts) and "js/storage.js" in scripts and "js/books-summaries-index.js" in scripts,
                   {"tail": tail, "scripts": len(scripts), "defer": len(defers)})
        data_scripts = [s for s in scripts if s.startswith("js/data")]
        self.check("estático: 30 arquivos de dados reais continuam carregados antes do storage", len(data_scripts) == 30, len(data_scripts))

        self.check("estático: index lang=pt-BR, title/description próprios, skip link, main#conteudo, noscript",
                   '<html lang="pt-BR"' in idx and "<title>Forja — Plataforma de Estudos</title>" in idx
                   and 'name="description"' in idx and 'class="pular" href="#conteudo"' in idx
                   and 'id="conteudo"' in idx and "<noscript>" in idx)
        nav_top = re.findall(r'class="nav-topo"[\s\S]*?</nav>', idx)
        nav_bottom = re.findall(r'class="nav-baixo"[\s\S]*?</nav>', idx)
        ok_nav = bool(nav_top and nav_bottom) and all(
            nav_top[0].count('data-nav="%s"' % d) == 1 and nav_bottom[0].count('data-nav="%s"' % d) == 1
            for d in ["inicio", "revisao", "eu"])
        self.check("estático: 3 destinos reais (Início, Revisão, Eu) no topo e no rodapé — sem menu de 7 telas", ok_nav and idx.count("data-nav=") == 6)
        self.check("estático: busca única (#abrirBusca sem disabled) + overlay #buscaOverlay com input/fechar",
                   idx.count('id="abrirBusca"') == 1 and not re.search(r'<button[^>]*id="abrirBusca"[^>]*\sdisabled', idx)
                   and 'id="buscaOverlay"' in idx and 'id="buscaInput"' in idx and 'id="buscaFechar"' in idx)

        self.check("estático: forja-dados.js usa America/Sao_Paulo nas datas (>=2)", fd.count("America/Sao_Paulo") >= 2, fd.count("America/Sao_Paulo"))
        self.check("estático: nenhum fetch/XHR/backend/pagamento/contas no front novo",
                   not re.search(r"fetch\(|XMLHttpRequest|stripe|checkout|supabase|firebase|axios|/login|/signup|localStorage\.setItem\([^)]*token", all_front, re.I))
        self.check("estático: nenhuma referência a scripts/CSS antigos dentro dos js/forja-*.js",
                   not re.search(r"reorg\.js|js/app\.js|catalog\.js|forge-ux\.css|forge12\.css|goToPage\(", all_front))
        self.check("estático: CSS sem gradiente funcional (linear/radial/conic)", all(g not in css for g in ("linear-gradient(", "radial-gradient(", "conic-gradient(")))
        css_nc = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
        bf_vals = re.findall(r"backdrop-filter\s*:\s*([^;]+)", css_nc)
        self.check("estático: CSS sem glass/glow/neon (backdrop-filter só none, sem text-shadow)",
                   all(v.strip().startswith("none") for v in bf_vals) and "text-shadow" not in css_nc, bf_vals[:4])
        self.check("estático: CSS cobre foco visível, reduced-motion, escala de texto (--fs) e modo foco sem topo/rodapé",
                   ":focus-visible" in css_nc and "prefers-reduced-motion" in css_nc and "--fs" in css_nc
                   and "body.modo-foco .topo" in css_nc and "body.modo-foco .nav-baixo" in css_nc)
        self.check("estático: CSS usa uma cor de ação e neutros quentes (--acao e data-theme claro/escuro)",
                   "--acao:" in css_nc and 'html[data-theme="light"]' in css_nc and 'html[data-theme="dark"]' in css_nc or ':root[data-theme="light"]' in css_nc)

        ver = re.search(r'VERSION\s*=\s*["\']([^"\']+)["\']', sw)
        ver_txt = ver.group(1) if ver else ""
        self.check("estático: sw.js na versão nova forge-v142", ver_txt == "forge-v142", ver_txt)
        self.check("estático: sw.js inclui os assets novos (css/forja.css, js/forja.js, js/forja-dados.js, index, katex) e NÃO inclui reorg/app",
                   all(x in sw for x in ['"./css/forja.css"', '"./js/forja.js"', '"./js/forja-dados.js"', '"./index.html"', '"./vendor/katex/katex.min.js"'])
                   and 'reorg.js' not in sw and 'forge-reorg.css' not in sw and 'js/app.js' not in sw)
        pos_fetch = sw.find("return fetch(req)")
        pos_cache = sw.find("cache.match(key)")
        self.check("estático: sw.js network-first (fetch antes do cache) em revalidate",
                   "function revalidate(req, event, cacheKey)" in sw and pos_fetch != -1 and pos_cache != -1 and pos_fetch < pos_cache
                   and "if (req.mode === \"navigate\")" in sw and "revalidate(req, event" in sw)
        self.check("estático: sw.js apaga caches antigos forge-*-cache no activate e não devolve HTML para JS/CSS/resumo (504)",
                   'startsWith("forge-")' in sw and "caches.delete(k)" in sw and 'status: 504' in sw and "response.status" not in sw.lower().replace(" ", ""))
        self.check("estático: manifests pt-BR idênticos com nome novo, id/start_url ./index.html e cores #16130f",
                   man == manw and man.get("name") == "Forja — Plataforma de Estudos" and man.get("short_name") == "Forja"
                   and man.get("lang") == "pt-BR" and man.get("id") == "./index.html" and man.get("start_url") == "./index.html"
                   and man.get("background_color") == "#16130f" and man.get("theme_color") == "#16130f"
                   and "563 aulas" in man.get("description", "") and "67 laboratórios" in man.get("description", ""), {k: man.get(k) for k in ("name", "lang", "id", "start_url", "theme_color")})

        self.info("content", {
            "indexLines": len(idx.splitlines()), "cssLines": len(css.splitlines()),
            "jsLines": {n: len(t.splitlines()) for n, t in [("forja-dados", fd), ("forja-base", fb), ("forja-vistas", fv), ("forja-paginas", fp), ("forja", fe)]},
            "swVersion": ver_txt,
            "sha": {n: hashlib.sha256(t.encode("utf-8")).hexdigest()[:16] for n, t in [("index", idx), ("css", css), ("js", all_front), ("sw", sw)]},
        })

    # ------------------------------------------------------------------ data + home + busca
    def run_data_home_search(self):
        print("\n== dados, home e busca ==")
        ctx, page = self.new_page(where="home")
        try:
            snap = page.evaluate(SNAPSHOT_JS)
            self.info("counts", {"contadores": snap["contadores"], "labsTotal": snap["labsTotal"], "labsUnique": snap["labsUnique"], "projectsTotal": snap["projectsTotal"], "lessonsTotal": snap["lessonsTotal"]})
            self.check("dados: contadores exatos 13 matérias / 563 aulas / 67 labs / 5630 exercícios / 12 projetos / 13 livros / 233 capítulos / 14 análises / 140 fontes",
                       snap["contadores"] == CONTADORES, snap["contadores"])
            self.check("dados: 13 matérias na ordem canônica", snap["order"] == TRACK_ORDER, snap["order"])
            names_ok = all(snap["tracks"][k]["name"] == TRACK_NAMES[k] for k in TRACK_ORDER)
            self.check("dados: 13 nomes finais pt-BR exatos", names_ok, {k: snap["tracks"][k]["name"] for k in TRACK_ORDER if snap["tracks"][k]["name"] != TRACK_NAMES[k]})
            self.check("dados: 563 ids de aula únicos; 10 exercícios por aula em todas", snap["lessonsTotal"] == 563 and snap["lessonsUnique"] == 563 and snap["exercisesNotTen"] == [], snap["exercisesNotTen"])
            self.check("dados: 67 labs únicos, todos com matéria válida; contagem por matéria confere", snap["labsTotal"] == 67 and snap["labsUnique"] == 67 and snap["labsNoTrack"] == 0 and all(snap["tracks"][k]["counts"]["labs"] == LABS_COUNT[k] for k in TRACK_ORDER), {k: snap["tracks"][k]["counts"]["labs"] for k in TRACK_ORDER})
            self.check("dados: módulos por matéria conferem com o currículo", all(len(snap["tracks"][k]["modules"]) == MODULES_COUNT[k] for k in TRACK_ORDER), {k: len(snap["tracks"][k]["modules"]) for k in TRACK_ORDER})
            self.check("dados: 12 projetos únicos e sem repetição interna", snap["projectsTotal"] == snap["projectsUnique"] == 12)
            self.check("dados: abas e rótulos exatos", snap["tabs"] == TABS and snap["tabLabel"] == dict(zip(TABS, TAB_LABELS)), snap["tabLabel"])
            self.check("dados: escala única de domínio com 5 níveis e legenda", snap["escala"] == SCALE, snap["escala"])
            self.check("dados: 3 ferramentas reais (foco, meta, mental) com descrição de 1 frase",
                       [t["chave"] for t in snap["tools"]] == TOOL_KEYS and all(t["descricao"] and t["href"] == "#/eu/ferramenta/" + t["chave"] for t in snap["tools"]), snap["tools"])
            pairs_ok = all((bool(snap["tracks"][k]["par"]) == (k in PAR_TRACKS)) for k in TRACK_ORDER)
            self.check("dados: pares parecidos explicados só nas 6 matérias que têm par (mathfund/math, systems/arch, cs/security)", pairs_ok, {k: snap["tracks"][k]["par"][:40] for k in PAR_TRACKS})
            self.check("dados: estado inicial sem atividade (0 concluídas, 0 erros, 0 labs)", snap["st"]["done"] == [] and snap["st"]["mistakes"] == [] and snap["st"]["labDone"] == [], {k: snap["st"].get(k) for k in ("done", "mistakes", "labDone")})
            books_counts = {k: len(snap["tracks"][k]["books"]) for k in TRACK_ORDER if snap["tracks"][k]["books"]}
            chapters_sum = sum(len(b["chapters"]) for k in TRACK_ORDER for b in snap["tracks"][k]["books"])
            self.check("dados: 13 livros de resumo (2 em mathfund + 11 em math) somando 233 capítulos",
                       books_counts == {"mathfund": 2, "math": 11} and chapters_sum == 233, books_counts)

            # ---- home ----
            home = page.evaluate(HOME_JS)
            saud = page.evaluate("() => ForjaDados.saudacaoSP()")
            self.check("home: URL #/, um único h1 com saudação curta de São Paulo", home["hash"] == "#/" and len(home["h1s"]) == 1 and home["h1s"][0] == saud + ".", (home["hash"], home["h1s"], saud))
            self.check("home: card Continuar/Começar com 1 botão primário e aula-alvo inicial (#/materia/mathfund/aula/mathfund-0-0)",
                       home["cont"]["href"] == "#/materia/mathfund/aula/mathfund-0-0" and len(home["primarios"]) == 1
                       and home["cont"]["text"] in ("Começar", "Continuar") and len(home["cont"]["meta"]) >= 2
                       and "Matemática — Fundamentos" in home["cont"]["meta"], home["cont"])
            self.check("home: 13 cards de matéria na ordem canônica, cada um com href próprio", [c["href"] for c in home["cards"]] == ["#/materia/" + k for k in TRACK_ORDER], [c["href"] for c in home["cards"]])
            self.check("home: cards com nome pt-BR, 1 frase, número de aulas, tempo total, barra de progresso e selo de domínio",
                       all(c["name"] == TRACK_NAMES[TRACK_ORDER[i]]
                           and len(c["frase"]) > 40 and "aula" in c["meta"] and "no total" in c["meta"]
                           and c["bar"] and c["hasSelo"] and re.search(r"0 de \d+ aulas", c["prog"]) for i, c in enumerate(home["cards"])), home["cards"][0])
            self.check("home: cada card mostra a etapa na trilha (Etapa N de 13) e a trilha é explicada em 1 frase",
                       all(home["cards"][i]["etapa"].lower() == ("Etapa %d de 13" % (i + 1)).lower() for i in range(13))
                       and home["trilhaTitulo"] == "Trilha de aprendizado" and "ordem sugerida" in home["trilhaExplica"], (home["cards"][0]["etapa"], home["trilhaTitulo"]))
            self.check("home: 6 pares parecidos explicados nos cards (texto começa com 'Matérias parecidas:')",
                       len(home["pairs"]) == 6 and all(p.startswith("Matérias parecidas:") and len(p) > 60 for p in home["pairs"]), len(home["pairs"]))
            self.check("home: legenda de domínio visível com a escala única de 5 níveis",
                       any(l == SCALE for l in home["legendas"]), home["legendas"])
            self.check("home: busca única disponível (#homeBusca habilitada), nunca desabilitada",
                       home["homeBusca"] and not home["homeBusca"]["disabled"] and "Buscar matéria, aula, lab ou ferramenta" in home["homeBusca"]["text"], home["homeBusca"])
            self.check("home: navegação real de 3 destinos (Início/Revisão/Eu) com ativo em Início",
                       home["navTop"] == ["Início", "Revisão", "Eu"] and home["navBottom"] == ["Início", "Revisão", "Eu"]
                       and home["navTopHref"] == ["#/", "#/revisao", "#/eu"] and sorted(set(home["active"])) == ["inicio"], (home["navTop"], home["active"]))
            self.check("home: nada de contadores soltos de labs/projetos/resumos nem tela extra",
                       not re.search(r"\b67 (?:labs|laborat[óo]rios)\b", home["text"]) and not re.search(r"\b563\b", home["text"]), home["text"][:160])

            # ---- busca global ----
            page.locator("#abrirBusca").click()
            page.wait_for_timeout(180)
            st = page.evaluate("""() => ({
              hidden: document.getElementById('buscaOverlay').hidden,
              focus: document.activeElement.id,
              inicial: (document.querySelector('#buscaResultados .busca-inicial') || {}).innerText || '',
              hasSearchBtn: !!document.getElementById('abrirBusca')
            })""")
            self.check("busca: #abrirBusca abre overlay, foca o campo e mostra orientação inicial",
                       not st["hidden"] and st["focus"] == "buscaInput" and "Digite para buscar" in st["inicial"], st)
            page.fill("#buscaInput", "a")
            page.wait_for_timeout(300)
            res_a = page.evaluate("""() => ({
              grupos: Array.from(document.querySelectorAll('.busca-grupo h3')).map(h => h.firstChild.textContent.trim()),
              total: document.querySelectorAll('a.busca-item').length,
              status: (document.querySelector('.busca-status') || {}).innerText || '',
              ocultos: document.querySelectorAll('.busca-ocultos').length,
              hrefs: Array.from(document.querySelectorAll('a.busca-item')).map(a => a.getAttribute('href'))
            })""")
            self.check("busca: resultados agrupados por tipo na ordem Matérias, Aulas, Labs, Resumos, Projetos, Ferramentas",
                       res_a["grupos"] == ["Matérias", "Aulas", "Labs", "Resumos", "Projetos", "Ferramentas"], res_a["grupos"])
            self.check("busca: status com total, itens navegáveis e aviso de resultados ocultos",
                       res_a["total"] > 20 and "resultados para" in res_a["status"] and res_a["ocultos"] >= 1, (res_a["total"], res_a["status"], res_a["ocultos"]))
            for term, key in (("foco", "foco"), ("meta semanal", "meta"), ("treino mental", "mental")):
                page.fill("#buscaInput", term)
                page.wait_for_timeout(260)
                found = page.evaluate("""(key) => {
                  const groups = Array.from(document.querySelectorAll('.busca-grupo h3')).map(h => h.firstChild.textContent.trim());
                  const href = '#/eu/ferramenta/' + key;
                  const item = Array.from(document.querySelectorAll('a.busca-item')).find(a => a.getAttribute('href') === href);
                  return { groups, found: !!item, title: item ? item.querySelector('.busca-item-titulo').textContent : '' };
                }""", key)
                self.check("busca: ferramenta '%s' achável na busca (%s)" % (term, key), found["found"] and "Ferramentas" in found["groups"], found)
            # teclado: setas, Enter, Esc
            page.fill("#buscaInput", "Números naturais")
            page.wait_for_timeout(300)
            first_href = page.evaluate("() => { const a = document.querySelector('a.busca-item'); return a ? a.getAttribute('href') : ''; }")
            page.keyboard.press("ArrowDown")
            page.wait_for_timeout(100)
            foco1 = page.evaluate("() => ({ cls: document.activeElement.className, href: document.activeElement.getAttribute('href') })")
            page.keyboard.press("ArrowDown")
            page.wait_for_timeout(100)
            foco2 = page.evaluate("() => ({ cls: document.activeElement.className, href: document.activeElement.getAttribute('href') })")
            page.keyboard.press("ArrowUp")
            page.wait_for_timeout(80)
            foco3 = page.evaluate("() => ({ cls: document.activeElement.className, href: document.activeElement.getAttribute('href') })")
            page.keyboard.press("ArrowUp")
            page.wait_for_timeout(80)
            de_volta = page.evaluate("document.activeElement.id")
            self.check("busca: setas percorrem resultados (↓ entra no 1º, ↓ avança, ↑ volta e sai para o campo)",
                       foco1["cls"].startswith("busca-item") and foco1["href"] == first_href and foco2["cls"].startswith("busca-item")
                       and foco3["href"] == first_href and de_volta == "buscaInput", (foco1, foco3, de_volta))
            page.keyboard.press("Escape")
            page.wait_for_timeout(160)
            esc_state = page.evaluate("() => ({ hidden: document.getElementById('buscaOverlay').hidden, focus: document.activeElement.id })")
            self.check("busca: Esc fecha e devolve o foco ao botão que abriu", esc_state["hidden"] and esc_state["focus"] == "abrirBusca", esc_state)
            # '/' abre; '/' dentro de input não dispara
            page.keyboard.press("/")
            page.wait_for_timeout(160)
            self.check("busca: tecla / abre a busca", page.evaluate("!document.getElementById('buscaOverlay').hidden"))
            page.fill("#buscaInput", "a/b")
            page.wait_for_timeout(120)
            self.check("busca: digitar / dentro do campo não fecha nem reabre o overlay", page.evaluate("!document.getElementById('buscaOverlay').hidden && document.getElementById('buscaInput').value === 'a/b'"))
            # clique fora fecha e devolve foco
            page.mouse.click(5, 5)
            page.wait_for_timeout(160)
            self.check("busca: clique fora fecha o overlay", page.evaluate("document.getElementById('buscaOverlay').hidden"))
            # Ctrl+K abre; Enter abre o primeiro resultado
            page.keyboard.press("Control+k")
            page.wait_for_timeout(160)
            ctrl_open = page.evaluate("!document.getElementById('buscaOverlay').hidden && document.activeElement.id === 'buscaInput'")
            page.fill("#buscaInput", "Números naturais")
            page.wait_for_timeout(300)
            first = page.evaluate("() => { const a = document.querySelector('a.busca-item'); return a ? a.getAttribute('href') : ''; }")
            page.keyboard.press("Enter")
            page.wait_for_timeout(420)
            after_enter = page.evaluate("() => ({ hash: location.hash, hidden: document.getElementById('buscaOverlay').hidden })")
            self.check("busca: Ctrl+K abre; Enter no campo abre o 1º resultado e fecha o overlay",
                       ctrl_open and first.startswith("#/materia/") and after_enter["hash"] == first and after_enter["hidden"], (ctrl_open, first, after_enter))
            # botão fechar (volta para a Home, onde o topo com a busca fica visível)
            self.hash_to(page, "#/", 320, "#abrirBusca")
            page.locator("#abrirBusca").click()
            page.wait_for_timeout(140)
            page.locator("#buscaFechar").click()
            page.wait_for_timeout(160)
            self.check("busca: botão Fechar fecha e devolve o foco", page.evaluate("document.getElementById('buscaOverlay').hidden && document.activeElement.id === 'abrirBusca'"))
            # '/' não abre dentro do filtro de aulas de uma matéria
            self.hash_to(page, "#/materia/linux/aulas", 380)
            page.fill("#filtroAulas", "")
            page.locator("#filtroAulas").focus()
            page.keyboard.press("/")
            page.wait_for_timeout(160)
            no_slash = page.evaluate("() => ({ hidden: document.getElementById('buscaOverlay').hidden, value: document.getElementById('filtroAulas').value })")
            self.check("busca: / não rouba o foco de quem está digitando em outro campo", no_slash["hidden"] and "/" in no_slash["value"], no_slash)

            # busca com escopo da matéria
            page.locator('[data-abrir-busca][data-escopo="linux"]').click()
            page.wait_for_timeout(180)
            scope_state = page.evaluate("""() => ({
              hidden: document.getElementById('buscaOverlay').hidden,
              escopoHidden: document.getElementById('buscaEscopo').hidden,
              escopo: document.getElementById('buscaEscopo').innerText || '',
              hasLimpar: !!document.getElementById('buscaLimparEscopo'),
              placeholder: document.getElementById('buscaInput').getAttribute('placeholder'),
              inicial: (document.querySelector('#buscaResultados .busca-inicial') || {}).innerText || ''
            })""")
            self.check("busca com escopo: botão da matéria abre overlay restrito com aviso e opção de limpar",
                       not scope_state["hidden"] and not scope_state["escopoHidden"] and "Linux e Terminal" in scope_state["escopo"]
                       and scope_state["hasLimpar"] and "Linux e Terminal" in scope_state["placeholder"]
                       and "de Linux e Terminal" in scope_state["inicial"], scope_state)
            scope_bad = []
            scope_groups = set()
            for term in ("a", "arquivo", "terminal", "rede"):
                page.fill("#buscaInput", term)
                page.wait_for_timeout(240)
                r = page.evaluate("""() => ({
                  hrefs: Array.from(document.querySelectorAll('a.busca-item')).map(a => a.getAttribute('href')),
                  groups: Array.from(document.querySelectorAll('.busca-grupo h3')).map(h => h.firstChild.textContent.trim())
                })""")
                scope_groups.update(r["groups"])
                scope_bad.extend([h for h in r["hrefs"] if not h.startswith("#/materia/linux/")])
            self.check("busca com escopo: nenhum resultado de outra matéria e nenhuma ferramenta global (inclusive com termo 'rede')",
                       not scope_bad and "Ferramentas" not in scope_groups, {"bad": scope_bad[:5], "groups": sorted(scope_groups)})
            page.fill("#buscaInput", "a")
            page.wait_for_timeout(220)
            page.locator("#buscaLimparEscopo").click()
            page.wait_for_timeout(240)
            cleared = page.evaluate("() => ({ hidden: document.getElementById('buscaEscopo').hidden, focus: document.activeElement.id })")
            page.fill("#buscaInput", "foco")
            page.wait_for_timeout(280)
            global_again = page.evaluate("""() => ({
              escopoHidden: document.getElementById('buscaEscopo').hidden,
              hrefs: Array.from(document.querySelectorAll('a.busca-item')).map(a => a.getAttribute('href')),
              groups: Array.from(document.querySelectorAll('.busca-grupo h3')).map(h => h.firstChild.textContent.trim())
            })""")
            self.check("busca com escopo: limpar escopo volta à busca global e reencontra ferramentas",
                       cleared["hidden"] and cleared["focus"] == "buscaInput" and global_again["escopoHidden"]
                       and "#/eu/ferramenta/foco" in global_again["hrefs"] and "Ferramentas" in global_again["groups"], global_again)
            page.keyboard.press("Escape")
            page.wait_for_timeout(120)
            self.info("home", {"cards": len(home["cards"]), "pairs": len(home["pairs"]), "navTop": home["navTop"], "active": sorted(set(home["active"]))})
            self.info("search", {"groups": res_a["grupos"], "totalA": res_a["total"], "ocultos": res_a["ocultos"], "scopeGroups": sorted(scope_groups)})
        finally:
            ctx.close()

    # ------------------------------------------------------------------ isolation
    def run_isolation(self):
        print("\n== isolamento das 13 matérias (5 abas cada) ==")
        ctx, page = self.new_page(where="isolation")
        try:
            snap = page.evaluate(SNAPSHOT_JS)
            tracks = snap["tracks"]
            iso = {"tabs": 0, "lessons": 0, "labs": 0, "books": 0, "problems": []}
            for k in TRACK_ORDER:
                t = tracks[k]
                exp_lessons = [a["id"] for a in t["lessons"]]
                exp_labs = [l["id"] for l in t["labs"]]
                exp_projects = [p["title"] for p in t["projects"]]
                # aulas (rota padrão da matéria)
                self.hash_to(page, "#/materia/" + k, 260, ".materia-cabecalho")
                m = page.evaluate(MATERIA_JS, k)
                head_ok = (m["h1"] == TRACK_NAMES[k] and m["h1Count"] == 1
                           and m["migalhas"] == [["Matérias", "#/"]] and m["migalhaAtual"] == TRACK_NAMES[k]
                           and m["saberRotulo"].strip().lower() == "o que você vai saber fazer" and len(m["saber"]) > 40
                           and m["frase"] == t["frase"] and m["posicao"].startswith("Etapa %d:" % (TRACK_ORDER.index(k) + 1))
                           and (bool(m["parPagina"]) == (k in PAR_TRACKS)) and len(m["numeros"]) == 4
                           and (str(t["counts"]["aulas"]) + " aulas") in m["progressoTexto"]
                           and "0 de %d aulas concluídas" % t["counts"]["aulas"] in m["progressoTexto"]
                           and m["hasSelo"] and "não começado" in m["progressoTexto"]
                           and m["legendas"] >= 1
                           and m["continuar"] and m["continuar"]["href"] == "#/materia/" + k + "/aula/" + exp_lessons[0]
                           and m["scopeBtn"] == "Buscar nesta matéria"
                           and sorted(set(m["activeNav"])) == ["inicio"])
                tab_names_ok = ([x["label"] for x in m["tabs"]] == TAB_LABELS
                                and [x["href"] for x in m["tabs"]] == ["#/materia/%s/%s" % (k, tab) for tab in TABS]
                                and [x["active"] for x in m["tabs"]] == [True, False, False, False, False])
                if not (head_ok and tab_names_ok and m["foreign"] == [] and m["otherRoute"] == [] and m["tabContent"] == "aulas"):
                    iso["problems"].append({"k": k, "tab": "aulas", "head_ok": head_ok, "tabs_ok": tab_names_ok, "foreign": m["foreign"], "other": m["otherRoute"], "tab": m["tabContent"]})
                a = m.get("aulas", {})
                mods = t["modules"]
                cap_ok = (a.get("caps") == len(mods) and a.get("capsOpen") == 1
                          and a.get("capNomes") == [x["nome"] for x in mods]
                          and a.get("seloBase") == sum(1 for x in mods if x["estagio"] == "Base")
                          and a.get("seloAprof") == sum(1 for x in mods if x["estagio"] == "Aprofundamento")
                          and a.get("seloRevisao") == sum(1 for x in mods if x["estagio"] == "Revisão e aprofundamento")
                          and all(re.search(r"\d+ de \d+ aulas", x) for x in a.get("capMetas", []))
                          and "Base" in a.get("abaNota", "") and "Aprofundamento" in a.get("abaNota", "") and "Revisão e aprofundamento" in a.get("abaNota", ""))
                lesson_ok = (a.get("lessons") == exp_lessons and a.get("lessonHrefsOk") and a.get("states") == len(exp_lessons)
                             and a.get("contagem") == "%d aulas em %d módulos" % (len(exp_lessons), len(mods))
                             and a.get("filtro") and a.get("vazioHidden") is True)
                if not (cap_ok and lesson_ok):
                    iso["problems"].append({"k": k, "tab": "aulas-body", "cap_ok": cap_ok, "lesson_ok": lesson_ok, "caps": a.get("caps"), "mods": len(mods), "lessons": len(a.get("lessons", [])), "exp": len(exp_lessons)})
                iso["lessons"] += len(exp_lessons)
                iso["tabs"] += 1
                # filtro de aulas
                if exp_lessons:
                    term = page.evaluate("""(k) => {
                      const a = document.querySelector('#listaCapitulos a.aula-link');
                      const busca = a ? a.getAttribute('data-busca-aula') : '';
                      const w = (busca || '').split(' ').filter(x => x.length >= 5)[0] || (busca || '').slice(0, 4);
                      return w || 'a';
                    }""", k)
                    page.fill("#filtroAulas", term)
                    page.wait_for_timeout(180)
                    filt = page.evaluate("""() => ({
                      vis: Array.from(document.querySelectorAll('#listaCapitulos li')).filter(li => !li.hidden).length,
                      capsVis: Array.from(document.querySelectorAll('#listaCapitulos details.capitulo')).filter(c => !c.hidden).length,
                      capsOpen: Array.from(document.querySelectorAll('#listaCapitulos details.capitulo')).filter(c => !c.hidden && c.open).length,
                      contagem: document.getElementById('filtroContagem').innerText,
                      vazioHidden: document.getElementById('filtroVazio').hidden
                    })""")
                    page.fill("#filtroAulas", "zzzzzznaoexiste")
                    page.wait_for_timeout(180)
                    zero = page.evaluate("""() => ({
                      vazioHidden: document.getElementById('filtroVazio').hidden,
                      h3: (document.querySelector('#filtroVazio h3') || {}).innerText || '',
                      contagem: document.getElementById('filtroContagem').innerText
                    })""")
                    page.fill("#filtroAulas", "")
                    page.wait_for_timeout(160)
                    back = page.evaluate("() => ({ contagem: document.getElementById('filtroContagem').innerText, vis: Array.from(document.querySelectorAll('#listaCapitulos li')).filter(li => !li.hidden).length })")
                    f_ok = (filt["vis"] > 0 and filt["vis"] <= len(exp_lessons) and filt["capsOpen"] >= 1
                            and re.search(r"\d+ de \d+ aulas em \d+ módulos?", filt["contagem"])
                            and zero["vazioHidden"] is False and zero["h3"] == "Nenhuma aula encontrada" and zero["contagem"].startswith("0 de ")
                            and back["vis"] == len(exp_lessons) and back["contagem"] == "%d aulas em %d módulos" % (len(exp_lessons), len(mods)))
                    if not f_ok:
                        iso["problems"].append({"k": k, "tab": "filtro", "filt": filt, "zero": zero, "back": back, "term": term})
                    page.evaluate("() => { const el = document.getElementById('filtroAulas'); if (el) el.blur(); }")

                # labs
                self.hash_to(page, "#/materia/%s/labs" % k, 200, ".aba-conteudo[data-aba='labs']")
                ml = page.evaluate(MATERIA_JS, k)
                l = ml.get("labs", {})
                if exp_labs:
                    labs_ok = (l.get("count") == len(exp_labs)
                               and l.get("hrefs") == ["#/materia/%s/lab/%s" % (k, lid) for lid in exp_labs]
                               and l.get("titles") == [x["title"] for x in t["labs"]]
                               and l.get("vazio") is None and ml["foreign"] == [] and ml["otherRoute"] == []
                               and [x["active"] for x in ml["tabs"]] == [False, True, False, False, False])
                else:
                    labs_ok = (l.get("count") == 0 and l.get("vazio") and l["vazio"]["h2"] == "Ainda não há laboratórios nesta matéria"
                               and l["vazio"]["links"] == ["#/materia/%s/aulas" % k]
                               and ml["foreign"] == [] and ml["otherRoute"] == [])
                if not labs_ok:
                    iso["problems"].append({"k": k, "tab": "labs", "got": {"count": l.get("count"), "exp": len(exp_labs), "vazio": l.get("vazio"), "foreign": ml["foreign"]}})
                iso["labs"] += len(exp_labs)
                iso["tabs"] += 1

                # exercicios
                self.hash_to(page, "#/materia/%s/exercicios" % k, 200, ".aba-conteudo[data-aba='exercicios']")
                me = page.evaluate(MATERIA_JS, k)
                e = me.get("exercicios", {})
                ex_ok = (e.get("rows") == len(exp_lessons)
                         and e.get("hrefs") == ["#/materia/%s/aula/%s?exercicios=1" % (k, lid) for lid in exp_lessons]
                         and e.get("titles") == [x["title"] for x in t["lessons"]]
                         and (str(t["counts"]["exercicios"]) + " exercícios em %d aulas" % len(exp_lessons)) in e.get("contagem", "")
                         and e.get("intro") and me["foreign"] == [] and me["otherRoute"] == [])
                if not ex_ok:
                    iso["problems"].append({"k": k, "tab": "exercicios", "rows": e.get("rows"), "exp": len(exp_lessons), "contagem": e.get("contagem"), "foreign": me["foreign"]})
                iso["tabs"] += 1

                # resumos (aba, sem leitor)
                self.hash_to(page, "#/materia/%s/resumos" % k, 200, ".aba-conteudo[data-aba='resumos']")
                mr = page.evaluate(MATERIA_JS, k)
                r = mr.get("resumos", {})
                books_ok = (len(r.get("books", [])) == len(t["books"]) and r.get("analyses") == t["analyses"]
                            and r.get("hasLeitor") is False and mr["extBlank"])
                if t["books"]:
                    for bi, b in enumerate(t["books"]):
                        got = r["books"][bi] if bi < len(r.get("books", [])) else {}
                        exp_caps = [[c["label"], "#/materia/%s/resumo/%s/%s" % (k, b["slug"], c["slug"])] for c in b["chapters"]]
                        if got.get("title") != b["title"] or got.get("capitulos") != exp_caps or got.get("abrir") != exp_caps[0][1]:
                            books_ok = False
                            iso["problems"].append({"k": k, "tab": "resumos-livro", "book": b["slug"], "got": got.get("title"), "caps": len(got.get("capitulos", [])), "exp": len(exp_caps)})
                            break
                    iso["books"] += len(t["books"])
                else:
                    books_ok = books_ok and "Resumos de livros" not in r.get("sections", [])
                if not books_ok or mr["foreign"] != [] or mr["otherRoute"] != []:
                    iso["problems"].append({"k": k, "tab": "resumos", "books_ok": books_ok, "sections": r.get("sections"), "foreign": mr["foreign"], "other": mr["otherRoute"]})
                iso["tabs"] += 1

                # projetos
                self.hash_to(page, "#/materia/%s/projetos" % k, 200, ".aba-conteudo[data-aba='projetos']")
                mp = page.evaluate(MATERIA_JS, k)
                p = mp.get("projetos", {})
                if exp_projects:
                    pr_ok = (p.get("count") == len(exp_projects) and p.get("titles") == exp_projects
                             and p.get("intro") and mp["foreign"] == [] and mp["otherRoute"] == [])
                else:
                    pr_ok = (p.get("count") == 0 and p.get("vazio") and p["vazio"]["h2"] == "Ainda não há projetos nesta matéria"
                             and p["vazio"]["links"] == ["#/materia/%s/aulas" % k] and mp["foreign"] == [] and mp["otherRoute"] == [])
                if not pr_ok:
                    iso["problems"].append({"k": k, "tab": "projetos", "got": {"count": p.get("count"), "exp": len(exp_projects), "vazio": p.get("vazio"), "titles": p.get("titles")}})
                iso["tabs"] += 1

            self.check("isolamento: 13 matérias × 5 abas = 65 páginas renderizam com cabeçalho editorial completo e abas próprias", iso["tabs"] == 65)
            self.check("isolamento: 563 aulas listadas nas 13 matérias, na ordem do currículo, com estado discreto e sem frase repetida de bloqueio",
                       iso["lessons"] == 563 and not any(p.get("tab") in ("aulas", "aulas-body") for p in iso["problems"]), [p for p in iso["problems"] if p.get("tab") in ("aulas", "aulas-body")][:2])
            self.check("isolamento: 67 labs listados cada um só na sua matéria (0 em matérias sem labs, vazio honesto)",
                       iso["labs"] == 67 and not any(p.get("tab") == "labs" for p in iso["problems"]), [p for p in iso["problems"] if p.get("tab") == "labs"][:2])
            self.check("isolamento: abas Exercícios listam as aulas da própria matéria com link ?exercicios=1 e total correto",
                       not any(p.get("tab") == "exercicios" for p in iso["problems"]), [p for p in iso["problems"] if p.get("tab") == "exercicios"][:2])
            self.check("isolamento: abas Resumos mostram só livros/análises/fontes da matéria, com capítulos e links próprios",
                       iso["books"] == 13 and not any(p.get("tab") in ("resumos", "resumos-livro") for p in iso["problems"]), [p for p in iso["problems"] if p.get("tab") in ("resumos", "resumos-livro")][:2])
            self.check("isolamento: abas Projetos mostram só os projetos da matéria (ou vazio honesto)",
                       not any(p.get("tab") == "projetos" for p in iso["problems"]), [p for p in iso["problems"] if p.get("tab") == "projetos"][:2])
            self.check("isolamento: filtro de aulas funciona em todas as matérias (termo → contagem 'X de Y' → zero com vazio → limpar restaura)",
                       not any(p.get("tab") == "filtro" for p in iso["problems"]), [p for p in iso["problems"] if p.get("tab") == "filtro"][:2])
            self.check("isolamento: zero link de outra matéria ou de tela global dentro do conteúdo das 65 páginas (exceto escopo/busca)",
                       not any(p.get("foreign") or p.get("other") for p in iso["problems"]), [p for p in iso["problems"] if p.get("foreign") or p.get("other")][:2])
            self.info("isolation", {"tabs": iso["tabs"], "lessons": iso["lessons"], "labs": iso["labs"], "books": iso["books"],
                                    "problems": iso["problems"][:8],
                                    "perTrack": {k: {"aulas": tracks[k]["counts"]["aulas"], "labs": tracks[k]["counts"]["labs"], "exercicios": tracks[k]["counts"]["exercicios"], "resumos": tracks[k]["counts"]["resumoLivros"], "analises": tracks[k]["counts"]["analises"], "projetos": tracks[k]["counts"]["projetos"], "modulos": len(tracks[k]["modules"]), "posicao": TRACK_ORDER.index(k) + 1} for k in TRACK_ORDER}})
        finally:
            ctx.close()

    # ------------------------------------------------------------------ cliques + aula imersiva
    def _answer_current(self, page, correct_text, want_correct=True):
        page.wait_for_selector(".opcoes", timeout=6000)
        if want_correct:
            page.evaluate("(txt) => { const b = Array.from(document.querySelectorAll('.opcao')).find(x => x.getAttribute('data-texto') === txt); if (b) b.click(); }", correct_text)
        else:
            page.evaluate("(txt) => { const b = Array.from(document.querySelectorAll('.opcao')).find(x => x.getAttribute('data-texto') !== txt && !x.disabled); if (b) b.click(); }", correct_text)
        page.wait_for_timeout(70)
        page.locator("#confirmarResposta").click()
        page.wait_for_timeout(230)
        return page.evaluate("() => { const fb = document.querySelector('#feedbackExercicio'); return fb ? { titulo: fb.querySelector('.feedback-titulo').textContent.trim(), texto: fb.querySelector('.feedback-texto').textContent.trim(), cls: fb.className } : null; }")

    def run_clicks_lesson(self):
        print("\n== cliques (1 e 2 passos), busca da home e aula imersiva ==")
        ctx, page = self.new_page(where="cliques")
        clicks = {}
        lesson = {}
        try:
            # 1 clique: Home -> Continuar/Começar -> aula
            page.locator("#continuarBtn").click()
            page.wait_for_function("() => location.hash === '#/materia/mathfund/aula/mathfund-0-0' && !!document.querySelector('#passoTitulo') && document.body.classList.contains('modo-foco')", timeout=8000)
            page.wait_for_timeout(200)
            one = page.evaluate("() => ({ hash: location.hash, passo: document.querySelector('.foco-passo').textContent.trim(), titulo: document.querySelector('#passoTitulo').textContent.trim() })")
            clicks["um_clique"] = one
            self.check("cliques: Home → 1 clique em Continuar abre direto a aula imersiva (#/materia/mathfund/aula/mathfund-0-0, Passo 1)",
                       one["passo"] == "Passo 1 de 15" and one["titulo"] == "Números naturais", one)

            # 2 cliques: Home -> matéria -> Continuar -> aula
            self.hash_to(page, "#/", 320, ".materia-cabecalho, a.materia-link[href='#/materia/mathfund']")
            page.locator("a.materia-link[href='#/materia/mathfund']").click()
            page.wait_for_selector(".materia-cabecalho", timeout=8000)
            page.wait_for_timeout(220)
            btn = page.evaluate("() => { const a = document.getElementById('btnMateriaContinuar'); return a ? { text: a.innerText.trim(), href: a.getAttribute('href') } : null; }")
            page.locator("#btnMateriaContinuar").click()
            page.wait_for_function("() => location.hash === '#/materia/mathfund/aula/mathfund-0-0' && !!document.querySelector('#passoTitulo')", timeout=8000)
            page.wait_for_timeout(200)
            two = page.evaluate("() => ({ hash: location.hash, passo: document.querySelector('.foco-passo').textContent.trim() })")
            clicks["dois_cliques"] = {"btn": btn, "destino": two}
            self.check("cliques: Home → card da matéria → botão Continuar abre a aula em 2 cliques (botão diz Começar e aponta para mathfund-0-0)",
                       btn is not None and btn["text"] == "Começar" and btn["href"] == "#/materia/mathfund/aula/mathfund-0-0" and two["passo"] == "Passo 1 de 15", clicks["dois_cliques"])

            # card da matéria lista aula -> aula
            self.hash_to(page, "#/materia/mathfund/aulas", 320, "#listaCapitulos")
            page.evaluate("() => { const a = document.querySelector('#listaCapitulos a.aula-link[data-aula-id=\"mathfund-0-1\"]'); if (a) { const d = a.closest('details.capitulo'); if (d) d.open = true; } }")
            titulo_01 = page.evaluate("ForjaDados.AULAS_POR_ID['mathfund-0-1'].title")
            page.locator("#listaCapitulos a.aula-link[data-aula-id='mathfund-0-1']").click()
            page.wait_for_function("() => location.hash === '#/materia/mathfund/aula/mathfund-0-1' && !!document.querySelector('#passoTitulo')", timeout=8000)
            page.wait_for_timeout(250)
            clicks["aula_pela_lista"] = page.evaluate("() => ({ hash: location.hash, titulo: document.querySelector('#passoTitulo').textContent.trim(), modoFoco: document.body.classList.contains('modo-foco'), topo: getComputedStyle(document.querySelector('.topo')).display, nav: getComputedStyle(document.querySelector('.nav-baixo')).display })")
            self.check("cliques: aula aberta pela lista da matéria entra em modo foco (sem topo nem rodapé)",
                       clicks["aula_pela_lista"]["titulo"] == titulo_01 and clicks["aula_pela_lista"]["modoFoco"] and clicks["aula_pela_lista"]["topo"] == "none" and clicks["aula_pela_lista"]["nav"] == "none", clicks["aula_pela_lista"])

            # busca da home abre overlay e devolve foco
            self.hash_to(page, "#/", 320, "#homeBusca")
            page.locator("#homeBusca").click()
            page.wait_for_timeout(180)
            busca_state = page.evaluate("() => ({ hidden: document.getElementById('buscaOverlay').hidden, foco: document.activeElement.id })")
            page.keyboard.press("Escape")
            page.wait_for_timeout(160)
            busca_after = page.evaluate("() => ({ hidden: document.getElementById('buscaOverlay').hidden, foco: document.activeElement.id })")
            clicks["busca_home"] = {"abriu": busca_state, "fechou": busca_after}
            self.check("cliques: busca da home abre o overlay focado e Esc fecha devolvendo o foco",
                       not busca_state["hidden"] and busca_state["foco"] == "buscaInput" and busca_after["hidden"] and busca_after["foco"] == "homeBusca", clicks["busca_home"])

            # ---------------- aula imersiva: mathfund-0-1
            info = page.evaluate("""() => {
              const a = ForjaDados.AULAS_POR_ID['mathfund-0-1'];
              const passos = ForjaDados.montarPassosAula(a);
              return { title: a.title, steps: passos.length, nEx: (a.workedExamples || []).filter(Boolean).length,
                       ex: a.exercises.map(e => [String(e[0]), String(e[1])]), firstEx: ForjaDados.primeiroPassoExercicio(a),
                       tipos: passos.map(p => p.tipo) };
            }""")
            self.hash_to(page, "#/materia/mathfund/aula/mathfund-0-1", 320, "#passoTitulo")
            ini = page.evaluate("""() => {
              const bar = document.querySelector('.foco-barra');
              const sair = document.querySelector('.foco-sair');
              return { passo: document.querySelector('.foco-passo').textContent.trim(),
                       now: bar.getAttribute('aria-valuenow'), max: bar.getAttribute('aria-valuemax'), role: bar.getAttribute('role'),
                       sairHref: sair.getAttribute('href'), sairTexto: sair.textContent.trim(),
                       materia: document.querySelector('.foco-materia').textContent.trim(),
                       sobrescrito: document.querySelector('.sobrescrito').textContent.trim(),
                       titulo: document.querySelector('#passoTitulo').textContent.trim(),
                       ideia: document.querySelectorAll('.aula-ideia').length, leitura: document.querySelectorAll('.leitura.md').length,
                       katex: document.querySelectorAll('.katex').length, katexErr: document.querySelectorAll('.katex-error').length,
                       topoVisivel: document.querySelector('.topo').offsetParent !== null,
                       navVisivel: document.querySelector('.nav-baixo').offsetParent !== null };
            }""")
            self.check("aula: modo foco sem menu/rodapé; topo discreto com Sair, matéria, passo X de Y e barra de progresso",
                       ini["passo"] == "Passo 1 de %d" % info["steps"] and ini["now"] == "1" and ini["max"] == str(info["steps"]) and ini["role"] == "progressbar"
                       and ini["sairHref"] == "#/materia/mathfund/aulas" and "Sair" in ini["sairTexto"]
                       and ini["materia"] == "Matemática — Fundamentos" and not ini["topoVisivel"] and not ini["navVisivel"], ini)
            self.check("aula: passo 1 é a ideia central (título da aula, ideia em linguagem simples, leitura e fórmulas KaTeX sem erro)",
                       ini["sobrescrito"] == "Ideia central" and ini["titulo"] == info["title"] and ini["ideia"] == 1 and ini["leitura"] == 1
                       and ini["katex"] > 0 and ini["katexErr"] == 0 and info["steps"] == 14, {"katex": ini["katex"], "steps": info["steps"]})
            lesson["inicio"] = ini

            page.locator("#proximoPasso").click()
            page.wait_for_timeout(200)
            ex1 = page.locator(".sobrescrito").inner_text().strip()
            page.locator("#proximoPasso").click()
            page.wait_for_timeout(200)
            ex2 = page.locator(".sobrescrito").inner_text().strip()
            self.check("aula: depois da ideia vêm os exemplos resolvidos em sequência (1 de 2, 2 de 2)",
                       ex1.lower() == "exemplo resolvido 1 de 2" and ex2.lower() == "exemplo resolvido 2 de 2", (ex1, ex2))

            page.locator("#proximoPasso").click()
            page.wait_for_selector(".opcoes", timeout=6000)
            page.wait_for_timeout(200)
            ex_ui = page.evaluate("""() => ({
              contagem: document.querySelector('.exercicio-contagem').textContent.trim(),
              role: document.querySelector('.opcoes').getAttribute('role'),
              nOpcoes: document.querySelectorAll('.opcao[data-opcao][data-texto][role="radio"]').length,
              confirmDisabled: document.getElementById('confirmarResposta').disabled,
              dica: document.getElementById('btnDica') ? document.getElementById('btnDica').textContent.trim() : '',
              passo: document.querySelector('.foco-passo').textContent.trim()
            })""")
            self.check("aula: exercício 1 de 10 com 3 alternativas, Conferir desabilitado sem escolha e dica disponível antes da resposta",
                       ex_ui["contagem"] == "Exercício 1 de 10" and ex_ui["role"] == "radiogroup" and ex_ui["nOpcoes"] == 3
                       and ex_ui["confirmDisabled"] is True and ex_ui["dica"] == "Pedir dica 1 de 2" and ex_ui["passo"] == "Passo 4 de 14", ex_ui)

            # escolher errada (sem confirmar) -> confirmar habilita e recebe foco
            page.evaluate("(txt) => { const b = Array.from(document.querySelectorAll('.opcao')).find(x => x.getAttribute('data-texto') !== txt); b.click(); }", info["ex"][0][1])
            page.wait_for_timeout(80)
            sel_state = page.evaluate("() => ({ disabled: document.getElementById('confirmarResposta').disabled, foco: document.activeElement.id, checked: document.querySelectorAll('.opcao[aria-checked=\"true\"]').length })")
            # dica 1
            page.locator("#btnDica").click()
            page.wait_for_timeout(220)
            d1 = page.evaluate("""() => ({ d1: !!document.getElementById('dica-1'), d1Foco: document.activeElement.id,
              rotulo: (document.querySelector('#dica-1 .dica-rotulo') || {}).textContent || '', d2: !!document.getElementById('dica-2'),
              elim: document.querySelectorAll('.opcao.eliminada[disabled]').length, btn: (document.getElementById('btnDica') || {}).textContent || '' })""")
            self.check("aula: escolher alternativa habilita Conferir e leva o foco; dica 1 aparece antes da resposta, focada e sem eliminar alternativas",
                       sel_state["disabled"] is False and sel_state["foco"] == "confirmarResposta" and sel_state["checked"] == 1
                       and d1["d1"] and d1["d1Foco"] == "dica-1" and d1["rotulo"] == "Dica 1 de 2" and d1["d2"] is False and d1["elim"] == 0
                       and d1["btn"].strip() == "Pedir dica 2 de 2", {"sel": sel_state, "dica": d1})
            # com a dica 1 visível, escolher uma errada (ainda habilitada) e confirmar
            fb_wrong = self._answer_current(page, info["ex"][0][1], want_correct=False)
            after_wrong = page.evaluate("""() => { const s = Storage.get(); const ms = (s.mistakes || []).filter(m => m && m.lesson === 'mathfund-0-1'); return { ms: ms, passo: document.querySelector('.foco-passo').textContent.trim() }; }""")
            m0 = after_wrong["ms"][0] if after_wrong["ms"] else {}
            self.check("aula: resposta errada mostra feedback explicando o porquê (não só 'errado')",
                       fb_wrong is not None and fb_wrong["titulo"] == "Resposta incorreta" and len(fb_wrong["texto"]) > 40 and "revisão" in fb_wrong["texto"].lower(), fb_wrong)
            hoje = page.evaluate("Storage.isoDay()")
            self.check("aula: erro entra na revisão espaçada hoje, com resposta correta, explicação, não corrigido e contador de tentativas",
                       len(after_wrong["ms"]) == 1 and m0.get("question") == info["ex"][0][0] and m0.get("correta") == info["ex"][0][1]
                       and str(m0.get("nextReview", ""))[:10] == hoje and m0.get("corrected") is False
                       and len(str(m0.get("explicacao", ""))) > 20 and int(m0.get("redoCount") or 0) == 0
                       and after_wrong["passo"] == "Passo 4 de 14" and fb_wrong["cls"].find("feedback-errado") != -1,
                       {"ms": after_wrong["ms"][:1], "passo": after_wrong["passo"]})

            # recarregar no mesmo passo mantém passo + feedback
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_selector("#feedbackExercicio", timeout=8000)
            page.wait_for_timeout(220)
            reloaded = page.evaluate("""() => { const s = ForjaDados.sessaoDaAula(Storage.get(), 'mathfund-0-1') || {}; return {
              passo: document.querySelector('.foco-passo').textContent.trim(),
              feedback: document.querySelector('#feedbackExercicio .feedback-titulo').textContent.trim(),
              sessaoPasso: s.passo, resposta0: (s.respostas || [])[0] || '' }; }""")
            self.check("aula: parar e recarregar no meio retoma exatamente o mesmo passo (Passo 4 de 14) com o feedback ainda visível",
                       reloaded["passo"] == "Passo 4 de 14" and reloaded["feedback"] == "Resposta incorreta"
                       and reloaded["sessaoPasso"] == 3 and reloaded["resposta0"] and reloaded["resposta0"] != info["ex"][0][1], reloaded)

            # exercícios 2..10 certos
            page.locator("#proximoPasso").click()
            page.wait_for_timeout(200)
            errs_ex = []
            ok_ex = 0
            for idx in range(2, 11):
                page.wait_for_selector(".opcoes", timeout=6000)
                cur = page.evaluate("() => { const m = /Exerc[ií]cio (\\d+) de 10/.exec((document.querySelector('.exercicio-contagem') || {}).textContent || ''); return m ? Number(m[1]) : 0; }")
                if cur != idx:
                    errs_ex.append([idx, "passo errado", cur])
                    break
                if idx == 2:
                    # dica 2 no exercício 2, antes de responder: elimina 2 erradas e some o botão
                    page.locator("#btnDica").click()
                    page.wait_for_timeout(170)
                    page.locator("#btnDica").click()
                    page.wait_for_timeout(200)
                    d2 = page.evaluate("""() => ({ d1: !!document.getElementById('dica-1'), d2: !!document.getElementById('dica-2'),
                      d2Foco: document.activeElement.id, elim: document.querySelectorAll('.opcao.eliminada[disabled]').length,
                      restantes: document.querySelectorAll('.opcao:not(.eliminada)[data-opcao]').length,
                      btn: document.querySelectorAll('#btnDica').length, confirmDisabled: document.getElementById('confirmarResposta').disabled })""")
                    self.check("aula: dica 2 elimina duas alternativas erradas, aparece focada, ocorre antes de responder, deixa só a certa e o botão de dica some",
                               d2["d1"] and d2["d2"] and d2["d2Foco"] == "dica-2" and d2["elim"] == 2 and d2["restantes"] == 1
                               and d2["btn"] == 0 and d2["confirmDisabled"] is True, d2)
                fb = self._answer_current(page, info["ex"][idx - 1][1], want_correct=True)
                if not fb or fb["titulo"] != "Resposta certa" or len(fb["texto"]) < 25:
                    errs_ex.append([idx, "feedback", fb])
                    break
                ok_ex += 1
                nxt_txt = page.locator("#proximoPasso").inner_text().strip()
                if idx == 10 and nxt_txt != "Ver resultado":
                    errs_ex.append([idx, "rotulo", nxt_txt])
                page.locator("#proximoPasso").click()
                page.wait_for_timeout(190 if idx < 10 else 260)
            self.check("aula: exercícios 2 a 10 acertados mostram feedback explicando o acerto (9 acertos no total); o 10º encerra com Ver resultado",
                       ok_ex == 9 and not errs_ex, errs_ex[:3])

            page.wait_for_selector(".conclusao", timeout=6000)
            page.wait_for_timeout(250)
            amanha = page.evaluate("Storage.addDaysISO(Storage.isoDay(), 1)")
            amanha_fmt = page.evaluate("(d) => ForjaDados.fmtDataSP(d)", amanha)
            con = page.evaluate("""() => {
              const c = document.querySelector('.conclusao');
              const next = document.querySelector('#proximaAulaBtn');
              const links = Array.from(document.querySelectorAll('#conteudo a[href^="#/materia/"]')).map(a => a.getAttribute('href'));
              const s = Storage.get();
              const lr = s.study && s.study.lessonReviews && s.study.lessonReviews['mathfund-0-1'];
              return { h2: document.querySelector('#passoTitulo').textContent.trim(), conta: c.querySelector('.conclusao-conta').textContent.trim(),
                text: c.innerText, next: next ? next.getAttribute('href') : null, links, done: s.done.slice(), lr: lr || null,
                voltar: Array.from(c.querySelectorAll('a')).filter(a => /Voltar para a matéria/.test(a.textContent)).map(a => a.getAttribute('href')),
                anterior: Array.from(c.querySelectorAll('a')).filter(a => /Aula anterior/.test(a.textContent)).map(a => a.getAttribute('href')),
                refazer: !!c.querySelector('[data-acao="refazer"]') };
            }""")
            self.check("aula: concluir com ≥8/10 (9 de 10) marca a aula, explica a regra única (8 de 10) e agenda a revisão para amanhã",
                       con["h2"] == "Você concluiu a aula" and con["conta"] == "9 de 10"
                       and "pelo menos 8 dos 10 exercícios" in con["text"]
                       and ("A revisão espaçada fica marcada para " + amanha_fmt) in con["text"]
                       and "mathfund-0-1" in con["done"] and con["lr"] and con["lr"].get("nextReview") == amanha,
                       {"h2": con["h2"], "conta": con["conta"], "lr": con["lr"], "next": con["next"], "amanha": amanha_fmt})
            self.check("aula: ações da conclusão ficam na mesma matéria (Próxima aula mathfund-0-2, Aula anterior mathfund-0-0, Voltar para a matéria)",
                       con["next"] == "#/materia/mathfund/aula/mathfund-0-2" and con["voltar"] == ["#/materia/mathfund/aulas"]
                       and con["anterior"] == ["#/materia/mathfund/aula/mathfund-0-0"] and con["refazer"]
                       and len(con["links"]) >= 3 and all(h.startswith("#/materia/mathfund/") for h in con["links"]),
                       {"links": con["links"], "next": con["next"]})

            # recarregar após concluir reabre do passo 1 para revisar
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_selector("#passoTitulo", timeout=8000)
            page.wait_for_timeout(230)
            novo = page.evaluate("""() => { const s = ForjaDados.sessaoDaAula(Storage.get(), 'mathfund-0-1') || {}; return {
              passo: document.querySelector('.foco-passo').textContent.trim(), titulo: document.querySelector('#passoTitulo').textContent.trim(),
              done: Storage.get().done.includes('mathfund-0-1'), concluida: s.concluida, sessaoPasso: s.passo }; }""")
            self.check("aula: recarregar depois de concluída reabre a aula do passo 1 para revisar, mantendo a conclusão salva",
                       novo["passo"] == "Passo 1 de 14" and novo["titulo"] == info["title"] and novo["done"] is True
                       and novo["concluida"] is True, novo)

            # reabrir já concluída + refazer
            page.evaluate("""() => {
              const s = Storage.get(); const a = ForjaDados.AULAS_POR_ID['mathfund-0-1']; const passos = ForjaDados.montarPassosAula(a);
              const entry = (s.progress && s.progress.lessons && s.progress.lessons[a.id]) || {};
              const f = entry.forja || {};
              f.sessao = { passo: passos.length - 1, respostas: a.exercises.map(e => String(e[1])), dicas: a.exercises.map(() => 0),
                iniciadaEm: new Date().toISOString(), atualizadaEm: new Date().toISOString(), concluida: false, concluidaEm: null };
              entry.forja = f; s.progress.lessons[a.id] = entry; Storage.save(s);
            }""")
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_selector(".conclusao", timeout=8000)
            page.wait_for_timeout(230)
            rev = page.evaluate("() => ({ h2: document.querySelector('#passoTitulo').textContent.trim(), conta: document.querySelector('.conclusao-conta').textContent.trim() })")
            page.locator('.conclusao [data-acao="refazer"]').click()
            page.wait_for_selector(".opcoes", timeout=6000)
            page.wait_for_timeout(230)
            ref = page.evaluate("""() => { const s = ForjaDados.sessaoDaAula(Storage.get(), 'mathfund-0-1') || {}; return {
              contagem: document.querySelector('.exercicio-contagem').textContent.trim(), confirmDisabled: document.getElementById('confirmarResposta').disabled,
              feedback: document.querySelectorAll('#feedbackExercicio').length, passo: s.passo,
              respostasVazias: (s.respostas || []).every(x => x == null || x === ''), focoPasso: document.querySelector('.foco-passo').textContent.trim() }; }""")
            self.check("aula: reabrir aula já concluída diz Aula concluída; Refazer exercícios limpa respostas e volta ao primeiro exercício (Passo 4 de 14)",
                       rev["h2"] == "Aula concluída" and rev["conta"] == "10 de 10"
                       and ref["contagem"] == "Exercício 1 de 10" and ref["confirmDisabled"] is True and ref["feedback"] == 0
                       and ref["passo"] == 3 and ref["respostasVazias"] and ref["focoPasso"] == "Passo 4 de 14", {"rev": rev, "ref": ref})

            # falha: c-0-0 com 7 de 10
            c_info = page.evaluate("""() => { const a = ForjaDados.AULAS_POR_ID['c-0-0']; const passos = ForjaDados.montarPassosAula(a);
              return { ex: a.exercises.map(e => String(e[1])), steps: passos.length, firstEx: ForjaDados.primeiroPassoExercicio(a) }; }""")
            passos_c = "Passo %d de %d" % (c_info["firstEx"] + 1, c_info["steps"])
            self.hash_to(page, "#/materia/c/aula/c-0-0", 320, "#passoTitulo")
            for _ in range(8):
                if page.locator(".opcoes").count():
                    break
                page.locator("#proximoPasso").click()
                page.wait_for_timeout(160)
            ex_errs = []
            for idx in range(1, 11):
                page.wait_for_selector(".opcoes", timeout=6000)
                fb = self._answer_current(page, c_info["ex"][idx - 1], want_correct=(idx > 3))
                want = "Resposta certa" if idx > 3 else "Resposta incorreta"
                if not fb or fb["titulo"] != want:
                    ex_errs.append([idx, fb])
                if idx == 10 and page.locator("#proximoPasso").inner_text().strip() != "Ver resultado":
                    ex_errs.append([idx, "rotulo"])
                page.locator("#proximoPasso").click()
                page.wait_for_timeout(170 if idx < 10 else 260)
            page.wait_for_selector(".conclusao", timeout=6000)
            page.wait_for_timeout(240)
            fail = page.evaluate("""() => { const c = document.querySelector('.conclusao'); const btns = Array.from(c.querySelectorAll('[data-acao="ir-exercicio"]')); return {
              h2: document.querySelector('#passoTitulo').textContent.trim(), conta: c.querySelector('.conclusao-conta').textContent.trim(),
              text: c.innerText, regras: btns.length, indices: btns.map(b => b.getAttribute('data-indice')),
              done: Storage.get().done.includes('c-0-0'),
              comoFunciona: !!Array.from(c.querySelectorAll('h3')).find(h => /Como funciona/.test(h.textContent)) }; }""")
            self.check("aula: com 7 de 10 (abaixo de 8) a conclusão diz Faltou pouco, mostra 7 de 10, a regra única e o bloco Como funciona, sem marcar a aula",
                       not ex_errs and fail["h2"] == "Faltou pouco para concluir" and fail["conta"] == "7 de 10"
                       and ("acertar pelo menos 8 dos 10 exercícios" in fail["text"]) and fail["comoFunciona"] and not fail["done"]
                       and fail["regras"] == 3 and fail["indices"] == ["0", "1", "2"],
                       {"fail": {k: fail[k] for k in ("h2", "conta", "regras", "indices", "done", "comoFunciona")}, "errs": ex_errs[:2]})
            page.locator('.conclusao [data-acao="ir-exercicio"][data-indice="0"]').click()
            page.wait_for_selector(".opcoes", timeout=6000)
            page.wait_for_timeout(230)
            vol = page.evaluate("""() => ({ contagem: document.querySelector('.exercicio-contagem').textContent.trim(),
              feedback: (document.querySelector('#feedbackExercicio .feedback-titulo') || {}).textContent || '',
              passo: document.querySelector('.foco-passo').textContent.trim(), temConclusao: !!document.querySelector('.conclusao') })""")
            self.check("aula: na falha, Rever exercício N leva direto ao exercício errado com o feedback já visível",
                       vol["contagem"] == "Exercício 1 de 10" and vol["feedback"] == "Resposta incorreta"
                       and vol["temConclusao"] is False and vol["passo"] == passos_c, {"vol": vol, "esperado": passos_c})

            # modo prática ?exercicios=1 em mathfund-0-2
            p_info = page.evaluate("() => { const a = ForjaDados.AULAS_POR_ID['mathfund-0-2']; return { ex: a.exercises.map(e => String(e[1])), steps: ForjaDados.montarPassosAula(a).length }; }")
            self.goto(page, "#/materia/mathfund/aula/mathfund-0-2?exercicios=1", ms=320, wait_selector="#passoTitulo")
            pr = page.evaluate("""() => {
              const av = document.querySelector('.modo-pratica-aviso');
              return { aviso: !!av, avisoVisivel: !!(av && av.offsetParent !== null),
                sair: document.querySelector('.foco-sair').getAttribute('href'),
                tituloFoco: document.querySelector('.foco-titulo').textContent.trim(),
                contagem: document.querySelector('.exercicio-contagem').textContent.trim(),
                passo: document.querySelector('.foco-passo').textContent.trim(),
                materia: document.querySelector('.foco-materia').textContent.trim(),
                confirmDisabled: document.getElementById('confirmarResposta').disabled }; }""")
            self.check("aula: modo prática (?exercicios=1) é só exercícios: Passo 1 de 11, aviso visível, sair leva aos Exercícios da matéria",
                       pr["aviso"] and pr["avisoVisivel"] and pr["sair"] == "#/materia/mathfund/exercicios"
                       and pr["tituloFoco"].startswith("Modo prática · ") and "· modo prática" in pr["contagem"]
                       and pr["passo"] == "Passo 1 de 11" and pr["materia"] == "Matemática — Fundamentos" and pr["confirmDisabled"], pr)
            pr_errs = []
            for idx in range(1, 11):
                fb = self._answer_current(page, p_info["ex"][idx - 1], want_correct=True)
                if not fb or fb["titulo"] != "Resposta certa":
                    pr_errs.append([idx, fb])
                    break
                if idx == 10 and page.locator("#proximoPasso").inner_text().strip() != "Ver resultado":
                    pr_errs.append([idx, "rotulo"])
                page.locator("#proximoPasso").click()
                page.wait_for_timeout(170 if idx < 10 else 250)
            page.wait_for_selector(".conclusao", timeout=6000)
            page.wait_for_timeout(230)
            prc = page.evaluate("""() => { const c = document.querySelector('.conclusao'); const s = Storage.get();
              const lres = s.progress && s.progress.lessons && s.progress.lessons['mathfund-0-2'];
              return { h2: document.querySelector('#passoTitulo').textContent.trim(), conta: c.querySelector('.conclusao-conta').textContent.trim(),
                links: Array.from(c.querySelectorAll('a')).map(a => [a.textContent.trim(), a.getAttribute('href')]),
                refazer: !!c.querySelector('[data-acao="refazer"]'),
                done: s.done.includes('mathfund-0-2'), sessaoNormal: !!(lres && lres.forja && lres.forja.sessao) }; }""")
            self.check("aula: concluir a prática com 10 de 10 leva à conclusão com Voltar para os exercícios e Refazer, sem criar sessão normal da aula",
                       not pr_errs and prc["h2"] == "Você concluiu a aula" and prc["conta"] == "10 de 10"
                       and ["Voltar para os exercícios", "#/materia/mathfund/exercicios"] in prc["links"] and prc["refazer"]
                       and prc["done"] is True and prc["sessaoNormal"] is False, {"prc": prc, "errs": pr_errs[:2]})
            self.hash_to(page, "#/materia/mathfund/aula/mathfund-0-2", 320, "#passoTitulo")
            norm = page.evaluate("() => ({ passo: document.querySelector('.foco-passo').textContent.trim(), titulo: document.querySelector('#passoTitulo').textContent.trim() })")
            self.check("aula: prática não altera a sessão normal da aula (abre em Passo 1 de %d, na ideia central)" % p_info["steps"],
                       norm["passo"] == "Passo 1 de %d" % p_info["steps"] and norm["titulo"] == page.evaluate("ForjaDados.AULAS_POR_ID['mathfund-0-2'].title"), norm)

            lesson["mathfund01"] = {"steps": info["steps"], "erros": len(errs_ex), "conclusao": {"h2": con["h2"], "conta": con["conta"]},
                                    "pratica": {"passos": 11, "conta": prc["conta"]}}
            self.info("clicks", clicks)
            self.info("lesson", lesson)
        finally:
            ctx.close()

        # código bonito com botão copiar (linux-3-2)
        ctx2, page2 = self.new_page(where="aula-codigo", permissions=["clipboard-read", "clipboard-write"])
        try:
            self.hash_to(page2, "#/materia/linux/aula/linux-3-2", 320, "#passoTitulo")
            achou = False
            for _ in range(12):
                if page2.locator(".bloco-codigo").count():
                    achou = True
                    break
                page2.locator("#proximoPasso").click()
                page2.wait_for_timeout(170)
            codigo = page2.evaluate("""() => { const b = document.querySelector('.bloco-codigo'); const pre = b ? b.querySelector('pre') : null; const btn = b ? b.querySelector('.copiar') : null;
              return { achou: !!b, preTab: pre ? pre.getAttribute('tabindex') : null, preAria: pre ? pre.getAttribute('aria-label') : null,
                codeLen: pre && pre.querySelector('code') ? pre.querySelector('code').textContent.length : 0,
                btn: btn ? btn.textContent.trim() : '', btnTxtOriginal: btn ? btn.textContent.trim() : '',
                texto: pre && pre.querySelector('code') ? pre.querySelector('code').textContent : '' }; }""")
            if achou:
                page2.locator(".copiar").click()
                page2.wait_for_timeout(350)
                cop = page2.evaluate("""() => { const b = document.querySelector('.bloco-codigo .copiar'); return { texto: b.textContent.trim(), marca: b.getAttribute('data-copiado') }; }""")
                try:
                    clip = page2.evaluate("async () => await navigator.clipboard.readText()").strip()
                except Exception:
                    clip = None
                clip_ok = clip is None or clip.replace("\r\n", "\n") == codigo["texto"].strip().replace("\r\n", "\n")
                if not clip_ok:
                    print("  clip divergente:", repr(clip), "vs", repr(codigo["texto"]))
                page2.wait_for_timeout(2200)
                restaurou = page2.evaluate("() => document.querySelector('.bloco-codigo .copiar').textContent.trim()")
            else:
                cop, clip_ok, restaurou = {}, False, ""
            self.check("aula: bloco de código legível com <pre> focável, botão Copiar que confirma 'Copiado' e restaura após 2 s",
                       codigo["achou"] and codigo["preTab"] == "0" and codigo["codeLen"] > 10
                       and "código" in (codigo["preAria"] or "").lower()
                       and codigo["btn"] == "Copiar" and cop.get("texto") == "Copiado" and cop.get("marca") == "1" and clip_ok and restaurou == "Copiar",
                       {"codigo": {k: codigo[k] for k in ("achou", "preTab", "preAria", "codeLen", "btn")}, "cop": cop, "clipOk": clip_ok, "restaurou": restaurou})
            lesson["codigo"] = {"achou": codigo["achou"], "copiar": cop}
            self.info("lesson", lesson)
        finally:
            ctx2.close()

    # ------------------------------------------------------------------ 563 aulas + 67 labs (anterior/próxima e isolamento)
    def run_all_lessons_labs(self):
        print("\n== varredura: conclusão das 563 aulas e abertura dos 67 labs (links só da matéria) ==")
        ctx, page = self.new_page(where="varredura")
        try:
            seeded = page.evaluate("""() => {
              const D = ForjaDados; const st = Storage.get();
              st.progress = st.progress && typeof st.progress === 'object' ? st.progress : {};
              st.progress.lessons = st.progress.lessons && typeof st.progress.lessons === 'object' ? st.progress.lessons : {};
              D.AULAS.forEach(a => {
                const passos = D.montarPassosAula(a);
                const respostas = (a.exercises || []).map(e => String(e[1]));
                const entry = st.progress.lessons[a.id] && typeof st.progress.lessons[a.id] === 'object' ? st.progress.lessons[a.id] : {};
                const f = entry.forja && typeof entry.forja === 'object' ? entry.forja : {};
                entry.forja = Object.assign({}, f, { sessao: { passo: passos.length - 1, respostas, dicas: (a.exercises || []).map(() => 0),
                  iniciadaEm: '2026-12-27T12:00:00.000Z', atualizadaEm: '2026-12-27T12:00:00.000Z', concluida: false, concluidaEm: null } });
                st.progress.lessons[a.id] = entry;
              });
              return Storage.save(st) === false ? -1 : D.AULAS.length;
            }""")
            self.check("varredura: sessões de conclusão semeadas via Storage.save para as 563 aulas", seeded == 563, seeded)
            LESSONS_JS = r"""async (track) => {
              const D = ForjaDados;
              const ids = D.AULAS_POR_TRILHA[track].map(a => a.id);
              const out = { total: ids.length, ok: 0, withNext: 0, withPrev: 0, errors: [] };
              for (let n = 0; n < ids.length; n++) {
                const id = ids[n];
                const prev = n > 0 ? ids[n - 1] : null;
                const next = n + 1 < ids.length ? ids[n + 1] : null;
                const old = document.querySelector('#conteudo .conclusao');
                if (old) old.setAttribute('data-velho', '1');
                location.hash = '#/materia/' + track + '/aula/' + id;
                let guard = 0;
                while (guard++ < 240) {
                  const c = document.querySelector('#conteudo .conclusao');
                  if (c && !c.hasAttribute('data-velho')) break;
                  await new Promise(r => setTimeout(r, 0));
                }
                const c = document.querySelector('#conteudo .conclusao');
                if (!c) { if (out.errors.length < 8) out.errors.push([id, 'sem conclusao']); continue; }
                const anchor = document.querySelector('#conteudo .foco-sair');
                const conta = (c.querySelector('.conclusao-conta') || {}).textContent || '';
                const h2 = (c.querySelector('#passoTitulo') || {}).textContent || '';
                const nextBtn = c.querySelector('#proximaAulaBtn');
                const gotNext = nextBtn ? nextBtn.getAttribute('href') : null;
                const expNext = next ? '#/materia/' + track + '/aula/' + encodeURIComponent(next) : null;
                const prevLinks = Array.from(c.querySelectorAll('a')).filter(a => /Aula anterior/.test(a.textContent));
                const expPrev = prev ? '#/materia/' + track + '/aula/' + encodeURIComponent(prev) : null;
                const gotPrev = prevLinks.length ? prevLinks[0].getAttribute('href') : null;
                const voltar = Array.from(c.querySelectorAll('a')).filter(a => /Voltar para a matéria/.test(a.textContent)).map(a => a.getAttribute('href'));
                const links = Array.from(document.querySelectorAll('#conteudo a[href^="#/materia/"]')).map(a => a.getAttribute('href'));
                const fora = links.filter(h => h !== '#/materia/' + track && h.indexOf('#/materia/' + track + '/') !== 0);
                const errs = [];
                if (conta.trim() !== '10 de 10') errs.push('conta=' + conta.trim());
                if (h2.trim() !== 'Você concluiu a aula') errs.push('h2=' + h2.trim());
                if (gotNext !== expNext) errs.push('next=' + gotNext);
                if (gotPrev !== expPrev) errs.push('prev=' + gotPrev);
                if (!voltar.includes('#/materia/' + track + '/aulas')) errs.push('voltar=' + voltar.join(','));
                if (anchor && anchor.getAttribute('href') !== '#/materia/' + track + '/aulas') errs.push('sair=' + anchor.getAttribute('href'));
                if (fora.length) errs.push('fora=' + fora[0]);
                if (gotNext) out.withNext++;
                if (gotPrev) out.withPrev++;
                if (errs.length) { if (out.errors.length < 8) out.errors.push([id].concat(errs)); }
                else out.ok++;
              }
              return out;
            }"""
            labs_res = {"total": 0, "ok": 0, "errors": []}
            les_res = {"total": 0, "ok": 0, "withNext": 0, "withPrev": 0, "errors": [], "perTrack": {}}
            for k in TRACK_ORDER:
                r = page.evaluate(LESSONS_JS, k)
                les_res["total"] += r["total"]; les_res["ok"] += r["ok"]; les_res["withNext"] += r["withNext"]; les_res["withPrev"] += r["withPrev"]
                les_res["perTrack"][k] = {"total": r["total"], "ok": r["ok"]}
                for e in r["errors"]:
                    if len(les_res["errors"]) < 12:
                        les_res["errors"].append([k] + e)
            self.check("aulas (563): toda conclusão mostra 10 de 10, Próxima aula e Aula anterior na ordem exata da própria matéria (ausentes nas pontas), Voltar/Sair para a matéria e zero link de outra matéria",
                       les_res["ok"] == 563 and not les_res["errors"] and les_res["withNext"] == 550 and les_res["withPrev"] == 550, les_res)

            LABS_JS = r"""async (track) => {
              const D = ForjaDados;
              const labs = D.LABS_POR_TRILHA[track] || [];
              const out = { total: labs.length, ok: 0, errors: [] };
              for (const lab of labs) {
                try { localStorage.removeItem('forge.forja.lab.' + lab.id); } catch (e) {}
                const old = document.querySelector('#conteudo .foco-wrap');
                if (old) old.setAttribute('data-velho', '1');
                location.hash = '#/materia/' + track + '/lab/' + encodeURIComponent(lab.id);
                let guard = 0;
                while (guard++ < 240) {
                  const w = document.querySelector('#conteudo .foco-wrap');
                  const cab0 = document.querySelector('#conteudo .lab-cabecalho');
                  if (w && !w.hasAttribute('data-velho') && cab0) break;
                  await new Promise(r => setTimeout(r, 0));
                }
                const cab = document.querySelector('#conteudo .lab-cabecalho');
                if (!cab) { if (out.errors.length < 8) out.errors.push([lab.id, 'sem cabecalho']); continue; }
                const errs = [];
                const n = lab.steps.length;
                const sair = document.querySelector('#conteudo .foco-sair');
                const sob = cab.querySelector('.sobrescrito');
                const h1 = cab.querySelector('#passoTitulo');
                const obj = cab.querySelector('.lab-objetivo');
                const meta = cab.querySelectorAll('.lab-meta .selo').length;
                const prat = cab.querySelector('.lab-praticar h2');
                const amb = cab.querySelector('.lab-ambiente h2');
                const passo = document.querySelector('#conteudo .foco-passo');
                const prox = document.querySelector('#labProximo');
                const texto = document.querySelector('#conteudo .lab-passo-texto');
                const links = Array.from(document.querySelectorAll('#conteudo a[href^="#/materia/"]')).map(a => a.getAttribute('href'));
                const fora = links.filter(h => h !== '#/materia/' + track && h.indexOf('#/materia/' + track + '/') !== 0);
                if (!sair || sair.getAttribute('href') !== '#/materia/' + track + '/labs') errs.push('sair');
                if (!sob || sob.textContent.trim() !== 'Laboratório · ' + D.TRILHAS[track].nome) errs.push('sob=' + (sob && sob.textContent.trim()));
                if (!h1 || h1.textContent.trim() !== lab.titulo) errs.push('h1');
                if (!obj || obj.textContent.trim().length < 15) errs.push('objetivo');
                if (meta < 2) errs.push('selos=' + meta);
                if (!prat || prat.textContent.trim() !== 'O que você vai praticar') errs.push('praticar');
                if (!amb || amb.textContent.trim() !== 'Ambiente e ferramenta') errs.push('ambiente');
                if (!passo || passo.textContent.trim() !== 'Passo 1 de ' + n) errs.push('passo=' + (passo && passo.textContent.trim()));
                if (!texto || texto.textContent.trim().length < 10) errs.push('texto');
                const expBtn = n === 1 ? 'Ir para a conclusão' : 'Próximo passo';
                if (!prox || prox.textContent.trim() !== expBtn) errs.push('btn=' + (prox && prox.textContent.trim()));
                if (fora.length) errs.push('fora=' + fora[0]);
                if (errs.length) { if (out.errors.length < 8) out.errors.push([lab.id].concat(errs)); }
                else out.ok++;
              }
              return out;
            }"""
            labs_per = {}
            for k in TRACK_ORDER:
                r = page.evaluate(LABS_JS, k)
                labs_res["total"] += r["total"]; labs_res["ok"] += r["ok"]
                labs_per[k] = {"total": r["total"], "ok": r["ok"]}
                for e in r["errors"]:
                    if len(labs_res["errors"]) < 12:
                        labs_res["errors"].append([k] + e)
            self.check("labs (67): cada lab abre em tela imersiva própria (Passo 1 de N, objetivo, o que praticar, ambiente, selos, Sair para os labs da matéria) sem link de outra matéria",
                       labs_res["ok"] == 67 and not labs_res["errors"], {"total": labs_res["total"], "ok": labs_res["ok"], "errors": labs_res["errors"]})
            self.info("lessonsAll", les_res)
            self.info("labsAll", {"total": labs_res["total"], "ok": labs_res["ok"], "errors": labs_res["errors"], "perTrack": labs_per})
        finally:
            ctx.close()

    # ------------------------------------------------------------------ lab completo + revisão espaçada
    def run_lab_review(self):
        print("\n== lab imersivo e revisão espaçada ==")
        lab_info = {}
        rev = {}
        ctx, page = self.new_page(where="lab")
        try:
            lab0 = page.evaluate("""() => { const l = ForjaDados.LABS_POR_TRILHA['linux'][0]; return { id: l.id, titulo: l.titulo, steps: l.steps.length }; }""")
            lid, nsteps = lab0["id"], lab0["steps"]
            self.hash_to(page, "#/materia/linux/lab/" + lid, 350, ".lab-passo-texto")
            ini = page.evaluate("""() => {
              const links = Array.from(document.querySelectorAll('#conteudo a[href^="#/materia/"]')).map(a => a.getAttribute('href'));
              return { passo: document.querySelector('.foco-passo').textContent.trim(),
                texto: document.querySelector('.lab-passo-texto').textContent.trim(),
                btn: document.getElementById('labProximo').textContent.trim(),
                sair: document.querySelector('.foco-sair').getAttribute('href'),
                linksFora: links.filter(h => h !== '#/materia/linux' && h.indexOf('#/materia/linux/') !== 0),
                modoFoco: document.body.classList.contains('modo-foco') }; }""")
            exp_btn = "Ir para a conclusão" if nsteps == 1 else "Próximo passo"
            self.check("lab: abre em tela imersiva própria — Passo 1 de N, um passo por vez, Sair leva aos labs da matéria, zero link de outra matéria",
                       ini["passo"] == "Passo 1 de %d" % nsteps and len(ini["texto"]) > 10 and ini["btn"] == exp_btn
                       and ini["sair"] == "#/materia/linux/labs" and ini["linksFora"] == [] and ini["modoFoco"], ini)
            page.locator("#labProximo").click()
            page.wait_for_timeout(260)
            p2 = page.evaluate("""(id) => { const o = JSON.parse(localStorage.getItem('forge.forja.lab.' + id) || 'null'); return { passo: document.querySelector('.foco-passo').textContent.trim(), salvo: o && o.passo }; }""", lid)
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_selector(".lab-passo-texto", timeout=8000)
            page.wait_for_timeout(250)
            p2r = page.evaluate("() => document.querySelector('.foco-passo').textContent.trim()")
            self.check("lab: avançar salva o passo e recarregar retoma exatamente o mesmo passo (Passo 2 de N)",
                       nsteps >= 2 and p2["passo"] == "Passo 2 de %d" % nsteps and p2["salvo"] == 1 and p2r == p2["passo"], {"nsteps": nsteps, "p2": p2, "reload": p2r})
            for _ in range(nsteps + 3):
                if page.locator("#concluirLab").count() or page.locator(".lab-concluido").count():
                    break
                page.locator("#labProximo").click()
                page.wait_for_timeout(210)
            con = page.evaluate("""() => ({
              passo: document.querySelector('.foco-passo').textContent.trim(),
              titulo: (document.getElementById('labConclusaoTitulo') || {}).textContent || '',
              btnDisabled: document.getElementById('concluirLab') ? document.getElementById('concluirLab').disabled : null,
              evid: !!document.getElementById('labEvidencia') })""")
            self.check("lab: conclusão clara (Passo = Conclusão, 'O que você deve ter produzido') e Concluir bloqueado sem evidência",
                       con["passo"] == "Conclusão" and con["titulo"].strip() == "O que você deve ter produzido" and con["btnDisabled"] is True and con["evid"], con)
            page.locator("#labEvidencia").fill("123456789")
            page.wait_for_timeout(180)
            nine = page.evaluate("() => ({ disabled: document.getElementById('concluirLab').disabled, salvo: document.getElementById('labEvidenciaSalvo').textContent.trim() })")
            texto_ev = "Rodei ls -la, conferi as permissoes com stat e registrei a saida do comando no arquivo de evidencia."
            page.locator("#labEvidencia").fill(texto_ev)
            page.wait_for_timeout(300)
            typed = page.evaluate("""(id) => { const s = Storage.get(); const ev = s.labEvidence && s.labEvidence[id];
              return { disabled: document.getElementById('concluirLab').disabled, salvo: document.getElementById('labEvidenciaSalvo').textContent.trim(), texto: ev && ev.texto }; }""", lid)
            self.check("lab: evidência com 9 caracteres não libera; ao descrever a evidência, salva ('Evidência salva.') e habilita Concluir",
                       nine["disabled"] is True and typed["disabled"] is False and typed["salvo"] == "Evidência salva." and typed["texto"] == texto_ev,
                       {"nine": nine, "typed": {k: typed[k] for k in ("disabled", "salvo")}})
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_selector("#labEvidencia", timeout=8000)
            page.wait_for_timeout(250)
            kept = page.evaluate("() => ({ valor: document.getElementById('labEvidencia').value, disabled: document.getElementById('concluirLab').disabled })")
            self.check("lab: recarregar mantém a evidência digitada e o botão Concluir liberado", kept["valor"] == texto_ev and kept["disabled"] is False, kept)
            page.locator("#concluirLab").click()
            page.wait_for_selector(".lab-concluido", timeout=6000)
            page.wait_for_timeout(250)
            done = page.evaluate("""(id) => { const s = Storage.get();
              const voltar = Array.from(document.querySelectorAll('#conteudo a')).filter(a => /Voltar para a matéria/.test(a.textContent)).map(a => a.getAttribute('href'));
              return { h2: document.querySelector('.lab-concluido h2').textContent.trim(), labDone: s.labDone.includes(id), isDone: Storage.isLabDone(id), voltar }; }""", lid)
            self.check("lab: concluir marca o laboratório, mostra 'Laboratório concluído' e Voltar para a matéria (#/materia/linux/labs)",
                       done["h2"] == "Laboratório concluído" and done["labDone"] is True and done["isDone"] is True and "#/materia/linux/labs" in done["voltar"], done)
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_selector(".lab-concluido", timeout=8000)
            page.wait_for_timeout(230)
            rd = page.evaluate("(id) => ({ h2: document.querySelector('.lab-concluido h2').textContent.trim(), labDone: Storage.get().labDone.includes(id) })", lid)
            self.check("lab: recarregar mantém o laboratório concluído", rd["h2"] == "Laboratório concluído" and rd["labDone"] is True, rd)
            outro = page.evaluate("ForjaDados.LABS_POR_TRILHA['c'][0].id")
            self.hash_to(page, "#/materia/linux/lab/" + outro, 320, ".nao-encontrado")
            nf = page.evaluate("() => ({ h1: document.querySelector('#conteudo h1').textContent.trim(), inicio: !!document.querySelector('.nao-encontrado a[href=\"#/\"]') })")
            self.check("lab: URL de lab de outra matéria na trilha errada cai em 'Não encontramos este conteúdo'",
                       nf["h1"] == "Não encontramos este conteúdo" and nf["inicio"], nf)
            lab_info = {"id": lid, "steps": nsteps, "concluido": True}
        finally:
            ctx.close()

        ctx, page = self.new_page(where="rev")
        try:
            self.hash_to(page, "#/revisao", 350, ".vazio")
            vaz = page.evaluate("""() => ({
              h2: document.querySelector('.vazio h2').textContent.trim(),
              metrica: document.getElementById('revisaoMetrica').textContent.replace(/\\s+/g, ' ').trim(),
              ps: Array.from(document.querySelectorAll('.vazio p')).map(p => p.textContent.trim()),
              ctas: Array.from(document.querySelectorAll('.vazio-acoes a')).map(a => [a.textContent.trim(), a.getAttribute('href')]),
              opts: Array.from(document.querySelectorAll('#revisaoFiltro option')).map(o => o.value),
              h1: document.querySelector('#conteudo h1').textContent.trim(),
              active: Array.from(document.querySelectorAll('[data-nav][aria-current="page"]')).map(a => a.getAttribute('data-nav')) })""")
            self.check("revisão: com 0% de progresso a fila é vazia e honesta — explica e dá o próximo passo ('Começar a estudar')",
                       vaz["h1"] == "Revisão espaçada" and vaz["h2"] == "Sua revisão está vazia" and vaz["metrica"] == "0 itens para revisar"
                       and any("Próximo passo:" in p for p in vaz["ps"])
                       and ["Começar a estudar", "#/materia/mathfund/aula/mathfund-0-0"] in vaz["ctas"]
                       and vaz["opts"] == [""] + TRACK_ORDER and sorted(set(vaz["active"])) == ["revisao"], vaz)
            # cria 1 erro real pela aula
            self.hash_to(page, "#/materia/mathfund/aula/mathfund-0-1", 320, "#passoTitulo")
            for _ in range(8):
                if page.locator(".opcoes").count():
                    break
                page.locator("#proximoPasso").click()
                page.wait_for_timeout(160)
            ex0 = page.evaluate("String(ForjaDados.AULAS_POR_ID['mathfund-0-1'].exercises[0][1])")
            fb0 = self._answer_current(page, ex0, want_correct=False)
            self.hash_to(page, "#/revisao", 350, ".rev-card")
            r1 = page.evaluate("""() => ({ metrica: document.getElementById('revisaoMetrica').textContent.replace(/\\s+/g, ' ').trim(),
              tipo: document.querySelector('.rev-card').getAttribute('data-revisao-tipo'),
              pos: document.querySelector('.rev-posicao').textContent.trim(),
              disabled: document.querySelectorAll('.btn-nota[disabled]').length,
              revelar: !!document.getElementById('revelarResposta'), resposta: !!document.getElementById('revResposta'),
              focoInicial: document.activeElement.id })""")
            self.check("revisão: erro recente entra na fila (1 item), tipo erro, posição 1 de 1, avaliação bloqueada até revelar",
                       fb0 and fb0["titulo"] == "Resposta incorreta" and r1["metrica"] == "1 item para revisar" and r1["tipo"] == "mistake"
                       and r1["pos"] == "Item 1 de 1" and r1["disabled"] == 4 and r1["revelar"] is True and r1["resposta"] is False, r1)
            page.locator("#revelarResposta").click()
            page.wait_for_timeout(280)
            rev_state = page.evaluate("""() => ({ resposta: (document.querySelector('#revResposta .rev-resposta-texto') || {}).textContent || '',
              disabled: document.querySelectorAll('.btn-nota[disabled]').length,
              notas: Object.fromEntries(Array.from(document.querySelectorAll('.btn-nota')).map(b => [b.getAttribute('data-nota'), b.querySelector('span').textContent.trim()])),
              foco: document.activeElement.id })""")
            self.check("revisão: revelar mostra a resposta correta, libera as 4 notas e cada uma exibe o intervalo seguinte (Errei 1 dia, Difícil 1 dia, Bom 7 dias, Fácil 7 dias)",
                       rev_state["resposta"].strip() == ex0 and rev_state["disabled"] == 0 and rev_state["foco"] == "revResposta"
                       and rev_state["notas"].get("again") == "1 dia" and rev_state["notas"].get("hard") == "1 dia"
                       and rev_state["notas"].get("good") == "7 dias" and rev_state["notas"].get("easy") == "7 dias", rev_state)
            page.locator('.btn-nota[data-nota="good"]').click()
            page.wait_for_timeout(420)
            g1 = page.evaluate("""() => { const s = Storage.get(); const m = s.mistakes[0]; const hoje = Storage.isoDay();
              return { redoCount: m.redoCount, corrected: m.corrected, nextReview: m.nextReview, esperado: Storage.addDaysISO(hoje, 7),
                toast: document.getElementById('toast').textContent.trim(),
                vazioH2: document.querySelector('.vazio h2') ? document.querySelector('.vazio h2').textContent.trim() : '',
                vazioTexto: document.querySelector('.vazio') ? document.querySelector('.vazio').innerText.replace(/\\s+/g, ' ') : '',
                esperadoFmt: ForjaDados.fmtDataSP(Storage.addDaysISO(hoje, 7)) }; }""")
            self.check("revisão: Bom no 1º acerto agenda +7 dias, dá feedback com o intervalo e deixa a fila em dia com a próxima data visível",
                       g1["redoCount"] == 1 and g1["corrected"] is False and g1["nextReview"] == g1["esperado"]
                       and g1["toast"] == "Bom — próximo intervalo: 7 dias." and g1["vazioH2"] == "Revisão em dia"
                       and "Próxima revisão:" in g1["vazioTexto"] and g1["esperadoFmt"] in g1["vazioTexto"], g1)
            # 2º acerto no mesmo erro: sai da fila (+30 dias)
            page.evaluate("""() => { const s = Storage.get(); s.mistakes[0].nextReview = Storage.isoDay(); Storage.save(s); }""")
            self.hash_to(page, "#/revisao/mathfund", 350, ".rev-card")
            page.locator("#revelarResposta").click()
            page.wait_for_timeout(260)
            g2_span = page.evaluate("""() => Object.fromEntries(Array.from(document.querySelectorAll('.btn-nota')).map(b => [b.getAttribute('data-nota'), b.querySelector('span').textContent.trim()]))""")
            page.locator('.btn-nota[data-nota="good"]').click()
            page.wait_for_timeout(420)
            g2 = page.evaluate("""() => { const s = Storage.get(); const m = s.mistakes[0]; const hoje = Storage.isoDay(); return {
              redoCount: m.redoCount, corrected: m.corrected, nextReview: m.nextReview, esperado: Storage.addDaysISO(hoje, 30),
              toast: document.getElementById('toast').textContent.trim(),
              vazioH2: document.querySelector('.vazio h2') ? document.querySelector('.vazio h2').textContent.trim() : '',
              filtro: document.getElementById('revisaoFiltro').value }; }""")
            self.check("revisão: 2º Bom no mesmo erro marca corrigido, agenda +30 dias ('sai da fila') e o filtro por matéria mostra vazio próprio",
                       g2_span.get("good") == "30 dias · sai da fila" and g2["redoCount"] == 2 and g2["corrected"] is True
                       and g2["nextReview"] == g2["esperado"] and g2["toast"] == "Bom — próximo intervalo: 30 dias · sai da fila."
                       and g2["vazioH2"] == "Nada para revisar em Matemática — Fundamentos" and g2["filtro"] == "mathfund", {"span": g2_span, "g2": g2})
            # Errei
            page.evaluate("""() => { const s = Storage.get(); s.mistakes[0].corrected = false; s.mistakes[0].nextReview = Storage.isoDay(); Storage.save(s); }""")
            self.hash_to(page, "#/revisao", 350, ".rev-card")
            page.locator("#revelarResposta").click()
            page.wait_for_timeout(240)
            page.locator('.btn-nota[data-nota="again"]').click()
            page.wait_for_timeout(420)
            er = page.evaluate("""() => { const s = Storage.get(); const m = s.mistakes[0]; const hoje = Storage.isoDay(); return {
              corrected: m.corrected, nextReview: m.nextReview, esperado: Storage.addDaysISO(hoje, 1),
              toast: document.getElementById('toast').textContent.trim() }; }""")
            self.check("revisão: Errei devolve o erro para +1 dia, mantém na fila e confirma o intervalo no feedback",
                       er["corrected"] is False and er["nextReview"] == er["esperado"] and er["toast"] == "Errei — próximo intervalo: 1 dia.", er)
            # aula vencida + cartão
            page.evaluate("""() => { const s = Storage.get(); s.mistakes[0].corrected = true; Storage.save(s);
              Storage.markLessonDone('mathfund-0-1'); Storage.scheduleLessonReview('mathfund-0-1', {days: 1, source: 'test'});
              const s2 = Storage.get(); s2.study.lessonReviews['mathfund-0-1'].nextReview = Storage.isoDay(); Storage.save(s2); }""")
            self.hash_to(page, "#/revisao/mathfund", 350, ".rev-card")
            first_after = page.evaluate("""() => ({ tipo: document.querySelector('.rev-card').getAttribute('data-revisao-tipo'), pos: document.querySelector('.rev-posicao').textContent.trim(), pergunta: document.querySelector('.rev-pergunta').textContent.trim() })""")
            page.locator("#revelarResposta").click()
            page.wait_for_timeout(250)
            l_spans = page.evaluate("""() => Object.fromEntries(Array.from(document.querySelectorAll('.btn-nota')).map(b => [b.getAttribute('data-nota'), b.querySelector('span').textContent.trim()]))""")
            page.locator('.btn-nota[data-nota="easy"]').click()
            page.wait_for_timeout(420)
            lr = page.evaluate("""() => { const s = Storage.get(); const r = s.study.lessonReviews['mathfund-0-1']; const hoje = Storage.isoDay(); return {
              level: r.level, nextReview: r.nextReview, esperado: Storage.addDaysISO(hoje, 7), reviewedCount: r.reviewedCount,
              toast: document.getElementById('toast').textContent.trim(),
              nextTipo: document.querySelector('.rev-card') ? document.querySelector('.rev-card').getAttribute('data-revisao-tipo') : null }; }""")
            self.check("revisão: aula concluída vencida entra na fila antes dos cartões; Fácil sobe 2 níveis (0→2, +7 dias) com feedback",
                       first_after["tipo"] == "lesson" and l_spans.get("good") == "3 dias" and l_spans.get("easy") == "7 dias"
                       and lr["level"] == 2 and lr["nextReview"] == lr["esperado"] and (lr["reviewedCount"] or 0) >= 1
                       and lr["toast"] == "Fácil — próximo intervalo: 7 dias.", {"first": first_after, "spans": l_spans, "lr": lr})
            self.check("revisão: depois da aula, o próximo item da fila filtrada é o cartão da matéria",
                       lr["nextTipo"] == "card", lr["nextTipo"])
            page.wait_for_selector(".rev-card[data-revisao-tipo='card']", timeout=5000)
            page.locator("#revelarResposta").click()
            page.wait_for_timeout(240)
            c_spans = page.evaluate("""() => Object.fromEntries(Array.from(document.querySelectorAll('.btn-nota')).map(b => [b.getAttribute('data-nota'), b.querySelector('span').textContent.trim()]))""")
            page.locator('.btn-nota[data-nota="good"]').click()
            page.wait_for_timeout(420)
            card = page.evaluate("""() => { const s = Storage.get(); const hoje = Storage.isoDay(); const fila = ForjaPaginas.montarFila(s, 'mathfund');
              return { chaves: Object.keys(s.cards || {}), cards: s.cards || {}, cardEsperado: ForjaDados.fmtDataSP(Storage.addDaysISO(hoje, 3)),
                toast: document.getElementById('toast').textContent.trim(), aberto: document.activeElement ? document.activeElement.tagName : '' }; }""")
            card_key = next((key for key in card["cards"] if str(key).startswith("flash:mathfund:")), None)
            rec_card = card["cards"].get(card_key, {}) if card_key else {}
            dias_card = (rec_card.get("due", 0) - page.evaluate("Date.now()")) / 86400000.0 if rec_card else -1
            self.check("revisão: cartão revelado e avaliado como Bom sobe para nível 1 e vence em ~3 dias (intervalo visível antes de avaliar)",
                       c_spans.get("good") == "3 dias" and card_key is not None and rec_card.get("level") == 1
                       and 2.85 <= dias_card <= 3.05 and card["toast"] == "Bom — próximo intervalo: 3 dias.",
                       {"spans": c_spans, "cardKey": card_key, "rec": rec_card, "dias": round(dias_card, 3), "toast": card["toast"]})
            # agenda todos os cartões de mathfund para daqui a 3 dias -> Revisão em dia
            page.evaluate("""() => { const s = Storage.get(); const arr = (typeof FLASHCARDS !== 'undefined' && FLASHCARDS.mathfund) ? FLASHCARDS.mathfund : [];
              const agora = Date.now(); arr.forEach((c, i) => { s.cards['flash:mathfund:' + i] = { level: 1, due: agora + 3 * 86400000, lastReviewed: agora }; });
              Storage.save(s); }""")
            self.hash_to(page, "#/revisao", 350, ".vazio")
            emdia = page.evaluate("""() => { const hoje = Storage.isoDay(); return {
              h2: document.querySelector('.vazio h2').textContent.trim(),
              texto: document.querySelector('.vazio').innerText.replace(/\\s+/g, ' '),
              esperado: ForjaDados.fmtDataSP(Storage.addDaysISO(hoje, 3)),
              ctas: Array.from(document.querySelectorAll('.vazio-acoes a')).map(a => [a.textContent.trim(), a.getAttribute('href')]) }; }""")
            self.check("revisão: sem itens vencidos mostra 'Revisão em dia', a próxima data e um próximo passo (sem punição)",
                       emdia["h2"] == "Revisão em dia" and "Próxima revisão:" in emdia["texto"] and emdia["esperado"] in emdia["texto"]
                       and any(c[0] in ("Continuar estudando", "Ir para a trilha") for c in emdia["ctas"]), emdia)
            # filtro por matéria sem itens
            page.locator("#revisaoFiltro").select_option("ai")
            page.wait_for_timeout(380)
            fai = page.evaluate("""() => ({ hash: location.hash, h2: document.querySelector('.vazio h2').textContent.trim(),
              filtro: document.getElementById('revisaoFiltro').value,
              opts: document.querySelectorAll('#revisaoFiltro option').length,
              ctas: Array.from(document.querySelectorAll('.vazio-acoes a')).map(a => a.textContent.trim()) })""")
            self.check("revisão: filtro por matéria navega para #/revisao/<matéria> e mostra vazio honesto daquela matéria (14 opções no filtro)",
                       fai["hash"] == "#/revisao/ai" and fai["h2"] == "Nada para revisar em Inteligência Artificial e LLMs"
                       and fai["filtro"] == "ai" and fai["opts"] == 14 and "Ver todas as matérias" in fai["ctas"], fai)
            rev = {"vazia": vaz["h2"], "filtroOpcoes": len(vaz["opts"]), "erro1": g1["nextReview"], "erro2": g2["nextReview"],
                   "aulaNivel": lr["level"], "cartaoNivel": rec_card.get("level"), "emDia": emdia["h2"]}
        finally:
            ctx.close()
        self.info("lab", lab_info)
        self.info("review", rev)

    # ------------------------------------------------------------------ Eu, tema, backup e ferramentas
    def run_eu(self):
        print("\n== Eu: progresso, tema, texto, backup e ferramentas ==")
        eu = {}
        ctx, page = self.new_page(where="eu", accept_downloads=True)
        tmpdir = tempfile.mkdtemp(prefix="forge_eu_")
        try:
            badpage = ctx.new_page()
            self.watch(badpage, "eu-import-bad")
            self.hash_to(page, "#/eu", 350, ".eu-materia")
            vis = page.evaluate("""() => ({
              h1: document.querySelector('#conteudo h1').textContent.trim(),
              materias: document.querySelectorAll('.eu-materia').length,
              legenda: document.querySelectorAll('.dominio-legenda').length,
              legendaItens: Array.from(document.querySelectorAll('.dominio-legenda .dominio-legenda-item')).map(i => i.textContent.trim().toLowerCase()),
              conquistas: document.querySelectorAll('.conquista').length,
              secoes: Array.from(document.querySelectorAll('.eu-secao h2')).map(h => h.textContent.trim()),
              ferramentas: Array.from(document.querySelectorAll('.ferramenta-card')).map(a => [a.getAttribute('href'), a.querySelector('h4').textContent.trim(), (a.querySelector('p') || {}).textContent.trim()]),
              ativo: Array.from(document.querySelectorAll('[data-nav][aria-current="page"]')).map(a => a.getAttribute('data-nav')),
              grupos: Array.from(document.querySelectorAll('.ferramenta-grupo h3')).map(h => h.textContent.trim())
            })""")
            self.check("Eu: título, 13 matérias, legenda da escala única (5 níveis), 8 conquistas e 5 seções",
                       vis["h1"] == "Eu" and vis["materias"] == 13 and vis["legenda"] >= 1
                       and all(any(s in item for item in vis["legendaItens"]) for s in SCALE)
                       and vis["conquistas"] == 8
                       and vis["secoes"] == ["Progresso por matéria", "Conquistas", "Aparência e leitura", "Backup do progresso", "Ferramentas"]
                       and sorted(set(vis["ativo"])) == ["eu"],
                       {k: vis[k] for k in ("h1", "materias", "legenda", "conquistas", "secoes", "ativo")})
            self.check("Eu: 3 ferramentas reais agrupadas (Estudar/Praticar), com descrição de 1 frase e link próprio",
                       [f[0] for f in vis["ferramentas"]] == ["#/eu/ferramenta/" + k for k in TOOL_KEYS]
                       and [f[1] for f in vis["ferramentas"]] == ["Sessão de foco", "Meta semanal", "Treino mental"]
                       and all(len(f[2]) >= 35 for f in vis["ferramentas"])
                       and vis["grupos"] == ["Estudar", "Praticar"], vis["ferramentas"])

            # tema
            t0 = page.evaluate("""() => ({ theme: document.documentElement.dataset.theme, stored: Storage.get().theme,
              meta: document.querySelector('meta[name="theme-color"]').getAttribute('content'), bg: getComputedStyle(document.body).backgroundColor })""")
            self.check("Eu: tema escuro é o padrão (#16130f) e o meta theme-color acompanha",
                       t0["theme"] == "dark" and t0["stored"] == "dark" and t0["meta"] == "#16130f", t0)
            page.locator('input[name="tema"][value="light"]').check(force=True)
            page.wait_for_timeout(300)
            tl = page.evaluate("""() => ({ theme: document.documentElement.dataset.theme, stored: Storage.get().theme,
              meta: document.querySelector('meta[name="theme-color"]').getAttribute("content"), bg: getComputedStyle(document.body).backgroundColor })""")
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_selector(".eu-materia", timeout=8000)
            page.wait_for_timeout(330)
            tlr = page.evaluate("""() => ({ theme: document.documentElement.dataset.theme, lightChecked: document.querySelector('input[name="tema"][value="light"]').checked, meta: document.querySelector('meta[name="theme-color"]').getAttribute("content") })""")
            self.check("Eu: tema claro aplica data-theme, salva, atualiza meta/fundo e persiste após recarregar com o rádio marcado",
                       tl["theme"] == "light" and tl["stored"] == "light" and tl["meta"] == "#f6f1e8"
                       and tl["bg"] != t0["bg"] and tlr["theme"] == "light" and tlr["lightChecked"] is True and tlr["meta"] == "#f6f1e8",
                       {"claro": tl, "reload": tlr})
            page.locator('input[name="tema"][value="dark"]').check(force=True)
            page.wait_for_timeout(280)
            td = page.evaluate("""() => ({ theme: document.documentElement.dataset.theme, stored: Storage.get().theme, meta: document.querySelector('meta[name="theme-color"]').getAttribute("content") })""")
            self.check("Eu: voltar ao escuro restaura #16130f", td["theme"] == "dark" and td["stored"] == "dark" and td["meta"] == "#16130f", td)

            # tamanho de texto
            page.locator("#fontScale").evaluate("(el) => { el.value = 20; el.dispatchEvent(new Event('input', {bubbles:true})); el.dispatchEvent(new Event('change', {bubbles:true})); }")
            page.wait_for_timeout(300)
            f20 = page.evaluate("""() => ({ fs: getComputedStyle(document.documentElement).getPropertyValue('--fs').trim(),
              out: document.getElementById('fontScaleOut').textContent.trim(), stored: Storage.get().settings.fontScale,
              body: parseFloat(getComputedStyle(document.body).fontSize) })""")
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_selector("#fontScale", timeout=8000)
            page.wait_for_timeout(300)
            f20r = page.evaluate("""() => ({ fs: getComputedStyle(document.documentElement).getPropertyValue('--fs').trim(),
              slider: document.getElementById('fontScale').value, out: document.getElementById('fontScaleOut').textContent.trim() })""")
            self.check("Eu: tamanho de texto 20 px aplica --fs, atualiza o valor, salva e persiste após recarregar",
                       f20["fs"] == "20px" and f20["out"] == "20 px" and f20["stored"] == 20 and abs(f20["body"] - 20) < 1.5
                       and f20r["fs"] == "20px" and f20r["slider"] == "20" and f20r["out"] == "20 px", {"f20": f20, "reload": f20r})
            page.locator("#fontScale").evaluate("(el) => { el.value = 18; el.dispatchEvent(new Event('input', {bubbles:true})); el.dispatchEvent(new Event('change', {bubbles:true})); }")
            page.wait_for_timeout(250)

            # backup: exportar
            page.evaluate("() => { Storage.markLessonDone('mathfund-0-1'); Storage.setTheme('light'); Storage.setSetting('fontScale', 19); }")
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_selector("#exportarBackup", timeout=8000)
            page.wait_for_timeout(330)
            with page.expect_download() as dl:
                page.locator("#exportarBackup").click()
            d = dl.value
            export_path = os.path.join(tmpdir, "forge-backup.json")
            d.save_as(export_path)
            exported = json.loads(Path(export_path).read_text(encoding="utf-8"))
            hoje_iso = page.evaluate("Storage.isoDay()")
            toast_exp = page.evaluate("document.getElementById('toast').textContent.trim()")
            self.check("Eu: exportar baixa forge-backup-<data>.json com version/state e o progresso atual, com confirmação",
                       d.suggested_filename == "forge-backup-%s.json" % hoje_iso and exported.get("version") == 10
                       and "mathfund-0-1" in exported["state"].get("done", []) and exported["state"].get("theme") == "light"
                       and exported["state"]["settings"]["fontScale"] == 19 and "Backup exportado com sucesso!" in toast_exp,
                       {"file": d.suggested_filename, "version": exported.get("version"), "toast": toast_exp})

            # mutar estado e tentar importar arquivo inválido (página separada só para o erro esperado)
            page.evaluate("() => { Storage.markLessonDone('mathfund-0-2'); Storage.setTheme('dark'); Storage.setSetting('fontScale', 21); }")
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_selector("#importarBackup", timeout=8000)
            page.wait_for_timeout(330)
            mut = page.evaluate("() => ({ done: Storage.get().done.slice(), theme: document.documentElement.dataset.theme, fs: getComputedStyle(document.documentElement).getPropertyValue('--fs').trim() })")
            bad_path = os.path.join(tmpdir, "forge-invalido.json")
            Path(bad_path).write_text("{invalido", encoding="utf-8")
            self.goto(badpage, "#/eu", 350, "#importarBackup")
            badpage.locator("#importarBackup").set_input_files(bad_path)
            badpage.wait_for_timeout(700)
            badres = badpage.evaluate("""() => ({ erro: document.getElementById('backupErro').textContent.trim(), done: Storage.get().done.slice(), theme: document.documentElement.dataset.theme })""")
            self.check("Eu: importar arquivo inválido mostra erro dizendo que nada foi alterado e preserva o progresso",
                       badres["erro"].startswith("Não foi possível importar:") and "Nada foi alterado." in badres["erro"]
                       and badres["done"] == mut["done"] and badres["theme"] == "dark", badres)

            # importar backup válido na página principal
            page.locator("#importarBackup").set_input_files(export_path)
            page.wait_for_timeout(1000)
            imp = page.evaluate("""() => ({ done: Storage.get().done.slice(), theme: document.documentElement.dataset.theme,
              storedTheme: Storage.get().theme, fs: getComputedStyle(document.documentElement).getPropertyValue('--fs').trim(),
              erro: document.getElementById('backupErro').textContent.trim(), slider: document.getElementById('fontScale').value,
              h1: document.querySelector('#conteudo h1').textContent.trim(), checked: document.querySelector('input[name="tema"]:checked').value })""")
            self.check("Eu: importar um backup válido restaura progresso, tema e tamanho de texto e limpa o erro",
                       imp["done"] == ["mathfund-0-1"] and imp["theme"] == "light" and imp["storedTheme"] == "light"
                       and imp["fs"] == "19px" and imp["erro"] == "" and imp["slider"] == "19" and imp["h1"] == "Eu"
                       and imp["checked"] == "light", imp)

            # restaurar escuro/18 para as ferramentas
            page.evaluate("() => { Storage.setTheme('dark'); Storage.setSetting('fontScale', 18); }")
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_selector(".ferramenta-card", timeout=8000)
            page.wait_for_timeout(300)

            # ---- Sessão de foco
            t0 = page.evaluate("() => ({ hours: Storage.get().hours, weekly: Storage.getWeeklyHours() })")
            page.locator('a.ferramenta-card[href="#/eu/ferramenta/foco"]').click()
            page.wait_for_selector("#focoForm", timeout=6000)
            page.wait_for_timeout(250)
            fform = page.evaluate("""() => ({ h1: document.getElementById('passoTitulo').textContent.trim(),
              opts: document.querySelectorAll('#focoMateria option').length,
              durs: Array.from(document.querySelectorAll('input[name="focoDuracao"]')).map(i => i.value),
              checked: (document.querySelector('input[name="focoDuracao"]:checked') || {}).value, hash: location.hash })""")
            self.check("Eu › Sessão de foco: título, 13 matérias, durações 15/25/45 min com padrão 25",
                       fform["hash"] == "#/eu/ferramenta/foco" and fform["h1"] == "Sessão de foco" and fform["opts"] == 13
                       and fform["durs"] == ["15", "25", "45"] and fform["checked"] == "25", fform)
            page.locator("#focoMateria").select_option("linux")
            page.locator('input[name="focoDuracao"][value="15"]').check(force=True)
            page.locator("#iniciarFoco").click()
            page.wait_for_selector("#focoRelogio", timeout=6000)
            page.wait_for_timeout(350)
            r1 = page.locator("#focoRelogio").inner_text().strip()
            page.wait_for_timeout(1300)
            r2 = page.locator("#focoRelogio").inner_text().strip()
            ativo = page.evaluate("() => ({ local: JSON.parse(localStorage.getItem('forge.forja.foco') || 'null'), toast: document.getElementById('toast').textContent.trim() })")
            self.check("Eu › Sessão de foco: iniciar mostra relógio MM:SS regressivo e guarda matéria/duração no navegador",
                       re.match(r"^\d{2}:\d{2}$", r1) is not None and r1 != r2 and ativo["local"]
                       and ativo["local"].get("track") == "linux" and ativo["local"].get("duracaoMin") == 15
                       and "Sessão de foco iniciada: 15 min." in ativo["toast"], {"r1": r1, "r2": r2, "local": ativo["local"], "toast": ativo["toast"]})
            page.locator("#cancelarFoco").click()
            page.wait_for_selector("#focoForm", timeout=6000)
            page.wait_for_timeout(280)
            cmp_ = page.evaluate("""() => ({ removido: localStorage.getItem('forge.forja.foco') === null, materia: document.getElementById('focoMateria').value,
              dur: (document.querySelector('input[name="focoDuracao"]:checked') || {}).value, hours: Storage.get().hours,
              toast: document.getElementById('toast').textContent.trim() })""")
            self.check("Eu › Sessão de foco: cancelar não registra tempo, remove a sessão ativa e o formulário lembra a matéria e a duração",
                       cmp_["removido"] and cmp_["materia"] == "linux" and cmp_["dur"] == "15"
                       and cmp_["hours"] == t0["hours"] and "cancelada" in cmp_["toast"].lower(), cmp_)
            page.locator('input[name="focoDuracao"][value="25"]').check(force=True)
            page.locator("#iniciarFoco").click()
            page.wait_for_selector("#focoRelogio", timeout=6000)
            page.wait_for_timeout(300)
            page.evaluate("() => { const k = 'forge.forja.foco'; const o = JSON.parse(localStorage.getItem(k)); o.fimEm = Date.now() - 500; localStorage.setItem(k, JSON.stringify(o)); }")
            self.hash_to(page, "#/eu", 450, ".eu-secao")
            exp = page.evaluate("""() => { const s = Storage.get(); const last = (s.timerSessions || []).slice(-1)[0] || {}; return {
              hours: s.hours, weekly: Storage.getWeeklyHours(), last, local: localStorage.getItem('forge.forja.foco'),
              toast: document.getElementById('toast').textContent.trim(), studyMins: ForjaDados.minutosEstudados('linux', s) }; }""")
            self.check("Eu › Sessão de foco: ao vencer (mesmo em outra tela) registra 25 min no tempo estudado, na meta semanal e na sessão",
                       abs((exp["hours"] - t0["hours"]) - 25 / 60.0) < 0.02 and exp["last"].get("duration") == 25
                       and exp["last"].get("track") == "linux" and exp["last"].get("type") == "focus"
                       and exp["weekly"] >= 25 / 60.0 - 0.01 and exp["local"] is None and exp["studyMins"] >= 25
                       and "Sessão de foco concluída: 25 min registrados." in exp["toast"],
                       {k: exp[k] for k in ("hours", "weekly", "last", "local", "toast", "studyMins")})
            page.locator('a.ferramenta-card[href="#/eu/ferramenta/foco"]').click()
            page.wait_for_selector("#focoForm", timeout=6000)
            page.wait_for_timeout(300)
            fb = page.evaluate("""() => ({ banner: document.querySelector('.lab-concluido h2') ? document.querySelector('.lab-concluido h2').textContent.trim() : '',
              bannerTxt: document.querySelector('.lab-concluido') ? document.querySelector('.lab-concluido').innerText.replace(/\\s+/g, ' ') : '',
              materia: document.getElementById('focoMateria').value, dur: (document.querySelector('input[name="focoDuracao"]:checked') || {}).value })""")
            self.check("Eu › Sessão de foco: ao voltar, mostra 'Sessão concluída' e o formulário lembra linux + 25 min",
                       fb["banner"] == "Sessão concluída" and "25 min" in fb["bannerTxt"] and "Linux e Terminal" in fb["bannerTxt"]
                       and fb["materia"] == "linux" and fb["dur"] == "25", fb)

            # ---- Meta semanal
            self.hash_to(page, "#/eu/ferramenta/meta", 350, "#metaForm")
            meta0 = page.evaluate("""() => ({ h1: document.getElementById('passoTitulo').textContent.trim(), valor: document.getElementById('metaHoras').value,
              numeros: document.querySelector('.meta-numeros').innerText.replace(/\\s+/g, ' ') })""")
            self.check("Eu › Meta semanal: mostra horas da semana, meta atual e campo numérico",
                       meta0["h1"] == "Meta semanal" and meta0["valor"].isdigit() and "h" in meta0["numeros"] and "de " in meta0["numeros"] and "meta" in meta0["numeros"], meta0)
            page.locator("#metaHoras").fill("10")
            page.locator("#metaForm button[type=submit]").click()
            page.wait_for_timeout(380)
            m10 = page.evaluate("""() => ({ goal: Storage.get().weeklyGoal, toast: document.getElementById('toast').textContent.trim(), numeros: document.querySelector('.meta-numeros').innerText.replace(/\\s+/g, ' '), valor: document.getElementById('metaHoras').value })""")
            self.check("Eu › Meta semanal: salvar 10 h persiste, confirma no feedback e atualiza os números",
                       m10["goal"] == 10 and "Meta semanal salva: 10 h." in m10["toast"] and "10 h" in m10["numeros"] and m10["valor"] == "10", m10)
            page.locator("#metaHoras").fill("0")
            page.locator("#metaForm button[type=submit]").click()
            page.wait_for_timeout(300)
            m0 = page.evaluate("() => ({ goal: Storage.get().weeklyGoal, erro: document.getElementById('metaErro').textContent.trim(), foco: document.activeElement.id })")
            self.check("Eu › Meta semanal: valor fora de 1–60 mostra erro claro, foca o campo e mantém a meta anterior",
                       m0["erro"] == "Informe uma meta inteira entre 1 e 60 horas semanais." and m0["foco"] == "metaHoras" and m0["goal"] == 10, m0)

            # ---- Treino mental
            def parse_conta(txt):
                m = re.match(r"\s*(-?\d+)\s*([+−×\-])\s*(-?\d+)", txt)
                a, op, b = int(m.group(1)), m.group(2), int(m.group(3))
                return a + b if op == "+" else (a - b if op in "−-" else a * b)

            self.hash_to(page, "#/eu/ferramenta/mental", 350, "#contaMental")
            men0 = page.evaluate("""() => ({ h1: document.getElementById('passoTitulo').textContent.trim(), prog: document.querySelector('.conta-progresso').textContent.trim(),
              conta: document.getElementById('contaMental').textContent.trim(), foco: document.activeElement.id })""")
            self.check("Eu › Treino mental: abre na Conta 1 de 5 com conta visível e foco no campo de resposta",
                       men0["h1"] == "Treino mental" and men0["prog"] == "Conta 1 de 5"
                       and re.match(r"^-?\d+ [+−×\-] -?\d+ = \?$", men0["conta"]) is not None and men0["foco"] == "mentalResposta", men0)
            q1 = parse_conta(page.locator("#contaMental").inner_text())
            page.locator("#mentalResposta").fill(str(q1))
            page.locator("#mentalForm button[type=submit]").click()
            page.wait_for_timeout(350)
            mfa = page.evaluate("""() => ({ fb: document.querySelector('.mental-feedback') ? document.querySelector('.mental-feedback').innerText.trim() : '',
              cls: document.querySelector('.mental-feedback') ? document.querySelector('.mental-feedback').className : '',
              foco: document.activeElement.id, conta: document.getElementById('contaMental').textContent.trim() })""")
            self.check("Eu › Treino mental: resposta certa mostra feedback, confirma a conta e leva o foco para Próxima conta",
                       "certo" in mfa["cls"] and ("= " + str(q1)) in mfa["fb"] and mfa["foco"] == "mentalProxima"
                       and ("= " + str(q1)) in mfa["conta"], mfa)
            page.locator("#mentalProxima").click()
            page.wait_for_timeout(300)
            q2_txt = page.locator("#contaMental").inner_text().strip()
            q2 = parse_conta(q2_txt)
            rascunho = "12" if str(q2) != "12" else "1"
            page.locator("#mentalResposta").fill(rascunho)
            page.wait_for_timeout(180)
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_selector("#mentalResposta", timeout=7000)
            page.wait_for_timeout(300)
            mid = page.evaluate("""() => ({ prog: document.querySelector('.conta-progresso').textContent.trim(), valor: document.getElementById('mentalResposta').value, conta: document.getElementById('contaMental').textContent.trim() })""")
            self.check("Eu › Treino mental: recarregar no meio mantém a Conta 2 de 5 e o rascunho digitado",
                       mid["prog"] == "Conta 2 de 5" and mid["valor"] == rascunho and mid["conta"] == q2_txt, mid)
            page.locator("#mentalResposta").fill(str(q2 + 1))
            page.locator("#mentalForm button[type=submit]").click()
            page.wait_for_timeout(330)
            wfb = page.evaluate("""() => ({ cls: document.querySelector('.mental-feedback').className, fb: document.querySelector('.mental-feedback').innerText.trim(), conta: document.getElementById('contaMental').textContent.trim() })""")
            self.check("Eu › Treino mental: resposta errada mostra feedback com a conta resolvida",
                       "errado" in wfb["cls"] and str(q2) in wfb["fb"] and str(q2) in wfb["conta"], wfb)
            page.locator("#mentalProxima").click()
            page.wait_for_timeout(280)
            for k in range(3, 6):
                q = parse_conta(page.locator("#contaMental").inner_text())
                page.locator("#mentalResposta").fill(str(q))
                page.locator("#mentalForm button[type=submit]").click()
                page.wait_for_timeout(320)
                if k < 5:
                    page.locator("#mentalProxima").click()
                    page.wait_for_timeout(280)
            fin = page.evaluate("""() => ({ h2: document.querySelector('.ferramenta-caixa h2') ? document.querySelector('.ferramenta-caixa h2').textContent.trim() : '',
              foco: document.activeElement.id, hist: document.getElementById('mentalHistorico').textContent.trim(),
              stats: Storage.getMentalMathStats(), novo: !!document.getElementById('mentalNovo') })""")
            self.check("Eu › Treino mental: ao terminar as 5 contas mostra o placar (4 de 5), histórico e botão Novo treino",
                       fin["h2"] == "4 de 5 acertos" and fin["foco"] == "mentalNovo" and fin["novo"]
                       and fin["hist"].startswith("Histórico:") and fin["stats"]["total"] >= 5,
                       {"h2": fin["h2"], "foco": fin["foco"], "hist": fin["hist"], "stats": fin["stats"]})
            total_antes = fin["stats"]["total"]
            page.locator("#mentalNovo").click()
            page.wait_for_timeout(330)
            novo = page.evaluate("""() => ({ prog: document.querySelector('.conta-progresso').textContent.trim(), form: !!document.getElementById('mentalForm'), stats: Storage.getMentalMathStats() })""")
            self.check("Eu › Treino mental: Novo treino recomeça na Conta 1 de 5 sem apagar o histórico",
                       novo["prog"] == "Conta 1 de 5" and novo["form"] and novo["stats"]["total"] == total_antes, novo)
            page.locator("#mentalResposta").fill("abc")
            page.locator("#mentalForm button[type=submit]").click()
            page.wait_for_timeout(280)
            inv = page.evaluate("""() => ({ erro: document.getElementById('mentalErro').textContent.trim(), foco: document.activeElement.id, total: Storage.getMentalMathStats().total })""")
            self.check("Eu › Treino mental: entrada não inteira mostra erro, foca o campo e não conta como tentativa",
                       inv["erro"] == "Digite um número inteiro para conferir." and inv["foco"] == "mentalResposta" and inv["total"] == total_antes, inv)

            eu = {"materias": vis["materias"], "conquistas": vis["conquistas"], "ferramentas": [f[1] for f in vis["ferramentas"]],
                  "temaClaro": tl["theme"], "fonte": f20["fs"], "backup": d.suggested_filename, "meta": m10["goal"],
                  "mental": fin["h2"], "focoDeltaMin": round((exp["hours"] - t0["hours"]) * 60, 2)}
        finally:
            ctx.close()
        self.info("eu", eu)

    # ------------------------------------------------------------------ persistência, URLs, voltar, 404, jargão
    def run_persistence_jargon(self):
        print("\n== persistência, URLs diretas, voltar, 404 e jargão == ")
        persistence = {}
        urls = {}
        jargon = {}
        ctx, page = self.new_page(where="persist")
        try:
            seed = page.evaluate(r"""() => {
              const s = Storage.get();
              ['mathfund-0-1', 'linux-3-2'].forEach(id => { if (!s.done.includes(id)) s.done.push(id); });
              if (!s.labDone.includes('linux-terminal-interativo')) s.labDone.push('linux-terminal-interativo');
              s.xp = 77; s.hours = 1.5;
              const a = ForjaDados.AULAS_POR_ID['mathfund-0-1'];
              const ex0 = a.exercises[0];
              s.mistakes = (s.mistakes || []).filter(m => m && m.lesson !== 'mathfund-0-1');
              s.mistakes.push({ topic: 'mathfund-0-1', lesson: 'mathfund-0-1', track: 'mathfund', question: String(ex0[0]),
                answer: 'alternativa errada', correta: String(ex0[1]), explicacao: 'Explicação registrada para a revisão.',
                corrected: false, nextReview: Storage.addDaysISO(Storage.isoDay(), 3), redoCount: 0, tentativasErro: 1 });
              s.cards = Object.assign({}, s.cards, { 'flash:mathfund:0': { level: 1, due: Date.now() + 86400000, lastReviewed: Date.now() } });
              s.study = s.study && typeof s.study === 'object' ? s.study : {};
              s.study.lessonReviews = Object.assign({}, s.study.lessonReviews, {
                'linux-3-2': { lessonId: 'linux-3-2', title: 'Shell scripting', track: 'linux', level: 1,
                  nextReview: Storage.addDaysISO(Storage.isoDay(), 2), reviewedCount: 0 }
              });
              s.progress = s.progress && typeof s.progress === 'object' ? s.progress : {};
              s.progress.lessons = s.progress.lessons && typeof s.progress.lessons === 'object' ? s.progress.lessons : {};
              const entry = s.progress.lessons['mathfund-0-1'] && typeof s.progress.lessons['mathfund-0-1'] === 'object' ? s.progress.lessons['mathfund-0-1'] : {};
              entry.forja = { resultados: [{ i: 0, acerto: true }, { i: 1, acerto: true }], bestScore: 9, mastered: true };
              s.progress.lessons['mathfund-0-1'] = entry;
              s.settings = Object.assign({}, s.settings, { fontScale: 18 });
              s.theme = 'dark';
              const ok = Storage.save(s);
              const g = Storage.get();
              return { ok, done: g.done.filter(x => x === 'mathfund-0-1' || x === 'linux-3-2'), labDone: g.labDone.includes('linux-terminal-interativo'),
                mistakes: g.mistakes.length, cards: Object.keys(g.cards || {}), lessonReviews: Object.keys(g.study.lessonReviews || {}),
                forja: g.progress.lessons['mathfund-0-1'] && g.progress.lessons['mathfund-0-1'].forja, xp: g.xp, hours: g.hours };
            }""")
            self.check("persistência: semear progresso pela Storage.save (2 aulas, 1 lab, erro, cartão, revisão de aula, forja, xp, horas) grava sem erro",
                       seed["ok"] is True and len(seed["done"]) == 2 and seed["labDone"] and seed["mistakes"] == 1
                       and "flash:mathfund:0" in seed["cards"] and "linux-3-2" in seed["lessonReviews"]
                       and seed["forja"] and seed["forja"].get("bestScore") == 9 and seed["xp"] == 77 and seed["hours"] == 1.5, seed)
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            page.wait_for_selector("a.materia-link", timeout=8000)
            page.wait_for_timeout(300)
            kept = page.evaluate(r"""() => {
              const g = Storage.get();
              return { keys: Object.keys(Storage).length, raw: !!localStorage.getItem('forge.study.v10'), lastGood: !!localStorage.getItem('forge.study.v10.lastGood'),
                done: g.done.filter(x => x === 'mathfund-0-1' || x === 'linux-3-2'), labDone: g.labDone.includes('linux-terminal-interativo'),
                mistakes: g.mistakes.length, cards: Object.keys(g.cards || {}), lessonReviews: Object.keys(g.study.lessonReviews || {}),
                forja: g.progress.lessons['mathfund-0-1'] && g.progress.lessons['mathfund-0-1'].forja, xp: g.xp, hours: g.hours,
                homeProgress: Array.from(document.querySelectorAll('.materia-card')).length,
                fonte: document.documentElement.style.getPropertyValue('--fs') };
            }""")
            self.check("persistência: recarregar mantém done, labDone, mistakes, cards, lessonReviews, forja, xp, horas e o backup lastGood intactos",
                       kept["raw"] and kept["lastGood"] and len(kept["done"]) == 2 and kept["labDone"] and kept["mistakes"] == 1
                       and "flash:mathfund:0" in kept["cards"] and "linux-3-2" in kept["lessonReviews"]
                       and kept["forja"] and kept["forja"].get("bestScore") == 9 and kept["xp"] == 77 and kept["hours"] == 1.5
                       and kept["homeProgress"] == 13, kept)
            # roundtrip export -> mutação -> import
            rt = page.evaluate(r"""async () => {
              const raw = JSON.parse(localStorage.getItem('forge.study.v10'));
              const env = { version: 10, exportedAt: new Date().toISOString(), state: raw };
              const s = Storage.get();
              s.done = s.done.filter(x => x !== 'mathfund-0-1' && x !== 'linux-3-2');
              s.xp = 1; s.hours = 0; s.theme = 'light';
              s.labDone = []; s.mistakes = [];
              Storage.save(s);
              const before = { done: Storage.get().done.filter(x => x === 'mathfund-0-1' || x === 'linux-3-2'), xp: Storage.get().xp, theme: Storage.get().theme, labDone: Storage.get().labDone.length };
              await Storage.import(new File([JSON.stringify(env)], 'forge-backup.json', { type: 'application/json' }));
              const g = Storage.get();
              return { before, done: g.done.filter(x => x === 'mathfund-0-1' || x === 'linux-3-2'), xp: g.xp, hours: g.hours, theme: g.theme,
                labDone: g.labDone.includes('linux-terminal-interativo'), mistakes: g.mistakes.length,
                cards: Object.keys(g.cards || {}), lessonReviews: Object.keys(g.study.lessonReviews || {}),
                forja: g.progress.lessons['mathfund-0-1'] && g.progress.lessons['mathfund-0-1'].forja };
            }""")
            self.check("persistência: exportar e importar de volta restaura todo o estado (inclusive forja, cartões, revisões, lab e erros)",
                       rt["before"]["xp"] == 1 and rt["before"]["labDone"] == 0 and rt["before"]["done"] == []
                       and len(rt["done"]) == 2 and rt["xp"] == 77 and rt["hours"] == 1.5 and rt["theme"] == "dark"
                       and rt["labDone"] and rt["mistakes"] == 1 and "flash:mathfund:0" in rt["cards"]
                       and "linux-3-2" in rt["lessonReviews"] and rt["forja"] and rt["forja"].get("bestScore") == 9, rt)
            persistence = {"seed": seed, "reload": kept, "roundtrip": {"antes": rt["before"], "depois": {"xp": rt["xp"], "horas": rt["hours"], "lab": rt["labDone"], "erros": rt["mistakes"]}}}

            # ---- URLs diretas (carga completa) + reload
            exp_aula = page.evaluate("ForjaDados.AULAS_POR_ID['linux-3-2'].title")
            exp_lab = page.evaluate("ForjaDados.LABS_POR_ID['linux-terminal-interativo'].titulo")
            exp_cap = page.evaluate(r"""() => { const b = ForjaDados.summaryBookBySlug('mathfund', 'O_Algebrista'); const chs = b.chapters || [];
              const cap = chs.filter(c => c.kind !== 'overview')[0] || chs[0]; return { id: cap.id, label: ForjaDados.rotuloCapitulo(cap) }; }""")
            direct = [
                ("materia", "#/materia/networks", ".materia-cabecalho", "h1", "Redes de Computadores"),
                ("materia_aba", "#/materia/networks/aulas", "#listaCapitulos", "h1", "Redes de Computadores"),
                ("aula", "#/materia/linux/aula/linux-3-2", "#passoTitulo", "#passoTitulo", exp_aula),
                ("lab", "#/materia/linux/lab/linux-terminal-interativo", ".lab-cabecalho", "#passoTitulo", exp_lab),
                ("resumo", "#/materia/mathfund/resumo/O_Algebrista", "#leitorConteudo .leitor-md", "#passoTitulo", exp_cap["label"]),
                ("revisao", "#/revisao", ".revisao-barra", "h1", "Revisão espaçada"),
                ("eu", "#/eu", ".eu-materia", "h1", "Eu"),
                ("ferramenta", "#/eu/ferramenta/meta", "#metaForm", "#passoTitulo", "Meta semanal"),
            ]
            direct_res = {}
            for name, route, wait_sel, title_sel, exp_title in direct:
                self.goto(page, route, ms=380, wait_selector=wait_sel)
                if name == "resumo":
                    page.wait_for_selector("#leitorConteudo .md", timeout=9000)
                    page.wait_for_timeout(200)
                got = page.evaluate(r"""(sel) => { const el = document.querySelector(sel); const box = document.getElementById('leitorConteudo');
                  return { hash: location.hash, titulo: el ? el.innerText.trim() : '', leitorId: box ? box.getAttribute('data-leitor-id') : null,
                    leitorLen: box ? box.innerText.trim().length : 0, modoFoco: document.body.classList.contains('modo-foco') }; }""", title_sel)
                direct_res[name] = got
                ok = got["hash"] == route and got["titulo"] == exp_title
                if name == "resumo":
                    ok = ok and got["leitorId"] == exp_cap["id"] and got["leitorLen"] > 200
                if name in ("aula", "lab"):
                    ok = ok and got["modoFoco"] is True
                self.check("URL direta: %s (%s) renderiza a tela certa com título '%s'" % (name, route, exp_title),
                           ok, {"got": got, "esperado": exp_title, "cap": exp_cap})
            # reload completo em 4 rotas
            reload_res = {}
            for name, route, wait_sel, title_sel, exp_title in [direct[0], direct[2], direct[3], direct[4], direct[6]]:
                self.goto(page, route, ms=350, wait_selector=wait_sel)
                if name == "resumo":
                    page.wait_for_selector("#leitorConteudo .md", timeout=9000)
                page.reload(wait_until="domcontentloaded")
                page.wait_for_function("window.__forgeReady === true", timeout=90000)
                page.wait_for_selector(wait_sel, timeout=9000)
                if name == "resumo":
                    page.wait_for_selector("#leitorConteudo .md", timeout=9000)
                page.wait_for_timeout(300)
                got = page.evaluate(r"""(sel) => { const el = document.querySelector(sel); const box = document.getElementById('leitorConteudo');
                  return { hash: location.hash, titulo: el ? el.innerText.trim() : '', leitorId: box ? box.getAttribute('data-leitor-id') : null }; }""", title_sel)
                reload_res[name] = got
                self.check("reload direto: %s mantém URL, título '%s' e renderiza sem erro" % (name, exp_title),
                           got["hash"] == route and got["titulo"] == exp_title, got)
            # favoritar/abrir em nova aba o mesmo endereço direto
            pg2 = ctx.new_page()
            self.watch(pg2, "persist-fav")
            self.goto(pg2, "#/materia/networks/aulas", 350, "#listaCapitulos")
            fav = pg2.evaluate("() => ({ hash: location.hash, h1: document.querySelector('#conteudo h1').innerText.trim(), caps: document.querySelectorAll('details.capitulo').length })")
            pg2.close()
            self.check("URL direta em nova aba (favorito): #/materia/networks/aulas abre a mesma matéria com os 11 capítulos",
                       fav["hash"] == "#/materia/networks/aulas" and fav["h1"] == "Redes de Computadores" and fav["caps"] == 11, fav)

            # voltar do navegador
            self.hash_to(page, "#/eu", 350, ".eu-materia")
            self.hash_to(page, "#/revisao", 350, ".revisao-barra")
            page.go_back()
            page.wait_for_function("() => location.hash === '#/eu' && !!document.querySelector('.eu-materia')", timeout=8000)
            page.wait_for_timeout(260)
            back = page.evaluate("() => ({ hash: location.hash, eu: document.querySelectorAll('.eu-materia').length, h1: document.querySelector('#conteudo h1').innerText.trim() })")
            self.check("voltar do navegador: de #/revisao retorna para #/eu e renderiza a tela Eu", back["hash"] == "#/eu" and back["eu"] == 13 and back["h1"] == "Eu", back)

            # 404s
            nf_res = {}
            for route in ["#/materia/nao-existe", "#/materia/mathfund/aula/inexistente", "#/materia/linux/aula/mathfund-0-1", "#/lab"]:
                self.hash_to(page, route, 280, ".nao-encontrado")
                got = page.evaluate("""() => ({ h1: document.querySelector('#conteudo h1').innerText.trim(),
                  msg: document.querySelector('.nao-encontrado p:not(.sobrescrito)').innerText.trim(),
                  inicio: Array.from(document.querySelectorAll('.nao-encontrado a')).some(a => a.getAttribute('href') === '#/' && /Ir para o in[ií]cio/.test(a.innerText)),
                  nav: Array.from(new Set(Array.from(document.querySelectorAll('[data-nav][aria-current="page"]')).map(a => a.getAttribute('data-nav')))).sort() })""")
                nf_res[route] = got
                self.check("404: %s mostra 'Não encontramos este conteúdo', explica e oferece 'Ir para o início'" % route,
                           got["h1"] == "Não encontramos este conteúdo" and len(got["msg"]) > 10 and got["inicio"] and got["nav"] == ["inicio"], got)
            urls = {"diretas": direct_res, "reload": reload_res, "favorito": fav, "voltar": back, "naoEncontrado": nf_res}

            # ---- jargão e acentos
            excl = ["script", "style", ".sr-only", "[aria-hidden='true']", "code", "pre", ".md", ".leitor-md", ".katex", "kbd"]
            routes_jargon = [("home", "#/", "a.materia-link")]
            for k in TRACK_ORDER:
                routes_jargon.append(("materia_" + k, "#/materia/" + k, ".materia-cabecalho"))
            for tab in ["labs", "exercicios", "resumos", "projetos"]:
                routes_jargon.append(("mathfund_" + tab, "#/materia/mathfund/" + tab, ".aba-conteudo"))
            routes_jargon += [
                ("resumo", "#/materia/mathfund/resumo/O_Algebrista/cap05", "#leitorConteudo .leitor-md"),
                ("aula_ideia", "#/materia/mathfund/aula/mathfund-0-1", "#passoTitulo"),
                ("aula_codigo", "#/materia/linux/aula/linux-3-2", "#passoTitulo"),
                ("lab", "#/materia/linux/lab/linux-terminal-interativo", ".lab-cabecalho"),
                ("revisao", "#/revisao", ".pagina-topo"),
                ("eu", "#/eu", "#conteudo h1"),
                ("foco", "#/eu/ferramenta/foco", "#focoForm"),
                ("meta", "#/eu/ferramenta/meta", "#metaForm"),
                ("mental", "#/eu/ferramenta/mental", "#contaMental"),
                ("404", "#/materia/nao-existe", ".nao-encontrado"),
            ]
            hits = []
            accent_hits = []
            scanned = 0

            def scan_text(route_name, txts, overlay_txt=None):
                nonlocal scanned
                scanned += 1
                txt = txts.get("chrome") or ""
                if not txt.strip():
                    hits.append({"route": route_name, "label": "vazio", "match": ""})
                    return
                for label, pat in JARGON_PATTERNS:
                    m = re.search(pat, txt)
                    if m:
                        s = max(0, m.start() - 45); e = min(len(txt), m.end() + 45)
                        hits.append({"route": route_name, "label": label, "match": m.group(0), "ctx": norm(txt[s:e])})
                for label, pat in ACCENT_PATTERNS:
                    m = re.search(pat, txt)
                    if m:
                        s = max(0, m.start() - 45); e = min(len(txt), m.end() + 45)
                        accent_hits.append({"route": route_name, "label": label, "word": m.group(0), "ctx": norm(txt[s:e])})
                if overlay_txt is not None:
                    for label, pat in JARGON_PATTERNS:
                        m = re.search(pat, overlay_txt)
                        if m:
                            hits.append({"route": route_name + ":busca", "label": label, "match": m.group(0)})
                    for label, pat in ACCENT_PATTERNS:
                        m = re.search(pat, overlay_txt)
                        if m:
                            accent_hits.append({"route": route_name + ":busca", "label": label, "word": m.group(0)})

            for name, route, sel in routes_jargon:
                self.hash_to(page, route, 240)
                try:
                    page.wait_for_selector(sel, timeout=5000)
                except Exception:
                    pass
                if name == "resumo":
                    try:
                        page.wait_for_selector("#leitorConteudo .md", timeout=7000)
                    except Exception:
                        pass
                page.wait_for_timeout(120)
                scan_text(name, page.evaluate(TEXT_JS, excl))
            # estado de exercício (opções + dica) e busca aberta
            self.hash_to(page, "#/materia/mathfund/aula/mathfund-0-1", 300, "#passoTitulo")
            for _ in range(6):
                if page.locator(".opcoes").count():
                    break
                page.locator("#proximoPasso").click()
                page.wait_for_timeout(140)
            if page.locator("#btnDica").count():
                page.locator("#btnDica").click()
                page.wait_for_timeout(180)
            scan_text("aula_exercicio", page.evaluate(TEXT_JS, excl))
            self.hash_to(page, "#/", 320, "#homeBusca")
            page.locator("#homeBusca").click()
            page.wait_for_timeout(160)
            page.locator("#buscaInput").fill("matriz")
            page.wait_for_timeout(260)
            overlay_txt = page.evaluate("() => document.getElementById('buscaOverlay').innerText || ''")
            scan_text("home_busca", page.evaluate(TEXT_JS, excl), overlay_txt=overlay_txt)
            page.keyboard.press("Escape")
            page.wait_for_timeout(160)
            self.check("jargão/código interno/inglês desnecessário: 0 ocorrências em %d estados (lista completa de padrões)" % scanned,
                       hits == [], hits[:6])
            self.check("pt-BR com acento: 0 palavras sem acento obrigatório nos títulos, botões, abas e textos de interface (%d estados)" % scanned,
                       accent_hits == [], accent_hits[:6])
            jargon = {"routes": scanned, "hits": hits[:10], "accentHits": accent_hits[:10]}
        finally:
            ctx.close()
        self.info("persistence", persistence)
        self.info("urls", urls)
        self.info("jargon", jargon)

    # ------------------------------------------------------------------ SW / offline
    def run_sw_offline(self):
        print("\n== Service Worker novo, cache e offline ==")
        if not re.match(r"^https?://", self.site):
            self.check("SW/offline: prova exige http(s)", False, self.site)
            return
        sw = {"expected": "forge-v142"}
        expected = "forge-v142"
        ctx, page = self.new_page(where="sw")
        try:
            r = page.request.get(self.site + "/sw.js?cb=" + str(int(time.time())))
            served_text = r.text() if r.ok else ""
            mver = re.search(r'VERSION\s*=\s*"([^"]+)"', served_text)
            served = mver.group(1) if mver else ("HTTP %s" % r.status)
            sw["served"] = served
            self.check("SW: sw.js servido é a versão nova forge-v142 (sem CSS/JS antigos no shell)", served == expected, served)
            self.check("SW: shell servido inclui css/forja.css, js/forja.js, js/forja-dados.js, index.html, katex e não inclui reorg/app antigos",
                       r.ok and all(x in served_text for x in ["./css/forja.css", "./js/forja.js", "./js/forja-dados.js", "./index.html", "./vendor/katex/katex.min.js"])
                       and "reorg.js" not in served_text and "forge-reorg.css" not in served_text and "js/app.js" not in served_text,
                       {"status": r.status, "len": len(served_text)})
            # aguarda SW ativo + cache completo
            info = {}
            for _ in range(50):
                info = page.evaluate(r"""async () => {
                  if (!('serviceWorker' in navigator)) return { supported: false };
                  const reg = await navigator.serviceWorker.ready;
                  const out = { supported: true, active: reg.active ? reg.active.state : null, controller: !!navigator.serviceWorker.controller, caches: {} };
                  for (const n of await caches.keys()) {
                    const c = await caches.open(n);
                    const urls = (await c.keys()).map(k => k.url);
                    out.caches[n] = {
                      count: urls.length,
                      hasIndex: urls.some(u => /index\.html$/.test(u)),
                      hasCss: urls.some(u => u.includes('css/forja.css')),
                      hasJs: urls.some(u => u.includes('js/forja.js')),
                      hasDados: urls.some(u => u.includes('js/forja-dados.js')),
                      hasKatex: urls.some(u => u.includes('katex.min.js')),
                      md: urls.filter(u => u.endsWith('.md')).length,
                      hasOld: urls.some(u => u.includes('js/reorg.js') || u.includes('css/forge-reorg.css') || u.includes('js/app.js'))
                    };
                  }
                  return out;
                }""")
                root = info["caches"].get(expected + "-cache") or {}
                if info.get("active") == "activated" and root.get("hasIndex") and root.get("hasCss") and root.get("hasJs") and root.get("hasDados"):
                    break
                page.wait_for_timeout(400)
            root = info.get("caches", {}).get(expected + "-cache") or {}
            sw["registration"] = {"active": info.get("active"), "controller": info.get("controller")}
            sw["cache"] = {expected + "-cache": root}
            self.check("SW: registrado e cache forge-v142-cache contém index, css/forja.css, js/forja.js, js/forja-dados.js, katex e os 233 resumos .md (sem arquivos antigos)",
                       info.get("active") == "activated" and root.get("hasIndex") and root.get("hasCss") and root.get("hasJs")
                       and root.get("hasDados") and root.get("hasKatex") and root.get("md") == 233 and root.get("hasOld") is False
                       and root.get("count", 0) >= 280, root)
            # cache antigo + unregister + reload -> activate apaga
            page.evaluate(r"""async () => {
              const c = await caches.open('forge-v140-cache');
              await c.put(new Request('./__fake_old_cache__'), new Response('old'));
              const reg = await navigator.serviceWorker.getRegistration();
              if (reg) await reg.unregister();
            }""")
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("window.__forgeReady === true", timeout=90000)
            removed = False
            keys = []
            ctrl = False
            for _ in range(45):
                st = page.evaluate(r"""async () => ({ keys: await caches.keys(), ctrl: !!navigator.serviceWorker.controller })""")
                keys = st["keys"]; ctrl = st["ctrl"]
                if "forge-v140-cache" not in keys and (expected + "-cache") in keys and ctrl:
                    removed = True
                    break
                page.wait_for_timeout(350)
            sw["oldCacheRemoved"] = removed
            self.check("SW: ao ativar nova versão, cache antigo forge-v140-cache é removido, forge-v142-cache permanece e controla a página",
                       removed and "forge-v140-cache" not in keys and (expected + "-cache") in keys and ctrl, {"keys": keys, "ctrl": ctrl})
            # semeia progresso e testa offline
            page.evaluate(r"""() => {
              const s = Storage.get();
              if (!s.done.includes('mathfund-0-1')) s.done.push('mathfund-0-1');
              s.xp = 77;
              Storage.save(s);
            }""")
            page.wait_for_timeout(350)
            ctx.set_offline(True)
            page.reload(wait_until="domcontentloaded", timeout=60000)
            page.wait_for_function("window.__forgeReady === true", timeout=60000)
            page.wait_for_selector(".materia-card", timeout=9000)
            page.wait_for_timeout(500)
            off = page.evaluate(r"""() => ({
              hash: location.hash,
              cards: document.querySelectorAll('.materia-card').length,
              cont: document.getElementById('continuarBtn') ? document.getElementById('continuarBtn').innerText.trim() : '',
              done: Storage.get().done.includes('mathfund-0-1'),
              xp: Number(Storage.get().xp) || 0,
              lastGood: !!localStorage.getItem('forge.study.v10.lastGood'),
              overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
              bg: getComputedStyle(document.body).backgroundColor
            })""")
            self.check("offline: recarregar a home pelo SW mantém 13 matérias, progresso (aula concluída + 77 xp), lastGood, sem overflow e com Continuar visível",
                       off["cards"] == 13 and off["done"] is True and off["xp"] == 77 and off["lastGood"]
                       and off["overflow"] <= 1 and len(off["cont"]) > 2, off)
            # offline aula com KaTeX
            page.evaluate("() => { location.hash = '#/materia/mathfund/aula/mathfund-0-1'; }")
            page.wait_for_selector("#passoTitulo", timeout=9000)
            page.wait_for_timeout(550)
            off_aula = page.evaluate(r"""() => ({ passo: document.querySelector('.foco-passo').textContent.trim(),
              katex: document.querySelectorAll('.katex').length, katexErr: document.querySelectorAll('.katex-error').length,
              titulo: document.querySelector('#passoTitulo').textContent.trim() })""")
            self.check("offline: aula imersiva (mathfund-0-1) abre com KaTeX renderizado e sem erro de fórmula",
                       off_aula["passo"] == "Passo 1 de 14" and off_aula["katex"] > 0 and off_aula["katexErr"] == 0, off_aula)
            # offline resumo cap05
            page.evaluate("() => { location.hash = '#/materia/mathfund/resumo/O_Algebrista/cap05'; }")
            page.wait_for_selector("#leitorConteudo .leitor-md", timeout=9000)
            page.wait_for_timeout(300)
            off_res = page.evaluate(r"""() => { const b = document.getElementById('leitorConteudo'); return { id: b.getAttribute('data-leitor-id'),
              len: b.innerText.trim().length, h2: document.querySelector('#passoTitulo').innerText.trim(),
              metaAntiga: /(Tema mapeado:|Fonte estruturada:|Gerado em:|Reescrita autoral:)/.test(b.innerText || '') }; }""")
            self.check("offline: resumo cap05 carrega do cache do SW (>200 caracteres, id correto, sem metadados antigos)",
                       str(off_res["id"]).endswith("cap05") and off_res["len"] > 200 and off_res["metaAntiga"] is False, off_res)
            # recurso inexistente offline -> 504 (não devolve HTML)
            miss = page.evaluate(r"""async () => { try { const r = await fetch('js/nao-existe-offline-probe.js'); const t = await r.text();
              return { status: r.status, len: t.length, comecaHtml: /^\s*<!doctype|<html/i.test(t) }; } catch (e) { return { status: 'ERR', msg: String(e) }; } }""")
            self.check("offline: recurso JS inexistente responde 504 (ou erro de rede), nunca HTML da aplicação",
                       miss.get("status") == 504 and not miss.get("comecaHtml") or miss.get("status") == "ERR", miss)
            ctx.set_offline(False)
            sw["offline"] = {"home": off, "aula": off_aula, "resumo": off_res, "missing": miss}
        finally:
            ctx.close()
        sw_errs = [e for e in self.console_errors if e["where"] == "sw"]
        sw["consoleErrors"] = sw_errs[:8]
        self.console_errors = [e for e in self.console_errors if e["where"] != "sw"]
        self.info("sw", sw)

    # ------------------------------------------------------------------ a11y, responsivo e estilo
    def run_a11y_responsive_style(self):
        print("\n== axe AA, overflow 1360/375, alvos 44px e estilo ==")
        self.axe_path = find_axe(self.args.axe)
        self.axe_src = Path(self.axe_path).read_text(encoding="utf-8")
        CORE = [
            ("home", "#/", ".materia-card"),
            ("materia_aulas", "#/materia/mathfund/aulas", ".materia-cabecalho"),
            ("materia_labs", "#/materia/mathfund/labs", ".aba-conteudo"),
            ("materia_exercicios", "#/materia/mathfund/exercicios", ".aba-conteudo"),
            ("materia_resumos", "#/materia/mathfund/resumos", ".aba-conteudo"),
            ("materia_projetos", "#/materia/mathfund/projetos", ".aba-conteudo"),
            ("resumo", "#/materia/mathfund/resumo/O_Algebrista/cap05", "#leitorConteudo .leitor-md"),
            ("aula_ideia", "#/materia/mathfund/aula/mathfund-0-1", "#passoTitulo"),
            ("lab", "#/materia/linux/lab/linux-terminal-interativo", ".lab-cabecalho"),
            ("revisao_vazia", "#/revisao", ".vazio"),
            ("eu", "#/eu", ".eu-materia"),
            ("foco_form", "#/eu/ferramenta/foco", "#focoForm"),
            ("meta", "#/eu/ferramenta/meta", "#metaForm"),
            ("mental", "#/eu/ferramenta/mental", "#contaMental"),
            ("nao_encontrado", "#/nao-existe", ".nao-encontrado"),
        ]
        axe_states = {}
        violations = []
        ov_map = {}
        target_bad = {}
        style_agg = {"badGrad": [], "badGlass": [], "emoji": [], "legacyBlue": []}

        def style_add(tag, res):
            for k in style_agg:
                for item in res.get(k, []):
                    v = f"{tag}:{item}"
                    if v not in style_agg[k] and len(style_agg[k]) < 60:
                        style_agg[k].append(v)

        def audit(page, theme, vname, name):
            key = f"{theme}-{vname}-{name}"
            vs = self.axe_run(page)
            axe_states[key] = len(vs)
            if vs:
                violations.extend([dict(v, key=key) for v in vs])
                print("  AXE [%s] %s :: %s" % (key, len(vs), vs[:1]))
            ov = page.evaluate(OVERFLOW_JS)
            ov_map[key] = {"sw": ov["sw"], "cw": ov["cw"], "over": ov["over"]}
            if vname == "mobile":
                tg = page.evaluate(TARGETS_JS)
                if tg:
                    target_bad[key] = tg[:8]
                if name == "busca":
                    ot = page.evaluate(OVERLAY_TARGETS_JS)
                    if ot:
                        target_bad[key + ":overlay"] = ot[:8]
            style_add(key, page.evaluate(STYLE_AUDIT_JS))

        for theme in ("dark", "light"):
            for vw, vh, vname in ((1360, 900, "desktop"), (375, 812, "mobile")):
                ctx, pg = self.new_page(viewport=(vw, vh), where=f"axe-{theme}-{vname}")
                try:
                    pg.evaluate("(th) => { Storage.setTheme(th); }", theme)
                    pg.reload(wait_until="domcontentloaded")
                    pg.wait_for_function("window.__forgeReady === true", timeout=90000)
                    pg.wait_for_selector(".materia-card", timeout=9000)
                    pg.wait_for_timeout(320)
                    # temas de base
                    for name, route, sel in CORE:
                        self.hash_to(pg, route, 300)
                        try:
                            pg.wait_for_selector(sel, timeout=7000)
                        except Exception:
                            pass
                        if name == "resumo":
                            try:
                                pg.wait_for_selector("#leitorConteudo .leitor-md", timeout=9000)
                            except Exception:
                                pass
                            pg.wait_for_timeout(160)
                        pg.wait_for_timeout(80)
                        audit(pg, theme, vname, name)
                    # todas as 13 matérias no desktop (claro/escuro)
                    if vname == "desktop":
                        for k in TRACK_ORDER:
                            if k == "mathfund":
                                continue
                            self.hash_to(pg, "#/materia/" + k, 280)
                            pg.wait_for_selector(".materia-cabecalho", timeout=6000)
                            pg.wait_for_timeout(70)
                            audit(pg, theme, vname, "materia_" + k)
                    # busca aberta
                    self.hash_to(pg, "#/", 300, "#homeBusca")
                    pg.locator("#homeBusca").click()
                    pg.wait_for_selector("#buscaOverlay:not([hidden])", timeout=4000)
                    pg.locator("#buscaInput").fill("matriz")
                    pg.wait_for_timeout(300)
                    audit(pg, theme, vname, "busca")
                    pg.keyboard.press("Escape")
                    pg.wait_for_timeout(160)
                    # exercício com dica 2 e feedback errado
                    self.hash_to(pg, "#/materia/mathfund/aula/mathfund-0-1", 300, "#passoTitulo")
                    for _ in range(8):
                        if pg.locator(".opcoes").count():
                            break
                        pg.locator("#proximoPasso").click()
                        pg.wait_for_timeout(150)
                    pg.wait_for_selector(".opcoes", timeout=6000)
                    if pg.locator("#btnDica").count():
                        pg.locator("#btnDica").click()
                        pg.wait_for_timeout(130)
                    if pg.locator("#btnDica").count():
                        pg.locator("#btnDica").click()
                        pg.wait_for_timeout(130)
                    pg.wait_for_selector("#dica-2", timeout=4000)
                    audit(pg, theme, vname, "exercicio_dica2")
                    # sessão nova (sem dicas) para auditar o feedback de resposta errada
                    pg.evaluate(r"""() => {
                      const s = Storage.get();
                      const e = s.progress && s.progress.lessons && s.progress.lessons['mathfund-0-1'];
                      if (e && e.forja) { delete e.forja.sessao; Storage.save(s); }
                    }""")
                    pg.reload(wait_until="domcontentloaded")
                    pg.wait_for_function("window.__forgeReady === true", timeout=90000)
                    pg.wait_for_selector("#passoTitulo", timeout=8000)
                    for _ in range(8):
                        if pg.locator(".opcoes").count():
                            break
                        pg.locator("#proximoPasso").click()
                        pg.wait_for_timeout(150)
                    pg.wait_for_selector(".opcoes", timeout=6000)
                    ex0 = pg.evaluate("String(ForjaDados.AULAS_POR_ID['mathfund-0-1'].exercises[0][1])")
                    pg.evaluate(r"""(ok) => { const b = Array.from(document.querySelectorAll('.opcao')).find(x => x.getAttribute('data-texto') !== ok && !x.disabled); if (b) b.click(); }""", ex0)
                    pg.wait_for_timeout(80)
                    pg.locator("#confirmarResposta").click()
                    pg.wait_for_selector("#feedbackExercicio.feedback-errado", timeout=6000)
                    pg.wait_for_timeout(200)
                    audit(pg, theme, vname, "exercicio_feedback")
                    # conclusão (sessão semeada no último passo; aula marcada para habilitar cartões)
                    pg.evaluate(r"""() => {
                      const s = Storage.get(); const a = ForjaDados.AULAS_POR_ID['mathfund-0-1'];
                      if (!s.done.includes(a.id)) s.done.push(a.id);
                      const passos = ForjaDados.montarPassosAula(a);
                      s.progress = s.progress && typeof s.progress === 'object' ? s.progress : {};
                      s.progress.lessons = s.progress.lessons && typeof s.progress.lessons === 'object' ? s.progress.lessons : {};
                      const entry = s.progress.lessons[a.id] && typeof s.progress.lessons[a.id] === 'object' ? s.progress.lessons[a.id] : {};
                      const f = entry.forja && typeof entry.forja === 'object' ? entry.forja : {};
                      const iso = new Date().toISOString();
                      const respostas = a.exercises.map(e => String(e[1]));
                      f.sessao = { passo: passos.length - 1, respostas, dicas: a.exercises.map(() => 0), iniciadaEm: iso, atualizadaEm: iso, concluida: false, concluidaEm: null };
                      entry.forja = f; s.progress.lessons[a.id] = entry; Storage.save(s);
                    }""")
                    pg.reload(wait_until="domcontentloaded")
                    pg.wait_for_function("window.__forgeReady === true", timeout=90000)
                    pg.wait_for_selector(".conclusao", timeout=8000)
                    pg.wait_for_timeout(240)
                    audit(pg, theme, vname, "conclusao")
                    # revisão com item revelado
                    self.hash_to(pg, "#/revisao", 300, ".rev-card")
                    pg.locator("#revelarResposta").click()
                    pg.wait_for_selector("#revResposta", timeout=5000)
                    pg.wait_for_timeout(200)
                    audit(pg, theme, vname, "revisao_revelada")
                    # lab na conclusão
                    lab_id = pg.evaluate("ForjaDados.LABS_POR_TRILHA['linux'][0].id")
                    nsteps = pg.evaluate("ForjaDados.LABS_POR_TRILHA['linux'][0].steps.length")
                    pg.evaluate("(a) => { localStorage.setItem('forge.forja.lab.' + a[0], JSON.stringify({ passo: a[1] })); }", [lab_id, nsteps])
                    self.hash_to(pg, "#/materia/linux/lab/" + lab_id, 320, "#labConclusaoTitulo")
                    audit(pg, theme, vname, "lab_conclusao")
                    # foco ativo
                    self.hash_to(pg, "#/eu/ferramenta/foco", 300, "#focoForm")
                    pg.locator("#iniciarFoco").click()
                    pg.wait_for_selector("#focoRelogio", timeout=5000)
                    pg.wait_for_timeout(220)
                    audit(pg, theme, vname, "foco_ativo")
                    # treino mental com feedback
                    self.hash_to(pg, "#/eu/ferramenta/mental", 300, "#contaMental")
                    pg.locator("#mentalResposta").fill("0")
                    pg.locator("#mentalForm button[type=submit]").click()
                    pg.wait_for_selector(".mental-feedback", timeout=5000)
                    pg.wait_for_timeout(220)
                    audit(pg, theme, vname, "mental_feedback")
                finally:
                    ctx.close()

        runs = len(axe_states)
        self.check("axe-core WCAG 2.2 AA: 0 violações em %d estados (6 telas + abas + estados de erro/conclusão/revisão/busca/ferramentas; claro/escuro × 1360/375)" % runs,
                   runs >= 100 and not violations, {"runs": runs, "violations": violations[:4]})
        bad_ov = {k: (v["sw"], v["cw"], v["over"][:2]) for k, v in ov_map.items() if v["sw"] > v["cw"] + 1}
        self.check("overflow horizontal: 0 casos em 1360px e 375px nos %d estados auditados" % len(ov_map), not bad_ov, list(bad_ov.items())[:4])
        self.check("alvos de toque ≥44px a 375px: 0 alvos pequenos em conteúdo, abas, botões, topo, rodapé e overlay de busca",
                   not target_bad, list(target_bad.items())[:4])
        self.data["responsive"] = {
            "overflow": {k: v for k, v in list(ov_map.items())[:140]},
            "overflowBad": bad_ov,
            "targets": target_bad,
            "axe": {"runs": runs, "totalViolations": len(violations), "violations": violations[:12], "states": axe_states},
        }
        self.data["style"] = {k: v[:12] for k, v in style_agg.items()}
        self.check("visual: 0 gradientes, 0 glass/glow, 0 emoji-ícone e 0 azul legado nos %d estados (claro/escuro × 1360/375)" % runs,
                   all(len(v) == 0 for v in style_agg.values()), {k: v[:4] for k, v in style_agg.items() if v})

        # ---- varredura 375px: 13 matérias × 5 abas
        tab_over = []
        ctx_t, pg_t = self.new_page(viewport=(375, 812), where="overflow-tabs")
        try:
            for k in TRACK_ORDER:
                for tab in TABS:
                    route = f"#/materia/{k}/{tab}"
                    pg_t.evaluate("(h) => { location.hash = h; }", route)
                    pg_t.wait_for_function("(t) => { const el = document.querySelector('.aba-conteudo'); return location.hash.indexOf('/' + t) !== -1 && el && el.getAttribute('data-aba') === t; }", arg=tab, timeout=5000)
                    pg_t.wait_for_timeout(45)
                    ov = pg_t.evaluate(OVERFLOW_JS)
                    if ov["sw"] > ov["cw"] + 1:
                        tab_over.append([k, tab, ov["sw"], ov["cw"], ov["over"][:2]])
        finally:
            ctx_t.close()
        self.check("375px: zero overflow horizontal nas 65 páginas de matéria (13 matérias × 5 abas)", not tab_over, tab_over[:5])
        self.data["responsive"]["overflowTabs375"] = {"pages": 65, "bad": tab_over}
        print("  axe estados:", runs, "| axe violações:", len(violations), "| overflow:", len(bad_ov), "| alvos:", len(target_bad), "| abas 375:", len(tab_over))

    # ------------------------------------------------------------------ launch / close / finish
    def launch(self):
        self.chrome = find_chrome(self.args.chrome)
        self.pw = sync_playwright().start()
        kwargs = {"headless": True, "args": ["--disable-dev-shm-usage"]}
        if self.chrome:
            kwargs["executable_path"] = self.chrome
        self.browser = self.pw.chromium.launch(**kwargs)
        self.data["chrome"] = self.chrome or "playwright-chromium"

    def close(self):
        try:
            if self.browser:
                self.browser.close()
        finally:
            if self.pw:
                self.pw.stop()

    def finish(self):
        print("\n== fechamento ==")
        self.check("console limpo: zero erros JS/rede em todas as telas e provas", len(self.console_errors) == 0, self.console_errors[:6])
        self.data["consoleErrors"] = self.console_errors[:40]
        self.data["consoleIgnored"] = self.console_ignored[:20]
        passed = sum(1 for c in self.checks if c["ok"])
        failed = [c for c in self.checks if not c["ok"]]
        self.data["summary"] = {"passed": passed, "failed": len(failed), "total": len(self.checks)}
        self.data["failed"] = [c["name"] for c in failed]
        self.json_path.write_text(json.dumps(self.data, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"\nRESULTADO {self.data['label']}: {passed}/{len(self.checks)} checagens passaram; {len(failed)} falharam.")
        if failed:
            print("FALHAS:", [c["name"] for c in failed][:20])
        print("JSON:", self.json_path)
        return 0 if not failed else 1


def main():
    ap = argparse.ArgumentParser(description="Prova da Reconstrução Total do Front do Forge")
    ap.add_argument("--base", default=DEFAULT_BASE)
    ap.add_argument("--label", default="local")
    ap.add_argument("--out", default="docs/premium-proof/reconstrucao")
    ap.add_argument("--json", default=None)
    ap.add_argument("--axe", default=None)
    ap.add_argument("--chrome", default=None)
    ap.add_argument("--only", default="", help="lista separada por vírgula de etapas para depuração (vazio = todas)")
    args = ap.parse_args()
    if not args.json:
        args.json = f"docs/premium-proof/reconstrucao/prova-{args.label}.json"
    proof = Proof(args)
    proof.launch()
    steps = [
        ("static", proof.static_checks),
        ("home", proof.run_data_home_search),
        ("isolation", proof.run_isolation),
        ("clicks", proof.run_clicks_lesson),
        ("bulk", proof.run_all_lessons_labs),
        ("labrev", proof.run_lab_review),
        ("eu", proof.run_eu),
        ("persist", proof.run_persistence_jargon),
        ("a11y", proof.run_a11y_responsive_style),
        ("sw", proof.run_sw_offline),
    ]
    only = [x.strip() for x in args.only.split(",") if x.strip()]
    try:
        for name, fn in steps:
            if not only or name in only:
                fn()
    finally:
        proof.close()
    return proof.finish()


if __name__ == "__main__":
    sys.exit(main())
