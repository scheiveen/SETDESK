"use server";

import { refresh } from "next/cache";
import { requireOrg } from "@/lib/org";
import { date, optStr, required, str, url } from "@/lib/form";

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

export async function createDelivery(projectId: string, f: FormData) {
  const { supabase, org } = await requireOrg();
  fail((await supabase.from("deliveries").insert({
    org_id: org.id, project_id: projectId, title: required(f, "title"), message: optStr(f, "message"),
    expires_at: date(f, "expires_at"), require_payment: str(f, "require_payment") === "on",
  })).error);
  refresh();
}

export async function updateDelivery(id: string, f: FormData) {
  const { supabase } = await requireOrg();
  const expires = date(f, "expires_at");
  const { data: old } = await supabase.from("deliveries").select("expires_at").eq("id", id).single();
  fail((await supabase.from("deliveries").update({
    title: required(f, "title"), message: optStr(f, "message"), expires_at: expires, require_payment: str(f, "require_payment") === "on",
    ...(old && old.expires_at !== expires ? { expiry_warned_at: null } : {}), // prazo novo: novo aviso
  }).eq("id", id)).error);
  refresh();
}

export async function deleteDelivery(id: string) {
  const { supabase } = await requireOrg();
  fail((await supabase.from("deliveries").delete().eq("id", id)).error);
  refresh();
}

export async function addDeliveryFile(deliveryId: string, f: FormData) {
  const { supabase, org } = await requireOrg();
  const { count } = await supabase.from("delivery_files").select("id", { count: "exact", head: true }).eq("delivery_id", deliveryId);
  fail((await supabase.from("delivery_files").insert({ org_id: org.id, delivery_id: deliveryId, label: required(f, "label"), url: url(f, "url"), position: count ?? 0 })).error);
  refresh();
}

export async function removeDeliveryFile(id: string) {
  const { supabase } = await requireOrg();
  fail((await supabase.from("delivery_files").delete().eq("id", id)).error);
  refresh();
}
