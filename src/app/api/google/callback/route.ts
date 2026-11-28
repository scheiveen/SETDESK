import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { requireOrg } from "@/lib/org";
import { exchangeCode, googleEmail, syncGoogle } from "@/lib/google";

// Volta do Google: confere o state, troca o código por tokens, guarda a conexão e sincroniza.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const done = (status: string) => NextResponse.redirect(new URL(`/configuracoes/integracoes?google=${status}`, request.url));
  const jar = await cookies();
  const state = jar.get("sd_google_state")?.value;
  jar.delete({ name: "sd_google_state", path: "/api/google" });
  if (url.searchParams.get("error")) return done("cancelado");
  const code = url.searchParams.get("code");
  if (!code || !state || state !== url.searchParams.get("state")) return done("erro");

  const { supabase, user, org } = await requireOrg();
  try {
    const t = await exchangeCode(code, url.origin);
    if (!t.refresh_token) return done("erro");
    const { error } = await supabase.from("google_connections").upsert({
      user_id: user.id, refresh_token: t.refresh_token, email: await googleEmail(t.access_token), synced_at: null,
    });
    if (error) return done("erro");
    await syncGoogle(supabase, org.id).catch(() => null);
    return done("ok");
  } catch {
    return done("erro");
  }
}
