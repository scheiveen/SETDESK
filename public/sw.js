// Service worker do SETDESK: arquivos estáticos ficam no aparelho (abre rápido) e, sem internet,
// as telas mostram a página /offline em vez do erro do navegador. Dados sempre vêm da rede.
const VERSION = "sd-v2";
const OFFLINE = "/offline.html"; // HTML puro: funciona mesmo sem nenhum JS em cache

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll([OFFLINE, "/pwa/icon-192.png", "/brand/setdesk-simbolo.svg"])));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // telas: sempre da rede; sem conexão, a página offline
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(() => caches.match(OFFLINE)));
    return;
  }
  // JS/CSS/fontes do build têm nome com hash: podem vir do cache para sempre
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/pwa/") || url.pathname.startsWith("/brand/")) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return res;
      })),
    );
  }
});
