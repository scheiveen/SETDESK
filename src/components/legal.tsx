import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";

// Moldura das páginas legais (privacidade e termos): abertura, índice, seções numeradas com resumo e contato.
export const CONTACT = "setdesk.app.br@gmail.com";
export const UPDATED = "12 de dezembro de 2026";

export type Section = { id: string; title: string; summary?: string; body: React.ReactNode };

export function Contact() {
  return <a href={`mailto:${CONTACT}`}>{CONTACT}</a>;
}

function BackToLogin({ label }: { label: string }) {
  return <Link href="/login" className="sd-btn sd-btn-ghost sd-btn-sm self-start print:hidden"><ArrowLeft size={16} aria-hidden /> {label}</Link>;
}

export function Legal({ kicker, title, intro, sections }: { kicker: string; title: string; intro: React.ReactNode; sections: Section[] }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-6 py-4">
          <Link href="/" aria-label="SETDESK, página inicial">
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
            <img src="/brand/setdesk-logo-horizontal-negativo.svg" alt="SETDESK" width={124} height={15} className="sd-when-dark" />
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
            <img src="/brand/setdesk-logo-horizontal.svg" alt="SETDESK" width={124} height={15} className="sd-when-light" />
          </Link>
          <nav aria-label="Documentos" className="sd-legal-tabs">
            <Link href="/privacidade">Privacidade</Link>
            <Link href="/termos">Termos</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-6 py-10">
        <BackToLogin label="Voltar ao login" />
        <section className="sd-hero !block -mt-4">
          <p className="label uppercase text-sinal-ink">{kicker}</p>
          <h1 className="mt-3 text-[clamp(2rem,6vw,3.25rem)] font-extrabold leading-[1.05] tracking-[-0.02em]" style={{ fontStretch: "125%" }}>{title}</h1>
          <div className="body-lg mt-4 flex flex-col gap-3 text-ink-muted">{intro}</div>
          <p className="label mt-6 uppercase text-ink-muted">Atualizado em {UPDATED}</p>
        </section>

        <nav aria-label="Nesta página" className="sd-legal-toc print:hidden">
          <p className="label uppercase text-ink-muted">Nesta página</p>
          <ol>
            {sections.map((s, n) => (
              <li key={s.id}><a href={`#${s.id}`}><span>{String(n + 1).padStart(2, "0")}</span>{s.title}</a></li>
            ))}
          </ol>
        </nav>

        <div className="sd-legal">
          {sections.map((s, n) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-t`}>
              <h2 id={`${s.id}-t`}><span>{String(n + 1).padStart(2, "0")}</span>{s.title}</h2>
              {s.summary && <p className="sd-legal-summary"><b>Em resumo:</b> {s.summary}</p>}
              {s.body}
            </section>
          ))}
        </div>

        <section className="flex flex-col gap-4 rounded-[var(--radius-lg)] border border-line bg-surface-raised p-6">
          <span className="grid size-11 place-items-center rounded-full bg-sinal-soft text-sinal-ink"><Mail size={20} aria-hidden /></span>
          <div>
            <p className="title-2">Ficou alguma dúvida?</p>
            <p className="mt-1 text-ink-muted">Escreva para a gente. Respondemos em até 15 dias, normalmente bem antes.</p>
          </div>
          <a href={`mailto:${CONTACT}`} className="sd-btn sd-btn-primary self-start break-all">{CONTACT}</a>
        </section>
        <BackToLogin label="Voltar ao login" />
      </main>

      <footer className="small border-t border-line px-6 py-6 text-center text-ink-muted">
        SETDESK · <Link href="/privacidade" className="underline underline-offset-4">Privacidade</Link> · <Link href="/termos" className="underline underline-offset-4">Termos</Link>
      </footer>
    </div>
  );
}
