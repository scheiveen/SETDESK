import { SubmitButton } from "@/components/submit-button";
import Link from "next/link";
import { ChevronRight, Plus, Search } from "lucide-react";
import { isPlatformAdmin, requireOrg } from "@/lib/org";
import { OrgRows } from "@/components/org-rows";
import { Card, Empty, PageHeader } from "@/components/page";
import { ClientFields } from "./client-fields";
import { Modal } from "@/components/modal";
import { plural, timeAgo } from "@/lib/format";
import { archiveLead, convertLead, saveClient } from "../cadastros-actions";

const PAGE = 50;

export default async function ClientsPage({ searchParams }: PageProps<"/clientes">) {
  const { n, q } = await searchParams;
  // busca: tira o que tem significado no filtro do PostgREST
  const term = typeof q === "string" ? q.replace(/[,()%*"\\]/g, " ").trim().slice(0, 60) : "";
  const limit = Math.min(Math.max(Number(n) || PAGE, PAGE), 1000);
  const { supabase } = await requireOrg();
  const [{ data: clients, count }, { data: leads }, admin] = await Promise.all([
    (term
      ? supabase.from("clients").select("id, name, company, email, phone, projects(count)", { count: "exact" }).or(`name.ilike.%${term}%,company.ilike.%${term}%,email.ilike.%${term}%`)
      : supabase.from("clients").select("id, name, company, email, phone, projects(count)", { count: "exact" })
    ).order("name").order("id").range(0, limit - 1),
    supabase.from("leads").select("id, name, email, phone, message, created_at").eq("handled", false).order("created_at", { ascending: false }),
    isPlatformAdmin(),
  ]);
  // dono do SETDESK: as produtoras assinantes também são clientes dele
  const orgs = admin ? (await supabase.rpc("admin_orgs")).data ?? [] : [];

  const novo = (
    <Modal title="Novo cliente" trigger={<><Plus size={18} strokeWidth={1.75} /> Novo cliente</>}>
      <form action={saveClient.bind(null, null)} className="flex flex-col gap-4 p-5">
        <ClientFields />
        <SubmitButton className="sd-btn sd-btn-primary self-start"><Plus size={18} strokeWidth={1.75} /> Adicionar cliente</SubmitButton>
      </form>
    </Modal>
  );

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Clientes" actions={novo} />
      <form role="search" className="sd-search">
        <Search size={16} aria-hidden />
        <input name="q" type="search" defaultValue={term} placeholder="Buscar por nome, empresa ou e-mail" aria-label="Buscar cliente" />
      </form>

      {!!leads?.length && (
        <Card title="Contatos novos" aside={<span className="sd-nav-count is-alert">{leads.length}</span>}>
          {leads.map((l) => (
            <div key={l.id} className="flex flex-wrap items-start gap-4 border-b border-line px-5 py-4 last:border-b-0">
              <div className="min-w-0 flex-1">
                <p className="body-strong">{l.name} <span className="small text-ink-muted">· {timeAgo(l.created_at)}</span></p>
                <p className="small text-ink-muted">{[l.email, l.phone].filter(Boolean).join(" · ")}</p>
                {l.message && <p className="small mt-1">{l.message}</p>}
              </div>
              <form action={convertLead.bind(null, l.id)}><SubmitButton className="sd-btn sd-btn-primary sd-btn-sm">Criar projeto</SubmitButton></form>
              <form action={archiveLead.bind(null, l.id)}><SubmitButton className="sd-btn sd-btn-ghost sd-btn-sm">Arquivar</SubmitButton></form>
            </div>
          ))}
        </Card>
      )}

      {admin && (
        <Card title={`Produtoras do SETDESK (${orgs.length})`} aside={<Link href="/admin/assinaturas" className="small text-ink-muted hover:text-ink">Assinaturas</Link>}>
          {orgs.length ? <OrgRows orgs={orgs} /> : <Empty title="Nenhuma produtora ainda" />}
        </Card>
      )}

      <Card title={term ? `Resultados para “${term}” (${count ?? 0})` : `Todos os clientes (${count ?? clients?.length ?? 0})`}>
        {clients?.length ? (
          clients.map((c) => (
            <Link key={c.id} href={`/clientes/${c.id}`} className="sd-row flex items-center gap-4 border-b border-line px-5 py-4 last:border-b-0 hover:bg-surface-sunken/40">
              <div className="min-w-0 flex-1">
                <p className="body-strong">{c.name}{c.company && <span className="font-normal text-ink-muted"> · {c.company}</span>}</p>
                <p className="small text-ink-muted">{[c.email, c.phone].filter(Boolean).join(" · ")}</p>
              </div>
              <span className="small shrink-0 text-ink-muted">{plural(c.projects[0]?.count ?? 0, "projeto", "projetos")}</span>
              <ChevronRight size={16} className="shrink-0 text-ink-muted" />
            </Link>
          ))
        ) : (
          term ? <Empty title="Nenhum cliente encontrado"><Link href="/clientes">Limpar busca</Link></Empty> : <div className="flex flex-col items-start gap-4 px-5 py-8"><p className="body-strong">Nenhum cliente ainda</p>{novo}</div>
        )}
        {!!count && count > limit && (
          <div className="p-4 text-center">
            <Link href={`/clientes?n=${limit + PAGE}${term ? `&q=${encodeURIComponent(term)}` : ""}`} scroll={false} className="sd-btn sd-btn-secondary sd-btn-sm">Mostrar mais ({count - limit} restantes)</Link>
          </div>
        )}
      </Card>
    </div>
  );
}
