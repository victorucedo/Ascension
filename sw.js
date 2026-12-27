/* Sin conexión: cada versión se guarda completa y se sustituye de una vez.
   AL CAMBIAR CUALQUIER ARCHIVO, SUBE ESTE NÚMERO. */
const VERSION = 2, CACHE = "ascension-" + VERSION;
const ARCHIVOS = ["./", "manifest.webmanifest", "css/app.css", "fuentes/jost.woff2", "fuentes/big-shoulders.woff2", "iconos/ascension-180.png", "iconos/ascension-192.png", "js/app.js", "js/comun.js", "js/contenido.js", "js/efectos.js", "js/escena.js", "js/estado.js", "js/misiones.js", "js/motor.js", "js/registro.js", "js/sistema.js", "js/util.js"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("ascension-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(r.mode === "navigate" ? "./" : r)).then(x => x || fetch(r)));
});
