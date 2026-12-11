import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { afterLoginPath } from "@/lib/org";

// Volta da confirmação de e-mail e do login com Google: troca o code pela sessão.
// No login com Google, o acesso à agenda já vem junto e fica salvo como a conexão Google da pessoa.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const refresh = data.session?.provider_refresh_token;
      if (refresh && data.user.app_metadata.provider === "google") {
        await supabase.from("google_connections").upsert({ user_id: data.user.id, refresh_token: refresh, email: data.user.email ?? null, synced_at: null });
      }
      return NextResponse.redirect(new URL(await afterLoginPath(), request.url));
    }
  }
  return NextResponse.redirect(new URL("/login", request.url));
}
