import { SubmitButton } from "@/components/submit-button";
import { Suspense } from "react";
import { Check } from "lucide-react";
import { Checkout } from "@/components/checkout";
import { openSubscriptionPayment, platformAsaas } from "@/lib/asaas";
import { requireOrg } from "@/lib/org";
import { Card, PageHeader, Stat } from "@/components/page";
import { StateForm } from "@/components/state-form";
import { formatBRL } from "@/lib/format";
import { FOUNDER_OFF, SUB_STATUS, founderPrice, isBlocked, trialDaysLeft, yearlySavings } from "@/lib/billing";
import { choosePlan } from "../../billing-actions";

const INCLUDED = ["Projetos e clientes ilimitados", "Orçamento, contrato e entrega", "Cobrança com baixa automática", "Agenda, equipe e equipamento", "Freelas não contam como usuário"];

export default async function SubscriptionSettings() {
  const { supabase, org, user } = await requireOrg();
  const billing = !!process.env.ASAAS_PLATFORM_KEY;
  const [{ data: sub }, { data: plans }, { count: people }, { data: isAdmin }, { data: legal }, { data: founder }] = await Promise.all([
    supabase.from("subscriptions").select("plan_id, cycle, status, trial_ends_at, current_period_end, pay_url, asaas_subscription_id").eq("org_id", org.id).maybeSingle(),
    supabase.from("billing_plans").select("id, name, seats, price_month_cents, price_year_cents").eq("active", true).order("position"),
    supabase.from("memberships").select("user_id", { count: "exact", head: true }).eq("org_id", org.id),
    supabase.rpc("is_admin", { org: org.id }),
    supabase.from("organizations").select("document").eq("id", org.id).single(),
    supabase.rpc("org_is_founder", { p_org: org.id }),
  ]);
  const blocked = sub ? isBlocked(sub) : false;
  const price = (c: number) => (founder ? founderPrice(c) : c);
  const current = plans?.find((p) => p.id === sub?.plan_id);
  const days = sub ? trialDaysLeft(sub.trial_ends_at) : 0;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Assinatura" crumbs={[{ href: "/configuracoes", label: "Configurações" }]} />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Situação" value={sub ? SUB_STATUS[sub.status] : "—"} tone={sub?.status === "ativa" ? "ok" : sub?.status === "atrasada" ? "bad" : "warn"} />
        <Stat label={sub?.status === "teste" ? "Teste termina em" : "Plano"} value={sub?.status === "teste" ? (blocked ? "Terminou" : `${days} dia${days === 1 ? "" : "s"}`) : current?.name ?? "—"} tone={sub?.status === "teste" && days <= 3 ? "bad" : undefined} />
        <Stat label="Pessoas usando" value={`${people ?? 0} de ${current?.seats ?? "—"}`} tone={current && (people ?? 0) >= current.seats ? "warn" : undefined} />
      </div>

      {blocked && (
        <div role="alert" className="rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--erro)_40%,var(--line))] bg-erro-soft p-4 text-erro-ink">
          <p className="body-strong">{sub?.status === "teste" ? "Seu teste grátis terminou." : sub?.status === "cancelada" ? "Sua assinatura foi cancelada." : "O pagamento da assinatura está atrasado."}</p>
          <p className="small mt-1">Seus dados estão guardados. Para voltar a usar o SETDESK, {sub?.pay_url && sub.status !== "cancelada" ? "pague a cobrança em aberto" : "escolha um plano abaixo e pague a primeira cobrança"}. O acesso volta assim que o pagamento for confirmado.</p>
        </div>
      )}

      {founder && (
        <p className="rounded-[var(--radius-md)] bg-sinal-soft px-4 py-3 small text-sinal-ink">
          <b>Preço de fundador:</b> por ter entrado na lista de espera, você paga {FOUNDER_OFF}% a menos enquanto a assinatura estiver ativa.
        </p>
      )}

      <Card title="Planos">
        <StateForm action={choosePlan}>
          <fieldset className="flex flex-wrap gap-2">
            <legend className="sd-field-label mb-2">Cobrança</legend>
            {(["mensal", "anual"] as const).map((c) => (
              <label key={c} className="sd-chip cursor-pointer has-[:checked]:border-[var(--accent)] has-[:checked]:text-ink">
                <input type="radio" name="cycle" value={c} defaultChecked={(sub?.cycle ?? "mensal") === c} className="sr-only" /> {c === "mensal" ? "Mensal" : "Anual (com desconto)"}
              </label>
            ))}
          </fieldset>
          <div className="grid gap-4 lg:grid-cols-3">
            {(plans ?? []).map((p) => {
              const month = p.price_month_cents && price(p.price_month_cents), year = p.price_year_cents && price(p.price_year_cents);
              const save = yearlySavings(month, year);
              return (
                <label key={p.id} className="flex cursor-pointer flex-col gap-3 rounded-[var(--radius-lg)] border border-line bg-surface-raised p-5 has-[:checked]:border-[var(--accent)] has-[:checked]:shadow-[0_0_0_1px_var(--accent)]">
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-xl font-bold">{p.name}</span>
                    <input type="radio" name="plan" value={p.id} defaultChecked={p.id === sub?.plan_id} disabled={!isAdmin || (people ?? 0) > p.seats} className="size-4 accent-[var(--sinal)]" />
                  </span>
                  <span className="label text-ink-muted">{p.seats === 1 ? "1 pessoa" : `Até ${p.seats} pessoas`}</span>
                  <span className="sd-cyc-m font-mono text-2xl font-semibold">{month ? <>{founder && <s className="mr-2 text-base text-ink-muted">{formatBRL(p.price_month_cents!)}</s>}{formatBRL(month)}<span className="text-sm text-ink-muted">/mês</span></> : <span className="text-base text-ink-muted">Preço a definir</span>}</span>
                  {year ? <span className="sd-cyc-m small text-ink-muted">ou {formatBRL(year)}/ano{save ? ` · economize ${formatBRL(save)}` : ""}</span> : null}
                  {year ? <span className="sd-cyc-a font-mono text-2xl font-semibold">{founder && p.price_year_cents && <s className="mr-2 text-base text-ink-muted">{formatBRL(p.price_year_cents)}</s>}{formatBRL(year)}<span className="text-sm text-ink-muted">/ano</span></span> : <span className="sd-cyc-a text-base text-ink-muted">Sem opção anual</span>}
                  {year ? <span className="sd-cyc-a small text-ink-muted">equivale a {formatBRL(Math.round(year / 12))}/mês{save ? <> · <b className="text-croma-ink">economize {formatBRL(save)}</b></> : ""}</span> : null}
                  {(people ?? 0) > p.seats && <span className="small text-erro-ink">Sua produtora tem {people} pessoas</span>}
                  <ul className="flex flex-col gap-1.5 border-t border-line pt-3">
                    {INCLUDED.map((i) => <li key={i} className="small flex items-center gap-2"><Check size={14} className="text-croma-ink" /> {i}</li>)}
                  </ul>
                </label>
              );
            })}
          </div>
          {billing && isAdmin && !legal?.document && (
            <label className="sd-field max-w-xs">
              <span className="sd-field-label">CPF ou CNPJ da produtora</span>
              <input name="document" inputMode="numeric" required placeholder="Para emitir a cobrança" className="sd-field-input" />
            </label>
          )}
          {isAdmin ? (
            <SubmitButton className="sd-btn sd-btn-primary self-start">{billing ? (sub?.asaas_subscription_id ? "Mudar plano" : "Assinar este plano") : "Escolher este plano"}</SubmitButton>
          ) : (
            <p className="small text-ink-muted">Só o dono ou um admin da produtora muda o plano.</p>
          )}
          <p className="small text-ink-muted">{billing
            ? "Cobrança pelo Asaas, por Pix, boleto ou cartão. No teste grátis, a primeira cobrança vence quando o teste acaba."
            : "O pagamento (Pix, boleto ou cartão) pelo Asaas será liberado em breve. Até lá, você usa tudo no teste grátis."}</p>
        </StateForm>
      </Card>

      {isAdmin && sub?.asaas_subscription_id && sub.status !== "ativa" && sub.status !== "cancelada" && (
        <Suspense fallback={<div className="h-64 animate-pulse rounded-[var(--radius-lg)] border border-line bg-surface-raised" />}>
          <CheckoutSection subscriptionId={sub.asaas_subscription_id} orgId={org.id} defaults={{ doc: legal?.document ?? "", email: user.email ?? "" }} />
        </Suspense>
      )}

    </div>
  );
}

// Busca a cobrança em aberto e o QR do Pix no Asaas (em streaming, sem segurar o resto da página).
async function CheckoutSection({ subscriptionId, orgId, defaults }: { subscriptionId: string; orgId: string; defaults: { doc: string; email: string } }) {
  const pay = platformAsaas();
  if (!pay) return null;
  const open = await openSubscriptionPayment(pay.call, subscriptionId, orgId).catch(() => null);
  if (!open) return null;
  const pix = await pay.call<{ encodedImage?: string; payload?: string }>(`/payments/${open.id}/pixQrCode`).catch(() => null);
  return (
    <Checkout
      amount={formatBRL(Math.round(open.value * 100))}
      due={new Date(open.dueDate + "T12:00:00").toLocaleDateString("pt-BR")}
      invoiceUrl={open.invoiceUrl}
      pix={pix?.encodedImage && pix.payload ? { image: pix.encodedImage, payload: pix.payload } : null}
      defaults={defaults}
    />
  );
}
