import { SubmitButton } from "@/components/submit-button";
import { Suspense } from "react";
import Link from "next/link";
import { cookies, headers } from "next/headers";
import { userAgent } from "next/server";
import { cacheLife } from "next/cache";
import { ChevronLeft, ChevronRight, ExternalLink, Plus } from "lucide-react";
import { requireOrgPrivate } from "@/lib/org";
import { createClient, createSessionClient } from "@/lib/supabase/server";
import { AgendaLink } from "@/components/agenda-link";
import { WEEKDAYS, addDays, todaySP } from "@/lib/dates";
import { VIEWS, agendaHref, agendaLabel, agendaRange, agendaStep, byTime, parseAgenda, type AgendaView } from "@/lib/agenda-view";
import { Card, Empty, Field, PageHeader } from "@/components/page";
import { StateForm } from "@/components/state-form";
import { GCAL_VERSION_COOKIE, listGoogleEvents, syncLater, type GEvent } from "@/lib/google";
import { removeAgendaEvent, saveAgendaEvent } from "../agenda-actions";

type Kind = "diaria" | "google" | "entrega";
type Item = { key: string; date: string; time: string | null; end: string | null; kind: Kind; title: string; sub: string | null; href: string };

// mesmas cores da legenda: diária = sinal, entrega = croma, Google = azul
const BAR: Record<Kind, string> = { diaria: "border-sinal hover:text-sinal-ink", google: "border-[#7FA3D1] hover:text-[#7FA3D1]", entrega: "border-croma hover:text-croma-ink" };
const ORDER: Record<Kind, number> = { diaria: 0, google: 1, entrega: 2 };

// Dados de um período: portão (login, produtora, assinatura), diárias, entregas e Google, tudo em paralelo.
// "use cache: private": o resultado fica só no navegador desta sessão por 60 s, o que deixa os links de período e
// visão vizinhos (prefetch={true}) trazerem os dados antes do clique. No servidor não é guardado entre requisições.
async function agendaData(from: string, to: string) {
  "use cache: private";
  cacheLife({ stale: 60 });
  const version = (await cookies()).get(GCAL_VERSION_COOKIE)?.value ?? "";
  const supabase = await createSessionClient();
  const [{ org }, { data: shoots }, { data: due }, google] = await Promise.all([
    requireOrgPrivate(supabase), // se redirecionar, o resto é descartado (e o RLS já limita tudo ao usuário)
    supabase.from("shoot_days").select("id, date, title, call_time, wrap_time, projects(title)").gte("date", from).lte("date", to).order("call_time"),
    supabase.from("projects").select("id, title, due_date").gte("due_date", from).lte("due_date", to).not("stage", "in", "(pago,cancelado)"),
    listGoogleEvents(supabase, from, to, version),
  ]);
  return { orgId: org.id, shoots: shoots ?? [], due: due ?? [], google };
}

// Hoje em São Paulo dentro de um cache privado: new Date() solto bloquearia o prefetch dos períodos vizinhos.
async function todayCached() {
  "use cache: private";
  cacheLife({ stale: 60 });
  return todaySP();
}

// Sincronização das diárias com o Google depois de responder: não segura a navegação e não roda em prefetch.
async function SyncLater({ orgId }: { orgId: string }) {
  syncLater(await createClient(), orgId);
  return null;
}

export default async function AgendaPage({ searchParams }: PageProps<"/agenda">) {
  const q = await searchParams;
  // Sem ?v= no celular abre a Semana: a grade do mês fica com células de ~50px e corta os títulos.
  const mobile = userAgent({ headers: await headers() }).device.type === "mobile";
  const today = await todayCached();
  const { view, date } = parseAgenda(q, today, mobile);
  const { from, to } = agendaRange(view, date);
  const { orgId, shoots, due, google: g } = await agendaData(from, to);
  const google = g?.events ?? null;
  const here = agendaHref(view, date);
  const gEvents = (google ?? []).filter((g) => !g.ours); // diárias e entregas já aparecem pelo SETDESK
  const items: Item[] = [
    ...(shoots ?? []).map((x): Item => ({ key: x.id, date: x.date, time: x.call_time?.slice(0, 5) ?? null, end: x.wrap_time?.slice(0, 5) ?? null, kind: "diaria", title: x.projects?.title ?? x.title ?? "Diária", sub: x.title && x.title !== x.projects?.title ? x.title : null, href: `/diarias/${x.id}` })),
    ...gEvents.map((g): Item => ({ key: g.id, date: g.date, time: g.start, end: g.end, kind: "google", title: g.title, sub: g.location, href: `${here}&ev=${encodeURIComponent(g.id)}` })),
    ...(due ?? []).map((x): Item => ({ key: x.id, date: x.due_date!, time: null, end: null, kind: "entrega", title: `Entrega · ${x.title}`, sub: null, href: `/projetos/${x.id}` })),
  ];
  const on = (d: string) => byTime(items.filter((x) => x.date === d).sort((a, b) => ORDER[a.kind] - ORDER[b.kind]));
  const editing = typeof q.ev === "string" ? gEvents.find((g) => g.id === q.ev) : undefined;
  const newDate = typeof q.novo === "string" && /^\d{4}-\d{2}-\d{2}$/.test(q.novo) ? q.novo : null;
  const novo = (d: string) => `${here}&novo=${d}`;
  // "Novo evento" já vem com hoje, se hoje estiver no período; senão, com o dia exibido
  const visible = view === "mes" ? today.startsWith(date.slice(0, 7)) : today >= from && today <= to;
  const label = agendaLabel(view, date, today);
  const unit = { dia: "dia", semana: "semana", mes: "mês" }[view];

  return (
    <div className="flex flex-col gap-6">
      {g?.stale && <Suspense fallback={null}><SyncLater orgId={orgId} /></Suspense>}
      <PageHeader
        title="Agenda"
        actions={
          google ? (
            <Link href={novo(visible ? today : date)} className="sd-btn sd-btn-primary"><Plus size={18} /> Novo evento</Link>
          ) : (
            <Link href="/configuracoes/integracoes" className="sd-btn sd-btn-secondary">Conectar Google Calendar</Link>
          )
        }
      />
      <div className="flex flex-wrap items-center gap-3">
        <nav aria-label="Visão da agenda" className="inline-flex rounded-[var(--radius-round)] border border-line bg-surface-sunken p-1">
          {VIEWS.map((x) => (
            <AgendaLink key={x.v} href={agendaHref(x.v, date)} prefetch={x.v === view ? "auto" : true} aria-current={x.v === view ? "page" : undefined} className={`sd-btn sd-btn-sm min-w-18 justify-center ${x.v === view ? "sd-btn-primary" : "sd-btn-ghost text-ink-muted"}`}>{x.label}</AgendaLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <AgendaLink href={agendaHref(view, today)} prefetch={date === today ? "auto" : true} className="sd-btn sd-btn-secondary sd-btn-sm">Hoje</AgendaLink>
          <AgendaLink href={agendaHref(view, agendaStep(view, date, -1, today))} aria-label={`${unit[0].toUpperCase() + unit.slice(1)} anterior`} className="sd-btn sd-btn-secondary sd-btn-sm sd-btn-icon"><ChevronLeft size={16} /></AgendaLink>
          <AgendaLink href={agendaHref(view, agendaStep(view, date, 1, today))} aria-label={view === "semana" ? "Próxima semana" : `Próximo ${unit}`} className="sd-btn sd-btn-secondary sd-btn-sm sd-btn-icon"><ChevronRight size={16} /></AgendaLink>
        </div>
        {/* no celular o rótulo desce para a própria linha, inteiro */}
        <h2 className="body-strong w-full sm:w-auto" aria-live="polite">{label}</h2>
      </div>
      <div className="flex flex-wrap gap-4 small text-ink-muted">
        <span className="flex items-center gap-1.5"><span className="size-2 bg-sinal" /> Diária</span>
        <span className="flex items-center gap-1.5"><span className="size-2 bg-croma" /> Entrega</span>
        {google && <span className="flex items-center gap-1.5"><span className="size-2 bg-[#7FA3D1]" /> Google Calendar</span>}
      </div>
      {(editing || newDate) && <EventForm ev={editing} date={newDate} back={here} view={view} />}
      {view === "mes" && <MonthGrid days={Array.from({ length: 42 }, (_, i) => addDays(from, i))} month={date.slice(0, 7)} today={today} on={on} novo={google ? novo : null} />}
      {view === "semana" && <Week days={Array.from({ length: 7 }, (_, i) => addDays(from, i))} today={today} on={on} novo={google ? novo : null} />}
      {view === "dia" && <Day items={on(date)} date={date} novo={google ? novo : null} />}
    </div>
  );
}

function DayNum({ d, today, novo, className = "" }: { d: string; today: string; novo: ((d: string) => string) | null; className?: string }) {
  const cls = `font-mono text-sm ${d === today ? "text-sinal-ink" : ""} ${className}`;
  return novo ? <Link href={novo(d)} title="Novo evento neste dia" className={`${cls} hover:text-[var(--accent-ink)]`}>{d.slice(8)}</Link> : <span className={cls}>{d.slice(8)}</span>;
}

function Chip({ x, wrap = false }: { x: Item; wrap?: boolean }) {
  return (
    <Link href={x.href} className={`block rounded-[var(--radius-xs)] border-l-2 bg-surface-sunken px-1 py-0.5 text-[10px] sm:px-1.5 sm:text-xs ${wrap ? "break-words" : "truncate"} ${BAR[x.kind]}`}>
      {x.time ? <span className="font-mono">{x.time} </span> : null}{x.title}
    </Link>
  );
}

function MonthGrid({ days, month, today, on, novo }: { days: string[]; month: string; today: string; on: (d: string) => Item[]; novo: ((d: string) => string) | null }) {
  return (
    <Card className="overflow-hidden">
      <div className="grid grid-cols-7 border-b border-line">
        {WEEKDAYS.map((w) => <div key={w} className="label truncate px-1 py-2 text-center text-ink-muted sm:px-3 sm:text-left">{w}</div>)}
      </div>
      <div className="grid grid-cols-7">
        {days.map((d) => (
          <div key={d} className={`min-h-20 min-w-0 border-b border-r border-line p-1 sm:min-h-28 sm:p-2 [&:nth-child(7n)]:border-r-0 ${d.startsWith(month) ? "" : "opacity-40"} ${d === today ? "bg-sinal-soft" : ""}`}>
            <DayNum d={d} today={today} novo={novo} />
            <ul className="mt-1 flex flex-col gap-1">
              {on(d).map((x) => <li key={x.kind + x.key}><Chip x={x} /></li>)}
            </ul>
          </div>
        ))}
      </div>
    </Card>
  );
}

// Computador: 7 colunas. Celular: lista por dia, com os títulos inteiros.
function Week({ days, today, on, novo }: { days: string[]; today: string; on: (d: string) => Item[]; novo: ((d: string) => string) | null }) {
  return (
    <Card className="overflow-hidden">
      <div className="grid md:grid-cols-7">
        {days.map((d, i) => {
          const list = on(d);
          return (
            <div key={d} className={`min-w-0 border-b border-line p-3 md:min-h-64 md:border-b-0 md:border-r md:p-2 md:last:border-r-0 ${d === today ? "bg-sinal-soft" : ""}`}>
              <div className="flex items-baseline gap-2">
                <Link href={agendaHref("dia", d)} title="Ver o dia" className="label text-ink-muted hover:text-ink">{WEEKDAYS[i]}</Link>
                <DayNum d={d} today={today} novo={novo} />
              </div>
              {list.length ? (
                <ul className="mt-2 flex flex-col gap-1">
                  {list.map((x) => <li key={x.kind + x.key}><Chip x={x} wrap /></li>)}
                </ul>
              ) : <p className="small mt-1 text-ink-muted md:hidden">Nada marcado</p>}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

const KIND_LABEL: Record<Kind, string> = { diaria: "Diária", google: "Google Calendar", entrega: "Entrega" };

function Day({ items, date, novo }: { items: Item[]; date: string; novo: ((d: string) => string) | null }) {
  if (!items.length) {
    return (
      <Card>
        <Empty title="Nada marcado neste dia">
          {novo ? <Link href={novo(date)} className="sd-btn sd-btn-secondary sd-btn-sm mt-2"><Plus size={16} /> Novo evento</Link> : "Diárias, entregas e eventos do Google aparecem aqui."}
        </Empty>
      </Card>
    );
  }
  return (
    <Card>
      <ol className="divide-y divide-line">
        {items.map((x) => (
          <li key={x.kind + x.key}>
            <Link href={x.href} className={`group flex gap-4 border-l-4 px-4 py-3 hover:bg-surface-sunken sm:px-5 ${BAR[x.kind].split(" ")[0]}`}>
              <span className="w-24 shrink-0 font-mono text-sm sm:w-28">{x.time ? `${x.time}${x.end ? `–${x.end}` : ""}` : <span className="text-ink-muted">Dia inteiro</span>}</span>
              <span className="flex min-w-0 flex-col">
                <span className="body-strong break-words">{x.title}</span>
                <span className="small text-ink-muted">{KIND_LABEL[x.kind]}{x.sub ? ` · ${x.sub}` : ""}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function EventForm({ ev, date, back, view }: { ev?: GEvent; date: string | null; back: string; view: AgendaView }) {
  return (
    <Card title={ev ? "Editar evento do Google" : "Novo evento no Google Calendar"} aside={ev?.link ? <a href={ev.link} target="_blank" rel="noreferrer" className="small flex items-center gap-1 text-ink-muted hover:text-ink">Abrir no Google <ExternalLink size={12} /></a> : undefined}>
      <StateForm action={saveAgendaEvent.bind(null, ev?.id ?? null)}>
        <input type="hidden" name="view" value={view} />
        <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <Field label="Título"><input name="title" required defaultValue={ev?.title ?? ""} className="sd-field-input" /></Field>
          <Field label="Data"><input name="date" type="date" required defaultValue={ev?.date ?? date ?? ""} className="sd-field-input" /></Field>
          <Field label="Início" hint="Vazio = dia inteiro"><input name="start" type="time" defaultValue={ev?.start ?? ""} className="sd-field-input" /></Field>
          <Field label="Fim"><input name="end" type="time" defaultValue={ev?.end ?? ""} className="sd-field-input" /></Field>
          <Field label="Local" className="md:col-span-2"><input name="location" defaultValue={ev?.location ?? ""} className="sd-field-input" /></Field>
          <Field label="Descrição" className="md:col-span-2"><input name="description" defaultValue={ev?.description ?? ""} className="sd-field-input" /></Field>
        </div>
        <div className="flex flex-wrap gap-2">
          <SubmitButton className="sd-btn sd-btn-primary">{ev ? "Salvar" : "Criar evento"}</SubmitButton>
          <Link href={back} className="sd-btn sd-btn-ghost">Cancelar</Link>
        </div>
      </StateForm>
      {ev && (
        <form action={removeAgendaEvent.bind(null, ev.id, back)} className="border-t border-line p-5">
          <SubmitButton className="sd-btn sd-btn-ghost sd-btn-sm text-erro-ink">Apagar do Google Calendar</SubmitButton>
        </form>
      )}
    </Card>
  );
}
