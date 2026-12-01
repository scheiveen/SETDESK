import "server-only";

// Cliente mínimo da API v3 do Asaas. A chave é de cada produtora (org_integrations), nunca vai para o navegador.
const BASE = { sandbox: "https://api-sandbox.asaas.com/v3", production: "https://api.asaas.com/v3" } as const;

export type AsaasEnv = keyof typeof BASE;

export async function asaas<T>(env: AsaasEnv, apiKey: string, path: string, body?: unknown, method?: "PUT" | "DELETE"): Promise<T> {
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
  return ensureWebhookAt(env, apiKey, `/api/asaas/${orgId}`, token, email, ["PAYMENT_RECEIVED", "PAYMENT_CONFIRMED", "PAYMENT_OVERDUE", "PAYMENT_DELETED", "PAYMENT_REFUNDED"]);
}

export async function ensureWebhookAt(env: AsaasEnv, apiKey: string, path: string, token: string, email: string, events: string[]) {
  const base = process.env.APP_URL?.replace(/\/$/, "");
  if (!base?.startsWith("https://")) return "sem-url" as const;
  const url = base + path;
  const body = { name: "SETDESK", url, email, enabled: true, interrupted: false, apiVersion: 3, authToken: token, sendType: "SEQUENTIALLY", events };
  const { data } = await asaas<{ data: { id: string; url: string }[] }>(env, apiKey, "/webhooks?limit=100");
  const found = data.find((w) => w.url === url);
  if (found) await asaas(env, apiKey, `/webhooks/${found.id}`, body, "PUT");
  else await asaas(env, apiKey, "/webhooks", body);
  return "ok" as const;
}

// Conta Asaas do próprio SETDESK, que cobra as assinaturas das produtoras.
export function platformAsaas() {
  const key = process.env.ASAAS_PLATFORM_KEY;
  if (!key) return null;
  const env: AsaasEnv = process.env.ASAAS_PLATFORM_ENV === "production" ? "production" : "sandbox";
  return { env, call: <T>(path: string, body?: unknown, method?: "PUT" | "DELETE") => asaas<T>(env, key, path, body, method), key };
}

// e-mail que recebe os avisos do Asaas sobre o webhook da plataforma (falhas, fila parada)
export const PLATFORM_ALERT_EMAIL = "setdesk.app.br@gmail.com";
export const PLATFORM_HOOK_PATH = "/api/assinatura/asaas";
export const PLATFORM_HOOK_EVENTS = ["PAYMENT_CREATED", "PAYMENT_RECEIVED", "PAYMENT_CONFIRMED", "PAYMENT_OVERDUE", "SUBSCRIPTION_DELETED", "SUBSCRIPTION_INACTIVATED"];

export type AsaasPayment = { id: string; status: string; value: number; dueDate: string; invoiceUrl: string; externalReference?: string };
type Call = NonNullable<ReturnType<typeof platformAsaas>>["call"];

// O id gravado no banco pode ser trocado pelo dono/admin da produtora (RPC link_asaas_subscription):
// só usamos o que tem formato de id do Asaas e cujo externalReference é a própria produtora.
const SUB_ID = /^sub_[A-Za-z0-9]+$/;
export async function ownSubscription(call: Call, subscriptionId: string, orgId: string) {
  if (!SUB_ID.test(subscriptionId)) throw new Error("Assinatura inválida.");
  const s = await call<{ externalReference?: string }>(`/subscriptions/${subscriptionId}`);
  if (s.externalReference !== orgId) throw new Error("Assinatura inválida.");
}

// Cobrança em aberto (pendente ou vencida) de uma assinatura da produtora: é ela que o checkout paga.
export async function openSubscriptionPayment(call: Call, subscriptionId: string, orgId: string) {
  if (!SUB_ID.test(subscriptionId)) return null;
  const { data } = await call<{ data: AsaasPayment[] }>(`/subscriptions/${subscriptionId}/payments?limit=20`);
  return data.filter((p) => p.externalReference === orgId && (p.status === "PENDING" || p.status === "OVERDUE")).sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0] ?? null;
}
