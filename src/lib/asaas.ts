import "server-only";

// Cliente mínimo da API v3 do Asaas. A chave é de cada produtora (org_integrations), nunca vai para o navegador.
const BASE = { sandbox: "https://api-sandbox.asaas.com/v3", production: "https://api.asaas.com/v3" } as const;

export type AsaasEnv = keyof typeof BASE;

export async function asaas<T>(env: AsaasEnv, apiKey: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(BASE[env] + path, {
    method: body ? "POST" : "GET",
    headers: { access_token: apiKey, "Content-Type": "application/json", "User-Agent": "SetDesk" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (json as { errors?: { description: string }[] }).errors?.map((e) => e.description).join("; ");
    throw new Error(msg || `Asaas respondeu ${res.status}`);
  }
  return json as T;
}
