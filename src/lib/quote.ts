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
