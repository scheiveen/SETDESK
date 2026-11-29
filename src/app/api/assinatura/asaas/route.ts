import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Body = {
  event?: string;
  payment?: { subscription?: string; externalReference?: string; dueDate?: string; invoiceUrl?: string };
  subscription?: { id?: string; externalReference?: string };
};

// Webhook das assinaturas do SETDESK (conta Asaas da plataforma). O token é conferido no banco.
export async function POST(req: NextRequest) {
  const token = req.headers.get("asaas-access-token") ?? "";
  if (!UUID.test(token)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const b = (await req.json().catch(() => null)) as Body | null;
  const sub = b?.payment?.subscription ?? b?.subscription?.id;
  const org = b?.payment?.externalReference ?? b?.subscription?.externalReference;
  if (!b?.event || !sub || !org || !UUID.test(org)) return NextResponse.json({ ok: true }); // não é de assinatura: ignora

  const supabase = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  const { error } = await supabase.rpc("platform_asaas_webhook", {
    p_token: token, p_org: org, p_subscription: sub, p_event: b.event,
    p_due: b.payment?.dueDate ?? new Date().toISOString().slice(0, 10), p_pay_url: b.payment?.invoiceUrl ?? "",
  });
  if (error) {
    const unauthorized = error.message.includes("token");
    return NextResponse.json({ error: unauthorized ? "unauthorized" : "erro" }, { status: unauthorized ? 401 : 500 });
  }
  return NextResponse.json({ ok: true });
}
