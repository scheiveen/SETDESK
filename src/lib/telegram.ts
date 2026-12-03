import "server-only";

// Cliente mínimo da Bot API do Telegram. O token fica em telegram_config (só admins da plataforma leem).
export async function tg<T>(token: string, method: string, body?: Record<string, unknown> | FormData): Promise<T> {
  const form = body instanceof FormData;
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: form || !body ? undefined : { "Content-Type": "application/json" },
    body: form ? body : body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(30_000),
  }).catch(() => { throw new Error("Não foi possível falar com o Telegram."); });
  const json = (await res.json().catch(() => ({}))) as { ok?: boolean; result?: T; description?: string };
  if (!json.ok) throw new Error(res.status === 401 || res.status === 404 ? "Token do bot inválido." : json.description || `Telegram respondeu ${res.status}`);
  return json.result as T;
}

type TgFile = { file_id: string; file_name?: string };
export type TgMessage = {
  message_id: number;
  chat: { id: number };
  from?: { first_name?: string; username?: string };
  text?: string;
  caption?: string;
  photo?: TgFile[];
  video?: TgFile;
  document?: TgFile;
  audio?: TgFile;
  voice?: TgFile;
};

// Arquivo de uma mensagem (na foto, o maior tamanho vem por último).
export function messageFile(m: TgMessage) {
  if (m.photo?.length) return { id: m.photo.at(-1)!.file_id, name: null, kind: "photo" };
  for (const kind of ["video", "document", "audio", "voice"] as const) {
    const f = m[kind];
    if (f) return { id: f.file_id, name: f.file_name ?? null, kind };
  }
  return null;
}
