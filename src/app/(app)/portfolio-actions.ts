"use server";

import { refresh } from "next/cache";
import { requireOrg } from "@/lib/org";
import { optStr, required, str, url } from "@/lib/form";

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

export async function savePortfolioItem(id: string | null, f: FormData) {
  const { supabase, org } = await requireOrg();
  const year = str(f, "year") ? Number(str(f, "year")) : null;
  if (year !== null && !(year > 1900 && year < 2100)) throw new Error("Ano inválido");
  const row = { title: required(f, "title"), client: optStr(f, "client"), year, video_url: url(f, "video_url"), published: str(f, "published") === "on" };
  if (id) fail((await supabase.from("portfolio_items").update(row).eq("id", id)).error);
  else {
    const { count } = await supabase.from("portfolio_items").select("id", { count: "exact", head: true });
    fail((await supabase.from("portfolio_items").insert({ ...row, org_id: org.id, position: count ?? 0 })).error);
  }
  refresh();
}

export async function deletePortfolioItem(id: string) {
  const { supabase } = await requireOrg();
  fail((await supabase.from("portfolio_items").delete().eq("id", id)).error);
  refresh();
}
