import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // outros aparelhos (ex.: celular pelo Tailscale) acessando o `next dev`; lista em DEV_ORIGINS no .env.local
  allowedDevOrigins: process.env.DEV_ORIGINS?.split(",").filter(Boolean),
  // service worker sempre fresco (senão o celular pode ficar preso numa versão velha)
  async headers() {
    return [{ source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }, { key: "Content-Type", value: "application/javascript; charset=utf-8" }] }];
  },
  cacheComponents: true,
  // foto de perfil vai por server action (até 2 MB + cabeçalhos do multipart)
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
