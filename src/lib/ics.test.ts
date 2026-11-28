import { test } from "node:test";
import assert from "node:assert/strict";
import { buildIcs } from "./ics.ts";

test("feed da agenda", () => {
  const ics = buildIcs("Correnteza", [{ id: "1", date: "2026-12-12", call_time: "06:30:00", wrap_time: null, title: "Diária 1", location: "Rua A, 10", project: "Clipe; Maré" }], [{ id: "p", date: "2026-12-31", project: "Clipe" }], new Date("2026-11-28T12:00:00Z"));
  assert.match(ics, /DTSTART;TZID=America\/Sao_Paulo:20261212T063000/);
  assert.match(ics, /LOCATION:Rua A\\, 10/);
  assert.match(ics, /SUMMARY:🎬 Diária 1 · Clipe\; Maré/);
  assert.match(ics, /DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101/);
  assert.ok(ics.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75));
});
