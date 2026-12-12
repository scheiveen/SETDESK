import { SubmitButton } from "@/components/submit-button";
import { CalendarDays } from "lucide-react";
import { accountLabel, listAccounts, PLATFORM_LABEL, type ZAccount } from "@/lib/zernio";
import { requireOrg } from "@/lib/org";
import { googleConfigured } from "@/lib/google";
import { Card, Field, PageHeader } from "@/components/page";
import { StateForm } from "@/components/state-form";
import { CopyLink } from "@/components/copy-link";
import { HowTo } from "@/components/how-to";
import { disconnectAi, disconnectAsaas, disconnectGoogle, disconnectZernio, saveAsaas, saveZernio, syncGoogleNow } from "../../config-actions";

// Logo de cada serviço conectado (arquivos em public/brand/conectores).
// eslint-disable-next-line @next/next/no-img-element -- ícone estático pequeno
const logo = (file: string, alt: string) => <img src={`/brand/conectores/${file}`} alt={alt} width={24} height={24} className="size-6 shrink-0 rounded-[6px] border border-line object-contain" />;
const ext = (href: string, label: string) => <a href={href} target="_blank" rel="noreferrer" className="text-[var(--accent-ink)] underline underline-offset-2">{label}</a>;
const GOOGLE_MSG: Record<string, { tone: string; text: string }> = {
  ok: { tone: "bg-croma-soft text-croma-ink", text: "Google Calendar conectado. Seus compromissos já aparecem na Agenda." },
  cancelado: { tone: "bg-alerta-soft text-alerta-ink", text: "Conexão cancelada no Google. Nada mudou." },
  erro: { tone: "bg-erro-soft text-erro-ink", text: "Não foi possível conectar. Tente de novo; se repetir, confira o passo a passo." },
};

export default async function IntegrationsSettings({ searchParams }: PageProps<"/configuracoes/integracoes">) {
  const { google } = await searchParams;
  const { supabase, org } = await requireOrg();
  const [{ data: integ }, { data: admin }, { data: gconn }, { data: grants }] = await Promise.all([
    supabase.from("org_integrations").select("asaas_api_key, asaas_env, asaas_webhook_token, zernio_api_key").eq("org_id", org.id).maybeSingle(),
    supabase.rpc("is_admin", { org: org.id }),
    supabase.from("google_connections").select("email, synced_at").maybeSingle(),
    supabase.auth.oauth.listGrants(), // sem o servidor OAuth ligado volta erro: a lista fica vazia
  ]);
  const asaasOn = !!integ?.asaas_api_key;
  const googleOn = !!gconn;
  const zernioOn = !!integ?.zernio_api_key;
  const zAccounts: ZAccount[] | null = zernioOn ? await listAccounts(integ!.zernio_api_key!).catch(() => null) : null;
  const msg = typeof google === "string" ? GOOGLE_MSG[google] : undefined;
  const status = (on: boolean, text: string) => <span className={`sd-tag ${on ? "sd-tag-aprovado" : ""}`}>{on ? text : "Desconectado"}</span>;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Integrações" crumbs={[{ href: "/configuracoes", label: "Configurações" }]} />
      {msg && <p role="status" className={`rounded-[var(--radius-sm)] px-5 py-4 ${msg.tone}`}>{msg.text}</p>}
      

      <div className="grid items-start gap-6 xl:grid-cols-2 [&>*]:min-w-0">
        {/* Google Calendar */}
        <Card title={<span className="flex items-center gap-2">{logo("google-calendar.png", "Google Calendar")} Google Calendar</span>} aside={status(googleOn, "Conectado")}>
          <div className={`flex flex-col p-5 ${googleOn ? "gap-3" : "gap-5"}`}>
            {!googleOn && <p className="text-ink-muted">Veja seus compromissos do Google na Agenda do SETDESK, crie e edite eventos por aqui, e as diárias e entregas aparecem no seu Google Calendar sozinhas.</p>}
            {!googleConfigured() && process.env.NODE_ENV === "production" ? (
              <p className="rounded-[var(--radius-sm)] bg-surface-sunken px-4 py-3 text-ink-muted">A conexão com o Google Calendar ainda não está disponível. Volte em breve.</p>
            ) : !googleConfigured() ? (
              <HowTo
                title="Só para o criador do SETDESK · configuração única (usuários nunca veem isto)"
                open
                steps={[
                  <>No {ext("https://console.cloud.google.com/projectcreate", "Google Cloud Console")}, crie um projeto (ex.: “SETDESK”).</>,
                  <>Ative a {ext("https://console.cloud.google.com/apis/library/calendar-json.googleapis.com", "Google Calendar API")} nesse projeto.</>,
                  <>Em {ext("https://console.cloud.google.com/auth/branding", "Tela de consentimento OAuth")}, preencha nome do app e e-mail. Em Público-alvo, adicione o seu e-mail como usuário de teste.</>,
                  <>Em {ext("https://console.cloud.google.com/auth/clients", "Clientes")}, crie um cliente OAuth do tipo <b>Aplicativo da Web</b> e, em URIs de redirecionamento, cole <code className="mono-sm">http://localhost:3000/api/google/callback</code> e <code className="mono-sm">{process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/callback</code> (este é o do “Entrar com Google”), e depois os do endereço publicado.</>,
                  <>Copie o ID e a chave secreta para o <code className="mono-sm">.env.local</code> como <code className="mono-sm">GOOGLE_CLIENT_ID</code> e <code className="mono-sm">GOOGLE_CLIENT_SECRET</code> e reinicie o servidor.</>,
                ]}
              />
            ) : googleOn ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="body-strong truncate">{gconn?.email ?? "Conta Google"}</p>
                  <p className="small text-ink-muted">Sincronizado {gconn?.synced_at ? new Date(gconn.synced_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }) : "—"}</p>
                </div>
                <div className="flex flex-wrap items-start gap-2">
                  <StateForm action={syncGoogleNow} className="flex flex-col gap-2"><SubmitButton className="sd-btn sd-btn-secondary sd-btn-sm">Sincronizar</SubmitButton></StateForm>
                  <form action={disconnectGoogle}><SubmitButton className="sd-btn sd-btn-ghost sd-btn-sm text-erro-ink">Desconectar</SubmitButton></form>
                </div>
              </div>
            ) : (
              <>
                <HowTo open steps={[
                  <>Clique em <b>Conectar minha agenda Google</b>. Cada pessoa da equipe conecta a própria conta.</>,
                  <>Escolha sua conta Google e clique em <b>Permitir</b>.</>,
                  <>Pronto. Seus compromissos aparecem na Agenda do SETDESK, e diárias e entregas aparecem no seu Google Calendar (no celular também).</>,
                ]} />
                <a href="/api/google/connect" className="sd-btn sd-btn-primary self-start"><CalendarDays size={18} /> Conectar minha agenda Google</a>
              </>
            )}
          </div>
        </Card>

        {/* Asaas */}
        <Card title={<span className="flex items-center gap-2">{logo("asaas.png", "Asaas")} Cobrança · Asaas</span>} aside={status(asaasOn, integ?.asaas_env === "production" ? "Conectado · produção" : "Conectado · testes")}>
          <div className={`flex flex-col p-5 ${asaasOn ? "gap-3" : "gap-5"}`}>
            {asaasOn && integ && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="body-strong">{integ.asaas_env === "production" ? "Conta real" : "Ambiente de testes"} · chave …{integ.asaas_api_key!.slice(-4)}</p>
                  <p className="small text-ink-muted">Cobranças e baixa automática ligadas</p>
                </div>
                {admin && <form action={disconnectAsaas}><SubmitButton className="sd-btn sd-btn-ghost sd-btn-sm text-erro-ink">Desconectar</SubmitButton></form>}
              </div>
            )}
            {!asaasOn && <><p className="text-ink-muted">Gera cobrança por Pix, boleto ou cartão direto do Financeiro e dá baixa sozinho quando o cliente paga.</p>
            <HowTo open steps={[
              <>Entre na sua conta do {ext("https://www.asaas.com/login", "Asaas")} (ou crie uma, é grátis).</>,
              <>No menu, vá em <b>Integrações → Chaves de API</b>, clique em <b>Gerar chave</b> e copie.</>,
              <>Cole aqui embaixo e clique em <b>Conectar</b>. Pronto: o SETDESK testa a chave e liga a baixa automática sozinho.</>,
            ]} /></>}
            {!admin && <p className="small text-ink-muted">Só o dono ou um admin da produtora conecta o Asaas.</p>}
            {admin && (
              <details className="sd-collapse" open={!asaasOn}>
              {asaasOn ? <summary className="label cursor-pointer text-ink-muted">Trocar chave</summary> : <summary hidden />}
              <StateForm action={saveAsaas} className={`flex flex-col gap-4 ${asaasOn ? "pt-3" : ""}`}>
                <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
                  <Field label="Ambiente">
                    <select name="env" defaultValue={integ?.asaas_env ?? "production"} className="sd-field-input">
                      <option value="production">Conta real</option>
                      <option value="sandbox">Testes (sandbox)</option>
                    </select>
                  </Field>
                  <Field label="Chave de API" hint={asaasOn ? `Chave salva terminando em …${integ!.asaas_api_key!.slice(-4)}. Deixe vazio para manter.` : "Começa com $aact_"}>
                    <input name="api_key" type="password" autoComplete="off" className="sd-field-input" />
                  </Field>
                </div>
                <SubmitButton className="sd-btn sd-btn-primary self-start">{asaasOn ? "Atualizar" : "Conectar"}</SubmitButton>
              </StateForm>
              </details>
            )}
            {admin && asaasOn && integ && (
              <details className="sd-collapse flex flex-col gap-3">
                <summary className="label cursor-pointer text-ink-muted">Detalhes técnicos (webhook)</summary>
                <p className="small text-ink-muted">O SETDESK cria este webhook no Asaas sozinho. Só use estes dados se o suporte pedir.</p>
                <div className="flex flex-wrap items-center gap-2">
                  <code className="mono-sm rounded-[var(--radius-xs)] bg-surface-sunken px-2 py-1">/api/asaas/{org.id}</code>
                  <CopyLink path={`/api/asaas/${org.id}`} label="Copiar URL" className="sd-btn sd-btn-secondary sd-btn-sm" />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <code className="mono-sm rounded-[var(--radius-xs)] bg-surface-sunken px-2 py-1">{integ.asaas_webhook_token}</code>
                  <span className="small text-ink-muted">token de autenticação</span>
                </div>
              </details>
            )}
          </div>
        </Card>

        {/* Zernio */}
        <Card title={<span className="flex items-center gap-2">{logo("zernio.svg", "Zernio")} Redes sociais · Zernio</span>} aside={status(zernioOn, "Conectado")}>
          <div className={`flex flex-col p-5 ${zernioOn ? "gap-3" : "gap-5"}`}>
            {zernioOn ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="body-strong">{zAccounts === null ? "Não foi possível ler as redes agora" : zAccounts.length ? zAccounts.length === 1 ? "1 rede conectada" : `${zAccounts.length} redes conectadas` : "Nenhuma rede conectada no Zernio"}</p>
                    <p className="small text-ink-muted">{zAccounts?.length ? zAccounts.map((a) => `${PLATFORM_LABEL[a.platform] ?? a.platform} ${accountLabel(a)}`).join(" · ") : <>Conecte Instagram, TikTok, YouTube… em {ext("https://zernio.com/dashboard", "zernio.com")}</>}</p>
                  </div>
                  {admin && <form action={disconnectZernio}><SubmitButton className="sd-btn sd-btn-ghost sd-btn-sm text-erro-ink">Desconectar</SubmitButton></form>}
                </div>
                <p className="small text-ink-muted">Para postar, vá em Portfólio → Publicar nas redes.</p>
              </>
            ) : (
              <>
                <p className="text-ink-muted">Publique e agende posts no Instagram, TikTok, YouTube, LinkedIn e outras redes direto do SETDESK.</p>
                <HowTo open steps={[
                  <>Crie sua conta no {ext("https://zernio.com", "Zernio")} (grátis para até 2 redes) e conecte suas redes por lá.</>,
                  <>Abra {ext("https://zernio.com/dashboard/api-keys", "API keys")} e clique em <b>Create API key</b>. Copie a chave (começa com <code className="mono-sm">sk_</code>; ela só aparece uma vez).</>,
                  <>Cole aqui embaixo e clique em <b>Conectar</b>. O SETDESK confere a chave e mostra suas redes.</>,
                ]} />
                {admin ? (
                  <StateForm action={saveZernio} className="flex flex-col gap-4">
                    <Field label="Chave de API do Zernio"><input name="zernio_key" type="password" autoComplete="off" required className="sd-field-input" /></Field>
                    <SubmitButton className="sd-btn sd-btn-primary self-start">Conectar</SubmitButton>
                  </StateForm>
                ) : <p className="small text-ink-muted">Só o dono ou um admin da produtora conecta o Zernio.</p>}
              </>
            )}
          </div>
        </Card>

        {/* Claude e ChatGPT (conector MCP) */}
        <Card title={<span className="flex items-center gap-2">{logo("claude.png", "Claude")}{logo("chatgpt.png", "ChatGPT")} Claude e ChatGPT</span>} aside={status(!!grants?.length, "Conectado")}>
          <div className="flex flex-col gap-4 p-5">
            <p className="text-ink-muted">Converse com a sua produtora: “quais cobranças estão vencidas?”, “qual job deu prejuízo?”, “cria um projeto pro cliente X com gravação dia 15”. A IA só consulta e cria (clientes, projetos, diárias e orçamentos em rascunho); ela não apaga nada nem envia nada ao cliente.</p>
            {grants?.map((g) => (
              <div key={g.client.id} className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="body-strong">{g.client.name || "Conector"}</p>
                  <p className="small text-ink-muted">Conectado em {new Date(g.granted_at).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}</p>
                </div>
                <form action={disconnectAi.bind(null, g.client.id)}><SubmitButton className="sd-btn sd-btn-ghost sd-btn-sm text-erro-ink">Desconectar</SubmitButton></form>
              </div>
            ))}
            <CopyLink path="/api/mcp" label="Copiar endereço do conector" className="sd-btn sd-btn-secondary sd-btn-sm self-start" />
            <HowTo open={!grants?.length} steps={[
              <>Copie o endereço do conector no botão acima.</>,
              <><b>No Claude:</b> abra Configurações › <b>Plugins</b>, adicione um conector personalizado, dê o nome “SETDESK” e cole o endereço.</>,
              <><b>No ChatGPT:</b> em Configurações › Apps e conectores, ligue o <b>modo de desenvolvedor</b> (em Avançado), clique em <b>Criar</b>, dê o nome “SETDESK” e cole o endereço.</>,
              <>Clique em <b>Conectar</b>: abre o SETDESK para você entrar e clicar em <b>Permitir</b>. Pronto, é só conversar.</>,
            ]} />
            <p className="small text-ink-muted">Cada pessoa conecta a própria conta, e a IA vê só o que essa pessoa vê no SETDESK. Os dados que ela ler vão para a empresa da IA (Anthropic ou OpenAI).</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
