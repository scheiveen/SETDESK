"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HScroll } from "@/components/hscroll";

export function Tabs({ base, tabs }: { base: string; tabs: { href: string; label: string; count?: number }[] }) {
  const pathname = usePathname();
  return (
    <HScroll as="nav" snap focusKey={pathname} className="sd-tabs" aria-label="Seções do projeto">
      {tabs.map((t) => {
        const href = base + t.href;
        const on = t.href === "" ? pathname === base : pathname.startsWith(href);
        return (
          <Link key={t.href} href={href} className={`sd-tab shrink-0 ${on ? "is-on" : ""}`} aria-current={on ? "page" : undefined}>
            {t.label}
            {t.count ? <span className="sd-tab-count">{t.count}</span> : null}
          </Link>
        );
      })}
    </HScroll>
  );
}
