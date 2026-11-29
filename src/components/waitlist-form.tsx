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
      <input name="name" required autoComplete="name" placeholder="Seu nome" aria-label="Nome" className="sd-split-input" />
      <input name="email" type="email" required autoComplete="email" placeholder="E-mail" aria-label="E-mail" className="sd-split-input" />
      <input name="company" autoComplete="organization" placeholder="Empresa ou produtora (opcional)" aria-label="Empresa ou produtora (opcional)" className="sd-split-input" />
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {state.error && <p role="alert" className="small rounded-[var(--radius-xs)] bg-erro-soft px-3 py-2 text-erro-ink">{state.error}</p>}
      <button disabled={pending} className="sd-btn sd-btn-primary h-14 justify-center text-base">{pending ? "Enviando…" : <>Entrar na lista de espera <ArrowRight size={18} /></>}</button>
      <p className="lp-fine">Sem spam. Só o aviso de quando abrir.</p>
    </form>
  );
}
