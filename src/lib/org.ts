import { cache } from "react";
import type { UserMetadata } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { cookies, headers } from "next/headers";
import { isBlocked } from "@/lib/billing";
import { createClient } from "@/lib/supabase/server";
import { LAUNCHED } from "@/lib/launch";

type Supa = Awaited<ReturnType<typeof createClient>>;
export type SessionUser = { id: string; email?: string; user_metadata: UserMetadata };

// Um cliente do Supabase por requisição: a página dispara as queries dela junto com o requireOrg (em paralelo).
export const requestClient = cache(createClient);

// Usuário a partir do JWT do cookie, verificado localmente (chave pública ES256 da JWKS, em cache no processo):
// sem a ida ao servidor de auth que o getUser() fazia em toda navegação. O banco valida o mesmo JWT (RLS).
async function sessionUser(supabase: Supa): Promise<SessionUser | null> {
  const { data } = await supabase.auth.getClaims();
  const c = data?.claims;
  if (!c?.sub) return null;
  return { id: c.sub, email: c.email, user_metadata: c.user_metadata ?? {} };
}

// Portão comum: login, acesso antes do lançamento, produtora e assinatura.
async function loadOrg(supabase: Supa, admin: () => Promise<boolean>) {
  const user = await sessionUser(supabase);
  if (!user) redirect("/login");
  // permissão e produtora em paralelo
  const [, { data: row }] = await Promise.all([
    LAUNCHED ? null : admin().then((ok) => { if (!ok) redirect("/em-breve"); }),
    supabase.from("organizations").select("id, name, logo_url, subscriptions(status, trial_ends_at, current_period_end)").order("created_at").limit(1).maybeSingle(),
  ]);
  if (!row) redirect("/onboarding");
  const { subscriptions: sub, ...org } = row;
  await requireActiveSubscription(sub, admin);
  return { user, org };
}

// Usuário logado + organização dele. Redireciona para login/onboarding quando falta algum.
// shortcut: usa a primeira organização do usuário; trocar de organização fica para quando houver mais de uma.
// cache(): layout e página da mesma requisição compartilham o resultado (sem repetir as idas ao banco).
export const requireOrg = cache(async () => {
  const supabase = await requestClient();
  return { supabase, ...(await loadOrg(supabase, isPlatformAdmin)) };
});

// O mesmo portão para funções "use cache: private" (dados da Agenda pré-carregados no navegador).
export function requireOrgPrivate(supabase: Supa) {
  return loadOrg(supabase, () => platformAdmin(supabase));
}

// Teste vencido, cancelada ou atrasada além da carência: só a página da assinatura abre (o admin da plataforma nunca é bloqueado).
// Convite guardado de quem abriu o link sem estar logado (usado no /onboarding depois do login).
export const INVITE_COOKIE = "sd_invite";

// Autorização de conector (Claude/ChatGPT) aberta sem login: o proxy guarda o caminho e o login volta para ele.
export const NEXT_COOKIE = "sd_next";
export async function afterLoginPath() {
  const jar = await cookies();
  const next = jar.get(NEXT_COOKIE)?.value;
  if (!next) return "/painel";
  jar.delete(NEXT_COOKIE);
  return next.startsWith("/oauth/consent?") ? next : "/painel";
}

export const BLOCKED_HOME = "/configuracoes/assinatura";
async function requireActiveSubscription(sub: Parameters<typeof isBlocked>[0] | null, admin: () => Promise<boolean>) {
  if (!sub || !isBlocked(sub)) return;
  if ((await headers()).get("x-sd-path") === BLOCKED_HOME || (await admin())) return;
  redirect(BLOCKED_HOME);
}

const platformAdmin = async (supabase: Supa) => (await supabase.rpc("is_platform_admin")).data === true;

// Dono do SETDESK (tabela platform_admins). cache(): uma ida ao banco por requisição.
export const isPlatformAdmin = cache(async () => platformAdmin(await requestClient()));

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

// Perfil (foto, cor, menu) mora no user_metadata, que o app lê do JWT: renova a sessão para o token novo já trazer a mudança.
export async function updateUserMeta(supabase: Supa, data: Record<string, unknown>) {
  const r = await supabase.auth.updateUser({ data });
  if (!r.error) await supabase.auth.refreshSession();
  return r;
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
