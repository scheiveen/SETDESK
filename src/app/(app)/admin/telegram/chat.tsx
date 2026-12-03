"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Paperclip, Send } from "lucide-react";
import { sendTelegram } from "./actions";

// shortcut: busca mensagens novas a cada 5 s com a aba visível; trocar por Supabase Realtime se ficar pesado
export function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => { if (document.visibilityState === "visible") router.refresh(); }, 5000);
    return () => clearInterval(t);
  }, [router]);
  return null;
}

export function ChatComposer() {
  const form = useRef<HTMLFormElement>(null);
  const [fileName, setFileName] = useState("");
  const [state, run, pending] = useActionState(async (s: { error?: string }, f: FormData) => {
    const r = await sendTelegram(s, f);
    if (!r.error) { form.current?.reset(); setFileName(""); }
    return r;
  }, {});

  return (
    <form ref={form} action={run} className="flex flex-col gap-2 border-t border-line p-4">
      <div className="flex items-end gap-2">
        <label className="sd-btn sd-btn-ghost sd-btn-sm cursor-pointer" title="Anexar arquivo (até 3 MB)">
          <Paperclip /><span className="sr-only">Anexar arquivo</span>
          <input type="file" name="file" className="sr-only" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")} />
        </label>
        <textarea name="text" rows={2} placeholder="Mensagem" aria-label="Mensagem" className="sd-field-input min-h-0 flex-1 resize-y"
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} />
        <button disabled={pending} className="sd-btn sd-btn-primary sd-btn-sm"><Send /> {pending ? "Enviando…" : "Enviar"}</button>
      </div>
      {fileName && <p className="small text-ink-muted">Anexo: {fileName}</p>}
      {state.error && <p role="alert" className="small rounded-[var(--radius-xs)] bg-erro-soft px-3 py-2 text-erro-ink">{state.error}</p>}
    </form>
  );
}
