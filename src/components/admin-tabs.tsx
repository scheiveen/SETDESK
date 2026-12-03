import { Tabs } from "@/components/tabs";

// Abas da área Admin (só o dono do SETDESK vê).
export function AdminTabs() {
  return <Tabs base="/admin" tabs={[
    { href: "", label: "Visão geral" },
    { href: "/assinaturas", label: "Assinaturas" },
    { href: "/usuarios", label: "Usuários" },
    { href: "/lista-de-espera", label: "Lista de espera" },
    { href: "/instagram", label: "Instagram" },
    { href: "/telegram", label: "Telegram" },
    { href: "/teste-asaas", label: "Teste do Asaas" },
  ]} />;
}
