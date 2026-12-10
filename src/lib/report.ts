// Relatório do mês do financeiro (puro, testável): recebido, pendente, vencido e margem por tipo de serviço.
// Regras (as mesmas que a tela explica):
// - Recebido: parcelas pagas com data de pagamento no mês (fuso de São Paulo).
// - Pendente: parcelas em aberto que vencem no mês e ainda não venceram.
// - Vencido: parcelas em aberto que venceram no mês (vencimento antes de hoje).
// - Margem do mês por tipo: receita com vencimento no mês (ou pagamento no mês, se não tiver vencimento)
//   menos custos do mês do projeto (despesas lançadas com data no mês + equipe e aluguel das diárias do mês).
//   Despesas gerais (sem projeto) não têm tipo: aparecem à parte e entram só no resultado do mês.

export type ReportTx = { kind: string; status: string; amount_cents: number; due_date: string | null; paid_at: string | null; project_id: string | null };
export type ReportProject = {
  id: string; kind: string;
  shoot_days: { date: string; shoot_crew: { rate_cents: number }[]; shoot_equipment: { cost_cents: number }[] }[];
};
export type KindRow = {
  kind: string; recebido: number; pendente: number; vencido: number; receita: number; custos: number;
  margem: number; pct: number | null; projetos: number; semCusto: number;
};

export const dateSP = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date(iso));

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export function monthReport(month: string, today: string, tx: ReportTx[], projects: ReportProject[]) {
  const inMonth = (d: string | null) => !!d && d.startsWith(month);
  const paidMonth = (t: ReportTx) => t.status === "pago" && !!t.paid_at && inMonth(dateSP(t.paid_at));
  const open = (t: ReportTx) => t.status === "pendente" || t.status === "atrasado";
  const live = tx.filter((t) => t.status !== "cancelado");
  const rec = live.filter((t) => t.kind === "receita");
  const desp = live.filter((t) => t.kind === "despesa");
  // data de competência: vencimento; sem vencimento, a data do pagamento
  const compMonth = (t: ReportTx) => (t.due_date ? inMonth(t.due_date) : !!t.paid_at && inMonth(dateSP(t.paid_at)));

  const totals = (xs: ReportTx[]) => ({
    recebido: sum(xs.filter(paidMonth).map((t) => t.amount_cents)),
    pendente: sum(xs.filter((t) => open(t) && inMonth(t.due_date) && t.due_date! >= today).map((t) => t.amount_cents)),
    vencido: sum(xs.filter((t) => open(t) && inMonth(t.due_date) && t.due_date! < today).map((t) => t.amount_cents)),
  });

  const kindOf = new Map(projects.map((p) => [p.id, p.kind]));
  const kinds = [...new Set(projects.map((p) => p.kind))];
  const byKind: KindRow[] = kinds.map((kind) => {
    const ps = projects.filter((p) => p.kind === kind);
    const ids = new Set(ps.map((p) => p.id));
    const mineRec = rec.filter((t) => t.project_id && ids.has(t.project_id));
    const receitaPorProjeto = new Map<string, number>();
    const custoPorProjeto = new Map<string, number>();
    for (const t of mineRec.filter(compMonth)) receitaPorProjeto.set(t.project_id!, (receitaPorProjeto.get(t.project_id!) ?? 0) + t.amount_cents);
    for (const t of desp.filter((t) => t.project_id && ids.has(t.project_id) && compMonth(t))) custoPorProjeto.set(t.project_id!, (custoPorProjeto.get(t.project_id!) ?? 0) + t.amount_cents);
    for (const p of ps) {
      const dias = sum(p.shoot_days.filter((d) => inMonth(d.date)).map((d) => sum(d.shoot_crew.map((c) => c.rate_cents)) + sum(d.shoot_equipment.map((g) => g.cost_cents))));
      if (dias) custoPorProjeto.set(p.id, (custoPorProjeto.get(p.id) ?? 0) + dias);
    }
    const receita = sum([...receitaPorProjeto.values()]);
    const custos = sum([...custoPorProjeto.values()]);
    const ativos = new Set([...receitaPorProjeto.keys(), ...custoPorProjeto.keys()]);
    const margem = receita - custos;
    return {
      kind, ...totals(mineRec), receita, custos, margem, pct: receita ? Math.round((margem / receita) * 100) : null,
      projetos: ativos.size, semCusto: [...receitaPorProjeto.keys()].filter((id) => !custoPorProjeto.has(id)).length,
    };
  }).filter((k) => k.projetos || k.recebido || k.pendente || k.vencido);

  // receitas avulsas (sem projeto, ou de projeto cancelado/fora da lista) entram nos totais, não na margem por tipo
  const avulsas = rec.filter((t) => !t.project_id || !kindOf.has(t.project_id));
  const despesasGerais = sum(desp.filter((t) => (!t.project_id || !kindOf.has(t.project_id)) && compMonth(t)).map((t) => t.amount_cents));
  const semVencimento = rec.filter((t) => open(t) && !t.due_date).length;
  const margemTipos = sum(byKind.map((k) => k.margem));
  return {
    ...totals(rec), byKind, avulsas: totals(avulsas), despesasGerais, semVencimento,
    resultado: margemTipos + sum(avulsas.filter(compMonth).map((t) => t.amount_cents)) - despesasGerais,
  };
}
