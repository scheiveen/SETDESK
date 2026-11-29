"use server";

import { refresh } from "next/cache";
import { requireOrg } from "@/lib/org";
import { date, money, optStr, required, str } from "@/lib/form";
import { parsePlanParts } from "@/lib/quote";
import type { Json } from "@/lib/supabase/database.types";

const PLANS = ["avista", "50_50", "30_70", "3x"] as const;

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

async function editableQuote(quoteId: string) {
  const ctx = await requireOrg();
  const { data: q } = await ctx.supabase.from("quotes").select("id, status").eq("id", quoteId).single();
  if (!q) throw new Error("Orçamento não encontrado");
  if (q.status === "aprovado") throw new Error("Orçamento aprovado não pode ser alterado");
  return ctx;
}

export async function createQuote(projectId: string) {
  const { supabase, org } = await requireOrg();
  fail((await supabase.from("quotes").insert({ org_id: org.id, project_id: projectId })).error);
  refresh();
}

export async function addQuoteItem(quoteId: string, f: FormData) {
  const { supabase, org } = await editableQuote(quoteId);
  const qty = Number(str(f, "quantity").replace(",", ".") || 1);
  if (!(qty > 0)) throw new Error("Quantidade inválida");
  let description = str(f, "description");
  let price = money(f, "unit_price");
  const catalogId = str(f, "catalog_id");
  if (catalogId) {
    const { data: c } = await supabase.from("catalog_items").select("name, unit, price_cents").eq("id", catalogId).single();
    if (!c) throw new Error("Item do catálogo não encontrado");
    description = `${c.name} (${c.unit})`;
    price = c.price_cents;
  }
  if (!description) throw new Error("Descreva o item");
  const { count } = await supabase.from("quote_items").select("id", { count: "exact", head: true }).eq("quote_id", quoteId);
  fail((await supabase.from("quote_items").insert({ org_id: org.id, quote_id: quoteId, description, quantity: qty, unit_price_cents: price, position: count ?? 0 })).error);
  refresh();
}

export async function removeQuoteItem(quoteId: string, itemId: string) {
  const { supabase } = await editableQuote(quoteId);
  fail((await supabase.from("quote_items").delete().eq("id", itemId).eq("quote_id", quoteId)).error);
  refresh();
}

export async function saveQuoteTerms(quoteId: string, f: FormData) {
  const { supabase } = await editableQuote(quoteId);
  const choice = str(f, "payment_plan");
  // forma personalizada: grava uma cópia no orçamento ("custom:<id>"); "keep" mantém a cópia atual
  let plan: { payment_plan?: (typeof PLANS)[number]; custom_plan?: Json } = {};
  if (choice === "keep") plan = {};
  else if (choice.startsWith("custom:")) {
    const { data: p } = await supabase.from("payment_plans").select("name, parts").eq("id", choice.slice(7)).single();
    if (!p) throw new Error("Forma de pagamento não encontrada");
    plan = { custom_plan: { name: p.name, parts: p.parts } };
  } else {
    if (!PLANS.includes(choice as (typeof PLANS)[number])) throw new Error("Forma de pagamento inválida");
    plan = { payment_plan: choice as (typeof PLANS)[number], custom_plan: null };
  }
  fail((await supabase.from("quotes").update({ discount_cents: money(f, "discount"), ...plan, valid_until: date(f, "valid_until"), notes: optStr(f, "notes") }).eq("id", quoteId)).error);
  refresh();
}

export async function setQuoteStatus(quoteId: string, status: "rascunho" | "enviado" | "recusado") {
  const { supabase } = await editableQuote(quoteId);
  if (status === "enviado") {
    const { count } = await supabase.from("quote_items").select("id", { count: "exact", head: true }).eq("quote_id", quoteId);
    if (!count) throw new Error("Adicione itens antes de enviar");
  }
  fail((await supabase.from("quotes").update({ status, ...(status === "enviado" ? { sent_at: new Date().toISOString() } : {}) }).eq("id", quoteId)).error);
  refresh();
}

// ---------- catálogo ----------
export async function saveCatalogItem(id: string | null, f: FormData) {
  const { supabase, org } = await requireOrg();
  const row = { name: required(f, "name"), unit: str(f, "unit") || "unidade", price_cents: money(f, "price", true) };
  fail((id ? await supabase.from("catalog_items").update(row).eq("id", id) : await supabase.from("catalog_items").insert({ ...row, org_id: org.id })).error);
  refresh();
}

export async function deleteCatalogItem(id: string) {
  const { supabase } = await requireOrg();
  fail((await supabase.from("catalog_items").delete().eq("id", id)).error);
  refresh();
}

type S = { error?: string; ok?: string };

export async function savePaymentPlan(_: S, f: FormData): Promise<S> {
  const { supabase, org } = await requireOrg();
  const name = str(f, "name").slice(0, 80);
  if (!name) return { error: "Dê um nome para a forma de pagamento." };
  const rows = f.getAll("pct").map((pct, i) => ({ pct: String(pct), label: String(f.getAll("label")[i] ?? ""), due: String(f.getAll("due")[i] ?? "0") }));
  const parts = parsePlanParts(rows);
  if (typeof parts === "string") return { error: parts };
  const { error } = await supabase.from("payment_plans").insert({ org_id: org.id, name, parts });
  if (error) return { error: "Não foi possível salvar." };
  // criada de dentro de um orçamento: já fica aplicada nele
  const quoteId = str(f, "quote_id");
  if (quoteId) {
    await editableQuote(quoteId);
    fail((await supabase.from("quotes").update({ custom_plan: { name, parts } }).eq("id", quoteId)).error);
    refresh();
    return { ok: `"${name}" criada e aplicada neste orçamento. Pode fechar.` };
  }
  refresh();
  return { ok: `"${name}" criada. Ela já aparece na escolha de pagamento dos orçamentos.` };
}

export async function deletePaymentPlan(id: string) {
  const { supabase } = await requireOrg();
  fail((await supabase.from("payment_plans").delete().eq("id", id)).error);
  refresh();
}
