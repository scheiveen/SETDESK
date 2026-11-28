import { Suspense } from "react";
import { Upload } from "lucide-react";
import { getProjectHead } from "@/lib/project";
import { KIND_LABEL, columnIndex, daysUntil, projectTag, shortDate } from "@/lib/stages";
import { PageHeader } from "@/components/page";
import { Pipeline, StatusTag } from "@/components/ui";
import { Tabs } from "@/components/tabs";
import { moveProject } from "../../actions";

async function Head({ params }: { params: LayoutProps<"/projetos/[id]">["params"] }) {
  const { id } = await params;
  const { project, inReview } = await getProjectHead(id);
  const tag = projectTag({ stage: project.stage, due_date: project.due_date, inReview });
  const days = project.due_date ? daysUntil(project.due_date) : null;
  const base = `/projetos/${project.id}`;

  return (
    <>
      <PageHeader crumbs={[{ href: "/projetos", label: "Projetos" }]} title={project.title} />
      <div className="-mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-ink-muted">
        <StatusTag tag={tag} />
        <span className="label uppercase">{KIND_LABEL[project.kind]}</span>
        {project.clients?.name && <span>{project.clients.name}</span>}
        {project.due_date && (
          <span className="flex items-center gap-1.5">
            <Upload size={16} strokeWidth={1.75} aria-hidden /> Entrega <span className="font-mono text-ink">{shortDate(project.due_date).dm}</span>
            {days !== null && <span className={tag.kind === "atrasado" ? "text-erro-ink" : ""}>· {days > 0 ? `faltam ${days} dias` : days === 0 ? "hoje" : `${-days} dias atrás`}</span>}
          </span>
        )}
      </div>
      <div className="rounded-[var(--radius-md)] border border-line bg-surface-raised p-5">
        <Pipeline current={columnIndex(project.stage)} action={moveProject.bind(null, project.id)} />
      </div>
      <Tabs
        base={base}
        tabs={[
          { href: "", label: "Visão geral" },
          { href: "/briefing", label: "Briefing" },
          { href: "/orcamento", label: "Orçamento" },
          { href: "/contrato", label: "Contrato" },
          { href: "/diarias", label: "Diárias", count: project.shoot_days[0]?.count },
          { href: "/entrega", label: "Entrega" },
          { href: "/financeiro", label: "Financeiro" },
        ]}
      />
    </>
  );
}

export default function ProjectLayout({ children, params }: LayoutProps<"/projetos/[id]">) {
  return (
    <div className="flex flex-col gap-8">
      <Suspense fallback={<p className="text-ink-muted">Carregando…</p>}>
        <Head params={params} />
      </Suspense>
      <Suspense fallback={<p className="text-ink-muted">Carregando…</p>}>{children}</Suspense>
    </div>
  );
}
