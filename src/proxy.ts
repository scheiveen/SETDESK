import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = ["/login", "/criar-conta", "/privacidade", "/termos", "/manifest.webmanifest", "/sw.js", "/offline.html", "/auth/", "/r/", "/o/", "/c/", "/b/", "/e/", "/p/", "/convite/", "/api/asaas/", "/api/assinatura/", "/api/agenda/", "/api/cron/"];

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
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
