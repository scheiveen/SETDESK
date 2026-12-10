import { test } from "node:test";
import assert from "node:assert/strict";
import { TtlCache } from "./ttl-cache.ts";

test("devolve o valor até expirar", () => {
  let t = 0;
  const c = new TtlCache<string>(10, () => t);
  c.set("a", "x", 60_000);
  assert.equal(c.get("a"), "x");
  t = 59_999;
  assert.equal(c.get("a"), "x");
  t = 60_000;
  assert.equal(c.get("a"), undefined);
  assert.equal(c.size, 0);
});

test("respeita o tamanho máximo, tirando o mais antigo", () => {
  const c = new TtlCache<number>(2, () => 0);
  c.set("a", 1, 1000);
  c.set("b", 2, 1000);
  c.set("c", 3, 1000);
  assert.equal(c.get("a"), undefined);
  assert.equal(c.get("b"), 2);
  assert.equal(c.get("c"), 3);
});

test("apaga por prefixo (invalidação ao criar, editar ou apagar evento)", () => {
  const c = new TtlCache<number>(10, () => 0);
  c.set("u1|2026-12-01|2026-12-07|", 1, 1000);
  c.set("u1|2026-12-08|2026-12-14|", 2, 1000);
  c.set("u2|2026-12-01|2026-12-07|", 3, 1000);
  c.deletePrefix("u1|");
  assert.equal(c.get("u1|2026-12-01|2026-12-07|"), undefined);
  assert.equal(c.get("u1|2026-12-08|2026-12-14|"), undefined);
  assert.equal(c.get("u2|2026-12-01|2026-12-07|"), 3);
});
