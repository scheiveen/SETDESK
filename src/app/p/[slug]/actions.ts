"use server";

import { createClient } from "@/lib/supabase/server";
import { formatPhone } from "@/lib/format";
import { notify } from "@/lib/push";

export async function sendLead(slug: string, _: { error?: string; ok?: string }, f: FormData) {
  const v = (k: string) => String(f.get(k) ?? "").trim();
  if (v("website")) return { ok: "Mensagem enviada!" }; // armadilha para robôs
  if (!v("name") || (!v("email") && !v("phone"))) return { error: "Informe seu nome e um e-mail ou WhatsApp." };
  const { error } = await (await createClient()).rpc("submit_lead", { p_slug: slug, p_name: v("name"), p_email: v("email"), p_phone: formatPhone(v("phone")), p_message: v("message") });
  if (error) return { error: error.message.includes("muitos") ? "Muitas mensagens agora. Tente mais tarde." : "Não foi possível enviar." };
  notify("slug", slug, { title: "Contato novo", body: `${v("name")} mandou mensagem pelo portfólio.`, url: "/clientes" });
  return { ok: "Mensagem enviada! Retornamos em breve." };
}
