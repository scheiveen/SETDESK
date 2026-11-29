import Link from "next/link";
import { ChevronRight } from "lucide-react";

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
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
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
    <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
      <p className="body-strong">{title}</p>
      {children && <div className="small text-ink-muted">{children}</div>}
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
  return <div className={`sd-row flex items-center gap-4 border-b border-line px-5 py-4 last:border-b-0 ${className}`}>{children}</div>;
}

export function Stat({ label, value, tone }: { label: string; value: string; tone?: "ok" | "warn" | "bad" }) {
  const color = tone === "ok" ? "text-croma-ink" : tone === "warn" ? "text-alerta-ink" : tone === "bad" ? "text-erro-ink" : "";
  const bar = tone === "ok" ? "var(--croma)" : tone === "warn" ? "var(--alerta-ink)" : tone === "bad" ? "var(--erro)" : "var(--accent)";
  return (
    <div className="sd-stat flex flex-col items-center gap-1 rounded-[var(--radius-md)] border border-line bg-surface-raised px-5 py-5 text-center" style={{ "--bar": bar } as React.CSSProperties}>
      <span className="label uppercase text-ink-muted">{label}</span>
      <span className={`sd-stat-value ${color}`}>{value}</span>
    </div>
  );
}

export const inputCls = "sd-field-input";
