import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import type { Database } from "./database.types";

export async function createClient() {
  await connection(); // dados por usuário: sempre na hora da request (o auth do Supabase usa Date.now)
  return createSessionClient();
}

// Mesmo cliente, sem connection(): só para funções "use cache: private" (que não aceitam connection()),
// cujo resultado fica no navegador da própria sessão.
export async function createSessionClient() {
  const cookieStore = await cookies();
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (list) => {
          try {
            list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // chamado de Server Component: o refresh de sessão fica para o proxy (quando houver auth)
          }
        },
      },
    },
  );
}
