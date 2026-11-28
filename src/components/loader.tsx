// Tela de carregamento: o símbolo do SETDESK se monta peça por peça, em loop.
export function Loader({ full = false }: { full?: boolean }) {
  return (
    <div role="status" aria-label="Carregando" className={`sd-loader ${full ? "min-h-screen" : "min-h-[60vh]"}`}>
      <svg viewBox="0 0 48 48" width="64" height="64" aria-hidden>
        <rect className="sd-ld-y" x="4" y="4" width="8" height="16" style={{ animationDelay: "0s" }} />
        <rect className="sd-ld-x" x="4" y="4" width="28" height="8" style={{ animationDelay: ".12s" }} />
        <rect className="sd-ld-x sd-ld-sinal" x="16" y="20" width="16" height="8" style={{ animationDelay: ".28s" }} />
        <rect className="sd-ld-y" x="36" y="28" width="8" height="16" style={{ animationDelay: ".44s" }} />
        <rect className="sd-ld-x sd-ld-rtl" x="16" y="36" width="28" height="8" style={{ animationDelay: ".56s" }} />
      </svg>
      <span className="sd-loader-label">
        <span className="sd-tc-dot" aria-hidden /> Montando o set
      </span>
    </div>
  );
}

export default function Loading() {
  return <Loader />;
}
