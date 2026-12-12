import { SubmitButton } from "@/components/submit-button";
import { Plus } from "lucide-react";
import { getProjectHead } from "@/lib/project";
import { projectMoney } from "@/lib/finance";
import { formatBRL } from "@/lib/format";
import { Card, Field, Stat } from "@/components/page";
import { TxList, type Tx } from "@/components/money-tables";
import { addTransaction } from "../../../financeiro-actions";

const SEL = "id, description, amount_cents, due_date, status, invoice_url, external_id, category";

export default async function ProjectFinanceTab({ params }: PageProps<"/projetos/[id]/financeiro">) {
  const { id } = await params;
  const { supabase, project } = await getProjectHead(id);
  const [{ data: rec }, { data: exp }, { data: days }, money] = await Promise.all([
    supabase.from("transactions").select(SEL).eq("project_id", id).eq("kind", "receita").order("due_date"),
    supabase.from("transactions").select(SEL).eq("project_id", id).eq("kind", "despesa").order("created_at"),
    supabase.from("shoot_days").select("id, date, shoot_crew(rate_cents), shoot_equipment(cost_cents)").eq("project_id", id),
    projectMoney(supabase, id),
  ]);
  const dayCost = (days ?? []).reduce((a, d) => a + d.shoot_crew.reduce((x, c) => x + c.rate_cents, 0) + d.shoot_equipment.reduce((x, g) => x + g.cost_cents, 0), 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Receita" value={formatBRL(money.receita)} />
        <Stat label="Recebido" value={formatBRL(money.recebido)} tone={money.atrasado ? "bad" : undefined} />
        <Stat label="Custos" value={formatBRL(money.custos)} />
        <Stat label="Margem real" value={`${formatBRL(money.margem)}${money.margemPct !== null ? ` · ${money.margemPct}%` : ""}`} tone={money.margem < 0 ? "bad" : money.receita ? "ok" : undefined} />
      </div>

      <Card title="A receber">
        <TxList items={(rec ?? []) as Tx[]} kind="receita" project={project} />
        <form action={addTransaction.bind(null, id, "receita")} className="flex flex-wrap items-end gap-3 border-t border-line p-5">
          <Field label="Descrição" className="flex-[2]"><input name="description" required placeholder="Rodada extra de revisão" className="sd-field-input" /></Field>
          <Field label="Valor (R$)" className="w-32 flex-none"><input name="amount" required inputMode="decimal" className="sd-field-input" /></Field>
          <Field label="Vencimento" className="w-40 flex-none"><input name="due_date" type="date" className="sd-field-input" /></Field>
          <SubmitButton className="sd-btn sd-btn-secondary"><Plus size={16} /> Lançar</SubmitButton>
        </form>
        <p className="small border-t border-line px-5 py-3 text-ink-muted">As parcelas do orçamento aprovado entram aqui sozinhas. Se o cliente tiver e-mail, ele recebe lembrete 2 dias antes, no dia e 3 dias depois do vencimento (desligue em Configurações › Formas de pagamento).</p>
      </Card>

      <Card title="Custos do projeto" aside={dayCost ? <span className="small text-ink-muted">+ {formatBRL(dayCost)} das diárias (equipe e aluguel)</span> : null}>
        <TxList items={(exp ?? []) as Tx[]} kind="despesa" />
        <form action={addTransaction.bind(null, id, "despesa")} className="flex flex-wrap items-end gap-3 border-t border-line p-5">
          <Field label="Descrição" className="flex-[2]"><input name="description" required placeholder="Trilha licenciada" className="sd-field-input" /></Field>
          <Field label="Categoria" className="w-40 flex-none">
            <select name="category" className="sd-field-input">
              {["equipe", "equipamento", "deslocamento", "trilha", "locacao", "outro"].map((c) => <option key={c} value={c}>{c === "locacao" ? "locação" : c}</option>)}
            </select>
          </Field>
          <Field label="Valor (R$)" className="w-32 flex-none"><input name="amount" required inputMode="decimal" className="sd-field-input" /></Field>
          <label className="flex items-center gap-2 pb-2.5 text-sm"><input type="checkbox" name="paid" defaultChecked className="size-4 accent-[var(--sinal)]" /> Já pago</label>
          <SubmitButton className="sd-btn sd-btn-secondary"><Plus size={16} /> Lançar</SubmitButton>
        </form>
      </Card>
    </div>
  );
}
