import type { createClient } from "@/lib/supabase/server";
import { projectTag, type Kind, type Stage, type Tag } from "@/lib/stages";

export type BoardProject = {
  id: string;
  title: string;
  kind: Kind;
  stage: Stage;
  due_date: string | null;
  client: string | null;
  tag: Tag;
};

export async function listProjects(supabase: Awaited<ReturnType<typeof createClient>>): Promise<BoardProject[]> {
  const { data } = await supabase
    .from("projects")
    .select("id, title, kind, stage, due_date, created_at, clients(name), deliverables(approved_at, deliverable_versions(count))")
    .neq("stage", "cancelado")
    .order("due_date", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });
  return (data ?? []).map((p) => {
    const inReview = p.deliverables.some((d) => !d.approved_at && (d.deliverable_versions[0]?.count ?? 0) > 0);
    return {
      id: p.id,
      title: p.title,
      kind: p.kind,
      stage: p.stage,
      due_date: p.due_date,
      client: p.clients?.name ?? null,
      tag: projectTag({ stage: p.stage, due_date: p.due_date, inReview }),
    };
  });
}
