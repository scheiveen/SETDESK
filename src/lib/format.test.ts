import { test } from "node:test";
import assert from "node:assert/strict";
import { formatBRL, splitBRL, formatPhone, formatTimecode, parseTimecode, parseBRL } from "./format.ts";

test("timecode", () => {
  assert.equal(formatTimecode(92.7), "1:32");
  assert.equal(formatTimecode(3734), "1:02:14");
  assert.equal(parseTimecode("1:32"), 92);
  assert.equal(parseTimecode("01:02:14"), 3734);
  assert.equal(parseTimecode("92"), 92);
  for (const bad of ["", "1:60", "a:10", "1::2", "1:2:3:4"]) assert.equal(parseTimecode(bad), null, bad);
});

test("parseBRL", () => {
  assert.equal(parseBRL("1.500,00"), 150000);
  assert.equal(parseBRL("R$ 150,5"), 15050);
  assert.equal(parseBRL("1500"), 150000);
  assert.equal(parseBRL("0"), 0);
  for (const bad of ["", "1,500.00", "12,345", "abc", "1.50"]) assert.equal(parseBRL(bad), null, bad);
});

test("timeAgo", async () => {
  const { timeAgo } = await import("./format.ts");
  const now = Date.parse("2026-11-28T12:00:00Z");
  assert.equal(timeAgo("2026-11-28T11:48:00Z", now), "há 12 min");
  assert.equal(timeAgo("2026-11-28T10:00:00Z", now), "há 2 h");
  assert.equal(timeAgo("2026-11-27T09:00:00Z", now), "ontem");
});

test("telefone no padrão (XX) XXXXX-XXXX", () => {
  assert.equal(formatPhone("11999990000"), "(11) 99999-0000");
  assert.equal(formatPhone("+55 11 99999-0000"), "(11) 99999-0000");
  assert.equal(formatPhone("1133334444"), "(11) 3333-4444");
  assert.equal(formatPhone("1199"), "(11) 99");
  assert.equal(formatPhone(""), "");
  assert.equal(formatPhone("+1 415 555 0100 22"), "+1 415 555 0100 22");
});

test("splitBRL separa moeda, inteiro e centavos", () => {
  for (const c of [0, 5, 123456, -123456, 1234567890]) assert.equal(splitBRL(c).join(""), formatBRL(c));
  assert.deepEqual(splitBRL(-123456).slice(1), ["1.234", ",56"]);
});
