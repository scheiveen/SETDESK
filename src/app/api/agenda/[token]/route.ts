import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { buildIcs } from "@/lib/ics";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_: Request, { params }: RouteContext<"/api/agenda/[token]">) {
  const { token } = await params;
  if (!UUID.test(token)) return new Response("not found", { status: 404 });
  const supabase = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  const { data } = await supabase.rpc("get_calendar", { p_token: token });
  if (!data) return new Response("not found", { status: 404 });
  const cal = data as unknown as { org_name: string; shoots: Parameters<typeof buildIcs>[1]; deadlines: Parameters<typeof buildIcs>[2] };
  return new Response(buildIcs(cal.org_name, cal.shoots, cal.deadlines), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "private, max-age=300" },
  });
}
