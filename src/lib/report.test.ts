import { test } from "node:test";
import assert from "node:assert/strict";
import { dateSP, monthReport, type ReportTx } from "./report.ts";

const r = (o: Partial<ReportTx>): ReportTx => ({ kind: "receita", status: "pendente", amount_cents: 0, due_date: null, paid_at: null, project_id: null, ...o });

test("pagamento à noite em São Paulo conta no dia de São Paulo", () => {
  assert.equal(dateSP("2026-12-01T02:30:00Z"), "2026-11-30");
  assert.equal(dateSP("2026-12-01T12:00:00Z"), "2026-12-01");
});

test("relatório do mês: recebido, pendente, vencido e margem por tipo", () => {
  const projects = [
    { id: "v1", kind: "video", shoot_days: [
      { date: "2026-12-05", shoot_crew: [{ rate_cents: 30000 }], shoot_equipment: [{ cost_cents: 10000 }] },
      { date: "2026-11-20", shoot_crew: [{ rate_cents: 99999 }], shoot_equipment: [] }, // outro mês: fora
    ] },
    { id: "f1", kind: "foto", shoot_days: [] },
  ];
  const tx = [
    r({ project_id: "v1", status: "pago", amount_cents: 100000, due_date: "2026-12-02", paid_at: "2026-12-02T15:00:00Z" }),
    r({ project_id: "v1", amount_cents: 50000, due_date: "2026-12-20" }), // pendente
    r({ project_id: "v1", status: "atrasado", amount_cents: 20000, due_date: "2026-12-03" }), // vencido
    r({ project_id: "v1", amount_cents: 7000, due_date: "2026-12-08" }), // pendente mas já venceu: vencido
    r({ project_id: "v1", status: "cancelado", amount_cents: 99999, due_date: "2026-12-10" }),
    r({ project_id: "v1", kind: "despesa", status: "pago", amount_cents: 5000, due_date: "2026-12-04" }),
    r({ project_id: "f1", amount_cents: 40000, due_date: "2026-12-15" }),
    r({ project_id: "f1", status: "pago", amount_cents: 1000, due_date: "2026-11-30", paid_at: "2026-12-01T13:00:00Z" }), // pago em dez, receita de nov
    r({ kind: "despesa", status: "pago", amount_cents: 3000, due_date: "2026-12-01" }), // despesa geral
    r({ amount_cents: 8000, due_date: "2026-12-12" }), // receita avulsa
    r({ project_id: "v1", amount_cents: 1, due_date: null }), // sem vencimento
  ];
  const m = monthReport("2026-12", "2026-12-09", tx, projects);
  assert.equal(m.recebido, 101000);
  assert.equal(m.pendente, 50000 + 40000 + 8000);
  assert.equal(m.vencido, 27000);
  assert.equal(m.despesasGerais, 3000);
  assert.equal(m.semVencimento, 1);
  const video = m.byKind.find((k) => k.kind === "video")!;
  assert.deepEqual(video, {
    kind: "video", recebido: 100000, pendente: 50000, vencido: 27000,
    receita: 177000, custos: 45000, margem: 132000, pct: 75, projetos: 1, semCusto: 0,
  });
  const foto = m.byKind.find((k) => k.kind === "foto")!;
  assert.equal(foto.receita, 40000);
  assert.equal(foto.recebido, 1000);
  assert.equal(foto.semCusto, 1);
  assert.equal(m.resultado, 132000 + 40000 + 8000 - 3000);
});

test("mês sem movimento não lista tipos", () => {
  const m = monthReport("2027-01", "2026-12-09", [], [{ id: "x", kind: "video", shoot_days: [] }]);
  assert.deepEqual(m.byKind, []);
  assert.equal(m.recebido + m.pendente + m.vencido + m.resultado, 0);
});
