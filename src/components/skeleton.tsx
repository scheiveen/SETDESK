// Esqueletos de carregamento no formato de cada tipo de tela (nada pula quando os dados chegam).
const Bar = ({ className = "" }: { className?: string }) => <span className={`sd-sk block ${className}`} />;

function Rows({ n = 6 }: { n?: number }) {
  return (
    <div className="sd-sk-card">
      <div className="border-b border-line px-5 py-4"><Bar className="h-3 w-32" /></div>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-line px-5 py-4 last:border-b-0">
          <div className="flex flex-1 flex-col gap-2"><Bar className="h-4 w-2/5" /><Bar className="h-3 w-1/4" /></div>
          <Bar className="h-4 w-20" />
        </div>
      ))}
    </div>
  );
}

const Stats = () => (
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    {[0, 1, 2, 3].map((i) => <div key={i} className="sd-sk-card flex flex-col items-center gap-3 p-5"><Bar className="h-3 w-24" /><Bar className="h-7 w-36" /></div>)}
  </div>
);

export function PageSkeleton({ variant = "list" }: { variant?: "list" | "dashboard" | "stats" | "board" | "options" | "calendar" }) {
  return (
    <div role="status" aria-label="Carregando" className="flex flex-col gap-8">
      <Bar className="h-9 w-56 rounded-[12px]" />
      {variant === "dashboard" && (
        <>
          <div className="sd-sk-card grid gap-6 p-7 lg:grid-cols-2">
            <div className="flex items-center gap-5"><span className="sd-sk size-24 shrink-0" style={{ borderRadius: "50%" }} /><div className="flex flex-1 flex-col gap-3"><Bar className="h-3 w-32" /><Bar className="h-10 w-60" /></div></div>
            <div className="flex items-end gap-2">{Array.from({ length: 12 }, (_, i) => <span key={i} className="sd-sk flex-1" style={{ height: 20 + ((i * 37) % 90) }} />)}</div>
          </div>
          <div className="grid gap-6 lg:grid-cols-2"><Rows n={5} /><Rows n={5} /></div>
        </>
      )}
      {variant === "stats" && (<><Stats /><Rows /></>)}
      {variant === "board" && (
        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
          {[0, 1, 2, 3, 4].map((c) => <div key={c} className="flex flex-col gap-3"><Bar className="h-3 w-24" />{[0, 1, 2].map((i) => <div key={i} className="sd-sk-card flex flex-col gap-2 p-4"><Bar className="h-4 w-3/4" /><Bar className="h-3 w-1/2" /></div>)}</div>)}
        </div>
      )}
      {variant === "options" && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => <div key={i} className="sd-sk-card flex items-center gap-4 p-5"><span className="sd-sk size-11 shrink-0 rounded-[12px]" /><div className="flex flex-1 flex-col gap-2"><Bar className="h-4 w-2/5" /><Bar className="h-3 w-3/4" /></div></div>)}
        </div>
      )}
      {variant === "calendar" && (
        <div className="sd-sk-card grid grid-cols-7">
          {Array.from({ length: 35 }, (_, i) => <div key={i} className="min-h-20 border-b border-r border-line p-1 sm:min-h-28 sm:p-2 [&:nth-child(7n)]:border-r-0"><Bar className="h-3 w-4" /></div>)}
        </div>
      )}
      {variant === "list" && <Rows />}
    </div>
  );
}

export default function Loading() {
  return <PageSkeleton />;
}
