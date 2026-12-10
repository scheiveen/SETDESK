import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { notify } from "@/lib/push";
import { formatBRL } from "@/lib/format";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Webhook do Asaas (um endpoint por produtora). O token vem no header asaas-access-token
// e é conferido no banco pela função asaas_webhook. Entrega é "at least once": a baixa é idempotente.
export async function POST(req: NextRequest, { params }: RouteContext<"/api/asaas/[org]">) {
  const { org } = await params;
  const token = req.headers.get("asaas-access-token") ?? "";
  if (!UUID.test(org) || !UUID.test(token)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { event?: string; payment?: { id?: string; value?: number; description?: string; billingType?: string } } | null;
  if (!body?.event || !body.payment?.id) return NextResponse.json({ ok: true }); // evento sem cobrança: ignora

  const supabase = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false },
  });
  const { error } = await supabase.rpc("asaas_webhook", { p_org: org, p_token: token, p_payment_id: body.payment.id, p_event: body.event });
  if (error) {
    const unauthorized = error.message.includes("token");
    return NextResponse.json({ error: unauthorized ? "unauthorized" : "erro" }, { status: unauthorized ? 401 : 500 });
  }
  // pagamento caiu: cartão avisa no CONFIRMED (o RECEIVED vem ~30 dias depois); Pix e boleto no RECEIVED
  const p = body.payment;
  if (body.event === (p.billingType === "CREDIT_CARD" ? "PAYMENT_CONFIRMED" : "PAYMENT_RECEIVED")) {
    notify("org", org, { title: "Pagamento recebido", body: [p.value ? formatBRL(Math.round(p.value * 100)) : null, p.description].filter(Boolean).join(" · "), url: "/financeiro" });
  }
  return NextResponse.json({ ok: true });
}
