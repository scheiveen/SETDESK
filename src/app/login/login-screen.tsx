"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, useTransition } from "react";
import { ArrowLeft, Loader2, Mail } from "lucide-react";
import { type AuthState, sendCode, signIn, signInWithGoogle, verifyCode } from "./actions";

const LAST = "sd-login-last"; // método usado da última vez neste aparelho
const noSub = () => () => {};
const onNet = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => { window.removeEventListener("online", cb); window.removeEventListener("offline", cb); };
};

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"/></svg>
);

// Login em etapas: 1) escolher o método; 2) e-mail; 3) link de acesso ou código de 6 dígitos (o código só vem no e-mail com SMTP próprio no Supabase). Entrar e criar conta são o mesmo caminho.
export function LoginScreen({ google, launched }: { google: boolean; launched: boolean }) {
  const [step, setStep] = useState<"start" | "email" | "code">("start");
  const [email, setEmail] = useState("");
  const [usePassword, setUsePassword] = useState(false);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState<"google" | "email" | null>(null);
  const [pending, start] = useTransition();
  const last = useSyncExternalStore(noSub, () => localStorage.getItem(LAST), () => null);
  const online = useSyncExternalStore(onNet, () => navigator.onLine, () => true);

  // Roda a ação com o botão clicado em "carregando"; em caso de sucesso a ação redireciona e não volta.
  function run(which: "google" | "email", action: () => Promise<AuthState>, onSent?: () => void) {
    setError(undefined);
    setBusy(which);
    localStorage.setItem(LAST, which);
    start(async () => {
      const r = await action().catch(() => ({ error: "Sem conexão com o SETDESK. Tente de novo." }) as AuthState);
      if (r?.error) setError(r.error);
      else if (r?.sent) onSent?.();
      setBusy(null);
    });
  }
  const go = (s: typeof step) => { setError(undefined); setStep(s); };
  const spin = (which: typeof busy, icon: React.ReactNode) => (pending && busy === which ? <Loader2 size={20} className="animate-spin" aria-hidden /> : icon);
  const badge = (which: string) => last === which && <span className="sd-login-badge">Último usado</span>;
  const off = pending || !online;

  return (
    <main className="sd-login">
      <div className="sd-login-art">
        <Link href="/" aria-label="SETDESK, página inicial" className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
          <img src="/brand/setdesk-logo-horizontal-negativo.svg" alt="SETDESK" width={132} height={16} />
        </Link>
      </div>

      <div className="sd-login-pane">
        <div className="sd-login-body">
          {step === "start" && (
            <>
              <div>
                <h1 className="sd-login-title">Sua produtora inteira num lugar</h1>
                <p className="mt-2 text-[17px] leading-snug text-ink-muted">Orçamento, agenda, revisão e cobrança, sem planilha.</p>
              </div>
              <div className="flex flex-col gap-3">
                {google && (
                  <button type="button" disabled={off} onClick={() => run("google", signInWithGoogle)} className="sd-login-btn sd-login-btn-main">
                    {spin("google", <GoogleIcon />)} Continuar com Google {badge("google")}
                  </button>
                )}
                <button type="button" disabled={off} onClick={() => go("email")} className={`sd-login-btn ${google ? "" : "sd-login-btn-main"}`}>
                  <Mail size={20} aria-hidden /> Continuar com e-mail {badge("email")}
                </button>
              </div>
            </>
          )}

          {step === "email" && (
            <form className="flex flex-col gap-4" onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const mail = String(f.get("email") ?? "");
              setEmail(mail);
              if (usePassword) run("email", () => signIn(mail, String(f.get("password") ?? "")));
              else run("email", () => sendCode(mail), () => setStep("code"));
            }}>
              <button type="button" onClick={() => go("start")} className="sd-login-back"><ArrowLeft size={18} aria-hidden /> Voltar</button>
              <div>
                <h1 className="sd-login-title">Qual é o seu e-mail?</h1>
                <p className="mt-2 text-[17px] leading-snug text-ink-muted">{usePassword ? "Entre com a senha da sua conta." : launched ? "Mandamos um link de acesso. Se não tiver conta, ela é criada." : "Mandamos um link de acesso para entrar."}</p>
              </div>
              <input name="email" type="email" required autoFocus autoComplete="email" inputMode="email" defaultValue={email} placeholder="voce@produtora.com" aria-label="E-mail" className="sd-login-input" />
              {usePassword && <input name="password" type="password" required minLength={6} autoComplete="current-password" placeholder="Senha" aria-label="Senha" className="sd-login-input" />}
              <button disabled={off} className="sd-login-btn sd-login-btn-main">{spin("email", null)} {usePassword ? "Entrar" : "Continuar"}</button>
              <button type="button" onClick={() => { setError(undefined); setUsePassword(!usePassword); }} className="sd-login-link self-center">{usePassword ? "Receber um link por e-mail" : "Entrar com senha"}</button>
            </form>
          )}

          {step === "code" && (
            <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); run("email", () => verifyCode(email, String(new FormData(e.currentTarget).get("code") ?? ""))); }}>
              <button type="button" onClick={() => go("email")} className="sd-login-back"><ArrowLeft size={18} aria-hidden /> Trocar e-mail</button>
              <div>
                <h1 className="sd-login-title">Confira seu e-mail</h1>
                <p className="mt-2 text-[17px] leading-snug text-ink-muted">Mandamos um link de acesso para <b className="text-ink">{email}</b>. Abra neste mesmo aparelho. Se o e-mail trouxer um código de 6 números, digite aqui.</p>
              </div>
              <input name="code" required inputMode="numeric" pattern="\d{6}" maxLength={6} autoComplete="one-time-code" placeholder="000000" aria-label="Código de 6 números"
                onChange={(e) => { e.target.value = e.target.value.replace(/\D/g, ""); if (e.target.value.length === 6) e.target.form?.requestSubmit(); }}
                className="sd-login-input text-center font-mono text-2xl tracking-[0.4em]" />
              <button disabled={off} className="sd-login-btn sd-login-btn-main">{spin("email", null)} Entrar com o código</button>
              <button type="button" disabled={off} onClick={() => run("email", () => sendCode(email))} className="sd-login-link self-center">Mandar de novo</button>
            </form>
          )}

          <div aria-live="polite" className="min-h-6">
            {!online ? <p role="alert" className="sd-login-msg">Você está sem internet. Conecte para entrar.</p> : error ? <p role="alert" className="sd-login-msg">{error}</p> : null}
          </div>
          {!launched && step === "start" && <p className="text-center text-[15px] text-ink-muted">Ainda sem acesso? <Link href="/#lista" className="sd-login-link">Entre na lista de espera</Link></p>}
        </div>

        <p className="sd-login-legal">Ao continuar, você concorda com os <Link href="/termos">Termos de Uso</Link> e a <Link href="/privacidade">Política de Privacidade</Link>.</p>
      </div>
    </main>
  );
}
