"use server";

import { refresh } from "next/cache";
import { requireOrg } from "@/lib/org";
import { money, str } from "@/lib/form";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { PLATFORM_ALERT_EMAIL, PLATFORM_HOOK_EVENTS, PLATFORM_HOOK_PATH, ensureWebhookAt, openSubscriptionPayment, ownSubscription, platformAsaas, type AsaasPayment } from "@/lib/asaas";
import { todaySP } from "@/lib/dates";
import { founderPrice } from "@/lib/billing";

type S = { error?: string; ok?: string };

// Dono/admin escolhe o plano e o ciclo. A função no banco confere permissão e limite de pessoas;
// com a conta Asaas da plataforma configurada, cria (ou ajusta) a assinatura e devolve o link de pagamento.
export async function choosePlan(_: S, f: FormData): Promise<S> {
  const { supabase, org, user } = await requireOrg();
  const cycle = str(f, "cycle") === "anual" ? "anual" : "mensal";
  const planId = str(f, "plan");
  const p_secret = process.env.CRON_SECRET ?? ""; // o banco só aceita mudança de plano vinda do servidor
  const { data: prev } = await supabase.from("subscriptions").select("plan_id, cycle").eq("org_id", org.id).single();
  const { error } = await supabase.rpc("choose_plan", { p_plan: planId, p_cycle: cycle, p_secret });
  if (error) return { error: error.message.includes("só o dono") ? "Só o dono ou um admin da produtora muda o plano." : error.message.includes("token") ? "Troca de plano indisponível: falta o CRON_SECRET no servidor ou o cadastro dele no banco." : error.message };
  const pay = platformAsaas();
  if (!pay) { refresh(); return { ok: "Plano escolhido. O pagamento pelo Asaas será liberado em breve." }; }
  // o banco já trocou o plano: se a cobrança não acompanhar, volta ao anterior (plano e valor cobrado nunca divergem)
  const undo = async (r: S) => {
    if (prev) await supabase.rpc("choose_plan", { p_plan: prev.plan_id, p_cycle: prev.cycle, p_secret });
    return r;
  };

  const [{ data: plan }, { data: sub }, { data: o }, { data: founder }] = await Promise.all([
    supabase.from("billing_plans").select("name, price_month_cents, price_year_cents").eq("id", planId).single(),
    supabase.from("subscriptions").select("status, trial_ends_at, asaas_customer_id, asaas_subscription_id").eq("org_id", org.id).single(),
    supabase.from("organizations").select("legal_name, document").eq("id", org.id).single(),
    supabase.rpc("org_is_founder", { p_org: org.id }),
  ]);
  const list = cycle === "anual" ? plan?.price_year_cents : plan?.price_month_cents;
  const cents = list && founder ? founderPrice(list) : list;
  if (!plan || !sub || !cents) return undo({ error: "Este plano ainda não tem preço." });
  const doc = (str(f, "document") || o?.document || "").replace(/\D/g, "");
  if (doc.length !== 11 && doc.length !== 14) return undo({ error: "Informe o CPF ou CNPJ da produtora para emitir a cobrança." });
  if (doc !== (o?.document ?? "").replace(/\D/g, "")) await supabase.from("organizations").update({ document: doc }).eq("id", org.id);

  try {
    const customer = sub.asaas_customer_id ?? (await pay.call<{ id: string }>("/customers", {
      name: o?.legal_name || org.name, cpfCnpj: doc, email: user.email, externalReference: org.id, notificationDisabled: false,
    })).id;
    const value = cents / 100, asaasCycle = cycle === "anual" ? "YEARLY" : "MONTHLY", description = `SETDESK · plano ${plan.name} (${cycle})${founder ? " · preço de fundador" : ""}`;
    let subscription = sub.asaas_subscription_id;
    if (subscription) {
      await ownSubscription(pay.call, subscription, org.id);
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
    const { error: linkErr } = await supabase.rpc("link_asaas_subscription", { p_customer: customer, p_subscription: subscription, p_pay_url: payUrl, p_secret });
    if (linkErr) return { error: "A cobrança foi criada, mas não deu para salvar. Tente de novo." };
  } catch (e) {
    return undo({ error: (e as Error).message });
  }
  redirect("/pagar"); // fora do try: redirect funciona lançando exceção
}

// Registra o webhook das assinaturas na conta Asaas da plataforma (uma vez, ou de novo se mudar o endereço).
export async function connectPlatformWebhook(): Promise<S> {
  const { supabase } = await requireOrg();
  const pay = platformAsaas();
  if (!pay) return { error: "Falta a chave ASAAS_PLATFORM_KEY no servidor." };
  const { data: token, error } = await supabase.rpc("platform_asaas_token");
  if (error || !token) return { error: "Sem permissão." };
  try {
    const r = await ensureWebhookAt(pay.env, pay.key, PLATFORM_HOOK_PATH, token, PLATFORM_ALERT_EMAIL, PLATFORM_HOOK_EVENTS);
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

// Checkout no cartão: paga a cobrança em aberto agora e guarda o cartão na assinatura para as próximas.
// Os dados do cartão só passam pelo servidor a caminho do Asaas: nada é gravado nem registrado em log.
export async function payWithCard(_: S, f: FormData): Promise<S> {
  const { supabase, org, user } = await requireOrg();
  const pay = platformAsaas();
  if (!pay) return { error: "Pagamento indisponível no momento." };
  const [{ data: isAdmin }, { data: sub }] = await Promise.all([
    supabase.rpc("is_admin", { org: org.id }),
    supabase.from("subscriptions").select("asaas_subscription_id").eq("org_id", org.id).single(),
  ]);
  if (!isAdmin) return { error: "Só o dono ou um admin da produtora paga a assinatura." };
  if (!sub?.asaas_subscription_id) return { error: "Escolha um plano primeiro." };

  const digits = (k: string) => str(f, k).replace(/\D/g, "");
  const number = digits("number"), ccv = digits("ccv"), doc = digits("doc"), cep = digits("cep"), phone = digits("phone");
  const [mm, yy] = str(f, "expiry").split("/").map((x) => x.replace(/\D/g, ""));
  if (number.length < 13 || number.length > 19) return { error: "Número do cartão inválido." };
  if (!mm || !yy || +mm < 1 || +mm > 12) return { error: "Validade inválida. Use MM/AA." };
  if (ccv.length < 3 || ccv.length > 4) return { error: "Código de segurança inválido." };
  if (doc.length !== 11 && doc.length !== 14) return { error: "CPF ou CNPJ do titular inválido." };
  if (cep.length !== 8) return { error: "CEP inválido." };
  if (!str(f, "address_number")) return { error: "Informe o número do endereço." };
  if (phone.length < 10) return { error: "Telefone inválido." };

  const creditCard = { holderName: str(f, "holder"), number, expiryMonth: mm.padStart(2, "0"), expiryYear: yy.length === 2 ? "20" + yy : yy, ccv };
  const creditCardHolderInfo = { name: str(f, "holder"), email: str(f, "email") || user.email, cpfCnpj: doc, postalCode: cep, addressNumber: str(f, "address_number"), phone };
  const remoteIp = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "127.0.0.1";
  try {
    await ownSubscription(pay.call, sub.asaas_subscription_id, org.id); // antes de salvar o cartão nela
    const open = await openSubscriptionPayment(pay.call, sub.asaas_subscription_id, org.id);
    if (open) {
      const r = await pay.call<{ status: string }>(`/payments/${open.id}/payWithCreditCard`, { creditCard, creditCardHolderInfo });
      if (!["CONFIRMED", "RECEIVED"].includes(r.status)) return { error: "O cartão não foi aprovado. Confira os dados ou tente outro cartão." };
    }
    // próximas mensalidades no mesmo cartão (se falhar, a cobrança de hoje já foi feita)
    await pay.call(`/subscriptions/${sub.asaas_subscription_id}/updateCreditCard`, { creditCard, creditCardHolderInfo, remoteIp }).catch(() => {});
    return { ok: open ? "Pagamento aprovado! Liberando sua assinatura…" : "Cartão salvo para as próximas cobranças." };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

// Situação da assinatura, para o checkout perceber quando o Pix caiu.
export async function subscriptionStatus() {
  const { supabase, org } = await requireOrg();
  const { data } = await supabase.from("subscriptions").select("status").eq("org_id", org.id).single();
  return data?.status ?? null;
}

// ---------- Teste do Asaas (só sandbox, só admin da plataforma) ----------
async function sandboxContext() {
  const { supabase, org } = await requireOrg();
  const pay = platformAsaas();
  const { data: admin } = await supabase.rpc("is_platform_admin");
  if (!admin) throw new Error("Sem permissão.");
  if (!pay || pay.env !== "sandbox") throw new Error("A página de teste só funciona com a chave do sandbox.");
  const { data: sub } = await supabase.from("subscriptions").select("asaas_customer_id, asaas_subscription_id").eq("org_id", org.id).single();
  return { supabase, org, pay, sub };
}

// Marca a cobrança em aberto como paga no sandbox (se houver) e aplica o último pagamento recebido
// direto no SETDESK, pelo mesmo caminho do webhook: assim o teste funciona também em localhost.
export async function sandboxPay(): Promise<S> {
  try {
    const { supabase, org, pay, sub } = await sandboxContext();
    if (!sub?.asaas_subscription_id) return { error: "Assine um plano primeiro em Configurações → Assinatura." };
    const open = await openSubscriptionPayment(pay.call, sub.asaas_subscription_id, org.id);
    if (open) await pay.call(`/payments/${open.id}/receiveInCash`, { paymentDate: todaySP(), value: open.value });
    const { data } = await pay.call<{ data: AsaasPayment[] }>(`/subscriptions/${sub.asaas_subscription_id}/payments?limit=20`);
    const paid = data.filter((p) => ["RECEIVED", "CONFIRMED", "RECEIVED_IN_CASH"].includes(p.status)).sort((a, b) => b.dueDate.localeCompare(a.dueDate))[0];
    if (!paid) return { error: "Nenhum pagamento recebido nessa assinatura." };
    const { data: token } = await supabase.rpc("platform_asaas_token");
    const { error } = await supabase.rpc("platform_asaas_webhook", {
      p_token: token ?? "", p_org: org.id, p_subscription: sub.asaas_subscription_id, p_event: "PAYMENT_RECEIVED", p_due: paid.dueDate, p_pay_url: paid.invoiceUrl,
    });
    if (error) return { error: "O pagamento foi feito no sandbox, mas não deu para aplicar no SETDESK." };
    refresh();
    return { ok: open ? "Cobrança paga no sandbox e assinatura ativada." : "Pagamento encontrado e assinatura ativada." };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

// Apaga a assinatura e o cliente do sandbox e volta a produtora para o teste grátis.
export async function sandboxReset(): Promise<S> {
  try {
    const { supabase, org, pay, sub } = await sandboxContext();
    if (sub?.asaas_subscription_id) await pay.call(`/subscriptions/${sub.asaas_subscription_id}`, undefined, "DELETE").catch(() => {});
    if (sub?.asaas_customer_id) await pay.call(`/customers/${sub.asaas_customer_id}`, undefined, "DELETE").catch(() => {});
    const { error } = await supabase.rpc("admin_reset_subscription", { p_org: org.id });
    if (error) return { error: "Não foi possível zerar." };
    refresh();
    return { ok: "Tudo zerado: a produtora voltou para o teste grátis." };
  } catch (e) {
    return { error: (e as Error).message };
  }
}
