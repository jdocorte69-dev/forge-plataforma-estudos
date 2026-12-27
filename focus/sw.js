/*
 * FORGE — Service Worker (offline-first)
 * Estratégia:
 *   - App shell (HTML/CSS/JS/ícones/manifest): cache-first com atualização em segundo plano.
 *   - API (/health, /status/summary, /flashcards/due, /schedule/daily): network-first;
 *     se falhar, o frontend usa localStorage e os dados sintéticos embutidos.
 */
const CACHE_VERSION = "forge-v9-0001";
/* Todos os caminhos são relativos ao escopo /focus/ do SW. Nenhuma entry
   começa com "/" — no GitHub Pages o site vive sob /forge-plataforma-estudos/. */
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.json",
  "./sw.js",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-192-maskable.png",
  "./icon-512-maskable.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      /* Mantém o cache do app raiz (forge-…-cache) e remove apenas versões
         antigas do Foco, que usam o prefixo forge-v9- / sem sufixo -cache. */
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_VERSION && key.startsWith("forge-v") && !key.endsWith("-cache"))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // YouTube etc. não são interceptados

  const isApi = /\/health$|\/status\/summary$|\/flashcards\/due$|\/schedule\/daily$|\/export\/continuity$/.test(url.pathname);

  if (isApi) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
