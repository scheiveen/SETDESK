// Assinatura do SETDESK: status para mostrar na tela. A cobrança (Asaas) atualiza o status depois.
export const SUB_STATUS = { teste: "Teste grátis", ativa: "Ativa", atrasada: "Pagamento atrasado", cancelada: "Cancelada" } as const;

export function trialDaysLeft(trialEndsAt: string, now = Date.now()) {
  return Math.max(0, Math.ceil((Date.parse(trialEndsAt) - now) / 86_400_000));
}

// Anual com desconto: quanto economiza em relação a 12 mensalidades (0 se não houver preço ou economia).
export function yearlySavings(month: number | null, year: number | null) {
  if (!month || !year) return 0;
  return Math.max(0, month * 12 - year);
}
