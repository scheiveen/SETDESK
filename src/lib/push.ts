import "server-only";
import webpush from "web-push";
import { after } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { PLATFORM_ALERT_EMAIL } from "@/lib/asaas";

// Avisos no celular (Web Push). Chaves VAPID: NEXT_PUBLIC_VAPID_PUBLIC_KEY e VAPID_PRIVATE_KEY
// (gerar uma vez com `npx web-push generate-vapid-keys`). Os aparelhos são lidos pela função push_targets,
// protegida pelo mesmo segredo do cron (CRON_SECRET), porque os eventos chegam sem login (cliente, Asaas).
export const pushConfigured = () => !!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && !!process.env.VAPID_PRIVATE_KEY && !!process.env.CRON_SECRET;

export type PushKind = "org" | "quote" | "review" | "contract" | "slug";
export type PushMessage = { title: string; body: string; url: string };

async function send(kind: PushKind, key: string, msg: PushMessage) {
  const secret = process.env.CRON_SECRET!;
  const supabase = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  const { data } = await supabase.rpc("push_targets", { p_secret: secret, p_kind: kind, p_key: key });
  const subs = (data ?? []) as unknown as { endpoint: string; p256dh: string; auth: string }[];
  webpush.setVapidDetails(`mailto:${PLATFORM_ALERT_EMAIL}`, process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);
  const payload = JSON.stringify(msg);
  await Promise.all(subs.map((s) =>
    webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 86_400 }).catch(async (e: { statusCode?: number }) => {
      // aparelho desinstalou ou revogou a permissão: sai da lista
      if (e.statusCode === 404 || e.statusCode === 410) await supabase.rpc("push_forget", { p_secret: secret, p_endpoint: s.endpoint });
    }),
  ));
}

// Dispara depois de responder: aviso no celular nunca atrasa nem derruba a ação de quem gerou o evento.
export function notify(kind: PushKind, key: string, msg: PushMessage) {
  if (!pushConfigured()) return;
  after(() => send(kind, key, msg).catch(() => null));
}
