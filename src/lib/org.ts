import { cache } from "react";
import { redirect } from "next/navigation";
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
  const [, { data: org }] = await Promise.all([
    requireLaunchAccess(supabase),
    supabase.from("organizations").select("id, name, logo_url").order("created_at").limit(1).maybeSingle(),
  ]);
  if (!org) redirect("/onboarding");
  return { supabase, user: auth.user, org };
});


export async function requireLaunchAccess(supabase: Awaited<ReturnType<typeof createClient>>) {
  if (LAUNCHED) return;
  const { data: admin } = await supabase.rpc("is_platform_admin");
  if (!admin) redirect("/em-breve");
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
