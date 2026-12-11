// Metadados do recurso protegido (RFC 9728): diz ao Claude/ChatGPT que o login do conector é o OAuth do Supabase.
export function GET(req: Request) {
  const origin = new URL(req.url).origin;
  return Response.json(
    { resource: `${origin}/api/mcp`, authorization_servers: [`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1`], bearer_methods_supported: ["header"], resource_name: "SETDESK" },
    { headers: { "Cache-Control": "public, max-age=3600", "Access-Control-Allow-Origin": "*" } },
  );
}
