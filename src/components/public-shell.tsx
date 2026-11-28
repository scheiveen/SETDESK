// Moldura das páginas públicas (links enviados ao cliente).
export function PublicShell({ org, children }: { org: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-line px-6 py-4 print:border-0">
        <p className="body-strong">{org}</p>
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
        <img src="/brand/setdesk-icone-app.svg" alt="" width={28} height={28} className="print:hidden" />
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-10">{children}</main>
      <footer className="small px-6 py-6 text-center text-ink-muted print:hidden">Enviado com SETDESK</footer>
    </div>
  );
}

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
