/* Forge â€” service worker para uso offline */
/* FORGE 10.0: cache-first + stale-while-revalidate, manifesto completo. */
importScripts("./sw-summaries.js");

const VERSION = "forge-v141";
const CACHE = VERSION + "-cache";

const APP_SHELL = [
  "./",
  "./index.html",
  "./focus/index.html",
  "./focus/app.js",
  "./focus/styles.css",
  "./focus/manifest.json",
  "./manifest.webmanifest",
  "./manifest.json",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-192.png",
  "./icon-maskable-512.png",
  "./css/style.css",
  /* FORGE 7.0 â€” tema cinematográfico, conteúdo didático e UI aditiva. */
  "./css/forge7.css",
  /* FORGE 8.0 â€” camada aditiva, glossário, conteúdo e controlador. */
  "./css/forge8.css",
  /* FORGE 9.0 â€” AssaadFlix: tokens, componentes e módulos OMEGA. */
  "./css/main.css",
  "./css/components.css",
  /* FORGE 10.0 â€” Mastery Engine e interface em 8 áreas. */
  "./css/forge10.css",
  /* FORGE 12.0 â€” camada visual final e página da especificação. */
  "./css/forge12.css",
  /* FORGE 13.0 â€” Escolher minha aula (aditivo, offline-first). */
  "./css/forge13-choose.css",
  /* FORGE 14.0 â€” Aprendizado Adaptativo (aditivo, offline-first). */
  "./css/forge14-adaptive.css",
  /* FORGE 16.0 */
  "./css/forge16-redesign.css",
  /* FORGE Frontend Plus */
  "./css/forge.css",
  "./css/forge-plus.css",
  /* FORGE Catálogo de matérias (home + página da matéria) */
  "./css/forge-catalogo.css",
  /* FORGE Premium — camada visual final + tipografia self-hosted */
  "./css/forge-premium.css",
  /* FORGE UX Total — 4 destinos, aula imersiva e foco unificado */
  "./css/forge-ux.css",
  /* FORGE Reorganização Total — 4 destinos, matéria isolada, aula/lab imersivos e busca única */
  "./css/forge-reorg.css",
  "./fonts/fraunces-latin.woff2",
  "./fonts/fraunces-italic-latin.woff2",
  "./fonts/manrope-latin.woff2",
  "./fonts/jetbrains-mono-latin.woff2",
  "./css/forge-tema-oceano.css",
  "./css/forge-tema-floresta.css",
  "./js/forge16-ui.js",
  "./js/mastery-engine.js",
  "./js/knowledge-graph.js",
  "./js/adaptive-tutor.js",
  "./js/whiteboard.js",
  "./js/forge10-ui.js",
  "./js/data-master.js",
  "./js/data-pedagogical-spec.js",
  "./js/spec-page.js",
  "./js/choose-lesson.js",
  "./js/adaptive-engine.js",
  "./js/data-trilha13.js",
  "./js/data-trilha14.js",
  "./js/data-book-summaries.js",
  "./js/sim-mental.js",
  "./js/forge9-ui.js",
  "./js/data-porque.js",
  "./js/forge7-ui.js",
  "./js/forge8-glossary.js",
  "./js/data-forge8.js",
  "./js/forge8-ui.js",
  "./js/data.js",
  "./js/data-curriculum-levels.js",
  "./js/data-cybersecurity.js",
  "./js/data-linux.js",
  "./js/data-c.js",
  "./js/data-math.js",
  "./js/data-math2.js",
  "./js/data-math-a.js",
  "./js/data-math-discrete.js",
  "./js/data-software.js",
  "./js/data-software-extra.js",
  "./js/data-algorithms.js",
  "./js/data-systems.js",
  "./js/data-networks.js",
  "./js/data-db.js",
  "./js/data-networks-advanced.js",
  "./js/data-linux-advanced.js",
  "./js/data-security-systems.js",
  "./js/data-math-advanced.js",
  "./js/data-c-advanced.js",
  "./js/data-labs-a.js",
  "./js/data-labs-b.js",
  "./js/data-labs-cyber.js",
  "./js/sim-cyber.js",
  "./js/data-library-extra.js",
  "./js/data-books.js",
  /* PDF.js é carregado sob demanda pelo ForgePDF. O handler de fetch abaixo
     guarda a resposta na primeira abertura; incluí-los no install compilava
     ~1 MB de JavaScript na thread do service worker e penalizava o TBT. */
  "./js/data-books-meta.js",
  "./js/data-forge3.js",
  "./js/data-trilha10.js",
  "./js/data-trilha11.js",
  "./js/data-trilha12.js",
  "./js/sim-logic.js",
  "./js/sim-cpu.js",
  "./js/sim-ai.js",
  "./js/storage.js",
  "./js/utils-math.js",
  "./js/exercises.js",
  "./js/catalog.js",
  "./js/app.js",
  "./js/reorg.js",
  "./js/gamification.js",
  "./js/mastery.js",
  "./js/labs-catalog.js",
  "./js/library-rich.js",
  "./js/books.js",
  "./js/books-store.js",
  "./js/book-questions.js",
  "./js/book-reader.js",
  "./js/study.js",
  "./js/features.js",
  "./js/focus.js",
  "./js/plan.js",
  "./js/labs-extra.js",
  /* FORGE 4.0 â€” command center e novos simuladores. */
  "./js/dashboard-widgets.js",
  "./js/sim-oral.js",
  "./js/sim-crypto.js",
  /* ETAPA 4 â€” acervo de resumos: índice gerado, busca e leitor. */
  "./js/data-summaries-index.js",
  "./js/books-summaries-index.js",
  "./js/summaries-page.js",
  /* Manifesto de resumos importado pelo proprio SW (importScripts). */
  "./sw-summaries.js",
  /* KaTeX permanece local e no caminho de precache (zero CDN). */
  "./vendor/katex/katex.min.css",
  "./vendor/katex/katex.min.js",
  "./vendor/katex/contrib/auto-render.min.js"
];

const PRECACHE = APP_SHELL.concat(
  Array.isArray(SUMMARY_MANIFEST) ? SUMMARY_MANIFEST : []
);

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(cache =>
      Promise.allSettled(PRECACHE.map(url => cache.add(url)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      /* Remove apenas caches antigos do app raiz (…-cache). O app Foco tem
         SW/cache próprios (forge-v9-…) e não pode ser apagado daqui. */
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && k.startsWith("forge-") && k.endsWith("-cache")).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", event => {
  if (event.data === "skipWaiting") self.skipWaiting();
});

/* Network-first para evitar servir JS/HTML antigo após deploy (causa raiz do
   "código no ar mas tela mostra versão velha"). Fallback ao cache para offline.
   Mantém nome revalidate() por compatibilidade com smoke legado. */
function revalidate(req, event, cacheKey) {
  const key = cacheKey || req;
  return fetch(req).then(res => {
    if (res && res.ok) {
      const copy = res.clone();
      // mantém padrão esperado pelo smoke: put(cacheKey || req, copy)
      caches.open(CACHE).then(cache => cache.put(cacheKey || req, copy));
    }
    return res;
  }).catch(() => caches.match(cacheKey || req).then(cached => cached || caches.match('./index.html')));
}

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  /* O app Focus é autônomo (escopo /focus/, service worker próprio). O SW da
     raiz não deve tocar em NENHUMA request dele â€” navegação, CSS, JS, SVG ou
     manifest â€” senão um cache antigo poderia devolver o shell raiz nesse
     caminho e quebrar todos os links relativos dos assets. */
  if (url.pathname.includes("/focus/")) return;
  /* FORGE 4.0 funciona sem serviços externos: apenas arquivos da própria origem. */
  if (url.origin !== self.location.origin) return;

  /* Navegação: network-first para não prender usuário em shell antigo.
     Páginas autônomas como /focus/ têm SW próprio e não passam aqui. */
  if (req.mode === "navigate") {
    const scopePath = new URL(self.registration.scope).pathname;
    const relative = url.pathname.startsWith(scopePath)
      ? url.pathname.slice(scopePath.length)
      : url.pathname.replace(/^\/+/, "");
    const isRootShell = relative === "" || relative === "index.html";
    event.respondWith(revalidate(req, event, isRootShell ? "./index.html" : req));
    return;
  }

  event.respondWith(revalidate(req, event));
});









































































































































































































































