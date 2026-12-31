import { Loader } from "@/components/loader";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { PublicHero, PublicShell, UUID } from "@/components/public-shell";
import { toBrand } from "@/lib/accent";
import { parsePage } from "@/lib/public-page";
import { ApproveForm } from "@/components/approve-form";
import { PrintButton } from "@/components/print-button";
import { signContract } from "./actions";

export const metadata: Metadata = { title: "Contrato", robots: { index: false, follow: false } };

type Contract = { title: string; body: string; signed_at: string | null; signed_by_name: string | null; signed_body_hash: string | null; org_name: string; org_logo: string | null; project_title: string };

async function ContractView({ params }: { params: PageProps<"/c/[token]">["params"] }) {
  const { token } = await params;
  if (!UUID.test(token)) notFound();
  const supabase = await createClient();
  const [{ data }, { data: brand }] = await Promise.all([supabase.rpc("get_contract", { p_token: token }), supabase.rpc("public_brand", { p_kind: "contract", p_key: token })]);
  if (!data) notFound();
  const c = data as unknown as Contract;
  const intro = parsePage(toBrand(brand).page).contract.intro;
  return (
    <PublicShell org={c.org_name} logo={c.org_logo} brand={toBrand(brand)}>
      <PublicHero kicker={`Contrato · ${c.project_title}`} title={c.title} aside={<PrintButton />}>
        {/* recado da produtora: fica fora do texto assinado e não sai na impressão */}
        {intro && <p className="body mt-4 max-w-2xl whitespace-pre-line text-ink-muted print:hidden">{intro}</p>}
      </PublicHero>
      <article className="whitespace-pre-line rounded-[var(--radius-lg)] border border-line bg-surface-raised px-6 py-8 leading-relaxed shadow-[var(--shadow-card)] sm:px-10 sm:py-10 print:border-0 print:p-0 print:shadow-none">{c.body}</article>
      {c.signed_at ? (
        <p className="rounded-[var(--radius-md)] bg-croma-soft px-6 py-4 text-croma-ink">
          Assinado eletronicamente por {c.signed_by_name} em {new Date(c.signed_at).toLocaleString("pt-BR")}.<br />
          <span className="font-mono text-xs break-all">SHA-256: {c.signed_body_hash}</span>
        </p>
      ) : (
        <ApproveForm action={signContract.bind(null, token)} label="Assinar contrato" withDocument note="Ao assinar, registramos seu nome, documento, data e hora e um código do texto assinado." />
      )}
    </PublicShell>
  );
}

export default function ContractPage({ params }: PageProps<"/c/[token]">) {
  return <Suspense fallback={<Loader />}><ContractView params={params} /></Suspense>;
}
