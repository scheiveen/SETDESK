import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LoginForm } from "./login-form";
import { googleConfigured } from "@/lib/google";
import { LAUNCHED } from "@/lib/launch";
import { signInWithGoogle } from "./actions";

export default function LoginPage() {
  return <AuthPage mode="entrar" />;
}

// Entrar e criar conta usam a mesma tela; "criar" só existe depois do lançamento.
export function AuthPage({ mode }: { mode: "entrar" | "criar" }) {
  const criar = mode === "criar";
  return (
    <main className="sd-split">
      <section data-theme="ilha" className="sd-split-art">
        <Link href="/" aria-label="SETDESK">
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
          <img src="/brand/setdesk-logo-horizontal-negativo.svg" alt="SETDESK" width={164} height={20} />
        </Link>
        <div>
          <h1 className="sd-split-title">Do briefing à entrega,<br /><em>tudo no set.</em></h1>
          <p className="sd-split-lead">Orçamentos, agenda, equipe, revisões e financeiro da sua produtora num lugar só.</p>
        </div>
      </section>

      <section data-theme="papel" className="sd-split-pane">
        <div className="sd-split-top">
          {!LAUNCHED && <><span>Ainda não tem acesso?</span><Link href="/#lista" className="sd-split-pill">Lista de espera <ArrowRight size={16} /></Link></>}
          {LAUNCHED && !criar && <><span>Ainda não tem conta?</span><Link href="/criar-conta" className="sd-split-pill">Criar conta <ArrowRight size={16} /></Link></>}
          {LAUNCHED && criar && <><span>Já tem conta?</span><Link href="/login" className="sd-split-pill">Entrar <ArrowRight size={16} /></Link></>}
        </div>
        <div className="sd-split-form">
          <div>
            <h2 className="text-[28px] font-bold leading-tight tracking-[-0.01em]">{criar ? "Criar conta" : "Entrar"}</h2>
            <p className="mt-2 text-ink-muted">{criar ? "14 dias grátis, com tudo liberado. Sem cartão de crédito." : "Escolha como prefere acessar sua conta."}</p>
          </div>
          {googleConfigured() && (
            <>
              <form action={signInWithGoogle}>
                <button className="sd-split-google">
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"/></svg>
                  Continuar com o Google
                </button>
              </form>
              <div className="sd-split-or"><span>ou com seu e-mail</span></div>
            </>
          )}
          <LoginForm mode={mode} />
          <p className="small text-ink-muted">Ao {criar ? "criar a conta" : "entrar"}, você concorda com os <Link href="/termos" className="underline underline-offset-4">Termos</Link> e a <Link href="/privacidade" className="underline underline-offset-4">Política de privacidade</Link>.</p>
        </div>
      </section>
    </main>
  );
}
