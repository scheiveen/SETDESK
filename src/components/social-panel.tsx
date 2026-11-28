import Link from "next/link";
import { Send } from "lucide-react";
import { Card, Field, Row } from "@/components/page";
import { StateForm } from "@/components/state-form";
import { accountLabel, listAccounts, listPosts, PLATFORM_LABEL, POST_STATUS } from "@/lib/zernio";
import { publishPost } from "@/app/(app)/social-actions";

// Publicar/agendar nas redes pelo Zernio da produtora. Sem chave (ou sem permissão de admin), só um convite.
export async function SocialPanel({ apiKey }: { apiKey: string | null }) {
  if (!apiKey)
    return (
      <Card title="Publicar nas redes">
        <p className="small p-5 text-ink-muted">Conecte o Zernio em <Link href="/configuracoes/integracoes" className="underline">Configurações → Integrações</Link> para postar e agendar no Instagram, TikTok, YouTube e outras redes daqui.</p>
      </Card>
    );
  const [accounts, posts] = await Promise.all([listAccounts(apiKey).catch(() => null), listPosts(apiKey).catch(() => [])]);

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[3fr_2fr] [&>*]:min-w-0">
      <Card title="Publicar nas redes">
        {!accounts?.length ? (
          <p className="small p-5 text-ink-muted">Nenhuma rede conectada no Zernio. Conecte em <a href="https://zernio.com/dashboard" target="_blank" rel="noreferrer" className="underline">zernio.com</a> e volte aqui.</p>
        ) : (
          <StateForm action={publishPost}>
            <fieldset className="flex flex-wrap gap-2">
              <legend className="sd-field-label mb-2">Onde postar</legend>
              {accounts.map((a) => (
                <label key={a._id} className="sd-chip cursor-pointer has-[:checked]:border-[var(--accent)] has-[:checked]:text-ink">
                  <input type="checkbox" name="account" value={`${a.platform}:${a._id}`} className="sr-only" />
                  {PLATFORM_LABEL[a.platform] ?? a.platform} · {accountLabel(a)}
                </label>
              ))}
            </fieldset>
            <Field label="Texto"><textarea name="content" rows={4} className="sd-field-input h-auto py-3" placeholder="Legenda do post" /></Field>
            <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
              <Field label="Mídia (link direto do arquivo)" hint="https:// apontando para o .mp4 ou .jpg. Instagram e TikTok exigem mídia."><input name="media_url" type="url" className="sd-field-input" /></Field>
              <Field label="Agendar para" hint="Vazio = publicar agora"><input name="when" type="datetime-local" className="sd-field-input" /></Field>
            </div>
            <button className="sd-btn sd-btn-primary self-start"><Send size={16} /> Publicar</button>
          </StateForm>
        )}
      </Card>
      <Card title="Últimos posts">
        {posts.length ? posts.map((p) => (
          <Row key={p._id}>
            <div className="min-w-0 flex-1">
              <p className="truncate">{p.content || "(só mídia)"}</p>
              <p className="small text-ink-muted">{(p.platforms ?? []).map((x) => PLATFORM_LABEL[x.platform] ?? x.platform).join(" · ")}{p.scheduledFor ? ` · ${new Date(p.scheduledFor).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" })}` : ""}</p>
            </div>
            <span className={`sd-tag ${p.status === "published" ? "sd-tag-aprovado" : p.status === "failed" ? "sd-tag-atrasado" : p.status === "scheduled" ? "sd-tag-producao" : ""}`}>{POST_STATUS[p.status] ?? p.status}</span>
          </Row>
        )) : <p className="small p-5 text-ink-muted">Nenhum post ainda.</p>}
      </Card>
    </div>
  );
}
