import { test } from "node:test";
import assert from "node:assert/strict";
import { brandVars, contrast } from "./accent.ts";

const CARD = { ilha: "#131313", papel: "#FBF9F4" } as const;

test("marca que some no fundo ganha versão legível (preto no escuro, branco no claro)", () => {
  for (const [color, theme] of [["#000000", "ilha"], ["#FFFFFF", "papel"], ["#0B1E4A", "ilha"], ["#FACC15", "papel"], ["#FF4D17", "ilha"], ["#2563EB", "papel"]] as const) {
    const v = brandVars({ color, theme });
    assert.ok(contrast(v["--sinal-ink"], CARD[theme]) >= 4.5, `texto ${color} em ${theme}`);
    assert.ok(contrast(v["--sinal"], CARD[theme]) >= 1.6, `bloco ${color} em ${theme}`);
    assert.ok(contrast(v["--on-sinal"], v["--sinal"]) >= 4.5, `texto sobre o bloco ${color} em ${theme}`);
  }
});

test("cor que já aparece fica como a produtora escolheu", () => {
  assert.equal(brandVars({ color: "#2563EB", theme: "papel" })["--sinal"], "#2563EB");
  assert.deepEqual(brandVars({ color: null, theme: "ilha" }), {});
});
