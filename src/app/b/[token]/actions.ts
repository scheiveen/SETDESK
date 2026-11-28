"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { readAnswers } from "@/lib/briefing";

export async function submitBriefing(token: string, _: { error?: string }, f: FormData) {
  const answers = readAnswers(f);
  if (!answers.objetivo) return { error: "Conte pelo menos o objetivo do vídeo." };
  const { error } = await (await createClient()).rpc("submit_briefing", { p_token: token, p_answers: answers });
  if (error) return { error: "Não foi possível enviar. Tente de novo." };
  refresh();
  return {};
}
