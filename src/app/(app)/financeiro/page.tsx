import { SubmitButton } from "@/components/submit-button";
import Link from "next/link";
import { HScroll } from "@/components/hscroll";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { requestClient, requireOrg } from "@/lib/org";
import { summarize } from "@/lib/finance";
import { monthReport } from "@/lib/report";
import { formatBRL, plural } from "@/lib/format";
import { KIND_LABEL, type Kind } from "@/lib/stages";
import { Card, Empty, Field, PageHeader, Row, Stat } from "@/components/page";
import { TxList, type Tx } from "@/components/money-tables";
import { addTransaction } from "../financeiro-actions";
import { toggleCrewPaid } from "../diaria-actions";
import { todaySP } from "@/lib/dates";
import { Modal } from "@/components/modal";

const CATEGORIES = [["equipamento", "Equipamento"], ["deslocamento", "Deslocamento"], ["trilha", "Trilha"], ["locacao", "Locação"], ["equipe", "Equipe"], ["outro", "Outro"]];

const monthName = (m: string) => { const t = new Date(m + "-15").toLocaleDateString("pt-BR", { month: "long", year: "numeric" }); return t[0].toUpperCase() + t.slice(1); };
const shift = (m: string, d: number) => { const [y, mo] = m.split("-").map(Number); const t = new Date(Date.UTC(y, mo - 1 + d, 1)); return t.toISOString().slice(0, 7); };

export default async function FinancePage({ searchParams }: PageProps<"/financeiro">) {
  const { m } = await searchParams;
  const supabase = await requestClient(); // antes de ler a data: a página é por request
  // portão (login, produtora, assinatura) e dados na mesma ida: o RLS já limita as queries ao usuário
  const [, { data: tx }, { data: projects }, { data: crewDue }] = await Promise.all([
    requireOrg(),
    supabase.from("transactions").select("id, kind, description, amount_cents, due_date, paid_at, status, invoice_url, external_id, category, project_id, projects(id, title, clients(phone))").order("due_date"),
    supabase.from("projects").select("id, title, kind, stage, shoot_days(date, shoot_crew(rate_cents), shoot_equipment(cost_cents))").neq("stage", "cancelado"),
    // diárias de freelancer ainda não pagas (o valor já está no custo do projeto)
    supabase.from("shoot_crew").select("id, rate_cents, people(name), shoot_days!inner(id, date, projects(title))").is("paid_at", null).gt("rate_cents", 0),
  ]);
  const today = todaySP();
  const month = typeof m === "string" && /^\d{4}-\d{2}$/.test(m) ? m : today.slice(0, 7);
  const all = tx ?? [];
  const crewOwed = (crewDue ?? []).filter((c) => c.shoot_days.date <= today).sort((a, b) => a.shoot_days.date.localeCompare(b.shoot_days.date));
  const inMonth = (d: string | null) => !!d && d.startsWith(month);
  const receitas = all.filter((t) => t.kind === "receita" && t.status !== "cancelado");
  const vencidas = receitas.filter((t) => t.status === "atrasado" || (t.status === "pendente" && !!t.due_date && t.due_date < today));
  const custosMes = all.filter((t) => t.kind === "despesa" && t.status !== "cancelado" && (inMonth(t.paid_at) || inMonth(t.due_date))).reduce((a, t) => a + t.amount_cents, 0);
  const rep = monthReport(month, today, all, projects ?? []);
  const semCusto = rep.byKind.reduce((a, k) => a + k.semCusto, 0);

  const perProject = (projects ?? []).map((p) => {
    const mine = all.filter((t) => t.project_id === p.id);
    const money = summarize(mine, p.shoot_days.flatMap((d) => d.shoot_crew), p.shoot_days.flatMap((d) => d.shoot_equipment));
    return { ...p, money };
  }).filter((p) => p.money.receita || p.money.custos);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
       
        title="Financeiro"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Modal title="Despesa geral (sem projeto)" triggerClass="sd-btn sd-btn-primary" trigger={<><Plus size={18} strokeWidth={1.75} /> Lançar despesa</>}>
              <form action={addTransaction.bind(null, null, "despesa")} className="flex flex-col gap-4 p-5">
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Descrição" className="col-span-2"><input name="description" required placeholder="Assinatura do software de edição" className="sd-field-input" /></Field>
                  <Field label="Categoria">
                    <select name="category" className="sd-field-input">{CATEGORIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                  </Field>
                  <Field label="Valor (R$)"><input name="amount" required inputMode="decimal" className="sd-field-input" /></Field>
                  <Field label="Data"><input name="due_date" type="date" defaultValue={today} className="sd-field-input" /></Field>
                  <label className="flex items-center gap-2 self-end pb-2.5 text-sm"><input type="checkbox" name="paid" defaultChecked className="size-4 accent-[var(--sinal)]" /> Já pago</label>
                </div>
                <SubmitButton className="sd-btn sd-btn-primary self-start"><Plus size={16} /> Lançar</SubmitButton>
              </form>
            </Modal>
            <Link href={`/financeiro?m=${shift(month, -1)}`} aria-label="Mês anterior" className="sd-btn sd-btn-secondary sd-btn-icon"><ChevronLeft size={18} /></Link>
            <span className="body-strong w-44 text-center">{monthName(month)}</span>
            <Link href={`/financeiro?m=${shift(month, 1)}`} aria-label="Próximo mês" className="sd-btn sd-btn-secondary sd-btn-icon"><ChevronRight size={18} /></Link>
          </div>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Recebido no mês" value={formatBRL(rep.recebido)} tone={rep.recebido ? "ok" : undefined} />
        <Stat label="Pendente no mês" value={formatBRL(rep.pendente)} tone={rep.pendente ? "warn" : undefined} />
        <Stat label="Vencido no mês" value={formatBRL(rep.vencido)} tone={rep.vencido ? "bad" : undefined} />
        <Stat label="Despesas no mês" value={formatBRL(custosMes)} />
      </div>

      <Card title={`Relatório de ${monthName(month)}`} aside={<span className="small text-ink-muted">margem por tipo de serviço</span>}>
        {rep.byKind.length ? (
          <HScroll>
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="label border-b border-line text-ink-muted">
                  <th className="px-5 py-3 text-left font-normal">Tipo</th>
                  <th className="px-3 py-3 text-right font-normal">Recebido</th>
                  <th className="px-3 py-3 text-right font-normal">Pendente</th>
                  <th className="px-3 py-3 text-right font-normal">Vencido</th>
                  <th className="px-3 py-3 text-right font-normal">Receita</th>
                  <th className="px-3 py-3 text-right font-normal">Custos</th>
                  <th className="px-5 py-3 text-right font-normal">Margem</th>
                </tr>
              </thead>
              <tbody>
                {rep.byKind.map((k) => (
                  <tr key={k.kind} className="border-b border-line last:border-b-0">
                    <td className="px-5 py-4"><span className="body-strong">{KIND_LABEL[k.kind as Kind] ?? k.kind}</span> <span className="small text-ink-muted">· {plural(k.projetos, "projeto", "projetos")}</span></td>
                    <td className="px-3 py-4 text-right font-mono">{formatBRL(k.recebido)}</td>
                    <td className="px-3 py-4 text-right font-mono">{formatBRL(k.pendente)}</td>
                    <td className={`px-3 py-4 text-right font-mono ${k.vencido ? "text-erro-ink" : ""}`}>{formatBRL(k.vencido)}</td>
                    <td className="px-3 py-4 text-right font-mono">{formatBRL(k.receita)}</td>
                    <td className="px-3 py-4 text-right font-mono text-ink-muted">{formatBRL(k.custos)}</td>
                    <td className={`px-5 py-4 text-right font-mono ${k.margem < 0 ? "text-erro-ink" : "text-croma-ink"}`}>{formatBRL(k.margem)} · {k.pct ?? "—"}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </HScroll>
        ) : <Empty title="Sem movimento neste mês">O relatório aparece quando houver parcela ou custo de projeto no mês.</Empty>}
        <div className="flex flex-col gap-1 border-t border-line px-5 py-4">
          <p className="flex flex-wrap justify-between gap-2"><span className="text-ink-muted">Despesas gerais (sem projeto)</span><span className="font-mono">{formatBRL(rep.despesasGerais)}</span></p>
          <p className="flex flex-wrap justify-between gap-2"><span className="body-strong">Resultado do mês</span><span className={`font-mono ${rep.resultado < 0 ? "text-erro-ink" : ""}`}>{formatBRL(rep.resultado)}</span></p>
        </div>
        <div className="small flex flex-col gap-1 border-t border-line px-5 py-4 text-ink-muted">
          <p>Receita = parcelas que vencem no mês. Custos = despesas do projeto lançadas no mês + equipe e aluguel das diárias do mês. Recebido usa a data do pagamento; vencido = em aberto com vencimento já passado.</p>
          {semCusto > 0 && <p>{semCusto === 1 ? "1 projeto com receita no mês ainda não tem custo lançado: a margem dele aparece" : `${semCusto} projetos com receita no mês ainda não têm custo lançado: a margem deles aparece`} cheia até você lançar diárias ou despesas.</p>}
          {rep.semVencimento > 0 && <p>{rep.semVencimento === 1 ? "1 parcela em aberto sem vencimento fica" : `${rep.semVencimento} parcelas em aberto sem vencimento ficam`} fora de pendente e vencido. Defina o vencimento no projeto.</p>}
          {(rep.avulsas.recebido + rep.avulsas.pendente + rep.avulsas.vencido) > 0 && <p>Receitas sem projeto entram nos totais e no resultado, mas não têm tipo de serviço.</p>}
        </div>
      </Card>

      {vencidas.length > 0 && (
        <Card title="Vencidas" aside={<span className="small text-ink-muted">todos os meses · {formatBRL(vencidas.reduce((a, t) => a + t.amount_cents, 0))}</span>}>
          <TxList items={vencidas as Tx[]} kind="receita" showProject />
        </Card>
      )}

      {crewOwed.length > 0 && (
        <Card title="Equipe a pagar" aside={<span className="small text-ink-muted">diárias já feitas · {formatBRL(crewOwed.reduce((a, c) => a + c.rate_cents, 0))}</span>}>
          {crewOwed.map((c) => (
            <Row key={c.id}>
              <Link href={`/diarias/${c.shoot_days.id}`} className="min-w-0 flex-1 hover:underline">
                <span className="body-strong">{c.people?.name}</span> <span className="small text-ink-muted">· {c.shoot_days.projects?.title} · {c.shoot_days.date.split("-").reverse().join("/")}</span>
              </Link>
              <span className="font-mono">{formatBRL(c.rate_cents)}</span>
              <form action={toggleCrewPaid.bind(null, c.id, true)}><SubmitButton className="sd-btn sd-btn-secondary sd-btn-sm">Paguei</SubmitButton></form>
            </Row>
          ))}
        </Card>
      )}

      <Card title={`Recebíveis de ${monthName(month)}`}>
        <TxList items={receitas.filter((t) => inMonth(t.due_date) || (t.status === "pago" && inMonth(t.paid_at))) as Tx[]} kind="receita" showProject />
      </Card>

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
    </div>
  );
}
