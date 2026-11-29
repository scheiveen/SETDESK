"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireLaunchAccess } from "@/lib/org";

export async function createOrganization(form: FormData) {
  const name = String(form.get("name") ?? "").trim();
  if (!name) return;
  const supabase = await createClient();
  await requireLaunchAccess(supabase);
  const { error } = await supabase.rpc("create_organization", { org_name: name });
  if (error) throw new Error(error.message);
  redirect("/painel");
}
