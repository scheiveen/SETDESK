import { SubmitButton } from "@/components/submit-button";
import { Trash2 } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { Card, Field, PageHeader, Row } from "@/components/page";
import { StateForm } from "@/components/state-form";
import { PlanBuilder } from "@/components/plan-builder";
import { BUILTIN_PARTS, PLAN_LABEL, planSummary, type PlanPart } from "@/lib/quote";
import { deletePaymentPlan, savePaymentPlan } from "../../orcamento-actions";
import { saveBillingReminders } from "../../config-actions";

export default async function PaymentSettings() {
  const { supabase, org } = await requireOrg();
  const [{ data: plans }, { data: o }] = await Promise.all([
    supabase.from("payment_plans").select("id, name, parts").eq("org_id", org.id).order("created_at"),
    supabase.from("organizations").select("billing_reminders").eq("id", org.id).single(),
  ]);
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Formas de pagamento" crumbs={[{ href: "/configuracoes", label: "Configurações" }]} />
      <Card title="Nova forma">
        <StateForm action={savePaymentPlan}>
          <Field label="Nome" hint="Como aparece para o cliente. Ex.: 40% sinal + 2x no cartão">
            <input name="name" required maxLength={80} className="sd-field-input" />
          </Field>
          <PlanBuilder />
          <p className="small text-ink-muted">Quando o cliente aprova o orçamento, cada parcela vira uma cobrança no Financeiro com o vencimento escolhido. &quot;Na entrega&quot; usa a data de entrega do projeto.</p>
          <SubmitButton className="sd-btn sd-btn-primary self-start">Criar forma de pagamento</SubmitButton>
        </StateForm>
      </Card>
      <Card title="Suas formas">
        {(plans ?? []).map((p) => (
          <Row key={p.id}>
            <div className="min-w-0 flex-1">
              <p className="body-strong">{p.name}</p>
              <p className="small text-ink-muted">{planSummary(p.parts as PlanPart[])}</p>
            </div>
            <form action={deletePaymentPlan.bind(null, p.id)}>
              <button className="sd-icon-btn" aria-label={`Apagar ${p.name}`} title="Apagar (orçamentos já feitos não mudam)"><Trash2 size={16} /></button>
            </form>
          </Row>
        ))}
        {Object.entries(PLAN_LABEL).map(([k, v]) => (
          <Row key={k}>
            <div className="min-w-0 flex-1">
              <p className="body-strong">{v}</p>
              <p className="small text-ink-muted">{planSummary(BUILTIN_PARTS[k as keyof typeof PLAN_LABEL])}</p>
            </div>
            <span className="label text-ink-muted">Padrão</span>
          </Row>
        ))}
      </Card>
      <Card title="Lembretes de cobrança">
        <StateForm action={saveBillingReminders}>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="billing_reminders" defaultChecked={o?.billing_reminders ?? true} className="size-4 accent-[var(--sinal)]" />
            Enviar lembrete por e-mail ao cliente 2 dias antes, no dia e 3 dias depois do vencimento
          </label>
          <p className="small text-ink-muted">Vale para cada parcela em aberto (sinal, saldo, parcelas) de clientes com e-mail. O e-mail leva o link de pagamento do Asaas ou, sem ele, a sua chave Pix. Parcela paga não recebe. Para lembrar pelo WhatsApp, use o botão em cada parcela no Financeiro.</p>
          <SubmitButton className="sd-btn sd-btn-secondary self-start">Salvar</SubmitButton>
        </StateForm>
      </Card>
    </div>
  );
}
