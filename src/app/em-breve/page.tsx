import { SubmitButton } from "@/components/submit-button";
import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "../login/actions";

export const metadata: Metadata = { title: "Em breve", robots: { index: false, follow: false } };

// Para contas que entraram antes do lançamento (só administradores usam o app por enquanto).
export default function SoonPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
      <img src="/brand/setdesk-icone-app.svg" alt="" width={56} height={56} />
      <h1 className="title-1">O SETDESK abre em breve.</h1>
      <p className="body max-w-md text-ink-muted">Ainda estamos em acesso fechado. Entre na lista de espera e avisamos você assim que abrir.</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Link href="/#lista" className="sd-btn sd-btn-primary">Entrar na lista de espera</Link>
        <form action={signOut}><SubmitButton className="sd-btn sd-btn-secondary">Sair</SubmitButton></form>
      </div>
    </main>
  );
}
