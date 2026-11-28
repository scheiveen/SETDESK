"use server";

import { createClient } from "@/lib/supabase/server";

export type WaitState = { error?: string; ok?: boolean };

export async function joinWaitlist(_: WaitState, f: FormData): Promise<WaitState> {
  const name = String(f.get("name") ?? "").trim();
  const email = String(f.get("email") ?? "").trim();
  const company = String(f.get("company") ?? "").trim();
  if (f.get("website")) return { ok: true }; // campo-armadilha: robô preencheu, finge sucesso
  if (name.length < 2) return { error: "Informe seu nome." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Informe um e-mail válido." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("join_waitlist", { p_name: name, p_email: email, p_company: company });
  if (error) return { error: error.message.includes("tente mais tarde") ? "Muitas inscrições agora. Tente de novo em alguns minutos." : "Não foi possível entrar na lista. Tente de novo." };
  return { ok: true };
}
