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

// Preço de fundador (quem veio da lista de espera): 30% de desconto, arredondado para reais inteiros.
export const FOUNDER_OFF = 30;
export function founderPrice(cents: number) {
  return Math.round((cents * (100 - FOUNDER_OFF)) / 100 / 100) * 100;
}

// Assinatura sem acesso: teste vencido, cancelada, ou atrasada há mais de 7 dias.
// "Ativa" com o período pago vencido há mais de 7 dias também bloqueia (webhook de atraso que não chegou).
export const GRACE_DAYS = 7;
export function isBlocked(s: { status: keyof typeof SUB_STATUS; trial_ends_at: string; current_period_end: string | null }, now = Date.now()) {
  if (s.status === "cancelada") return true;
  if (s.status === "teste") return Date.parse(s.trial_ends_at) < now;
  if (s.status === "atrasada") return Date.parse(s.current_period_end ?? s.trial_ends_at) + GRACE_DAYS * 86_400_000 < now;
  return !!s.current_period_end && Date.parse(s.current_period_end) + GRACE_DAYS * 86_400_000 < now;
}

// O que todo plano inclui (cartões de plano e resumo do checkout).
export const INCLUDED = ["Projetos e clientes ilimitados", "Orçamento, contrato e entrega", "Cobrança com baixa automática", "Agenda, equipe e equipamento", "Freelas não contam como usuário"];
