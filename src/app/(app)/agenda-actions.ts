"use server";

import { redirect } from "next/navigation";
import { requireOrg } from "@/lib/org";
import { date, optStr, required, time } from "@/lib/form";
import { deleteGoogleEvent, saveGoogleEvent } from "@/lib/google";
import { agendaHref, parseAgenda } from "@/lib/agenda-view";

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
  // volta para a mesma visão (Dia, Semana ou Mês), no dia do evento
  redirect(agendaHref(parseAgenda({ v: f.get("view") }, ev.date).view, ev.date));
}

export async function removeAgendaEvent(id: string, back: string) {
  const { supabase } = await requireOrg();
  await deleteGoogleEvent(supabase, id);
  // back vem da página; aceita só links da própria Agenda (o antigo "YYYY-MM" também)
  redirect(back.startsWith("/agenda?") ? back : /^\d{4}-\d{2}$/.test(back) ? `/agenda?m=${back}` : "/agenda");
}
