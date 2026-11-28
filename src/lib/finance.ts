import type { createClient } from "@/lib/supabase/server";

type Supa = Awaited<ReturnType<typeof createClient>>;

export type Money = { receita: number; recebido: number; pendente: number; atrasado: number; custos: number; margem: number; margemPct: number | null };

// Custos de um projeto = despesas lançadas + diárias da equipe + aluguel de equipamento nas diárias.
export function summarize(
  tx: { kind: string; status: string; amount_cents: number }[],
  crew: { rate_cents: number }[],
  gear: { cost_cents: number }[],
): Money {
  const live = tx.filter((t) => t.status !== "cancelado");
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  const receita = sum(live.filter((t) => t.kind === "receita").map((t) => t.amount_cents));
  const recebido = sum(live.filter((t) => t.kind === "receita" && t.status === "pago").map((t) => t.amount_cents));
  const atrasado = sum(live.filter((t) => t.kind === "receita" && t.status === "atrasado").map((t) => t.amount_cents));
  const custos = sum(live.filter((t) => t.kind === "despesa").map((t) => t.amount_cents)) + sum(crew.map((c) => c.rate_cents)) + sum(gear.map((g) => g.cost_cents));
  const margem = receita - custos;
  return { receita, recebido, pendente: receita - recebido, atrasado, custos, margem, margemPct: receita ? Math.round((margem / receita) * 100) : null };
}

export async function projectMoney(supabase: Supa, projectId: string) {
  const [{ data: tx }, { data: days }] = await Promise.all([
    supabase.from("transactions").select("kind, status, amount_cents").eq("project_id", projectId),
    supabase.from("shoot_days").select("shoot_crew(rate_cents), shoot_equipment(cost_cents)").eq("project_id", projectId),
  ]);
  return summarize(tx ?? [], (days ?? []).flatMap((d) => d.shoot_crew), (days ?? []).flatMap((d) => d.shoot_equipment));
}
