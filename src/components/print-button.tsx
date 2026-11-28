"use client";

import { Download } from "lucide-react";

export function PrintButton({ label = "Baixar PDF" }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="sd-btn sd-btn-secondary sd-btn-sm print:hidden">
      <Download size={14} /> {label}
    </button>
  );
}
