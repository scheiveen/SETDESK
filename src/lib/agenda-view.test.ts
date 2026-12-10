import { test } from "node:test";
import assert from "node:assert/strict";
import { agendaHref, agendaLabel, agendaRange, agendaStep, byTime, parseAgenda } from "./agenda-view.ts";

const today = "2026-12-10"; // quinta-feira

test("parseAgenda: URL nova, ?m= antigo e padrão por aparelho", () => {
  assert.deepEqual(parseAgenda({ v: "dia", d: "2026-12-25" }, today), { view: "dia", date: "2026-12-25" });
  assert.deepEqual(parseAgenda({}, today), { view: "mes", date: today });
  assert.deepEqual(parseAgenda({}, today, true), { view: "semana", date: today });
  assert.deepEqual(parseAgenda({ m: "2027-02" }, today, true), { view: "mes", date: "2027-02-01" });
  assert.deepEqual(parseAgenda({ m: "2026-12" }, today), { view: "mes", date: today });
  assert.deepEqual(parseAgenda({ v: "ano", d: "2026-02-31", m: "2026-13" }, today), { view: "mes", date: today });
  assert.deepEqual(parseAgenda({ v: "semana", m: "2027-01" }, today), { view: "semana", date: "2027-01-01" });
});

test("agendaRange: busca só o intervalo da visão", () => {
  assert.deepEqual(agendaRange("dia", today), { from: today, to: today });
  assert.deepEqual(agendaRange("semana", today), { from: "2026-12-07", to: "2026-12-13" });
  assert.deepEqual(agendaRange("semana", "2026-12-07"), { from: "2026-12-07", to: "2026-12-13" });
  assert.deepEqual(agendaRange("semana", "2026-12-13"), { from: "2026-12-07", to: "2026-12-13" });
  assert.deepEqual(agendaRange("mes", today), { from: "2026-11-30", to: "2027-01-10" });
});

test("agendaStep: anda 1 dia, 1 semana ou 1 mês", () => {
  assert.equal(agendaStep("dia", "2026-12-31", 1, today), "2027-01-01");
  assert.equal(agendaStep("dia", "2027-03-01", -1, today), "2027-02-28");
  assert.equal(agendaStep("semana", today, 1, today), "2026-12-17");
  assert.equal(agendaStep("semana", today, -1, today), "2026-12-03");
  assert.equal(agendaStep("mes", "2026-12-31", 1, today), "2027-01-01");
  assert.equal(agendaStep("mes", "2027-01-15", -1, today), today);
  assert.equal(agendaStep("mes", "2026-01-01", -1, today), "2025-12-01");
});

test("agendaLabel: rótulo claro do período", () => {
  assert.equal(agendaLabel("dia", today, today), "10 de dezembro de 2026");
  assert.equal(agendaLabel("semana", today, today), "7 a 13 de dezembro");
  assert.equal(agendaLabel("semana", "2026-12-01", today), "30 de novembro a 6 de dezembro");
  assert.equal(agendaLabel("semana", "2026-12-30", today), "28 de dezembro de 2026 a 3 de janeiro de 2027");
  assert.equal(agendaLabel("semana", "2027-03-10", today), "8 a 14 de março de 2027");
  assert.equal(agendaLabel("mes", today, today), "Dezembro de 2026");
  assert.equal(agendaLabel("mes", "2027-03-01", today), "Março de 2027");
});

test("agendaHref e byTime", () => {
  assert.equal(agendaHref("dia", today, "&novo=" + today), "/agenda?v=dia&d=2026-12-10&novo=2026-12-10");
  const s = byTime([{ time: "14:00" }, { time: null }, { time: "06:30" }]);
  assert.deepEqual(s.map((x) => x.time), [null, "06:30", "14:00"]);
});
