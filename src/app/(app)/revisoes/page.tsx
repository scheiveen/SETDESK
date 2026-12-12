import Link from "next/link";
import { requireOrg } from "@/lib/org";
import { timeAgo } from "@/lib/format";
import { Card, Empty, PageHeader, Row } from "@/components/page";
import { CopyLink } from "@/components/copy-link";

export default async function ReviewsPage() {
  const { supabase } = await requireOrg();
  const { data } = await supabase
    .from("deliverables")
    .select("id, title, review_token, approved_at, approved_by, projects(id, title, review_rounds_included), deliverable_versions(number, created_at, review_comments(resolved, from_client))")
    .order("created_at", { ascending: false });
  const rows = (data ?? []).filter((d) => d.deliverable_versions.length).map((d) => {
    const vs = [...d.deliverable_versions].sort((a, b) => a.number - b.number);
    const latest = vs.at(-1)!;
    return { ...d, latest, round: vs.length, open: latest.review_comments.filter((c) => !c.resolved).length };
  });
  const active = rows.filter((r) => !r.approved_at).sort((a, b) => b.open - a.open);
  const done = rows.filter((r) => r.approved_at);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Revisões" crumbs={[{ href: "/projetos", label: "Projetos" }]} />
      <Card title={`Em revisão (${active.length})`}>
        {active.length ? active.map((r) => (
          <Row key={r.id}>
            <Link href={`/revisao/${r.id}`} className="min-w-0 flex-1 hover:underline">
              <p className="body-strong">{r.projects?.title} · {r.title}</p>
              <p className="mono-sm text-ink-muted">V{r.latest.number} · {r.round > (r.projects?.review_rounds_included ?? 0) ? "rodada extra" : `rodada ${r.round} de ${r.projects?.review_rounds_included}`} · enviada {timeAgo(r.latest.created_at)}</p>
            </Link>
            {r.open ? <span className="sd-tag sd-tag-producao">{r.open} ajustes abertos</span> : <span className="sd-tag">Aguardando cliente</span>}
            <CopyLink path={`/r/${r.review_token}`} label="Link" className="sd-btn sd-btn-ghost sd-btn-sm" />
          </Row>
        )) : <Empty title="Nenhum corte em revisão">Envie um corte pela página do projeto. <Link href="/projetos">Ver projetos</Link></Empty>}
      </Card>
      {done.length > 0 && (
        <Card title={`Aprovados (${done.length})`}>
          {done.map((r) => (
            <Row key={r.id}>
              <Link href={`/revisao/${r.id}`} className="min-w-0 flex-1 hover:underline"><p className="body-strong">{r.projects?.title} · {r.title}</p></Link>
              <span className="small text-ink-muted">por {r.approved_by} · {timeAgo(r.approved_at!)}</span>
              <span className="sd-tag sd-tag-aprovado">V{r.latest.number} aprovada</span>
            </Row>
          ))}
        </Card>
      )}
    </div>
  );
}
