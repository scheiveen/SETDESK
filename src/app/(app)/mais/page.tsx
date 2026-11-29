import Link from "next/link";
import { ChevronRight, CreditCard, ShieldCheck } from "lucide-react";
import { isPlatformAdmin, requireOrg } from "@/lib/org";
import { PageHeader } from "@/components/page";
import { NAV_ITEMS, NAV_KEYS, navLabel, parseNav } from "@/lib/nav";
import { NAV_HINTS, NAV_ICONS } from "@/lib/nav-icons";

// Página do botão "Mais" da barra do celular: tudo que não está nos 4 atalhos escolhidos.
export default async function MorePage() {
  const { user } = await requireOrg();
  const { dock } = parseNav(user.user_metadata?.nav);
  const options = [
    ...NAV_KEYS.filter((k) => !dock.includes(k)).map((k) => ({ href: NAV_ITEMS[k].href, label: navLabel(k), hint: NAV_HINTS[k][0], color: NAV_HINTS[k][1], Icon: NAV_ICONS[k] })),
    { href: "/configuracoes/pagamento", label: "Formas de pagamento", hint: "Sinal, parcelas e prazos", color: "#F4F0E8", Icon: CreditCard },
    ...((await isPlatformAdmin()) ? [{ href: "/admin", label: "Admin", hint: "Assinaturas, usuários e lista de espera (só você)", color: "#F472B6", Icon: ShieldCheck }] : []),
  ];
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Mais" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {options.map(({ href, label, hint, Icon, color }) => (
          <Link key={href} href={href} className="sd-option" style={{ "--c": color } as React.CSSProperties}>
            <span className="sd-option-icon"><Icon size={22} strokeWidth={1.75} aria-hidden /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-semibold">{label}</span>
              <span className="small block text-ink-muted">{hint}</span>
            </span>
            <ChevronRight size={18} className="text-ink-muted" aria-hidden />
          </Link>
        ))}
      </div>
    </div>
  );
}
