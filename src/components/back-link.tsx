"use client";

import { ArrowLeft } from "lucide-react";

// Volta para a tela de onde a pessoa veio (login, site, app); aberta direto por link, vai para o login.
export function BackLink({ fallback = "/login", label = "Voltar" }: { fallback?: string; label?: string }) {
  return (
    <a
      href={fallback}
      onClick={(e) => {
        if (document.referrer.startsWith(location.origin) && history.length > 1) {
          e.preventDefault();
          history.back();
        }
      }}
      className="sd-btn sd-btn-ghost sd-btn-sm self-start print:hidden"
    >
      <ArrowLeft size={16} aria-hidden /> {label}
    </a>
  );
}
