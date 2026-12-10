"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { notify } from "@/lib/push";

export async function approveQuote(token: string, _: { error?: string }, f: FormData) {
  const name = String(f.get("name") ?? "").trim();
  if (!name) return { error: "Informe seu nome para aprovar." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("approve_quote", { p_token: token, p_name: name });
  if (error) return { error: error.message.includes("vencido") ? "Este orçamento venceu. Fale com a produtora." : "Não foi possível aprovar." };
  notify("quote", token, { title: "Orçamento aprovado", body: `${name} aprovou o orçamento.`, url: "/orcamentos" });
  refresh();
  return {};
}
