// Diária sugerida = valor de reposição × taxa diária da faixa do equipamento.
export const RATE_TIERS = {
  alto_valor: { label: "Alto valor, baixa depreciação", hint: "Lentes prime, câmeras de cinema", min: 1, max: 2 },
  padrao: { label: "Padrão", hint: "Mirrorless, lentes zoom, estabilizadores, LED", min: 2.5, max: 3.5 },
  desgaste: { label: "Alto desgaste ou baixo valor", hint: "Baterias, cartões, cabos, tripés", min: 4, max: 5 },
} as const;
export type RateTier = keyof typeof RATE_TIERS;
export const isTier = (v: unknown): v is RateTier => typeof v === "string" && v in RATE_TIERS;

// Valores em centavos; sugestão no meio da faixa, arredondada para reais inteiros.
export function suggestDaily(replacementCents: number, tier: RateTier) {
  const t = RATE_TIERS[tier];
  const at = (pct: number) => Math.round((replacementCents * pct) / 100 / 100) * 100;
  return { min: at(t.min), max: at(t.max), suggested: at((t.min + t.max) / 2), pct: (t.min + t.max) / 2 };
}
