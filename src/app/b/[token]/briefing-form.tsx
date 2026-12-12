"use client";

import { useActionState } from "react";
import { Send } from "lucide-react";
import { QUESTIONS, type Answers } from "@/lib/briefing";

export function BriefingForm({ action, initial }: { action: (s: { error?: string }, f: FormData) => Promise<{ error?: string }>; initial: Answers }) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form action={run} className="flex flex-col gap-6">
      {QUESTIONS.map((q) => {
        const v = initial[q.key];
        return (
          <fieldset key={q.key} className="sd-field min-w-0">
            <legend className="sd-field-label mb-1.5">{q.label}</legend>
            {q.type === "multi" ? (
              <div className="flex flex-wrap gap-2">
                {q.options.map((o) => (
                  <label key={o} className="sd-chip cursor-pointer has-[:checked]:border-sinal has-[:checked]:bg-sinal has-[:checked]:text-[var(--on-sinal)] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--focus-ring)]">
                    <input type="checkbox" name={q.key} value={o} defaultChecked={Array.isArray(v) && v.includes(o)} className="sr-only" /> {o}
                  </label>
                ))}
              </div>
            ) : q.type === "textarea" ? (
              <textarea name={q.key} rows={3} defaultValue={typeof v === "string" ? v : ""} className="sd-field-input h-auto py-2" />
            ) : (
              <input name={q.key} type={q.type} defaultValue={typeof v === "string" ? v : ""} className="sd-field-input" />
            )}
            {"hint" in q && <span className="sd-field-hint">{q.hint}</span>}
          </fieldset>
        );
      })}
      {state.error && <p role="alert" className="small rounded-[var(--radius-xs)] bg-erro-soft px-3 py-2 text-erro-ink">{state.error}</p>}
      <button disabled={pending} className="sd-btn sd-btn-primary self-start"><Send size={16} /> Enviar briefing</button>
    </form>
  );
}
