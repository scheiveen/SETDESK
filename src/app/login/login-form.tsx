"use client";

import { useActionState } from "react";
import { LAUNCHED } from "@/lib/launch";
import { signIn, signUp, type AuthState } from "./actions";

export function LoginForm() {
  const [inState, signInAction, signingIn] = useActionState<AuthState, FormData>(signIn, {});
  const [upState, signUpAction, signingUp] = useActionState<AuthState, FormData>(signUp, {});
  const state = signingUp || upState.error || upState.message ? upState : inState;
  const pending = signingIn || signingUp;

  return (
    <form className="flex w-full flex-col gap-4">
      <label className="sd-field">
        <span className="sd-field-label">E-mail</span>
        <input name="email" type="email" required autoComplete="email" className="sd-field-input" />
      </label>
      <label className="sd-field">
        <span className="sd-field-label">Senha</span>
        <input name="password" type="password" required minLength={6} autoComplete="current-password" className="sd-field-input" />
      </label>
      {state.error && <p role="alert" className="small rounded-[var(--radius-xs)] bg-erro-soft px-3 py-2 text-erro-ink">{state.error}</p>}
      {state.message && <p role="status" className="small rounded-[var(--radius-xs)] bg-croma-soft px-3 py-2 text-croma-ink">{state.message}</p>}
      <button formAction={signInAction} disabled={pending} className="sd-btn sd-btn-primary mt-2 justify-center">
        Entrar
      </button>
      {LAUNCHED && (
        <button formAction={signUpAction} disabled={pending} className="sd-btn sd-btn-secondary justify-center">
          Criar conta
        </button>
      )}
    </form>
  );
}
