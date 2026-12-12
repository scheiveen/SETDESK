import Link from "next/link";
import { PhoneInput } from "@/components/phone-input";
import { ExternalLink } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { Card, Field, PageHeader } from "@/components/page";
import { StateForm } from "@/components/state-form";
import { CopyLink } from "@/components/copy-link";
import { ImageField } from "@/components/image-field";
import { BrandPicker } from "@/components/brand-picker";
import { DEFAULT_ACCENT } from "@/lib/accent";
import { removeLogo, saveBrand, saveLegal, saveLogo, saveProfile } from "../../config-actions";

export default async function ProducerSettings() {
  const { supabase, org } = await requireOrg();
  const { data: o } = await supabase.from("organizations").select("name, logo_url, doc_logo_url, legal_name, document, address, legal_rep, legal_rep_document, pix_key, bank_info, slug, bio, city, whatsapp, instagram, public_email").eq("id", org.id).single();
  if (!o) return null;
  // em consulta separada: a tela continua abrindo se a migração da marca ainda não estiver no banco
  const { data: brand } = await supabase.from("organizations").select("brand_color, brand_theme").eq("id", org.id).maybeSingle();
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Produtora" crumbs={[{ href: "/configuracoes", label: "Configurações" }]} />
      <Card title="Logo">
        <StateForm action={saveLogo} className="flex flex-wrap items-center gap-6 p-5">
          <ImageField name="logo" current={o.logo_url} fallback={o.name[0]?.toUpperCase()} label="Novo logo" hint="JPG, PNG ou WebP, até 2 MB. Quadrado fica melhor. Aparece no menu lateral."
            boxClass="grid size-24 shrink-0 place-items-center overflow-hidden rounded-[24px] bg-sinal text-4xl font-extrabold" boxStyle={{ color: "var(--on-sinal)" }}>
            <button className="sd-btn sd-btn-primary self-start">Salvar logo</button>
          </ImageField>
        </StateForm>
        {o.logo_url && (
          <form action={removeLogo} className="border-t border-line p-5">
            <button className="sd-btn sd-btn-ghost sd-btn-sm text-erro-ink">Remover logo</button>
          </form>
        )}
        <StateForm action={saveLogo} className="flex flex-wrap items-center gap-6 border-t border-line p-5">
          <input type="hidden" name="target" value="docs" />
          <ImageField name="logo" current={o.doc_logo_url ?? o.logo_url} fallback="Sem logo" label="Logo nos documentos"
            hint={o.doc_logo_url ? "Portfólio, orçamentos, contratos, briefings e entregas usam este logo." : "Portfólio, orçamentos, contratos, briefings e entregas usam o mesmo logo do menu. Se quiser outro só para eles, envie aqui."}
            boxClass="grid size-24 shrink-0 place-items-center overflow-hidden rounded-[24px] border border-dashed border-line text-center small text-ink-muted">
            <button className="sd-btn sd-btn-secondary self-start">Usar outro nos documentos</button>
          </ImageField>
        </StateForm>
        {o.doc_logo_url && (
          <form action={removeLogo} className="border-t border-line p-5">
            <input type="hidden" name="target" value="docs" />
            <button className="sd-btn sd-btn-ghost sd-btn-sm">Voltar a usar o logo do menu</button>
          </form>
        )}
      </Card>
      <Card title="Marca nas páginas do cliente">
        <StateForm action={saveBrand}>
          <p className="text-ink-muted">Orçamentos, contratos, briefings, entregas, revisões e o portfólio abrem com a sua cor e o seu logo, no fundo que você escolher, em qualquer aparelho.</p>
          <BrandPicker color={brand?.brand_color ?? DEFAULT_ACCENT} theme={brand?.brand_theme === "papel" ? "papel" : "ilha"} org={o.name} logo={o.doc_logo_url ?? o.logo_url} />
          <div className="flex flex-wrap items-center gap-3">
            <button className="sd-btn sd-btn-primary">Salvar marca</button>
            {o.slug && <Link href={`/p/${o.slug}`} target="_blank" className="sd-btn sd-btn-ghost sd-btn-sm"><ExternalLink size={14} /> Ver no portfólio</Link>}
          </div>
        </StateForm>
      </Card>
      <Card title="Produtora">
        <StateForm action={saveProfile}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nome"><input name="name" required defaultValue={o.name} className="sd-field-input" /></Field>
            <Field label="Endereço do portfólio" hint={o.slug ? `/p/${o.slug}` : "Ex.: correnteza-filmes"}><input name="slug" defaultValue={o.slug ?? ""} className="sd-field-input" /></Field>
            <Field label="Cidade"><input name="city" defaultValue={o.city ?? ""} className="sd-field-input" /></Field>
            <Field label="WhatsApp"><PhoneInput name="whatsapp" defaultValue={o.whatsapp} /></Field>
            <Field label="Instagram"><input name="instagram" defaultValue={o.instagram ?? ""} placeholder="@" className="sd-field-input" /></Field>
            <Field label="E-mail de contato"><input name="public_email" type="email" defaultValue={o.public_email ?? ""} className="sd-field-input" /></Field>
            <Field label="Sobre" className="sm:col-span-2"><textarea name="bio" rows={3} defaultValue={o.bio ?? ""} className="sd-field-input h-auto py-2" /></Field>
          </div>
          <p className="small text-ink-muted">Esses dados aparecem no portfólio, nos orçamentos e nas entregas.</p>
          <button className="sd-btn sd-btn-secondary self-start">Salvar</button>
        </StateForm>
      </Card>


      <Card title="Dados para contratos e pagamento">
        <StateForm action={saveLegal}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Razão social ou nome completo"><input name="legal_name" defaultValue={o.legal_name ?? ""} className="sd-field-input" /></Field>
            <Field label="CNPJ ou CPF"><input name="document" inputMode="numeric" defaultValue={o.document ?? ""} className="sd-field-input" /></Field>
            <Field label="Endereço completo" hint="Rua, número, bairro, cidade, UF e CEP" className="sm:col-span-2"><input name="address" defaultValue={o.address ?? ""} className="sd-field-input" /></Field>
            <Field label="Responsável legal" hint="Quem assina os contratos"><input name="legal_rep" defaultValue={o.legal_rep ?? ""} className="sd-field-input" /></Field>
            <Field label="CPF do responsável"><input name="legal_rep_document" inputMode="numeric" defaultValue={o.legal_rep_document ?? ""} className="sd-field-input" /></Field>
            <Field label="Chave Pix"><input name="pix_key" defaultValue={o.pix_key ?? ""} className="sd-field-input" /></Field>
            <Field label="Dados bancários" hint="Banco, agência e conta"><input name="bank_info" defaultValue={o.bank_info ?? ""} className="sd-field-input" /></Field>
          </div>
          <p className="small text-ink-muted">Entram automaticamente nos contratos. A chave Pix e os dados bancários aparecem para o cliente na página do orçamento.</p>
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
