import type { Tag } from "@/lib/stages";
import { COLUMNS } from "@/lib/stages";

const TAG_ICON: Record<Tag["kind"], React.ReactNode> = {
  neutro: <rect x="1.5" y="1.5" width="7" height="7" fill="none" stroke="currentColor" strokeWidth="1.6" />,
  producao: <circle cx="5" cy="5" r="3.5" fill="currentColor" />,
  revisao: <path d="M2.5 1.5v7M7.5 1.5v7" stroke="currentColor" strokeWidth="2" />,
  aprovado: <path d="M1.5 5.2 4 7.6l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" />,
  entregue: <path d="M1.5 5.2 4 7.6l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" />,
  atrasado: <path d="M5 1v5.2M5 8v1" stroke="currentColor" strokeWidth="1.8" />,
};

export function StatusTag({ tag }: { tag: Tag }) {
  return (
    <span className={`sd-tag ${tag.kind === "neutro" ? "" : `sd-tag-${tag.kind}`}`}>
      <svg viewBox="0 0 10 10" aria-hidden>{TAG_ICON[tag.kind]}</svg>
      {tag.label}
    </span>
  );
}

const AV_COLORS = ["a", "b", "c", "d", "e"];
export const initials = (name: string) =>
  name
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

export function Avatar({ name, size = 28 }: { name: string; size?: number }) {
  const color = AV_COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AV_COLORS.length];
  return (
    <span className={`sd-av sd-av-${color}`} style={{ width: size, height: size, fontSize: size * 0.36 }} title={name}>
      {initials(name)}
    </span>
  );
}

// Pipeline do projeto. Com `action`, cada passo vira botão que move o projeto para aquela etapa.
export function Pipeline({ current, action }: { current: number; action?: (stage: string) => Promise<void> }) {
  return (
    <ol className="sd-pipe">
      {COLUMNS.map((col, i) => {
        const cls = i < current ? "sd-pipe-done" : i === current ? "sd-pipe-now" : "";
        const body = (
          <>
            <span className="sd-pipe-bar" />
            <span className="sd-pipe-num">{String(i + 1).padStart(2, "0")}</span>
            <span className="sd-pipe-name">{col.label}</span>
          </>
        );
        return (
          <li key={col.label} className={`sd-pipe-step ${cls}`} aria-current={i === current ? "step" : undefined}>
            {action && i !== current ? (
              <form action={action.bind(null, col.stages[0])} className="contents">
                <button className="flex flex-col gap-1.5 text-left" title={`Mover para ${col.label}`}>
                  {body}
                </button>
              </form>
            ) : (
              body
            )}
          </li>
        );
      })}
    </ol>
  );
}
