"use client";

import { useRef } from "react";
import { X } from "lucide-react";

// Botão que abre um popup (<dialog> nativo: Esc fecha, foco preso). Fecha sozinho ao enviar o formulário de dentro.
export function Modal({ trigger, title, triggerClass = "sd-btn sd-btn-primary", keepOpen = false, children }: {
  trigger: React.ReactNode; title: string; triggerClass?: string; keepOpen?: boolean; children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" onClick={(e) => {
        const d = ref.current; if (!d) return;
        const t = e.currentTarget.getBoundingClientRect();
        d.showModal();
        // origem da animação: o centro do botão, em coordenadas do popup
        const r = d.getBoundingClientRect();
        d.style.transformOrigin = `${t.left + t.width / 2 - r.left}px ${t.top + t.height / 2 - r.top}px`;
      }} className={triggerClass}>{trigger}</button>
      <dialog
        ref={ref}
        aria-label={title}
        onSubmit={(e) => { if (keepOpen) return; const f = e.target as HTMLFormElement; if (f.checkValidity()) setTimeout(() => { ref.current?.close(); f.reset(); }, 0); }}
        onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}
        className="sd-modal"
      >
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
          <h2 className="title-3">{title}</h2>
          <button type="button" onClick={() => ref.current?.close()} className="sd-icon-btn" aria-label="Fechar"><X size={16} /></button>
        </div>
        {children}
      </dialog>
    </>
  );
}
