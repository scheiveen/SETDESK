"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { ACCENTS, onColor } from "@/lib/accent";

// Amostras de cor + cor livre. Mostra a prévia na hora; o salvar fica no formulário de fora.
// preview: troca a prévia padrão (botão + etiqueta) por outra, que recebe a cor escolhida.
export function AccentPicker({ current, preview }: { current: string; preview?: (color: string) => React.ReactNode }) {
  const preset = ACCENTS.some((a) => a.hex === current);
  const [pick, setPick] = useState(preset ? current : "custom");
  const [custom, setCustom] = useState(preset ? "#7C3AED" : current);
  const color = pick === "custom" ? custom : pick;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Cor de destaque">
        {ACCENTS.map((a) => (
          <label key={a.hex} className="sd-swatch" style={{ background: a.hex, color: onColor(a.hex) }} title={a.name}>
            <input type="radio" name="accent" value={a.hex} checked={pick === a.hex} onChange={() => setPick(a.hex)} className="sr-only" aria-label={a.name} />
            {pick === a.hex && <Check size={18} strokeWidth={3} aria-hidden />}
          </label>
        ))}
        <label className="sd-swatch sd-swatch-custom" style={{ background: custom }} title="Outra cor">
          <input type="radio" name="accent" value="custom" checked={pick === "custom"} onChange={() => setPick("custom")} className="sr-only" aria-label="Outra cor" />
          <input type="color" name="custom" value={custom} onChange={(e) => { setCustom(e.target.value.toUpperCase()); setPick("custom"); }} aria-label="Escolher outra cor" />
        </label>
      </div>
      {preview ? preview(color) : <div className="flex flex-wrap items-center gap-3">
        <span className="sd-btn" style={{ background: color, color: onColor(color) }}>Prévia do botão</span>
        <span className="sd-tag" style={{ background: `color-mix(in srgb, ${color} 18%, transparent)`, color }}>Etiqueta</span>
        <span className="small text-ink-muted">Vale para você, em todos os aparelhos.</span>
      </div>}
    </div>
  );
}
