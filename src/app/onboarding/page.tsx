import { SubmitButton } from "@/components/submit-button";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { Loader } from "@/components/loader";
import { createClient } from "@/lib/supabase/server";
import { INVITE_COOKIE } from "@/lib/org";
import { UUID } from "@/components/public-shell";
import { InviteForm } from "@/app/convite/[token]/invite-form";
import { createOrganization } from "./actions";

async function Onboarding() {
  // veio de um convite antes de criar a conta: oferece entrar na produtora em vez de criar outra
  const token = (await cookies()).get(INVITE_COOKIE)?.value;
  const supabase = await createClient();
  const invite = token && UUID.test(token) ? ((await supabase.rpc("get_invite", { p_token: token })).data as { org_name: string; valid: boolean } | null) : null;
  const email = (await supabase.auth.getClaims()).data?.claims?.email;
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
      <img src="/brand/setdesk-icone-app.svg" alt="" width={48} height={48} />
      {invite?.valid && token && (
        <div className="flex w-full max-w-sm flex-col gap-3 rounded-[var(--radius-md)] border border-line p-5">
          <p className="body-strong">Você foi convidado para a {invite.org_name}.</p>
          <InviteForm token={token} loggedIn email={email} />
        </div>
      )}
      <h1 className="title-1 text-center">{invite?.valid ? "Ou crie a sua produtora" : "Qual o nome da sua produtora?"}</h1>
      <form action={createOrganization} className="flex w-full max-w-sm flex-col gap-3">
        <input name="name" required aria-label="Nome da produtora" placeholder="Correnteza Filmes" className="sd-field-input" />
        <SubmitButton className="sd-btn sd-btn-primary justify-center">Continuar</SubmitButton>
      </form>
    </main>
  );
}

export default function OnboardingPage() {
  return <Suspense fallback={<Loader />}><Onboarding /></Suspense>;
}
