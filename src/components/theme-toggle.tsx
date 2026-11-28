"use client";

import { Moon, Sun } from "lucide-react";

// O tema vive no <html data-theme> e no localStorage; os ícones trocam via CSS, sem estado no React.
export function ThemeToggle() {
  function toggle() {
    const next = document.documentElement.dataset.theme === "papel" ? "ilha" : "papel";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("sd-theme", next);
    document.querySelector("meta[name=theme-color]")?.setAttribute("content", next === "papel" ? "#F4F0E8" : "#0A0A0A");
  }
  return (
    <button type="button" onClick={toggle} className="sd-icon-btn" aria-label="Alternar tema claro/escuro" title="Alternar tema claro/escuro">
      <Sun size={16} strokeWidth={1.75} className="sd-when-dark" aria-hidden />
      <Moon size={16} strokeWidth={1.75} className="sd-when-light" aria-hidden />
    </button>
  );
}
