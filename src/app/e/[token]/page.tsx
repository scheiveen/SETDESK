import { Loader } from "@/components/loader";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Download, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatBRL } from "@/lib/format";
import { PublicShell, UUID } from "@/components/public-shell";

export const metadata: Metadata = { title: "Entrega", robots: { index: false, follow: false } };

type Delivery = {
  title: string; message: string | null; expires_at: string | null; expired: boolean; locked: boolean; pending_cents: number;
  org_name: string; org_logo: string | null; project_title: string; file_count: number;
  invoices: { description: string; amount_cents: number; invoice_url: string | null }[];
  files: { label: string; url: string }[];
};

async function DeliveryView({ params }: { params: PageProps<"/e/[token]">["params"] }) {
  const { token } = await params;
  if (!UUID.test(token)) notFound();
  const { data } = await (await createClient()).rpc("get_delivery", { p_token: token });
  if (!data) notFound();
  const d = data as unknown as Delivery;
  const until = d.expires_at && new Date(d.expires_at + "T12:00:00").toLocaleDateString("pt-BR");

  return (
    <PublicShell org={d.org_name} logo={d.org_logo}>
      <div>
        <p className="label uppercase text-ink-muted">{d.project_title}</p>
        <h1 className="title-1 mt-1">{d.title}</h1>
        {d.message && <p className="body-lg mt-3">{d.message}</p>}
        {until && !d.expired && <p className="small mt-2 text-ink-muted">Disponível até {until}. Baixe e guarde uma cópia.</p>}
      </div>

      {d.expired ? (
        <p className="rounded-[var(--radius-md)] bg-erro-soft px-5 py-4 text-erro-ink">Este link expirou em {until}. Fale com {d.org_name} para liberar de novo.</p>
      ) : d.locked ? (
        <div className="flex flex-col gap-4 rounded-[var(--radius-md)] border border-line bg-surface-raised p-5">
          <p className="flex items-center gap-2 body-strong"><Lock size={18} /> {d.file_count} arquivo(s) liberado(s) após o pagamento</p>
          <p className="text-ink-muted">Falta {formatBRL(d.pending_cents)}.</p>
          {d.invoices.map((i, n) => (
            <div key={n} className="flex items-center justify-between gap-3 border-t border-line pt-3">
              <span>{i.description} · <span className="font-mono">{formatBRL(i.amount_cents)}</span></span>
              {i.invoice_url && <a href={i.invoice_url} target="_blank" rel="noreferrer" className="sd-btn sd-btn-primary sd-btn-sm">Pagar</a>}
            </div>
          ))}
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {d.files.map((f, n) => (
            <li key={n}>
              <a href={f.url} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-line bg-surface-raised px-5 py-4 hover:border-line-strong">
                <span className="body-strong">{f.label}</span>
                <Download size={18} />
              </a>
            </li>
          ))}
          {!d.files.length && <p className="text-ink-muted">Os arquivos ainda estão sendo preparados.</p>}
        </ul>
      )}
    </PublicShell>
  );
}

export default function DeliveryPage({ params }: PageProps<"/e/[token]">) {
  return <Suspense fallback={<Loader />}><DeliveryView params={params} /></Suspense>;
}
