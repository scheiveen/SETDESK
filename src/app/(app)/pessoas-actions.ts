"use server";

import { refresh } from "next/cache";
import { requireOrg } from "@/lib/org";
import { str } from "@/lib/form";

type S = { error?: string; ok?: string };

// Erros do banco que já vêm em português para a pessoa (o resto vira mensagem genérica).
const known = (m: string) => /^(só o dono|limite de pessoas|sem permissão|você não pode)/.test(m);

export async function createInvite(_: S, f: FormData): Promise<S> {
  const { supabase, org } = await requireOrg();
  const role = str(f, "role") === "admin" ? "admin" : "member";
  const { error } = await supabase.rpc("create_invite", { p_org: org.id, p_role: role });
  if (error) return { error: known(error.message) ? `${error.message[0].toUpperCase()}${error.message.slice(1)}.` : "Não foi possível criar o convite." };
  refresh();
  return { ok: "Convite criado. Copie o link abaixo e mande para a pessoa." };
}

export async function revokeInvite(token: string) {
  const { supabase } = await requireOrg();
  const { error } = await supabase.rpc("revoke_invite", { p_token: token });
  if (error) throw new Error("Não foi possível cancelar o convite.");
  refresh();
}

export async function removeMember(userId: string) {
  const { supabase, org } = await requireOrg();
  const { error } = await supabase.rpc("remove_member", { p_org: org.id, p_user: userId });
  if (error) throw new Error(known(error.message) ? error.message : "Não foi possível remover.");
  refresh();
}
