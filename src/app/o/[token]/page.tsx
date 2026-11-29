import { Loader } from "@/components/loader";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CalendarCheck, Clapperboard, ExternalLink, Film, MessageCircle, PenLine, RefreshCcw, Wallet } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatBRL } from "@/lib/format";
import { BUILTIN_PARTS, type CustomPlan, PLAN_LABEL, dueLabel, itemTotal, splitTotal } from "@/lib/quote";
import { PublicShell, UUID } from "@/components/public-shell";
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
  const { data } = await (await createClient()).rpc("get_quote", { p_token: token });
  if (!data) notFound();
  const q = data as unknown as Quote;
  const expired = q.valid_until !== null && q.valid_until < todaySP();
  const subtotal = q.items.reduce((a, i) => a + itemTotal(i), 0);
  const parts = splitTotal(q.total_cents, q.custom_plan?.parts ?? BUILTIN_PARTS[q.payment_plan]);
  const planName = q.custom_plan?.name ?? PLAN_LABEL[q.payment_plan];
  const first = parts[0];
  const steps = [
    { Icon: PenLine, t: "Você aprova", d: "Aqui mesmo, com seu nome. Sem papel." },
    { Icon: Wallet, t: first.due === 0 ? `${first.label}` : "Pagamento", d: first.due === 0 ? `${formatBRL(first.amount)} na aprovação.` : planName },
    { Icon: Clapperboard, t: "Produção", d: "Agenda, equipe e captação organizadas." },
    { Icon: Film, t: "Entrega", d: `${q.project.rounds} rodada${q.project.rounds === 1 ? "" : "s"} de ajustes incluída${q.project.rounds === 1 ? "" : "s"}.` },
  ];

  return (
    <PublicShell org={q.org.name} logo={q.org.logo} wide>
      <section className="sd-hero !block">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <p className="label uppercase text-ink-muted">Proposta{q.client ? ` para ${q.client}` : ""}</p>
          <PrintButton />
        </div>
        <h1 className="mt-3 max-w-3xl text-[clamp(2rem,5vw,3.5rem)] font-extrabold leading-[1.05] tracking-[-0.02em]" style={{ fontStretch: "125%" }}>{q.project.title}</h1>
        <div className="mt-6 flex flex-wrap gap-2 [&>.sd-chip]:cursor-default [&>.sd-chip]:whitespace-normal">
          {q.project.due_date && <span className="sd-chip"><CalendarCheck size={14} /> Entrega prevista {br(q.project.due_date)}</span>}
          <span className="sd-chip"><RefreshCcw size={14} /> {q.project.rounds} rodadas de ajuste</span>
          {q.valid_until && <span className={`sd-chip ${expired ? "text-erro-ink" : ""}`}>Válida até {br(q.valid_until)}</span>}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start print:block">
        <div className="flex min-w-0 flex-col gap-8">
          <section className="flex flex-col gap-3">
            <h2 className="label uppercase text-ink-muted">O que está incluído</h2>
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

          {q.notes && (
            <section className="rounded-[var(--radius-md)] border-l-4 border-sinal bg-surface-raised px-5 py-4">
              <h2 className="label uppercase text-ink-muted">Observações</h2>
              <p className="mt-2 whitespace-pre-line">{q.notes}</p>
            </section>
          )}

          <section className="flex flex-col gap-3 print:hidden">
            <h2 className="label uppercase text-ink-muted">Como funciona</h2>
            <ol className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
              {steps.map(({ Icon, t, d }, n) => (
                <li key={t} className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-line bg-surface-raised p-4">
                  <span className="flex items-center justify-between text-ink-muted"><Icon size={18} className="text-sinal" /><span className="font-mono text-xs">0{n + 1}</span></span>
                  <p className="body-strong">{t}</p>
                  <p className="small text-ink-muted">{d}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="flex flex-col gap-4 rounded-[var(--radius-lg)] border border-line bg-surface-raised p-5 sm:flex-row sm:items-center">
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
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6 print:mt-8">
          <div className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface-raised shadow-[var(--shadow-card)]">
            <div className="p-5">
              <p className="label uppercase text-ink-muted">Investimento</p>
              {q.discount_cents > 0 && <p className="small mt-2 font-mono text-ink-muted line-through">{formatBRL(subtotal)}</p>}
              <p className="sd-hero-value mt-1 !text-[clamp(30px,3vw,40px)] !leading-tight">{formatBRL(q.total_cents)}</p>
              {q.discount_cents > 0 && <p className="small mt-1 text-croma-ink">Desconto de {formatBRL(q.discount_cents)}</p>}
              <p className="small mt-3 text-ink-muted">{planName}</p>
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
                <p className="label uppercase text-ink-muted">Dados para pagamento</p>
                {q.org.pix_key && <div className="flex items-center justify-between gap-2"><span className="small min-w-0 break-all">Pix: <b className="font-mono">{q.org.pix_key}</b></span><CopyText text={q.org.pix_key} label="Copiar" className="sd-btn sd-btn-secondary sd-btn-sm shrink-0 print:hidden" /></div>}
                {q.org.bank_info && <p className="small text-ink-muted">{q.org.bank_info}</p>}
              </div>
            )}
            {q.project.extra_round_cents > 0 && <p className="small border-t border-line px-5 py-3 text-ink-muted">Rodada extra de ajuste: {formatBRL(q.project.extra_round_cents)}</p>}
          </div>

          {q.status === "aprovado" ? (
            <p className="rounded-[var(--radius-md)] bg-croma-soft px-5 py-4 text-croma-ink">✓ Aprovado por {q.approved_by} em {new Date(q.approved_at!).toLocaleDateString("pt-BR")}.</p>
          ) : q.status === "recusado" ? (
            <p className="rounded-[var(--radius-md)] bg-surface-sunken px-5 py-4">Este orçamento foi encerrado.</p>
          ) : expired ? (
            <p className="rounded-[var(--radius-md)] bg-erro-soft px-5 py-4 text-erro-ink">Este orçamento venceu. Fale com {q.org.name} para atualizar.</p>
          ) : (
            <ApproveForm action={approveQuote.bind(null, token)} label="Aprovar orçamento" note="Ao aprovar, as parcelas são geradas e a produção é agendada." />
          )}
        </aside>
      </div>
    </PublicShell>
  );
}

export default function QuotePage({ params }: PageProps<"/o/[token]">) {
  return <Suspense fallback={<Loader />}><QuoteView params={params} /></Suspense>;
}
