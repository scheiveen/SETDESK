// Preço pela margem: preço = custos / (1 − imposto − margem). Valores em centavos, percentuais 0–100.
export function priceFor(costs: number, taxPct: number, marginPct: number) {
  const k = 1 - (taxPct + marginPct) / 100;
  if (k <= 0.05) return null; // imposto + margem acima de 95%: conta não fecha
  return Math.ceil(costs / k / 1000) * 1000; // arredonda para cima em R$ 10
}

// Margem real de um preço depois do imposto.
export function marginOf(price: number, costs: number, taxPct: number) {
  if (price <= 0) return null;
  return Math.round(((price * (1 - taxPct / 100) - costs) / price) * 100);
}
