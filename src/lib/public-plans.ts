import "server-only";
import { cacheLife } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

// Preços para a página inicial (visitante, sem login). Antes do lançamento o banco nega e volta vazio.
export async function publicPlans() {
  "use cache";
  cacheLife("hours");
  const sb = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  const { data } = await sb.rpc("public_plans");
  return data ?? [];
}
