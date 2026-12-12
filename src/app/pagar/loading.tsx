// Mesmo esqueleto da página: metade escura, metade clara, enquanto busca a cobrança e o QR do Pix no Asaas.
export default function Loading() {
  return (
    <main className="sd-pay" aria-busy>
      <section data-theme="ilha" className="sd-pay-sum"><div className="sd-pay-in"><div className="h-6 w-32 rounded bg-surface-sunken" /><div className="h-14 w-56 animate-pulse rounded bg-surface-sunken" /><div className="h-32 animate-pulse rounded bg-surface-sunken" /></div></section>
      <section data-theme="papel" className="sd-pay-form"><div className="sd-pay-in"><div className="h-8 w-48 rounded bg-surface-sunken" /><div className="h-20 animate-pulse rounded bg-surface-sunken" /><div className="h-64 animate-pulse rounded bg-surface-sunken" /></div></section>
    </main>
  );
}
