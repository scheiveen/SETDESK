"use client";

import { useActionState } from "react";
import { decide } from "./actions";

export function ConsentForm({ id }: { id: string }) {
  const [state, run, pending] = useActionState(async (_: { error?: string }, f: FormData) => decide(id, f.get("allow") === "1"), {});
  return (
    <form action={run} className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button disabled={pending} name="allow" value="1" className="sd-btn sd-btn-primary">Permitir</button>
        <button disabled={pending} name="allow" value="0" className="sd-btn sd-btn-secondary">Recusar</button>
      </div>
      {state.error && <p role="alert" className="small rounded-[var(--radius-xs)] bg-erro-soft px-3 py-2 text-erro-ink">{state.error}</p>}
    </form>
  );
}
