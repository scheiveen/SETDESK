import { test } from "node:test";
import assert from "node:assert/strict";
import { founderPrice, isBlocked, trialDaysLeft, yearlySavings } from "./billing.ts";

test("dias de teste e economia do anual", () => {
  const now = Date.parse("2026-11-29T12:00:00Z");
  assert.equal(trialDaysLeft("2026-12-13T12:00:00Z", now), 14);
  assert.equal(trialDaysLeft("2026-11-29T18:00:00Z", now), 1);
  assert.equal(trialDaysLeft("2026-11-01T00:00:00Z", now), 0);
  assert.equal(yearlySavings(10_000, 100_000), 20_000);
  assert.equal(yearlySavings(null, 100_000), 0);
});

test("preço de fundador: 30% off em reais inteiros", () => {
  assert.equal(founderPrice(5900), 4100);
  assert.equal(founderPrice(11900), 8300);
  assert.equal(founderPrice(249000), 174300);
});

test("bloqueio: teste vencido, cancelada, atrasada além da carência", () => {
  const now = Date.parse("2026-12-20T12:00:00Z");
  const base = { trial_ends_at: "2026-12-13T00:00:00Z", current_period_end: null };
  assert.equal(isBlocked({ ...base, status: "teste" }, now), true);
  assert.equal(isBlocked({ ...base, status: "teste", trial_ends_at: "2026-12-25T00:00:00Z" }, now), false);
  assert.equal(isBlocked({ ...base, status: "ativa" }, now), false);
  assert.equal(isBlocked({ ...base, status: "cancelada" }, now), true);
  assert.equal(isBlocked({ ...base, status: "atrasada", current_period_end: "2026-12-15T00:00:00Z" }, now), false); // carência até 22/12
  assert.equal(isBlocked({ ...base, status: "atrasada", current_period_end: "2026-12-01T00:00:00Z" }, now), true);
  assert.equal(isBlocked({ ...base, status: "ativa", current_period_end: "2026-12-15T00:00:00Z" }, now), false);
  assert.equal(isBlocked({ ...base, status: "ativa", current_period_end: "2026-12-01T00:00:00Z" }, now), true); // webhook de atraso não chegou
});
