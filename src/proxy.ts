import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = ["/login", "/criar-conta", "/privacidade", "/termos", "/manifest.webmanifest", "/sw.js", "/offline.html", "/auth/", "/r/", "/o/", "/c/", "/b/", "/e/", "/p/", "/convite/", "/api/asaas/", "/api/assinatura/", "/api/agenda/", "/api/cron/", "/api/mcp", "/api/versao", "/.well-known/"];

// Renova a sessão do Supabase em toda request e manda quem não está logado para /login.
export async function proxy(request: NextRequest) {
  // caminho atual para o servidor saber onde a assinatura bloqueada ainda pode entrar (sobrescreve o que vier do cliente)
  request.headers.set("x-sd-path", request.nextUrl.pathname);
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const isPublic = request.nextUrl.pathname === "/" || PUBLIC_PATHS.some((p) => request.nextUrl.pathname.startsWith(p));
  if (!data?.claims && !isPublic) {
    const login = NextResponse.redirect(new URL("/login", request.url));
    // autorização do Claude/ChatGPT: volta para ela depois do login (ver afterLoginPath)
    if (request.nextUrl.pathname === "/oauth/consent") login.cookies.set("sd_next", request.nextUrl.pathname + request.nextUrl.search, { httpOnly: true, sameSite: "lax", secure: true, maxAge: 900, path: "/" });
    return login;
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
