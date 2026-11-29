import Link from "next/link";
import { Download } from "lucide-react";
import { requirePlatformAdmin } from "@/lib/org";
import { Card, Empty, PageHeader, Row, Stat } from "@/components/page";
import { CopyText } from "@/components/copy-link";
import { AdminTabs } from "@/components/admin-tabs";

export const metadata = { title: "Lista de espera · Admin" };

export default async function WaitlistAdmin() {
  const { supabase } = await requirePlatformAdmin();
  const { data: rows } = await supabase.rpc("list_waitlist");
  const list = rows ?? [];
  const since = (days: number) => list.filter((r) => Date.now() - Date.parse(r.created_at) < days * 86_400_000).length;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Admin" kicker="SETDESK" actions={
        <>
          <CopyText text={list.map((r) => r.email).join(", ")} label="Copiar e-mails" />
          <a href="/admin/lista.csv" className="sd-btn sd-btn-primary"><Download size={16} /> Baixar CSV</a>
        </>
      } />
      <AdminTabs />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Inscritos" value={String(list.length)} />
        <Stat label="Últimos 7 dias" value={String(since(7))} tone="ok" />
        <Stat label="Com empresa" value={String(list.filter((r) => r.company).length)} />
      </div>
      <Card title={`Inscritos (${list.length})`}>
        {list.length ? list.map((r) => (
          <Row key={r.id}>
            <div className="min-w-0 flex-1">
              <p className="body-strong truncate">{r.name}{r.company ? <span className="font-normal text-ink-muted"> · {r.company}</span> : null}</p>
              <a href={`mailto:${r.email}`} className="small text-ink-muted hover:text-ink">{r.email}</a>
            </div>
            <span className="small text-ink-muted">{new Date(r.created_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" })}</span>
          </Row>
        )) : <Empty title="Ninguém na lista ainda">Divulgue a página <Link href="/" className="underline">setdesk.vercel.app</Link>.</Empty>}
      </Card>
    </div>
  );
}
