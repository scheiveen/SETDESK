"use client";

import { useEffect, useMemo, useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { formatBRL } from "@/lib/format";
import { marginOf, priceFor } from "@/lib/pricing";

type Props = {
  costs: { crew: number; gear: number; expenses: number };
  days: number;
  total: number;
  kindLabel: string;
  history: { n: number; avg: number; min: number; max: number };
};

// "Assistente de preço": a análise é calculada (sem IA externa, sem custo) e aparece como se estivesse sendo escrita.
export function PriceAssistant({ costs, days, total, kindLabel, history }: Props) {
  const [margin, setMargin] = useState(40);
  const [tax, setTax] = useState(6);
  const [run, setRun] = useState(0);
  const cost = costs.crew + costs.gear + costs.expenses;

  const { lines, tiers } = useMemo(() => {
    const out: string[] = [];
    const base = cost > 0 ? cost : 0;
    const target = priceFor(base, tax, margin), floor = priceFor(base, tax, 0), premium = priceFor(base, tax, Math.min(margin + 15, 80));
    if (base > 0) {
      const parts = [costs.crew && `equipe ${formatBRL(costs.crew)}`, costs.gear && `equipamento ${formatBRL(costs.gear)}`, costs.expenses && `despesas ${formatBRL(costs.expenses)}`].filter(Boolean).join(", ");
      out.push(`Analisei o projeto: os custos somam ${formatBRL(base)} (${parts})${days ? ` em ${days} diária${days > 1 ? "s" : ""}` : ""}.`);
      if (target) out.push(`Para sobrar ${margin}% de margem depois de ${tax}% de imposto, o preço deveria ser ${formatBRL(target)}. Abaixo de ${formatBRL(floor ?? 0)} você paga para trabalhar.`);
    } else {
      out.push("Ainda não encontrei custos neste projeto. Cadastre as diárias com equipe e equipamento (ou lance despesas) que eu calculo o preço pela sua margem.");
    }
    if (total > 0 && base > 0) {
      const m = marginOf(total, base, tax) ?? 0;
      if (floor && total < floor) out.push(`⚠️ Do jeito que está (${formatBRL(total)}), este orçamento dá prejuízo: margem de ${m}%.`);
      else if (target && total < target) out.push(`Hoje o orçamento está em ${formatBRL(total)}, com margem real de ${m}%. Faltam ${formatBRL(target - total)} para chegar na sua meta.`);
      else out.push(`Hoje o orçamento está em ${formatBRL(total)}, com margem real de ${m}%. Está na meta ou acima dela. 👍`);
    }
    if (history.n > 0) {
      out.push(`Nos seus ${history.n} orçamento${history.n > 1 ? "s" : ""} aprovado${history.n > 1 ? "s" : ""} de ${kindLabel}, o valor médio foi ${formatBRL(history.avg)} (de ${formatBRL(history.min)} a ${formatBRL(history.max)}).`);
      if (target && target > history.max * 1.2) out.push("O preço pela margem ficou bem acima do que você costuma fechar. Vale revisar os custos ou mostrar ao cliente o que justifica o valor.");
      else if (target && target < history.min * 0.8) out.push("O preço pela margem ficou abaixo do que você costuma fechar. Talvez dê para cobrar mais.");
    } else {
      out.push(`Ainda não há orçamentos aprovados de ${kindLabel} para comparar. Conforme você fecha projetos, eu uso esse histórico.`);
    }
    const tiers = base > 0 && floor && target ? [["Mínimo", floor, "empata os custos"], ["Recomendado", target, `${margin}% de margem`], ["Premium", premium ?? target, `${Math.min(margin + 15, 80)}% de margem`]] as const : [];
    return { lines: out, tiers };
  }, [cost, costs, days, total, kindLabel, history, margin, tax]);

  // efeito de digitação: revela os caracteres aos poucos a cada análise
  const text = lines.join("\n");
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!run || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setShown((n) => { if (n >= text.length) { clearInterval(t); return n; } return n + 3; }), 16);
    return () => clearInterval(t);
  }, [run, text]);
  const analyze = () => { setShown(matchMedia("(prefers-reduced-motion: reduce)").matches ? Infinity : 0); setRun((n) => n + 1); };
  const done = run > 0 && shown >= text.length;
  const visible = text.slice(0, shown).split("\n");

  return (
    <div className="sd-ai">
      <div className="flex items-center gap-3 px-5 pt-5">
        <span className="sd-ai-orb"><Sparkles size={16} /></span>
        <div className="min-w-0 flex-1">
          <p className="body-strong">Assistente de preço</p>
          <p className="small text-ink-muted">Analisa custos, margem e seu histórico</p>
        </div>
      </div>
      <div className="grid gap-4 px-5 py-4 sm:grid-cols-2">
        <label className="sd-field min-w-0">
          <span className="sd-field-label">Margem desejada · {margin}%</span>
          <input type="range" min={10} max={70} step={5} value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="accent-[var(--sinal)]" />
        </label>
        <label className="sd-field min-w-0">
          <span className="sd-field-label">Imposto (%)</span>
          <input type="number" min={0} max={40} step={0.5} value={tax} onChange={(e) => setTax(Number(e.target.value) || 0)} className="sd-field-input" />
          <span className="sd-field-hint">Simples Nacional costuma ficar entre 6% e 15%</span>
        </label>
      </div>
      {run > 0 && (
        <div className="flex flex-col gap-2 px-5 pb-2" aria-live="polite">
          {visible.map((l, i) => l && <p key={i} className="sd-ai-msg">{l}{!done && i === visible.length - 1 && <span className="sd-ai-caret" />}</p>)}
          {done && tiers.length > 0 && (
            <div className="grid gap-2 pt-2 sm:grid-cols-3">
              {tiers.map(([label, v, hint]) => (
                <div key={label} className={`rounded-[var(--radius-sm)] border px-3 py-3 ${label === "Recomendado" ? "border-[color-mix(in_srgb,var(--sinal)_50%,var(--line))] bg-sinal-soft" : "border-line"}`}>
                  <p className="label uppercase text-ink-muted">{label}</p>
                  <p className="mt-1 font-mono text-lg font-semibold">{formatBRL(v)}</p>
                  <p className="small text-ink-muted">{hint}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      <div className="px-5 pb-5 pt-3">
        <button type="button" onClick={analyze} className="sd-btn sd-btn-primary sd-btn-sm">
          {run ? <><RotateCcw size={14} /> Analisar de novo</> : <><Sparkles size={14} /> Analisar preço</>}
        </button>
      </div>
    </div>
  );
}
