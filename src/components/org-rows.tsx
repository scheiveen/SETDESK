import { Row } from "@/components/page";
import { SUB_STATUS, trialDaysLeft } from "@/lib/billing";
import type { Database } from "@/lib/supabase/database.types";

type Org = Database["public"]["Functions"]["admin_orgs"]["Returns"][number];
const TAG = { teste: "sd-tag-revisao", ativa: "sd-tag-aprovado", atrasada: "sd-tag-atrasado", cancelada: "" } as const;

function status(o: Org) {
  if (o.status !== "teste" || !o.trial_ends_at) return SUB_STATUS[o.status];
  const d = trialDaysLeft(o.trial_ends_at);
  return d ? `Teste · ${d} dia${d === 1 ? "" : "s"}` : "Teste vencido";
}

// Produtoras que assinam o SETDESK (dados de admin_orgs): usada no Admin e em Clientes do admin da plataforma.
export function OrgRows({ orgs }: { orgs: Org[] }) {
  return orgs.map((o) => (
    <Row key={o.id} className="flex-wrap">
      <div className="min-w-0 flex-1">
        <p className="body-strong truncate">{o.name}</p>
        <p className="small text-ink-muted">{o.owner_email ?? "sem dono"} · {o.people} pessoa{o.people === 1 ? "" : "s"} · {o.projects} projeto{o.projects === 1 ? "" : "s"}</p>
      </div>
      <span className="small text-ink-muted">{o.plan ?? "—"} · {o.cycle ?? "—"}{o.current_period_end && ` · pago até ${new Date(o.current_period_end).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}`}</span>
      {o.status && <span className={`sd-tag ${o.status === "teste" && o.trial_ends_at && !trialDaysLeft(o.trial_ends_at) ? "sd-tag-atrasado" : TAG[o.status]}`}>{status(o)}</span>}
    </Row>
  ));
}
