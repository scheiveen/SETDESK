import { test } from "node:test";
import assert from "node:assert/strict";
import { TEMPLATES, fillTemplate } from "./contract-templates.ts";

test("preenche os campos e mantém os desconhecidos", () => {
  assert.equal(fillTemplate("{{a}} e {{b}}", { a: "X" }), "X e {{b}}");
  const out = fillTemplate(TEMPLATES.servico.body, { cliente: "Ana", rodadas: "3" });
  assert.match(out, /CONTRATANTE: Ana/);
  assert.match(out, /Estão incluídas 3 rodadas/);
});
