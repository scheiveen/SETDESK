import { Suspense } from "react";
import { PageSkeleton } from "@/components/skeleton";
import Link from "next/link";
import { CalendarDays, LogOut } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { NavList } from "@/components/nav-list";
import { ThemeToggle } from "@/components/theme-toggle";
import { Loader } from "@/components/loader";
import { UserAvatar } from "@/components/user-avatar";
import { accentCss } from "@/lib/accent";
import { signOut } from "../login/actions";

function Logo({ width = 124 }: { width?: number }) {
  return (
    <Link href="/painel" aria-label="SETDESK, início" className="shrink-0">
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
      <img src="/brand/setdesk-logo-horizontal-negativo.svg" alt="SETDESK" width={width} height={15} className="sd-when-dark" />
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
      <img src="/brand/setdesk-logo-horizontal.svg" alt="SETDESK" width={width} height={15} className="sd-when-light" />
    </Link>
  );
}

function SignOut() {
  return (
    <form action={signOut}>
      <button className="sd-icon-btn" aria-label="Sair" title="Sair">
        <LogOut size={17} strokeWidth={1.75} />
      </button>
    </form>
  );
}

// Desktop: menu lateral. Celular: barra no topo + barra flutuante embaixo.
async function Shell({ children }: { children: React.ReactNode }) {
  const { supabase, user, org } = await requireOrg();
  // comentários do cliente ainda abertos em vídeos não aprovados
  const { count } = await supabase
    .from("review_comments")
    .select("id, deliverable_versions!inner(deliverables!inner(approved_at))", { count: "exact", head: true })
    .eq("from_client", true)
    .eq("resolved", false)
    .is("deliverable_versions.deliverables.approved_at", null);
  const reviews = count ?? 0;
  const email = user.email ?? "";
  const me = <UserAvatar email={email} url={user.user_metadata?.avatar_url as string | undefined} />;

  const accent = accentCss(user.user_metadata?.accent);
  return (
    <div className="flex min-h-screen">
      {accent && <style>{accent}</style>}
      <aside data-theme="ilha" className="sd-side hidden lg:flex">
        <div className="px-2"><Logo /></div>
        <div className="sd-org">
          <span className="sd-org-mark">
            {/* eslint-disable-next-line @next/next/no-img-element -- logo pequeno do Supabase Storage */}
            {org.logo_url ? <img src={org.logo_url} alt="" className="size-full object-cover" /> : org.name[0]?.toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold">{org.name}</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">Produtora</p>
          </div>
        </div>
        <NavList variant="side" reviews={reviews} />
        <div className="mt-auto flex items-center gap-2 border-t border-line pt-4">
          {me}
          <p className="min-w-0 flex-1 truncate font-mono text-[11px] text-ink-muted">{email}</p>
          <ThemeToggle />
          <SignOut />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sd-topbar lg:hidden">
          <Logo width={110} />
          <div className="ml-auto flex items-center gap-2">
            <Link href="/agenda" className="sd-icon-btn" aria-label="Agenda" title="Agenda">
              <CalendarDays size={18} strokeWidth={1.75} />
            </Link>
            <ThemeToggle />
            <SignOut />
            {me}
          </div>
        </header>
        <main className="w-full min-w-0 flex-1 px-5 pb-36 pt-6 lg:px-10 lg:pb-12 lg:pt-10">
          <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
        </main>
      </div>

      <NavList variant="dock" reviews={reviews} />
    </div>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<Loader full />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
