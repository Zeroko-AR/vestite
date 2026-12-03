// Funciona sin internet: primero intenta la red (sin caché del navegador, así las novedades llegan al toque) (para tener siempre lo último) y si no hay, usa lo guardado.
const CACHE = "placard-v100";
const BASICOS = ["./", "index.html", "prendas.js", "ia.js", "ilustraciones.js", "dibujo.js", "manifest.webmanifest", "fuentes/space-grotesk-latin-500-normal.woff2", "fuentes/space-grotesk-latin-600-normal.woff2", "fuentes/space-grotesk-latin-700-normal.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASICOS))); self.skipWaiting(); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
