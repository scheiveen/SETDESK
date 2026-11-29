import "server-only";

// Cliente mínimo da API v3 do Asaas. A chave é de cada produtora (org_integrations), nunca vai para o navegador.
const BASE = { sandbox: "https://api-sandbox.asaas.com/v3", production: "https://api.asaas.com/v3" } as const;

export type AsaasEnv = keyof typeof BASE;

export async function asaas<T>(env: AsaasEnv, apiKey: string, path: string, body?: unknown, method?: "PUT"): Promise<T> {
  const res = await fetch(BASE[env] + path, {
    method: method ?? (body ? "POST" : "GET"),
    headers: { access_token: apiKey, "Content-Type": "application/json", "User-Agent": "SetDesk" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000), // Asaas travado não pode travar a tela
  }).catch((e) => { throw new Error(e?.name === "TimeoutError" ? "O Asaas não respondeu a tempo. Tente de novo." : "Não foi possível falar com o Asaas."); });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (json as { errors?: { description: string }[] }).errors?.map((e) => e.description).join("; ");
    throw new Error(msg || `Asaas respondeu ${res.status}`);
  }
  return json as T;
}

// Cria (ou atualiza) o webhook de cobranças do SETDESK na conta Asaas da produtora, para a baixa
// automática funcionar sem a pessoa configurar nada. Só roda com o app publicado (APP_URL https).
export async function ensureWebhook(env: AsaasEnv, apiKey: string, orgId: string, token: string, email: string) {
  const base = process.env.APP_URL?.replace(/\/$/, "");
  if (!base?.startsWith("https://")) return "sem-url" as const;
  const url = `${base}/api/asaas/${orgId}`;
  const body = {
    name: "SETDESK", url, email, enabled: true, interrupted: false, apiVersion: 3, authToken: token, sendType: "SEQUENTIALLY",
    events: ["PAYMENT_RECEIVED", "PAYMENT_CONFIRMED", "PAYMENT_OVERDUE", "PAYMENT_DELETED", "PAYMENT_REFUNDED"],
  };
  const { data } = await asaas<{ data: { id: string; url: string }[] }>(env, apiKey, "/webhooks?limit=100");
  const found = data.find((w) => w.url === url);
  if (found) await asaas(env, apiKey, `/webhooks/${found.id}`, body, "PUT");
  else await asaas(env, apiKey, "/webhooks", body);
  return "ok" as const;
}
