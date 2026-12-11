"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { LAUNCHED } from "@/lib/launch";
import { createClient } from "@/lib/supabase/server";
import { afterLoginPath } from "@/lib/org";

export type AuthState = { error?: string; message?: string };

function readCredentials(form: FormData) {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || password.length < 6) return null;
  return { email, password };
}

export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  const creds = readCredentials(form);
  if (!creds) return { error: "Informe e-mail e senha (mínimo 6 caracteres)." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(creds);
  if (error) return { error: "E-mail ou senha inválidos, ou e-mail ainda não confirmado." };
  redirect(await afterLoginPath());
}

export async function signUp(_: AuthState, form: FormData): Promise<AuthState> {
  if (!LAUNCHED) return { error: "O SETDESK ainda não abriu cadastros. Entre na lista de espera na página inicial." };
  const creds = readCredentials(form);
  if (!creds) return { error: "Informe e-mail e senha (mínimo 6 caracteres)." };
  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    ...creds,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) return { error: error.message };
  if (data.session) redirect("/painel"); // confirmação de e-mail desligada
  return { message: "Enviamos um link de confirmação para o seu e-mail." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

// Login com Google já pedindo acesso à agenda: no retorno (/auth/callback) a conexão fica salva.
export async function signInWithGoogle() {
  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback`,
      scopes: "https://www.googleapis.com/auth/calendar",
      queryParams: { access_type: "offline", prompt: "consent" }, // garante o refresh token
    },
  });
  if (error || !data.url) redirect("/login?erro=google");
  redirect(data.url);
}
