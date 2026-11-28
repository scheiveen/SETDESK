import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { requireOrg } from "@/lib/org";
import { authUrl, googleConfigured } from "@/lib/google";

// Leva o usuário para a tela de autorização do Google (cada pessoa conecta a própria conta).
export async function GET(request: Request) {
  await requireOrg();
  if (!googleConfigured()) return NextResponse.redirect(new URL("/configuracoes/integracoes", request.url));
  const state = crypto.randomUUID();
  (await cookies()).set("sd_google_state", state, { httpOnly: true, sameSite: "lax", secure: request.url.startsWith("https"), maxAge: 600, path: "/api/google" });
  return NextResponse.redirect(authUrl(new URL(request.url).origin, state));
}
