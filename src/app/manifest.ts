import type { MetadataRoute } from "next";

// Manifesto do PWA: instalável no celular (Android e iPhone), abre em tela cheia direto no Painel.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "SETDESK",
    short_name: "SETDESK",
    description: "Do briefing à entrega, tudo no set.",
    lang: "pt-BR",
    start_url: "/painel",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0A0A0A",
    theme_color: "#0A0A0A",
    categories: ["business", "productivity"],
    icons: [
      { src: "/pwa/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Novo projeto", url: "/projetos/novo", icons: [{ src: "/pwa/icon-192.png", sizes: "192x192" }] },
      { name: "Agenda", url: "/agenda", icons: [{ src: "/pwa/icon-192.png", sizes: "192x192" }] },
      { name: "Financeiro", url: "/financeiro", icons: [{ src: "/pwa/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
