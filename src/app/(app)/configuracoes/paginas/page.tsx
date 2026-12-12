import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { Card, Field, PageHeader } from "@/components/page";
import { StateForm } from "@/components/state-form";
import { SubmitButton } from "@/components/submit-button";
import { BrandPicker } from "@/components/brand-picker";
import { MenuEditor } from "@/components/menu-editor";
import { DEFAULT_ACCENT } from "@/lib/accent";
import { type Block, PORTFOLIO_SECTIONS, QUOTE_SECTIONS, parsePage } from "@/lib/public-page";
import { saveBrand, savePublicPage } from "../../config-actions";

const area = "sd-field-input h-auto py-2";

function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((b, i) => (
    <fieldset key={i} className="grid gap-3 rounded-[var(--radius-md)] border border-line p-4">
      <legend className="sd-field-label px-1">Bloco de texto {i + 1}</legend>
      <Field label="Título"><input name={`b${i}t`} defaultValue={b.title} maxLength={80} placeholder="Ex.: O que não está incluído" className="sd-field-input" /></Field>
      <Field label="Texto" hint="Em branco, o bloco não aparece."><textarea name={`b${i}x`} rows={4} maxLength={2000} defaultValue={b.text} className={area} /></Field>
    </fieldset>
  ));
}

function Save({ label }: { label: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <SubmitButton className="sd-btn sd-btn-primary">{label}</SubmitButton>
      <button name="reset" value="1" formNoValidate className="sd-btn sd-btn-ghost">Voltar ao padrão</button>
    </div>
  );
}

export default async function ClientPagesSettings() {
  const { supabase, org } = await requireOrg();
  const [{ data: o }, { data: lastQuote }] = await Promise.all([
    supabase.from("organizations").select("name, slug, logo_url, doc_logo_url, brand_color, brand_theme, public_page").eq("id", org.id).single(),
    supabase.from("quotes").select("public_token").eq("org_id", org.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  if (!o) return null;
  const cfg = parsePage(o.public_page);
  const see = "sd-btn sd-btn-ghost sd-btn-sm";
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Páginas do cliente" crumbs={[{ href: "/configuracoes", label: "Configurações" }]} />
      <p className="max-w-2xl text-ink-muted">É o que o seu cliente vê ao abrir um link seu. Tudo aqui vale para os links novos e para os que você já enviou. Campo em branco usa o texto padrão.</p>

      <Card title="Cores">
        <StateForm action={saveBrand}>
          <BrandPicker color={o.brand_color ?? DEFAULT_ACCENT} theme={o.brand_theme === "papel" ? "papel" : "ilha"} bg={cfg.bg} org={o.name} logo={o.doc_logo_url ?? o.logo_url} />
          <SubmitButton className="sd-btn sd-btn-primary self-start">Salvar cores</SubmitButton>
        </StateForm>
      </Card>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card title="Orçamento" aside={lastQuote && <Link href={`/o/${lastQuote.public_token}`} target="_blank" className={see}><ExternalLink size={14} /> Ver o último</Link>}>
          <StateForm action={savePublicPage.bind(null, "quote")}>
            <Field label="Mensagem de abertura" hint="Aparece no topo, logo abaixo do título do projeto."><textarea name="intro" rows={3} maxLength={1000} defaultValue={cfg.quote.intro} placeholder="Ex.: Obrigado pela conversa! Segue a proposta que montamos para vocês." className={area} /></Field>
            <div className="sd-field">
              <span className="sd-field-label">Seções e ordem</span>
              <span className="sd-field-hint">Desmarque o que não quer mostrar e use as setas para mudar a ordem. O botão de aprovar fica sempre no fim.</span>
              <MenuEditor key={cfg.quote.order.join()} name="order" items={QUOTE_SECTIONS} initial={cfg.quote.order} locked={["valor"]} />
            </div>
            <Field label="Como funciona" hint="Um passo por linha, no formato Título: descrição (até 6). Em branco, usamos os 4 passos padrão."><textarea name="steps" rows={4} maxLength={1000} defaultValue={cfg.quote.steps} placeholder={"Reunião de alinhamento: fechamos roteiro e datas\nGravação: 1 diária com equipe completa"} className={area} /></Field>
            <Blocks blocks={cfg.quote.blocks} />
            <Field label="Mensagem final" hint="Aparece antes do botão de aprovar."><textarea name="closing" rows={3} maxLength={600} defaultValue={cfg.quote.closing} placeholder="Ex.: Qualquer ajuste, é só chamar no WhatsApp." className={area} /></Field>
            <Save label="Salvar orçamento" />
          </StateForm>
        </Card>

        <div className="flex flex-col gap-6">
          <Card title="Portfólio" aside={o.slug && <Link href={`/p/${o.slug}`} target="_blank" className={see}><ExternalLink size={14} /> Ver</Link>}>
            <StateForm action={savePublicPage.bind(null, "portfolio")}>
              <div className="sd-field">
                <span className="sd-field-label">Seções e ordem</span>
                <MenuEditor key={cfg.portfolio.order.join()} name="order" items={PORTFOLIO_SECTIONS} initial={cfg.portfolio.order} />
              </div>
              <Field label="Título dos trabalhos"><input name="worksTitle" maxLength={60} defaultValue={cfg.portfolio.worksTitle} placeholder="Trabalhos" className="sd-field-input" /></Field>
              <Field label="Chamada do pedido de orçamento"><input name="ctaTitle" maxLength={80} defaultValue={cfg.portfolio.ctaTitle} placeholder="Vamos fazer seu vídeo?" className="sd-field-input" /></Field>
              <Field label="Texto do pedido de orçamento"><textarea name="ctaText" rows={2} maxLength={300} defaultValue={cfg.portfolio.ctaText} placeholder="Conte o que você precisa." className={area} /></Field>
              <Blocks blocks={cfg.portfolio.blocks} />
              <Save label="Salvar portfólio" />
            </StateForm>
          </Card>

          <Card title="Briefing, contrato, entrega e rodapé">
            <StateForm action={savePublicPage.bind(null, "other")}>
              <Field label="Abertura do briefing"><textarea name="briefing" rows={2} maxLength={600} defaultValue={cfg.briefing.intro} placeholder="Responda com calma. Quanto mais detalhe, mais preciso fica o orçamento." className={area} /></Field>
              <Field label="Recado no contrato" hint="Aparece acima do contrato, fora do texto assinado."><textarea name="contract" rows={2} maxLength={600} defaultValue={cfg.contract.intro} className={area} /></Field>
              <Field label="Recado na entrega" hint="Aparece em todas as entregas, depois da mensagem de cada uma."><textarea name="delivery" rows={2} maxLength={600} defaultValue={cfg.delivery.intro} placeholder="Ex.: Marca a gente quando postar!" className={area} /></Field>
              <Field label="Rodapé" hint="Em todas as páginas. Ex.: CNPJ, endereço, site."><textarea name="footer" rows={2} maxLength={300} defaultValue={cfg.footer} className={area} /></Field>
              <SubmitButton className="sd-btn sd-btn-primary self-start">Salvar</SubmitButton>
            </StateForm>
          </Card>
        </div>
      </div>
    </div>
  );
}
