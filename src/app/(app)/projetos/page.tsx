import Link from "next/link";
import { MessageSquareText, Plus, Search } from "lucide-react";
import { pendingReviews, requestClient, requireOrg } from "@/lib/org";
import { listProjects } from "@/lib/projects";
import { Board } from "./board";

const FILTERS = [
  { key: undefined, label: "Todos" },
  { key: "producao", label: "Em produção" },
  { key: "revisao", label: "Em revisão" },
  { key: "atrasado", label: "Atrasados" },
] as const;

export default async function ProjectsPage({ searchParams }: PageProps<"/projetos">) {
  const { f, q } = await searchParams;
  const term = typeof q === "string" ? q.trim().toLowerCase() : "";
  // portão e dados na mesma ida: o RLS já limita as queries ao usuário
  const [{ org }, all, reviews] = await Promise.all([requireOrg(), listProjects(await requestClient()), pendingReviews()]);
  const count = (key?: string) => (key ? all.filter((p) => p.tag.kind === key).length : all.length);
  const projects = (typeof f === "string" ? all.filter((p) => p.tag.kind === f) : all).filter((p) => !term || `${p.title} ${p.client ?? ""}`.toLowerCase().includes(term));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label text-ink-muted">{org.name}</p>
          <h1 className="display mt-1">Projetos</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/revisoes" className="sd-btn sd-btn-secondary">
            <MessageSquareText size={18} strokeWidth={1.75} /> Revisões
            {reviews > 0 && <span className="sd-nav-count is-alert static">{reviews}</span>}
          </Link>
          <Link href="/projetos/novo" className="sd-btn sd-btn-primary">
            <Plus size={18} strokeWidth={2} /> Novo projeto
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map(({ key, label }) => (
            <Link
              key={label}
              href={key ? `/projetos?f=${key}` : "/projetos"}
              className={`sd-chip ${f === key ? "is-active" : ""}`}
              aria-current={f === key ? "page" : undefined}
            >
              {label} <span className="sd-chip-count">{count(key)}</span>
            </Link>
          ))}
        </div>
        <form role="search" className="sd-search">
          <Search size={16} aria-hidden />
          {typeof f === "string" && <input type="hidden" name="f" value={f} />}
          <input name="q" type="search" defaultValue={term} placeholder="Buscar projeto ou cliente" aria-label="Buscar projeto ou cliente" />
        </form>
      </div>

      {all.length ? (
        <>
          {term && <p className="small text-ink-muted">{projects.length ? `Mostrando resultados para “${term}”.` : `Nenhum projeto encontrado para “${term}”.`} <Link href="/projetos" className="underline underline-offset-2">Limpar busca</Link></p>}
          <Board projects={projects} />
        </>
      ) : (
        <div className="rounded-[var(--radius-md)] border border-line p-10 text-center">
          <p className="title-3">Nenhum projeto ainda</p>
          <p className="small mt-1 text-ink-muted">Crie o primeiro para começar a acompanhar do briefing à entrega.</p>
          <Link href="/projetos/novo" className="sd-btn sd-btn-primary mt-5"><Plus size={18} strokeWidth={2} /> Novo projeto</Link>
        </div>
      )}
    </div>
  );
}
