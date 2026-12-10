"use server";

import { refresh } from "next/cache";
import { requireOrg } from "@/lib/org";
import { asaas, type AsaasEnv } from "@/lib/asaas";
import { date, money, optStr, required, str } from "@/lib/form";
import { todaySP } from "@/lib/dates";

const CATEGORIES = ["equipe", "equipamento", "deslocamento", "trilha", "locacao", "outro"] as const;

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

export async function addTransaction(projectId: string | null, kind: "receita" | "despesa", f: FormData) {
  const { supabase, org } = await requireOrg();
  const category = str(f, "category") as (typeof CATEGORIES)[number];
  if (kind === "despesa" && !CATEGORIES.includes(category)) throw new Error("Categoria inválida");
  const paid = str(f, "paid") === "on";
  fail((await supabase.from("transactions").insert({
    org_id: org.id, project_id: projectId || optStr(f, "project_id"), kind, description: required(f, "description"),
    amount_cents: money(f, "amount", true), due_date: date(f, "due_date"), category: kind === "despesa" ? category : null,
    status: paid ? "pago" : "pendente", paid_at: paid ? new Date().toISOString() : null,
  })).error);
  refresh();
}

export async function setTransactionStatus(id: string, status: "pago" | "pendente" | "cancelado") {
  const { supabase, org } = await requireOrg();
  const { data: t } = await supabase.from("transactions").select("external_id, external_provider, amount_cents, status").eq("id", id).single();
  // cobrança no Asaas: avisa lá também, senão o Asaas segue cobrando o cliente que já pagou ou foi dispensado
  if (t?.external_provider === "asaas" && t.external_id && t.status !== "pago" && t.status !== "cancelado" && status !== "pendente") {
    const { data: integ } = await supabase.from("org_integrations").select("asaas_api_key, asaas_env").eq("org_id", org.id).maybeSingle();
    if (!integ?.asaas_api_key) throw new Error("Esta parcela tem cobrança no Asaas: só o dono ou um admin da produtora dá baixa nela.");
    const env = integ.asaas_env as AsaasEnv;
    if (status === "pago") await asaas(env, integ.asaas_api_key, `/payments/${t.external_id}/receiveInCash`, { paymentDate: todaySP(), value: t.amount_cents / 100 });
    else await asaas(env, integ.asaas_api_key, `/payments/${t.external_id}`, undefined, "DELETE");
  }
  fail((await supabase.from("transactions").update({ status, paid_at: status === "pago" ? new Date().toISOString() : null }).eq("id", id)).error);
  refresh();
}

export async function deleteTransaction(id: string) {
  const { supabase } = await requireOrg();
  const { data } = await supabase.from("transactions").select("external_id").eq("id", id).single();
  if (data?.external_id) throw new Error("Cobrança emitida no Asaas: cancele por lá; o webhook atualiza aqui");
  fail((await supabase.from("transactions").delete().eq("id", id)).error);
  refresh();
}

// Gera a cobrança no Asaas (o cliente escolhe Pix, boleto ou cartão na fatura).
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- assinatura do useActionState
export async function createCharge(transactionId: string, _state: { error?: string }): Promise<{ error?: string }> {
  const { supabase, org } = await requireOrg();
  const { data: integ } = await supabase.from("org_integrations").select("asaas_api_key, asaas_env").eq("org_id", org.id).maybeSingle();
  if (!integ?.asaas_api_key) return { error: "Conecte o Asaas em Configurações (só dono ou admin)." };
  const env = integ.asaas_env as AsaasEnv;

  const { data: t } = await supabase
    .from("transactions")
    .select("id, description, amount_cents, due_date, kind, external_id, projects(title, clients(id, name, email, phone, document, asaas_customer_id))")
    .eq("id", transactionId)
    .single();
  if (!t || t.kind !== "receita") return { error: "Lançamento não encontrado." };
  if (t.external_id) return { error: "Esta parcela já tem cobrança." };
  const client = t.projects?.clients;
  if (!client) return { error: "O projeto precisa ter um cliente." };
  if (!client.document) return { error: `Cadastre o CPF/CNPJ de ${client.name} em Clientes.` };

  try {
    let customer = client.asaas_customer_id;
    if (!customer) {
      const c = await asaas<{ id: string }>(env, integ.asaas_api_key, "/customers", {
        name: client.name, cpfCnpj: client.document.replace(/\D/g, ""), email: client.email ?? undefined,
        mobilePhone: client.phone?.replace(/\D/g, "") || undefined, externalReference: client.id,
      });
      customer = c.id;
      await supabase.from("clients").update({ asaas_customer_id: customer }).eq("id", client.id);
    }
    const today = todaySP();
    const due = t.due_date && t.due_date >= today ? t.due_date : today;
    const p = await asaas<{ id: string; invoiceUrl: string }>(env, integ.asaas_api_key, "/payments", {
      customer, billingType: "UNDEFINED", value: t.amount_cents / 100, dueDate: due,
      description: `${t.projects?.title} · ${t.description}`, externalReference: t.id,
    });
    // só grava se ninguém gravou antes (dois cliques/abas); senão apaga a cobrança extra para o cliente não pagar a errada
    const { data: saved, error } = await supabase.from("transactions")
      .update({ external_provider: "asaas", external_id: p.id, invoice_url: p.invoiceUrl, due_date: due })
      .eq("id", t.id).is("external_id", null).select("id");
    if (error || !saved?.length) {
      await asaas(env, integ.asaas_api_key, `/payments/${p.id}`, undefined, "DELETE").catch(() => {});
      return { error: error ? "Não foi possível salvar a cobrança. Tente de novo." : "Esta parcela já tem cobrança." };
    }
  } catch (e) {
    return { error: `Asaas: ${(e as Error).message}` };
  }
  refresh();
  return {};
}
