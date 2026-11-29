import Link from "next/link";
import { requirePlatformAdmin } from "@/lib/org";
import { Card, PageHeader, Row, Stat } from "@/components/page";
import { AdminTabs } from "@/components/admin-tabs";
import { formatBRL } from "@/lib/format";
import { SUB_STATUS } from "@/lib/billing";

export const metadata = { title: "Admin · SETDESK" };
const recent = (d: string) => Date.now() - Date.parse(d) < 7 * 86_400_000;

// Visão geral do app (não de uma produtora): produtoras, assinaturas, usuários e lista de espera.
export default async function AdminHome() {
  const { supabase } = await requirePlatformAdmin();
  const [{ data: orgs }, { data: users }, { data: waitlist }, { data: plans }] = await Promise.all([
    supabase.rpc("admin_orgs"), supabase.rpc("admin_users"), supabase.rpc("list_waitlist"),
    supabase.from("billing_plans").select("name, price_month_cents, price_year_cents"),
  ]);
  const o = orgs ?? [], u = users ?? [], w = waitlist ?? [];
  const byStatus = Object.keys(SUB_STATUS).map((k) => [k, o.filter((x) => x.status === k).length] as const);
  // receita recorrente estimada (assinaturas ativas, anual dividido por 12)
  const mrr = o.filter((x) => x.status === "ativa").reduce((a, x) => {
    const p = plans?.find((pl) => pl.name === x.plan);
    return a + (x.cycle === "anual" ? Math.round((p?.price_year_cents ?? 0) / 12) : p?.price_month_cents ?? 0);
  }, 0);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Admin" kicker="SETDESK" />
      <AdminTabs />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Produtoras" value={String(o.length)} />
        <Stat label="Usuários" value={String(u.length)} />
        <Stat label="Receita mensal (MRR)" value={formatBRL(mrr)} tone={mrr ? "ok" : undefined} />
        <Stat label="Lista de espera" value={String(w.length)} tone={w.some((x) => recent(x.created_at)) ? "ok" : undefined} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Assinaturas por situação" aside={<Link href="/admin/assinaturas" className="small text-ink-muted hover:text-ink">Ver todas</Link>}>
          {byStatus.map(([k, n]) => (
            <Row key={k}><span className="flex-1">{SUB_STATUS[k as keyof typeof SUB_STATUS]}</span><b className="font-mono">{n}</b></Row>
          ))}
        </Card>
        <Card title="Últimos 7 dias">
          <Row><span className="flex-1">Novas produtoras</span><b className="font-mono">{o.filter((x) => recent(x.created_at)).length}</b></Row>
          <Row><span className="flex-1">Novos usuários</span><b className="font-mono">{u.filter((x) => recent(x.created_at)).length}</b></Row>
          <Row><span className="flex-1">Inscritos na lista de espera</span><b className="font-mono">{w.filter((x) => recent(x.created_at)).length}</b></Row>
          <Row><span className="flex-1">Usuários que entraram</span><b className="font-mono">{u.filter((x) => x.last_sign_in_at && recent(x.last_sign_in_at)).length}</b></Row>
        </Card>
      </div>
    </div>
  );
}
