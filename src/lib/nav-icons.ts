import {
  BriefcaseBusiness, CalendarDays, Clapperboard, FileText, FolderOpen, LayoutDashboard, MessageSquareText, ReceiptText, Settings, User, Users,
  type LucideIcon,
} from "lucide-react";
import type { NavKey } from "./nav";

// Ícone e descrição de cada item do menu (menu lateral, barra do celular, página Mais e Configurações → Menu).
export const NAV_ICONS: Record<NavKey, LucideIcon> = {
  painel: LayoutDashboard, agenda: CalendarDays, clientes: User, financeiro: ReceiptText, projetos: FolderOpen, orcamentos: FileText,
  revisoes: MessageSquareText, portfolio: Clapperboard, equipe: Users, equipamentos: BriefcaseBusiness, configuracoes: Settings,
};

export const NAV_HINTS: Record<NavKey, [string, string]> = {
  painel: ["Visão geral da produtora", "#FF4D17"],
  agenda: ["Diárias, entregas e Google Calendar", "#FBBF24"],
  clientes: ["Cadastro, projetos e parcelas de cada um", "#60A5FA"],
  financeiro: ["Recebíveis, despesas e margem", "#34D399"],
  projetos: ["Quadro do briefing à entrega", "#FF4D17"],
  orcamentos: ["Propostas enviadas e catálogo de serviços", "#A78BFA"],
  revisoes: ["Comentários dos clientes nos vídeos", "#F472B6"],
  portfolio: ["Página pública e posts nas redes", "#22D3EE"],
  equipe: ["Freelancers e núcleo fixo, com diária", "#60A5FA"],
  equipamentos: ["Inventário e diária sugerida", "#A78BFA"],
  configuracoes: ["Perfil, produtora, menu e integrações", "#F4F0E8"],
};
