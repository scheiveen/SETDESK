import { notFound } from "next/navigation";
import { requireOrg } from "@/lib/org";

// Cabeçalho do projeto (layout das abas). Também usado pelas abas que só precisam do básico.
export async function getProjectHead(id: string) {
  const ctx = await requireOrg();
  const { data: project } = await ctx.supabase
    .from("projects")
    .select(
      `id, title, kind, stage, due_date, notes, client_id, review_rounds_included, extra_round_price_cents, clients(id, name, email, phone, document),
       deliverables(approved_at, deliverable_versions(count)), shoot_days(count)`,
    )
    .eq("id", id)
    .maybeSingle();
  if (!project) notFound();
  const inReview = project.deliverables.some((d) => !d.approved_at && (d.deliverable_versions[0]?.count ?? 0) > 0);
  return { ...ctx, project, inReview };
}
