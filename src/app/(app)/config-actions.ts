"use server";

import { refresh } from "next/cache";
import { requireOrg } from "@/lib/org";
import { asaas, type AsaasEnv } from "@/lib/asaas";
import { optStr, str } from "@/lib/form";

type S = { error?: string; ok?: string };

export async function saveProfile(_: S, f: FormData): Promise<S> {
  const { supabase, org } = await requireOrg();
  const name = str(f, "name");
  const slug = str(f, "slug").toLowerCase() || null;
  if (!name) return { error: "Informe o nome da produtora." };
  if (slug && !/^[a-z0-9](-?[a-z0-9])*$/.test(slug)) return { error: "Endereço: só letras minúsculas, números e hífen." };
  if (slug && (slug.length < 3 || slug.length > 40)) return { error: "Endereço: de 3 a 40 caracteres." };
  const { error } = await supabase.from("organizations").update({
    name, slug, bio: optStr(f, "bio"), city: optStr(f, "city"), whatsapp: optStr(f, "whatsapp"),
    instagram: optStr(f, "instagram")?.replace(/^@/, "") ?? null, public_email: optStr(f, "public_email"),
  }).eq("id", org.id);
  if (error) return { error: error.code === "23505" ? "Esse endereço já está em uso." : "Não foi possível salvar." };
  refresh();
  return { ok: "Salvo." };
}

export async function saveAsaas(_: S, f: FormData): Promise<S> {
  const { supabase, org } = await requireOrg();
  const env = str(f, "env") as AsaasEnv;
  if (env !== "sandbox" && env !== "production") return { error: "Ambiente inválido." };
  const key = str(f, "api_key");
  const { data: current } = await supabase.from("org_integrations").select("asaas_api_key").eq("org_id", org.id).maybeSingle();
  const apiKey = key || current?.asaas_api_key;
  if (!apiKey) return { error: "Cole a chave de API do Asaas." };
  try {
    await asaas(env, apiKey, "/customers?limit=1");
  } catch (e) {
    return { error: `A chave não funcionou no ambiente ${env === "sandbox" ? "de testes" : "de produção"}: ${(e as Error).message}` };
  }
  const { error } = await supabase.from("org_integrations").upsert({ org_id: org.id, asaas_api_key: apiKey, asaas_env: env });
  if (error) return { error: "Só o dono ou um admin pode configurar o Asaas." };
  refresh();
  return { ok: "Asaas conectado." };
}

export async function disconnectAsaas() {
  const { supabase, org } = await requireOrg();
  const { error } = await supabase.from("org_integrations").update({ asaas_api_key: null }).eq("org_id", org.id);
  if (error) throw new Error(error.message);
  refresh();
}
