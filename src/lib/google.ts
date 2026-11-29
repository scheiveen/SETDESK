import "server-only";
import { after } from "next/server";
import type { createClient } from "@/lib/supabase/server";
import { MARK, toEvents, type Deadline, type Shoot } from "./google-events.ts";

// Google Calendar via OAuth 2.0, por usuário (tabela google_connections), na agenda principal dele: o SETDESK lê os
// compromissos, cria/edita/apaga eventos e mantém lá as diárias e os prazos de entrega
// (marcados com extendedProperties.private.setdesk para nunca mexer no que não é dele).
type Supa = Awaited<ReturnType<typeof createClient>>;

const SCOPES = ["openid", "email", "https://www.googleapis.com/auth/calendar"];
const API = "https://www.googleapis.com/calendar/v3";
const TZ = "America/Sao_Paulo";

export const googleConfigured = () => !!process.env.GOOGLE_CLIENT_ID && !!process.env.GOOGLE_CLIENT_SECRET;
export const redirectUri = (origin: string) => `${origin}/api/google/callback`;

export function authUrl(origin: string, state: string) {
  const q = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: redirectUri(origin),
    response_type: "code",
    scope: SCOPES.join(" "),
    access_type: "offline", // devolve refresh_token para sincronizar depois
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
}

// Google lento não pode travar a Agenda: cada chamada desiste em 8 s.
const TIMEOUT = 8_000;

async function token(body: Record<string, string>) {
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, ...body }),
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!r.ok) throw new Error(`google token ${r.status}`);
  return (await r.json()) as { access_token: string; refresh_token?: string; id_token?: string };
}

export const exchangeCode = (code: string, origin: string) =>
  token({ grant_type: "authorization_code", code, redirect_uri: redirectUri(origin) });

const accessFrom = async (refresh: string) => (await token({ grant_type: "refresh_token", refresh_token: refresh })).access_token;

export async function googleEmail(access: string) {
  const r = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${access}` }, signal: AbortSignal.timeout(TIMEOUT) });
  return r.ok ? ((await r.json()) as { email?: string }).email ?? null : null;
}

async function gcal(access: string, method: string, path: string, body?: unknown) {
  return fetch(API + path, {
    method,
    headers: { Authorization: `Bearer ${access}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(TIMEOUT),
  });
}

export async function revoke(refresh: string) {
  await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(refresh)}`, { method: "POST", signal: AbortSignal.timeout(TIMEOUT) }).catch(() => {});
}

// Envia diárias e prazos para a agenda e apaga os eventos do SETDESK que não existem mais.
// Roda com a sessão do usuário: o RLS só devolve a conexão dele.
export async function syncGoogle(supabase: Supa, orgId: string) {
  const [{ data: conn }, { data: org }] = await Promise.all([
    supabase.from("google_connections").select("user_id, refresh_token").maybeSingle(),
    supabase.from("organizations").select("calendar_token").eq("id", orgId).single(),
  ]);
  if (!conn || !org) return { ok: false as const, reason: "desconectado" };
  const { data } = await supabase.rpc("get_calendar", { p_token: org.calendar_token });
  const cal = data as unknown as { shoots: Shoot[]; deadlines: Deadline[] } | null;
  if (!cal) return { ok: false as const, reason: "sem dados" };

  const access = await accessFrom(conn.refresh_token);
  const calId = "primary";
  const events = toEvents(cal.shoots, cal.deadlines);
  for (const ev of events) {
    const put = await gcal(access, "PUT", `/calendars/${calId}/events/${ev.id}`, { ...ev, status: "confirmed" });
    if (put.status === 404) await gcal(access, "POST", `/calendars/${calId}/events`, ev);
  }
  // só eventos marcados pelo SETDESK; shortcut: primeira página (até 2500), paginar se passar disso
  const list = await gcal(access, "GET", `/calendars/${calId}/events?maxResults=2500&privateExtendedProperty=${encodeURIComponent(MARK + "=1")}`);
  if (list.ok) {
    const keep = new Set(events.map((e) => e.id));
    const { items = [] } = (await list.json()) as { items?: { id: string }[] };
    for (const it of items) if (!keep.has(it.id)) await gcal(access, "DELETE", `/calendars/${calId}/events/${it.id}`);
  }
  await supabase.from("google_connections").update({ synced_at: new Date().toISOString() }).eq("user_id", conn.user_id);
  return { ok: true as const, count: events.length };
}

// Depois de mudar diária ou prazo: sincroniza a agenda de quem fez a mudança, em segundo plano.
// shortcut: a agenda dos outros membros se atualiza quando eles abrem a Agenda (syncIfStale);
// sincronizar todos na hora pede um job com acesso aos tokens de todos.
export function syncLater(supabase: Supa, orgId: string) {
  after(() => syncGoogle(supabase, orgId).catch(() => null));
}

// ---- Agenda do Google dentro do SETDESK (ver, criar, editar, apagar) ----

export type GEvent = { id: string; title: string; date: string; start: string | null; end: string | null; location: string | null; description: string | null; link: string | null; ours: boolean };

async function connection(supabase: Supa) {
  const { data } = await supabase.from("google_connections").select("refresh_token").maybeSingle();
  if (!data) return null;
  return { access: await accessFrom(data.refresh_token), cal: "primary" };
}

// Ao abrir a Agenda: se a última sincronização passou de 10 minutos, sincroniza em segundo plano.
export async function syncIfStale(supabase: Supa, orgId: string) {
  const { data } = await supabase.from("google_connections").select("synced_at").maybeSingle();
  if (data && (!data.synced_at || Date.now() - Date.parse(data.synced_at) > 10 * 60_000)) syncLater(supabase, orgId);
}

// Compromissos entre duas datas (inclusive), no fuso de São Paulo. null = Google não conectado.
export async function listGoogleEvents(supabase: Supa, from: string, to: string): Promise<GEvent[] | null> {
  const c = await connection(supabase).catch(() => null);
  if (!c) return null;
  const q = new URLSearchParams({ timeMin: `${from}T00:00:00-03:00`, timeMax: `${to}T23:59:59-03:00`, singleEvents: "true", orderBy: "startTime", maxResults: "2500", timeZone: TZ });
  const r = await gcal(c.access, "GET", `/calendars/${c.cal}/events?${q}`).catch(() => null); // fora do ar ou lento: Agenda abre sem o Google
  if (!r?.ok) return null;
  type Raw = { id: string; summary?: string; location?: string; description?: string; htmlLink?: string; start: { date?: string; dateTime?: string }; end: { date?: string; dateTime?: string }; extendedProperties?: { private?: Record<string, string> } };
  const { items = [] } = (await r.json()) as { items?: Raw[] };
  return items.map((e) => ({
    id: e.id,
    title: e.summary ?? "(sem título)",
    date: (e.start.date ?? e.start.dateTime ?? "").slice(0, 10),
    start: e.start.dateTime?.slice(11, 16) ?? null,
    end: e.end.dateTime?.slice(11, 16) ?? null,
    location: e.location ?? null,
    description: e.description ?? null,
    link: e.htmlLink ?? null,
    ours: e.extendedProperties?.private?.[MARK] === "1",
  }));
}

export type EventInput = { title: string; date: string; start: string | null; end: string | null; location: string | null; description: string | null };

const body = (e: EventInput) => ({
  summary: e.title,
  location: e.location ?? "",
  description: e.description ?? "",
  ...(e.start
    ? { start: { dateTime: `${e.date}T${e.start}:00`, timeZone: TZ }, end: { dateTime: `${e.date}T${e.end && e.end > e.start ? e.end : e.start}:00`, timeZone: TZ } }
    : { start: { date: e.date }, end: { date: new Date(Date.parse(e.date + "T00:00:00Z") + 86_400_000).toISOString().slice(0, 10) } }),
});

export async function saveGoogleEvent(supabase: Supa, input: EventInput, id?: string) {
  const c = await connection(supabase);
  if (!c) throw new Error("Google Calendar não conectado");
  const r = id
    ? await gcal(c.access, "PATCH", `/calendars/${c.cal}/events/${encodeURIComponent(id)}`, body(input))
    : await gcal(c.access, "POST", `/calendars/${c.cal}/events`, body(input));
  if (!r.ok) throw new Error(`O Google recusou (${r.status})`);
}

export async function deleteGoogleEvent(supabase: Supa, id: string) {
  const c = await connection(supabase);
  if (!c) throw new Error("Google Calendar não conectado");
  const r = await gcal(c.access, "DELETE", `/calendars/${c.cal}/events/${encodeURIComponent(id)}`);
  if (!r.ok && r.status !== 410) throw new Error(`O Google recusou (${r.status})`);
}
