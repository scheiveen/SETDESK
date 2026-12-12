import { SubmitButton } from "@/components/submit-button";
import Link from "next/link";
import { ExternalLink, FileText, Send, Trash2 } from "lucide-react";
import { getProjectHead } from "@/lib/project";
import { TEMPLATES } from "@/lib/contract-templates";
import { Card, Empty, Field } from "@/components/page";
import { CopyLink } from "@/components/copy-link";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { createContract, deleteContract, saveContract, sendContract } from "../../../contrato-actions";

const PLACEHOLDER = /\[(indique|nome do cliente|CPF\/CNPJ|valor|forma de pagamento|data de entrega)[^\]]*\]/gi;

export default async function ContractTab({ params }: PageProps<"/projetos/[id]/contrato">) {
  const { id } = await params;
  const { supabase, project } = await getProjectHead(id);
  const { data: contracts } = await supabase
    .from("contracts")
    .select("id, title, body, public_token, sent_at, signed_at, signed_by_name, signed_by_document, signed_body_hash")
    .eq("project_id", id)
    .order("created_at");

  return (
    <div className="flex flex-col gap-6">
      {contracts?.map((c) => {
        const pending = c.body.match(PLACEHOLDER) ?? [];
        const path = `/c/${c.public_token}`;
        return (
          <Card
            key={c.id}
            title={c.title}
            aside={<span className={`sd-tag ${c.signed_at ? "sd-tag-aprovado" : c.sent_at ? "sd-tag-revisao" : ""}`}>{c.signed_at ? "Assinado" : c.sent_at ? "Aguardando assinatura" : "Rascunho"}</span>}
          >
            {c.sent_at ? (
              <div className="flex flex-col gap-4 p-5">
                {c.signed_at ? (
                  <p className="small rounded-[var(--radius-xs)] bg-croma-soft px-3 py-2 text-croma-ink">
                    Assinado por {c.signed_by_name} (doc. {c.signed_by_document}) em {new Date(c.signed_at).toLocaleString("pt-BR")}. Código do documento: <span className="font-mono">{c.signed_body_hash?.slice(0, 16)}</span>
                  </p>
                ) : (
                  <p className="small text-ink-muted">Enviado em {new Date(c.sent_at).toLocaleDateString("pt-BR")}. Mande o link para o cliente assinar.</p>
                )}
                <div className="flex flex-wrap gap-2">
                  <CopyLink path={path} label="Copiar link" className="sd-btn sd-btn-secondary sd-btn-sm" />
                  <Link href={path} target="_blank" className="sd-btn sd-btn-secondary sd-btn-sm"><ExternalLink size={14} /> Ver / PDF</Link>
                  {!c.signed_at && <WhatsAppLink phone={project.clients?.phone} message={`Olá! Segue o contrato de "${project.title}" para assinatura:`} path={path} />}
                </div>
              </div>
            ) : (
              <form action={saveContract.bind(null, c.id)} className="flex flex-col gap-4 p-5">
                <Field label="Título"><input name="title" defaultValue={c.title} className="sd-field-input" /></Field>
                <Field label="Texto" hint="Edite à vontade antes de enviar. Depois do envio o texto fica travado.">
                  <textarea name="body" rows={18} defaultValue={c.body} className="sd-field-input h-auto py-3 font-mono text-sm leading-relaxed" />
                </Field>
                {pending.length > 0 && <p className="small rounded-[var(--radius-xs)] bg-alerta-soft px-3 py-2 text-alerta-ink">Preencha antes de enviar: {[...new Set(pending)].join(", ")}</p>}
                <div className="flex flex-wrap gap-2">
                  <SubmitButton className="sd-btn sd-btn-secondary">Salvar</SubmitButton>
                  <button formAction={sendContract.bind(null, c.id)} disabled={pending.length > 0} className="sd-btn sd-btn-primary"><Send size={16} /> Enviar para assinatura</button>
                  <button formAction={deleteContract.bind(null, c.id)} formNoValidate className="sd-btn sd-btn-ghost text-erro-ink"><Trash2 size={16} /> Excluir</button>
                </div>
              </form>
            )}
          </Card>
        );
      })}

      <Card title="Novo contrato">
        {!contracts?.length && <Empty title="Nenhum contrato ainda">Comece por um modelo. Os dados do projeto, do cliente e do orçamento já entram preenchidos.</Empty>}
        <form action={createContract.bind(null, id)} className="flex flex-wrap items-end gap-3 p-5">
          <Field label="Modelo" className="flex-1">
            <select name="template" className="sd-field-input">
              {Object.entries(TEMPLATES).map(([k, t]) => <option key={k} value={k}>{t.title}</option>)}
            </select>
          </Field>
          <SubmitButton className="sd-btn sd-btn-secondary"><FileText size={16} /> Gerar</SubmitButton>
        </form>
        <p className="small border-t border-line px-5 py-3 text-ink-muted">Os modelos são ponto de partida. Recomendamos revisão por um advogado.</p>
      </Card>
    </div>
  );
}
