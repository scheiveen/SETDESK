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
  agenda: ["Diárias, entregas e Google Calendar", "#D9A441"],
  clientes: ["Cadastro, projetos e parcelas de cada um", "#7FA3D1"],
  financeiro: ["Recebíveis, despesas e margem", "#6DBF8B"],
  projetos: ["Quadro do briefing à entrega", "#FF4D17"],
  orcamentos: ["Propostas enviadas e catálogo de serviços", "#6FB3A8"],
  revisoes: ["Comentários dos clientes nos vídeos", "#D08C8C"],
  portfolio: ["Página pública e posts nas redes", "#C9B79A"],
  equipe: ["Freelancers e núcleo fixo, com diária", "#7FA3D1"],
  equipamentos: ["Inventário e diária sugerida", "#6FB3A8"],
  configuracoes: ["Perfil, produtora, menu e integrações", "#F4F0E8"],
};
