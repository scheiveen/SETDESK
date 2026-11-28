"use server";

import { redirect } from "next/navigation";
import { requireOrg } from "@/lib/org";
import { date, optStr, required, time } from "@/lib/form";
import { deleteGoogleEvent, saveGoogleEvent } from "@/lib/google";

type S = { error?: string; ok?: string };

function input(f: FormData) {
  const d = date(f, "date");
  if (!d) throw new Error("Informe a data");
  const hhmm = (k: string) => time(f, k)?.slice(0, 5) ?? null;
  return { title: required(f, "title"), date: d, start: hhmm("start"), end: hhmm("end"), location: optStr(f, "location"), description: optStr(f, "description") };
}

export async function saveAgendaEvent(id: string | null, _: S, f: FormData): Promise<S> {
  const { supabase } = await requireOrg();
  let ev;
  try {
    ev = input(f);
    await saveGoogleEvent(supabase, ev, id ?? undefined);
  } catch (e) {
    return { error: (e as Error).message };
  }
  redirect(`/agenda?m=${ev.date.slice(0, 7)}`);
}

export async function removeAgendaEvent(id: string, month: string) {
  const { supabase } = await requireOrg();
  await deleteGoogleEvent(supabase, id);
  redirect(`/agenda?m=${month}`);
}
