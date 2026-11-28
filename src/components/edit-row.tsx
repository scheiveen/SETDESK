import { Pencil, Trash2 } from "lucide-react";

// Linha de cadastro: resumo + edição inline (<details>) + excluir. Sem JS no cliente.
export function EditRow({ summary, editForm, onDelete, deleteLabel = "Excluir" }: {
  summary: React.ReactNode;
  editForm: React.ReactNode;
  onDelete?: () => Promise<void>;
  deleteLabel?: string;
}) {
  return (
    <details className="group border-b border-line last:border-b-0">
      <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 hover:bg-surface-sunken/40 [&::-webkit-details-marker]:hidden">
        <div className="min-w-0 flex-1">{summary}</div>
        <Pencil size={16} strokeWidth={1.75} className="shrink-0 text-ink-muted" aria-label="Editar" />
      </summary>
      <div className="flex flex-col gap-4 border-t border-line bg-surface-sunken/40 px-5 py-4">
        {editForm}
        {onDelete && (
          <form action={onDelete}>
            <button className="sd-btn sd-btn-ghost sd-btn-sm text-erro-ink">
              <Trash2 size={14} strokeWidth={1.75} /> {deleteLabel}
            </button>
          </form>
        )}
      </div>
    </details>
  );
}
