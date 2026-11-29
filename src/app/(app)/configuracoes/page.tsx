import Link from "next/link";
import { BriefcaseBusiness, Building2, ChevronRight, CreditCard, PanelsTopLeft, ListChecks, Plug, UserRound, Users, type LucideIcon } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { PageHeader } from "@/components/page";

// Cada opção abre a sua própria tela; nada fica aberto por padrão.
const OPTIONS: { href: string; label: string; hint: string; Icon: LucideIcon; color: string }[] = [
  { href: "/configuracoes/perfil", label: "Perfil", hint: "Sua foto e sua conta", Icon: UserRound, color: "#FF4D17" },
  { href: "/configuracoes/produtora", label: "Produtora", hint: "Nome, contatos e endereço do portfólio", Icon: Building2, color: "#FBBF24" },
  { href: "/configuracoes/menu", label: "Menu", hint: "Ordem do menu no computador e atalhos do celular", Icon: PanelsTopLeft, color: "#22D3EE" },
  { href: "/configuracoes/pagamento", label: "Formas de pagamento", hint: "Sinal, parcelas e prazos dos orçamentos", Icon: CreditCard, color: "#F4F0E8" },
  { href: "/equipe", label: "Equipe", hint: "Freelancers e núcleo fixo, com diária", Icon: Users, color: "#60A5FA" },
  { href: "/equipamentos", label: "Equipamentos", hint: "Próprios e alugados, com custo por diária", Icon: BriefcaseBusiness, color: "#A78BFA" },
  { href: "/configuracoes/integracoes", label: "Integrações", hint: "Conecte outras plataformas", Icon: Plug, color: "#34D399" },
];

export default async function SettingsPage() {
  const { supabase } = await requireOrg();
  const { data: platformAdmin } = await supabase.rpc("is_platform_admin");
  const options = platformAdmin ? [...OPTIONS, { href: "/admin", label: "Lista de espera", hint: "Quem se inscreveu na landing (só você vê)", Icon: ListChecks, color: "#F472B6" }] : OPTIONS;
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
