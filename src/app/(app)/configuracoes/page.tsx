import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { Card, Field, PageHeader } from "@/components/page";
import { StateForm } from "@/components/state-form";
import { CopyLink } from "@/components/copy-link";
import { disconnectAsaas, saveAsaas, saveProfile } from "../config-actions";

export default async function SettingsPage() {
  const { supabase, org } = await requireOrg();
  const [{ data: o }, { data: integ }, { data: admin }] = await Promise.all([
    supabase.from("organizations").select("name, slug, bio, city, whatsapp, instagram, public_email, calendar_token").eq("id", org.id).single(),
    supabase.from("org_integrations").select("asaas_api_key, asaas_env, asaas_webhook_token").eq("org_id", org.id).maybeSingle(),
    supabase.rpc("is_admin", { org: org.id }),
  ]);
  if (!o) return null;
  const connected = !!integ?.asaas_api_key;

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <PageHeader kicker={org.name} title="Configurações" />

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

      <Card title="Cobrança · Asaas" aside={<span className={`sd-tag ${connected ? "sd-tag-aprovado" : ""}`}>{connected ? (integ.asaas_env === "production" ? "Conectado · produção" : "Conectado · testes") : "Desconectado"}</span>}>
        {admin ? (
          <>
            <StateForm action={saveAsaas}>
              <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
                <Field label="Ambiente">
                  <select name="env" defaultValue={integ?.asaas_env ?? "sandbox"} className="sd-field-input">
                    <option value="sandbox">Testes (sandbox)</option>
                    <option value="production">Produção</option>
                  </select>
                </Field>
                <Field label="Chave de API" hint={connected ? `Chave salva terminando em …${integ.asaas_api_key!.slice(-4)}. Deixe vazio para manter.` : "No Asaas: Integrações → Chaves de API."}>
                  <input name="api_key" type="password" autoComplete="off" className="sd-field-input" />
                </Field>
              </div>
              <button className="sd-btn sd-btn-secondary self-start">{connected ? "Atualizar" : "Conectar"}</button>
            </StateForm>
            {connected && integ && (
              <div className="flex flex-col gap-3 border-t border-line p-5">
                <p className="body-strong">Baixa automática (webhook)</p>
                <p className="small text-ink-muted">No Asaas, em Integrações → Webhooks, crie um webhook de cobranças com esta URL e este token de autenticação. Os eventos de pagamento recebido, confirmado, vencido e estornado atualizam o Financeiro sozinhos.</p>
                <div className="flex flex-wrap items-center gap-2">
                  <code className="mono-sm rounded-[var(--radius-xs)] bg-surface-sunken px-2 py-1">/api/asaas/{org.id}</code>
                  <CopyLink path={`/api/asaas/${org.id}`} label="Copiar URL" className="sd-btn sd-btn-secondary sd-btn-sm" />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <code className="mono-sm rounded-[var(--radius-xs)] bg-surface-sunken px-2 py-1">{integ.asaas_webhook_token}</code>
                  <span className="small text-ink-muted">token de autenticação</span>
                </div>
                <p className="small text-alerta-ink">O webhook só funciona com o app publicado (o Asaas não alcança o localhost).</p>
                <form action={disconnectAsaas}><button className="sd-btn sd-btn-ghost sd-btn-sm text-erro-ink">Desconectar</button></form>
              </div>
            )}
          </>
        ) : (
          <p className="small p-5 text-ink-muted">Só o dono ou um admin da produtora configura a cobrança.</p>
        )}
      </Card>

      <Card title="Agenda no Google Calendar">
        <div className="flex flex-col gap-3 p-5">
          <p className="small text-ink-muted">No Google Calendar: Outras agendas → “+” → Do URL, e cole o link. Diárias e prazos de entrega aparecem lá e se atualizam sozinhos. Não compartilhe este link.</p>
          <div className="flex flex-wrap gap-2">
            <CopyLink path={`/api/agenda/${o.calendar_token}`} label="Copiar link da agenda" className="sd-btn sd-btn-secondary sd-btn-sm" />
          </div>
        </div>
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
