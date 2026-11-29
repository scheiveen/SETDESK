"use server";

import { refresh } from "next/cache";
import { requireOrg } from "@/lib/org";
import { formatBRL } from "@/lib/format";
import { type CustomPlan, PLAN_LABEL, planSummary, quoteTotal } from "@/lib/quote";
import { TEMPLATES, fillTemplate, type TemplateKey } from "@/lib/contract-templates";
import { str } from "@/lib/form";

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

export async function createContract(projectId: string, f: FormData) {
  const key = str(f, "template") as TemplateKey;
  if (!(key in TEMPLATES)) throw new Error("Modelo inválido");
  const { supabase, org } = await requireOrg();
  const [{ data: p }, { data: q }, { data: o }] = await Promise.all([
    supabase.from("projects").select("title, due_date, review_rounds_included, extra_round_price_cents, clients(name, document, address, legal_rep)").eq("id", projectId).single(),
    supabase.from("quotes").select("discount_cents, payment_plan, custom_plan, quote_items(quantity, unit_price_cents)").eq("project_id", projectId).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("organizations").select("legal_name, document, address, legal_rep, legal_rep_document, pix_key, bank_info").eq("id", org.id).single(),
  ]);
  if (!p) throw new Error("Projeto não encontrado");
  const t = TEMPLATES[key];
  const body = fillTemplate(t.body, {
    produtora: org.name,
    cliente: p.clients?.name ?? "[nome do cliente]",
    cliente_documento: p.clients?.document ?? "[CPF/CNPJ]",
    cliente_endereco: p.clients?.address ?? "[endereço do cliente]",
    cliente_responsavel: p.clients?.legal_rep ? `, neste ato representado(a) por ${p.clients.legal_rep}` : "",
    produtora_razao: o?.legal_name ?? org.name,
    produtora_documento: o?.document ?? "[CNPJ/CPF da produtora]",
    produtora_endereco: o?.address ?? "[endereço da produtora]",
    produtora_responsavel: o?.legal_rep ? `${o.legal_rep}${o.legal_rep_document ? `, CPF ${o.legal_rep_document}` : ""}` : "[responsável legal]",
    dados_pagamento: [o?.pix_key && `Chave Pix: ${o.pix_key}.`, o?.bank_info && `Dados bancários: ${o.bank_info}.`].filter(Boolean).join(" "),
    projeto: p.title,
    valor: q ? formatBRL(quoteTotal(q.quote_items, q.discount_cents)) : "[valor]",
    pagamento: q ? (q.custom_plan ? `${(q.custom_plan as CustomPlan).name} (${planSummary((q.custom_plan as CustomPlan).parts)})` : PLAN_LABEL[q.payment_plan]) : "[forma de pagamento]",
    entrega: p.due_date ? new Date(p.due_date + "T12:00:00").toLocaleDateString("pt-BR") : "[data de entrega]",
    rodadas: String(p.review_rounds_included),
    rodada_extra: formatBRL(p.extra_round_price_cents),
    data: new Date().toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" }),
  });
  fail((await supabase.from("contracts").insert({ org_id: org.id, project_id: projectId, title: t.title, body })).error);
  refresh();
}

async function draft(contractId: string) {
  const ctx = await requireOrg();
  const { data } = await ctx.supabase.from("contracts").select("sent_at").eq("id", contractId).single();
  if (!data) throw new Error("Contrato não encontrado");
  if (data.sent_at) throw new Error("Contrato já enviado não pode ser alterado");
  return ctx;
}

export async function saveContract(contractId: string, f: FormData) {
  const { supabase } = await draft(contractId);
  const body = String(f.get("body") ?? "");
  if (!body.trim() || body.length > 100000) throw new Error("Texto inválido");
  fail((await supabase.from("contracts").update({ title: str(f, "title") || "Contrato", body }).eq("id", contractId)).error);
  refresh();
}

export async function sendContract(contractId: string) {
  const { supabase } = await draft(contractId);
  const { data } = await supabase.from("contracts").select("body").eq("id", contractId).single();
  if (data && /\[(indique|nome do cliente|CPF\/CNPJ|valor|forma de pagamento|data de entrega)/i.test(data.body)) {
    throw new Error("Preencha os campos entre colchetes antes de enviar");
  }
  fail((await supabase.from("contracts").update({ sent_at: new Date().toISOString() }).eq("id", contractId)).error);
  refresh();
}

export async function deleteContract(contractId: string) {
  const { supabase } = await draft(contractId);
  fail((await supabase.from("contracts").delete().eq("id", contractId)).error);
  refresh();
}
