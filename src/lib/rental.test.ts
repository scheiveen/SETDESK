import { test } from "node:test";
import assert from "node:assert/strict";
import { suggestDaily } from "./rental.ts";

test("diária sugerida no meio da faixa, em reais inteiros", () => {
  // FX6 de R$ 40.000 na faixa padrão (2,5%–3,5%): R$ 1.000 a R$ 1.400, sugestão R$ 1.200
  assert.deepEqual(suggestDaily(4_000_000, "padrao"), { min: 100_000, max: 140_000, suggested: 120_000, pct: 3 });
  // bateria de R$ 450 na faixa de desgaste (4%–5%): R$ 18 a R$ 23 (22,50 arredonda), sugestão R$ 20
  assert.deepEqual(suggestDaily(45_000, "desgaste"), { min: 1_800, max: 2_300, suggested: 2_000, pct: 4.5 });
});
