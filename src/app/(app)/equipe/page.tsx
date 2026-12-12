import { SubmitButton } from "@/components/submit-button";
import { Plus } from "lucide-react";
import { PhoneInput } from "@/components/phone-input";
import { requireOrg } from "@/lib/org";
import { Card, Empty, Field, PageHeader } from "@/components/page";
import { EditRow } from "@/components/edit-row";
import { Avatar } from "@/components/ui";
import { formatBRL } from "@/lib/format";
import { deletePerson, savePerson } from "../cadastros-actions";

type P = { name?: string; role?: string | null; phone?: string | null; email?: string | null; day_rate_cents?: number; is_core?: boolean; notes?: string | null };
const reais = (c?: number) => (c ? (c / 100).toFixed(2).replace(".", ",") : "");

function PersonFields({ p = {} }: { p?: P }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Field label="Nome"><input name="name" required defaultValue={p.name ?? ""} className="sd-field-input" /></Field>
      <Field label="Função"><input name="role" placeholder="Câmera, som, gaffer…" defaultValue={p.role ?? ""} className="sd-field-input" /></Field>
      <Field label="Diária (R$)"><input name="day_rate" inputMode="decimal" placeholder="0,00" defaultValue={reais(p.day_rate_cents)} className="sd-field-input" /></Field>
      <Field label="WhatsApp"><PhoneInput name="phone" defaultValue={p.phone} /></Field>
      <Field label="E-mail"><input name="email" type="email" defaultValue={p.email ?? ""} className="sd-field-input" /></Field>
      <label className="flex items-center gap-2 self-end pb-2 text-sm">
        <input type="checkbox" name="is_core" defaultChecked={p.is_core} className="size-4 accent-[var(--sinal)]" /> Núcleo fixo
      </label>
    </div>
  );
}

export default async function TeamPage() {
  const { supabase } = await requireOrg();
  const { data: people } = await supabase.from("people").select("id, name, role, phone, email, day_rate_cents, is_core, notes").order("is_core", { ascending: false }).order("name");

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Equipe" crumbs={[{ href: "/configuracoes", label: "Configurações" }]} />
      <Card title="Adicionar pessoa">
        <form action={savePerson.bind(null, null)} className="flex flex-col gap-4 p-5">
          <PersonFields />
          <p className="small text-ink-muted">Freelancers não contam como usuário: entram aqui para escalar nas diárias e somar no custo do projeto.</p>
          <SubmitButton className="sd-btn sd-btn-secondary self-start"><Plus size={18} strokeWidth={1.75} /> Adicionar</SubmitButton>
        </form>
      </Card>
      <Card title={`Equipe (${people?.length ?? 0})`}>
        {people?.length ? (
          people.map((p) => (
            <EditRow
              key={p.id}
              summary={
                <div className="sd-row flex items-center gap-3">
                  <Avatar name={p.name} size={32} />
                  <div className="min-w-0 flex-1">
                    <p className="body-strong">{p.name} {p.is_core && <span className="sd-tag ml-2">Núcleo</span>}</p>
                    <p className="small text-ink-muted">{[p.role, p.phone].filter(Boolean).join(" · ")}</p>
                  </div>
                  <span className="font-mono text-sm">{p.day_rate_cents ? `${formatBRL(p.day_rate_cents)}/diária` : ""}</span>
                </div>
              }
              editForm={
                <form action={savePerson.bind(null, p.id)} className="flex flex-col gap-4">
                  <PersonFields p={p} />
                  <SubmitButton className="sd-btn sd-btn-secondary self-start">Salvar</SubmitButton>
                </form>
              }
              onDelete={deletePerson.bind(null, p.id)}
            />
          ))
        ) : (
          <Empty title="Ninguém cadastrado ainda">Cadastre a primeira pessoa no formulário acima.</Empty>
        )}
      </Card>
    </div>
  );
}
