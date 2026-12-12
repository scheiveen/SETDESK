import { Loader } from "@/components/loader";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { Answers } from "@/lib/briefing";
import { PublicHero, PublicShell, UUID } from "@/components/public-shell";
import { toBrand } from "@/lib/accent";
import { parsePage } from "@/lib/public-page";
import { BriefingForm } from "./briefing-form";
import { submitBriefing } from "./actions";

export const metadata: Metadata = { title: "Briefing", robots: { index: false, follow: false } };

async function BriefingView({ params }: { params: PageProps<"/b/[token]">["params"] }) {
  const { token } = await params;
  if (!UUID.test(token)) notFound();
  const supabase = await createClient();
  const [{ data }, { data: brand }] = await Promise.all([supabase.rpc("get_briefing", { p_token: token }), supabase.rpc("public_brand", { p_kind: "briefing", p_key: token })]);
  if (!data) notFound();
  const b = data as unknown as { answers: Answers; submitted_at: string | null; org_name: string; org_logo: string | null; project_title: string };
  return (
    <PublicShell org={b.org_name} logo={b.org_logo} brand={toBrand(brand)}>
      <PublicHero kicker="Briefing" title={b.project_title}>
        <p className="body mt-3 whitespace-pre-line text-ink-muted">{parsePage(toBrand(brand).page).briefing.intro || "Responda com calma. Quanto mais detalhe, mais preciso fica o orçamento."}</p>
      </PublicHero>
      {b.submitted_at && <p className="small rounded-[var(--radius-xs)] bg-croma-soft px-3 py-2 text-croma-ink">Recebido em {new Date(b.submitted_at).toLocaleString("pt-BR")}. Você pode ajustar e enviar de novo.</p>}
      <BriefingForm action={submitBriefing.bind(null, token)} initial={b.answers} />
    </PublicShell>
  );
}

export default function BriefingPage({ params }: PageProps<"/b/[token]">) {
  return <Suspense fallback={<Loader />}><BriefingView params={params} /></Suspense>;
}
