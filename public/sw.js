// Service worker do SETDESK: arquivos estáticos ficam no aparelho (abre rápido) e, sem internet,
// as telas mostram a página /offline em vez do erro do navegador. Dados sempre vêm da rede.
const VERSION = "sd-v3";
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

// Avisos no celular (Web Push): mostra a notificação e, no toque, abre a tela certa do app.
self.addEventListener("push", (e) => {
  const d = e.data ? e.data.json() : {};
  e.waitUntil(self.registration.showNotification(d.title || "SETDESK", {
    body: d.body || "", icon: "/pwa/icon-192.png", badge: "/pwa/icon-192.png", data: { url: d.url || "/painel" },
  }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || "/painel", self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    const open = list.find((c) => c.url.startsWith(self.location.origin));
    return open ? open.navigate(url).then((c) => (c || open).focus()) : self.clients.openWindow(url);
  }));
});
