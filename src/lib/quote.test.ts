import { test } from "node:test";
import assert from "node:assert/strict";
import { parsePlanParts, splitTotal } from "./quote.ts";

test("parcelas somam o total, a última absorve o arredondamento", () => {
  const s = splitTotal(1000, [{ label: "a", pct: 33, due: 0 }, { label: "b", pct: 33, due: 30 }, { label: "c", pct: 34, due: null }]);
  assert.deepEqual(s.map((p) => p.amount), [330, 330, 340]);
  assert.equal(splitTotal(1001, [{ label: "a", pct: 50, due: 0 }, { label: "b", pct: 50, due: null }]).reduce((a, p) => a + p.amount, 0), 1001);
});

test("forma personalizada precisa somar 100%", () => {
  assert.match(parsePlanParts([{ label: "", pct: "40", due: "0" }, { label: "", pct: "50", due: "entrega" }]) as string, /90%/);
  const ok = parsePlanParts([{ label: "Sinal", pct: "40", due: "0" }, { label: "", pct: "60", due: "entrega" }, { label: "", pct: "", due: "0" }]);
  assert.deepEqual(ok, [{ label: "Sinal", pct: 40, due: 0 }, { label: "Parcela 2/2", pct: 60, due: null }]);
  assert.equal(typeof parsePlanParts([{ label: "", pct: "", due: "0" }]), "string");
});
