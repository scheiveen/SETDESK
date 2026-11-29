import { Plus } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { Card, Empty, Field, PageHeader } from "@/components/page";
import { EditRow } from "@/components/edit-row";
import { Modal } from "@/components/modal";
import { timeAgo } from "@/lib/format";
import { archiveLead, convertLead, deleteClient, saveClient } from "../cadastros-actions";

type C = { name?: string | null; email?: string | null; phone?: string | null; document?: string | null; address?: string | null; legal_rep?: string | null; notes?: string | null };

function ClientFields({ c = {} }: { c?: C }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Nome"><input name="name" required defaultValue={c.name ?? ""} className="sd-field-input" /></Field>
      <Field label="CPF/CNPJ"><input name="document" defaultValue={c.document ?? ""} className="sd-field-input" /></Field>
      <Field label="E-mail"><input name="email" type="email" defaultValue={c.email ?? ""} className="sd-field-input" /></Field>
      <Field label="WhatsApp"><input name="phone" defaultValue={c.phone ?? ""} className="sd-field-input" /></Field>
      <Field label="Endereço completo" hint="Usado nos contratos" className="sm:col-span-2"><input name="address" defaultValue={c.address ?? ""} className="sd-field-input" /></Field>
      <Field label="Responsável legal" hint="Se o cliente for empresa: quem assina"><input name="legal_rep" defaultValue={c.legal_rep ?? ""} className="sd-field-input" /></Field>
      <Field label="Observações"><input name="notes" defaultValue={c.notes ?? ""} className="sd-field-input" /></Field>
    </div>
  );
}

export default async function ClientsPage() {
  const { supabase } = await requireOrg();
  const [{ data: clients }, { data: leads }] = await Promise.all([
    supabase.from("clients").select("id, name, email, phone, document, address, legal_rep, notes, projects(count)").order("name"),
    supabase.from("leads").select("id, name, email, phone, message, created_at").eq("handled", false).order("created_at", { ascending: false }),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Clientes" actions={
        <Modal title="Novo cliente" trigger={<><Plus size={18} strokeWidth={1.75} /> Novo cliente</>}>
          <form action={saveClient.bind(null, null)} className="flex flex-col gap-4 p-5">
            <ClientFields />
            <button className="sd-btn sd-btn-primary self-start"><Plus size={18} strokeWidth={1.75} /> Adicionar cliente</button>
          </form>
        </Modal>
      } />

      {!!leads?.length && (
        <Card title="Contatos novos" aside={<span className="sd-nav-count is-alert">{leads.length}</span>}>
          {leads.map((l) => (
            <div key={l.id} className="flex flex-wrap items-start gap-4 border-b border-line px-5 py-4 last:border-b-0">
              <div className="min-w-0 flex-1">
                <p className="body-strong">{l.name} <span className="mono-sm text-ink-muted">· {timeAgo(l.created_at)}</span></p>
                <p className="small text-ink-muted">{[l.email, l.phone].filter(Boolean).join(" · ")}</p>
                {l.message && <p className="small mt-1">{l.message}</p>}
              </div>
              <form action={convertLead.bind(null, l.id)}><button className="sd-btn sd-btn-primary sd-btn-sm">Criar projeto</button></form>
              <form action={archiveLead.bind(null, l.id)}><button className="sd-btn sd-btn-ghost sd-btn-sm">Arquivar</button></form>
            </div>
          ))}
        </Card>
      )}

      <Card title={`Todos os clientes (${clients?.length ?? 0})`}>
        {clients?.length ? (
          clients.map((c) => (
            <EditRow
              key={c.id}
              summary={
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="body-strong">{c.name}</span>
                  <span className="mono-sm text-ink-muted">
                    {[c.email, c.phone].filter(Boolean).join(" · ")} · {c.projects[0]?.count ?? 0} projeto(s)
                  </span>
                </div>
              }
              editForm={
                <form action={saveClient.bind(null, c.id)} className="flex flex-col gap-4">
                  <ClientFields c={c} />
                  <button className="sd-btn sd-btn-secondary self-start">Salvar</button>
                </form>
              }
              onDelete={deleteClient.bind(null, c.id)}
            />
          ))
        ) : (
          <Empty title="Nenhum cliente ainda" />
        )}
      </Card>
    </div>
  );
}
