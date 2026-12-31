import { SubmitButton } from "@/components/submit-button";
import { notFound } from "next/navigation";
import { Check, MapPin, MessageCircle, Plus, Trash2 } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { formatBRL } from "@/lib/format";
import { shortDate } from "@/lib/stages";
import { whatsappLink } from "@/lib/quote";
import { Big, Card, Empty, Field, PageHeader, Row } from "@/components/page";
import { Avatar } from "@/components/ui";
import { PrintButton } from "@/components/print-button";
import {
  addCrew, addGear, addScheduleItem, deleteShootDay, removeCrew, removeGear, removeScheduleItem, toggleCrewConfirmed, toggleCrewPaid, updateShootDay,
} from "../../diaria-actions";

const hm = (t: string | null) => t?.slice(0, 5) ?? "";

export default async function ShootDayPage({ params }: PageProps<"/diarias/[id]">) {
  const { id } = await params;
  const { supabase } = await requireOrg();
  const [{ data: day }, { data: people }, { data: gear }] = await Promise.all([
    supabase
      .from("shoot_days")
      .select(
        `id, date, title, call_time, wrap_time, location, notes, projects(id, title),
         shoot_schedule(id, time, title, details),
         shoot_crew(id, role, rate_cents, confirmed, paid_at, people(id, name, phone)),
         shoot_equipment(id, cost_cents, equipment(id, name, owned))`,
      )
      .eq("id", id)
      .maybeSingle(),
    supabase.from("people").select("id, name, role").order("name"),
    supabase.from("equipment").select("id, name, owned").order("name"),
  ]);
  if (!day || !day.projects) notFound();

  const schedule = [...day.shoot_schedule].sort((a, b) => a.time.localeCompare(b.time));
  const { dm, wd } = shortDate(day.date);
  const crewCost = day.shoot_crew.reduce((a, c) => a + c.rate_cents, 0);
  const crewDue = day.shoot_crew.reduce((a, c) => a + (c.paid_at ? 0 : c.rate_cents), 0);
  const gearCost = day.shoot_equipment.reduce((a, g) => a + g.cost_cents, 0);
  const inCrew = new Set(day.shoot_crew.map((c) => c.people?.id));
  const inGear = new Set(day.shoot_equipment.map((g) => g.equipment?.id));
  const callSheet = [
    `*Ordem do dia · ${day.projects.title}*`,
    `${wd} ${dm}${day.call_time ? ` · call ${hm(day.call_time)}` : ""}`,
    day.location && `Local: ${day.location}`,
    "",
    ...schedule.map((s) => `${hm(s.time)} — ${s.title}${s.details ? ` (${s.details})` : ""}`),
    day.notes && `\n${day.notes}`,
  ].filter((x): x is string => typeof x === "string").join("\n");

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        crumbs={[{ href: "/projetos", label: "Projetos" }, { href: `/projetos/${day.projects.id}/diarias`, label: day.projects.title }]}
        title={`Ordem do dia · ${dm}`}
        actions={
          <>
            <a href={whatsappLink(null, callSheet)} target="_blank" rel="noreferrer" className="sd-btn sd-btn-secondary print:hidden"><MessageCircle size={16} /> Enviar para a equipe</a>
            <PrintButton label="PDF" />
          </>
        }
      />
      <p className="-mt-4 flex flex-wrap items-center gap-3 text-ink-muted">
        <span className="label">{wd}</span>
        {day.title && <span>{day.title}</span>}
        {day.location && <span className="flex items-center gap-1"><MapPin size={14} /> {day.location}</span>}
      </p>

      {day.call_time && (
        <section className="sd-hero !block">
          <p className="label text-ink-muted">Call da equipe</p>
          <Big text={hm(day.call_time)} />
          {day.wrap_time && <p className="small mt-1 text-ink-muted">Fim previsto às {hm(day.wrap_time)}</p>}
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <Card title="Cronograma">
          <div className="px-5 py-2">
            {schedule.length ? (
              schedule.map((s) => (
                <div key={s.id} className="sd-sched group">
                  <span className="sd-sched-time">{hm(s.time)}</span>
                  <span className="sd-sched-rail"><span className="sd-sched-dot" /></span>
                  <div>
                    <p className="sd-sched-title">{s.title}</p>
                    {s.details && <p className="sd-sched-meta">{s.details}</p>}
                  </div>
                  <form action={removeScheduleItem.bind(null, s.id)} className="print:hidden">
                    <button aria-label={`Remover ${s.title}`} className="sd-btn sd-btn-ghost sd-btn-sm sd-btn-icon opacity-0 group-hover:opacity-100 focus:opacity-100"><Trash2 size={14} /></button>
                  </form>
                </div>
              ))
            ) : (
              <Empty title="Cronograma vazio">Ex.: 06:30 call da equipe técnica, 08:00 cena 3, 12:30 almoço.</Empty>
            )}
          </div>
          <form action={addScheduleItem.bind(null, day.id)} className="flex flex-wrap items-end gap-3 border-t border-line p-5 print:hidden">
            <Field label="Hora" className="w-28 min-w-0 flex-none"><input name="time" type="time" required className="sd-field-input" /></Field>
            <Field label="O quê" className="flex-[2]"><input name="title" required placeholder="Cena 3 — banda no palco" className="sd-field-input" /></Field>
            <Field label="Detalhe" className="flex-[2]"><input name="details" placeholder="Plano geral + travelling" className="sd-field-input" /></Field>
            <SubmitButton className="sd-btn sd-btn-secondary"><Plus size={16} /> Adicionar</SubmitButton>
          </form>
        </Card>

        <div className="flex flex-col gap-6">
          <Card title="Equipe" aside={<span className="mono-sm text-ink-muted">{day.shoot_crew.filter((c) => c.confirmed).length} de {day.shoot_crew.length} confirmados</span>}>
            {day.shoot_crew.map((c) => (
              <Row key={c.id}>
                <Avatar name={c.people?.name ?? "?"} size={32} />
                <div className="min-w-0 flex-1">
                  <p className="body-strong">{c.people?.name}</p>
                  <p className="small text-ink-muted">{[c.role, c.people?.phone].filter(Boolean).join(" · ")}</p>
                </div>
                <span className="font-mono text-sm">{c.rate_cents ? formatBRL(c.rate_cents) : ""}</span>
                <form action={toggleCrewConfirmed.bind(null, c.id, !c.confirmed)}>
                  <button className={`sd-tag ${c.confirmed ? "sd-tag-aprovado" : ""}`} title="Alternar confirmação">{c.confirmed ? <><Check size={10} /> Confirmado</> : "Confirmar"}</button>
                </form>
                {c.rate_cents > 0 && (
                  <form action={toggleCrewPaid.bind(null, c.id, !c.paid_at)} className="print:hidden">
                    <button className={`sd-tag ${c.paid_at ? "sd-tag-aprovado" : ""}`} title={c.paid_at ? `Pago em ${new Date(c.paid_at).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}. Clique para desfazer.` : "Marcar diária como paga"}>{c.paid_at ? <><Check size={10} /> Pago</> : "A pagar"}</button>
                  </form>
                )}
                <form action={removeCrew.bind(null, c.id)} className="print:hidden"><button aria-label="Remover da diária" className="sd-btn sd-btn-ghost sd-btn-sm sd-btn-icon"><Trash2 size={14} /></button></form>
              </Row>
            ))}
            {people?.some((p) => !inCrew.has(p.id)) ? (
              <form action={addCrew.bind(null, day.id)} className="flex flex-wrap items-end gap-3 p-5 print:hidden">
                <Field label="Pessoa" className="flex-[2]">
                  <select name="person_id" className="sd-field-input">{people.filter((p) => !inCrew.has(p.id)).map((p) => <option key={p.id} value={p.id}>{p.name}{p.role ? ` · ${p.role}` : ""}</option>)}</select>
                </Field>
                <Field label="Diária (R$)" className="w-28 min-w-0 flex-none"><input name="rate" inputMode="decimal" placeholder="padrão" className="sd-field-input" /></Field>
                <SubmitButton className="sd-btn sd-btn-secondary"><Plus size={16} /></SubmitButton>
              </form>
            ) : (
              <p className="small p-5 text-ink-muted">{people?.length ? "Toda a equipe cadastrada já está nesta diária." : <>Cadastre pessoas em <a href="/equipe" className="underline">Equipe</a>.</>}</p>
            )}
          </Card>

          <Card title="Equipamentos">
            {day.shoot_equipment.map((g) => (
              <Row key={g.id}>
                <span className="body-strong flex-1">{g.equipment?.name}</span>
                <span className={`sd-tag ${g.equipment?.owned ? "" : "sd-tag-revisao"}`}>{g.equipment?.owned ? "Próprio" : "Alugado"}</span>
                <span className="w-24 text-right font-mono text-sm">{g.cost_cents ? formatBRL(g.cost_cents) : "—"}</span>
                <form action={removeGear.bind(null, g.id)} className="print:hidden"><button aria-label="Remover" className="sd-btn sd-btn-ghost sd-btn-sm sd-btn-icon"><Trash2 size={14} /></button></form>
              </Row>
            ))}
            {gear?.some((g) => !inGear.has(g.id)) ? (
              <form action={addGear.bind(null, day.id)} className="flex flex-wrap items-end gap-3 p-5 print:hidden">
                <Field label="Equipamento" className="flex-[2]">
                  <select name="equipment_id" className="sd-field-input">{gear.filter((g) => !inGear.has(g.id)).map((g) => <option key={g.id} value={g.id}>{g.name}{g.owned ? "" : " (alugado)"}</option>)}</select>
                </Field>
                <Field label="Custo (R$)" className="w-28 min-w-0 flex-none"><input name="cost" inputMode="decimal" placeholder="padrão" className="sd-field-input" /></Field>
                <SubmitButton className="sd-btn sd-btn-secondary"><Plus size={16} /></SubmitButton>
              </form>
            ) : (
              <p className="small p-5 text-ink-muted">{gear?.length ? "Todos os equipamentos já estão nesta diária." : <>Cadastre itens em <a href="/equipamentos" className="underline">Equipamentos</a>.</>}</p>
            )}
          </Card>

          <Card title="Custo da diária">
            <dl className="flex flex-col gap-2 p-5">
              <div className="flex justify-between"><dt className="text-ink-muted">Equipe</dt><dd className="font-mono">{formatBRL(crewCost)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-muted">Equipamento alugado</dt><dd className="font-mono">{formatBRL(gearCost)}</dd></div>
              <div className="flex justify-between border-t border-line pt-2"><dt className="body-strong">Total</dt><dd className="font-mono">{formatBRL(crewCost + gearCost)}</dd></div>
              {crewDue > 0 && <div className="flex justify-between"><dt className="text-alerta-ink">Equipe a pagar</dt><dd className="font-mono text-alerta-ink">{formatBRL(crewDue)}</dd></div>}
            </dl>
          </Card>

          <Card title="Dados da diária" className="print:hidden">
            <form action={updateShootDay.bind(null, day.id)} className="flex flex-col gap-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Data"><input name="date" type="date" required defaultValue={day.date} className="sd-field-input" /></Field>
                <Field label="Nome"><input name="title" defaultValue={day.title ?? ""} className="sd-field-input" /></Field>
                <Field label="Call"><input name="call_time" type="time" defaultValue={hm(day.call_time)} className="sd-field-input" /></Field>
                <Field label="Fim previsto"><input name="wrap_time" type="time" defaultValue={hm(day.wrap_time)} className="sd-field-input" /></Field>
              </div>
              <Field label="Local"><input name="location" defaultValue={day.location ?? ""} className="sd-field-input" /></Field>
              <Field label="Observações"><textarea name="notes" rows={3} defaultValue={day.notes ?? ""} className="sd-field-input h-auto py-2" /></Field>
              <div className="flex gap-2">
                <SubmitButton className="sd-btn sd-btn-secondary">Salvar</SubmitButton>
                <button formAction={deleteShootDay.bind(null, day.id, day.projects.id)} formNoValidate className="sd-btn sd-btn-ghost text-erro-ink"><Trash2 size={16} /> Excluir diária</button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
