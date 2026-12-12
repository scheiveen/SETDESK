import { type Brand, NO_BRAND, bgVars, brandVars } from "@/lib/accent";
import { parsePage } from "@/lib/public-page";

const PAGE_BG = { ilha: "#0A0A0A", papel: "#F4F0E8" };

// Bloco com a marca da produtora: tema (claro/escuro) e cor escolhidos por ela, não pelo aparelho do visitante.
export function BrandFrame({ brand = NO_BRAND, className = "", children }: { brand?: Brand; className?: string; children: React.ReactNode }) {
  return (
    <div data-theme={brand.theme} style={brandVars(brand)} className={`sd-public ${className}`}>
      {/* fundo da página inteira no tema da produtora (só na tela: a impressão é sempre em papel branco) */}
      {/* o fundo personalizado também fica só na tela, senão o texto claro sairia no papel branco */}
      <style>{`@media screen{html,body{background:${brand.bg ?? PAGE_BG[brand.theme]}}${brand.bg ? `.sd-public{${Object.entries(bgVars(brand.bg)).map(([k, v]) => `${k}:${v}`).join(";")}}` : ""}}`}</style>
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

// Rodapé das páginas públicas: o texto livre da produtora (CNPJ, endereço, aviso) e a assinatura.
export function PublicFooter({ org, brand, className = "" }: { org: string; brand?: Brand; className?: string }) {
  const note = parsePage(brand?.page).footer;
  return (
    <footer className={`small flex flex-col items-center gap-2 text-center text-ink-muted print:hidden ${className}`}>
      {note && <p className="max-w-xl whitespace-pre-line">{note}</p>}
      <p className="flex items-center justify-center gap-2">
        <span>{org}</span><span aria-hidden>·</span>
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
        <span className="flex items-center gap-1.5">Feito com <img src="/brand/setdesk-icone-app.svg" alt="" width={14} height={14} /> SETDESK</span>
      </p>
    </footer>
  );
}

// Bloco de texto livre da produtora (título opcional). Sem texto, não aparece.
export function TextBlock({ title, text }: { title: string; text: string }) {
  if (!text) return null;
  return (
    <section className="flex flex-col gap-3 break-inside-avoid">
      {title && <h2 className="label text-sinal-ink">{title}</h2>}
      <p className="max-w-2xl whitespace-pre-line leading-relaxed">{text}</p>
    </section>
  );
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
      <PublicFooter org={org} brand={brand} className="border-t border-line px-6 py-6" />
    </BrandFrame>
  );
}

// Abertura da página: rótulo na cor da marca, título grande e o que vier depois (texto, etiquetas).
export function PublicHero({ kicker, title, aside, children }: { kicker: string; title: string; aside?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="sd-hero !block break-inside-avoid">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <p className="label text-sinal-ink">{kicker}</p>
        {aside}
      </div>
      <h1 className="mt-3 max-w-3xl text-[clamp(1.9rem,5vw,3.25rem)] font-extrabold leading-[1.05] tracking-[-0.02em]" style={{ fontStretch: "125%" }}>{title}</h1>
      {children}
    </section>
  );
}

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
