// Moldura das páginas públicas (links enviados ao cliente).
export function PublicShell({ org, logo, wide, children }: { org: string; logo?: string | null; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-line px-6 py-4 print:border-0">
        <div className="flex min-w-0 items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- logo da produtora (Supabase Storage) */}
          {logo && <img src={logo} alt="" width={36} height={36} className="size-9 shrink-0 rounded-[10px] object-cover" />}
          <p className="body-strong truncate">{org}</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
        <img src="/brand/setdesk-icone-app.svg" alt="" width={28} height={28} className="print:hidden" />
      </header>
      <main className={`mx-auto flex w-full ${wide ? "max-w-6xl" : "max-w-3xl"} flex-1 flex-col gap-8 px-6 py-10`}>{children}</main>
      <footer className="small px-6 py-6 text-center text-ink-muted print:hidden">Enviado com SETDESK</footer>
    </div>
  );
}

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
