"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, FolderOpen, CalendarDays, MessageSquareText, User, ReceiptText, FileText, Clapperboard, Settings, Plus,
  FolderPlus, UserPlus, BadgeDollarSign, Film, Ellipsis,
  type LucideIcon,
} from "lucide-react";

type Item = { href: string; label: string; full?: string; icon: LucideIcon; count?: number; alert?: boolean };

// "side": menu lateral do desktop. "dock": barra flutuante do celular, com o botão de criar no meio.
export function NavList({ reviews, variant }: { reviews: number; variant: "side" | "dock" }) {
  const pathname = usePathname();
  const left: Item[] = [
    { href: "/painel", label: "Painel", icon: LayoutDashboard },
    { href: "/projetos", label: "Projetos", icon: FolderOpen },
    { href: "/agenda", label: "Agenda", icon: CalendarDays },
    { href: "/revisoes", label: "Revisões", icon: MessageSquareText, count: reviews, alert: reviews > 0 },
    { href: "/orcamentos", label: "Orçam.", full: "Orçamentos", icon: FileText },
  ];
  const right: Item[] = [
    { href: "/clientes", label: "Clientes", icon: User },
    { href: "/financeiro", label: "Finanças", full: "Financeiro", icon: ReceiptText },
    { href: "/portfolio", label: "Portfólio", icon: Clapperboard },
    { href: "/configuracoes", label: "Config", full: "Configurações", icon: Settings },
  ];
  const isActive = (href: string) =>
    href === "/projetos" ? pathname.startsWith("/projetos") || pathname.startsWith("/diarias")
    : href === "/configuracoes" ? ["/configuracoes", "/equipe", "/equipamentos"].some((p) => pathname.startsWith(p))
    : pathname.startsWith(href);
  const side = variant === "side";
  const link = ({ href, label, full, icon: Icon, count, alert }: Item) => {
    const active = isActive(href);
    return (
      <Link key={href} href={href} className={`${side ? "sd-snav" : "sd-nav"} ${active ? "is-active" : ""}`} aria-current={active ? "page" : undefined}>
        <Icon size={side ? 18 : 20} strokeWidth={1.6} aria-hidden />
        <span className="sd-nav-label">{side ? full ?? label : label}</span>
        {count ? <span className={`sd-nav-count ${alert ? "is-alert" : ""}`}>{count}</span> : null}
      </Link>
    );
  };

  const create = (
    <details className={`sd-create ${side ? "sd-create-side" : ""}`} key={pathname /* fecha o menu ao navegar */}>
      <summary aria-label="Criar">
        <Plus size={side ? 18 : 24} strokeWidth={2.25} aria-hidden />
        {side && <span>Criar</span>}
      </summary>
      <div className="sd-create-menu">
        {[
          { href: "/projetos/novo", label: "Novo projeto", hint: "Do briefing à entrega", Icon: FolderPlus },
          { href: "/clientes", label: "Novo cliente", hint: "Cadastro rápido", Icon: UserPlus },
          { href: "/financeiro", label: "Novo lançamento", hint: "Receita ou despesa", Icon: BadgeDollarSign },
          { href: "/portfolio", label: "Novo trabalho", hint: "Na sua vitrine pública", Icon: Film },
        ].map(({ href, label, hint, Icon }) => (
          <Link key={label} href={href} className="sd-create-item">
            <span className="sd-create-icon"><Icon size={18} strokeWidth={1.75} aria-hidden /></span>
            <span>
              <span className="block font-semibold">{label}</span>
              <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">{hint}</span>
            </span>
          </Link>
        ))}
      </div>
    </details>
  );

  if (side)
    return (
      <nav aria-label="Principal" className="flex flex-col gap-1">
        {create}
        <div className="h-3" />
        {[...left, ...right].map(link)}
      </nav>
    );
  // No celular cabem 4 atalhos + o botão de criar; o resto vai para "Mais".
  const all = [...left, ...right];
  const main = ["/painel", "/projetos", "/revisoes", "/financeiro"].map((h) => all.find((i) => i.href === h)!);
  const more = all.filter((i) => !main.includes(i));
  const moreActive = more.some((i) => isActive(i.href));
  return (
    <nav aria-label="Principal" className="sd-dock" data-theme="ilha">
      {main.slice(0, 2).map(link)}
      {create}
      {main.slice(2).map(link)}
      <details className="sd-more" key={"more" + pathname}>
        <summary className={`sd-nav ${moreActive ? "is-active" : ""}`}>
          <Ellipsis size={20} strokeWidth={1.6} aria-hidden />
          <span className="sd-nav-label">Mais</span>
        </summary>
        <div className="sd-create-menu">
          {more.map(({ href, full, label, icon: Icon }) => (
            <Link key={href} href={href} className="sd-create-item" aria-current={isActive(href) ? "page" : undefined}>
              <span className="sd-create-icon"><Icon size={18} strokeWidth={1.75} aria-hidden /></span>
              <span className="font-semibold">{full ?? label}</span>
            </Link>
          ))}
        </div>
      </details>
    </nav>
  );
}
