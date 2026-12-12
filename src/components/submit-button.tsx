"use client";

import { useFormStatus } from "react-dom";

// Botão de envio que responde na hora: fica ocupado (aria-busy, com indicador no CSS) enquanto a ação do formulário roda.
export function SubmitButton({ className = "sd-btn sd-btn-secondary sd-btn-sm", children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { pending } = useFormStatus();
  return <button {...rest} disabled={pending || rest.disabled} aria-busy={pending || undefined} className={className}>{children}</button>;
}
