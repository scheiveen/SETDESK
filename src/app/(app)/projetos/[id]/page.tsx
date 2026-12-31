import { SubmitButton } from "@/components/submit-button";
import Link from "next/link";
import { MessageSquareText, Plus, Upload } from "lucide-react";
import { getProjectHead } from "@/lib/project";
import { projectMoney } from "@/lib/finance";
import { formatBRL } from "@/lib/format";
import { shortDate, type Tag } from "@/lib/stages";
import { CopyLink } from "@/components/copy-link";
import { Card, Empty, Field, Row, Stat } from "@/components/page";
import { StatusTag } from "@/components/ui";
import { createDeliverable } from "../../actions";
import { todaySP } from "@/lib/dates";

export default async function ProjectOverview({ params }: PageProps<"/projetos/[id]">) {
  const { id } = await params;
  const { supabase, project } = await getProjectHead(id);
  const [{ data: deliverables }, { data: quote }, { data: contract }, { data: nextDay }, money] = await Promise.all([
    supabase
      .from("deliverables")
      .select("id, title, review_token, approved_at, created_at, deliverable_versions(number, review_comments(resolved))")
      .eq("project_id", id)
      .order("created_at"),
    supabase.from("quotes").select("status").eq("project_id", id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("contracts").select("sent_at, signed_at").eq("project_id", id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("shoot_days").select("id, date, title, location").eq("project_id", id).gte("date", todaySP()).order("date").limit(1).maybeSingle(),
    projectMoney(supabase, id),
  ]);

  const rows = (deliverables ?? []).map((d) => {
    const versions = [...d.deliverable_versions].sort((a, b) => a.number - b.number);
    const latest = versions.at(-1);
    const open = latest?.review_comments.filter((c) => !c.resolved).length ?? 0;
    const tag: Tag = d.approved_at ? { kind: "aprovado", label: "Aprovado" } : latest ? { kind: "revisao", label: "Em revisão" } : { kind: "neutro", label: "Sem versão" };
    return { ...d, latest, round: versions.length, open, tag };
  });
  const reviewTarget = rows.find((d) => d.tag.kind === "revisao") ?? rows.find((d) => d.latest);
  const r = project.review_rounds_included;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Orçamento" value={quote ? { rascunho: "Rascunho", enviado: "Enviado", aprovado: "Aprovado", recusado: "Recusado" }[quote.status] : "—"} tone={quote?.status === "aprovado" ? "ok" : undefined} />
        <Stat label="Contrato" value={contract?.signed_at ? "Assinado" : contract?.sent_at ? "Enviado" : contract ? "Rascunho" : "—"} tone={contract?.signed_at ? "ok" : undefined} />
        <Stat label="Recebido" value={`${formatBRL(money.recebido)}`} tone={money.atrasado ? "bad" : money.receita && !money.pendente ? "ok" : undefined} />
        <Stat label="Margem" value={money.margemPct === null ? "—" : `${money.margemPct}%`} tone={money.margemPct === null ? undefined : money.margem < 0 ? "bad" : "ok"} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <Card
          title="Entregáveis"
          aside={reviewTarget && (
            <div className="flex gap-2">
              <CopyLink path={`/r/${reviewTarget.review_token}`} label="Link do cliente" className="sd-btn sd-btn-secondary sd-btn-sm" />
              <Link href={`/revisao/${reviewTarget.id}`} className="sd-btn sd-btn-primary sd-btn-sm"><MessageSquareText size={16} strokeWidth={1.75} /> Abrir revisão</Link>
            </div>
          )}
        >
          {rows.map((d) => (
            <Row key={d.id}>
              <span className="grid size-10 shrink-0 place-items-center rounded-[var(--radius-sm)] bg-surface-sunken"><Upload size={18} strokeWidth={1.75} aria-hidden /></span>
              <div className="min-w-0 flex-1">
                <Link href={`/revisao/${d.id}`} className="body-strong hover:underline">{d.title}</Link>
                <p className="mono-sm mt-1 text-ink-muted">
                  {d.latest ? `v${d.latest.number} · ${d.round > r ? "rodada extra" : `rodada ${d.round} de ${r}`}${d.open ? ` · ${d.open} ajustes abertos` : ""}` : "aguardando primeira versão"}
                </p>
              </div>
              <StatusTag tag={d.tag} />
            </Row>
          ))}
          <form action={createDeliverable.bind(null, project.id)} className="flex items-end gap-4 p-6">
            <Field label="Novo entregável" className="flex-1"><input name="title" required placeholder="Clipe final 16:9" className="sd-field-input" /></Field>
            <SubmitButton className="sd-btn sd-btn-secondary"><Plus size={18} strokeWidth={1.75} /> Adicionar</SubmitButton>
          </form>
        </Card>

        <div className="flex flex-col gap-6">
          <Card title="Próxima diária">
            {nextDay ? (
              <Link href={`/diarias/${nextDay.id}`} className="flex items-center gap-4 p-6 hover:bg-surface-sunken/40">
                <span className="font-mono text-[28px]">{shortDate(nextDay.date).dm}</span>
                <div><p className="body-strong">{nextDay.title ?? "Diária"}</p><p className="small text-ink-muted">{nextDay.location}</p></div>
              </Link>
            ) : (
              <Empty title="Nenhuma diária marcada"><Link href={`/projetos/${id}/diarias`} className="underline">Marcar diária</Link></Empty>
            )}
          </Card>
          <Card title="Revisões">
            <dl className="flex flex-col gap-4 p-6">
              <div className="flex justify-between"><dt className="text-ink-muted">Rodadas incluídas</dt><dd className="font-mono">{r}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-muted">Rodada extra</dt><dd className="font-mono">{formatBRL(project.extra_round_price_cents)}</dd></div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
