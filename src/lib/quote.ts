export const PLAN_LABEL = { avista: "À vista", "50_50": "50% sinal + 50% na entrega", "30_70": "30% sinal + 70% na entrega", "3x": "3 parcelas mensais" } as const;
export const QUOTE_STATUS = { rascunho: "Rascunho", enviado: "Enviado", aprovado: "Aprovado", recusado: "Recusado" } as const;

export const itemTotal = (i: { quantity: number; unit_price_cents: number }) => Math.round(i.quantity * i.unit_price_cents);
export const quoteTotal = (items: { quantity: number; unit_price_cents: number }[], discount: number) =>
  Math.max(0, items.reduce((a, i) => a + itemTotal(i), 0) - discount);

// Link wa.me com o texto pronto. Sem telefone, abre o WhatsApp para escolher o contato.
export function whatsappLink(phone: string | null | undefined, text: string) {
  const digits = (phone ?? "").replace(/\D/g, "");
  const to = digits ? (digits.length <= 11 ? `55${digits}` : digits) : "";
  return `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
}

// Parcelas de uma forma de pagamento. due = dias após a aprovação (0 = na aprovação); null = na entrega do projeto.
// Espelha approve_quote no banco: mudar um exige mudar o outro.
export type PlanPart = { label: string; pct: number; due: number | null };
export type CustomPlan = { name: string; parts: PlanPart[] };

export const BUILTIN_PARTS: Record<keyof typeof PLAN_LABEL, PlanPart[]> = {
  avista: [{ label: "Pagamento único", pct: 100, due: 0 }],
  "50_50": [{ label: "Sinal 50%", pct: 50, due: 0 }, { label: "Saldo 50%", pct: 50, due: null }],
  "30_70": [{ label: "Sinal 30%", pct: 30, due: 0 }, { label: "Saldo 70%", pct: 70, due: null }],
  "3x": [{ label: "Parcela 1/3", pct: 34, due: 0 }, { label: "Parcela 2/3", pct: 33, due: 30 }, { label: "Parcela 3/3", pct: 33, due: 60 }],
};

export const dueLabel = (due: number | null) => (due === null ? "Na entrega" : due === 0 ? "Na aprovação" : `${due} dias após aprovar`);

// Valores em centavos; a última parcela absorve o arredondamento (igual ao banco).
export function splitTotal(total: number, parts: PlanPart[]) {
  let sum = 0;
  return parts.map((p, i) => {
    const amount = i === parts.length - 1 ? total - sum : Math.floor((total * p.pct) / 100);
    sum += amount;
    return { ...p, amount };
  });
}

// Valida a forma montada no formulário: 1 a 12 parcelas, percentuais inteiros somando 100.
export function parsePlanParts(rows: { label: string; pct: string; due: string }[]): PlanPart[] | string {
  const parts = rows.filter((r) => r.pct.trim()).map((r, i, all) => ({
    label: r.label.trim().slice(0, 60) || (all.length === 1 ? "Pagamento único" : `Parcela ${i + 1}/${all.length}`),
    pct: Number(r.pct.replace(",", ".")),
    due: r.due === "entrega" ? null : Number(r.due),
  }));
  if (!parts.length) return "Informe ao menos uma parcela.";
  if (parts.length > 12) return "No máximo 12 parcelas.";
  if (parts.some((p) => !Number.isInteger(p.pct) || p.pct <= 0)) return "Use percentuais inteiros maiores que zero.";
  if (parts.some((p) => p.due !== null && (!Number.isInteger(p.due) || p.due < 0 || p.due > 730))) return "Prazo inválido.";
  const total = parts.reduce((a, p) => a + p.pct, 0);
  if (total !== 100) return `Os percentuais somam ${total}%. Precisam somar 100%.`;
  return parts;
}

export const planSummary = (parts: PlanPart[]) => parts.map((p) => `${p.pct}% ${dueLabel(p.due).toLowerCase()}`).join(" + ");
