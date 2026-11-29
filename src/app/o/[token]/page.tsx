import { Loader } from "@/components/loader";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { formatBRL } from "@/lib/format";
import { PLAN_LABEL, itemTotal } from "@/lib/quote";
import { PublicShell, UUID } from "@/components/public-shell";
import { ApproveForm } from "@/components/approve-form";
import { PrintButton } from "@/components/print-button";
import { approveQuote } from "./actions";
import { todaySP } from "@/lib/dates";

export const metadata: Metadata = { title: "Orçamento", robots: { index: false, follow: false } };

type Quote = {
  status: string; valid_until: string | null; discount_cents: number; payment_plan: keyof typeof PLAN_LABEL; notes: string | null;
  approved_at: string | null; approved_by: string | null; total_cents: number; client: string | null;
  project: { title: string; due_date: string | null; rounds: number; extra_round_cents: number };
  org: { name: string; logo: string | null; city: string | null; email: string | null; whatsapp: string | null };
  items: { description: string; quantity: number; unit_price_cents: number }[];
};

const br = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("pt-BR");

async function QuoteView({ params }: { params: PageProps<"/o/[token]">["params"] }) {
  const { token } = await params;
  if (!UUID.test(token)) notFound();
  const { data } = await (await createClient()).rpc("get_quote", { p_token: token });
  if (!data) notFound();
  const q = data as unknown as Quote;
  const expired = q.valid_until !== null && q.valid_until < todaySP();

  return (
    <PublicShell org={q.org.name} logo={q.org.logo}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="label uppercase text-ink-muted">Orçamento{q.client ? ` · ${q.client}` : ""}</p>
          <h1 className="title-1 mt-1">{q.project.title}</h1>
          {q.valid_until && <p className="small mt-1 text-ink-muted">Válido até {br(q.valid_until)}</p>}
        </div>
        <PrintButton />
      </div>

      <table className="w-full">
        <thead className="label uppercase text-ink-muted"><tr className="border-b border-line"><th className="py-2 text-left">Item</th><th className="text-right">Qtd</th><th className="text-right">Total</th></tr></thead>
        <tbody>
          {q.items.map((i, n) => (
            <tr key={n} className="border-b border-line"><td className="py-3 pr-4">{i.description}</td><td className="text-right font-mono">{String(i.quantity).replace(".", ",")}</td><td className="text-right font-mono">{formatBRL(itemTotal(i))}</td></tr>
          ))}
        </tbody>
        <tfoot>
          {q.discount_cents > 0 && <tr><td colSpan={2} className="pt-3 text-right text-ink-muted">Desconto</td><td className="pt-3 text-right font-mono">− {formatBRL(q.discount_cents)}</td></tr>}
          <tr><td colSpan={2} className="body-strong py-4 text-right">Total</td><td className="py-4 text-right font-mono text-2xl">{formatBRL(q.total_cents)}</td></tr>
        </tfoot>
      </table>

      <dl className="grid gap-3 sm:grid-cols-2">
        <div><dt className="label uppercase text-ink-muted">Pagamento</dt><dd className="mt-1">{PLAN_LABEL[q.payment_plan]}</dd></div>
        {q.project.due_date && <div><dt className="label uppercase text-ink-muted">Entrega prevista</dt><dd className="mt-1 font-mono">{br(q.project.due_date)}</dd></div>}
        <div><dt className="label uppercase text-ink-muted">Revisões</dt><dd className="mt-1">{q.project.rounds} rodadas incluídas{q.project.extra_round_cents ? `; rodada extra ${formatBRL(q.project.extra_round_cents)}` : ""}</dd></div>
        {(q.org.email || q.org.whatsapp) && <div><dt className="label uppercase text-ink-muted">Contato</dt><dd className="mt-1">{[q.org.email, q.org.whatsapp].filter(Boolean).join(" · ")}</dd></div>}
      </dl>
      {q.notes && <p className="whitespace-pre-line border-l-2 border-sinal pl-3">{q.notes}</p>}

      {q.status === "aprovado" ? (
        <p className="rounded-[var(--radius-md)] bg-croma-soft px-5 py-4 text-croma-ink">Aprovado por {q.approved_by} em {new Date(q.approved_at!).toLocaleDateString("pt-BR")}.</p>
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
