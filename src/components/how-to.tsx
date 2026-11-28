// Passo a passo de conexão: aberto enquanto a integração não está ligada.
export function HowTo({ title = "Como conectar", steps, open }: { title?: string; steps: React.ReactNode[]; open?: boolean }) {
  return (
    <details className="sd-howto" open={open}>
      <summary>{title}</summary>
      <ol>
        {steps.map((s, i) => (
          <li key={i}>
            <span className="sd-howto-n">{i + 1}</span>
            <div className="min-w-0 flex-1">{s}</div>
          </li>
        ))}
      </ol>
    </details>
  );
}
