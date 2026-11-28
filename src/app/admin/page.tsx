import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Download } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, Empty, PageHeader, Row, Stat } from "@/components/page";
import { Loader } from "@/components/loader";
import { CopyText } from "@/components/copy-link";

export const metadata = { title: "Admin · SETDESK" };

// Painel do dono do SETDESK: quem entrou na lista de espera. Só e-mails em platform_admins veem.
async function WaitlistAdmin() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");
  const { data: admin } = await supabase.rpc("is_platform_admin");
  if (!admin) redirect("/painel");
  const { data: rows } = await supabase.rpc("list_waitlist");
  const list = rows ?? [];
  const since = (days: number) => list.filter((r) => Date.now() - Date.parse(r.created_at) < days * 86_400_000).length;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Lista de espera" kicker="Admin" actions={
        <>
          <CopyText text={list.map((r) => r.email).join(", ")} label="Copiar e-mails" />
          <a href="/admin/lista.csv" className="sd-btn sd-btn-primary"><Download size={16} /> Baixar CSV</a>
        </>
      } />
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

export default function AdminPage() {
  return (
    <main className="w-full px-5 py-8 lg:px-10 lg:py-10">
      <Suspense fallback={<Loader full />}><WaitlistAdmin /></Suspense>
    </main>
  );
}
