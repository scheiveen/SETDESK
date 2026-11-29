"use server";

import { refresh } from "next/cache";
import { requireOrg } from "@/lib/org";
import { money, str } from "@/lib/form";

type S = { error?: string; ok?: string };

// Dono/admin escolhe o plano e o ciclo. A função no banco confere permissão e limite de pessoas.
export async function choosePlan(_: S, f: FormData): Promise<S> {
  const { supabase } = await requireOrg();
  const cycle = str(f, "cycle") === "anual" ? "anual" : "mensal";
  const { error } = await supabase.rpc("choose_plan", { p_plan: str(f, "plan"), p_cycle: cycle });
  if (error) return { error: error.message.includes("só o dono") ? "Só o dono ou um admin da produtora muda o plano." : error.message };
  refresh();
  return { ok: "Plano escolhido. O pagamento pelo Asaas será liberado em breve." };
}

// Preços dos planos: só o administrador da plataforma (a regra no banco garante).
export async function savePlanPrices(_: S, f: FormData): Promise<S> {
  const { supabase } = await requireOrg();
  const { data: admin } = await supabase.rpc("is_platform_admin");
  if (!admin) return { error: "Sem permissão." };
  for (const id of f.getAll("id").map(String)) {
    const month = money(f, `month_${id}`), year = money(f, `year_${id}`);
    const { error } = await supabase.from("billing_plans").update({ price_month_cents: month || null, price_year_cents: year || null }).eq("id", id);
    if (error) return { error: "Não foi possível salvar." };
  }
  refresh();
  return { ok: "Preços salvos." };
}
