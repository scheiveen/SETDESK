"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { RATE_TIERS, type RateTier, suggestDaily } from "@/lib/rental";

const reais = (c: number | null | undefined) => (c ? (c / 100).toFixed(2).replace(".", ",") : "");
const toCents = (v: string) => Math.round(Number(v.replace(/\./g, "").replace(",", ".")) * 100) || 0;
const brl = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

// Valor de reposição + faixa → diária sugerida. A diária é só sugerida: a pessoa aceita ou digita outra.
export function DailyRate({ replacement, tier, daily }: { replacement?: number | null; tier?: string | null; daily?: number }) {
  const [rep, setRep] = useState(reais(replacement));
  const [t, setT] = useState<RateTier>(tier && tier in RATE_TIERS ? (tier as RateTier) : "padrao");
  const [value, setValue] = useState(reais(daily));
  const s = toCents(rep) > 0 ? suggestDaily(toCents(rep), t) : null;
  const using = s && toCents(value) === s.suggested;
  return (
    <>
      <label className="sd-field min-w-0">
        <span className="sd-field-label">Valor de reposição (R$)</span>
        <input name="replacement" inputMode="decimal" placeholder="Quanto custa comprar hoje" value={rep} onChange={(e) => setRep(e.target.value)} className="sd-field-input" />
      </label>
      <label className="sd-field min-w-0">
        <span className="sd-field-label">Faixa</span>
        <select name="rate_tier" value={t} onChange={(e) => setT(e.target.value as RateTier)} className="sd-field-input">
          {Object.entries(RATE_TIERS).map(([k, v]) => <option key={k} value={k}>{v.label} ({String(v.min).replace(".", ",")}–{String(v.max).replace(".", ",")}%)</option>)}
        </select>
        <span className="sd-field-hint">{RATE_TIERS[t].hint}</span>
      </label>
      <label className="sd-field min-w-0 sm:col-span-2">
        <span className="sd-field-label">Diária (R$)</span>
        <input name="daily_cost" inputMode="decimal" placeholder="0,00" value={value} onChange={(e) => setValue(e.target.value)} className="sd-field-input" />
        {s ? (
          <span className="flex flex-wrap items-center gap-2 text-sm">
            <Sparkles size={14} className="text-sinal" />
            <span className="text-ink-muted">Sugestão: <b className="font-mono text-ink">{brl(s.suggested)}</b> ({String(s.pct).replace(".", ",")}% · faixa {brl(s.min)} a {brl(s.max)})</span>
            {!using && <button type="button" onClick={() => setValue(reais(s.suggested))} className="sd-btn sd-btn-ghost sd-btn-sm">Usar sugestão</button>}
          </span>
        ) : (
          <span className="sd-field-hint">Informe o valor de reposição para ver a diária sugerida. Entra no custo do projeto.</span>
        )}
      </label>
    </>
  );
}
