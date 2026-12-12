import { SubmitButton } from "@/components/submit-button";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { COLUMNS, KIND_LABEL } from "@/lib/stages";
import { createProject } from "../../actions";

export default async function NewProjectPage({ searchParams }: PageProps<"/projetos/novo">) {
  const { stage, cliente } = await searchParams;
  const initialStage = COLUMNS.some((c) => c.stages[0] === stage) ? String(stage) : "orcamento";

  return (
    <div className="flex flex-col gap-8">
      <nav aria-label="Trilha" className="small flex items-center gap-2 text-ink-muted">
        <Link href="/projetos" className="hover:text-ink">Projetos</Link>
        <ChevronRight size={14} aria-hidden />
        <span className="text-ink">Novo projeto</span>
      </nav>
      <h1 className="display">Novo projeto</h1>

      <form action={createProject} className="grid gap-5 sm:grid-cols-2">
        <label className="sd-field sm:col-span-2">
          <span className="sd-field-label">Nome do projeto</span>
          <input name="title" required placeholder="Clipe — Banda Maré" className="sd-field-input" />
        </label>
        <label className="sd-field">
          <span className="sd-field-label">Cliente</span>
          <input name="client" placeholder="Selo Correnteza" defaultValue={typeof cliente === "string" ? cliente : ""} className="sd-field-input" />
          <span className="sd-field-hint">Se ainda não existir, é cadastrado.</span>
        </label>
        <label className="sd-field">
          <span className="sd-field-label">Tipo</span>
          <select name="kind" defaultValue="video" className="sd-field-input">
            {Object.entries(KIND_LABEL).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="sd-field">
          <span className="sd-field-label">Etapa</span>
          <select name="stage" defaultValue={initialStage} className="sd-field-input">
            {COLUMNS.map((c) => (
              <option key={c.label} value={c.stages[0]}>{c.label}</option>
            ))}
          </select>
        </label>
        <label className="sd-field">
          <span className="sd-field-label">Entrega</span>
          <input name="due_date" type="date" className="sd-field-input" />
        </label>
        <label className="sd-field">
          <span className="sd-field-label">Rodadas de revisão incluídas</span>
          <input name="rounds" type="number" min={0} defaultValue={3} className="sd-field-input" />
        </label>
        <label className="sd-field">
          <span className="sd-field-label">Preço da rodada extra (R$)</span>
          <input name="extra_price" inputMode="decimal" placeholder="0,00" className="sd-field-input" />
        </label>
        <div className="flex gap-3 sm:col-span-2">
          <SubmitButton className="sd-btn sd-btn-primary">Criar projeto</SubmitButton>
          <Link href="/projetos" className="sd-btn sd-btn-secondary">Cancelar</Link>
        </div>
      </form>
    </div>
  );
}
