"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { notify } from "@/lib/push";

export async function signContract(token: string, _: { error?: string }, f: FormData) {
  const name = String(f.get("name") ?? "").trim();
  const doc = String(f.get("document") ?? "");
  if (name.length < 3) return { error: "Informe seu nome completo." };
  if (![11, 14].includes(doc.replace(/\D/g, "").length)) return { error: "CPF ou CNPJ inválido." };
  const { error } = await (await createClient()).rpc("sign_contract", { p_token: token, p_name: name, p_document: doc });
  if (error) return { error: "Não foi possível assinar. O contrato pode já ter sido assinado." };
  notify("contract", token, { title: "Contrato assinado", body: `${name} assinou o contrato.`, url: "/painel" });
  refresh();
  return {};
}
