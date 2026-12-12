import { SubmitButton } from "@/components/submit-button";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { formatBRL } from "@/lib/format";
import { QUOTE_STATUS, quoteTotal } from "@/lib/quote";
import { Card, Empty, Field, PageHeader, Row } from "@/components/page";
import { EditRow } from "@/components/edit-row";
import { deleteCatalogItem, saveCatalogItem } from "../orcamento-actions";

const reais = (c: number) => (c / 100).toFixed(2).replace(".", ",");
const TAG = { rascunho: "", enviado: "sd-tag-revisao", aprovado: "sd-tag-aprovado", recusado: "sd-tag-atrasado" } as const;

function CatalogFields({ c }: { c?: { name: string; unit: string; price_cents: number } }) {
  return (
    <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
      <Field label="Item"><input name="name" required placeholder="Diária de captação" defaultValue={c?.name} className="sd-field-input" /></Field>
      <Field label="Unidade"><input name="unit" placeholder="diária, minuto final…" defaultValue={c?.unit} className="sd-field-input" /></Field>
      <Field label="Preço (R$)"><input name="price" required inputMode="decimal" defaultValue={c ? reais(c.price_cents) : ""} className="sd-field-input" /></Field>
    </div>
  );
}

export default async function QuotesPage() {
  const { supabase } = await requireOrg();
  const [{ data: quotes }, { data: catalog }] = await Promise.all([
    supabase.from("quotes").select("id, status, discount_cents, created_at, projects(id, title, clients(name)), quote_items(quantity, unit_price_cents)").order("created_at", { ascending: false }),
    supabase.from("catalog_items").select("id, name, unit, price_cents").order("name"),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Orçamentos" />
      <Card title="Orçamentos">
        {quotes?.length ? (
          quotes.map((q) => (
            <Row key={q.id}>
              <Link href={`/projetos/${q.projects?.id}/orcamento`} className="min-w-0 flex-1 hover:underline">
                <p className="body-strong">{q.projects?.title}</p>
                <p className="small text-ink-muted">{q.projects?.clients?.name ?? "Sem cliente"}</p>
              </Link>
              <span className="font-mono">{formatBRL(quoteTotal(q.quote_items, q.discount_cents))}</span>
              <span className={`sd-tag ${TAG[q.status]}`}>{QUOTE_STATUS[q.status]}</span>
            </Row>
          ))
        ) : (
          <Empty title="Nenhum orçamento ainda">Crie pelo projeto, na aba Orçamento.</Empty>
        )}
      </Card>

      <Card title="Catálogo de itens">
        <form action={saveCatalogItem.bind(null, null)} className="flex flex-col gap-3 border-b border-line p-5">
          <CatalogFields />
          <SubmitButton className="sd-btn sd-btn-secondary self-start"><Plus size={18} /> Adicionar ao catálogo</SubmitButton>
        </form>
        {catalog?.length ? (
          catalog.map((c) => (
            <EditRow
              key={c.id}
              summary={<div className="flex justify-between gap-3"><span className="body-strong">{c.name} <span className="small text-ink-muted">· {c.unit}</span></span><span className="font-mono">{formatBRL(c.price_cents)}</span></div>}
              editForm={<form action={saveCatalogItem.bind(null, c.id)} className="flex flex-col gap-3"><CatalogFields c={c} /><SubmitButton className="sd-btn sd-btn-secondary self-start">Salvar</SubmitButton></form>}
              onDelete={deleteCatalogItem.bind(null, c.id)}
            />
          ))
        ) : (
          <Empty title="Catálogo vazio">Ex.: diária de captação, edição por minuto final, color, motion, drone, trilha licenciada, deslocamento.</Empty>
        )}
      </Card>
    </div>
  );
}
