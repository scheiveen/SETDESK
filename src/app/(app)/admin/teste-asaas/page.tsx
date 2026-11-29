import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { requirePlatformAdmin } from "@/lib/org";
import { Card, PageHeader, Stat } from "@/components/page";
import { StateForm } from "@/components/state-form";
import { AdminTabs } from "@/components/admin-tabs";
import { SUB_STATUS } from "@/lib/billing";
import { sandboxPay, sandboxReset } from "../../billing-actions";

export const metadata = { title: "Teste do Asaas · Admin" };
const br = (d: string | null) => (d ? new Date(d).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "—");

// Roteiro para testar a cobrança das assinaturas no sandbox do Asaas com a sua própria produtora.
export default async function AsaasTest() {
  const { supabase, org } = await requirePlatformAdmin();
  const { data: sub } = await supabase.from("subscriptions")
    .select("status, plan_id, cycle, trial_ends_at, current_period_end, pay_url, asaas_subscription_id").eq("org_id", org.id).single();
  const sandbox = !!process.env.ASAAS_PLATFORM_KEY && process.env.ASAAS_PLATFORM_ENV !== "production";
  const steps = [
    <>Vá em <Link href="/configuracoes/assinatura" className="underline">Configurações → Assinatura</Link>, escolha um plano e clique em <b>Assinar este plano</b>.</>,
    <>Volte aqui: a cobrança aparece abaixo com o link da fatura do sandbox (abra para ver o que o cliente vê).</>,
    <>Clique em <b>Marcar como paga</b>. Em alguns segundos o Asaas avisa o SETDESK e a situação vira <b>Ativa</b> (atualize a página).</>,
    <>No fim, clique em <b>Zerar teste</b> para apagar tudo no sandbox e voltar {org.name} ao teste grátis.</>,
  ];

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Admin" kicker="SETDESK" />
      <AdminTabs />
      {!sandbox ? (
        <Card title="Teste do Asaas"><p className="p-5 small text-ink-muted">Esta página só funciona com a chave do sandbox do Asaas configurada.</p></Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Situação" value={sub ? SUB_STATUS[sub.status] : "—"} tone={sub?.status === "ativa" ? "ok" : sub?.status === "atrasada" ? "bad" : "warn"} />
            <Stat label="Plano" value={sub ? `${sub.plan_id} · ${sub.cycle}` : "—"} />
            <Stat label={sub?.status === "ativa" ? "Pago até" : "Teste até"} value={br(sub?.status === "ativa" ? sub.current_period_end : sub?.trial_ends_at ?? null)} />
          </div>
          <Card title={`Roteiro · ${org.name} no sandbox`}>
            <ol className="flex flex-col gap-3 p-5">
              {steps.map((s, i) => <li key={i} className="flex gap-3 small"><span className="font-mono text-ink-muted">0{i + 1}</span><span>{s}</span></li>)}
            </ol>
            <div className="flex flex-wrap items-center gap-3 border-t border-line p-5">
              <span className="small min-w-0 flex-1 text-ink-muted">{sub?.asaas_subscription_id ? <>Assinatura no Asaas: <b className="font-mono">{sub.asaas_subscription_id}</b></> : "Nenhuma assinatura criada ainda."}</span>
              {sub?.pay_url && <a href={sub.pay_url} target="_blank" rel="noreferrer" className="sd-btn sd-btn-secondary sd-btn-sm"><ExternalLink size={14} /> Abrir fatura</a>}
            </div>
            <div className="grid gap-0 border-t border-line sm:grid-cols-2">
              <StateForm action={sandboxPay}><button className="sd-btn sd-btn-primary self-start" disabled={!sub?.asaas_subscription_id}>Marcar como paga</button></StateForm>
              <StateForm action={sandboxReset}><button className="sd-btn sd-btn-secondary self-start">Zerar teste</button></StateForm>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
