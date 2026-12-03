"use server";

import { refresh } from "next/cache";
import { headers } from "next/headers";
import { requirePlatformAdmin } from "@/lib/org";
import { str } from "@/lib/form";
import { messageFile, tg, type TgMessage } from "@/lib/telegram";

type S = { error?: string; ok?: string };

// Confere o token, guarda e aponta o webhook do bot para o SETDESK (o bot deixa de entregar mensagens em outro lugar).
export async function connectTelegram(_: S, f: FormData): Promise<S> {
  const { supabase } = await requirePlatformAdmin();
  const token = str(f, "token");
  if (!/^\d+:[\w-]{30,}$/.test(token)) return { error: "Token inválido. Ele tem o formato 123456789:ABC… (vem do @BotFather)." };
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host || /^(localhost|127\.|192\.168\.|10\.)/.test(host)) return { error: "O Telegram só entrega mensagens num endereço público (https). Conecte pelo app publicado." };
  try {
    await tg(token, "getMe");
    const { data, error } = await supabase.from("telegram_config").upsert({ id: true, bot_token: token }).select("webhook_secret").single();
    if (error) return { error: "Não foi possível salvar." };
    await tg(token, "setWebhook", { url: `https://${host}/api/telegram`, secret_token: data.webhook_secret, allowed_updates: ["message", "edited_message"] });
  } catch (e) {
    return { error: (e as Error).message };
  }
  refresh();
  return { ok: "Bot conectado. Mande uma mensagem para ele no Telegram para abrir a conversa." };
}

export async function disconnectTelegram() {
  const { supabase } = await requirePlatformAdmin();
  const { data } = await supabase.from("telegram_config").select("bot_token").maybeSingle();
  if (data) await tg(data.bot_token, "deleteWebhook").catch(() => null); // token revogado: apaga mesmo assim
  await supabase.from("telegram_config").delete().eq("id", true);
  refresh();
}

const KIND_BY_TYPE = (type: string) => /^image\/(jpeg|png|webp)$/.test(type) ? "photo" : type === "video/mp4" ? "video" : "document";
const FILE_MAX = 3 * 1024 * 1024; // shortcut: limite das server actions (next.config); para arquivos grandes, enviar pelo próprio Telegram

export async function sendTelegram(_: S, f: FormData): Promise<S> {
  const { supabase } = await requirePlatformAdmin();
  const { data: cfg } = await supabase.from("telegram_config").select("bot_token, chat_id").maybeSingle();
  if (!cfg?.chat_id) return { error: "Mande uma mensagem para o bot no Telegram primeiro: é assim que ele descobre sua conversa." };
  const text = str(f, "text");
  const file = f.get("file");
  const hasFile = file instanceof File && file.size > 0;
  if (!text && !hasFile) return { error: "Escreva uma mensagem ou escolha um arquivo." };
  if (hasFile && file.size > FILE_MAX) return { error: "Por aqui o arquivo pode ter até 3 MB. Maiores, mande pelo Telegram." };
  if (text.length > 4000) return { error: "Mensagem longa demais (até 4.000 caracteres)." };

  try {
    let m: TgMessage;
    if (hasFile) {
      const kind = KIND_BY_TYPE(file.type);
      const body = new FormData();
      body.set("chat_id", String(cfg.chat_id));
      body.set(kind, file, file.name);
      if (text) body.set("caption", text.slice(0, 1024));
      m = await tg<TgMessage>(cfg.bot_token, `send${kind[0].toUpperCase()}${kind.slice(1)}`, body);
    } else {
      m = await tg<TgMessage>(cfg.bot_token, "sendMessage", { chat_id: cfg.chat_id, text });
    }
    const sent = messageFile(m);
    await supabase.from("telegram_messages").insert({
      chat_id: cfg.chat_id, message_id: m.message_id, from_me: true, sender: "Você",
      text: m.text ?? m.caption ?? null, file_id: sent?.id ?? null, file_name: hasFile ? file.name : null, file_kind: sent?.kind ?? null,
    });
  } catch (e) {
    return { error: (e as Error).message };
  }
  refresh();
  return {};
}
