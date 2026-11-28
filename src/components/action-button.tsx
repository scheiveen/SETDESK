"use client";

import { useActionState } from "react";

// Botão de server action que mostra o erro ao lado (ex.: falha na API do Asaas).
export function ActionButton({ action, children, className = "sd-btn sd-btn-secondary sd-btn-sm" }: {
  action: (state: { error?: string }) => Promise<{ error?: string }>;
  children: React.ReactNode;
  className?: string;
}) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form action={run} className="flex flex-col items-end gap-1">
      <button disabled={pending} className={className}>{pending ? "Gerando…" : children}</button>
      {state.error && <span role="alert" className="small max-w-64 text-right text-erro-ink">{state.error}</span>}
    </form>
  );
}
