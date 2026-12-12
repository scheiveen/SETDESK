"use client";

import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import { Plus } from "lucide-react";
import { HScroll } from "@/components/hscroll";
import { StatusTag } from "@/components/ui";
import { COLUMNS, KIND_LABEL, columnIndex, shortDate, type Stage } from "@/lib/stages";
import type { BoardProject } from "@/lib/projects";
import { moveProject } from "../actions";

export function Board({ projects }: { projects: BoardProject[] }) {
  const [, start] = useTransition();
  const [items, move] = useOptimistic(projects, (list, { id, stage }: { id: string; stage: Stage }) =>
    list.map((p) => (p.id === id ? { ...p, stage } : p)),
  );

  function drop(e: React.DragEvent, stage: Stage) {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/project-id");
    const current = items.find((p) => p.id === id);
    if (!current || COLUMNS[columnIndex(current.stage)]?.stages.includes(stage)) return;
    start(async () => {
      move({ id, stage });
      await moveProject(id, stage);
    });
  }

  return (
    <HScroll snap className="flex gap-4 pb-4">
      {COLUMNS.map((col, i) => {
        const cards = items.filter((p) => columnIndex(p.stage) === i);
        return (
          <section
            key={col.label}
            id={`etapa-${i}`}
            aria-label={col.label}
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add("is-over"); }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) e.currentTarget.classList.remove("is-over"); }}
            onDrop={(e) => { e.currentTarget.classList.remove("is-over"); drop(e, col.stages[0]); }}
            className="sd-col flex min-w-[220px] flex-1 basis-0 flex-col gap-3 self-start rounded-[var(--radius-md)] bg-[color-mix(in_srgb,var(--surface-raised)_55%,var(--surface))] p-3"
          >
            <header className="flex items-center justify-between px-1 py-2">
              <h2 className="label">{col.label}</h2>
              <div className="flex items-center gap-3">
                <span className="mono-sm text-ink-muted">{cards.length}</span>
                <Link href={`/projetos/novo?stage=${col.stages[0]}`} aria-label={`Novo projeto em ${col.label}`} className="text-ink-muted hover:text-ink">
                  <Plus size={18} strokeWidth={1.75} />
                </Link>
              </div>
            </header>
            {cards.map((p) => (
              <Link
                key={p.id}
                href={`/projetos/${p.id}`}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("text/project-id", p.id)}
                className="sd-card sd-card-fluid hover:border-line-strong"
              >
                <div className="sd-card-top">
                  <span className="sd-card-kind whitespace-nowrap">{KIND_LABEL[p.kind]}</span>
                  <StatusTag tag={p.tag} />
                </div>
                <div>
                  <h3 className="sd-card-title">{p.title}</h3>
                  {p.client && <p className="sd-card-client">{p.client}</p>}
                </div>
                {p.due_date && (
                  <div className="sd-card-foot">
                    <div className="sd-card-due">
                      <span className="sd-card-due-label">{i < 2 ? "Prazo" : "Entrega"}</span>
                      <span className={`sd-card-due-date ${p.tag.kind === "atrasado" ? "is-late" : ""}`}>
                        {shortDate(p.due_date).dm} · {shortDate(p.due_date).wd}
                      </span>
                    </div>
                  </div>
                )}
              </Link>
            ))}
          </section>
        );
      })}
    </HScroll>
  );
}
