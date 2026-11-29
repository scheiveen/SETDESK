import { Loader } from "@/components/loader";
import { PhoneInput } from "@/components/phone-input";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { detectSource } from "@/lib/video";
import { StateForm } from "@/components/state-form";
import { sendLead } from "./actions";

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
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-12">
      <header className="flex flex-col gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- logo da produtora (Supabase Storage) */}
        {p.logo && <img src={p.logo} alt="" width={72} height={72} className="size-18 rounded-[20px] object-cover" />}
        <h1 className="display">{p.name}</h1>
        {p.city && <p className="label uppercase text-ink-muted">{p.city}</p>}
        {p.bio && <p className="body-lg max-w-2xl whitespace-pre-line">{p.bio}</p>}
        <div className="flex flex-wrap gap-2">
          {wa && <a href={`https://wa.me/${wa.length <= 11 ? "55" + wa : wa}`} target="_blank" rel="noreferrer" className="sd-btn sd-btn-primary sd-btn-sm">WhatsApp</a>}
          {p.instagram && <a href={`https://instagram.com/${p.instagram}`} target="_blank" rel="noreferrer" className="sd-btn sd-btn-secondary sd-btn-sm">@{p.instagram}</a>}
          {p.email && <a href={`mailto:${p.email}`} className="sd-btn sd-btn-secondary sd-btn-sm">{p.email}</a>}
        </div>
      </header>

      <section className="grid gap-8 md:grid-cols-2">
        {p.items.map((i, n) => {
          const src = embed(i.video_url);
          return (
            <figure key={n} className="flex flex-col gap-2">
              {src ? <iframe src={src} title={i.title} allow="fullscreen; picture-in-picture" loading="lazy" className="aspect-video w-full rounded-[var(--radius-md)] bg-black" /> : <a href={i.video_url} className="underline">{i.title}</a>}
              <figcaption><p className="body-strong">{i.title}</p><p className="small text-ink-muted">{[i.client, i.year].filter(Boolean).join(" · ")}</p></figcaption>
            </figure>
          );
        })}
      </section>

      <section id="contato" className="max-w-xl rounded-[var(--radius-md)] border border-line bg-surface-raised">
        <h2 className="title-2 px-5 pt-5">Vamos fazer seu vídeo?</h2>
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
      <footer className="small text-center text-ink-muted">Feito com SETDESK</footer>
    </div>
  );
}

export default function PortfolioPage({ params }: PageProps<"/p/[slug]">) {
  return <Suspense fallback={<Loader />}><PortfolioView params={params} /></Suspense>;
}
