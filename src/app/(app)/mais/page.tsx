import Link from "next/link";
import { BriefcaseBusiness, ChevronRight, MessageSquareText, Clapperboard, CreditCard, FileText, Settings, User, Users, type LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/page";

// Página do botão "Mais" da barra do celular: o que não cabe nos atalhos de baixo.
const OPTIONS: { href: string; label: string; hint: string; Icon: LucideIcon; color: string }[] = [
  { href: "/orcamentos", label: "Orçamentos", hint: "Propostas enviadas e catálogo de serviços", Icon: FileText, color: "#A78BFA" },
  { href: "/revisoes", label: "Revisões", hint: "Comentários dos clientes nos vídeos", Icon: MessageSquareText, color: "#F472B6" },
  { href: "/clientes", label: "Clientes", hint: "Cadastro, projetos e parcelas de cada um", Icon: User, color: "#60A5FA" },
  { href: "/portfolio", label: "Portfólio", hint: "Página pública e posts nas redes", Icon: Clapperboard, color: "#22D3EE" },
  { href: "/equipe", label: "Equipe", hint: "Freelancers e núcleo fixo, com diária", Icon: Users, color: "#60A5FA" },
  { href: "/equipamentos", label: "Equipamentos", hint: "Inventário e diária sugerida", Icon: BriefcaseBusiness, color: "#A78BFA" },
  { href: "/configuracoes/pagamento", label: "Formas de pagamento", hint: "Sinal, parcelas e prazos", Icon: CreditCard, color: "#F4F0E8" },
  { href: "/configuracoes", label: "Configurações", hint: "Perfil, produtora e integrações", Icon: Settings, color: "#FF4D17" },
];

export default function MorePage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Mais" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {OPTIONS.map(({ href, label, hint, Icon, color }) => (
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
