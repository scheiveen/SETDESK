import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { Card, Field, PageHeader } from "@/components/page";
import { StateForm } from "@/components/state-form";
import { CopyLink } from "@/components/copy-link";
import { removeLogo, saveLogo, saveProfile } from "../../config-actions";

export default async function ProducerSettings() {
  const { supabase, org } = await requireOrg();
  const { data: o } = await supabase.from("organizations").select("name, logo_url, doc_logo_url, slug, bio, city, whatsapp, instagram, public_email").eq("id", org.id).single();
  if (!o) return null;
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Produtora" crumbs={[{ href: "/configuracoes", label: "Configurações" }]} />
      <Card title="Logo">
        <div className="flex flex-wrap items-center gap-6 p-5">
          <span className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-[24px] bg-sinal text-4xl font-extrabold" style={{ color: "var(--on-sinal)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- logo do Supabase Storage */}
            {o.logo_url ? <img src={o.logo_url} alt="" className="size-full object-cover" /> : o.name[0]?.toUpperCase()}
          </span>
          <StateForm action={saveLogo} className="flex min-w-0 flex-1 flex-col gap-3">
            <Field label="Novo logo" hint="JPG, PNG ou WebP, até 2 MB. Quadrado fica melhor. Aparece no menu lateral.">
              <input name="logo" type="file" accept="image/jpeg,image/png,image/webp" required className="sd-field-input" />
            </Field>
            <button className="sd-btn sd-btn-primary self-start">Salvar logo</button>
          </StateForm>
        </div>
        {o.logo_url && (
          <form action={removeLogo} className="border-t border-line p-5">
            <button className="sd-btn sd-btn-ghost sd-btn-sm text-erro-ink">Remover logo</button>
          </form>
        )}
        <div className="flex flex-wrap items-center gap-6 border-t border-line p-5">
          <span className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-[24px] border border-dashed border-line text-center small text-ink-muted">
            {/* eslint-disable-next-line @next/next/no-img-element -- logo do Supabase Storage */}
            {o.doc_logo_url ?? o.logo_url ? <img src={(o.doc_logo_url ?? o.logo_url)!} alt="" className="size-full object-cover" /> : "Sem logo"}
          </span>
          <StateForm action={saveLogo} className="flex min-w-0 flex-1 flex-col gap-3">
            <input type="hidden" name="target" value="docs" />
            <Field label="Logo nos documentos" hint={o.doc_logo_url ? "Portfólio, orçamentos, contratos, briefings e entregas usam este logo." : "Portfólio, orçamentos, contratos, briefings e entregas usam o mesmo logo do menu. Se quiser outro só para eles, envie aqui."}>
              <input name="logo" type="file" accept="image/jpeg,image/png,image/webp" required className="sd-field-input" />
            </Field>
            <button className="sd-btn sd-btn-secondary self-start">Usar outro nos documentos</button>
          </StateForm>
        </div>
        {o.doc_logo_url && (
          <form action={removeLogo} className="border-t border-line p-5">
            <input type="hidden" name="target" value="docs" />
            <button className="sd-btn sd-btn-ghost sd-btn-sm">Voltar a usar o logo do menu</button>
          </form>
        )}
      </Card>
      <Card title="Produtora">
        <StateForm action={saveProfile}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nome"><input name="name" required defaultValue={o.name} className="sd-field-input" /></Field>
            <Field label="Endereço do portfólio" hint={o.slug ? `/p/${o.slug}` : "Ex.: correnteza-filmes"}><input name="slug" defaultValue={o.slug ?? ""} className="sd-field-input" /></Field>
            <Field label="Cidade"><input name="city" defaultValue={o.city ?? ""} className="sd-field-input" /></Field>
            <Field label="WhatsApp"><input name="whatsapp" defaultValue={o.whatsapp ?? ""} className="sd-field-input" /></Field>
            <Field label="Instagram"><input name="instagram" defaultValue={o.instagram ?? ""} placeholder="@" className="sd-field-input" /></Field>
            <Field label="E-mail de contato"><input name="public_email" type="email" defaultValue={o.public_email ?? ""} className="sd-field-input" /></Field>
            <Field label="Sobre" className="sm:col-span-2"><textarea name="bio" rows={3} defaultValue={o.bio ?? ""} className="sd-field-input h-auto py-2" /></Field>
          </div>
          <p className="small text-ink-muted">Esses dados aparecem no portfólio, nos orçamentos e nas entregas.</p>
          <button className="sd-btn sd-btn-secondary self-start">Salvar</button>
        </StateForm>
      </Card>


      {o.slug && (
        <Card title="Portfólio">
          <div className="flex flex-wrap gap-2 p-5">
            <Link href={`/p/${o.slug}`} target="_blank" className="sd-btn sd-btn-secondary sd-btn-sm"><ExternalLink size={14} /> Abrir portfólio</Link>
            <CopyLink path={`/p/${o.slug}`} label="Copiar link (bio)" className="sd-btn sd-btn-secondary sd-btn-sm" />
          </div>
        </Card>
      )}
    </div>
  );
}
