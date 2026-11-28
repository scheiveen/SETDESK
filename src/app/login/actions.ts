"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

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
  redirect("/");
}

export async function signUp(_: AuthState, form: FormData): Promise<AuthState> {
  const creds = readCredentials(form);
  if (!creds) return { error: "Informe e-mail e senha (mínimo 6 caracteres)." };
  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    ...creds,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) return { error: error.message };
  if (data.session) redirect("/"); // confirmação de e-mail desligada
  return { message: "Enviamos um link de confirmação para o seu e-mail." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
