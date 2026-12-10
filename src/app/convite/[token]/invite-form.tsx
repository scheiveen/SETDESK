"use client";

import { useActionState } from "react";
import { acceptInvite } from "./actions";

export function InviteForm({ token, loggedIn, email }: { token: string; loggedIn: boolean; email?: string }) {
  const [state, run, pending] = useActionState(acceptInvite.bind(null, token), {});
  return (
    <form action={run} className="flex flex-col gap-3">
      {loggedIn ? (
        <>
          <p className="small text-ink-muted">Entrando como {email}.</p>
          <button disabled={pending} className="sd-btn sd-btn-primary self-start">Aceitar convite</button>
        </>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button disabled={pending} className="sd-btn sd-btn-primary">Criar minha conta</button>
          <button disabled={pending} name="has_account" value="1" className="sd-btn sd-btn-secondary">Já tenho conta</button>
        </div>
      )}
      {state.error && <p role="alert" className="small rounded-[var(--radius-xs)] bg-erro-soft px-3 py-2 text-erro-ink">{state.error}</p>}
    </form>
  );
}
