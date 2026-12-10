"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { requireOrg } from "@/lib/org";
import { syncLater } from "@/lib/google";
import { date, money, optStr, required, str, time } from "@/lib/form";

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

export async function createShootDay(projectId: string, f: FormData) {
  const { supabase, org } = await requireOrg();
  const d = date(f, "date");
  if (!d) throw new Error("Informe a data");
  const { data, error } = await supabase
    .from("shoot_days")
    .insert({ org_id: org.id, project_id: projectId, date: d, title: optStr(f, "title"), call_time: time(f, "call_time"), wrap_time: time(f, "wrap_time"), location: optStr(f, "location") })
    .select("id")
    .single();
  fail(error);
  syncLater(supabase, org.id);
  redirect(`/diarias/${data!.id}`);
}

export async function updateShootDay(id: string, f: FormData) {
  const { supabase, org } = await requireOrg();
  const d = date(f, "date");
  if (!d) throw new Error("Informe a data");
  fail((await supabase.from("shoot_days").update({ date: d, title: optStr(f, "title"), call_time: time(f, "call_time"), wrap_time: time(f, "wrap_time"), location: optStr(f, "location"), notes: optStr(f, "notes") }).eq("id", id)).error);
  syncLater(supabase, org.id);
  refresh();
}

export async function deleteShootDay(id: string, projectId: string) {
  const { supabase, org } = await requireOrg();
  fail((await supabase.from("shoot_days").delete().eq("id", id)).error);
  syncLater(supabase, org.id);
  redirect(`/projetos/${projectId}/diarias`);
}

export async function addScheduleItem(dayId: string, f: FormData) {
  const { supabase, org } = await requireOrg();
  const t = time(f, "time");
  if (!t) throw new Error("Informe o horário");
  fail((await supabase.from("shoot_schedule").insert({ org_id: org.id, shoot_day_id: dayId, time: t, title: required(f, "title"), details: optStr(f, "details") })).error);
  refresh();
}

export async function removeScheduleItem(id: string) {
  const { supabase } = await requireOrg();
  fail((await supabase.from("shoot_schedule").delete().eq("id", id)).error);
  refresh();
}

export async function addCrew(dayId: string, f: FormData) {
  const { supabase, org } = await requireOrg();
  const personId = required(f, "person_id");
  const { data: person } = await supabase.from("people").select("role, day_rate_cents").eq("id", personId).single();
  if (!person) throw new Error("Pessoa não encontrada");
  const rate = str(f, "rate") ? money(f, "rate") : person.day_rate_cents;
  fail((await supabase.from("shoot_crew").insert({ org_id: org.id, shoot_day_id: dayId, person_id: personId, role: optStr(f, "role") ?? person.role, rate_cents: rate })).error);
  refresh();
}

export async function toggleCrewConfirmed(id: string, confirmed: boolean) {
  const { supabase } = await requireOrg();
  fail((await supabase.from("shoot_crew").update({ confirmed }).eq("id", id)).error);
  refresh();
}

export async function toggleCrewPaid(id: string, paid: boolean) {
  const { supabase } = await requireOrg();
  fail((await supabase.from("shoot_crew").update({ paid_at: paid ? new Date().toISOString() : null }).eq("id", id)).error);
  refresh();
}

export async function removeCrew(id: string) {
  const { supabase } = await requireOrg();
  fail((await supabase.from("shoot_crew").delete().eq("id", id)).error);
  refresh();
}

export async function addGear(dayId: string, f: FormData) {
  const { supabase, org } = await requireOrg();
  const equipmentId = required(f, "equipment_id");
  const { data: eq } = await supabase.from("equipment").select("owned, daily_cost_cents").eq("id", equipmentId).single();
  if (!eq) throw new Error("Equipamento não encontrado");
  const cost = str(f, "cost") ? money(f, "cost") : eq.owned ? 0 : eq.daily_cost_cents;
  fail((await supabase.from("shoot_equipment").insert({ org_id: org.id, shoot_day_id: dayId, equipment_id: equipmentId, cost_cents: cost })).error);
  refresh();
}

export async function removeGear(id: string) {
  const { supabase } = await requireOrg();
  fail((await supabase.from("shoot_equipment").delete().eq("id", id)).error);
  refresh();
}
