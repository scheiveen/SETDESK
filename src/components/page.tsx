import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatBRL, splitBRL } from "@/lib/format";
import { RollBRL } from "@/components/roll-number";

// Blocos de página compartilhados: mudar a estética aqui muda todas as telas.

export function PageHeader({ kicker, title, actions, crumbs }: {
  kicker?: string;
  title: string;
  actions?: React.ReactNode;
  crumbs?: { href: string; label: string }[];
}) {
  return (
    <div className="flex flex-col gap-4">
      {crumbs && (
        <nav aria-label="Trilha" className="small flex items-center gap-2 text-ink-muted">
          {crumbs.map((c) => (
            <span key={c.href} className="flex items-center gap-2">
              <Link href={c.href} className="hover:text-ink">{c.label}</Link>
              <ChevronRight size={14} aria-hidden />
            </span>
          ))}
          <span className="text-ink">{title}</span>
        </nav>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="display">{title}</h1>
          {kicker && <span className="sd-kicker">{kicker}</span>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function Card({ title, aside, children, className = "" }: {
  title?: React.ReactNode;
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-[var(--radius-md)] border border-line bg-surface-raised ${className}`}>
      {title && (
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-4">
          <h2 className="sd-panel-title">{title}</h2>
          {aside}
        </header>
      )}
      {children}
    </section>
  );
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2 px-6 py-8">
      <p className="body-strong">{title}</p>
      {children && <div className="small text-ink-muted [&_a]:text-[var(--accent-ink)] [&_a]:underline [&_a]:underline-offset-2">{children}</div>}
    </div>
  );
}

export function Field({ label, hint, className = "", children }: { label: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`sd-field min-w-0 ${className}`}>
      <span className="sd-field-label">{label}</span>
      {children}
      {hint && <span className="sd-field-hint">{hint}</span>}
    </label>
  );
}

export function Row({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`sd-row flex items-center gap-4 border-b border-line px-6 py-4 last:border-b-0 ${className}`}>{children}</div>;
}

export function Stat({ label, value, tone }: { label: string; value: string; tone?: "ok" | "warn" | "bad" }) {
  const color = tone === "ok" ? "text-croma-ink" : tone === "warn" ? "text-alerta-ink" : tone === "bad" ? "text-erro-ink" : "";
  return (
    <div className="flex flex-col gap-1 rounded-[var(--radius-md)] border border-line bg-surface-raised px-6 py-4">
      <span className="label text-ink-muted">{label}</span>
      <span className={`sd-stat-value ${color}`}>{value}</span>
    </div>
  );
}

// O dado principal da tela: ocupa a largura que tiver, até 72px, sem nunca cortar (--n = quantos caracteres precisam caber; moeda e centavos, menores, contam metade).
export function Big({ cents, text, className = "" }: { cents?: number; text?: string; className?: string }) {
  const n = cents === undefined ? text?.length : splitBRL(cents)[1].length + 3.5;
  return (
    <div className={`sd-big ${className}`}>
      <p className="sd-hero-value" style={{ "--n": n } as React.CSSProperties}>{cents === undefined ? text : <RollBRL cents={cents} />}</p>
    </div>
  );
}

// Números de apoio: pequenos e neutros; cor só quando pedem atenção.
export function Minis({ items }: { items: { label: string; cents: number; bad?: boolean }[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(112px,1fr))]">
      {items.map((s) => (
        <div key={s.label} className="sd-mini">
          <span className="label text-ink-muted">{s.label}</span>
          <span className={`font-bold ${s.bad ? "text-erro-ink" : ""}`}>{formatBRL(s.cents)}</span>
        </div>
      ))}
    </div>
  );
}

// Um número dominante e os de apoio ao lado (Financeiro, projeto, cliente).
export function Lead({ label, cents, hint, bad, items }: { label: string; cents: number; hint?: string; bad?: boolean; items: { label: string; cents: number; bad?: boolean }[] }) {
  return (
    <section className="sd-hero">
      <div>
        <p className="label text-ink-muted">{label}</p>
        <Big cents={cents} className={bad ? "text-erro-ink" : ""} />
        {hint && <p className="small mt-1 text-ink-muted">{hint}</p>}
      </div>
      <Minis items={items} />
    </section>
  );
}

export const inputCls = "sd-field-input";
