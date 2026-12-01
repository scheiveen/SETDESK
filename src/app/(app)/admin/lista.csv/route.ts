import { createClient } from "@/lib/supabase/server";

// nome/empresa vêm do formulário público: "=", "+", "-", "@" no começo viram fórmula no Excel/Sheets, então ganham um ' na frente
const cell = (v: string | null) => `"${(v ?? "").replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""')}"`;

// CSV da lista de espera (abre no Excel/Sheets). Só admins da plataforma.
export async function GET() {
  const supabase = await createClient();
  const { data: admin } = await supabase.rpc("is_platform_admin");
  if (!admin) return new Response("sem permissão", { status: 403 });
  const { data } = await supabase.rpc("list_waitlist");
  const lines = ["nome,email,empresa,inscrito_em", ...(data ?? []).map((r) => [cell(r.name), cell(r.email), cell(r.company), cell(r.created_at)].join(","))];
  return new Response("﻿" + lines.join("\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="lista-de-espera-setdesk.csv"', "Cache-Control": "no-store" },
  });
}
