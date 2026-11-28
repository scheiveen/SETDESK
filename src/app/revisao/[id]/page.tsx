import { Loader as Spinner } from "@/components/loader";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Upload } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { ReviewRoom, type Review } from "@/components/review-room";
import { addTeamComment, addVersion, setCommentResolved } from "@/app/(app)/actions";

async function Loader({ params }: { params: PageProps<"/revisao/[id]">["params"] }) {
  const { id } = await params;
  const { supabase, org } = await requireOrg();
  const { data: d } = await supabase
    .from("deliverables")
    .select(
      `id, title, review_token, approved_at, approved_by,
       projects (id, title, review_rounds_included),
       deliverable_versions (id, number, video_url, notes, created_at,
         review_comments (id, author_name, timecode_seconds, body, resolved, from_client, created_at))`,
    )
    .eq("id", id)
    .maybeSingle();
  if (!d || !d.projects) notFound();

  const review: Review = {
    deliverable: { title: d.title, approved_at: d.approved_at, approved_by: d.approved_by },
    project: { title: d.projects.title, rounds_included: d.projects.review_rounds_included },
    org_name: org.name,
    versions: [...d.deliverable_versions]
      .sort((a, b) => a.number - b.number)
      .map((v) => ({
        ...v,
        comments: [...v.review_comments].sort(
          (a, b) => (a.timecode_seconds ?? Infinity) - (b.timecode_seconds ?? Infinity) || a.created_at.localeCompare(b.created_at),
        ),
      })),
  };
  const next = (review.versions.at(-1)?.number ?? 0) + 1;

  return (
    <ReviewRoom
      mode="team"
      review={review}
      backHref={`/projetos/${d.projects.id}`}
      clientPath={`/r/${d.review_token}`}
      onComment={addTeamComment}
      onResolve={setCommentResolved}
      newVersion={
        <form action={addVersion.bind(null, d.id)} className="flex flex-wrap items-end gap-3 rounded-[var(--radius-md)] border border-line bg-surface-raised p-4">
          <label className="sd-field min-w-0 flex-[2]">
            <span className="sd-field-label">Link da V{next}</span>
            <input name="video_url" type="url" required placeholder="https://vimeo.com/…" className="sd-field-input" />
            <span className="sd-field-hint">Vimeo, YouTube, Google Drive ou link direto do arquivo.</span>
          </label>
          <label className="sd-field min-w-0 flex-1">
            <span className="sd-field-label">Nota para o cliente</span>
            <input name="notes" placeholder="Opcional" className="sd-field-input" />
            <span className="sd-field-hint">&nbsp;</span>
          </label>
          <button className="sd-btn sd-btn-primary mb-6">
            <Upload size={18} strokeWidth={1.75} /> Enviar V{next}
          </button>
        </form>
      }
    />
  );
}

export default function TeamReviewPage({ params }: PageProps<"/revisao/[id]">) {
  return (
    <Suspense fallback={<Spinner />}>
      <Loader params={params} />
    </Suspense>
  );
}
