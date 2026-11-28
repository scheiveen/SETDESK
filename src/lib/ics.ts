// Feed iCalendar (RFC 5545) da agenda: diárias com horário e prazos de entrega como dia inteiro.
type Shoot = { id: string; date: string; call_time: string | null; wrap_time: string | null; title: string; location: string | null; project: string };
type Deadline = { id: string; date: string; project: string };

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const ymd = (d: string) => d.replaceAll("-", "");
const hms = (t: string) => t.replaceAll(":", "").padEnd(6, "0").slice(0, 6);
const nextDay = (d: string) => new Date(Date.parse(d + "T00:00:00Z") + 86_400_000).toISOString().slice(0, 10);
// RFC 5545: linhas de no máximo 75 octetos, continuação com espaço
const fold = (line: string) => {
  const out: string[] = [];
  let cur = "";
  for (const ch of line) {
    if (new TextEncoder().encode(cur + ch).length > 75) { out.push(cur); cur = " " + ch; } else cur += ch;
  }
  return [...out, cur].join("\r\n");
};

export function buildIcs(name: string, shoots: Shoot[], deadlines: Deadline[], now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const ev: string[][] = [
    ...shoots.map((s) => [
      "BEGIN:VEVENT", `UID:diaria-${s.id}@setdesk`, `DTSTAMP:${stamp}`,
      ...(s.call_time
        ? [`DTSTART;TZID=America/Sao_Paulo:${ymd(s.date)}T${hms(s.call_time)}`, `DTEND;TZID=America/Sao_Paulo:${ymd(s.date)}T${hms(s.wrap_time ?? s.call_time)}`]
        : [`DTSTART;VALUE=DATE:${ymd(s.date)}`, `DTEND;VALUE=DATE:${ymd(nextDay(s.date))}`]),
      `SUMMARY:${esc(`🎬 ${s.title} · ${s.project}`)}`,
      ...(s.location ? [`LOCATION:${esc(s.location)}`] : []),
      "END:VEVENT",
    ]),
    ...deadlines.map((d) => [
      "BEGIN:VEVENT", `UID:entrega-${d.id}@setdesk`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(d.date)}`, `DTEND;VALUE=DATE:${ymd(nextDay(d.date))}`,
      `SUMMARY:${esc(`Entrega · ${d.project}`)}`, "END:VEVENT",
    ]),
  ];
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SETDESK//Agenda//PT", "CALSCALE:GREGORIAN", `X-WR-CALNAME:${esc(`${name} · SETDESK`)}`, "X-WR-TIMEZONE:America/Sao_Paulo", ...ev.flat(), "END:VCALENDAR"]
    .map(fold)
    .join("\r\n") + "\r\n";
}
