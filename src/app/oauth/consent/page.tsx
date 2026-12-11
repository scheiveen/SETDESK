import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Loader } from "@/components/loader";
import { PublicShell } from "@/components/public-shell";
import { createClient } from "@/lib/supabase/server";
import { ConsentForm } from "./consent-form";

export const metadata: Metadata = { title: "Conectar ao SETDESK", robots: { index: false, follow: false } };

// Tela de autorização do servidor OAuth do Supabase (authorization_path): o login já foi exigido pelo proxy.
async function ConsentView({ searchParams }: { searchParams: PageProps<"/oauth/consent">["searchParams"] }) {
  const id = (await searchParams).authorization_id;
  const supabase = await createClient();
  const { data, error } = typeof id === "string" ? await supabase.auth.oauth.getAuthorizationDetails(id) : { data: null, error: true };
  if (data && "redirect_url" in data) redirect(data.redirect_url); // já autorizado antes
  const ok = !error && data;
  return (
    <PublicShell org="SETDESK">
      <div>
        <p className="label uppercase text-ink-muted">Conexão</p>
        <h1 className="title-1 mt-1">{ok ? `Conectar o ${data.client.name || "app"} ao SETDESK` : "Pedido de conexão inválido"}</h1>
        {ok ? (
          <>
            <p className="body mt-2 text-ink-muted">Com a conta {data.user.email}, ele vai poder:</p>
            <ul className="body mt-2 list-disc pl-5 text-ink-muted">
              <li>ver projetos, clientes, agenda, cobranças e a margem de cada job;</li>
              <li>criar clientes, projetos, diárias e orçamentos em rascunho.</li>
            </ul>
            <p className="small mt-2 text-ink-muted">Ele não apaga nada, não cancela cobranças e não envia nada ao cliente. Os dados que ele ler vão para a empresa dessa IA.</p>
          </>
        ) : (
          <p className="body mt-2 text-ink-muted">Esse link venceu ou já foi usado. Comece de novo pelo Claude ou pelo ChatGPT.</p>
        )}
      </div>
      {ok && <ConsentForm id={data.authorization_id} />}
    </PublicShell>
  );
}

export default function ConsentPage({ searchParams }: PageProps<"/oauth/consent">) {
  return <Suspense fallback={<Loader />}><ConsentView searchParams={searchParams} /></Suspense>;
}
