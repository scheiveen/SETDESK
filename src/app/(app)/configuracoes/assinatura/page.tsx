import { Check, ExternalLink } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { Card, PageHeader, Stat } from "@/components/page";
import { StateForm } from "@/components/state-form";
import { formatBRL } from "@/lib/format";
import { SUB_STATUS, trialDaysLeft, yearlySavings } from "@/lib/billing";
import { choosePlan } from "../../billing-actions";

const INCLUDED = ["Projetos e clientes ilimitados", "Orçamento, contrato e entrega", "Cobrança com baixa automática", "Agenda, equipe e equipamento", "Freelas não contam como usuário"];

export default async function SubscriptionSettings() {
  const { supabase, org } = await requireOrg();
  const billing = !!process.env.ASAAS_PLATFORM_KEY;
  const [{ data: sub }, { data: plans }, { count: people }, { data: isAdmin }, { data: legal }] = await Promise.all([
    supabase.from("subscriptions").select("plan_id, cycle, status, trial_ends_at, current_period_end, pay_url, asaas_subscription_id").eq("org_id", org.id).maybeSingle(),
    supabase.from("billing_plans").select("id, name, seats, price_month_cents, price_year_cents").eq("active", true).order("position"),
    supabase.from("memberships").select("user_id", { count: "exact", head: true }).eq("org_id", org.id),
    supabase.rpc("is_admin", { org: org.id }),
    supabase.from("organizations").select("document").eq("id", org.id).single(),
  ]);
  const current = plans?.find((p) => p.id === sub?.plan_id);
  const days = sub ? trialDaysLeft(sub.trial_ends_at) : 0;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Assinatura" crumbs={[{ href: "/configuracoes", label: "Configurações" }]} />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Situação" value={sub ? SUB_STATUS[sub.status] : "—"} tone={sub?.status === "ativa" ? "ok" : sub?.status === "atrasada" ? "bad" : "warn"} />
        <Stat label={sub?.status === "teste" ? "Teste termina em" : "Plano"} value={sub?.status === "teste" ? `${days} dia${days === 1 ? "" : "s"}` : current?.name ?? "—"} tone={sub?.status === "teste" && days <= 3 ? "bad" : undefined} />
        <Stat label="Pessoas usando" value={`${people ?? 0} de ${current?.seats ?? "—"}`} tone={current && (people ?? 0) >= current.seats ? "warn" : undefined} />
      </div>

      {sub?.pay_url && sub.status !== "ativa" && sub.status !== "cancelada" && (
        <div className="flex flex-wrap items-center gap-3 rounded-[var(--radius-md)] border border-line bg-surface-raised p-4">
          <p className="min-w-0 flex-1 small">{sub.status === "atrasada" ? "Sua assinatura tem uma cobrança vencida." : "A cobrança da sua assinatura já está disponível. Pague por Pix, boleto ou cartão."}</p>
          <a href={sub.pay_url} target="_blank" rel="noreferrer" className="sd-btn sd-btn-primary sd-btn-sm"><ExternalLink size={14} /> Pagar agora</a>
        </div>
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
              const save = yearlySavings(p.price_month_cents, p.price_year_cents);
              return (
                <label key={p.id} className="flex cursor-pointer flex-col gap-3 rounded-[var(--radius-lg)] border border-line bg-surface-raised p-5 has-[:checked]:border-[var(--accent)] has-[:checked]:shadow-[0_0_0_1px_var(--accent)]">
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-xl font-bold">{p.name}</span>
                    <input type="radio" name="plan" value={p.id} defaultChecked={p.id === sub?.plan_id} disabled={!isAdmin || (people ?? 0) > p.seats} className="size-4 accent-[var(--sinal)]" />
                  </span>
                  <span className="label uppercase text-ink-muted">{p.seats === 1 ? "1 pessoa" : `Até ${p.seats} pessoas`}</span>
                  <span className="font-mono text-2xl font-semibold">{p.price_month_cents ? <>{formatBRL(p.price_month_cents)}<span className="text-sm text-ink-muted">/mês</span></> : <span className="text-base text-ink-muted">Preço a definir</span>}</span>
                  {p.price_year_cents ? <span className="small text-ink-muted">ou {formatBRL(p.price_year_cents)}/ano{save ? ` · economize ${formatBRL(save)}` : ""}</span> : null}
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
            <button className="sd-btn sd-btn-primary self-start">{billing ? (sub?.asaas_subscription_id ? "Mudar plano" : "Assinar este plano") : "Escolher este plano"}</button>
          ) : (
            <p className="small text-ink-muted">Só o dono ou um admin da produtora muda o plano.</p>
          )}
          <p className="small text-ink-muted">{billing
            ? "Cobrança pelo Asaas, por Pix, boleto ou cartão. No teste grátis, a primeira cobrança vence quando o teste acaba."
            : "O pagamento (Pix, boleto ou cartão) pelo Asaas será liberado em breve. Até lá, você usa tudo no teste grátis."}</p>
        </StateForm>
      </Card>

    </div>
  );
}
