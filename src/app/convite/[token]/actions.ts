"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { UUID } from "@/components/public-shell";
import { INVITE_COOKIE } from "@/lib/org";

// Aceita o convite. Sem login: guarda o convite num cookie e manda criar a conta (ou entrar);
// depois do login, a tela de primeira entrada (/onboarding) oferece o convite guardado.
export async function acceptInvite(token: string, _: { error?: string }, f: FormData): Promise<{ error?: string }> {
  if (!UUID.test(token)) return { error: "Convite inválido." };
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) {
    (await cookies()).set(INVITE_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 7 * 86_400, path: "/" });
    redirect(f.get("has_account") ? "/login" : "/criar-conta");
  }
  const { error } = await supabase.rpc("accept_invite", { p_token: token });
  if (error) return { error: error.message.includes("já faz parte") ? "Sua conta já faz parte de uma produtora. Entre com outro e-mail para aceitar." : error.message.includes("limite") ? "A produtora atingiu o limite de pessoas do plano. Avise quem te convidou." : "Este convite não vale mais. Peça um novo." };
  (await cookies()).delete(INVITE_COOKIE);
  redirect("/painel");
}
