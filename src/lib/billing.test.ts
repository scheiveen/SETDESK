import { test } from "node:test";
import assert from "node:assert/strict";
import { trialDaysLeft, yearlySavings } from "./billing.ts";

test("dias de teste e economia do anual", () => {
  const now = Date.parse("2026-11-29T12:00:00Z");
  assert.equal(trialDaysLeft("2026-12-13T12:00:00Z", now), 14);
  assert.equal(trialDaysLeft("2026-11-29T18:00:00Z", now), 1);
  assert.equal(trialDaysLeft("2026-11-01T00:00:00Z", now), 0);
  assert.equal(yearlySavings(10_000, 100_000), 20_000);
  assert.equal(yearlySavings(null, 100_000), 0);
});
