"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { syncLater } from "@/lib/google";
import { requireOrg } from "@/lib/org";
import { parseBRL } from "@/lib/format";
import { KIND_LABEL, COLUMNS, type Kind, type Stage } from "@/lib/stages";

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const STAGES = COLUMNS.flatMap((c) => c.stages);

export async function createProject(form: FormData) {
  const { supabase, org } = await requireOrg();
  const title = text(form, "title");
  const kind = text(form, "kind") as Kind;
  const stage = (text(form, "stage") || "orcamento") as Stage;
  const due = text(form, "due_date") || null;
  const clientName = text(form, "client");
  const rounds = Number(text(form, "rounds") || 3);
  const extra = parseBRL(text(form, "extra_price") || "0");
  if (
    !title || !(kind in KIND_LABEL) || !STAGES.includes(stage) || (due && !/^\d{4}-\d{2}-\d{2}$/.test(due)) ||
    !Number.isInteger(rounds) || rounds < 0 || extra === null
  )
    throw new Error("Dados inválidos");

  let client_id: string | null = null;
  if (clientName) {
    const { data: found } = await supabase.from("clients").select("id").ilike("name", clientName.replace(/[%_\\]/g, "\\$&")).limit(1).maybeSingle();
    client_id = found?.id ?? null;
    if (!client_id) {
      const { data: created, error } = await supabase.from("clients").insert({ org_id: org.id, name: clientName }).select("id").single();
      if (error) throw new Error(error.message);
      client_id = created.id;
    }
  }

  const { data, error } = await supabase
    .from("projects")
    .insert({ org_id: org.id, title, kind, stage, due_date: due, client_id, review_rounds_included: rounds, extra_round_price_cents: extra })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  if (due) syncLater(supabase, org.id);
  redirect(`/projetos/${data.id}`);
}

export async function moveProject(projectId: string, stage: string) {
  if (!STAGES.includes(stage as Stage)) throw new Error("Etapa inválida");
  const { supabase, org } = await requireOrg();
  const { error } = await supabase.from("projects").update({ stage: stage as Stage }).eq("id", projectId);
  if (error) throw new Error(error.message);
  syncLater(supabase, org.id); // projeto pago/cancelado sai da agenda
  refresh();
}

export async function createDeliverable(projectId: string, form: FormData) {
  const { supabase, org } = await requireOrg();
  const title = text(form, "title");
  if (!title) return;
  const { error } = await supabase.from("deliverables").insert({ org_id: org.id, project_id: projectId, title });
  if (error) throw new Error(error.message);
  refresh();
}

export async function addVersion(deliverableId: string, form: FormData) {
  const { supabase, org } = await requireOrg();
  const url = text(form, "video_url");
  if (!/^https?:\/\/\S+$/.test(url)) throw new Error("Link do vídeo inválido");
  const { data: last } = await supabase
    .from("deliverable_versions")
    .select("number")
    .eq("deliverable_id", deliverableId)
    .order("number", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase.from("deliverable_versions").insert({
    org_id: org.id,
    deliverable_id: deliverableId,
    number: (last?.number ?? 0) + 1,
    video_url: url,
    notes: text(form, "notes") || null,
  });
  if (error) throw new Error(error.message);
  refresh();
}

export async function setCommentResolved(commentId: string, resolved: boolean) {
  const { supabase } = await requireOrg();
  const { error } = await supabase.from("review_comments").update({ resolved }).eq("id", commentId);
  if (error) throw new Error(error.message);
  refresh();
}

export async function addTeamComment(versionId: string, body: string, timecode: number | null) {
  const { supabase, org, user } = await requireOrg();
  const text = body.trim();
  if (!text || text.length > 2000) return { error: "Escreva o ajuste (até 2000 caracteres)." };
  const { error } = await supabase.from("review_comments").insert({
    org_id: org.id,
    version_id: versionId,
    author_name: (user.email ?? "Equipe").split("@")[0].slice(0, 80),
    timecode_seconds: timecode,
    body: text,
    from_client: false,
  });
  if (error) return { error: "Não foi possível comentar." };
  refresh();
  return {};
}
