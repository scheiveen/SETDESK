import { SubmitButton } from "@/components/submit-button";
import Link from "next/link";
import { ExternalLink, Plus } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { Card, Empty, Field, PageHeader } from "@/components/page";
import { EditRow } from "@/components/edit-row";
import { CopyLink } from "@/components/copy-link";
import { SocialPanel } from "@/components/social-panel";
import { deletePortfolioItem, savePortfolioItem } from "../portfolio-actions";

type I = { title?: string; client?: string | null; year?: number | null; video_url?: string; published?: boolean };

function ItemFields({ i = {} }: { i?: I }) {
  return (
    <div className="grid gap-4 sm:grid-cols-4">
      <Field label="Título" className="sm:col-span-2"><input name="title" required defaultValue={i.title} className="sd-field-input" /></Field>
      <Field label="Cliente"><input name="client" defaultValue={i.client ?? ""} className="sd-field-input" /></Field>
      <Field label="Ano"><input name="year" inputMode="numeric" defaultValue={i.year ?? ""} className="sd-field-input" /></Field>
      <Field label="Link do vídeo (Vimeo ou YouTube)" className="sm:col-span-3"><input name="video_url" type="url" required defaultValue={i.video_url} className="sd-field-input" /></Field>
      <label className="flex items-center gap-2 self-end pb-2.5 text-sm"><input type="checkbox" name="published" defaultChecked={i.published ?? true} className="size-4 accent-[var(--sinal)]" /> Publicado</label>
    </div>
  );
}

export default async function PortfolioAdmin() {
  const { supabase, org } = await requireOrg();
  const [{ data: items }, { data: o }, { data: integ }] = await Promise.all([
    supabase.from("portfolio_items").select("id, title, client, year, video_url, published").order("position"),
    supabase.from("organizations").select("slug").eq("id", org.id).single(),
    supabase.from("org_integrations").select("zernio_api_key").eq("org_id", org.id).maybeSingle(),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
       
        title="Portfólio"
        actions={o?.slug ? (
          <>
            <CopyLink path={`/p/${o.slug}`} label="Copiar link (bio)" />
            <Link href={`/p/${o.slug}`} target="_blank" className="sd-btn sd-btn-primary"><ExternalLink size={16} /> Ver página</Link>
          </>
        ) : null}
      />
      {!o?.slug && (
        <p className="rounded-[var(--radius-md)] bg-alerta-soft px-5 py-4 text-alerta-ink">
          Defina o endereço da sua página em <Link href="/configuracoes/produtora" className="underline">Configurações → Produtora</Link> para publicar o portfólio.
        </p>
      )}
      <SocialPanel apiKey={integ?.zernio_api_key ?? null} />
      <Card title="Adicionar vídeo">
        <form action={savePortfolioItem.bind(null, null)} className="flex flex-col gap-4 p-5">
          <ItemFields />
          <SubmitButton className="sd-btn sd-btn-secondary self-start"><Plus size={16} /> Adicionar</SubmitButton>
        </form>
      </Card>
      <Card title={`Vídeos (${items?.length ?? 0})`}>
        {items?.length ? items.map((i) => (
          <EditRow
            key={i.id}
            summary={<div className="flex items-center gap-3"><span className="body-strong flex-1">{i.title}</span><span className="small text-ink-muted">{[i.client, i.year].filter(Boolean).join(" · ")}</span>{!i.published && <span className="sd-tag">Oculto</span>}</div>}
            editForm={<form action={savePortfolioItem.bind(null, i.id)} className="flex flex-col gap-4"><ItemFields i={i} /><SubmitButton className="sd-btn sd-btn-secondary self-start">Salvar</SubmitButton></form>}
            onDelete={deletePortfolioItem.bind(null, i.id)}
          />
        )) : <Empty title="Nenhum vídeo ainda">Adicione o primeiro trabalho no formulário acima.</Empty>}
      </Card>
    </div>
  );
}
