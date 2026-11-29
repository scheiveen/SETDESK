import { requirePlatformAdmin } from "@/lib/org";
import { Card, Empty, PageHeader, Row } from "@/components/page";
import { AdminTabs } from "@/components/admin-tabs";

export const metadata = { title: "Usuários · Admin" };
const when = (d: string | null) => (d ? new Date(d).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }) : "nunca");

export default async function UsersAdmin() {
  const { supabase } = await requirePlatformAdmin();
  const { data } = await supabase.rpc("admin_users");
  const users = data ?? [];
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Admin" kicker="SETDESK" />
      <AdminTabs />
      <Card title={`Usuários (${users.length})`}>
        {users.length ? users.map((u) => (
          <Row key={u.id} className="flex-wrap">
            <div className="min-w-0 flex-1">
              <p className="body-strong truncate">{u.email}</p>
              <p className="small text-ink-muted">{u.orgs || "sem produtora"} · entrou por {u.provider === "google" ? "Google" : "e-mail"}</p>
            </div>
            <div className="text-right">
              <p className="small">Último acesso: {when(u.last_sign_in_at)}</p>
              <p className="small text-ink-muted">Criado em {when(u.created_at)}</p>
            </div>
          </Row>
        )) : <Empty title="Nenhum usuário" />}
      </Card>
    </div>
  );
}
