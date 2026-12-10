// Visões da Agenda (Dia, Semana, Mês): leitura da URL, intervalo buscado, navegação e rótulo do período.
import { addDays, weekStart } from "./dates.ts";

export type AgendaView = "dia" | "semana" | "mes";
export const VIEWS: { v: AgendaView; label: string }[] = [
  { v: "dia", label: "Dia" },
  { v: "semana", label: "Semana" },
  { v: "mes", label: "Mês" },
];

const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const isDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z")) && new Date(s + "T00:00:00Z").toISOString().startsWith(s);
const isMonth = (s: unknown): s is string => typeof s === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
const isView = (s: unknown): s is AgendaView => s === "dia" || s === "semana" || s === "mes";

// Primeiro dia do mês deslocado em n meses.
export const shiftMonth = (month: string, n: number) => {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
};

// ?v=dia|semana|mes&d=YYYY-MM-DD; o antigo ?m=YYYY-MM abre o Mês. Sem nada: Mês no computador, Semana no celular.
export function parseAgenda(q: { v?: unknown; d?: unknown; m?: unknown }, today: string, mobile = false): { view: AgendaView; date: string } {
  const legacy = isMonth(q.m) ? q.m : null;
  const view: AgendaView = isView(q.v) ? q.v : legacy ? "mes" : mobile ? "semana" : "mes";
  const date = isDate(q.d) ? q.d : legacy ? (today.startsWith(legacy) ? today : `${legacy}-01`) : today;
  return { view, date };
}

// Intervalo que a visão mostra (e que deve ser buscado no banco e no Google).
export function agendaRange(view: AgendaView, date: string): { from: string; to: string } {
  if (view === "dia") return { from: date, to: date };
  if (view === "semana") { const from = weekStart(date); return { from, to: addDays(from, 6) }; }
  const from = weekStart(date.slice(0, 7) + "-01"); // grade de 6 semanas, como antes
  return { from, to: addDays(from, 41) };
}

// Anterior/próximo: 1 dia, 1 semana ou 1 mês. No Mês, cai no dia 1 (ou em hoje, se for o mês de hoje).
export function agendaStep(view: AgendaView, date: string, dir: 1 | -1, today: string): string {
  if (view === "dia") return addDays(date, dir);
  if (view === "semana") return addDays(date, 7 * dir);
  const month = shiftMonth(date.slice(0, 7), dir);
  return today.startsWith(month) ? today : `${month}-01`;
}

export function agendaHref(view: AgendaView, date: string, extra = "") {
  return `/agenda?v=${view}&d=${date}${extra}`;
}

const parts = (d: string) => { const [y, m, day] = d.split("-").map(Number); return { y, m: MONTHS[m - 1], day }; };

// "10 de dezembro de 2026", "7 a 13 de dezembro", "30 de novembro a 6 de dezembro", "Dezembro de 2026".
// Na semana, o ano só aparece quando não é o ano de hoje ou quando a semana vira o ano.
export function agendaLabel(view: AgendaView, date: string, today: string): string {
  const a = parts(date);
  if (view === "dia") return `${a.day} de ${a.m} de ${a.y}`;
  if (view === "mes") return `${a.m[0].toUpperCase()}${a.m.slice(1)} de ${a.y}`;
  const { from, to } = agendaRange("semana", date);
  const s = parts(from), e = parts(to);
  if (s.y !== e.y) return `${s.day} de ${s.m} de ${s.y} a ${e.day} de ${e.m} de ${e.y}`;
  const year = String(e.y) === today.slice(0, 4) ? "" : ` de ${e.y}`;
  return s.m === e.m ? `${s.day} a ${e.day} de ${e.m}${year}` : `${s.day} de ${s.m} a ${e.day} de ${e.m}${year}`;
}

// Ordem dos itens no dia: dia inteiro (sem horário) primeiro, depois pelo horário.
export function byTime<T extends { time: string | null }>(items: T[]): T[] {
  return [...items].sort((x, y) => (x.time ?? "") < (y.time ?? "") ? -1 : (x.time ?? "") > (y.time ?? "") ? 1 : 0);
}
