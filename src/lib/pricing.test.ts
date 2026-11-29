import { test } from "node:test";
import assert from "node:assert/strict";
import { marginOf, priceFor } from "./pricing.ts";

test("preço pela margem cobre custos, imposto e margem", () => {
  // custos R$ 6.000, imposto 6%, margem 40%: 6000 / 0,54 = 11.111,11 → R$ 11.120
  assert.equal(priceFor(600_000, 6, 40), 1_112_000);
  assert.equal(marginOf(1_112_000, 600_000, 6), 40);
  assert.equal(priceFor(600_000, 50, 50), null);
  assert.equal(marginOf(0, 100, 6), null);
});
