"use client";

import { useActionState } from "react";

type S = { error?: string; ok?: string };

// Formulário com retorno visível (erro de validação ou confirmação) sem sair da página.
export function StateForm({ action, children, className = "flex flex-col gap-4 p-5" }: {
  action: (state: S, f: FormData) => Promise<S>;
  children: React.ReactNode;
  className?: string;
}) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form action={run} className={className}>
      <fieldset disabled={pending} className="contents">{children}</fieldset>
      {state.error && <p role="alert" className="small rounded-[var(--radius-xs)] bg-erro-soft px-3 py-2 text-erro-ink">{state.error}</p>}
      {state.ok && <p role="status" className="small rounded-[var(--radius-xs)] bg-croma-soft px-3 py-2 text-croma-ink">{state.ok}</p>}
    </form>
  );
}
