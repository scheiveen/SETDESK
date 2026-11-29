import { Loader } from "@/components/loader";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { Answers } from "@/lib/briefing";
import { PublicShell, UUID } from "@/components/public-shell";
import { BriefingForm } from "./briefing-form";
import { submitBriefing } from "./actions";

export const metadata: Metadata = { title: "Briefing", robots: { index: false, follow: false } };

async function BriefingView({ params }: { params: PageProps<"/b/[token]">["params"] }) {
  const { token } = await params;
  if (!UUID.test(token)) notFound();
  const { data } = await (await createClient()).rpc("get_briefing", { p_token: token });
  if (!data) notFound();
  const b = data as unknown as { answers: Answers; submitted_at: string | null; org_name: string; org_logo: string | null; project_title: string };
  return (
    <PublicShell org={b.org_name} logo={b.org_logo}>
      <div>
        <p className="label uppercase text-ink-muted">Briefing</p>
        <h1 className="title-1 mt-1">{b.project_title}</h1>
        <p className="body mt-2 text-ink-muted">Responda com calma. Quanto mais detalhe, mais preciso fica o orçamento.</p>
      </div>
      {b.submitted_at && <p className="small rounded-[var(--radius-xs)] bg-croma-soft px-3 py-2 text-croma-ink">Recebido em {new Date(b.submitted_at).toLocaleString("pt-BR")}. Você pode ajustar e enviar de novo.</p>}
      <BriefingForm action={submitBriefing.bind(null, token)} initial={b.answers} />
    </PublicShell>
  );
}

export default function BriefingPage({ params }: PageProps<"/b/[token]">) {
  return <Suspense fallback={<Loader />}><BriefingView params={params} /></Suspense>;
}
