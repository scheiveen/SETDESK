import { SubmitButton } from "@/components/submit-button";
import Link from "next/link";
import { X } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { Card, Field, PageHeader } from "@/components/page";
import { StateForm } from "@/components/state-form";
import { CopyLink } from "@/components/copy-link";
import { createInvite, removeMember, revokeInvite } from "../../pessoas-actions";

const ROLE = { owner: "Dono", admin: "Admin", member: "Membro" } as const;

export default async function PeopleSettings() {
  const { supabase, org, user } = await requireOrg();
  const [{ data: members }, { data: invites }, { data: seats }, { data: isAdmin }] = await Promise.all([
    supabase.rpc("org_members", { p_org: org.id }),
    supabase.from("org_invites").select("token, role, expires_at").eq("org_id", org.id).is("used_at", null).gt("expires_at", new Date().toISOString()).order("created_at"),
    supabase.rpc("org_seats", { p_org: org.id }),
    supabase.rpc("is_admin", { org: org.id }),
  ]);
  const people = members ?? [];
  const me = people.find((m) => m.user_id === user.id);
  const full = people.length >= (seats ?? 1);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Pessoas" crumbs={[{ href: "/configuracoes", label: "Configurações" }]} />

      <Card title="Quem usa o SETDESK" aside={<span className="mono-sm text-ink-muted">{people.length} de {seats ?? 1}</span>}>
        {people.map((m) => (
          <div key={m.user_id} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-0">
            <div className="min-w-0 flex-1">
              <p className="body-strong truncate">{m.name || m.email}{m.user_id === user.id && <span className="small text-ink-muted"> · você</span>}</p>
              {m.name && <p className="small truncate text-ink-muted">{m.email}</p>}
            </div>
            <span className="label text-ink-muted">{ROLE[m.role]}</span>
            {isAdmin && m.user_id !== user.id && m.role !== "owner" && (m.role !== "admin" || me?.role === "owner") && (
              <form action={removeMember.bind(null, m.user_id)}>
                <button className="sd-btn sd-btn-ghost sd-btn-sm sd-btn-icon text-erro-ink" title="Remover" aria-label={`Remover ${m.name || m.email}`}><X size={14} /></button>
              </form>
            )}
          </div>
        ))}
        <p className="small border-t border-line px-5 py-3 text-ink-muted">Freelancers chamados por diária não contam aqui: eles ficam em <Link href="/equipe" className="underline">Equipe</Link> e recebem só a ordem do dia.</p>
      </Card>

      {isAdmin && (
        <Card title="Convidar">
          {full ? (
            <p className="body p-5">Seu plano permite {seats} {seats === 1 ? "pessoa" : "pessoas"}. Para chamar mais alguém, <Link href="/configuracoes/assinatura" className="underline">mude o plano</Link>.</p>
          ) : (
            <StateForm action={createInvite} className="flex flex-wrap items-end gap-3 p-5">
              <Field label="Papel" className="w-48 flex-none">
                <select name="role" className="sd-field-input">
                  <option value="member">Membro (usa tudo)</option>
                  <option value="admin">Admin (também cobra e convida)</option>
                </select>
              </Field>
              <SubmitButton className="sd-btn sd-btn-primary">Criar link de convite</SubmitButton>
            </StateForm>
          )}
          {(invites ?? []).map((i) => (
            <div key={i.token} className="flex flex-wrap items-center gap-3 border-t border-line px-5 py-3">
              <p className="small min-w-0 flex-1 text-ink-muted">Convite de {ROLE[i.role].toLowerCase()} · vale até {new Date(i.expires_at).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })} · uso único</p>
              <CopyLink path={`/convite/${i.token}`} className="sd-btn sd-btn-secondary sd-btn-sm" />
              <form action={revokeInvite.bind(null, i.token)}><SubmitButton className="sd-btn sd-btn-ghost sd-btn-sm">Cancelar</SubmitButton></form>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
