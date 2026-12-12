import { SubmitButton } from "@/components/submit-button";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Mail, MessageCircle, Pencil, Plus } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { Card, Empty, PageHeader, Row, Stat } from "@/components/page";
import { Modal } from "@/components/modal";
import { TxList, type Tx } from "@/components/money-tables";
import { formatBRL } from "@/lib/format";
import { COLUMNS, KIND_LABEL, columnIndex, shortDate } from "@/lib/stages";
import { todaySP } from "@/lib/dates";
import { whatsappLink } from "@/lib/quote";
import { ClientFields } from "../client-fields";
import { deleteClient, saveClient } from "../../cadastros-actions";

export default async function ClientPage({ params }: PageProps<"/clientes/[id]">) {
  const { id } = await params;
  const { supabase } = await requireOrg();
  const { data: c } = await supabase.from("clients")
    .select("id, name, company, email, phone, document, address, legal_rep, notes, created_at, projects(id, title, kind, stage, due_date, created_at)")
    .eq("id", id).maybeSingle();
  if (!c) notFound();
  const projectIds = c.projects.map((p) => p.id);
  const { data: txs } = projectIds.length
    ? await supabase.from("transactions").select("id, kind, description, amount_cents, due_date, paid_at, status, invoice_url, external_id, category, project_id, projects(id, title)")
        .in("project_id", projectIds).eq("kind", "receita").neq("status", "cancelado").order("due_date")
    : { data: [] };
  const all = txs ?? [];
  const today = todaySP();
  const isLate = (t: (typeof all)[number]) => t.status === "atrasado" || (t.status === "pendente" && !!t.due_date && t.due_date < today);
  const sum = (xs: typeof all) => xs.reduce((a, t) => a + t.amount_cents, 0);
  const total = sum(all), paid = sum(all.filter((t) => t.status === "pago")), late = sum(all.filter(isLate));
  const byProject = (pid: string) => all.filter((t) => t.project_id === pid);
  const projects = [...c.projects].sort((a, b) => b.created_at.localeCompare(a.created_at));

  const info: [string, string | null][] = [
    ["Empresa", c.company], ["CPF/CNPJ", c.document], ["E-mail", c.email], ["WhatsApp", c.phone],
    ["Responsável legal", c.legal_rep], ["Endereço", c.address], ["Observações", c.notes],
    ["Cliente desde", new Date(c.created_at).toLocaleDateString("pt-BR")],
  ];

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={c.name}
        crumbs={[{ href: "/clientes", label: "Clientes" }]}
        actions={
          <div className="flex flex-wrap gap-2">
            {c.phone && <a href={whatsappLink(c.phone, "")} target="_blank" rel="noreferrer" className="sd-btn sd-btn-secondary sd-btn-sm"><MessageCircle size={14} /> WhatsApp</a>}
            {c.email && <a href={`mailto:${c.email}`} className="sd-btn sd-btn-secondary sd-btn-sm"><Mail size={14} /> E-mail</a>}
            <Modal title="Editar cliente" triggerClass="sd-btn sd-btn-secondary sd-btn-sm" trigger={<><Pencil size={14} /> Editar</>}>
              <form action={saveClient.bind(null, c.id)} className="flex flex-col gap-4 p-5">
                <ClientFields c={c} />
                <SubmitButton className="sd-btn sd-btn-primary self-start">Salvar</SubmitButton>
              </form>
            </Modal>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total contratado" value={formatBRL(total)} />
        <Stat label="Recebido" value={formatBRL(paid)} tone={paid ? "ok" : undefined} />
        <Stat label="A receber" value={formatBRL(total - paid - late)} tone={total - paid - late ? "warn" : undefined} />
        <Stat label="Vencido" value={formatBRL(late)} tone={late ? "bad" : undefined} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="flex min-w-0 flex-col gap-8">
          <Card title={`Projetos (${projects.length})`} aside={<Link href={`/projetos/novo?cliente=${encodeURIComponent(c.name)}`} className="sd-btn sd-btn-ghost sd-btn-sm"><Plus size={14} /> Novo projeto</Link>}>
            {projects.length ? projects.map((p) => {
              const mine = byProject(p.id);
              const got = sum(mine.filter((t) => t.status === "pago"));
              return (
                <Link key={p.id} href={`/projetos/${p.id}`} className="sd-row flex items-center gap-4 border-b border-line px-5 py-4 last:border-b-0 hover:bg-surface-sunken/40">
                  <div className="min-w-0 flex-1">
                    <p className="body-strong">{p.title}</p>
                    <p className="small text-ink-muted">{KIND_LABEL[p.kind]} · {COLUMNS[columnIndex(p.stage)]?.label ?? p.stage}{p.due_date ? ` · entrega ${shortDate(p.due_date).dm}` : ""}</p>
                  </div>
                  {sum(mine) > 0 && <span className="shrink-0 text-right font-mono text-sm">{formatBRL(got)}<span className="text-ink-muted"> / {formatBRL(sum(mine))}</span></span>}
                  <ChevronRight size={16} className="shrink-0 text-ink-muted" />
                </Link>
              );
            }) : <Empty title="Nenhum projeto com este cliente"><Link href={`/projetos/novo?cliente=${encodeURIComponent(c.name)}`}>Criar projeto</Link></Empty>}
          </Card>

          <Card title={`Parcelas (${all.length})`}>
            <TxList items={all as Tx[]} kind="receita" showProject />
          </Card>
        </div>

        <Card title="Informações">
          {info.filter(([, v]) => v).map(([k, v]) => (
            <Row key={k}>
              <div className="min-w-0 flex-1">
                <p className="label text-ink-muted">{k}</p>
                <p className="mt-1 whitespace-pre-line break-words">{v}</p>
              </div>
            </Row>
          ))}
          <div className="p-5">
            <form action={deleteClient.bind(null, c.id)}><SubmitButton className="sd-btn sd-btn-ghost sd-btn-sm text-erro-ink">Excluir cliente</SubmitButton></form>
          </div>
        </Card>
      </div>
    </div>
  );
}
