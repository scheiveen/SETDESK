"use client";

import { useActionState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { joinWaitlist, type WaitState } from "@/app/waitlist-actions";

export function WaitlistForm() {
  const [state, action, pending] = useActionState<WaitState, FormData>(joinWaitlist, {});
  if (state.ok)
    return (
      <div role="status" className="lp-wait-ok">
        <span className="lp-icon"><Check size={22} /></span>
        <p className="body-strong">Você está na lista!</p>
        <p className="small text-ink-muted">Vamos te avisar por e-mail assim que abrirmos as vagas.</p>
      </div>
    );
  return (
    <form action={action} className="lp-wait">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="sd-field min-w-0"><span className="sd-field-label">Nome</span><input name="name" required autoComplete="name" className="sd-field-input" /></label>
        <label className="sd-field min-w-0"><span className="sd-field-label">E-mail</span><input name="email" type="email" required autoComplete="email" className="sd-field-input" /></label>
      </div>
      <label className="sd-field min-w-0"><span className="sd-field-label">Empresa ou produtora (opcional)</span><input name="company" autoComplete="organization" className="sd-field-input" /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {state.error && <p role="alert" className="small rounded-[var(--radius-xs)] bg-erro-soft px-3 py-2 text-erro-ink">{state.error}</p>}
      <button disabled={pending} className="sd-btn sd-btn-primary justify-center">{pending ? "Enviando…" : <>Entrar na lista de espera <ArrowRight size={18} /></>}</button>
      <p className="lp-fine">Sem spam. Só o aviso de quando abrir.</p>
    </form>
  );
}
