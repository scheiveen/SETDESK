import { cache } from "react";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { isBlocked } from "@/lib/billing";
import { createClient } from "@/lib/supabase/server";
import { LAUNCHED } from "@/lib/launch";

// Usuário logado + organização dele. Redireciona para login/onboarding quando falta algum.
// shortcut: usa a primeira organização do usuário; trocar de organização fica para quando houver mais de uma.
// cache(): layout e página da mesma requisição compartilham o resultado (sem repetir as idas ao banco).
export const requireOrg = cache(async () => {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");
  // permissão e produtora em paralelo
  const [, { data: row }] = await Promise.all([
    requireLaunchAccess(),
    supabase.from("organizations").select("id, name, logo_url, subscriptions(status, trial_ends_at, current_period_end)").order("created_at").limit(1).maybeSingle(),
  ]);
  if (!row) redirect("/onboarding");
  const { subscriptions: sub, ...org } = row;
  await requireActiveSubscription(sub);
  return { supabase, user: auth.user, org };
});

// Teste vencido, cancelada ou atrasada além da carência: só a página da assinatura abre (o admin da plataforma nunca é bloqueado).
export const BLOCKED_HOME = "/configuracoes/assinatura";
async function requireActiveSubscription(sub: Parameters<typeof isBlocked>[0] | null) {
  if (!sub || !isBlocked(sub)) return;
  if ((await headers()).get("x-sd-path") === BLOCKED_HOME || (await isPlatformAdmin())) return;
  redirect(BLOCKED_HOME);
}


// Dono do SETDESK (tabela platform_admins). cache(): uma ida ao banco por requisição.
export const isPlatformAdmin = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.rpc("is_platform_admin");
  return data === true;
});

export async function requireLaunchAccess() {
  if (LAUNCHED) return;
  if (!(await isPlatformAdmin())) redirect("/em-breve");
}

// Área Admin (tudo que é do app, não de uma produtora): só administradores da plataforma.
export async function requirePlatformAdmin() {
  const ctx = await requireOrg();
  if (!(await isPlatformAdmin())) redirect("/painel");
  return ctx;
}

// Comentários do cliente ainda abertos em vídeos não aprovados (selo de Projetos e botão Revisões).
export const pendingReviews = cache(async () => {
  const { supabase } = await requireOrg();
  const { count } = await supabase
    .from("review_comments")
    .select("id, deliverable_versions!inner(deliverables!inner(approved_at))", { count: "exact", head: true })
    .eq("from_client", true)
    .eq("resolved", false)
    .is("deliverable_versions.deliverables.approved_at", null);
  return count ?? 0;
});
