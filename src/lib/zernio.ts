import "server-only";

// Cliente mínimo da API do Zernio (publicação em redes sociais). A chave é da produtora (org_integrations).
const BASE = "https://zernio.com/api/v1";

export async function zernio<T>(apiKey: string, path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const res = await fetch(BASE + path, {
    method: init?.method ?? (init?.body ? "POST" : "GET"),
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", ...(init?.body ? { "Idempotency-Key": crypto.randomUUID() } : {}) },
    body: init?.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000), // publicar em várias redes pode demorar um pouco mais
  }).catch((e) => { throw new Error(e?.name === "TimeoutError" ? "O Zernio não respondeu a tempo. Tente de novo." : "Não foi possível falar com o Zernio."); });
  const json = await res.json().catch(() => ({}));
  // 207 = publicação imediata com falha em alguma rede: também é erro para quem postou
  if (!res.ok || res.status === 207) {
    const j = json as { error?: string | { message?: string }; message?: string };
    const msg = typeof j.error === "string" ? j.error : j.error?.message ?? j.message;
    throw new Error(res.status === 401 ? "Chave do Zernio inválida." : res.status === 409 ? "Esse mesmo texto já foi postado nessa conta nas últimas 24 horas." : msg || `Zernio respondeu ${res.status}`);
  }
  return json as T;
}

export type ZAccount = { _id: string; platform: string; username?: string; displayName?: string; name?: string; status?: string };
export const accountLabel = (a: ZAccount) => a.username ? `@${a.username.replace(/^@/, "")}` : a.displayName ?? a.name ?? a.platform;

export const listAccounts = (key: string) => zernio<{ accounts: ZAccount[] }>(key, "/accounts?status=connected").then((r) => r.accounts);

export type ZPost = { _id: string; content?: string; status: string; scheduledFor?: string; createdAt?: string; platforms?: { platform: string; status?: string }[] };
export const listPosts = (key: string) => zernio<{ posts: ZPost[] }>(key, "/posts?limit=10").then((r) => r.posts);

export const PLATFORM_LABEL: Record<string, string> = {
  instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", facebook: "Facebook", linkedin: "LinkedIn", twitter: "X",
  threads: "Threads", pinterest: "Pinterest", bluesky: "Bluesky", reddit: "Reddit", googlebusiness: "Google Meu Negócio",
};
export const POST_STATUS: Record<string, string> = {
  draft: "Rascunho", pending_approval: "Aguardando aprovação", scheduled: "Agendado", publishing: "Publicando",
  published: "Publicado", partial: "Publicado em parte", failed: "Falhou", cancelled: "Cancelado",
};

// Mídia vai direto para o armazenamento do Zernio (presign): nada fica no nosso banco nem passa pela Vercel.
export const MEDIA_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp", "video/mp4", "video/quicktime", "video/webm", "video/x-m4v", "video/mpeg", "video/x-msvideo", "application/pdf"];
export const MEDIA_MAX = 5 * 1024 ** 3; // limite do Zernio: 5 GB

export type Presigned = { uploadUrl: string; publicUrl: string };
export const presignMedia = (key: string, filename: string, contentType: string, size: number) =>
  zernio<Presigned>(key, "/media/presign", { body: { filename, contentType, size } });

export type ZPostStats = {
  _id: string; content?: string; publishedAt?: string; platformPostUrl?: string; thumbnailUrl?: string | null;
  mediaType?: string; mediaProductType?: string;
  analytics?: { impressions?: number; reach?: number; likes?: number; comments?: number; shares?: number; saves?: number; views?: number; engagementRate?: number };
};
// Métricas por post de uma conta (até 40 por página; mais recentes primeiro).
export const postAnalytics = (key: string, accountId: string, fromDate: string) =>
  zernio<{ posts: ZPostStats[]; overview?: { lastSync?: string } }>(key, `/analytics?accountId=${encodeURIComponent(accountId)}&fromDate=${fromDate}&limit=40&view=summary`);
