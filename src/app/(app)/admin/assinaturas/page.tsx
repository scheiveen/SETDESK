import { requirePlatformAdmin } from "@/lib/org";
import { Card, Empty, Field, PageHeader, Row } from "@/components/page";
import { StateForm } from "@/components/state-form";
import { AdminTabs } from "@/components/admin-tabs";
import { SUB_STATUS, trialDaysLeft } from "@/lib/billing";
import { connectPlatformWebhook, savePlanPrices } from "../../billing-actions";

export const metadata = { title: "Assinaturas · Admin" };
const TAG = { teste: "sd-tag-revisao", ativa: "sd-tag-aprovado", atrasada: "sd-tag-atrasado", cancelada: "" } as const;

export default async function SubscriptionsAdmin() {
  const { supabase } = await requirePlatformAdmin();
  const [{ data: orgs }, { data: plans }] = await Promise.all([
    supabase.rpc("admin_orgs"),
    supabase.from("billing_plans").select("id, name, seats, price_month_cents, price_year_cents").order("position"),
  ]);
  const reais = (c: number | null) => (c ? (c / 100).toFixed(2).replace(".", ",") : "");
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Admin" kicker="SETDESK" />
      <AdminTabs />
      <Card title={`Produtoras e assinaturas (${orgs?.length ?? 0})`}>
        {orgs?.length ? orgs.map((o) => (
          <Row key={o.id} className="flex-wrap">
            <div className="min-w-0 flex-1">
              <p className="body-strong truncate">{o.name}</p>
              <p className="small text-ink-muted">{o.owner_email ?? "sem dono"} · {o.people} pessoa{o.people === 1 ? "" : "s"} · {o.projects} projeto{o.projects === 1 ? "" : "s"}</p>
            </div>
            <span className="small text-ink-muted">{o.plan ?? "—"} · {o.cycle ?? "—"}</span>
            {o.status && <span className={`sd-tag ${TAG[o.status]}`}>{o.status === "teste" && o.trial_ends_at ? `Teste · ${trialDaysLeft(o.trial_ends_at)} dias` : SUB_STATUS[o.status]}</span>}
          </Row>
        )) : <Empty title="Nenhuma produtora" />}
      </Card>
      <Card title="Cobrança pelo Asaas">
        <StateForm action={connectPlatformWebhook}>
          <p className="small text-ink-muted">{process.env.ASAAS_PLATFORM_KEY
            ? `Chave da conta Asaas do SETDESK configurada (${process.env.ASAAS_PLATFORM_ENV === "production" ? "produção" : "sandbox"}). Conecte o webhook para as assinaturas mudarem sozinhas quando o pagamento cair.`
            : "Falta a chave ASAAS_PLATFORM_KEY no servidor. Sem ela, escolher um plano só registra a escolha."}</p>
          <button className="sd-btn sd-btn-secondary self-start" disabled={!process.env.ASAAS_PLATFORM_KEY}>Conectar webhook</button>
        </StateForm>
      </Card>
      <Card title="Preços dos planos">
        <StateForm action={savePlanPrices}>
          <div className="grid gap-4 lg:grid-cols-3">
            {(plans ?? []).map((p) => (
              <div key={p.id} className="flex flex-col gap-3">
                <input type="hidden" name="id" value={p.id} />
                <p className="body-strong">{p.name} · {p.seats === 1 ? "1 pessoa" : `até ${p.seats}`}</p>
                <Field label="Mensal (R$)"><input name={`month_${p.id}`} inputMode="decimal" defaultValue={reais(p.price_month_cents)} placeholder="Ex.: 89,00" className="sd-field-input" /></Field>
                <Field label="Anual (R$)"><input name={`year_${p.id}`} inputMode="decimal" defaultValue={reais(p.price_year_cents)} placeholder="Ex.: 890,00" className="sd-field-input" /></Field>
              </div>
            ))}
          </div>
          <p className="small text-ink-muted">Vazio = &quot;Preço a definir&quot;. Os preços aparecem para as produtoras em Configurações → Assinatura.</p>
          <button className="sd-btn sd-btn-secondary self-start">Salvar preços</button>
        </StateForm>
      </Card>
    </div>
  );
}
