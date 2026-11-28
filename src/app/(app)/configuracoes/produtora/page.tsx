import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { Card, Field, PageHeader } from "@/components/page";
import { StateForm } from "@/components/state-form";
import { CopyLink } from "@/components/copy-link";
import { saveProfile } from "../../config-actions";

export default async function ProducerSettings() {
  const { supabase, org } = await requireOrg();
  const { data: o } = await supabase.from("organizations").select("name, slug, bio, city, whatsapp, instagram, public_email").eq("id", org.id).single();
  if (!o) return null;
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Produtora" crumbs={[{ href: "/configuracoes", label: "Configurações" }]} />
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
