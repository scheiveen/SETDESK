// Esqueletos de carregamento que imitam cada tela de verdade (mesma ordem, grades, cartões e alturas),
// para a troca não dar pulo. Regra: nenhuma barra passa da largura do cartão (Bar sempre com max-w-full;
// dentro de linhas flex, o lado que estica usa min-w-0 flex-1).
const Bar = ({ className = "" }: { className?: string }) => <span className={`sd-sk block max-w-full ${className}`} />;

// Cabeçalho da página (PageHeader): trilha, título (com selo) e botões.
function Header({ crumbs = false, kicker = false, actions = 0, eyebrow = false }: { crumbs?: boolean; kicker?: boolean; actions?: number; eyebrow?: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      {crumbs && <Bar className="h-4 w-40" />}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          {eyebrow && <Bar className="h-3 w-28" />}
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
            <Bar className="h-9 w-48 rounded-[12px] lg:h-12 lg:w-64" />
            {kicker && <Bar className="h-6 w-32 rounded-full" />}
          </div>
        </div>
        {actions > 0 && (
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: actions }, (_, i) => <Bar key={i} className="h-11 w-36 rounded-[var(--radius-round)]" />)}
          </div>
        )}
      </div>
    </div>
  );
}

// Card com título e linhas (Card + Row).
function Rows({ n = 5, title = true }: { n?: number; title?: boolean }) {
  return (
    <div className="sd-sk-card min-w-0 overflow-hidden">
      {title && <div className="border-b border-line px-5 py-4"><Bar className="h-4 w-36" /></div>}
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-line px-5 py-4 last:border-b-0">
          <div className="flex min-w-0 flex-1 flex-col gap-2"><Bar className="h-4 w-3/5" /><Bar className="h-3 w-2/5" /></div>
          <Bar className="h-6 w-16 shrink-0 rounded-full" />
        </div>
      ))}
    </div>
  );
}

// Card de formulário: título, campos (em grade a partir do sm) e botão.
function Form({ fields = 4, cols = 2 }: { fields?: number; cols?: 1 | 2 | 4 }) {
  const grid = cols === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : cols === 2 ? "sm:grid-cols-2" : "";
  return (
    <div className="sd-sk-card min-w-0 overflow-hidden">
      <div className="border-b border-line px-5 py-4"><Bar className="h-4 w-40" /></div>
      <div className="flex flex-col gap-4 p-5">
        <div className={`grid gap-4 ${grid}`}>
          {Array.from({ length: fields }, (_, i) => <div key={i} className="flex min-w-0 flex-col gap-2"><Bar className="h-3 w-24" /><Bar className="h-11 w-full rounded-[var(--radius-sm)]" /></div>)}
        </div>
        <Bar className="h-11 w-32 rounded-[var(--radius-round)]" />
      </div>
    </div>
  );
}

// Grade de Stat (cartões de número, empilhados no celular).
function Stats({ n = 4 }: { n?: 3 | 4 }) {
  return (
    <div className={`grid gap-4 ${n === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3"}`}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="sd-sk-card flex min-w-0 flex-col items-center gap-2 px-5 py-5"><Bar className="h-3 w-24" /><Bar className="h-8 w-32" /></div>
      ))}
    </div>
  );
}

// Número dominante com três de apoio (Lead).
function LeadNumber() {
  return (
    <div className="sd-hero">
      <div className="flex min-w-0 flex-col gap-2"><Bar className="h-3 w-28" /><Bar className="h-9 w-full sm:h-[72px]" /></div>
      <div className="grid gap-3 sm:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="sd-mini"><Bar className="h-3 w-16" /><Bar className="h-4 w-20" /></div>)}</div>
    </div>
  );
}

// Abas da área Admin.
function Tabs({ n = 6 }: { n?: number }) {
  return (
    <div className="flex gap-1.5 overflow-hidden border-b border-line">
      {Array.from({ length: n }, (_, i) => <Bar key={i} className="h-[42px] w-28 shrink-0 rounded-b-none" />)}
    </div>
  );
}

// Painel: cabeçalho com mês, cartão principal (valor + 3 mini + barras de 12 meses), faixa do pipeline e 2 cartões.
function Dashboard() {
  return (
    <>
      <Header kicker />
      <div className="sd-hero">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex min-w-0 flex-col gap-2"><Bar className="h-3 w-32" /><Bar className="h-9 w-full sm:h-[72px]" /><Bar className="h-1.5 w-full" /><Bar className="h-3 w-36" /></div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((i) => <div key={i} className="sd-mini"><Bar className="h-3 w-16" /><Bar className="h-4 w-20" /></div>)}
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3"><Bar className="h-3 w-28" /><Bar className="h-3 w-24" /></div>
          <div className="sd-bars" aria-hidden>
            {Array.from({ length: 12 }, (_, i) => <span key={i} className="flex h-full flex-col items-center justify-end gap-2"><span className="sd-sk block w-full max-w-[30px]" style={{ height: `${20 + ((i * 37) % 70)}%` }} /><Bar className="h-2.5 w-2" /></span>)}
          </div>
        </div>
      </div>
      <div className="sd-pipeline-strip"><Bar className="h-3 w-36" /><div className="flex min-w-0 flex-wrap gap-x-5 gap-y-2">{[0, 1, 2, 3, 4].map((i) => <Bar key={i} className="h-3 w-20" />)}</div></div>
      <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0"><Rows n={5} /><Rows n={5} /></div>
    </>
  );
}

// Agenda: cabeçalho, Dia/Semana/Mês + Hoje e setas, legenda; no celular a Semana em lista, no computador a grade.
function Calendar() {
  return (
    <>
      <Header actions={1} />
      <div className="flex flex-wrap items-center gap-3">
        <Bar className="h-10 w-[216px] rounded-[var(--radius-round)]" />
        <div className="flex items-center gap-2"><Bar className="h-8 w-16 rounded-[var(--radius-round)]" /><Bar className="size-8 rounded-[var(--radius-round)]" /><Bar className="size-8 rounded-[var(--radius-round)]" /></div>
        <Bar className="h-5 w-40" />
      </div>
      <div className="flex gap-4"><Bar className="h-3 w-14" /><Bar className="h-3 w-16" /><Bar className="h-3 w-28" /></div>
      <div className="sd-sk-card min-w-0 overflow-hidden md:hidden">
        {Array.from({ length: 7 }, (_, i) => <div key={i} className="flex flex-col gap-2 border-b border-line p-3 last:border-b-0"><div className="flex gap-2"><Bar className="h-3 w-8" /><Bar className="h-3 w-5" /></div><Bar className={`h-3 ${i % 3 ? "w-24" : "w-3/4"}`} /></div>)}
      </div>
      <div className="sd-sk-card hidden min-w-0 grid-cols-7 overflow-hidden md:grid">
        {Array.from({ length: 42 }, (_, i) => <div key={i} className="min-h-28 min-w-0 border-b border-r border-line p-2 [&:nth-child(7n)]:border-r-0"><Bar className="h-3 w-4" /></div>)}
      </div>
    </>
  );
}

// Projetos: rótulo + título com 2 botões, filtros e o quadro (colunas de 220px que rolam no celular, como o Board).
function Board() {
  return (
    <>
      <Header eyebrow actions={2} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">{[0, 1, 2, 3].map((i) => <Bar key={i} className="h-8 w-24 rounded-full" />)}</div>
        <Bar className="h-3 w-56" />
      </div>
      <div className="flex gap-4 overflow-hidden pb-4">
        {[0, 1, 2, 3, 4].map((c) => (
          <div key={c} className="flex min-w-[220px] flex-1 basis-0 flex-col gap-3 rounded-[var(--radius-md)] p-3">
            <div className="flex items-center justify-between px-1 py-2"><Bar className="h-3 w-24" /><Bar className="h-3 w-6" /></div>
            {[0, 1, 2].map((i) => <div key={i} className="sd-sk-card flex flex-col gap-2 p-4"><Bar className="h-4 w-3/4" /><Bar className="h-3 w-1/2" /></div>)}
          </div>
        ))}
      </div>
    </>
  );
}

// Financeiro: título com mês e setas, número principal, relatório (tabela) e vencidas.
function Finance() {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Bar className="h-9 w-44 rounded-[12px] lg:h-12 lg:w-56" />
        <Bar className="h-10 w-[272px] rounded-[var(--radius-round)]" />
      </div>
      <LeadNumber />
      <Rows n={4} />
      <Rows n={3} />
    </>
  );
}

// Grade de atalhos (Configurações, Mais).
function Options({ n = 6 }: { n?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: n }, (_, i) => <div key={i} className="sd-sk-card flex min-w-0 items-center gap-4 p-5"><span className="sd-sk size-11 shrink-0 rounded-[12px]" /><div className="flex min-w-0 flex-1 flex-col gap-2"><Bar className="h-4 w-2/5" /><Bar className="h-3 w-3/4" /></div></div>)}
    </div>
  );
}

const Split = ({ children }: { children: React.ReactNode }) => <div className="grid gap-6 lg:grid-cols-[3fr_2fr] [&>*]:min-w-0">{children}</div>;
const Col = ({ children }: { children: React.ReactNode }) => <div className="flex min-w-0 flex-col gap-6">{children}</div>;

export type SkeletonVariant =
  | "list" | "dashboard" | "calendar" | "board" | "finance" | "options" | "more"
  | "form-list" | "clients" | "two-lists" | "quotes" | "client" | "new-project" | "shoot-day"
  | "settings-form" | "settings-split" | "settings-billing"
  | "admin" | "admin-list" | "admin-stats-list" | "admin-billing"
  | "project" | "project-split" | "project-card" | "project-finance";

export function PageSkeleton({ variant = "list" }: { variant?: SkeletonVariant }) {
  const body = (() => {
    switch (variant) {
      case "dashboard": return <Dashboard />;
      case "calendar": return <Calendar />;
      case "board": return <Board />;
      case "finance": return <Finance />;
      case "options": return <><Header /><Options /></>;
      case "more": return <><Header /><Options n={8} /></>;
      // cadastro + lista (Equipe, Equipamentos, Portfólio, Clientes)
      case "form-list": return <><Header crumbs actions={0} /><Form fields={4} cols={4} /><Rows n={5} /></>;
      case "clients": return <><Header actions={1} /><Rows n={6} /></>;
      case "two-lists": return <><Header crumbs /><Rows n={4} /><Rows n={3} /></>;
      case "quotes": return <><Header /><Rows n={5} /><Rows n={3} /></>;
      case "client": return <><Header crumbs /><Form fields={4} cols={4} /><LeadNumber /><div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] [&>*]:min-w-0"><Col><Rows n={3} /><Rows n={3} /></Col><Rows n={4} /></div></>;
      case "new-project": return <><Header crumbs /><Form fields={6} cols={2} /></>;
      case "shoot-day": return <><Header crumbs actions={1} /><Split><Rows n={5} /><Col><Rows n={3} /><Rows n={3} /></Col></Split></>;
      case "settings-form": return <><Header crumbs /><Form fields={2} cols={1} /><Form fields={4} cols={2} /></>;
      case "settings-split": return <><Header crumbs /><div className="grid items-start gap-6 lg:grid-cols-2 [&>*]:min-w-0"><Form fields={3} cols={1} /><Form fields={3} cols={1} /></div></>;
      case "settings-billing": return <><Header crumbs /><Stats n={3} /><Form fields={3} cols={1} /></>;
      case "admin": return <><Header kicker /><Tabs /><Stats /><div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0"><Rows n={4} /><Rows n={4} /></div></>;
      case "admin-list": return <><Header kicker /><Tabs /><Rows n={6} /></>;
      case "admin-stats-list": return <><Header kicker /><Tabs /><Stats n={3} /><Rows n={5} /></>;
      case "admin-billing": return <><Header kicker /><Tabs /><Rows n={5} /><Form fields={2} cols={1} /></>;
      // abas do projeto: o cabeçalho e as abas são do layout, aqui só o conteúdo da aba
      case "project": return <><Stats /><Split><Rows n={3} /><Col><Rows n={1} /><Rows n={2} /></Col></Split></>;
      case "project-split": return <Split><Rows n={4} /><Form fields={3} cols={1} /></Split>;
      case "project-card": return <><Rows n={3} /><Form fields={2} cols={2} /></>;
      case "project-finance": return <><LeadNumber /><Rows n={3} /><Rows n={3} /></>;
      default: return <><Header /><Rows n={6} /></>;
    }
  })();
  const gap = variant === "dashboard" || variant === "calendar" || variant === "board" || variant.startsWith("project") ? "gap-6" : "gap-8";
  return <div role="status" aria-label="Carregando" className={`flex min-w-0 max-w-full flex-col ${gap}`}>{body}</div>;
}

export default function Loading() {
  return <PageSkeleton />;
}
