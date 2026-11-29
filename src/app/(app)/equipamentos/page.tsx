import { Plus } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { Card, Empty, Field, PageHeader } from "@/components/page";
import { EditRow } from "@/components/edit-row";
import { formatBRL } from "@/lib/format";
import { deleteEquipment, saveEquipment } from "../cadastros-actions";

type E = { name?: string; category?: string | null; owned?: boolean; daily_cost_cents?: number; notes?: string | null };
const reais = (c?: number) => (c ? (c / 100).toFixed(2).replace(".", ",") : "");

function EquipmentFields({ e = {} }: { e?: E }) {
  return (
    <div className="grid gap-4 sm:grid-cols-4">
      <Field label="Nome" className="sm:col-span-2"><input name="name" required placeholder="Sony FX6" defaultValue={e.name ?? ""} className="sd-field-input" /></Field>
      <Field label="Categoria"><input name="category" placeholder="Câmera, luz, áudio…" defaultValue={e.category ?? ""} className="sd-field-input" /></Field>
      <Field label="Posse">
        <select name="owned" defaultValue={e.owned === false ? "alugado" : "proprio"} className="sd-field-input">
          <option value="proprio">Próprio</option>
          <option value="alugado">Alugado</option>
        </select>
      </Field>
      <Field label="Custo por diária (R$)" hint="Aluguel; entra no custo do projeto."><input name="daily_cost" inputMode="decimal" placeholder="0,00" defaultValue={reais(e.daily_cost_cents)} className="sd-field-input" /></Field>
      <Field label="Observações" className="sm:col-span-3"><input name="notes" defaultValue={e.notes ?? ""} className="sd-field-input" /></Field>
    </div>
  );
}

export default async function EquipmentPage() {
  const { supabase } = await requireOrg();
  const { data: items } = await supabase.from("equipment").select("id, name, category, owned, daily_cost_cents, notes").order("category").order("name");

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Equipamentos" crumbs={[{ href: "/configuracoes", label: "Configurações" }]} />
      <Card title="Adicionar equipamento">
        <form action={saveEquipment.bind(null, null)} className="flex flex-col gap-4 p-5">
          <EquipmentFields />
          <button className="sd-btn sd-btn-secondary self-start"><Plus size={18} strokeWidth={1.75} /> Adicionar</button>
        </form>
      </Card>
      <Card title={`Inventário (${items?.length ?? 0})`}>
        {items?.length ? (
          items.map((e) => (
            <EditRow
              key={e.id}
              summary={
                <div className="flex flex-wrap items-center gap-3">
                  <span className="body-strong flex-1">{e.name}</span>
                  {e.category && <span className="small text-ink-muted">{e.category}</span>}
                  <span className={`sd-tag ${e.owned ? "" : "sd-tag-revisao"}`}>{e.owned ? "Próprio" : "Alugado"}</span>
                  <span className="min-w-28 whitespace-nowrap text-right font-mono text-sm">{e.daily_cost_cents ? formatBRL(e.daily_cost_cents) : "—"}</span>
                </div>
              }
              editForm={
                <form action={saveEquipment.bind(null, e.id)} className="flex flex-col gap-4">
                  <EquipmentFields e={e} />
                  <button className="sd-btn sd-btn-secondary self-start">Salvar</button>
                </form>
              }
              onDelete={deleteEquipment.bind(null, e.id)}
            />
          ))
        ) : (
          <Empty title="Nenhum equipamento cadastrado" />
        )}
      </Card>
    </div>
  );
}
