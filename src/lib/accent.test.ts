import { test } from "node:test";
import assert from "node:assert/strict";
import { accentCss, isHex, onColor } from "./accent.ts";

test("texto sobre a cor de destaque tem contraste", () => {
  assert.equal(onColor("#FACC15"), "#14120F"); // amarelo: texto escuro
  assert.equal(onColor("#1E3A8A"), "#FFFFFF"); // azul escuro: texto branco
});

test("cor inválida ou a padrão não gera CSS", () => {
  assert.equal(isHex("red"), false);
  assert.equal(accentCss("javascript:alert(1)"), "");
  assert.equal(accentCss("#ff4d17"), "");
  assert.match(accentCss("#3B82F6"), /--sinal: #3B82F6/);
});
