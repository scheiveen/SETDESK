"use client";

import Link, { useLinkStatus } from "next/link";
import type { ComponentProps } from "react";

// Barrinha que pulsa no próprio botão enquanto a navegação não termina (só aparece se passar de ~80 ms).
function Pending() {
  const { pending } = useLinkStatus();
  return <span aria-hidden className={`sd-link-pending ${pending ? "is-pending" : ""}`} />;
}

// Link da Agenda para os períodos e visões vizinhos: prefetch={true} já traz os dados (cache privado de 60 s),
// então o clique troca a tela na hora; se o prefetch ainda não chegou, o botão mostra que recebeu o clique.
export function AgendaLink({ children, className = "", prefetch = true, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link {...props} prefetch={prefetch} className={`relative ${className}`}>
      {children}
      <Pending />
    </Link>
  );
}
