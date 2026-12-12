import { Loader } from "@/components/loader";
import { PhoneInput } from "@/components/phone-input";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { detectSource } from "@/lib/video";
import { StateForm } from "@/components/state-form";
import { sendLead } from "./actions";
import { BrandFrame, BrandLogo } from "@/components/public-shell";
import { toBrand } from "@/lib/accent";

type Portfolio = { name: string; logo: string | null; bio: string | null; city: string | null; instagram: string | null; whatsapp: string | null; email: string | null; items: { title: string; client: string | null; year: number | null; video_url: string }[] };

async function load(slug: string) {
  if (!/^[a-z0-9-]{3,40}$/.test(slug)) return null;
  const { data } = await (await createClient()).rpc("get_portfolio", { p_slug: slug });
  return data as unknown as Portfolio | null;
}

export async function generateMetadata({ params }: PageProps<"/p/[slug]">): Promise<Metadata> {
  const p = await load((await params).slug);
  return p ? { title: p.name, description: p.bio ?? `Portfólio de ${p.name}` } : {};
}

function embed(url: string) {
  try {
    const s = detectSource(url);
    if (s.kind === "youtube") return `https://www.youtube-nocookie.com/embed/${s.id}`;
    if (s.kind === "vimeo") { const id = new URL(url).pathname.match(/\d+/)?.[0]; return id ? `https://player.vimeo.com/video/${id}` : null; }
    if (s.kind === "drive") return `https://drive.google.com/file/d/${s.id}/preview`;
  } catch {}
  return null;
}

async function PortfolioView({ params }: { params: PageProps<"/p/[slug]">["params"] }) {
  const { slug } = await params;
  const p = await load(slug);
  if (!p) notFound();
  const wa = p.whatsapp?.replace(/\D/g, "");
  const { data: brand } = await (await createClient()).rpc("public_brand", { p_kind: "slug", p_key: slug });
  return (
    <BrandFrame brand={toBrand(brand)} className="min-h-screen">
      <div aria-hidden className="h-1.5 bg-sinal" />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-10">
        <header className="sd-hero !block">
          <div className="flex flex-wrap items-center gap-5">
            <BrandLogo org={p.name} logo={p.logo} size={84} />
            <div className="min-w-0">
              {p.city && <p className="label uppercase text-sinal-ink">{p.city}</p>}
              <h1 className="display mt-1 break-words">{p.name}</h1>
            </div>
          </div>
          {p.bio && <p className="body-lg mt-6 max-w-2xl whitespace-pre-line">{p.bio}</p>}
          <div className="mt-6 flex flex-wrap gap-2">
            <a href="#contato" className="sd-btn sd-btn-primary">Pedir orçamento</a>
            {wa && <a href={`https://wa.me/${wa.length <= 11 ? "55" + wa : wa}`} target="_blank" rel="noreferrer" className="sd-btn sd-btn-secondary">WhatsApp</a>}
            {p.instagram && <a href={`https://instagram.com/${p.instagram}`} target="_blank" rel="noreferrer" className="sd-btn sd-btn-secondary">@{p.instagram}</a>}
            {p.email && <a href={`mailto:${p.email}`} className="sd-btn sd-btn-ghost">{p.email}</a>}
          </div>
        </header>

        {p.items.length > 0 && (
          <section className="flex flex-col gap-5">
            <h2 className="label uppercase text-sinal-ink">Trabalhos</h2>
            <div className="grid gap-8 md:grid-cols-2">
              {p.items.map((i, n) => {
                const src = embed(i.video_url);
                return (
                  <figure key={n} className="flex flex-col gap-3">
                    {src ? <iframe src={src} title={i.title} allow="fullscreen; picture-in-picture" loading="lazy" className="aspect-video w-full rounded-[var(--radius-md)] border border-line bg-black shadow-[var(--shadow-card)]" /> : <a href={i.video_url} className="underline">{i.title}</a>}
                    <figcaption className="flex items-baseline justify-between gap-3">
                      <p className="body-strong min-w-0">{i.title}</p>
                      <p className="small shrink-0 font-mono text-ink-muted">{[i.client, i.year].filter(Boolean).join(" · ")}</p>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </section>
        )}

        <section id="contato" className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface-raised shadow-[var(--shadow-card)] lg:grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)]">
          <div className="flex flex-col justify-between gap-6 bg-sinal p-6 sm:p-8" style={{ color: "var(--on-sinal)" }}>
            <h2 className="text-[clamp(1.6rem,3.2vw,2.4rem)] font-extrabold leading-[1.08] tracking-[-0.02em]" style={{ fontStretch: "125%" }}>Vamos fazer seu vídeo?</h2>
            <p className="body opacity-85">Conte o que você precisa. {p.name} responde com uma proposta.</p>
          </div>
          <StateForm action={sendLead.bind(null, slug)}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="sd-field min-w-0"><span className="sd-field-label">Nome</span><input name="name" required autoComplete="name" className="sd-field-input" /></label>
              <label className="sd-field min-w-0"><span className="sd-field-label">WhatsApp</span><PhoneInput name="phone" /></label>
              <label className="sd-field min-w-0 sm:col-span-2"><span className="sd-field-label">E-mail</span><input name="email" type="email" autoComplete="email" className="sd-field-input" /></label>
              <label className="sd-field min-w-0 sm:col-span-2"><span className="sd-field-label">Conte sobre o projeto</span><textarea name="message" rows={4} maxLength={4000} className="sd-field-input h-auto py-2" /></label>
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
            </div>
            <button className="sd-btn sd-btn-primary self-start">Enviar</button>
          </StateForm>
        </section>
        <footer className="small flex items-center justify-center gap-2 text-ink-muted">
          <span>{p.name}</span><span aria-hidden>·</span>
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
          <span className="flex items-center gap-1.5">Feito com <img src="/brand/setdesk-icone-app.svg" alt="" width={14} height={14} /> SETDESK</span>
        </footer>
      </div>
    </BrandFrame>
  );
}

export default function PortfolioPage({ params }: PageProps<"/p/[slug]">) {
  return <Suspense fallback={<Loader />}><PortfolioView params={params} /></Suspense>;
}
