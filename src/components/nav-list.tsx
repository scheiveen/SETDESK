"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Plus, ShieldCheck,
  FolderPlus, UserPlus, BadgeDollarSign, Film, Ellipsis,
  type LucideIcon,
} from "lucide-react";
import { NAV_ITEMS, type NavKey } from "@/lib/nav";
import { NAV_ICONS } from "@/lib/nav-icons";


type Item = { href: string; label: string; full?: string; icon: LucideIcon; count?: number; alert?: boolean };

// "side": menu lateral do desktop. "dock": barra flutuante do celular, com o botão de criar no meio.
export function NavList({ reviews, variant, keys, admin = false }: { reviews: number; variant: "side" | "dock"; keys: NavKey[]; admin?: boolean }) {
  const pathname = usePathname();
  // ordem e itens escolhidos pelo usuário (Configurações → Menu). O selo de revisões vai em Revisões se estiver no menu, senão em Projetos.
  const all: Item[] = keys.map((k) => {
    const badge = k === "revisoes" || (k === "projetos" && !keys.includes("revisoes"));
    return { ...NAV_ITEMS[k], icon: NAV_ICONS[k], ...(badge ? { count: reviews, alert: reviews > 0 } : {}) };
  });
  const isActive = (href: string) =>
    href === "/projetos" ? ["/projetos", "/diarias", ...(keys.includes("revisoes") ? [] : ["/revisoes"])].some((p) => pathname.startsWith(p))
    : href === "/configuracoes" ? ["/configuracoes", ...(["/equipe", "/equipamentos"] as const).filter((p) => !keys.includes(p.slice(1) as NavKey))].some((p) => pathname.startsWith(p))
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
        {all.map(link)}
        {admin && <><div className="mx-3 my-2 h-px bg-line" />{link({ href: "/admin", label: "Admin", icon: ShieldCheck })}</>}
      </nav>
    );
  // No celular: os 4 atalhos escolhidos + o botão de criar; o resto fica na página "Mais".
  const moreActive = !all.some((i) => isActive(i.href));
  return (
    <nav aria-label="Principal" className="sd-dock">
      {all.slice(0, 2).map(link)}
      {create}
      {all.slice(2).map(link)}
      <Link href="/mais" className={`sd-nav ${moreActive || pathname === "/mais" ? "is-active" : ""}`} aria-current={pathname === "/mais" ? "page" : undefined}>
        <Ellipsis size={20} strokeWidth={1.6} aria-hidden />
        <span className="sd-nav-label">Mais</span>
      </Link>
    </nav>
  );
}
