import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_DOCK, DEFAULT_SIDE, parseNav } from "./nav.ts";

test("menu personalizado: valida, mantém Configurações e cai no padrão quando inválido", () => {
  assert.deepEqual(parseNav(undefined), { side: DEFAULT_SIDE, dock: DEFAULT_DOCK });
  const r = parseNav({ side: ["projetos", "xpto", "painel", "projetos"], dock: ["clientes", "agenda", "painel", "projetos", "financeiro"] });
  assert.deepEqual(r.side, ["projetos", "painel", "configuracoes"]);
  assert.deepEqual(r.dock, ["clientes", "agenda", "painel", "projetos"]);
  assert.deepEqual(parseNav({ dock: ["painel"] }).dock, DEFAULT_DOCK);
});
