"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { AccentPicker } from "@/components/accent-picker";
import { BrandLogo } from "@/components/public-shell";
import { brandVars } from "@/lib/accent";

const THEMES = [{ value: "ilha", label: "Escuro" }, { value: "papel", label: "Claro" }] as const;

// Cor e tema das páginas que o cliente da produtora abre, com uma prévia em miniatura. O salvar fica no formulário de fora.
export function BrandPicker({ color, theme, org, logo }: { color: string; theme: "ilha" | "papel"; org: string; logo: string | null }) {
  const [t, setT] = useState(theme);
  return (
    <div className="flex flex-col gap-5">
        <fieldset className="sd-field">
          <legend className="sd-field-label mb-1.5">Fundo</legend>
          <div className="flex flex-wrap gap-2">
            {THEMES.map((o) => (
              <label key={o.value} className="sd-chip cursor-pointer has-[:checked]:border-[var(--surface-inverse)] has-[:checked]:bg-[var(--surface-inverse)] has-[:checked]:text-[var(--ink-inverse)]">
                <input type="radio" name="theme" value={o.value} checked={t === o.value} onChange={() => setT(o.value)} className="sr-only" /> {o.label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="sd-field">
          <span className="sd-field-label mb-1.5">Cor da marca</span>
          <AccentPicker current={color} preview={(c) => <Preview color={c} theme={t} org={org} logo={logo} />} />
        </div>
    </div>
  );
}

// Miniatura de um orçamento com a marca escolhida.
function Preview({ color, theme, org, logo }: { color: string; theme: "ilha" | "papel"; org: string; logo: string | null }) {
  return (
    <div aria-label="Prévia" data-theme={theme} style={brandVars({ color, theme })} className="sd-public w-full max-w-md overflow-hidden rounded-[var(--radius-md)] border border-line">
      <div className="h-1.5 bg-sinal" />
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <BrandLogo org={org} logo={logo} size={32} />
        <p className="truncate font-extrabold" style={{ fontStretch: "125%" }}>{org}</p>
      </div>
      <div className="flex flex-col gap-3 p-4">
        <div className="sd-hero !block !p-4">
          <p className="label uppercase text-sinal-ink">Proposta para Cliente</p>
          <p className="mt-1 text-xl font-extrabold" style={{ fontStretch: "125%" }}>Filme institucional</p>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] bg-sinal px-4 py-3" style={{ color: "var(--on-sinal)" }}>
          <span className="label uppercase opacity-80">Investimento</span>
          <b className="font-mono">R$ 12.500,00</b>
        </div>
        <span className="sd-btn sd-btn-primary self-start"><Check size={16} /> Aprovar orçamento</span>
      </div>
    </div>
  );
}
