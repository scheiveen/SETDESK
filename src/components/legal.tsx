import Link from "next/link";

// Moldura das páginas legais (privacidade e termos). E-mail de contato em NEXT_PUBLIC_CONTACT_EMAIL.
export const CONTACT = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
export const UPDATED = "28 de novembro de 2026";

export function Legal({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-line px-6 py-4">
        <Link href="/" aria-label="SETDESK">
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
          <img src="/brand/setdesk-logo-horizontal-negativo.svg" alt="SETDESK" width={124} height={15} className="sd-when-dark" />
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
          <img src="/brand/setdesk-logo-horizontal.svg" alt="SETDESK" width={124} height={15} className="sd-when-light" />
        </Link>
        <nav className="small flex gap-4 text-ink-muted">
          <Link href="/privacidade" className="hover:text-ink">Privacidade</Link>
          <Link href="/termos" className="hover:text-ink">Termos</Link>
        </nav>
      </header>
      <main className="sd-legal mx-auto w-full max-w-3xl flex-1 px-6 py-10">
        <h1 className="display">{title}</h1>
        <p className="small text-ink-muted">Atualizado em {UPDATED}</p>
        {children}
      </main>
    </div>
  );
}

export function Contact() {
  return CONTACT ? <a href={`mailto:${CONTACT}`}>{CONTACT}</a> : <>o e-mail de suporte do SETDESK</>;
}
