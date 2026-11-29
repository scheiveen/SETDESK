import { Loader } from "@/components/loader";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { PublicShell, UUID } from "@/components/public-shell";
import { ApproveForm } from "@/components/approve-form";
import { PrintButton } from "@/components/print-button";
import { signContract } from "./actions";

export const metadata: Metadata = { title: "Contrato", robots: { index: false, follow: false } };

type Contract = { title: string; body: string; signed_at: string | null; signed_by_name: string | null; signed_body_hash: string | null; org_name: string; org_logo: string | null; project_title: string };

async function ContractView({ params }: { params: PageProps<"/c/[token]">["params"] }) {
  const { token } = await params;
  if (!UUID.test(token)) notFound();
  const { data } = await (await createClient()).rpc("get_contract", { p_token: token });
  if (!data) notFound();
  const c = data as unknown as Contract;
  return (
    <PublicShell org={c.org_name} logo={c.org_logo}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="label uppercase text-ink-muted">{c.project_title}</p>
          <h1 className="title-1 mt-1">{c.title}</h1>
        </div>
        <PrintButton />
      </div>
      <article className="whitespace-pre-line leading-relaxed">{c.body}</article>
      {c.signed_at ? (
        <p className="rounded-[var(--radius-md)] bg-croma-soft px-5 py-4 text-croma-ink">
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
