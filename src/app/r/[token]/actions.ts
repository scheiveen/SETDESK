"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { notify } from "@/lib/push";

export async function addComment(token: string, versionId: string, body: string, timecode: number | null, author: string) {
  const a = author.trim();
  const b = body.trim();
  if (!a || !b) return { error: "Preencha seu nome e o comentário." };
  if (a.length > 80 || b.length > 2000) return { error: "Texto longo demais." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("add_review_comment", {
    p_token: token,
    p_version_id: versionId,
    p_author: a,
    p_timecode: timecode as number, // null = comentário geral; o tipo gerado não marca o parâmetro como opcional
    p_body: b,
  });
  if (error) return { error: "Não foi possível enviar. O corte pode já ter sido aprovado." };
  refresh();
  return {};
}

export async function approve(token: string, name: string) {
  if (!name.trim()) return { error: "Informe seu nome para aprovar." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("approve_deliverable", { p_token: token, p_name: name });
  if (error) return { error: "Não foi possível aprovar." };
  notify("review", token, { title: "Corte aprovado", body: `${name.trim()} aprovou o vídeo.`, url: "/revisoes" });
  refresh();
  return {};
}
