"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { requireOrg } from "@/lib/org";
import { date, optStr, required, time } from "@/lib/form";
import { GCAL_VERSION_COOKIE, deleteGoogleEvent, saveGoogleEvent } from "@/lib/google";
import { agendaHref, parseAgenda } from "@/lib/agenda-view";

type S = { error?: string; ok?: string };

function input(f: FormData) {
  const d = date(f, "date");
  if (!d) throw new Error("Informe a data");
  const hhmm = (k: string) => time(f, k)?.slice(0, 5) ?? null;
  return { title: required(f, "title"), date: d, start: hhmm("start"), end: hhmm("end"), location: optStr(f, "location"), description: optStr(f, "description") };
}

// Depois de mudar um evento: nova versão no cookie (o cache de eventos de todas as instâncias deixa de valer)
// e limpa os períodos já pré-carregados no navegador.
async function agendaChanged() {
  (await cookies()).set(GCAL_VERSION_COOKIE, Date.now().toString(36), { path: "/", httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 });
  revalidatePath("/agenda");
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
  await agendaChanged();
  // volta para a mesma visão (Dia, Semana ou Mês), no dia do evento
  redirect(agendaHref(parseAgenda({ v: f.get("view") }, ev.date).view, ev.date));
}

export async function removeAgendaEvent(id: string, back: string) {
  const { supabase } = await requireOrg();
  await deleteGoogleEvent(supabase, id);
  await agendaChanged();
  // back vem da página; aceita só links da própria Agenda (o antigo "YYYY-MM" também)
  redirect(back.startsWith("/agenda?") ? back : /^\d{4}-\d{2}$/.test(back) ? `/agenda?m=${back}` : "/agenda");
}
