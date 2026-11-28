import { test } from "node:test";
import assert from "node:assert/strict";
import { eventId, toEvents } from "./google-events.ts";

test("eventId usa só caracteres base32hex aceitos pelo Google", () => {
  const id = eventId("d", "3F2A9C1E-0000-4b5c-9d8e-ABCDEF012345");
  assert.match(id, /^[a-v0-9]{5,1024}$/);
  assert.equal(id, "sdd3f2a9c1e00004b5c9d8eabcdef012345");
});

test("toEvents: diária com horário, sem horário e prazo de entrega", () => {
  const [timed, allDay, deadline] = toEvents(
    [
      { id: "a", date: "2026-12-01", call_time: "06:30:00", wrap_time: null, title: "Diária 1", location: "Estúdio", project: "Clipe" },
      { id: "b", date: "2026-12-31", call_time: null, wrap_time: null, title: "Diária 2", location: null, project: "Clipe" },
    ],
    [{ id: "c", date: "2026-12-12", project: "Clipe" }],
  );
  assert.deepEqual(timed.start, { dateTime: "2026-12-01T06:30:00", timeZone: "America/Sao_Paulo" });
  assert.deepEqual(timed.end, { dateTime: "2026-12-01T07:30:00", timeZone: "America/Sao_Paulo" });
  assert.deepEqual(allDay.end, { date: "2027-01-01" });
  assert.equal(deadline.summary, "📦 Entrega · Clipe");
});
