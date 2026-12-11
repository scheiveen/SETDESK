import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { isBlocked } from "@/lib/billing";
import { TOOLS, ToolError, callTool, type Ctx } from "@/lib/mcp";

// Conector MCP (Streamable HTTP, sem sessão e sem SSE: cada POST responde em JSON).
// Login: servidor OAuth 2.1 do Supabase; o token é o JWT da própria pessoa, então o RLS vale igual ao app.
const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26"];
const INSTRUCTIONS = "SETDESK é a gestão de uma produtora de vídeo e foto. Valores em reais (BRL), datas AAAA-MM-DD no fuso de São Paulo. Para criar diária ou orçamento, pegue o projeto_id em listar_projetos. Orçamentos são criados em rascunho: a produtora revisa e envia pelo SETDESK.";

type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> };

function unauthorized(origin: string) {
  return new Response(JSON.stringify({ error: "invalid_token" }), {
    status: 401,
    headers: { "Content-Type": "application/json", "WWW-Authenticate": `Bearer resource_metadata="${origin}/.well-known/oauth-protected-resource/api/mcp"` },
  });
}

async function session(req: Request, origin: string): Promise<Ctx | Response> {
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) return unauthorized(origin);
  const supabase = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data } = await supabase.auth.getClaims(token).catch(() => ({ data: null })); // token malformado: pede login de novo
  if (!data?.claims?.sub) return unauthorized(origin);
  const { data: org } = await supabase.from("organizations").select("id, subscriptions(status, trial_ends_at, current_period_end)").order("created_at").limit(1).maybeSingle();
  if (!org) throw new ToolError("Sua conta ainda não tem produtora. Entre no SETDESK pelo navegador e crie a sua.");
  if (org.subscriptions && isBlocked(org.subscriptions)) throw new ToolError("A assinatura do SETDESK está bloqueada. Regularize em Configurações › Assinatura.");
  return { supabase, orgId: org.id, origin };
}

async function handle(msg: Rpc, ctx: () => Promise<Ctx>) {
  const p = msg.params ?? {};
  switch (msg.method) {
    case "initialize": {
      const asked = String(p.protocolVersion ?? "");
      return { protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[0], capabilities: { tools: {} }, serverInfo: { name: "setdesk", title: "SETDESK", version: "1.0.0" }, instructions: INSTRUCTIONS };
    }
    case "ping":
      return {};
    case "tools/list":
      return { tools: TOOLS };
    case "tools/call":
      try {
        const out = await callTool(String(p.name ?? ""), (p.arguments as Record<string, unknown>) ?? {}, await ctx());
        return { content: [{ type: "text", text: JSON.stringify(out, null, 1) }] };
      } catch (e) {
        if (!(e instanceof ToolError)) console.error("mcp tool", p.name, e);
        return { content: [{ type: "text", text: e instanceof ToolError ? e.message : "Erro inesperado no SETDESK. Tente de novo." }], isError: true };
      }
    default:
      throw Object.assign(new Error(`Método não suportado: ${msg.method}`), { code: -32601 });
  }
}

export async function POST(req: Request) {
  const origin = new URL(req.url).origin;
  const auth = await session(req, origin).catch((e: unknown) => e);
  if (auth instanceof Response) return auth;
  const ctx = async () => {
    if (auth instanceof Error) throw auth;
    return auth as Ctx;
  };

  let body: Rpc | Rpc[];
  try {
    body = await req.json();
  } catch {
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "JSON inválido" } }, { status: 400 });
  }
  const one = async (m: Rpc) => {
    if (m.id === undefined || m.id === null) return null; // notificação: sem resposta
    try {
      return { jsonrpc: "2.0", id: m.id, result: await handle(m, ctx) };
    } catch (e) {
      return { jsonrpc: "2.0", id: m.id, error: { code: (e as { code?: number }).code ?? -32603, message: (e as Error).message } };
    }
  };
  const out = Array.isArray(body) ? (await Promise.all(body.map(one))).filter(Boolean) : await one(body);
  if (!out || (Array.isArray(out) && !out.length)) return new Response(null, { status: 202 });
  return Response.json(out);
}

// Sem fluxo de eventos do servidor (SSE): o cliente usa só POST.
export function GET() {
  return new Response(null, { status: 405, headers: { Allow: "POST" } });
}
export const DELETE = GET;
