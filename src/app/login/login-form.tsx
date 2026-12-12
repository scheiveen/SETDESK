"use client";

import { useActionState } from "react";
import { LAUNCHED } from "@/lib/launch";
import { signInForm as signIn, signUpForm as signUp, type AuthState } from "./actions";

export function LoginForm({ mode = "entrar" }: { mode?: "entrar" | "criar" }) {
  const [inState, signInAction, signingIn] = useActionState<AuthState, FormData>(signIn, {});
  const [upState, signUpAction, signingUp] = useActionState<AuthState, FormData>(signUp, {});
  const state = signingUp || upState.error || upState.message ? upState : inState;
  const pending = signingIn || signingUp;

  return (
    <form className="flex w-full flex-col gap-3">
      <input name="email" type="email" required autoComplete="email" placeholder="E-mail" aria-label="E-mail" className="sd-split-input" />
      <input name="password" type="password" required minLength={6} autoComplete={mode === "criar" ? "new-password" : "current-password"} placeholder={mode === "criar" ? "Crie uma senha (mínimo 6)" : "Senha"} aria-label="Senha" className="sd-split-input" />
      {state.error && <p role="alert" className="small rounded-[var(--radius-xs)] bg-erro-soft px-3 py-2 text-erro-ink">{state.error}</p>}
      {state.message && <p role="status" className="small rounded-[var(--radius-xs)] bg-croma-soft px-3 py-2 text-croma-ink">{state.message}</p>}
      {mode === "criar" && LAUNCHED ? (
        <button formAction={signUpAction} disabled={pending} className="sd-btn sd-btn-primary h-14 justify-center text-base">
          Criar conta e começar o teste
        </button>
      ) : (
        <button formAction={signInAction} disabled={pending} className="sd-btn sd-btn-primary h-14 justify-center text-base">
          Entrar
        </button>
      )}
    </form>
  );
}
