"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";

export function CopyLink({ path, label = "Copiar link", className = "sd-btn sd-btn-secondary" }: { path: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(window.location.origin + path);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className={className}
    >
      {copied ? <Check size={18} strokeWidth={2} /> : <Link2 size={18} strokeWidth={1.75} />}
      <span aria-live="polite">{copied ? "Link copiado" : label}</span>
    </button>
  );
}

export function CopyText({ text, label, className = "sd-btn sd-btn-secondary" }: { text: string; label: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" disabled={!text} onClick={async () => { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className={className}>
      {copied ? <Check size={18} strokeWidth={2} /> : <Link2 size={18} strokeWidth={1.75} />}
      <span aria-live="polite">{copied ? "Copiado" : label}</span>
    </button>
  );
}
