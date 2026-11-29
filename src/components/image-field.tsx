"use client";

import { useEffect, useState } from "react";

// Campo de imagem com prévia: mostra a imagem escolhida antes de salvar.
export function ImageField({ name, current, fallback, boxClass, boxStyle, label, hint, children }: {
  name: string; current: string | null; fallback: React.ReactNode; boxClass: string; boxStyle?: React.CSSProperties;
  label: string; hint: string; children: React.ReactNode;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const src = preview ?? current;
  return (
    <>
      <span className={boxClass} style={boxStyle}>
        {/* eslint-disable-next-line @next/next/no-img-element -- prévia local ou imagem do Supabase Storage */}
        {src ? <img src={src} alt="" className="size-full object-cover" /> : fallback}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <label className="sd-field min-w-0">
          <span className="sd-field-label">{label}</span>
          <input name={name} type="file" accept="image/jpeg,image/png,image/webp" required className="sd-field-input"
            onChange={(e) => { const f = e.target.files?.[0]; setPreview(f ? URL.createObjectURL(f) : null); }} />
          <span className="sd-field-hint">{preview ? "Prévia. Salve para aplicar." : hint}</span>
        </label>
        {children}
      </div>
    </>
  );
}
