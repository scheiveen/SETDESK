import { SubmitButton } from "@/components/submit-button";
import Link from "next/link";
import { HScroll } from "@/components/hscroll";
import { ExternalLink, Plus, Send, Trash2 } from "lucide-react";
import { getProjectHead } from "@/lib/project";
import { formatBRL } from "@/lib/format";
import { type CustomPlan, PLAN_LABEL, QUOTE_STATUS, itemTotal, quoteTotal } from "@/lib/quote";
import { Card, Empty, Field } from "@/components/page";
import { CopyLink } from "@/components/copy-link";
import { Modal } from "@/components/modal";
import { PriceAssistant } from "@/components/price-assistant";
import { KIND_LABEL } from "@/lib/stages";
import { StateForm } from "@/components/state-form";
import { PlanBuilder } from "@/components/plan-builder";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { addQuoteItem, createQuote, removeQuoteItem, savePaymentPlan, saveQuoteTerms, setQuoteStatus } from "../../../orcamento-actions";

const reais = (c: number) => (c ? (c / 100).toFixed(2).replace(".", ",") : "");

export default async function QuoteTab({ params }: PageProps<"/projetos/[id]/orcamento">) {
  const { id } = await params;
  const { supabase, project } = await getProjectHead(id);
  const [{ data: quote }, { data: catalog }] = await Promise.all([
    supabase
      .from("quotes")
      .select("id, status, discount_cents, payment_plan, custom_plan, valid_until, notes, public_token, sent_at, approved_at, approved_by, quote_items(id, description, quantity, unit_price_cents, position)")
      .eq("project_id", id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("catalog_items").select("id, name, unit, price_cents").order("name"),
  ]);

  if (!quote) {
    return (
      <Card>
        <Empty title="Nenhum orçamento ainda">
          <form action={createQuote.bind(null, id)} className="mt-4"><SubmitButton className="sd-btn sd-btn-primary"><Plus size={18} /> Criar orçamento</SubmitButton></form>
        </Empty>
      </Card>
    );
  }

  const items = [...quote.quote_items].sort((a, b) => a.position - b.position);
  const total = quoteTotal(items, quote.discount_cents);
  const locked = quote.status === "aprovado";
  const draft = quote.status === "rascunho";
  const custom = quote.custom_plan as CustomPlan | null;
  const [{ data: plans }, { data: days }, { data: expenses }, { data: past }] = await Promise.all([
    supabase.from("payment_plans").select("id, name").order("created_at"),
    supabase.from("shoot_days").select("shoot_crew(rate_cents), shoot_equipment(cost_cents)").eq("project_id", id),
    supabase.from("transactions").select("amount_cents").eq("project_id", id).eq("kind", "despesa").neq("status", "cancelado"),
    supabase.from("quotes").select("id, discount_cents, quote_items(quantity, unit_price_cents), projects!inner(kind)").eq("status", "aprovado").eq("projects.kind", project.kind).neq("id", quote.id),
  ]);
  const sumOf = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  const pastTotals = (past ?? []).map((q) => quoteTotal(q.quote_items, q.discount_cents)).filter((v) => v > 0);
  const assistant = {
    costs: {
      crew: sumOf((days ?? []).flatMap((d) => d.shoot_crew.map((c) => c.rate_cents))),
      gear: sumOf((days ?? []).flatMap((d) => d.shoot_equipment.map((g) => g.cost_cents))),
      expenses: sumOf((expenses ?? []).map((t) => t.amount_cents)),
    },
    days: days?.length ?? 0,
    total,
    kindLabel: KIND_LABEL[project.kind].toLowerCase(),
    history: { n: pastTotals.length, avg: pastTotals.length ? Math.round(sumOf(pastTotals) / pastTotals.length) : 0, min: pastTotals.length ? Math.min(...pastTotals) : 0, max: Math.max(0, ...pastTotals) },
  };
  const path = `/o/${quote.public_token}`;

  return (
    <div className="grid gap-6 xl:grid-cols-[3fr_2fr]">
      <Card title="Itens" aside={<span className={`sd-tag ${locked ? "sd-tag-aprovado" : quote.status === "enviado" ? "sd-tag-revisao" : ""}`}>{QUOTE_STATUS[quote.status]}</span>}>
        {items.length ? (
          <HScroll>
          <table className="w-full [&_td.font-mono]:whitespace-nowrap">
            <thead className="label text-ink-muted">
              <tr className="border-b border-line"><th className="px-6 py-4 text-left">Item</th><th className="px-2 text-right">Qtd</th><th className="px-2 text-right max-sm:hidden">Unitário</th><th className="px-6 text-right">Total</th>{!locked && <th />}</tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id} className="border-b border-line">
                  <td className="px-6 py-4">{i.description}<span className="small block text-ink-muted sm:hidden">{formatBRL(i.unit_price_cents)} cada</span></td>
                  <td className="px-2 text-right font-mono">{String(i.quantity).replace(".", ",")}</td>
                  <td className="px-2 text-right font-mono max-sm:hidden">{formatBRL(i.unit_price_cents)}</td>
                  <td className="px-6 text-right font-mono">{formatBRL(itemTotal(i))}</td>
                  {!locked && (
                    <td className="pr-4">
                      <form action={removeQuoteItem.bind(null, quote.id, i.id)}><button aria-label={`Remover ${i.description}`} className="sd-btn sd-btn-ghost sd-btn-sm sd-btn-icon"><Trash2 size={14} /></button></form>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
            <tfoot>
              {quote.discount_cents > 0 && <tr><td colSpan={3} className="px-6 pt-4 text-right text-ink-muted">Desconto</td><td className="px-6 pt-4 text-right font-mono">− {formatBRL(quote.discount_cents)}</td></tr>}
              <tr><td colSpan={3} className="px-6 py-4 text-right body-strong">Total</td><td className="px-6 py-4 text-right font-mono text-xl">{formatBRL(total)}</td></tr>
            </tfoot>
          </table>
          </HScroll>
        ) : (
          <Empty title="Nenhum item">Adicione do seu catálogo ou um item avulso.</Empty>
        )}

        {!locked && (
          <div className="grid gap-4 border-t border-line p-6">
            {!!catalog?.length && (
              <form action={addQuoteItem.bind(null, quote.id)} className="flex flex-wrap items-end gap-4">
                <Field label="Do catálogo" className="flex-[3]">
                  <select name="catalog_id" required className="sd-field-input">
                    {catalog.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.unit} · {formatBRL(c.price_cents)}</option>)}
                  </select>
                </Field>
                <Field label="Qtd" className="w-20 flex-none"><input name="quantity" inputMode="decimal" defaultValue="1" className="sd-field-input" /></Field>
                <SubmitButton className="sd-btn sd-btn-secondary"><Plus size={18} /> Adicionar</SubmitButton>
              </form>
            )}
            <form action={addQuoteItem.bind(null, quote.id)} className="flex flex-wrap items-end gap-4">
              <Field label="Item avulso" className="flex-[3]"><input name="description" required placeholder="Drone (meia diária)" className="sd-field-input" /></Field>
              <Field label="Qtd" className="w-20 flex-none"><input name="quantity" inputMode="decimal" defaultValue="1" className="sd-field-input" /></Field>
              <Field label="Valor (R$)" className="w-32 flex-none"><input name="unit_price" required inputMode="decimal" placeholder="0,00" className="sd-field-input" /></Field>
              <SubmitButton className="sd-btn sd-btn-secondary"><Plus size={18} /> Adicionar</SubmitButton>
            </form>
            <p className="small text-ink-muted"><Link href="/orcamentos" className="underline">Gerenciar catálogo</Link></p>
          </div>
        )}
      </Card>

      <div className="flex flex-col gap-6">
        {!locked && <PriceAssistant {...assistant} />}

        <Card title="Condições">
          <form action={saveQuoteTerms.bind(null, quote.id)} className="flex flex-col gap-4 p-6">
            <fieldset disabled={locked} className="contents">
              <Field label="Pagamento">
                <select key={custom?.name ?? quote.payment_plan} name="payment_plan" defaultValue={custom ? "keep" : quote.payment_plan} className="sd-field-input">
                  {custom && <option value="keep">{custom.name}</option>}
                  {Object.entries(PLAN_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  {(plans ?? []).filter((p) => p.name !== custom?.name).map((p) => <option key={p.id} value={`custom:${p.id}`}>{p.name}</option>)}
                </select>
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Desconto (R$)"><input name="discount" inputMode="decimal" defaultValue={reais(quote.discount_cents)} placeholder="0,00" className="sd-field-input" /></Field>
                <Field label="Válido até"><input name="valid_until" type="date" defaultValue={quote.valid_until ?? ""} className="sd-field-input" /></Field>
              </div>
              <Field label="Observações para o cliente"><textarea name="notes" rows={3} defaultValue={quote.notes ?? ""} className="sd-field-input h-auto py-2" /></Field>
              {!locked && <SubmitButton className="sd-btn sd-btn-secondary self-start">Salvar condições</SubmitButton>}
            </fieldset>
          </form>
          <p className="small border-t border-line px-6 py-4 text-ink-muted">
            Inclui {project.review_rounds_included} rodadas de revisão; extra a {formatBRL(project.extra_round_price_cents)}.
          </p>
          {!locked && (
            <div className="border-t border-line px-6 py-4">
              <Modal title="Nova forma de pagamento" keepOpen triggerClass="sd-btn sd-btn-ghost sd-btn-sm" trigger={<><Plus size={14} /> Criar forma de pagamento</>}>
                <StateForm action={savePaymentPlan}>
                  <input type="hidden" name="quote_id" value={quote.id} />
                  <Field label="Nome" hint="Como aparece para o cliente. Ex.: 40% sinal + 2x no cartão"><input name="name" required maxLength={80} className="sd-field-input" /></Field>
                  <PlanBuilder />
                  <p className="small text-ink-muted">Fica salva em Configurações → Formas de pagamento para usar em outros orçamentos.</p>
                  <SubmitButton className="sd-btn sd-btn-primary self-start">Criar e usar neste orçamento</SubmitButton>
                </StateForm>
              </Modal>
            </div>
          )}
        </Card>

        <Card title="Enviar">
          <div className="flex flex-col gap-4 p-6">
            {!locked && <p className="small text-ink-muted">O cliente recebe uma página com o orçamento, baixa o PDF e aprova ali mesmo com o nome dele. Ao aprovar, as parcelas vão para o Financeiro.</p>}
            {draft && (
              <form action={setQuoteStatus.bind(null, quote.id, "enviado")}>
                <SubmitButton className="sd-btn sd-btn-primary w-full justify-center"><Send size={18} /> Marcar como enviado e gerar link</SubmitButton>
              </form>
            )}
            {!draft && (
              <>
                {locked && <p className="small rounded-[var(--radius-xs)] bg-croma-soft px-4 py-2 text-croma-ink">Aprovado por {quote.approved_by} em {new Date(quote.approved_at!).toLocaleDateString("pt-BR")}. As parcelas foram para o Financeiro.</p>}
                <div className="flex flex-wrap gap-2">
                  <CopyLink path={path} label="Copiar link" className="sd-btn sd-btn-secondary sd-btn-sm" />
                  <Link href={path} target="_blank" className="sd-btn sd-btn-secondary sd-btn-sm"><ExternalLink size={14} /> Ver / PDF</Link>
                  <WhatsAppLink phone={project.clients?.phone} message={`Olá! Segue o orçamento de "${project.title}":`} path={path} />
                </div>
                {quote.status === "enviado" && (
                  <form action={setQuoteStatus.bind(null, quote.id, "rascunho")}><SubmitButton className="sd-btn sd-btn-ghost sd-btn-sm">Voltar para rascunho</SubmitButton></form>
                )}
              </>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
