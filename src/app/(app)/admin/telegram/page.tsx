import { FileText, Send } from "lucide-react";
import { requirePlatformAdmin } from "@/lib/org";
import { Card, Empty, Field, PageHeader } from "@/components/page";
import { AdminTabs } from "@/components/admin-tabs";
import { StateForm } from "@/components/state-form";
import { HowTo } from "@/components/how-to";
import { tg } from "@/lib/telegram";
import { AutoRefresh, ChatComposer } from "./chat";
import { connectTelegram, disconnectTelegram } from "./actions";

export const metadata = { title: "Telegram · Admin" };

const when = (d: string) => new Date(d).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" });
const fileUrl = (id: string) => `/admin/telegram/arquivo/${encodeURIComponent(id)}`;

type Msg = { id: number; from_me: boolean; sender: string | null; text: string | null; file_id: string | null; file_name: string | null; file_kind: string | null; created_at: string };

function Attachment({ m }: { m: Msg }) {
  if (!m.file_id) return null;
  const url = fileUrl(m.file_id);
  if (m.file_kind === "photo") return <a href={url} target="_blank" rel="noreferrer"><img src={url} alt="" loading="lazy" className="max-h-72 rounded-[var(--radius-xs)] object-contain" /></a>;
  if (m.file_kind === "video") return <video src={url} controls preload="none" className="max-h-72 rounded-[var(--radius-xs)]" />;
  if (m.file_kind === "voice" || m.file_kind === "audio") return <audio src={url} controls preload="none" />;
  return <a href={url} target="_blank" rel="noreferrer" className="flex items-center gap-2 underline underline-offset-2"><FileText size={16} />{m.file_name ?? "Arquivo"}</a>;
}

// Conversa com o bot do SETDESK no Telegram: mensagens que chegam (webhook) e as que você manda daqui.
export default async function TelegramAdmin() {
  const { supabase } = await requirePlatformAdmin();
  const [{ data: cfg }, { data: rows }] = await Promise.all([
    supabase.from("telegram_config").select("bot_token, chat_id").maybeSingle(),
    supabase.from("telegram_messages").select("id, from_me, sender, text, file_id, file_name, file_kind, created_at").order("created_at", { ascending: false }).limit(200),
  ]);
  const bot = cfg ? await tg<{ username: string; first_name: string }>(cfg.bot_token, "getMe").catch(() => null) : null;
  const msgs = (rows ?? []).toReversed();
  const files = (rows ?? []).filter((m) => m.file_id);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Admin" kicker="SETDESK" actions={cfg && (
        <form action={disconnectTelegram}><button className="sd-btn sd-btn-ghost sd-btn-sm text-erro-ink">Desconectar bot</button></form>
      )} />
      <AdminTabs />

      {!cfg ? (
        <Card title="Conectar o bot do Telegram">
          <div className="flex flex-col gap-5 p-5">
            <HowTo open steps={[
              <>No Telegram, abra o <b>@BotFather</b>, mande <code className="mono-sm">/mybots</code>, escolha o bot e toque em <b>API Token</b>. Copie o token.</>,
              <>Cole aqui embaixo e clique em <b>Conectar</b>. A partir daí as mensagens do bot chegam no SETDESK. <b>Se o bot hoje responde por outro programa (n8n, um agente, um script), ele para de receber lá.</b></>,
              <>Abra a conversa com o bot no Telegram e mande qualquer mensagem. A primeira conversa que falar com ele vira a conversa desta tela.</>,
            ]} />
            <StateForm action={connectTelegram} className="flex flex-col gap-4">
              <Field label="Token do bot"><input name="token" type="password" autoComplete="off" required className="sd-field-input" /></Field>
              <button className="sd-btn sd-btn-primary self-start">Conectar</button>
            </StateForm>
          </div>
        </Card>
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Card title={<span className="flex items-center gap-2"><Send size={16} /> {bot ? `@${bot.username}` : "Bot sem resposta (token revogado?)"}</span>}
            aside={<span className="small text-ink-muted">{cfg.chat_id ? "Atualiza sozinho" : "Aguardando a primeira mensagem"}</span>}>
            <AutoRefresh />
            <div className="flex max-h-[60vh] flex-col-reverse overflow-y-auto">
              <div className="flex flex-col gap-3 p-5">
                {msgs.length ? msgs.map((m) => (
                  <div key={m.id} className={`flex max-w-[85%] flex-col gap-2 rounded-[var(--radius-sm)] px-4 py-3 ${m.from_me ? "self-end bg-croma-soft" : "self-start bg-surface-sunken"}`}>
                    <Attachment m={m} />
                    {m.text && <p className="whitespace-pre-wrap break-words">{m.text}</p>}
                    <span className="small text-ink-muted">{m.from_me ? "Você" : m.sender ?? "Telegram"} · {when(m.created_at)}</span>
                  </div>
                )) : <Empty title="Nenhuma mensagem ainda">{cfg.chat_id ? "Mande a primeira por aqui." : "Mande uma mensagem para o bot no Telegram para abrir a conversa."}</Empty>}
              </div>
            </div>
            <ChatComposer />
          </Card>

          <Card title={`Arquivos (${files.length})`}>
            {files.length ? (
              <ul className="flex flex-col">
                {files.map((m) => (
                  <li key={m.id} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-b-0">
                    <div className="min-w-0 flex-1">
                      <a href={fileUrl(m.file_id!)} target="_blank" rel="noreferrer" className="body-strong block truncate hover:underline">{m.file_name ?? { photo: "Foto", video: "Vídeo", voice: "Áudio", audio: "Áudio" }[m.file_kind ?? ""] ?? "Arquivo"}</a>
                      <span className="small text-ink-muted">{m.from_me ? "Enviado" : "Recebido"} · {when(m.created_at)}</span>
                    </div>
                    <a href={`${fileUrl(m.file_id!)}?baixar`} className="sd-btn sd-btn-ghost sd-btn-sm">Baixar</a>
                  </li>
                ))}
              </ul>
            ) : <Empty title="Nenhum arquivo ainda" />}
          </Card>
        </div>
      )}
    </div>
  );
}
