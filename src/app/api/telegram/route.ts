import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { messageFile, type TgMessage } from "@/lib/telegram";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Webhook do bot do Telegram. O segredo vem no header que o Telegram manda (secret_token do setWebhook)
// e é conferido no banco pela função telegram_webhook.
export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-telegram-bot-api-secret-token") ?? "";
  if (!UUID.test(secret)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const update = (await req.json().catch(() => null)) as { message?: TgMessage; edited_message?: TgMessage } | null;
  const m = update?.message ?? update?.edited_message;
  if (!m) return NextResponse.json({ ok: true }); // outros tipos de update: ignora

  const file = messageFile(m);
  const supabase = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false },
  });
  const { error } = await supabase.rpc("telegram_webhook", {
    p_secret: secret, p_chat_id: m.chat.id, p_message_id: m.message_id,
    p_sender: m.from?.username ? `@${m.from.username}` : m.from?.first_name ?? null,
    p_text: m.text ?? m.caption ?? null, p_file_id: file?.id ?? null, p_file_name: file?.name ?? null, p_file_kind: file?.kind ?? null,
  });
  if (error) {
    const unauthorized = error.message.includes("token");
    // 200 em erro nosso faria o Telegram desistir da mensagem; 500 ele tenta de novo
    return NextResponse.json({ error: unauthorized ? "unauthorized" : "erro" }, { status: unauthorized ? 401 : 500 });
  }
  return NextResponse.json({ ok: true });
}
