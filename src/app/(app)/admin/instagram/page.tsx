import { ExternalLink } from "lucide-react";
import { requirePlatformAdmin } from "@/lib/org";
import { Card, Empty, PageHeader, Stat } from "@/components/page";
import { AdminTabs } from "@/components/admin-tabs";
import { todaySP } from "@/lib/dates";
import { listAccounts, postAnalytics, type ZPostStats } from "@/lib/zernio";

export const metadata = { title: "Instagram · Admin" };

const HANDLE = "setdesk.app"; // perfil da marca no Zernio
const PERIODS = { "0": "Hoje", "7": "7 dias", "30": "30 dias", "90": "90 dias", "365": "1 ano" } as const;
const SORTS = { recentes: "Mais recentes", alcance: "Maior alcance", engajamento: "Mais engajamento" } as const;
const KIND: Record<string, string> = { REELS: "Reels", STORY: "Story", FEED: "Feed" };
// conta a partir do dia de hoje em São Paulo ("Hoje" = 0), não do dia em UTC
const sinceDays = (d: number) => new Date(Date.parse(todaySP()) - d * 86_400_000).toISOString().slice(0, 10);
const n = (v?: number) => (v ?? 0).toLocaleString("pt-BR");
const sum = (p: ZPostStats[], k: keyof NonNullable<ZPostStats["analytics"]>) => p.reduce((a, x) => a + (x.analytics?.[k] ?? 0), 0);

// Métricas dos posts do Instagram do SETDESK (via Zernio da produtora do admin).
export default async function InstagramAdmin({ searchParams }: PageProps<"/admin/instagram">) {
  const sp = await searchParams;
  const days = typeof sp.p === "string" && sp.p in PERIODS ? sp.p : "90";
  const sort = typeof sp.o === "string" && sp.o in SORTS ? sp.o : "recentes";
  const { supabase, org } = await requirePlatformAdmin();
  const { data: integ } = await supabase.from("org_integrations").select("zernio_api_key").eq("org_id", org.id).maybeSingle();
  // chave do Zernio da plataforma (conta da marca); sem ela, usa a da produtora do admin
  const key = process.env.ZERNIO_PLATFORM_KEY || integ?.zernio_api_key;

  let error = "", posts: ZPostStats[] = [], lastSync: string | undefined;
  if (!key) error = "Falta a chave do Zernio da plataforma (ZERNIO_PLATFORM_KEY) na Vercel e no .env.local.";
  else {
    try {
      const acc = (await listAccounts(key)).find((a) => a.platform === "instagram" && a.username?.replace(/^@/, "") === HANDLE);
      if (!acc) throw new Error(`A conta @${HANDLE} não está conectada no Zernio.`);
      const since = sinceDays(Number(days));
      const r = await postAnalytics(key, acc._id, since);
      // o Zernio corta pelo dia em UTC; aqui o corte é a meia-noite de São Paulo (sem horário de verão)
      posts = r.posts.filter((p) => !p.publishedAt || new Date(p.publishedAt) >= new Date(`${since}T00:00:00-03:00`));
      lastSync = r.overview?.lastSync;
    } catch (e) {
      error = (e as Error).message;
    }
  }
  if (sort === "alcance") posts = posts.toSorted((a, b) => (b.analytics?.reach ?? 0) - (a.analytics?.reach ?? 0));
  if (sort === "engajamento") posts = posts.toSorted((a, b) => (b.analytics?.engagementRate ?? 0) - (a.analytics?.engagementRate ?? 0));
  const q = (p: string, o: string) => `?p=${p}&o=${o}`;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Admin" kicker="SETDESK" actions={
        <a href={`https://www.instagram.com/${HANDLE}/`} target="_blank" rel="noreferrer" className="sd-btn sd-btn-secondary"><ExternalLink size={16} /> @{HANDLE}</a>
      } />
      <AdminTabs />
      <div className="flex flex-wrap items-center gap-2">
        {Object.entries(PERIODS).map(([k, l]) => <a key={k} href={q(k, sort)} className={`sd-btn sd-btn-sm ${k === days ? "sd-btn-primary" : "sd-btn-secondary"}`}>{l}</a>)}
        <span className="mx-2 h-5 w-px bg-line" aria-hidden />
        {Object.entries(SORTS).map(([k, l]) => <a key={k} href={q(days, k)} className={`sd-btn sd-btn-sm ${k === sort ? "sd-btn-primary" : "sd-btn-ghost"}`}>{l}</a>)}
        {lastSync && <span className="small ml-auto text-ink-muted">Atualizado em {new Date(lastSync).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" })}</span>}
      </div>

      {error ? <p role="alert" className="rounded-[var(--radius-sm)] bg-erro-soft px-5 py-4 text-erro-ink">{error}</p> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Stat label="Posts" value={String(posts.length)} />
            <Stat label="Alcance" value={n(sum(posts, "reach"))} />
            <Stat label="Visualizações" value={n(sum(posts, "views"))} />
            <Stat label="Curtidas + comentários" value={n(sum(posts, "likes") + sum(posts, "comments"))} />
            <Stat label="Salvos + compartilhados" value={n(sum(posts, "saves") + sum(posts, "shares"))} />
          </div>
          {posts.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {posts.map((p) => {
                const a = p.analytics ?? {};
                return (
                  <Card key={p._id} className="flex flex-col overflow-hidden">
                    <a href={p.platformPostUrl} target="_blank" rel="noreferrer" className="relative block aspect-[4/5] bg-surface-sunken">
                      {p.thumbnailUrl
                        ? <img src={p.thumbnailUrl} alt={p.content?.slice(0, 120) || "Capa do post"} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                        : <span className="small absolute inset-0 grid place-items-center text-ink-muted">Capa indisponível</span>}
                      <span className="sd-tag absolute left-3 top-3">{KIND[p.mediaProductType ?? ""] ?? p.mediaType ?? "Post"}</span>
                    </a>
                    <div className="flex flex-1 flex-col gap-3 p-4">
                      <p className="small line-clamp-2 text-ink-muted">{p.content || "Sem legenda"}</p>
                      <dl className="grid grid-cols-3 gap-x-3 gap-y-2">
                        {([["Alcance", a.reach], ["Views", a.views], ["Curtidas", a.likes], ["Coment.", a.comments], ["Salvos", a.saves], ["Compart.", a.shares]] as const).map(([l, v]) => (
                          <div key={l}><dt className="small text-ink-muted">{l}</dt><dd className="body-strong font-mono">{n(v)}</dd></div>
                        ))}
                      </dl>
                      <p className="small mt-auto flex justify-between text-ink-muted">
                        <span>{p.publishedAt ? new Date(p.publishedAt).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : ""}</span>
                        <span>Engajamento {(a.engagementRate ?? 0).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%</span>
                      </p>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : <Card><Empty title="Nenhum post nesse período" /></Card>}
        </>
      )}
    </div>
  );
}
