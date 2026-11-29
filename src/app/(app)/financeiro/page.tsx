import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { summarize } from "@/lib/finance";
import { formatBRL } from "@/lib/format";
import { KIND_LABEL, type Kind } from "@/lib/stages";
import { Card, Empty, Field, PageHeader, Row, Stat } from "@/components/page";
import { TxList, type Tx } from "@/components/money-tables";
import { addTransaction } from "../financeiro-actions";
import { todaySP } from "@/lib/dates";

const monthName = (m: string) => { const t = new Date(m + "-15").toLocaleDateString("pt-BR", { month: "long", year: "numeric" }); return t[0].toUpperCase() + t.slice(1); };
const shift = (m: string, d: number) => { const [y, mo] = m.split("-").map(Number); const t = new Date(Date.UTC(y, mo - 1 + d, 1)); return t.toISOString().slice(0, 7); };

export default async function FinancePage({ searchParams }: PageProps<"/financeiro">) {
  const { m } = await searchParams;
  const { supabase } = await requireOrg(); // antes de ler a data: a página é por request
  const today = todaySP();
  const month = typeof m === "string" && /^\d{4}-\d{2}$/.test(m) ? m : today.slice(0, 7);
  const [{ data: tx }, { data: projects }] = await Promise.all([
    supabase.from("transactions").select("id, kind, description, amount_cents, due_date, paid_at, status, invoice_url, external_id, category, project_id, projects(id, title)").order("due_date"),
    supabase.from("projects").select("id, title, kind, stage, shoot_days(shoot_crew(rate_cents), shoot_equipment(cost_cents))").neq("stage", "cancelado"),
  ]);
  const all = tx ?? [];
  const inMonth = (d: string | null) => !!d && d.startsWith(month);
  const receitas = all.filter((t) => t.kind === "receita" && t.status !== "cancelado");
  const recebido = receitas.filter((t) => t.status === "pago" && inMonth(t.paid_at)).reduce((a, t) => a + t.amount_cents, 0);
  const aReceber = receitas.filter((t) => t.status !== "pago" && inMonth(t.due_date)).reduce((a, t) => a + t.amount_cents, 0);
  const vencidas = receitas.filter((t) => t.status === "atrasado" || (t.status === "pendente" && !!t.due_date && t.due_date < today));
  const custosMes = all.filter((t) => t.kind === "despesa" && t.status !== "cancelado" && (inMonth(t.paid_at) || inMonth(t.due_date))).reduce((a, t) => a + t.amount_cents, 0);

  const perProject = (projects ?? []).map((p) => {
    const mine = all.filter((t) => t.project_id === p.id);
    const money = summarize(mine, p.shoot_days.flatMap((d) => d.shoot_crew), p.shoot_days.flatMap((d) => d.shoot_equipment));
    return { ...p, money };
  }).filter((p) => p.money.receita || p.money.custos);
  const byKind = Object.entries(KIND_LABEL).map(([k, label]) => {
    const ps = perProject.filter((p) => p.kind === (k as Kind));
    const receita = ps.reduce((a, p) => a + p.money.receita, 0);
    const margem = ps.reduce((a, p) => a + p.money.margem, 0);
    return { label, receita, margem, pct: receita ? Math.round((margem / receita) * 100) : null, n: ps.length };
  }).filter((k) => k.n);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
       
        title="Financeiro"
        actions={
          <div className="flex items-center gap-2">
            <Link href={`/financeiro?m=${shift(month, -1)}`} aria-label="Mês anterior" className="sd-btn sd-btn-secondary sd-btn-icon"><ChevronLeft size={18} /></Link>
            <span className="body-strong w-44 text-center">{monthName(month)}</span>
            <Link href={`/financeiro?m=${shift(month, 1)}`} aria-label="Próximo mês" className="sd-btn sd-btn-secondary sd-btn-icon"><ChevronRight size={18} /></Link>
          </div>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Recebido no mês" value={formatBRL(recebido)} tone={recebido ? "ok" : undefined} />
        <Stat label="A receber no mês" value={formatBRL(aReceber)} tone={aReceber ? "warn" : undefined} />
        <Stat label="Vencido (total)" value={formatBRL(vencidas.reduce((a, t) => a + t.amount_cents, 0))} tone={vencidas.length ? "bad" : undefined} />
        <Stat label="Despesas no mês" value={formatBRL(custosMes)} />
      </div>

      {vencidas.length > 0 && (
        <Card title="Vencidas"><TxList items={vencidas as Tx[]} kind="receita" showProject /></Card>
      )}

      <Card title={`Recebíveis de ${monthName(month)}`}>
        <TxList items={receitas.filter((t) => inMonth(t.due_date) || (t.status === "pago" && inMonth(t.paid_at))) as Tx[]} kind="receita" showProject />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Margem por projeto">
          {perProject.length ? perProject.sort((a, b) => a.money.margem - b.money.margem).map((p) => (
            <Row key={p.id}>
              <Link href={`/projetos/${p.id}/financeiro`} className="min-w-0 flex-1 hover:underline"><span className="body-strong">{p.title}</span></Link>
              <span className="min-w-28 whitespace-nowrap text-right font-mono text-sm text-ink-muted">{formatBRL(p.money.receita)}</span>
              <span className={`min-w-28 whitespace-nowrap text-right font-mono ${p.money.margem < 0 ? "text-erro-ink" : ""}`}>{formatBRL(p.money.margem)}</span>
              <span className={`w-12 text-right font-mono text-sm ${p.money.margem < 0 ? "text-erro-ink" : "text-croma-ink"}`}>{p.money.margemPct ?? "—"}%</span>
            </Row>
          )) : <Empty title="Sem dados ainda">A margem aparece quando houver receita ou custo lançado.</Empty>}
        </Card>
        <div className="flex flex-col gap-6">
          <Card title="Margem por tipo de serviço">
            {byKind.length ? byKind.map((k) => (
              <Row key={k.label}>
                <span className="body-strong flex-1">{k.label} <span className="small text-ink-muted">· {k.n} projeto(s)</span></span>
                <span className="font-mono">{formatBRL(k.margem)}</span>
                <span className="w-12 text-right font-mono text-sm">{k.pct ?? "—"}%</span>
              </Row>
            )) : <Empty title="Sem dados ainda" />}
          </Card>
          <Card title="Despesa geral (sem projeto)">
            <form action={addTransaction.bind(null, null, "despesa")} className="flex flex-col gap-3 p-5">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Descrição" className="col-span-2"><input name="description" required placeholder="Assinatura do software de edição" className="sd-field-input" /></Field>
                <Field label="Categoria">
                  <select name="category" className="sd-field-input">{["equipamento", "deslocamento", "trilha", "locacao", "equipe", "outro"].map((c) => <option key={c} value={c}>{c === "locacao" ? "locação" : c}</option>)}</select>
                </Field>
                <Field label="Valor (R$)"><input name="amount" required inputMode="decimal" className="sd-field-input" /></Field>
                <Field label="Data"><input name="due_date" type="date" defaultValue={today} className="sd-field-input [color-scheme:dark]" /></Field>
                <label className="flex items-center gap-2 self-end pb-2.5 text-sm"><input type="checkbox" name="paid" defaultChecked className="size-4 accent-[var(--sinal)]" /> Já pago</label>
              </div>
              <button className="sd-btn sd-btn-secondary self-start"><Plus size={16} /> Lançar</button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
