import type { Database } from "@/lib/supabase/database.types";
import { todaySP } from "./dates.ts";

type Enums = Database["public"]["Enums"];
export type Stage = Enums["project_stage"];
export type Kind = Enums["project_kind"];

export const KIND_LABEL: Record<Kind, string> = { video: "Vídeo", foto: "Foto", video_foto: "Vídeo + Foto" };

// Colunas do quadro / passos do pipeline, como no design. Cada coluna agrupa etapas do banco;
// soltar um cartão numa coluna leva o projeto para a primeira etapa dela.
export const COLUMNS: { label: string; stages: Stage[] }[] = [
  { label: "Briefing", stages: ["orcamento"] },
  { label: "Pré-produção", stages: ["pre_producao"] },
  { label: "Captação", stages: ["captacao"] },
  { label: "Pós-produção", stages: ["edicao", "revisao"] },
  { label: "Entrega", stages: ["entrega", "pago"] },
];
export const columnIndex = (stage: Stage) => COLUMNS.findIndex((c) => c.stages.includes(stage));

export type Tag = { kind: "neutro" | "producao" | "revisao" | "aprovado" | "entregue" | "atrasado"; label: string };

// Status mostrado no cartão: vem da etapa, do prazo e das revisões em aberto.
export function projectTag(p: {
  stage: Stage;
  due_date: string | null;
  inReview?: boolean;
}, today = todaySP()): Tag {
  if (p.stage === "pago") return { kind: "entregue", label: "Entregue" };
  if (p.stage === "entrega") return { kind: "aprovado", label: "Aprovado" };
  if (p.stage === "cancelado") return { kind: "neutro", label: "Cancelado" };
  if (p.due_date && p.due_date < today) return { kind: "atrasado", label: "Atrasado" };
  if (p.stage === "orcamento") return { kind: "neutro", label: "Briefing" };
  if (p.inReview || p.stage === "revisao") return { kind: "revisao", label: "Em revisão" };
  return { kind: "producao", label: "Em produção" };
}

// "2026-12-12" -> "12/12" e dia da semana curto, sem fuso (datas sem hora).
export function shortDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("pt-BR", { weekday: "short", timeZone: "UTC" });
  return { dm: `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}`, wd: wd.replace(".", "") };
}

export function daysUntil(iso: string, today = todaySP()) {
  return Math.round((Date.parse(iso) - Date.parse(today)) / 86_400_000);
}
