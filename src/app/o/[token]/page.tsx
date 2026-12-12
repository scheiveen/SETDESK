import { Loader } from "@/components/loader";
import { Fragment, Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CalendarCheck, Clapperboard, ExternalLink, Film, MessageCircle, PenLine, RefreshCcw, Wallet } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatBRL } from "@/lib/format";
import { BUILTIN_PARTS, type CustomPlan, PLAN_LABEL, dueLabel, itemTotal, splitTotal } from "@/lib/quote";
import { PublicHero, PublicShell, TextBlock, UUID } from "@/components/public-shell";
import { parsePage, parseSteps } from "@/lib/public-page";
import { toBrand } from "@/lib/accent";
import { ApproveForm } from "@/components/approve-form";
import { PrintButton } from "@/components/print-button";
import { CopyText } from "@/components/copy-link";
import { approveQuote } from "./actions";
import { todaySP } from "@/lib/dates";

export const metadata: Metadata = { title: "Orçamento", robots: { index: false, follow: false } };

type Quote = {
  status: string; valid_until: string | null; discount_cents: number; payment_plan: keyof typeof PLAN_LABEL; custom_plan: CustomPlan | null; notes: string | null;
  approved_at: string | null; approved_by: string | null; total_cents: number; client: string | null;
  project: { title: string; due_date: string | null; rounds: number; extra_round_cents: number };
  org: { name: string; logo: string | null; city: string | null; email: string | null; whatsapp: string | null; bio: string | null; instagram: string | null; slug: string | null; pix_key: string | null; bank_info: string | null };
  items: { description: string; quantity: number; unit_price_cents: number }[];
};

const br = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("pt-BR");
const wa = (n: string) => { const d = n.replace(/\D/g, ""); return `https://wa.me/${d.length <= 11 ? "55" + d : d}`; };

async function QuoteView({ params }: { params: PageProps<"/o/[token]">["params"] }) {
  const { token } = await params;
  if (!UUID.test(token)) notFound();
  const supabase = await createClient();
  const [{ data }, { data: brand }] = await Promise.all([supabase.rpc("get_quote", { p_token: token }), supabase.rpc("public_brand", { p_kind: "quote", p_key: token })]);
  if (!data) notFound();
  const q = data as unknown as Quote;
  const expired = q.valid_until !== null && q.valid_until < todaySP();
  const subtotal = q.items.reduce((a, i) => a + itemTotal(i), 0);
  const parts = splitTotal(q.total_cents, q.custom_plan?.parts ?? BUILTIN_PARTS[q.payment_plan]);
  const planName = q.custom_plan?.name ?? PLAN_LABEL[q.payment_plan];
  const first = parts[0];
  const cfg = parsePage(toBrand(brand).page).quote;
  const custom = parseSteps(cfg.steps);
  // passos escritos pela produtora; sem eles, os automáticos (com o valor da entrada e as rodadas do projeto)
  const steps = custom.length ? custom.map((s) => ({ Icon: null, ...s })) : [
    { Icon: PenLine, t: "Você aprova", d: "Aqui mesmo, com seu nome. Sem papel." },
    { Icon: Wallet, t: first.due === 0 ? `${first.label}` : "Pagamento", d: first.due === 0 ? `${formatBRL(first.amount)} na aprovação.` : planName },
    { Icon: Clapperboard, t: "Produção", d: "Agenda, equipe e captação organizadas." },
    { Icon: Film, t: "Entrega", d: `${q.project.rounds} rodada${q.project.rounds === 1 ? "" : "s"} de ajustes incluída${q.project.rounds === 1 ? "" : "s"}.` },
  ];

  // cada seção pronta; a ordem (e o que aparece) é a que a produtora escolheu em Configurações › Páginas do cliente
  const sections: Record<string, React.ReactNode> = {
    itens: (
          <section className="flex flex-col gap-3">
            <h2 className="label text-sinal-ink">O que está incluído</h2>
            <ol className="flex flex-col gap-2">
              {q.items.map((i, n) => (
                <li key={n} className="flex items-center gap-4 rounded-[var(--radius-md)] border border-line bg-surface-raised px-4 py-4 break-inside-avoid">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sinal-soft font-mono text-sm text-sinal-ink">{String(n + 1).padStart(2, "0")}</span>
                  <div className="min-w-0 flex-1">
                    <p className="body-strong">{i.description}</p>
                    <p className="small font-mono text-ink-muted">{String(i.quantity).replace(".", ",")} × {formatBRL(i.unit_price_cents)}</p>
                  </div>
                  <b className="shrink-0 font-mono">{formatBRL(itemTotal(i))}</b>
                </li>
              ))}
            </ol>
          </section>
    ),
    observacoes: (
          q.notes && (
            <section className="rounded-[var(--radius-md)] border-l-4 border-sinal bg-surface-raised px-5 py-4">
              <h2 className="label text-ink-muted">Observações</h2>
              <p className="mt-2 whitespace-pre-line">{q.notes}</p>
            </section>
          )
    ),
    como: (
          <section className="flex flex-col gap-3 print:hidden">
            <h2 className="label text-sinal-ink">Como funciona</h2>
            <ol className="flex flex-col gap-2">
              {steps.map(({ Icon, t, d }, n) => (
                <li key={n} className="flex items-center gap-4 rounded-[var(--radius-md)] border border-line bg-surface-raised px-4 py-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sinal-soft font-mono text-sm text-sinal-ink">{Icon ? <Icon size={18} /> : n + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="body-strong">{t}</p>
                    {d && <p className="small text-ink-muted">{d}</p>}
                  </div>
                  {Icon && <span className="font-mono text-xs text-ink-muted">0{n + 1}</span>}
                </li>
              ))}
            </ol>
          </section>
    ),
    sobre: (
          <section className="flex flex-col gap-4 rounded-[var(--radius-lg)] border border-line bg-surface-raised p-5">
            {/* eslint-disable-next-line @next/next/no-img-element -- logo da produtora (Supabase Storage) */}
            {q.org.logo && <img src={q.org.logo} alt="" width={64} height={64} className="size-16 shrink-0 rounded-[18px] object-cover" />}
            <div className="min-w-0 flex-1">
              <p className="body-strong">{q.org.name}{q.org.city && <span className="font-normal text-ink-muted"> · {q.org.city}</span>}</p>
              {q.org.bio && <p className="small mt-1 text-ink-muted">{q.org.bio}</p>}
              <div className="mt-3 flex flex-wrap gap-2 print:hidden">
                {q.org.whatsapp && <a href={wa(q.org.whatsapp)} target="_blank" rel="noreferrer" className="sd-btn sd-btn-secondary sd-btn-sm"><MessageCircle size={14} /> Tirar dúvida no WhatsApp</a>}
                {q.org.slug && <a href={`/p/${q.org.slug}`} target="_blank" className="sd-btn sd-btn-secondary sd-btn-sm"><ExternalLink size={14} /> Ver portfólio</a>}
                {q.org.instagram && <a href={`https://instagram.com/${q.org.instagram}`} target="_blank" rel="noreferrer" className="sd-btn sd-btn-ghost sd-btn-sm">@{q.org.instagram}</a>}
              </div>
              {q.org.email && <p className="small mt-2 hidden print:block">{[q.org.email, q.org.whatsapp].filter(Boolean).join(" · ")}</p>}
            </div>
          </section>
    ),
    valor: (
          <div className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface-raised shadow-[var(--shadow-card)]">
            <div className="bg-sinal p-5" style={{ color: "var(--on-sinal)" }}>
              <p className="label opacity-80">Investimento</p>
              {q.discount_cents > 0 && <p className="small mt-2 font-mono line-through opacity-70">{formatBRL(subtotal)}</p>}
              <p className="sd-hero-value mt-1 !text-[clamp(30px,3vw,40px)] !leading-tight">{formatBRL(q.total_cents)}</p>
              {q.discount_cents > 0 && <p className="small mt-1 font-semibold">Desconto de {formatBRL(q.discount_cents)}</p>}
              <p className="small mt-3 opacity-80">{planName}</p>
            </div>
            <ol className="border-t border-line">
              {parts.map((p, n) => (
                <li key={n} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-b-0">
                  <span className="size-2 shrink-0 rounded-full" style={{ background: n === 0 ? "var(--sinal)" : "var(--line-strong, var(--ink-muted))" }} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{p.label}</p>
                    <p className="small text-ink-muted">{p.due === null && q.project.due_date ? `Na entrega · ${br(q.project.due_date)}` : dueLabel(p.due)}</p>
                  </div>
                  <b className="font-mono text-sm">{formatBRL(p.amount)}</b>
                </li>
              ))}
            </ol>
            {(q.org.pix_key || q.org.bank_info) && (
              <div className="flex flex-col gap-2 border-t border-line px-5 py-4">
                <p className="label text-ink-muted">Dados para pagamento</p>
                {q.org.pix_key && <div className="flex items-center justify-between gap-2"><span className="small min-w-0 break-all">Pix: <b className="font-mono">{q.org.pix_key}</b></span><CopyText text={q.org.pix_key} label="Copiar" className="sd-btn sd-btn-secondary sd-btn-sm shrink-0 print:hidden" /></div>}
                {q.org.bank_info && <p className="small text-ink-muted">{q.org.bank_info}</p>}
              </div>
            )}
            {q.project.extra_round_cents > 0 && <p className="small border-t border-line px-5 py-3 text-ink-muted">Rodada extra de ajuste: {formatBRL(q.project.extra_round_cents)}</p>}
          </div>
    ),
    ...Object.fromEntries(cfg.blocks.map((b, i) => [`bloco${i + 1}`, <TextBlock key={i} {...b} />])),
  };

  return (
    <PublicShell org={q.org.name} logo={q.org.logo} brand={toBrand(brand)}>
      <PublicHero kicker={`Proposta${q.client ? ` para ${q.client}` : ""}`} title={q.project.title} aside={<PrintButton />}>
        <div className="mt-6 flex flex-wrap gap-2 [&>.sd-chip]:cursor-default [&>.sd-chip]:whitespace-normal">
          {q.project.due_date && <span className="sd-chip"><CalendarCheck size={14} /> Entrega prevista {br(q.project.due_date)}</span>}
          <span className="sd-chip"><RefreshCcw size={14} /> {q.project.rounds} rodadas de ajuste</span>
          {q.valid_until && <span className={`sd-chip ${expired ? "text-erro-ink" : ""}`}>Válida até {br(q.valid_until)}</span>}
        </div>
        {cfg.intro && <p className="body-lg mt-6 max-w-2xl whitespace-pre-line">{cfg.intro}</p>}
      </PublicHero>

      {cfg.order.map((k) => <Fragment key={k}>{sections[k]}</Fragment>)}
      {cfg.closing && <p className="max-w-2xl whitespace-pre-line leading-relaxed">{cfg.closing}</p>}

          {q.status === "aprovado" ? (
            <p className="rounded-[var(--radius-md)] bg-croma-soft px-5 py-4 text-croma-ink">✓ Aprovado por {q.approved_by} em {new Date(q.approved_at!).toLocaleDateString("pt-BR")}.</p>
          ) : q.status === "recusado" ? (
            <p className="rounded-[var(--radius-md)] bg-surface-sunken px-5 py-4">Este orçamento foi encerrado.</p>
          ) : expired ? (
            <p className="rounded-[var(--radius-md)] bg-erro-soft px-5 py-4 text-erro-ink">Este orçamento venceu. Fale com {q.org.name} para atualizar.</p>
          ) : (
            <ApproveForm action={approveQuote.bind(null, token)} label="Aprovar orçamento" note="Ao aprovar, as parcelas são geradas e a produção é agendada." />
          )}
    </PublicShell>
  );
}

export default function QuotePage({ params }: PageProps<"/o/[token]">) {
  return <Suspense fallback={<Loader />}><QuoteView params={params} /></Suspense>;
}
