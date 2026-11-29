import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LAUNCHED } from "@/lib/launch";

// Usuário logado + organização dele. Redireciona para login/onboarding quando falta algum.
// shortcut: usa a primeira organização do usuário; trocar de organização fica para quando houver mais de uma.
export async function requireOrg() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");
  await requireLaunchAccess(supabase);
  const { data: org } = await supabase.from("organizations").select("id, name, logo_url").order("created_at").limit(1).maybeSingle();
  if (!org) redirect("/onboarding");
  return { supabase, user: auth.user, org };
}


export async function requireLaunchAccess(supabase: Awaited<ReturnType<typeof createClient>>) {
  if (LAUNCHED) return;
  const { data: admin } = await supabase.rpc("is_platform_admin");
  if (!admin) redirect("/em-breve");
}
