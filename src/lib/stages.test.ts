import { test } from "node:test";
import assert from "node:assert/strict";
import { projectTag, shortDate, daysUntil, columnIndex } from "./stages.ts";

test("projectTag", () => {
  const t = "2026-12-01";
  assert.equal(projectTag({ stage: "captacao", due_date: "2026-11-30" }, t).kind, "atrasado");
  assert.equal(projectTag({ stage: "entrega", due_date: "2026-11-30" }, t).kind, "aprovado");
  assert.equal(projectTag({ stage: "edicao", due_date: null, inReview: true }, t).kind, "revisao");
  assert.equal(projectTag({ stage: "orcamento", due_date: "2026-12-05" }, t).label, "Briefing");
  assert.equal(projectTag({ stage: "pre_producao", due_date: "2026-12-01" }, t).kind, "producao");
});

test("datas", () => {
  assert.deepEqual(shortDate("2026-12-12"), { dm: "12/12", wd: "sáb" });
  assert.equal(daysUntil("2026-12-12", "2026-11-30"), 12);
  assert.equal(columnIndex("revisao"), 3);
});
