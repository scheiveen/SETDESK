import { type Brand, NO_BRAND, brandVars } from "@/lib/accent";

const PAGE_BG = { ilha: "#0A0A0A", papel: "#F4F0E8" };

// Bloco com a marca da produtora: tema (claro/escuro) e cor escolhidos por ela, não pelo aparelho do visitante.
export function BrandFrame({ brand = NO_BRAND, className = "", children }: { brand?: Brand; className?: string; children: React.ReactNode }) {
  return (
    <div data-theme={brand.theme} style={brandVars(brand)} className={`sd-public ${className}`}>
      {/* fundo da página inteira no tema da produtora (só na tela: a impressão é sempre em papel branco) */}
      <style>{`@media screen{html,body{background:${PAGE_BG[brand.theme]}}}`}</style>
      {children}
    </div>
  );
}

// Logo da produtora ou, sem logo, a inicial na cor da marca.
export function BrandLogo({ org, logo, size = 48 }: { org: string; logo?: string | null; size?: number }) {
  const box = { width: size, height: size, borderRadius: size * 0.29 };
  // eslint-disable-next-line @next/next/no-img-element -- logo da produtora (Supabase Storage)
  if (logo) return <img src={logo} alt="" width={size} height={size} style={box} className="shrink-0 object-cover" />;
  return <span aria-hidden style={{ ...box, color: "var(--on-sinal)", fontSize: size * 0.46 }} className="grid shrink-0 place-items-center bg-sinal font-extrabold">{(org[0] ?? "").toUpperCase()}</span>;
}

// Moldura das páginas públicas (links enviados ao cliente): faixa na cor da marca, logo e nome da produtora em destaque.
export function PublicShell({ org, logo, brand, wide, children }: { org: string; logo?: string | null; brand?: Brand; wide?: boolean; children: React.ReactNode }) {
  const width = wide ? "max-w-6xl" : "max-w-3xl";
  return (
    <BrandFrame brand={brand} className="flex min-h-screen flex-col">
      <div aria-hidden className="h-1.5 bg-sinal print:hidden" />
      <header className="border-b border-line print:border-0">
        <div className={`mx-auto flex w-full ${width} items-center gap-4 px-6 py-5`}>
          <BrandLogo org={org} logo={logo ?? brand?.logo} />
          <p className="min-w-0 truncate text-xl font-extrabold tracking-[-0.01em]" style={{ fontStretch: "125%" }}>{org}</p>
        </div>
      </header>
      <main className={`mx-auto flex w-full ${width} flex-1 flex-col gap-8 px-6 py-10`}>{children}</main>
      <footer className="small flex items-center justify-center gap-2 border-t border-line px-6 py-6 text-ink-muted print:hidden">
        <span>{org}</span><span aria-hidden>·</span>
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
        <span className="flex items-center gap-1.5">Feito com <img src="/brand/setdesk-icone-app.svg" alt="" width={14} height={14} /> SETDESK</span>
      </footer>
    </BrandFrame>
  );
}

// Abertura da página: rótulo na cor da marca, título grande e o que vier depois (texto, etiquetas).
export function PublicHero({ kicker, title, aside, children }: { kicker: string; title: string; aside?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="sd-hero !block break-inside-avoid">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <p className="label uppercase text-sinal-ink">{kicker}</p>
        {aside}
      </div>
      <h1 className="mt-3 max-w-3xl text-[clamp(1.9rem,5vw,3.25rem)] font-extrabold leading-[1.05] tracking-[-0.02em]" style={{ fontStretch: "125%" }}>{title}</h1>
      {children}
    </section>
  );
}

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
