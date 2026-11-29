"use server";

import { isTier } from "@/lib/rental";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { requireOrg } from "@/lib/org";
import { money, optPhone, optStr, required, str } from "@/lib/form";

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

// ---------- clientes ----------
export async function saveClient(id: string | null, f: FormData) {
  const { supabase, org } = await requireOrg();
  const row = { name: required(f, "name"), company: optStr(f, "company"), email: optStr(f, "email"), phone: optPhone(f, "phone"), document: optStr(f, "document"), address: optStr(f, "address"), legal_rep: optStr(f, "legal_rep"), notes: optStr(f, "notes") };
  const { error } = id
    ? await supabase.from("clients").update(row).eq("id", id)
    : await supabase.from("clients").insert({ ...row, org_id: org.id });
  fail(error);
  refresh();
}

export async function deleteClient(id: string) {
  const { supabase } = await requireOrg();
  fail((await supabase.from("clients").delete().eq("id", id)).error);
  redirect("/clientes");
}

// contato novo (portfólio) vira cliente + projeto em Briefing
export async function convertLead(leadId: string) {
  const { supabase, org } = await requireOrg();
  const { data: lead } = await supabase.from("leads").select("name, email, phone, message").eq("id", leadId).single();
  if (!lead) throw new Error("Contato não encontrado");
  const { data: client, error } = await supabase
    .from("clients")
    .insert({ org_id: org.id, name: lead.name, email: lead.email, phone: lead.phone, notes: lead.message })
    .select("id")
    .single();
  fail(error);
  const { data: project, error: e2 } = await supabase
    .from("projects")
    .insert({ org_id: org.id, client_id: client!.id, title: `Projeto — ${lead.name}`, stage: "orcamento", notes: lead.message })
    .select("id")
    .single();
  fail(e2);
  fail((await supabase.from("leads").update({ handled: true }).eq("id", leadId)).error);
  redirect(`/projetos/${project!.id}`);
}

export async function archiveLead(leadId: string) {
  const { supabase } = await requireOrg();
  fail((await supabase.from("leads").update({ handled: true }).eq("id", leadId)).error);
  refresh();
}

// ---------- equipe ----------
export async function savePerson(id: string | null, f: FormData) {
  const { supabase, org } = await requireOrg();
  const row = {
    name: required(f, "name"), role: optStr(f, "role"), phone: optPhone(f, "phone"), email: optStr(f, "email"),
    day_rate_cents: money(f, "day_rate"), is_core: str(f, "is_core") === "on", notes: optStr(f, "notes"),
  };
  const { error } = id ? await supabase.from("people").update(row).eq("id", id) : await supabase.from("people").insert({ ...row, org_id: org.id });
  fail(error);
  refresh();
}

export async function deletePerson(id: string) {
  const { supabase } = await requireOrg();
  fail((await supabase.from("people").delete().eq("id", id)).error);
  refresh();
}

// ---------- equipamentos ----------
export async function saveEquipment(id: string | null, f: FormData) {
  const { supabase, org } = await requireOrg();
  const row = {
    name: required(f, "name"), category: optStr(f, "category"), owned: str(f, "owned") !== "alugado",
    daily_cost_cents: money(f, "daily_cost"), notes: optStr(f, "notes"),
    replacement_cents: money(f, "replacement") || null, rate_tier: isTier(str(f, "rate_tier")) ? str(f, "rate_tier") : null,
  };
  const { error } = id ? await supabase.from("equipment").update(row).eq("id", id) : await supabase.from("equipment").insert({ ...row, org_id: org.id });
  fail(error);
  refresh();
}

export async function deleteEquipment(id: string) {
  const { supabase } = await requireOrg();
  fail((await supabase.from("equipment").delete().eq("id", id)).error);
  refresh();
}
