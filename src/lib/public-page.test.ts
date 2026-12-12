import { test } from "node:test";
import assert from "node:assert/strict";
import { QUOTE_SECTIONS, parsePage, parseSteps } from "./public-page.ts";
import { bgVars, brandVars, contrast, toBrand } from "./accent.ts";

test("sem nada salvo, tudo aparece na ordem padrão e sem textos", () => {
  const p = parsePage(null);
  assert.deepEqual(p.quote.order, QUOTE_SECTIONS.map((s) => s.key));
  assert.equal(p.quote.intro, "");
  assert.equal(p.quote.blocks.length, 3);
  assert.equal(p.bg, null);
});

test("ordem salva: ignora chave estranha e repetida, e o valor nunca some", () => {
  const p = parsePage({ quote: { order: ["sobre", "x", "itens", "sobre"] }, portfolio: { order: [] } });
  assert.deepEqual(p.quote.order, ["sobre", "itens", "valor"]);
  assert.deepEqual(p.portfolio.order, []);
});

test("corta textos longos e recusa cor inválida", () => {
  const p = parsePage({ bg: "red", footer: "a".repeat(999), quote: { blocks: [{ title: 1, text: "ok" }] } });
  assert.equal(p.bg, null);
  assert.equal(p.footer.length, 300);
  assert.deepEqual(p.quote.blocks[0], { title: "", text: "ok" });
});

test("passos: um por linha, título e descrição", () => {
  assert.deepEqual(parseSteps("Reunião: alinhamos tudo\n\nGravação"), [{ t: "Reunião", d: "alinhamos tudo" }, { t: "Gravação", d: "" }]);
  assert.equal(parseSteps("a\nb\nc\nd\ne\nf\ng").length, 6);
});

test("fundo personalizado: texto legível e tema certo, em qualquer cor", () => {
  for (const bg of ["#0B1E4A", "#FFF3D6", "#E5484D", "#777777", "#000000", "#FFFFFF"]) {
    const b = toBrand({ color: "#FF4D17", theme: "ilha", page: { bg } });
    const v = bgVars(b.bg!);
    assert.ok(contrast(v["--ink"], v["--surface-raised"]) >= 4.5, `texto em ${bg}`);
    assert.ok(contrast(brandVars(b)["--sinal-ink"], v["--surface-raised"]) >= 4.5, `marca em ${bg}`);
  }
  assert.equal(toBrand({ theme: "ilha", page: { bg: "#FFF3D6" } }).theme, "papel");
  assert.equal(toBrand({ theme: "papel", page: {} }).bg, null);
});
