import "server-only";
import { createHash } from "node:crypto";
import { after } from "next/server";
import type { createClient } from "@/lib/supabase/server";
import { MARK, toEvents, type Deadline, type Shoot } from "./google-events.ts";
import { TtlCache } from "./ttl-cache.ts";
import { addDays, todaySP } from "./dates.ts";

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
  return (await r.json()) as { access_token: string; expires_in?: number; refresh_token?: string; id_token?: string };
}

export const exchangeCode = (code: string, origin: string) =>
  token({ grant_type: "authorization_code", code, redirect_uri: redirectUri(origin) });

// Access token em cache até 1 min antes de vencer (o Google dá ~1 h): sem um POST no Google a cada clique.
// Chave = hash do refresh token (nunca o token em texto); reconectar a conta gera outro refresh token e outra chave.
const tokens = new TtlCache<string>(1000);
const keyOf = (refresh: string) => createHash("sha256").update(refresh).digest("base64url");
async function accessFrom(refresh: string) {
  const k = keyOf(refresh);
  const hit = tokens.get(k);
  if (hit) return hit;
  const t = await token({ grant_type: "refresh_token", refresh_token: refresh });
  tokens.set(k, t.access_token, Math.max(0, (t.expires_in ?? 3600) - 60) * 1000);
  return t.access_token;
}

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
  // só o recente e o futuro: reenviar todo o histórico a cada sync deixava a sincronização mais lenta a cada mês
  const from = addDays(todaySP(), -30);
  const events = toEvents(cal.shoots.filter((s) => s.date >= from), cal.deadlines.filter((d) => d.date >= from));
  // 10 por vez: um por um ficava lento com a agenda cheia; tudo junto esbarra no limite do Google
  for (let i = 0; i < events.length; i += 10) {
    await Promise.all(events.slice(i, i + 10).map(async (ev) => {
      const put = await gcal(access, "PUT", `/calendars/${calId}/events/${ev.id}`, { ...ev, status: "confirmed" });
      if (put.status === 404) await gcal(access, "POST", `/calendars/${calId}/events`, ev);
    }));
  }
  // só eventos marcados pelo SETDESK; shortcut: primeira página (até 2500), paginar se passar disso
  const list = await gcal(access, "GET", `/calendars/${calId}/events?maxResults=2500&timeMin=${from}T00:00:00-03:00&privateExtendedProperty=${encodeURIComponent(MARK + "=1")}`);
  if (list.ok) {
    const keep = new Set(events.map((e) => e.id));
    const { items = [] } = (await list.json()) as { items?: { id: string }[] };
    for (const it of items) if (!keep.has(it.id)) await gcal(access, "DELETE", `/calendars/${calId}/events/${it.id}`);
  }
  await supabase.from("google_connections").update({ synced_at: new Date().toISOString() }).eq("user_id", conn.user_id);
  return { ok: true as const, count: events.length };
}

// Depois de mudar diária ou prazo: sincroniza a agenda de quem fez a mudança, em segundo plano.
// shortcut: a agenda dos outros membros se atualiza quando eles abrem a Agenda (listGoogleEvents → stale);
// sincronizar todos na hora pede um job com acesso aos tokens de todos.
export function syncLater(supabase: Supa, orgId: string) {
  after(() => syncGoogle(supabase, orgId).catch(() => null));
}

// ---- Agenda do Google dentro do SETDESK (ver, criar, editar, apagar) ----

export type GEvent = { id: string; title: string; date: string; start: string | null; end: string | null; location: string | null; description: string | null; link: string | null; ours: boolean };

// Compromissos do Google por usuário e período, por 60 s (a Agenda troca de Dia/Semana/Mês sem esperar o Google).
// Criar, editar ou apagar evento pelo SETDESK limpa o cache do usuário; mudanças feitas direto no Google aparecem em até 1 min.
const EVENTS_TTL = 60_000;
const events = new TtlCache<GEvent[]>(500);

async function connection(supabase: Supa) {
  const { data } = await supabase.from("google_connections").select("user_id, refresh_token, synced_at").maybeSingle();
  if (!data) return null;
  return { user: data.user_id, access: await accessFrom(data.refresh_token), cal: "primary", syncedAt: data.synced_at };
}

// Última sincronização há mais de 10 minutos: a página dispara syncLater depois de responder (fora do caminho crítico).
const isStale = (syncedAt: string | null) => !syncedAt || Date.now() - Date.parse(syncedAt) > 10 * 60_000;

// Compromissos entre duas datas (inclusive), no fuso de São Paulo. null = Google não conectado.
// `version` vem de um cookie trocado a cada mudança: invalida o cache também nas outras instâncias da função.
export async function listGoogleEvents(supabase: Supa, from: string, to: string, version = ""): Promise<{ events: GEvent[]; stale: boolean } | null> {
  const c = await connection(supabase).catch(() => null);
  if (!c) return null;
  const stale = isStale(c.syncedAt);
  const key = `${c.user}|${from}|${to}|${version}`;
  const hit = events.get(key);
  if (hit) return { events: hit, stale };
  const q = new URLSearchParams({ timeMin: `${from}T00:00:00-03:00`, timeMax: `${to}T23:59:59-03:00`, singleEvents: "true", orderBy: "startTime", maxResults: "2500", timeZone: TZ });
  const r = await gcal(c.access, "GET", `/calendars/${c.cal}/events?${q}`).catch(() => null); // fora do ar ou lento: Agenda abre sem o Google
  if (!r?.ok) return null;
  type Raw = { id: string; summary?: string; location?: string; description?: string; htmlLink?: string; start: { date?: string; dateTime?: string }; end: { date?: string; dateTime?: string }; extendedProperties?: { private?: Record<string, string> } };
  const { items = [] } = (await r.json()) as { items?: Raw[] };
  const list = items.map((e) => ({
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
  events.set(key, list, EVENTS_TTL);
  return { events: list, stale };
}

// Cookie com a versão da agenda do Google: as actions trocam o valor depois de criar, editar ou apagar.
export const GCAL_VERSION_COOKIE = "sd_gcal_v";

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
  events.deletePrefix(`${c.user}|`);
  if (!r.ok) throw new Error(`O Google recusou (${r.status})`);
}

export async function deleteGoogleEvent(supabase: Supa, id: string) {
  const c = await connection(supabase);
  if (!c) throw new Error("Google Calendar não conectado");
  const r = await gcal(c.access, "DELETE", `/calendars/${c.cal}/events/${encodeURIComponent(id)}`);
  events.deletePrefix(`${c.user}|`);
  if (!r.ok && r.status !== 410) throw new Error(`O Google recusou (${r.status})`);
}
