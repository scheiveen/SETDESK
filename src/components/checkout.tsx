"use client";

import { SubmitButton } from "@/components/submit-button";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, ExternalLink, Loader2, Lock, QrCode } from "lucide-react";
import { StateForm } from "@/components/state-form";
import { CopyText } from "@/components/copy-link";
import { PhoneInput } from "@/components/phone-input";
import { payWithCard, subscriptionStatus } from "@/app/(app)/billing-actions";
import { cardBrand, maskCard, maskCep, maskDoc, maskExpiry } from "@/lib/card-mask";

type Props = {
  amount: string;
  invoiceUrl: string;
  pix: { image: string; payload: string } | null;
  defaults: { doc: string; email: string };
};

// Checkout da assinatura: forma de pagamento em lista (Pix ou cartão), o item escolhido abre embaixo.
// Fica conferindo a situação e recarrega a página quando o Asaas confirmar o pagamento.
export function Checkout({ amount, invoiceUrl, pix, defaults }: Props) {
  const [method, setMethod] = useState<"pix" | "card">(pix ? "pix" : "card");
  const router = useRouter();
  useEffect(() => {
    const started = Date.now();
    const t = setInterval(async () => {
      if (Date.now() - started > 15 * 60_000) return clearInterval(t); // shortcut: para de conferir após 15 min; a página recarregada volta a conferir
      if ((await subscriptionStatus()) === "ativa") { clearInterval(t); router.refresh(); }
    }, 5000);
    return () => clearInterval(t);
  }, [router]);

  const row = (id: "pix" | "card", Icon: typeof QrCode, title: string, hint: string) => (
    <label className="flex cursor-pointer items-center gap-3 px-4 py-3.5">
      <input type="radio" name="method" checked={method === id} onChange={() => setMethod(id)} className="size-4 accent-[var(--sinal)]" />
      <Icon size={18} className="text-ink-muted" />
      <span className="body-strong">{title}</span>
      <span className="small ml-auto text-ink-muted">{hint}</span>
    </label>
  );

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold">Forma de pagamento</h1>
      <div className="sd-pay-methods">
        <div data-on={method === "pix" || undefined}>
          {row("pix", QrCode, "Pix", "na hora")}
          {method === "pix" && (
            <div className="px-4 pb-4">
              {pix ? (
                <div className="flex flex-col items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element -- QR em base64 vindo do Asaas */}
                  <img src={`data:image/png;base64,${pix.image}`} alt="QR code Pix" width={200} height={200} className="size-[200px] rounded-[var(--radius-sm)] border border-line bg-white p-2" />
                  <p className="small text-center text-ink-muted">Abra o app do banco, escolha Pix e escaneie o código.<br />Ou use Pix copia e cola:</p>
                  <div className="flex w-full min-w-0 items-center gap-2 rounded-[var(--radius-sm)] border border-line bg-surface-sunken p-1.5 pl-3">
                    <code className="min-w-0 flex-1 truncate font-mono text-xs text-ink-muted">{pix.payload}</code>
                    <CopyText text={pix.payload} label="Copiar" className="sd-btn sd-btn-primary sd-btn-sm shrink-0" />
                  </div>
                  <p className="small flex items-center gap-2 text-ink-muted"><Loader2 size={14} className="animate-spin" /> Aguardando o pagamento. Esta página atualiza sozinha.</p>
                </div>
              ) : (
                <p className="small text-ink-muted">O Pix não está disponível agora. Use o cartão ou abra a fatura.</p>
              )}
            </div>
          )}
        </div>
        <div data-on={method === "card" || undefined}>
          {row("card", CreditCard, "Cartão de crédito", "renova sozinho")}
          {method === "card" && <div className="px-4 pb-4"><CardForm amount={amount} defaults={defaults} /></div>}
        </div>
      </div>
      <a href={invoiceUrl} target="_blank" rel="noreferrer" className="small inline-flex items-center gap-1 self-start text-ink-muted hover:text-ink"><ExternalLink size={13} /> Prefere boleto? Abrir a fatura</a>
    </div>
  );
}

function CardForm({ amount, defaults }: { amount: string; defaults: Props["defaults"] }) {
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [doc, setDoc] = useState(maskDoc(defaults.doc));
  const [cep, setCep] = useState("");
  const brand = cardBrand(number);
  return (
    <StateForm action={payWithCard} className="flex flex-col gap-4">
      <div className="sd-field">
        <span className="sd-field-label">Dados do cartão</span>
        <div className="sd-pay-group">
          <span className="relative block">
            <input name="number" required aria-label="Número do cartão" inputMode="numeric" autoComplete="cc-number" placeholder="1234 1234 1234 1234" value={number} onChange={(e) => setNumber(maskCard(e.target.value))} className="pr-24 font-mono" />
            {brand && <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded-[var(--radius-xs)] border border-line px-2 py-0.5 text-xs font-semibold">{brand}</span>}
          </span>
          <span className="grid grid-cols-2">
            <input name="expiry" required aria-label="Validade" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/AA" value={expiry} onChange={(e) => setExpiry(maskExpiry(e.target.value))} className="font-mono" />
            <input name="ccv" required aria-label="Código de segurança" inputMode="numeric" autoComplete="cc-csc" placeholder="CVV" maxLength={4} className="font-mono" />
          </span>
        </div>
      </div>
      <label className="sd-field"><span className="sd-field-label">Nome impresso no cartão</span>
        <input name="holder" required autoComplete="cc-name" className="sd-field-input" /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="sd-field"><span className="sd-field-label">CPF ou CNPJ do titular</span>
          <input name="doc" required inputMode="numeric" value={doc} onChange={(e) => setDoc(maskDoc(e.target.value))} className="sd-field-input font-mono" /></label>
        <label className="sd-field"><span className="sd-field-label">Telefone</span>
          <PhoneInput name="phone" /></label>
      </div>
      <label className="sd-field"><span className="sd-field-label">E-mail</span>
        <input name="email" type="email" required defaultValue={defaults.email} autoComplete="email" className="sd-field-input" /></label>
      <div className="grid grid-cols-2 gap-4">
        <label className="sd-field"><span className="sd-field-label">CEP</span>
          <input name="cep" required inputMode="numeric" autoComplete="postal-code" placeholder="00000-000" value={cep} onChange={(e) => setCep(maskCep(e.target.value))} className="sd-field-input font-mono" /></label>
        <label className="sd-field"><span className="sd-field-label">Nº do endereço</span>
          <input name="address_number" required className="sd-field-input" /></label>
      </div>
      <SubmitButton className="sd-btn sd-btn-primary mt-2 h-12 w-full text-base"><Lock size={16} /> Assinar · {amount}</SubmitButton>
      <p className="small text-center text-ink-muted">O cartão fica salvo no Asaas para as próximas cobranças. O SETDESK não guarda os dados do cartão.</p>
    </StateForm>
  );
}
