import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // outros aparelhos (ex.: celular pelo Tailscale) acessando o `next dev`; lista em DEV_ORIGINS no .env.local
  allowedDevOrigins: process.env.DEV_ORIGINS?.split(",").filter(Boolean),
  // service worker sempre fresco (senão o celular pode ficar preso numa versão velha)
  async headers() {
    return [
      { source: "/:path*", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }] },
      // ninguém embute o app num iframe (clickjacking); o portfólio público (/p/) pode ser embutido no site da produtora
      { source: "/:path((?!p/).*)", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self'" }] },
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }, { key: "Content-Type", value: "application/javascript; charset=utf-8" }] },
      // imagens da landing e da marca: sem hash no nome, então 1 dia de cache + 1 semana servindo a cópia enquanto revalida
      ...["/lp/:path*", "/brand/:path*", "/pwa/:path*"].map((source) => ({ source, headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] })),
    ];
  },
  // commit do build, gravado no app e em /api/versao: é assim que o app aberto sabe que saiu versão nova
  env: { APP_VERSION: process.env.VERCEL_GIT_COMMIT_SHA ?? "" },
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
