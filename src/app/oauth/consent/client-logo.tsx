"use client";

import { useState } from "react";

// Logo do app que pede acesso (Claude, ChatGPT…): tenta o logo cadastrado, depois os ícones do site dele; se nada abrir, mostra a inicial.
// Carrega no navegador da pessoa (o servidor nunca busca endereços informados por quem se cadastrou).
export function ClientLogo({ name, sources }: { name: string; sources: string[] }) {
  const [i, setI] = useState(0);
  if (i >= sources.length)
    return <span aria-hidden className="grid size-14 place-items-center rounded-[14px] bg-surface-sunken text-[28px] font-bold">{(name[0] ?? "?").toUpperCase()}</span>;
  // eslint-disable-next-line @next/next/no-img-element -- ícone externo do app conectado, endereço só conhecido na hora
  return <img src={sources[i]} alt={name} width={56} height={56} onError={() => setI(i + 1)} className="size-14 rounded-[14px] object-contain" referrerPolicy="no-referrer" />;
}
