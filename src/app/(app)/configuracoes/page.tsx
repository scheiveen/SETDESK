import Link from "next/link";
import { BadgeCheck, BriefcaseBusiness, Building2, ChevronRight, CreditCard, PanelsTopLeft, Plug, UserPlus, UserRound, Users, type LucideIcon, PanelTop } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { PageHeader } from "@/components/page";

// Cada opção abre a sua própria tela; nada fica aberto por padrão.
const OPTIONS: { href: string; label: string; hint: string; Icon: LucideIcon; color: string }[] = [
  { href: "/configuracoes/perfil", label: "Perfil", hint: "Sua foto e sua conta", Icon: UserRound, color: "#FF4D17" },
  { href: "/configuracoes/produtora", label: "Produtora", hint: "Nome, contatos e endereço do portfólio", Icon: Building2, color: "#D9A441" },
  { href: "/configuracoes/paginas", label: "Páginas do cliente", hint: "Cores, textos e ordem do orçamento, portfólio e outros links", Icon: PanelTop, color: "#FF4D17" },
  { href: "/configuracoes/pessoas", label: "Pessoas", hint: "Quem usa o SETDESK da produtora e convites", Icon: UserPlus, color: "#6DBF8B" },
  { href: "/configuracoes/assinatura", label: "Assinatura", hint: "Seu plano do SETDESK e o teste grátis", Icon: BadgeCheck, color: "#FF4D17" },
  { href: "/configuracoes/menu", label: "Menu", hint: "Ordem do menu no computador e atalhos do celular", Icon: PanelsTopLeft, color: "#C9B79A" },
  { href: "/configuracoes/pagamento", label: "Formas de pagamento", hint: "Sinal, parcelas e prazos dos orçamentos", Icon: CreditCard, color: "#F4F0E8" },
  { href: "/equipe", label: "Equipe", hint: "Freelancers e núcleo fixo, com diária", Icon: Users, color: "#7FA3D1" },
  { href: "/equipamentos", label: "Equipamentos", hint: "Próprios e alugados, com custo por diária", Icon: BriefcaseBusiness, color: "#6FB3A8" },
  { href: "/configuracoes/integracoes", label: "Integrações", hint: "Conecte outras plataformas", Icon: Plug, color: "#6DBF8B" },
];

export default async function SettingsPage() {
  await requireOrg();
  const options = OPTIONS;
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Configurações" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
