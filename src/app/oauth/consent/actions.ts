"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Permitir ou recusar o acesso de um conector (Claude, ChatGPT): o Supabase devolve o endereço de volta para ele.
export async function decide(authorizationId: string, allow: boolean): Promise<{ error?: string }> {
  const supabase = await createClient();
  const oauth = supabase.auth.oauth;
  const { data, error } = allow
    ? await oauth.approveAuthorization(authorizationId, { skipBrowserRedirect: true })
    : await oauth.denyAuthorization(authorizationId, { skipBrowserRedirect: true });
  if (error || !data?.redirect_url) return { error: "Esse pedido de conexão venceu. Comece de novo pelo Claude ou pelo ChatGPT." };
  redirect(data.redirect_url);
}
