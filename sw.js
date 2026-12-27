/* Forja — service worker para uso offline (interface reconstruída).
   Network-first: tenta a rede, guarda a resposta boa no cache do app e só cai
   para o cache quando estiver offline. Nunca devolve HTML no lugar de JS, CSS,
   fontes ou resumos. */
importScripts("./sw-summaries.js");

const VERSION = "forge-v142";
const CACHE = VERSION + "-cache";

const KATEX_FONTS = [
  "./vendor/katex/fonts/KaTeX_AMS-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Caligraphic-Bold.woff2",
  "./vendor/katex/fonts/KaTeX_Caligraphic-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Fraktur-Bold.woff2",
  "./vendor/katex/fonts/KaTeX_Fraktur-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Main-Bold.woff2",
  "./vendor/katex/fonts/KaTeX_Main-BoldItalic.woff2",
  "./vendor/katex/fonts/KaTeX_Main-Italic.woff2",
  "./vendor/katex/fonts/KaTeX_Main-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Math-BoldItalic.woff2",
  "./vendor/katex/fonts/KaTeX_Math-Italic.woff2",
  "./vendor/katex/fonts/KaTeX_SansSerif-Bold.woff2",
  "./vendor/katex/fonts/KaTeX_SansSerif-Italic.woff2",
  "./vendor/katex/fonts/KaTeX_SansSerif-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Script-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Size1-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Size2-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Size3-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Size4-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Typewriter-Regular.woff2"
];

const DATA_SCRIPTS = [
  "./js/data.js",
  "./js/data-forge3.js",
  "./js/data-linux.js",
  "./js/data-c.js",
  "./js/data-math.js",
  "./js/data-math2.js",
  "./js/data-software.js",
  "./js/data-trilha10.js",
  "./js/data-trilha11.js",
  "./js/data-trilha12.js",
  "./js/data-cybersecurity.js",
  "./js/data-math-a.js",
  "./js/data-math-discrete.js",
  "./js/data-software-extra.js",
  "./js/data-algorithms.js",
  "./js/data-systems.js",
  "./js/data-networks.js",
  "./js/data-db.js",
  "./js/data-linux-advanced.js",
  "./js/data-security-systems.js",
  "./js/data-math-advanced.js",
  "./js/data-networks-advanced.js",
  "./js/data-c-advanced.js",
  "./js/data-books.js",
  "./js/data-book-summaries.js",
  "./js/data-summaries-index.js",
  "./js/data-library-extra.js",
  "./js/data-labs-a.js",
  "./js/data-labs-b.js",
  "./js/data-labs-cyber.js",
  "./js/books-summaries-index.js",
  "./js/storage.js"
];

const APP_SCRIPTS = [
  "./js/forja-dados.js",
  "./js/forja-base.js",
  "./js/forja-vistas.js",
  "./js/forja-paginas.js",
  "./js/forja.js"
];

const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./manifest.json",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-192.png",
  "./icon-maskable-512.png",
  "./css/forja.css",
  "./fonts/fraunces-latin.woff2",
  "./fonts/fraunces-italic-latin.woff2",
  "./fonts/manrope-latin.woff2",
  "./fonts/jetbrains-mono-latin.woff2",
  "./vendor/katex/katex.min.css",
  "./vendor/katex/katex.min.js",
  /* Manifesto de resumos importado pelo próprio SW (importScripts). */
  "./sw-summaries.js"
].concat(DATA_SCRIPTS, APP_SCRIPTS, KATEX_FONTS);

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
      /* Remove caches antigos do app raiz (…-cache). O app Foco tem SW/cache
         próprios e não é tocado aqui. */
      .then(keys => Promise.all(
        keys
          .filter(k => k !== CACHE && k.startsWith("forge-") && k.endsWith("-cache"))
          .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", event => {
  if (event.data === "skipWaiting") self.skipWaiting();
});

/* Network-first: busca na rede, guarda a resposta boa e só usa o cache se a
   rede falhar. Em falha offline, navegação cai no shell (index.html); os demais
   recursos só usam a cópia exata em cache — nunca HTML no lugar de JS/CSS/fonte. */
function revalidate(req, event, cacheKey) {
  const key = cacheKey || req;
  return fetch(req).then(res => {
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then(cache => cache.put(key, copy));
    }
    return res;
  }).catch(() => caches.open(CACHE).then(cache =>
    cache.match(key).then(cached => {
      if (cached) return cached;
      if (req.mode === "navigate") {
        return cache.match("./index.html").then(html =>
          html || new Response("", { status: 504, statusText: "Offline" })
        );
      }
      return new Response("", { status: 504, statusText: "Offline" });
    })
  ));
}

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  /* O app Focus é autônomo (escopo /focus/, service worker próprio). */
  if (url.pathname.includes("/focus/")) return;
  /* A Forja funciona sem serviços externos: apenas arquivos da própria origem. */
  if (url.origin !== self.location.origin) return;

  /* Navegação: network-first; qualquer página do app cai no shell offline. */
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
