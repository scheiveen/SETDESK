import Link from "next/link";

// Tela de status da marca (404, erro): visor de câmera com o código em timecode.
// `full`: ocupa a tela inteira (fora do app); sem ele, cabe na área de conteúdo do app.
export function StatusScreen({ code, rec, title, text, digest, full = true, children }: {
  code: string; rec: string; title: string; text: string; digest?: string; full?: boolean; children?: React.ReactNode;
}) {
  const Tag = full ? "main" : "div"; // dentro do app já existe um <main>
  return (
    <Tag className={`flex flex-col items-center justify-center gap-8 px-6 py-16 text-center ${full ? "min-h-dvh" : "min-h-[60vh]"}`}>
      {full && (
        <Link href="/" aria-label="SETDESK">
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
          <img src="/brand/setdesk-icone-app.svg" alt="SETDESK" width={44} height={44} />
        </Link>
      )}
      <div className="sd-frame sd-frame-sinal w-full max-w-md">
        <span className="sd-frame-c sd-frame-tl" /><span className="sd-frame-c sd-frame-tr" /><span className="sd-frame-c sd-frame-bl" /><span className="sd-frame-c sd-frame-br" />
        <div className="flex flex-col items-center gap-4 px-4 py-10">
          <span className="sd-tc-rec"><span className="sd-tc-dot" /> {rec}</span>
          {/* código no formato timecode: 404 → 00:00:04:04 */}
          <p className="font-mono text-[clamp(28px,9vw,44px)] leading-none tabular-nums text-sinal-ink">{code}</p>
        </div>
      </div>
      <div className="flex max-w-md flex-col gap-3">
        <h1 className="title-1 text-balance">{title}</h1>
        <p className="body text-ink-muted text-pretty">{text}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">{children}</div>
      {digest && <p className="mono-sm text-ink-muted">código do erro: {digest}</p>}
    </Tag>
  );
}
