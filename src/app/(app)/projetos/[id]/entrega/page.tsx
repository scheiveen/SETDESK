import { SubmitButton } from "@/components/submit-button";
import Link from "next/link";
import { ExternalLink, FileDown, Lock, Plus, Trash2 } from "lucide-react";
import { getProjectHead } from "@/lib/project";
import { projectMoney } from "@/lib/finance";
import { formatBRL } from "@/lib/format";
import { Card, Empty, Field, Row } from "@/components/page";
import { CopyLink } from "@/components/copy-link";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { addDeliveryFile, createDelivery, deleteDelivery, removeDeliveryFile, updateDelivery } from "../../../entrega-actions";
import { todaySP } from "@/lib/dates";

type D = { title?: string; message?: string | null; expires_at?: string | null; require_payment?: boolean };

function DeliveryFields({ d = {} }: { d?: D }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Título"><input name="title" required defaultValue={d.title ?? "Arquivos finais"} className="sd-field-input" /></Field>
        <Field label="Link vale até" hint="Avisamos o cliente na página e, se ele tiver e-mail, 3 dias antes de vencer."><input name="expires_at" type="date" defaultValue={d.expires_at ?? ""} className="sd-field-input" /></Field>
      </div>
      <Field label="Mensagem"><input name="message" defaultValue={d.message ?? ""} placeholder="Obrigado pela parceria!" className="sd-field-input" /></Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="require_payment" defaultChecked={d.require_payment ?? true} className="size-4 accent-[var(--sinal)]" />
        Liberar download só depois do pagamento final
      </label>
    </>
  );
}

export default async function DeliveryTab({ params }: PageProps<"/projetos/[id]/entrega">) {
  const { id } = await params;
  const { supabase, project } = await getProjectHead(id);
  const [{ data: deliveries }, money] = await Promise.all([
    supabase.from("deliveries").select("id, title, message, expires_at, require_payment, public_token, delivery_files(id, label, url, position)").eq("project_id", id).order("created_at"),
    projectMoney(supabase, id),
  ]);
  const today = todaySP();

  return (
    <div className="flex flex-col gap-6">
      {deliveries?.map((d) => {
        const locked = d.require_payment && money.pendente > 0;
        const expired = !!d.expires_at && d.expires_at < today;
        const path = `/e/${d.public_token}`;
        return (
          <Card
            key={d.id}
            title={d.title}
            aside={
              <div className="flex flex-wrap items-center gap-2">
                {expired ? <span className="sd-tag sd-tag-atrasado">Expirado</span> : locked ? <span className="sd-tag sd-tag-revisao"><Lock size={10} /> Aguardando {formatBRL(money.pendente)}</span> : <span className="sd-tag sd-tag-aprovado">Liberado</span>}
                <CopyLink path={path} label="Copiar link" className="sd-btn sd-btn-secondary sd-btn-sm" />
                <WhatsAppLink phone={project.clients?.phone} message={`Seus arquivos de "${project.title}" estão prontos:`} path={path} />
                <Link href={path} target="_blank" className="sd-btn sd-btn-ghost sd-btn-sm"><ExternalLink size={14} /></Link>
              </div>
            }
          >
            {[...d.delivery_files].sort((a, b) => a.position - b.position).map((f) => (
              <Row key={f.id}>
                <FileDown size={18} strokeWidth={1.75} className="text-ink-muted" />
                <a href={f.url} target="_blank" rel="noreferrer" className="body-strong flex-1 hover:underline">{f.label}</a>
                <form action={removeDeliveryFile.bind(null, f.id)}><button aria-label={`Remover ${f.label}`} className="sd-btn sd-btn-ghost sd-btn-sm sd-btn-icon"><Trash2 size={14} /></button></form>
              </Row>
            ))}
            <form action={addDeliveryFile.bind(null, d.id)} className="flex flex-wrap items-end gap-3 p-5">
              <Field label="Arquivo" className="flex-1"><input name="label" required placeholder="Clipe final 16:9 · ProRes 422" className="sd-field-input" /></Field>
              <Field label="Link (Drive, Dropbox, WeTransfer, Vimeo)" className="flex-[2]"><input name="url" type="url" required placeholder="https://" className="sd-field-input" /></Field>
              <SubmitButton className="sd-btn sd-btn-secondary"><Plus size={16} /> Adicionar</SubmitButton>
            </form>
            <details className="border-t border-line">
              <summary className="small cursor-pointer px-5 py-3 text-ink-muted">Configurações da entrega</summary>
              <form action={updateDelivery.bind(null, d.id)} className="flex flex-col gap-4 px-5 pb-5">
                <DeliveryFields d={d} />
                <div className="flex gap-2">
                  <SubmitButton className="sd-btn sd-btn-secondary">Salvar</SubmitButton>
                  <button formAction={deleteDelivery.bind(null, d.id)} formNoValidate className="sd-btn sd-btn-ghost text-erro-ink"><Trash2 size={16} /> Excluir entrega</button>
                </div>
              </form>
            </details>
          </Card>
        );
      })}

      <Card title="Nova entrega">
        {!deliveries?.length && <Empty title="Nenhuma entrega ainda">Uma página com a sua marca, todos os formatos finais e prazo de validade.</Empty>}
        <form action={createDelivery.bind(null, id)} className="flex flex-col gap-4 p-5">
          <DeliveryFields />
          <SubmitButton className="sd-btn sd-btn-primary self-start"><Plus size={16} /> Criar entrega</SubmitButton>
        </form>
      </Card>
    </div>
  );
}
