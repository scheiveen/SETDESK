"use client";

import { SubmitButton } from "@/components/submit-button";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, ExternalLink, Loader2, QrCode } from "lucide-react";
import { StateForm } from "@/components/state-form";
import { CopyText } from "@/components/copy-link";
import { PhoneInput } from "@/components/phone-input";
import { payWithCard, subscriptionStatus } from "@/app/(app)/billing-actions";

type Props = {
  amount: string;
  due: string;
  invoiceUrl: string;
  pix: { image: string; payload: string } | null;
  defaults: { doc: string; email: string };
};

// Checkout da assinatura dentro do SETDESK: Pix (QR e copia e cola) ou cartão. Fica conferindo a situação
// e recarrega a página quando o Asaas confirmar o pagamento.
export function Checkout({ amount, due, invoiceUrl, pix, defaults }: Props) {
  const [tab, setTab] = useState<"pix" | "card">(pix ? "pix" : "card");
  const router = useRouter();
  useEffect(() => {
    const started = Date.now();
    const t = setInterval(async () => {
      if (Date.now() - started > 15 * 60_000) return clearInterval(t); // shortcut: para de conferir após 15 min; a página recarregada volta a conferir
      if ((await subscriptionStatus()) === "ativa") { clearInterval(t); router.refresh(); }
    }, 5000);
    return () => clearInterval(t);
  }, [router]);

  const tabBtn = (id: "pix" | "card", Icon: typeof QrCode, label: string) => (
    <button type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
      className={`flex flex-1 items-center justify-center gap-2 rounded-[var(--radius-sm)] px-3 py-2.5 text-sm font-semibold ${tab === id ? "bg-surface-raised shadow-[var(--shadow-card)]" : "text-ink-muted"}`}>
      <Icon size={16} /> {label}
    </button>
  );

  return (
    <section className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface-raised">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-line p-5">
        <div>
          <p className="label text-ink-muted">Pagar assinatura</p>
          <p className="mt-1 font-mono text-3xl font-semibold">{amount}</p>
        </div>
        <p className="small text-ink-muted">Vencimento {due}</p>
      </header>
      <div className="p-5">
        <div role="tablist" className="flex gap-1 rounded-[var(--radius-md)] bg-surface-sunken p-1">
          {tabBtn("pix", QrCode, "Pix")}
          {tabBtn("card", CreditCard, "Cartão")}
        </div>

        {tab === "pix" ? (
          pix ? (
            <div className="mt-5 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
              {/* eslint-disable-next-line @next/next/no-img-element -- QR em base64 vindo do Asaas */}
              <img src={`data:image/png;base64,${pix.image}`} alt="QR code Pix" width={200} height={200} className="size-[200px] shrink-0 rounded-[var(--radius-md)] bg-white p-2" />
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <p className="body-strong">Escaneie o QR code no app do banco</p>
                <p className="small text-ink-muted">Ou copie o código e use &quot;Pix copia e cola&quot;.</p>
                <code className="block max-h-20 overflow-auto break-all rounded-[var(--radius-sm)] bg-surface-sunken p-3 font-mono text-xs">{pix.payload}</code>
                <CopyText text={pix.payload} label="Copiar código Pix" className="sd-btn sd-btn-primary self-start" />
                <p className="small flex items-center gap-2 text-ink-muted"><Loader2 size={14} className="animate-spin" /> Aguardando o pagamento. A página atualiza sozinha.</p>
              </div>
            </div>
          ) : (
            <p className="small mt-5 text-ink-muted">O Pix não está disponível agora. Use o cartão ou abra a fatura completa.</p>
          )
        ) : (
          <StateForm action={payWithCard} className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="sd-field sm:col-span-2"><span className="sd-field-label">Nome impresso no cartão</span>
              <input name="holder" required autoComplete="cc-name" className="sd-field-input" /></label>
            <label className="sd-field sm:col-span-2"><span className="sd-field-label">Número do cartão</span>
              <input name="number" required inputMode="numeric" autoComplete="cc-number" placeholder="0000 0000 0000 0000" className="sd-field-input font-mono" /></label>
            <label className="sd-field"><span className="sd-field-label">Validade</span>
              <input name="expiry" required inputMode="numeric" autoComplete="cc-exp" placeholder="MM/AA" className="sd-field-input font-mono" /></label>
            <label className="sd-field"><span className="sd-field-label">Código de segurança</span>
              <input name="ccv" required inputMode="numeric" autoComplete="cc-csc" placeholder="CVV" className="sd-field-input font-mono" /></label>
            <label className="sd-field"><span className="sd-field-label">CPF ou CNPJ do titular</span>
              <input name="doc" required inputMode="numeric" defaultValue={defaults.doc} className="sd-field-input" /></label>
            <label className="sd-field"><span className="sd-field-label">E-mail</span>
              <input name="email" type="email" required defaultValue={defaults.email} className="sd-field-input" /></label>
            <label className="sd-field"><span className="sd-field-label">CEP</span>
              <input name="cep" required inputMode="numeric" autoComplete="postal-code" className="sd-field-input" /></label>
            <label className="sd-field"><span className="sd-field-label">Número do endereço</span>
              <input name="address_number" required className="sd-field-input" /></label>
            <label className="sd-field sm:col-span-2"><span className="sd-field-label">Telefone</span>
              <PhoneInput name="phone" /></label>
            <div className="flex flex-col gap-2 sm:col-span-2">
              <SubmitButton className="sd-btn sd-btn-primary self-start"><CreditCard size={16} /> Pagar {amount}</SubmitButton>
              <p className="small text-ink-muted">O cartão fica salvo no Asaas para as próximas mensalidades. O SETDESK não guarda os dados do cartão.</p>
            </div>
          </StateForm>
        )}
      </div>
      <footer className="border-t border-line px-5 py-3">
        <a href={invoiceUrl} target="_blank" rel="noreferrer" className="small inline-flex items-center gap-1 text-ink-muted hover:text-ink"><ExternalLink size={13} /> Prefere boleto? Abrir a fatura completa</a>
      </footer>
    </section>
  );
}
