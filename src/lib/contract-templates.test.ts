import { test } from "node:test";
import assert from "node:assert/strict";
import { TEMPLATES, fillTemplate } from "./contract-templates.ts";

test("preenche os campos e mantém os desconhecidos", () => {
  assert.equal(fillTemplate("{{a}} e {{b}}", { a: "X" }), "X e {{b}}");
  const out = fillTemplate(TEMPLATES.servico.body, { cliente: "Ana", rodadas: "3" });
  assert.match(out, /CONTRATANTE: Ana/);
  assert.match(out, /Estão incluídas 3 rodadas/);
  // todo campo usado nos modelos é preenchido pelo gerador de contratos
  const fields = new Set(Object.values(TEMPLATES).flatMap((t) => [...t.body.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1])));
  const filled = ["produtora", "cliente", "cliente_documento", "cliente_endereco", "cliente_responsavel", "produtora_razao", "produtora_documento", "produtora_endereco", "produtora_responsavel", "dados_pagamento", "projeto", "valor", "pagamento", "entrega", "rodadas", "rodada_extra", "data"];
  assert.deepEqual([...fields].filter((f) => !filled.includes(f)), []);
});
