"use server";

import { refresh } from "next/cache";
import { requireOrg } from "@/lib/org";

export async function createBriefing(projectId: string) {
  const { supabase, org } = await requireOrg();
  const { error } = await supabase.from("briefings").insert({ org_id: org.id, project_id: projectId });
  if (error) throw new Error(error.message);
  refresh();
}
