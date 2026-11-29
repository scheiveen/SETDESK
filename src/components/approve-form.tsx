"use client";

import { useActionState } from "react";
import { Check } from "lucide-react";

// Formulário público de aprovação/assinatura: nome (+ documento opcional) e botão.
export function ApproveForm({ action, label, withDocument = false, note }: {
  action: (state: { error?: string }, f: FormData) => Promise<{ error?: string }>;
  label: string;
  withDocument?: boolean;
  note?: string;
}) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form action={run} className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-line bg-surface-raised p-5 print:hidden">
      <div className={`grid gap-3 ${withDocument ? "sm:grid-cols-2" : ""}`}>
        <label className="sd-field min-w-0"><span className="sd-field-label">Seu nome completo</span><input name="name" required autoComplete="name" className="sd-field-input" /></label>
        {withDocument && <label className="sd-field min-w-0"><span className="sd-field-label">CPF ou CNPJ</span><input name="document" required inputMode="numeric" className="sd-field-input" /></label>}
      </div>
      {note && <p className="small text-ink-muted">{note}</p>}
      {state.error && <p role="alert" className="small rounded-[var(--radius-xs)] bg-erro-soft px-3 py-2 text-erro-ink">{state.error}</p>}
      <button disabled={pending} className="sd-btn sd-btn-primary self-start"><Check size={18} /> {label}</button>
    </form>
  );
}
