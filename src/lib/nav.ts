// Itens do menu e a personalização por usuário (user_metadata.nav): ordem/visíveis no desktop e os 4 atalhos do celular.
export const NAV_ITEMS = {
  painel: { href: "/painel", label: "Painel" },
  agenda: { href: "/agenda", label: "Agenda" },
  clientes: { href: "/clientes", label: "Clientes" },
  financeiro: { href: "/financeiro", label: "Finanças", full: "Financeiro" },
  projetos: { href: "/projetos", label: "Projetos" },
  orcamentos: { href: "/orcamentos", label: "Orçam.", full: "Orçamentos" },
  revisoes: { href: "/revisoes", label: "Revisões" },
  portfolio: { href: "/portfolio", label: "Portfólio" },
  equipe: { href: "/equipe", label: "Equipe" },
  equipamentos: { href: "/equipamentos", label: "Equip.", full: "Equipamentos" },
  configuracoes: { href: "/configuracoes", label: "Config", full: "Configurações" },
} as const;
export type NavKey = keyof typeof NAV_ITEMS;
export const navLabel = (k: NavKey): string => { const i: { label: string; full?: string } = NAV_ITEMS[k]; return i.full ?? i.label; };
export const NAV_KEYS = Object.keys(NAV_ITEMS) as NavKey[];

export const DEFAULT_SIDE: NavKey[] = ["painel", "agenda", "clientes", "financeiro", "projetos", "orcamentos", "portfolio", "configuracoes"];
export const DEFAULT_DOCK: NavKey[] = ["painel", "agenda", "financeiro", "projetos"];
export const DOCK_SIZE = 4;

const isKey = (v: unknown): v is NavKey => typeof v === "string" && v in NAV_ITEMS;
const clean = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter(isKey))] : []);

// Lê o que o usuário salvou; qualquer coisa inválida volta ao padrão. Configurações nunca some do desktop.
export function parseNav(raw: unknown): { side: NavKey[]; dock: NavKey[] } {
  const r = (raw && typeof raw === "object" ? raw : {}) as { side?: unknown; dock?: unknown };
  let side = clean(r.side);
  if (!side.length) side = DEFAULT_SIDE;
  if (!side.includes("configuracoes")) side = [...side, "configuracoes"];
  const dock = clean(r.dock).slice(0, DOCK_SIZE);
  return { side, dock: dock.length === DOCK_SIZE ? dock : DEFAULT_DOCK };
}
