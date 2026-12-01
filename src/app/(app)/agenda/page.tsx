import Link from "next/link";
import { ChevronLeft, ChevronRight, ExternalLink, Plus } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { WEEKDAYS, addDays, todaySP, weekStart } from "@/lib/dates";
import { Card, Field, PageHeader } from "@/components/page";
import { StateForm } from "@/components/state-form";
import { listGoogleEvents, syncIfStale, type GEvent } from "@/lib/google";
import { removeAgendaEvent, saveAgendaEvent } from "../agenda-actions";

const shift = (m: string, d: number) => { const [y, mo] = m.split("-").map(Number); return new Date(Date.UTC(y, mo - 1 + d, 1)).toISOString().slice(0, 7); };

export default async function AgendaPage({ searchParams }: PageProps<"/agenda">) {
  const { m, ev, novo } = await searchParams;
  const { supabase, org } = await requireOrg(); // antes de ler a data: a página é por request
  const today = todaySP();
  const month = typeof m === "string" && /^\d{4}-\d{2}$/.test(m) ? m : today.slice(0, 7);
  const first = weekStart(month + "-01");
  const last = addDays(first, 41);
  const [{ data: shoots }, { data: due }, google] = await Promise.all([
    supabase.from("shoot_days").select("id, date, title, call_time, projects(title)").gte("date", first).lte("date", last).order("call_time"),
    supabase.from("projects").select("id, title, due_date").gte("due_date", first).lte("due_date", last).not("stage", "in", "(pago,cancelado)"),
    listGoogleEvents(supabase, first, last),
  ]);
  if (google) await syncIfStale(supabase, org.id);
  const days = Array.from({ length: 42 }, (_, i) => addDays(first, i));
  const raw = new Date(month + "-15").toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const label = raw[0].toUpperCase() + raw.slice(1);
  const gEvents = (google ?? []).filter((g) => !g.ours); // diárias e entregas já aparecem pelo SETDESK
  const editing = typeof ev === "string" ? gEvents.find((g) => g.id === ev) : undefined;
  const newDate = typeof novo === "string" && /^\d{4}-\d{2}-\d{2}$/.test(novo) ? novo : null;
  const here = `/agenda?m=${month}`;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
       
        title="Agenda"
        actions={
          <>
            {google ? (
              <Link href={`${here}&novo=${d0(month, today)}`} className="sd-btn sd-btn-primary"><Plus size={18} /> Novo evento</Link>
            ) : (
              <Link href="/configuracoes/integracoes" className="sd-btn sd-btn-secondary">Conectar Google Calendar</Link>
            )}
            <div className="flex items-center gap-2">
              <Link href={`/agenda?m=${shift(month, -1)}`} aria-label="Mês anterior" className="sd-btn sd-btn-secondary sd-btn-icon"><ChevronLeft size={18} /></Link>
              <span className="body-strong min-w-32 text-center sm:w-44">{label}</span>
              <Link href={`/agenda?m=${shift(month, 1)}`} aria-label="Próximo mês" className="sd-btn sd-btn-secondary sd-btn-icon"><ChevronRight size={18} /></Link>
            </div>
          </>
        }
      />
      <div className="flex gap-4 small text-ink-muted">
        <span className="flex items-center gap-1.5"><span className="size-2 bg-sinal" /> Diária</span>
        <span className="flex items-center gap-1.5"><span className="size-2 bg-croma" /> Entrega</span>
        {google && <span className="flex items-center gap-1.5"><span className="size-2 bg-[#60A5FA]" /> Google Calendar</span>}
      </div>
      {(editing || newDate) && <EventForm ev={editing} date={newDate} back={here} month={month} />}
      <Card className="overflow-hidden">
        <div className="grid grid-cols-7 border-b border-line">
          {WEEKDAYS.map((w) => <div key={w} className="label truncate px-1 py-2 text-center uppercase text-ink-muted sm:px-3 sm:text-left">{w}</div>)}
        </div>
        <div className="grid grid-cols-7">
          {days.map((d) => {
            const s = shoots?.filter((x) => x.date === d) ?? [];
            const e = due?.filter((x) => x.due_date === d) ?? [];
            const out = !d.startsWith(month);
            return (
              <div key={d} className={`min-h-20 min-w-0 border-b border-r border-line p-1 sm:min-h-28 sm:p-2 [&:nth-child(7n)]:border-r-0 ${out ? "opacity-40" : ""} ${d === today ? "bg-sinal-soft" : ""}`}>
                {google ? (
                  <Link href={`/agenda?m=${month}&novo=${d}`} title="Novo evento neste dia" className={`font-mono text-sm hover:text-[var(--accent-ink)] ${d === today ? "text-sinal-ink" : ""}`}>{d.slice(8)}</Link>
                ) : (
                  <p className={`font-mono text-sm ${d === today ? "text-sinal-ink" : ""}`}>{d.slice(8)}</p>
                )}
                <ul className="mt-1 flex flex-col gap-1">
                  {s.map((x) => (
                    <li key={x.id}>
                      <Link href={`/diarias/${x.id}`} className="block truncate rounded-[var(--radius-xs)] border-l-2 border-sinal bg-surface-sunken px-1 py-0.5 text-[10px] sm:px-1.5 sm:text-xs hover:text-sinal-ink">
                        {x.call_time ? <span className="font-mono">{x.call_time.slice(0, 5)} </span> : null}{x.projects?.title}
                      </Link>
                    </li>
                  ))}
                  {gEvents.filter((g) => g.date === d).map((g) => (
                    <li key={g.id}>
                      <Link href={`${here}&ev=${encodeURIComponent(g.id)}`} className="block truncate rounded-[var(--radius-xs)] border-l-2 border-[#60A5FA] bg-surface-sunken px-1 py-0.5 text-[10px] sm:px-1.5 sm:text-xs hover:text-[#60A5FA]">
                        {g.start ? <span className="font-mono">{g.start} </span> : null}{g.title}
                      </Link>
                    </li>
                  ))}
                  {e.map((x) => (
                    <li key={x.id}>
                      <Link href={`/projetos/${x.id}`} className="block truncate rounded-[var(--radius-xs)] border-l-2 border-croma bg-surface-sunken px-1 py-0.5 text-[10px] sm:px-1.5 sm:text-xs hover:text-croma-ink">Entrega · {x.title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

// primeiro dia útil para "Novo evento": hoje, se estiver no mês exibido
function d0(month: string, today: string) {
  return today.startsWith(month) ? today : `${month}-01`;
}

function EventForm({ ev, date, back, month }: { ev?: GEvent; date: string | null; back: string; month: string }) {
  return (
    <Card title={ev ? "Editar evento do Google" : "Novo evento no Google Calendar"} aside={ev?.link ? <a href={ev.link} target="_blank" rel="noreferrer" className="small flex items-center gap-1 text-ink-muted hover:text-ink">Abrir no Google <ExternalLink size={12} /></a> : undefined}>
      <StateForm action={saveAgendaEvent.bind(null, ev?.id ?? null)}>
        <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <Field label="Título"><input name="title" required defaultValue={ev?.title ?? ""} className="sd-field-input" /></Field>
          <Field label="Data"><input name="date" type="date" required defaultValue={ev?.date ?? date ?? ""} className="sd-field-input" /></Field>
          <Field label="Início" hint="Vazio = dia inteiro"><input name="start" type="time" defaultValue={ev?.start ?? ""} className="sd-field-input" /></Field>
          <Field label="Fim"><input name="end" type="time" defaultValue={ev?.end ?? ""} className="sd-field-input" /></Field>
          <Field label="Local" className="md:col-span-2"><input name="location" defaultValue={ev?.location ?? ""} className="sd-field-input" /></Field>
          <Field label="Descrição" className="md:col-span-2"><input name="description" defaultValue={ev?.description ?? ""} className="sd-field-input" /></Field>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="sd-btn sd-btn-primary">{ev ? "Salvar" : "Criar evento"}</button>
          <Link href={back} className="sd-btn sd-btn-ghost">Cancelar</Link>
        </div>
      </StateForm>
      {ev && (
        <form action={removeAgendaEvent.bind(null, ev.id, month)} className="border-t border-line p-5">
          <button className="sd-btn sd-btn-ghost sd-btn-sm text-erro-ink">Apagar do Google Calendar</button>
        </form>
      )}
    </Card>
  );
}
