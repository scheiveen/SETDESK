import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Check, CircleCheck, Lock } from "lucide-react";
import { Checkout } from "@/components/checkout";
import { openSubscriptionPayment, platformAsaas } from "@/lib/asaas";
import { requireOrg } from "@/lib/org";
import { formatBRL } from "@/lib/format";
import { FOUNDER_OFF, INCLUDED, founderPrice } from "@/lib/billing";

export const metadata: Metadata = { title: "Pagamento · SETDESK" };

const fmtDate = (iso: string) => new Date(iso.slice(0, 10) + "T12:00:00").toLocaleDateString("pt-BR");
const BACK = "/configuracoes/assinatura";

// Página de pagamento da assinatura em tela cheia, fora do app: resumo escuro à esquerda, pagamento claro à direita.
export default async function PaySubscription() {
  const { supabase, org, user } = await requireOrg();
  const [{ data: sub }, { data: isAdmin }, { data: legal }, { data: founder }] = await Promise.all([
    supabase.from("subscriptions").select("plan_id, cycle, status, current_period_end, asaas_subscription_id").eq("org_id", org.id).maybeSingle(),
    supabase.rpc("is_admin", { org: org.id }),
    supabase.from("organizations").select("document").eq("id", org.id).single(),
    supabase.rpc("org_is_founder", { p_org: org.id }),
  ]);
  if (!sub?.asaas_subscription_id || !isAdmin) redirect(BACK);
  const { data: plan } = await supabase.from("billing_plans").select("name, seats, price_month_cents, price_year_cents").eq("id", sub.plan_id).single();
  const yearly = sub.cycle === "anual";

  if (sub.status === "ativa") {
    return (
      <main data-theme="papel" className="grid min-h-dvh place-items-center bg-surface p-6 text-ink">
        <section className="sd-confirm flex max-w-md flex-col items-center gap-4 text-center">
          <CircleCheck size={64} strokeWidth={1.5} className="text-croma-ink" />
          <h1 className="text-3xl font-bold">Pagamento confirmado</h1>
          <p className="text-ink-muted">Plano <b className="text-ink">{plan?.name}</b> ({sub.cycle}) ativo{sub.current_period_end ? <> até <span className="font-mono text-ink">{fmtDate(sub.current_period_end)}</span></> : null}. O recibo chega no seu e-mail.</p>
          <Link href="/painel" className="sd-btn sd-btn-primary mt-2">Ir para o painel</Link>
        </section>
      </main>
    );
  }

  const pay = platformAsaas();
  const open = pay ? await openSubscriptionPayment(pay.call, sub.asaas_subscription_id, org.id).catch(() => null) : null;
  const pix = pay && open ? await pay.call<{ encodedImage?: string; payload?: string }>(`/payments/${open.id}/pixQrCode`).catch(() => null) : null;
  const list = (yearly ? plan?.price_year_cents : plan?.price_month_cents) ?? 0;
  const total = open ? Math.round(open.value * 100) : founder ? founderPrice(list) : list;

  return (
    <main className="sd-pay">
      <section data-theme="ilha" className="sd-pay-sum">
        <div className="sd-pay-in">
          <Link href={BACK} className="inline-flex items-center gap-3 self-start text-ink-muted hover:text-ink">
            <ArrowLeft size={18} />
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
            <img src="/brand/setdesk-logo-horizontal-negativo.svg" alt="SETDESK" width={116} height={14} />
          </Link>

          <div>
            <p className="text-ink-muted">Assinar plano {plan?.name}</p>
            <p className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-5xl font-semibold tracking-tight">{formatBRL(total)}</span>
              <span className="text-ink-muted">por {yearly ? "ano" : "mês"}</span>
            </p>
            {yearly && <p className="small mt-2 text-ink-muted">equivale a <span className="font-mono">{formatBRL(Math.round(total / 12))}</span>/mês</p>}
          </div>

          <dl className="flex flex-col gap-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt><span className="body-strong block">SETDESK {plan?.name}</span><span className="text-ink-muted">{plan?.seats === 1 ? "1 pessoa" : `Até ${plan?.seats} pessoas`} · cobrança {yearly ? "anual" : "mensal"}</span></dt>
              <dd className="font-mono">{formatBRL(list)}</dd>
            </div>
            {list > total && <div className="flex justify-between gap-4 text-croma-ink"><dt>{founder ? `Preço de fundador (−${FOUNDER_OFF}%)` : "Desconto"}</dt><dd className="font-mono">−{formatBRL(list - total)}</dd></div>}
            <div className="flex justify-between gap-4 border-t border-line pt-4"><dt className="text-ink-muted">Subtotal</dt><dd className="font-mono">{formatBRL(total)}</dd></div>
            <div className="flex items-baseline justify-between gap-4 border-t border-line pt-4">
              <dt className="body-strong">Total{open ? <span className="font-normal text-ink-muted"> · vence {fmtDate(open.dueDate)}</span> : null}</dt>
              <dd className="font-mono text-lg font-semibold">{formatBRL(total)}</dd>
            </div>
          </dl>

          <ul className="hidden flex-col gap-2 lg:flex">
            {INCLUDED.map((i) => <li key={i} className="small flex items-center gap-2 text-ink-muted"><Check size={14} className="text-croma-ink" /> {i}</li>)}
          </ul>

          <p className="small mt-auto hidden items-center gap-3 text-ink-muted lg:flex">
            <span className="inline-flex items-center gap-1.5"><Lock size={13} /> Processado pelo Asaas</span>
            <span aria-hidden>·</span><Link href="/termos" className="hover:text-ink">Termos</Link>
            <Link href="/privacidade" className="hover:text-ink">Privacidade</Link>
          </p>
        </div>
      </section>

      <section data-theme="papel" className="sd-pay-form">
        <div className="sd-pay-in">
          {open ? (
            <Checkout
              amount={formatBRL(total)}
              invoiceUrl={open.invoiceUrl}
              pix={pix?.encodedImage && pix.payload ? { image: pix.encodedImage, payload: pix.payload } : null}
              defaults={{ doc: legal?.document ?? "", email: user.email ?? "" }}
            />
          ) : (
            <div className="flex flex-col items-start gap-3">
              <h1 className="text-xl font-bold">Nenhuma cobrança em aberto</h1>
              <p className="text-ink-muted">Se você acabou de pagar, a confirmação do Asaas pode levar alguns instantes.</p>
              <Link href="/pagar" className="sd-btn sd-btn-secondary">Atualizar</Link>
            </div>
          )}
          <p className="small flex items-center gap-3 text-ink-muted lg:hidden">
            <span className="inline-flex items-center gap-1.5"><Lock size={13} /> Processado pelo Asaas</span>
            <span aria-hidden>·</span><Link href="/termos">Termos</Link><Link href="/privacidade">Privacidade</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
