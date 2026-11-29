"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

const DUES = [["0", "Na aprovação"], ["entrega", "Na entrega"], ["7", "7 dias depois"], ["15", "15 dias depois"], ["30", "30 dias depois"], ["45", "45 dias depois"], ["60", "60 dias depois"], ["90", "90 dias depois"], ["120", "120 dias depois"]];

// Linhas de parcelas com soma ao vivo. Os campos vão para savePaymentPlan (pct/label/due repetidos).
export function PlanBuilder() {
  const [rows, setRows] = useState([{ pct: "40", due: "0" }, { pct: "60", due: "entrega" }]);
  const sum = rows.reduce((a, r) => a + (Number(r.pct) || 0), 0);
  const set = (i: number, k: "pct" | "due", v: string) => setRows(rows.map((r, n) => (n === i ? { ...r, [k]: v } : r)));
  return (
    <div className="flex flex-col gap-2">
      <span className="sd-field-label">Parcelas</span>
      {rows.map((r, i) => (
        <div key={i} className="grid grid-cols-[5.5rem_minmax(0,1fr)_minmax(0,1fr)_2.5rem] items-center gap-2 max-sm:grid-cols-[5rem_minmax(0,1fr)_2.5rem]">
          <label className="relative min-w-0">
            <input name="pct" inputMode="numeric" value={r.pct} onChange={(e) => set(i, "pct", e.target.value.replace(/\D/g, ""))} aria-label={`Percentual da parcela ${i + 1}`} className="sd-field-input !min-w-0 w-full pr-7 text-right font-mono" />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted">%</span>
          </label>
          <select name="due" value={r.due} onChange={(e) => set(i, "due", e.target.value)} aria-label={`Vencimento da parcela ${i + 1}`} className="sd-field-input !min-w-0 w-full">
            {DUES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <input name="label" placeholder={i === 0 && rows.length > 1 ? "Sinal" : `Parcela ${i + 1}/${rows.length}`} aria-label={`Nome da parcela ${i + 1}`} className="sd-field-input !min-w-0 w-full max-sm:col-span-1 max-sm:row-start-2 max-sm:col-start-1 max-sm:col-end-3" />
          <button type="button" onClick={() => setRows(rows.filter((_, n) => n !== i))} disabled={rows.length === 1} className="sd-icon-btn" aria-label="Remover parcela"><X size={16} /></button>
        </div>
      ))}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={() => setRows([...rows, { pct: String(Math.max(0, 100 - sum)), due: "30" }])} disabled={rows.length >= 12} className="sd-btn sd-btn-ghost sd-btn-sm"><Plus size={14} /> Parcela</button>
        <span className={`font-mono text-sm ${sum === 100 ? "text-croma-ink" : "text-erro-ink"}`}>{sum}% de 100%</span>
      </div>
    </div>
  );
}
