import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Loader } from "@/components/loader";
import { createClient } from "@/lib/supabase/server";
import { PublicShell, UUID } from "@/components/public-shell";
import { InviteForm } from "./invite-form";

export const metadata: Metadata = { title: "Convite", robots: { index: false, follow: false } };

async function InviteView({ params }: { params: PageProps<"/convite/[token]">["params"] }) {
  const { token } = await params;
  if (!UUID.test(token)) notFound();
  const supabase = await createClient();
  const [{ data }, { data: auth }] = await Promise.all([supabase.rpc("get_invite", { p_token: token }), supabase.auth.getClaims()]);
  if (!data) notFound();
  const i = data as unknown as { org_name: string; org_logo: string | null; role: "admin" | "member"; valid: boolean };
  return (
    <PublicShell org={i.org_name} logo={i.org_logo}>
      <div>
        <p className="label uppercase text-ink-muted">Convite</p>
        <h1 className="title-1 mt-1">Entrar na {i.org_name} no SETDESK</h1>
        <p className="body mt-2 text-ink-muted">Você vai usar o SETDESK da produtora como {i.role === "admin" ? "admin" : "membro"}: projetos, agenda, orçamentos e entregas, tudo junto.</p>
      </div>
      {i.valid ? <InviteForm token={token} loggedIn={!!auth?.claims} email={auth?.claims?.email} /> : <p className="body rounded-[var(--radius-xs)] bg-erro-soft px-3 py-2 text-erro-ink">Este convite já foi usado ou venceu. Peça um novo para a produtora.</p>}
    </PublicShell>
  );
}

export default function InvitePage({ params }: PageProps<"/convite/[token]">) {
  return <Suspense fallback={<Loader />}><InviteView params={params} /></Suspense>;
}
