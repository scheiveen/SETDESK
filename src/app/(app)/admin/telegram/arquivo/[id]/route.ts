import { isPlatformAdmin } from "@/lib/org";
import { createClient } from "@/lib/supabase/server";
import { tg } from "@/lib/telegram";

// o servidor de arquivos do Telegram costuma responder octet-stream: deduz pelo nome para o navegador mostrar
const TYPES: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", mp4: "video/mp4", mov: "video/quicktime", oga: "audio/ogg", ogg: "audio/ogg", mp3: "audio/mpeg", pdf: "application/pdf" };

// Abre um arquivo da conversa: o servidor busca no Telegram (o token do bot nunca vai para o navegador).
export async function GET(req: Request, { params }: RouteContext<"/admin/telegram/arquivo/[id]">) {
  if (!(await isPlatformAdmin())) return new Response("sem permissão", { status: 403 });
  const { id } = await params;
  const supabase = await createClient();
  // só arquivos que estão na conversa
  const [{ data: cfg }, { data: msg }] = await Promise.all([
    supabase.from("telegram_config").select("bot_token").maybeSingle(),
    supabase.from("telegram_messages").select("file_name").eq("file_id", id).limit(1).maybeSingle(),
  ]);
  if (!cfg || !msg) return new Response("não encontrado", { status: 404 });
  try {
    const f = await tg<{ file_path?: string }>(cfg.bot_token, "getFile", { file_id: id });
    if (!f.file_path) throw new Error();
    const res = await fetch(`https://api.telegram.org/file/bot${cfg.bot_token}/${f.file_path}`, { cache: "no-store" });
    if (!res.ok || !res.body) throw new Error();
    const name = msg.file_name ?? f.file_path.split("/").pop() ?? "arquivo";
    const download = new URL(req.url).searchParams.has("baixar");
    return new Response(res.body, {
      headers: {
        "Content-Type": TYPES[f.file_path.split(".").pop()!.toLowerCase()] ?? "application/octet-stream",
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(name)}`,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    // a Bot API só baixa arquivos de até 20 MB
    return new Response("Não foi possível abrir o arquivo (o Telegram só libera para bots arquivos de até 20 MB).", { status: 502 });
  }
}
