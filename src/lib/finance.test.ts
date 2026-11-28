import { test } from "node:test";
import assert from "node:assert/strict";
import { summarize } from "./finance.ts";

test("margem do projeto", () => {
  const m = summarize(
    [
      { kind: "receita", status: "pago", amount_cents: 10000 },
      { kind: "receita", status: "atrasado", amount_cents: 10000 },
      { kind: "receita", status: "cancelado", amount_cents: 99999 },
      { kind: "despesa", status: "pago", amount_cents: 2000 },
    ],
    [{ rate_cents: 3000 }],
    [{ cost_cents: 1000 }],
  );
  assert.deepEqual(m, { receita: 20000, recebido: 10000, pendente: 10000, atrasado: 10000, custos: 6000, margem: 14000, margemPct: 70 });
  assert.equal(summarize([], [], []).margemPct, null);
});
