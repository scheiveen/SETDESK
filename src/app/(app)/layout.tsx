import { Suspense } from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { NavList } from "@/components/nav-list";
import { Avatar } from "@/components/ui";
import { signOut } from "../login/actions";

async function Sidebar() {
  const { supabase, user, org } = await requireOrg();
  const [{ count: projects }, { count: reviews }] = await Promise.all([
    supabase.from("projects").select("id", { count: "exact", head: true }).neq("stage", "cancelado"),
    // comentários do cliente ainda abertos em vídeos não aprovados
    supabase
      .from("review_comments")
      .select("id, deliverable_versions!inner(deliverables!inner(approved_at))", { count: "exact", head: true })
      .eq("from_client", true)
      .eq("resolved", false)
      .is("deliverable_versions.deliverables.approved_at", null),
  ]);
  const name = user.email ?? "Você";

  return (
    <>
      <div className="flex items-center gap-3 rounded-[var(--radius-sm)] border border-line px-3 py-2.5">
        <span className="grid size-6 place-items-center rounded-[var(--radius-xs)] bg-sinal text-xs font-bold text-[var(--on-sinal)]">
          {org.name[0]?.toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold">{org.name}</p>
          <p className="text-[11px] text-ink-muted">Produtora</p>
        </div>
      </div>
      <NavList projects={projects ?? 0} reviews={reviews ?? 0} />
      <div className="mt-auto flex items-center gap-3 border-t border-line pt-4">
        <Avatar name={name} size={32} />
        <p className="min-w-0 flex-1 truncate text-[13px] font-semibold">{name}</p>
        <form action={signOut}>
          <button className="sd-btn sd-btn-ghost sd-btn-sm sd-btn-icon" aria-label="Sair" title="Sair">
            <LogOut size={16} strokeWidth={1.75} />
          </button>
        </form>
      </div>
    </>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col gap-6 border-r border-line bg-surface px-3 py-5">
        <Link href="/hoje" aria-label="SETDESK, início" className="px-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
          <img src="/brand/setdesk-logo-horizontal-negativo.svg" alt="SETDESK" width={124} height={15} />
        </Link>
        <Suspense fallback={<p className="px-2 text-sm text-ink-muted">Carregando…</p>}>
          <Sidebar />
        </Suspense>
      </aside>
      <main className="min-w-0 flex-1 px-10 py-10">
        <Suspense fallback={<p className="text-ink-muted">Carregando…</p>}>{children}</Suspense>
      </main>
    </div>
  );
}
