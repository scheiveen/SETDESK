"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { LAUNCHED } from "@/lib/launch";
import { createClient } from "@/lib/supabase/server";
import { afterLoginPath } from "@/lib/org";

export type AuthState = { error?: string; sent?: boolean; message?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Passo 2 do login: manda o link de acesso (e o código de 6 dígitos, quando o modelo de e-mail do Supabase tiver {{ .Token }}). Sem conta, cria (depois do lançamento).
export async function sendCode(email: string): Promise<AuthState> {
  email = email.trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 254) return { error: "Confira o e-mail." };
  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: LAUNCHED, emailRedirectTo: `${origin}/auth/callback` } });
  if (!error) return { sent: true };
  if (error.status === 429) return { error: "Muitos pedidos de e-mail agora. Espere alguns minutos ou entre com senha." };
  if (error.code === "otp_disabled" || /signups? not allowed/i.test(error.message)) return { error: LAUNCHED ? "Não foi possível criar a conta com esse e-mail." : "Não achamos conta com esse e-mail. O SETDESK ainda não abriu cadastros." };
  return { error: "Não conseguimos enviar o e-mail. Tente de novo ou entre com senha." };
}

export async function verifyCode(email: string, code: string): Promise<AuthState> {
  if (!/^\d{6}$/.test(code)) return { error: "O código tem 6 números." };
  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code, type: "email" });
  if (error) return { error: "Código errado ou vencido. Peça outro." };
  redirect(await afterLoginPath());
}

// Saída para quem já tem senha (contas antigas) quando o e-mail do código não chega.
export async function signIn(email: string, password: string): Promise<AuthState> {
  if (!EMAIL.test(email.trim()) || password.length < 6) return { error: "Informe e-mail e senha (mínimo 6 caracteres)." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) return { error: "E-mail ou senha inválidos." };
  redirect(await afterLoginPath());
}

// ---- Login antigo do desktop (formulário com e-mail e senha, e criar conta com confirmação por e-mail) ----
export async function signInForm(_: AuthState, form: FormData): Promise<AuthState> {
  return signIn(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
}

export async function signUpForm(_: AuthState, form: FormData): Promise<AuthState> {
  if (!LAUNCHED) return { error: "O SETDESK ainda não abriu cadastros. Entre na lista de espera na página inicial." };
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!EMAIL.test(email) || password.length < 6) return { error: "Informe e-mail e senha (mínimo 6 caracteres)." };
  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${origin}/auth/callback` } });
  if (error) return { error: error.message };
  if (data.session) redirect(await afterLoginPath()); // confirmação de e-mail desligada
  return { message: "Enviamos um link de confirmação para o seu e-mail." };
}

export async function googleForm() {
  const r = await signInWithGoogle();
  if (r.error) redirect("/login?erro=google");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

// Login com Google já pedindo acesso à agenda: no retorno (/auth/callback) a conexão fica salva.
export async function signInWithGoogle(): Promise<AuthState> {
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
  if (error || !data.url) return { error: "Não foi possível abrir o Google. Tente de novo." };
  redirect(data.url);
}
