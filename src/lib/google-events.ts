// Converte diárias e prazos em eventos da API do Google Calendar (puro, testável).
const TZ = "America/Sao_Paulo";
// marca dos eventos criados pelo SETDESK na agenda da pessoa
export const MARK = "setdesk";
const mark = { extendedProperties: { private: { [MARK]: "1" } } };

export type Shoot = { id: string; date: string; call_time: string | null; wrap_time: string | null; title: string; location: string | null; project: string };
export type Deadline = { id: string; date: string; project: string };

const nextDay = (d: string) => new Date(Date.parse(d + "T00:00:00Z") + 86_400_000).toISOString().slice(0, 10);
const plusHour = (t: string) => { const [h, m] = t.split(":").map(Number); return `${String(Math.min(h + 1, 23)).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`; };
// IDs determinísticos (base32hex: a–v e 0–9) para reenviar sem duplicar
export const eventId = (kind: "d" | "p", uuid: string) => `sd${kind}${uuid.replaceAll("-", "").toLowerCase()}`;

export function toEvents(shoots: Shoot[], deadlines: Deadline[]) {
  return [
    ...shoots.map((s) => ({
      ...mark,
      id: eventId("d", s.id),
      summary: `🎬 ${s.title} · ${s.project}`,
      location: s.location ?? undefined,
      ...(s.call_time
        ? { start: { dateTime: `${s.date}T${s.call_time}`, timeZone: TZ }, end: { dateTime: `${s.date}T${s.wrap_time ?? plusHour(s.call_time)}`, timeZone: TZ } }
        : { start: { date: s.date }, end: { date: nextDay(s.date) } }),
    })),
    ...deadlines.map((d) => ({ ...mark, id: eventId("p", d.id), summary: `📦 Entrega · ${d.project}`, start: { date: d.date }, end: { date: nextDay(d.date) } })),
  ];
}

