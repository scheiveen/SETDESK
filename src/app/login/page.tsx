import { LoginForm } from "./login-form";
import { googleConfigured } from "@/lib/google";
import { signInWithGoogle } from "./actions";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-10 p-8">
      <div className="flex flex-col items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
        <img src="/brand/setdesk-logo-horizontal-negativo.svg" alt="SETDESK" width={246} height={30} className="sd-when-dark" />
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
        <img src="/brand/setdesk-logo-horizontal.svg" alt="SETDESK" width={246} height={30} className="sd-when-light" />
        <p className="body text-ink-muted">Do briefing à entrega, tudo no set.</p>
      </div>
      <div className="flex w-full max-w-sm flex-col gap-4">
        {googleConfigured() && (
          <>
            <form action={signInWithGoogle}>
              <button className="sd-btn sd-btn-secondary w-full justify-center">
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"/></svg>
                Entrar com Google
              </button>
            </form>
            <p className="small text-center text-ink-muted">Entrando com Google, sua agenda já fica conectada.</p>
            <div className="flex items-center gap-3 text-ink-muted"><span className="h-px flex-1 bg-line" /><span className="label uppercase">ou</span><span className="h-px flex-1 bg-line" /></div>
          </>
        )}
        <LoginForm />
        <p className="small text-center text-ink-muted">Ao entrar, você concorda com os <a href="/termos" className="underline">Termos</a> e a <a href="/privacidade" className="underline">Política de privacidade</a>.</p>
      </div>
    </main>
  );
}
