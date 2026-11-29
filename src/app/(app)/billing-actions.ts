"use server";

import { refresh } from "next/cache";
import { requireOrg } from "@/lib/org";
import { money, str } from "@/lib/form";
import { PLATFORM_HOOK_EVENTS, PLATFORM_HOOK_PATH, ensureWebhookAt, platformAsaas } from "@/lib/asaas";
import { todaySP } from "@/lib/dates";
import { founderPrice } from "@/lib/billing";

type S = { error?: string; ok?: string };

// Dono/admin escolhe o plano e o ciclo. A função no banco confere permissão e limite de pessoas;
// com a conta Asaas da plataforma configurada, cria (ou ajusta) a assinatura e devolve o link de pagamento.
export async function choosePlan(_: S, f: FormData): Promise<S> {
  const { supabase, org, user } = await requireOrg();
  const cycle = str(f, "cycle") === "anual" ? "anual" : "mensal";
  const planId = str(f, "plan");
  const { error } = await supabase.rpc("choose_plan", { p_plan: planId, p_cycle: cycle });
  if (error) return { error: error.message.includes("só o dono") ? "Só o dono ou um admin da produtora muda o plano." : error.message };
  const pay = platformAsaas();
  if (!pay) { refresh(); return { ok: "Plano escolhido. O pagamento pelo Asaas será liberado em breve." }; }

  const [{ data: plan }, { data: sub }, { data: o }, { data: founder }] = await Promise.all([
    supabase.from("billing_plans").select("name, price_month_cents, price_year_cents").eq("id", planId).single(),
    supabase.from("subscriptions").select("status, trial_ends_at, asaas_customer_id, asaas_subscription_id").eq("org_id", org.id).single(),
    supabase.from("organizations").select("legal_name, document").eq("id", org.id).single(),
    supabase.rpc("org_is_founder", { p_org: org.id }),
  ]);
  const list = cycle === "anual" ? plan?.price_year_cents : plan?.price_month_cents;
  const cents = list && founder ? founderPrice(list) : list;
  if (!plan || !sub || !cents) return { error: "Este plano ainda não tem preço." };
  const doc = (str(f, "document") || o?.document || "").replace(/\D/g, "");
  if (doc.length !== 11 && doc.length !== 14) return { error: "Informe o CPF ou CNPJ da produtora para emitir a cobrança." };
  if (doc !== (o?.document ?? "").replace(/\D/g, "")) await supabase.from("organizations").update({ document: doc }).eq("id", org.id);

  try {
    const customer = sub.asaas_customer_id ?? (await pay.call<{ id: string }>("/customers", {
      name: o?.legal_name || org.name, cpfCnpj: doc, email: user.email, externalReference: org.id, notificationDisabled: false,
    })).id;
    const value = cents / 100, asaasCycle = cycle === "anual" ? "YEARLY" : "MONTHLY", description = `SETDESK · plano ${plan.name} (${cycle})${founder ? " · preço de fundador" : ""}`;
    let subscription = sub.asaas_subscription_id;
    if (subscription) {
      await pay.call(`/subscriptions/${subscription}`, { value, cycle: asaasCycle, description, updatePendingPayments: true }, "PUT");
    } else {
      // no teste, a primeira cobrança vence quando o teste acaba
      const trialEnd = sub.trial_ends_at.slice(0, 10), today = todaySP();
      subscription = (await pay.call<{ id: string }>("/subscriptions", {
        customer, billingType: "UNDEFINED", value, cycle: asaasCycle, description, externalReference: org.id,
        nextDueDate: sub.status === "teste" && trialEnd > today ? trialEnd : today,
      })).id;
    }
    const { data: pending } = await pay.call<{ data: { invoiceUrl: string }[] }>(`/subscriptions/${subscription}/payments?status=PENDING&limit=1`);
    const payUrl = pending[0]?.invoiceUrl ?? "";
    const { error: linkErr } = await supabase.rpc("link_asaas_subscription", { p_customer: customer, p_subscription: subscription, p_pay_url: payUrl });
    if (linkErr) return { error: "A cobrança foi criada, mas não deu para salvar. Tente de novo." };
    refresh();
    return { ok: "Plano escolhido. A cobrança foi gerada: pague por Pix, boleto ou cartão." };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

// Registra o webhook das assinaturas na conta Asaas da plataforma (uma vez, ou de novo se mudar o endereço).
export async function connectPlatformWebhook(): Promise<S> {
  const { supabase, user } = await requireOrg();
  const pay = platformAsaas();
  if (!pay) return { error: "Falta a chave ASAAS_PLATFORM_KEY no servidor." };
  const { data: token, error } = await supabase.rpc("platform_asaas_token");
  if (error || !token) return { error: "Sem permissão." };
  try {
    const r = await ensureWebhookAt(pay.env, pay.key, PLATFORM_HOOK_PATH, token, user.email ?? "", PLATFORM_HOOK_EVENTS);
    return r === "ok" ? { ok: `Webhook conectado (${pay.env === "production" ? "produção" : "sandbox"}).` } : { error: "Defina APP_URL com https para conectar o webhook." };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

// Preços dos planos: só o administrador da plataforma (a regra no banco garante).
export async function savePlanPrices(_: S, f: FormData): Promise<S> {
  const { supabase } = await requireOrg();
  const { data: admin } = await supabase.rpc("is_platform_admin");
  if (!admin) return { error: "Sem permissão." };
  for (const id of f.getAll("id").map(String)) {
    const month = money(f, `month_${id}`), year = money(f, `year_${id}`);
    const { error } = await supabase.from("billing_plans").update({ price_month_cents: month || null, price_year_cents: year || null }).eq("id", id);
    if (error) return { error: "Não foi possível salvar." };
  }
  refresh();
  return { ok: "Preços salvos." };
}
