"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid, FolderOpen, CalendarDays, MessageSquareText, User, Users, BriefcaseBusiness, ReceiptText, FileText, Clapperboard, Settings,
  type LucideIcon,
} from "lucide-react";

type Item = { href: string; label: string; icon: LucideIcon; count?: number; alert?: boolean };

export function NavList({ projects, reviews }: { projects: number; reviews: number }) {
  const pathname = usePathname();
  const items: (Item & { ready: boolean })[] = [
    { href: "/hoje", label: "Hoje", icon: LayoutGrid, ready: true },
    { href: "/projetos", label: "Projetos", icon: FolderOpen, count: projects, ready: true },
    { href: "/agenda", label: "Agenda", icon: CalendarDays, ready: true },
    { href: "/revisoes", label: "Revisões", icon: MessageSquareText, count: reviews, alert: reviews > 0, ready: true },
    { href: "/orcamentos", label: "Orçamentos", icon: FileText, ready: true },
    { href: "/clientes", label: "Clientes", icon: User, ready: true },
    { href: "/equipe", label: "Equipe", icon: Users, ready: true },
    { href: "/equipamentos", label: "Equipamentos", icon: BriefcaseBusiness, ready: true },
    { href: "/financeiro", label: "Financeiro", icon: ReceiptText, ready: true },
    { href: "/portfolio", label: "Portfólio", icon: Clapperboard, ready: true },
    { href: "/configuracoes", label: "Configurações", icon: Settings, ready: true },
  ];

  return (
    <nav aria-label="Principal" className="flex flex-col gap-1">
      {items.map(({ href, label, icon: Icon, count, alert, ready }) => {
        const content = (
          <>
            <Icon size={18} strokeWidth={1.75} aria-hidden />
            <span className="sd-nav-label">{label}</span>
            {ready && count ? <span className={`sd-nav-count ${alert ? "is-alert" : ""}`}>{count}</span> : null}
            {!ready && <span className="font-mono text-[10px] uppercase tracking-wider">em breve</span>}
          </>
        );
        if (!ready)
          return (
            <span key={href} className="sd-nav opacity-45" aria-disabled>
              {content}
            </span>
          );
        const active = href === "/projetos" ? pathname.startsWith("/projetos") || pathname.startsWith("/diarias") : pathname.startsWith(href);
        return (
          <Link key={href} href={href} className={`sd-nav ${active ? "is-active" : ""}`} aria-current={active ? "page" : undefined}>
            {content}
          </Link>
        );
      })}
    </nav>
  );
}
