import { timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { todaySP } from "@/lib/dates";
import { deliveryExpiryEmail, deliveryWarnWindow, dueWindow, reminderEmail, reminderStage } from "@/lib/cobranca";
import { emailConfigured, sendEmail } from "@/lib/email";
import { dateSP } from "@/lib/report";
import { isBlocked } from "@/lib/billing";

type Row = {
  org_id: string; sub: Parameters<typeof isBlocked>[0] | null;
  id: string; description: string; amount_cents: number; due_date: string; status: string; invoice_url: string | null; created_at: string;
  project_title: string; client_name: string | null; client_email: string | null;
  org_name: string; org_email: string | null; org_whatsapp: string | null; pix_key: string | null; sent: string[];
};

type Delivery = {
  org_id: string;
  id: string; title: string; token: string; expires_at: string; project_title: string; client_name: string | null; client_email: string | null;
  org_name: string; org_email: string | null; org_whatsapp: string | null;
};

// shortcut: teto de e-mails por produtora a cada execução (1 por dia), para conta de teste não virar disparador de spam; subir se uma produtora real passar disso
const MAX_PER_ORG = 50;

function sameSecret(got: string, expected: string) {
  const a = Buffer.from(got), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Lembretes de cobrança e aviso de entrega perto de expirar. Chamado 1x por dia pelo cron da Vercel (vercel.json), que manda
// "Authorization: Bearer <CRON_SECRET>". ?dry=1 só lista o que sairia, sem enviar nem gravar.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !sameSecret(req.headers.get("authorization") ?? "", `Bearer ${secret}`)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const dry = new URL(req.url).searchParams.get("dry") === "1";
  if (!dry && !emailConfigured()) return Response.json({ error: "e-mail não configurado (RESEND_API_KEY e EMAIL_FROM)" }, { status: 503 });

  const today = todaySP();
  const { from, to } = dueWindow(today);
  const supabase = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  const { data, error } = await supabase.rpc("billing_reminder_candidates", { p_secret: secret, p_from: from, p_to: to });
  if (error) return Response.json({ error: error.message.includes("token") ? "segredo não cadastrado no banco" : "erro ao ler cobranças" }, { status: 500 });

  const perOrg = new Map<string, number>();
  const overCap = (org: string) => {
    const n = (perOrg.get(org) ?? 0) + 1;
    perOrg.set(org, n);
    return n > MAX_PER_ORG;
  };
  const out = { today, checked: 0, sent: 0, failed: 0, noEmail: 0, blocked: 0, capped: 0, planned: [] as { id: string; stage: string }[] };
  for (const r of (data ?? []) as unknown as Row[]) {
    out.checked++;
    const stage = reminderStage({ due_date: r.due_date, status: r.status, created_on: dateSP(r.created_at), sent: r.sent }, today);
    if (!stage) continue;
    if (!r.client_email) { out.noEmail++; continue; }
    if (r.sub && isBlocked(r.sub)) { out.blocked++; continue; } // assinatura bloqueada não dispara e-mail
    if (overCap(r.org_id)) { out.capped++; continue; }
    out.planned.push({ id: r.id, stage });
    if (dry) continue;

    const { data: claimed } = await supabase.rpc("billing_reminder_claim", { p_secret: secret, p_transaction: r.id, p_stage: stage, p_to: r.client_email });
    if (!claimed) continue; // outra execução já pegou
    const mail = reminderEmail({
      stage, clientName: r.client_name, orgName: r.org_name, project: r.project_title, description: r.description,
      amountCents: r.amount_cents, dueDate: r.due_date, payUrl: r.invoice_url, pixKey: r.pix_key,
      orgContact: [r.org_email, r.org_whatsapp].filter(Boolean).join(" · ") || null,
    });
    let fail: string | null = null;
    try {
      await sendEmail({ to: r.client_email, subject: mail.subject, text: mail.text, replyTo: r.org_email, fromName: r.org_name });
      out.sent++;
    } catch (e) {
      fail = (e as Error).message || "falha no envio";
      out.failed++;
    }
    await supabase.rpc("billing_reminder_done", { p_secret: secret, p_transaction: r.id, p_stage: stage, p_error: fail ?? undefined });
  }
  // Aviso de link de entrega perto de expirar (um por entrega).
  const w = deliveryWarnWindow(today);
  const { data: dels, error: delErr } = await supabase.rpc("delivery_expiry_candidates", { p_secret: secret, p_from: w.from, p_to: w.to });
  const deliveries = { checked: 0, sent: 0, failed: 0, noEmail: 0, capped: 0, planned: [] as string[], error: delErr ? "erro ao ler entregas" : undefined };
  const base = process.env.APP_URL?.replace(/\/$/, "") ?? new URL(req.url).origin;
  for (const d of (dels ?? []) as unknown as Delivery[]) {
    deliveries.checked++;
    if (!d.client_email) { deliveries.noEmail++; continue; }
    if (overCap(d.org_id)) { deliveries.capped++; continue; }
    deliveries.planned.push(d.id);
    if (dry) continue;
    const { data: claimed } = await supabase.rpc("delivery_expiry_claim", { p_secret: secret, p_delivery: d.id, p_claim: true });
    if (!claimed) continue;
    const mail = deliveryExpiryEmail({
      clientName: d.client_name, orgName: d.org_name, project: d.project_title, title: d.title, expiresAt: d.expires_at,
      url: `${base}/e/${d.token}`, orgContact: [d.org_email, d.org_whatsapp].filter(Boolean).join(" · ") || null,
    });
    try {
      await sendEmail({ to: d.client_email, subject: mail.subject, text: mail.text, replyTo: d.org_email, fromName: d.org_name });
      deliveries.sent++;
    } catch {
      deliveries.failed++;
      await supabase.rpc("delivery_expiry_claim", { p_secret: secret, p_delivery: d.id, p_claim: false }); // tenta de novo amanhã
    }
  }
  return Response.json({ ok: true, dry, ...out, deliveries });
}
