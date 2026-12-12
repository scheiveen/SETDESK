import { Check, ExternalLink, MessageCircle, RotateCcw, Trash2, X } from "lucide-react";
import { formatBRL } from "@/lib/format";
import { shortDate } from "@/lib/stages";
import { ActionButton } from "@/components/action-button";
import { SubmitButton } from "@/components/submit-button";
import { Empty, Row } from "@/components/page";
import { createCharge, deleteTransaction, setTransactionStatus } from "@/app/(app)/financeiro-actions";
import { todaySP } from "@/lib/dates";
import { whatsappLink } from "@/lib/quote";
import { whatsappReminder } from "@/lib/cobranca";

export type Tx = {
  id: string; description: string; amount_cents: number; due_date: string | null; status: "pendente" | "pago" | "atrasado" | "cancelado";
  invoice_url: string | null; external_id: string | null; category?: string | null; projects?: { id: string; title: string; clients?: { phone: string | null } | null } | null;
};

const STATUS: Record<Tx["status"], [string, string]> = {
  pendente: ["Pendente", "sd-tag-revisao"], pago: ["Pago", "sd-tag-aprovado"], atrasado: ["Vencido", "sd-tag-atrasado"], cancelado: ["Cancelado", ""],
};
const late = (t: Tx, today = todaySP()) => t.status === "pendente" && !!t.due_date && t.due_date < today;

// Lista de recebíveis (com cobrança Asaas) ou de despesas.
// Recebível em aberto ganha "Lembrar no WhatsApp" com o texto pronto (telefone do cliente do projeto, se houver).
export function TxList({ items, kind, showProject = false, project }: {
  items: Tx[]; kind: "receita" | "despesa"; showProject?: boolean;
  project?: { title: string; clients?: { phone: string | null } | null }; // na aba do projeto, os itens não trazem o projeto
}) {
  if (!items.length) return <Empty title={kind === "receita" ? "Nada a receber" : "Nenhuma despesa lançada"} />;
  const today = todaySP();
  return (
    <>
      {items.map((t) => {
        const [label, cls] = late(t, today) ? STATUS.atrasado : STATUS[t.status];
        return (
          <Row key={t.id} className="flex-wrap">
            <div className="min-w-0 flex-1">
              <p className="body-strong">{t.description}{t.category ? <span className="small text-ink-muted"> · {t.category === "locacao" ? "locação" : t.category}</span> : null}</p>
              <p className="small text-ink-muted">
                {showProject && t.projects ? <a href={`/projetos/${t.projects.id}/financeiro`} className="hover:underline">{t.projects.title}</a> : null}
                {showProject && t.projects && t.due_date ? " · " : ""}
                {t.due_date ? `vence ${shortDate(t.due_date).dm}` : ""}
              </p>
            </div>
            <span className="font-mono">{formatBRL(t.amount_cents)}</span>
            <span className={`sd-tag ${cls}`}>{label}</span>
            <div className="flex items-center gap-1">
              {kind === "receita" && t.status !== "pago" && t.status !== "cancelado" && (
                t.invoice_url ? (
                  <a href={t.invoice_url} target="_blank" rel="noreferrer" className="sd-btn sd-btn-secondary sd-btn-sm"><ExternalLink size={14} /> Fatura</a>
                ) : (
                  <ActionButton action={createCharge.bind(null, t.id)}>Gerar cobrança</ActionButton>
                )
              )}
              {kind === "receita" && t.status !== "pago" && t.status !== "cancelado" && (() => {
                const p = t.projects ?? project;
                const text = whatsappReminder({ ...t, project: p?.title }, today);
                return (
                  <a href={whatsappLink(p?.clients?.phone, text)} target="_blank" rel="noreferrer" className="sd-btn sd-btn-ghost sd-btn-sm" title="Lembrar no WhatsApp">
                    <MessageCircle size={14} /> Lembrar no WhatsApp
                  </a>
                );
              })()}
              {t.status !== "pago" && t.status !== "cancelado" && (
                <form action={setTransactionStatus.bind(null, t.id, "pago")}><SubmitButton className="sd-btn sd-btn-ghost sd-btn-sm" title="Marcar como pago"><Check size={14} /> Pago</SubmitButton></form>
              )}
              {t.status === "pago" && !t.external_id && (
                <form action={setTransactionStatus.bind(null, t.id, "pendente")}><SubmitButton className="sd-btn sd-btn-ghost sd-btn-sm sd-btn-icon" title="Desfazer pagamento" aria-label="Desfazer pagamento"><RotateCcw size={14} /></SubmitButton></form>
              )}
              {!t.external_id && t.status !== "cancelado" && kind === "receita" && (
                <form action={setTransactionStatus.bind(null, t.id, "cancelado")}><SubmitButton className="sd-btn sd-btn-ghost sd-btn-sm sd-btn-icon" title="Cancelar" aria-label="Cancelar"><X size={14} /></SubmitButton></form>
              )}
              {!t.external_id && (
                <form action={deleteTransaction.bind(null, t.id)} className="ml-3"><SubmitButton className="sd-btn sd-btn-ghost sd-btn-sm sd-btn-icon" title="Excluir" aria-label="Excluir"><Trash2 size={14} /></SubmitButton></form>
              )}
            </div>
          </Row>
        );
      })}
    </>
  );
}
