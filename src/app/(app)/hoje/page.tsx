import Link from "next/link";
import { CalendarClock, FileText, MessageSquareText, Plus, UserPlus } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { listProjects } from "@/lib/projects";
import { formatBRL, timeAgo } from "@/lib/format";
import { WEEKDAYS, addDays, todaySP, weekStart } from "@/lib/dates";
import { KIND_LABEL, shortDate } from "@/lib/stages";
import { Card, Empty, Row } from "@/components/page";
import { StatusTag } from "@/components/ui";

const hm = (t: string | null) => t?.slice(0, 5) ?? "";

export default async function TodayPage() {
  const { supabase, user } = await requireOrg();
  const today = todaySP();
  const monday = weekStart(today);
  const sunday = addDays(monday, 6);
  const month = today.slice(0, 7);
  const [y, mo] = month.split("-").map(Number);
  const nextMonth = new Date(Date.UTC(y, mo, 1)).toISOString().slice(0, 10);

  const [{ data: day }, { data: week }, { data: comments }, { data: leads }, { data: briefs }, { data: receivables }, projects] = await Promise.all([
    supabase.from("shoot_days").select("id, date, title, location, call_time, projects(id, title), shoot_schedule(id, time, title, details)").gte("date", today).order("date").order("call_time").limit(1).maybeSingle(),
    supabase.from("shoot_days").select("date").gte("date", monday).lte("date", sunday),
    supabase.from("review_comments").select("author_name, created_at, deliverable_versions!inner(number, deliverables!inner(id, title, approved_at, projects(title)))").eq("from_client", true).eq("resolved", false).is("deliverable_versions.deliverables.approved_at", null).order("created_at", { ascending: false }),
    supabase.from("leads").select("id, name, created_at").eq("handled", false),
    supabase.from("briefings").select("submitted_at, projects!inner(id, title, stage)").not("submitted_at", "is", null).eq("projects.stage", "orcamento"),
    supabase.from("transactions").select("id, description, amount_cents, due_date, status, projects(id, title, clients(name))").eq("kind", "receita").in("status", ["pendente", "atrasado"]).lt("due_date", nextMonth).order("due_date"),
    listProjects(supabase),
  ]);

  // agrupa comentários abertos por entregável
  const byDeliverable = new Map<string, { id: string; title: string; project: string; version: number; authors: Set<string>; n: number; last: string }>();
  for (const c of comments ?? []) {
    const d = c.deliverable_versions.deliverables;
    const cur = byDeliverable.get(d.id) ?? { id: d.id, title: d.title, project: d.projects?.title ?? "", version: c.deliverable_versions.number, authors: new Set<string>(), n: 0, last: c.created_at };
    cur.n++;
    cur.authors.add(c.author_name);
    byDeliverable.set(d.id, cur);
  }
  const late = projects.filter((p) => p.tag.kind === "atrasado");
  const needs = [
    ...[...byDeliverable.values()].map((d) => ({ key: d.id, icon: MessageSquareText, title: `${[...d.authors].join(", ")} deixou ${d.n} comentário(s) no ${d.title} V${d.version}`, meta: `${d.project} · ${timeAgo(d.last)}`, href: `/revisao/${d.id}`, cta: "Abrir" })),
    ...(briefs ?? []).map((b) => ({ key: "b" + b.projects.id, icon: FileText, title: `Briefing respondido — ${b.projects.title}`, meta: `${timeAgo(b.submitted_at!)} · falta o orçamento`, href: `/projetos/${b.projects.id}/orcamento`, cta: "Orçar" })),
    ...late.map((p) => ({ key: "l" + p.id, icon: CalendarClock, title: `${p.title} passou da entrega`, meta: `Era ${p.due_date ? shortDate(p.due_date).dm : ""}${p.client ? ` · avise ${p.client} ou ajuste a data` : ""}`, href: `/projetos/${p.id}`, cta: "Ajustar" })),
    ...(leads?.length ? [{ key: "leads", icon: UserPlus, title: `${leads.length} contato(s) novo(s) pelo portfólio`, meta: leads.map((l) => l.name).join(", "), href: "/clientes", cta: "Ver" }] : []),
  ];
  const toReceive = receivables ?? [];
  const hour = Number(new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "numeric", hour12: false }).format(new Date()));
  const greeting = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  const isSetDay = day?.date === today;
  const name = (user.email ?? "").split("@")[0].split(/[._-]/)[0];
  const ongoing = projects.filter((p) => !["orcamento", "pago"].includes(p.stage)).slice(0, 3);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label uppercase text-ink-muted">{new Date(today + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="display mt-1">{greeting}{name ? `, ${name[0].toUpperCase()}${name.slice(1)}` : ""}.{isSetDay ? " Hoje é dia de set." : ""}</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/agenda" className="sd-btn sd-btn-secondary">Ver agenda</Link>
          <Link href="/projetos/novo" className="sd-btn sd-btn-primary"><Plus size={18} /> Novo projeto</Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <Card title={day ? <span className="flex flex-col"><span className="label uppercase text-ink-muted">{isSetDay ? "Ordem do dia" : `Próxima diária · ${shortDate(day.date).wd} ${shortDate(day.date).dm}`}</span><span>{day.projects?.title}</span></span> : "Ordem do dia"}
          aside={day && <Link href={`/diarias/${day.id}`} className="sd-btn sd-btn-secondary sd-btn-sm">Abrir</Link>}>
          {day ? (
            <div className="px-5 py-2">
              {[...day.shoot_schedule].sort((a, b) => a.time.localeCompare(b.time)).map((s) => (
                <div key={s.id} className="sd-sched">
                  <span className="sd-sched-time">{hm(s.time)}</span>
                  <span className="sd-sched-rail"><span className="sd-sched-dot" /></span>
                  <div><p className="sd-sched-title">{s.title}</p>{s.details && <p className="sd-sched-meta">{s.details}</p>}</div>
                  <span />
                </div>
              ))}
              {!day.shoot_schedule.length && <Empty title="Cronograma vazio">{day.location}</Empty>}
            </div>
          ) : (
            <Empty title="Nenhuma diária pela frente" />
          )}
        </Card>

        <div className="flex flex-col gap-6">
          <Card title="Precisa de você" aside={needs.length ? <span className="sd-nav-count is-alert">{needs.length}</span> : null}>
            {needs.length ? needs.slice(0, 6).map((n) => (
              <Row key={n.key}>
                <span className="grid size-9 shrink-0 place-items-center rounded-[var(--radius-sm)] bg-sinal-soft text-sinal-ink"><n.icon size={18} strokeWidth={1.75} /></span>
                <div className="min-w-0 flex-1"><p className="body-strong">{n.title}</p><p className="small text-ink-muted">{n.meta}</p></div>
                <Link href={n.href} className="sd-btn sd-btn-secondary sd-btn-sm">{n.cta}</Link>
              </Row>
            )) : <Empty title="Tudo em dia" />}
          </Card>

          <Card title={`A receber em ${new Date(today + "T12:00:00").toLocaleDateString("pt-BR", { month: "long" })}`} aside={<span className="font-mono text-xl">{formatBRL(toReceive.reduce((a, t) => a + t.amount_cents, 0))}</span>}>
            {toReceive.length ? toReceive.slice(0, 5).map((t) => {
              const overdue = t.status === "atrasado" || (!!t.due_date && t.due_date < today);
              return (
                <Row key={t.id}>
                  <div className="min-w-0 flex-1"><p className="body-strong">{t.projects?.clients?.name ?? t.projects?.title}</p><p className="small text-ink-muted">{t.projects?.title} · {t.description}</p></div>
                  <div className="text-right">
                    <p className="font-mono">{formatBRL(t.amount_cents)}</p>
                    <p className={`small ${overdue ? "text-erro-ink" : "text-alerta-ink"}`}>{overdue ? "Vencido" : `Vence ${t.due_date ? shortDate(t.due_date).dm : ""}`}</p>
                  </div>
                </Row>
              );
            }) : <Empty title="Nada pendente neste mês" />}
          </Card>
        </div>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between"><h2 className="title-3">Esta semana</h2><Link href="/agenda" className="small text-sinal-ink">Abrir agenda</Link></div>
        <div className="grid grid-cols-7 gap-2">
          {WEEKDAYS.map((w, i) => {
            const d = addDays(monday, i);
            const shootsN = (week ?? []).filter((x) => x.date === d).length;
            const dues = projects.filter((p) => p.due_date === d).length;
            const isToday = d === today;
            return (
              <div key={d} className={`flex min-h-24 flex-col gap-1 rounded-[var(--radius-sm)] p-3 ${isToday ? "bg-[var(--surface-inverse)] text-[var(--ink-inverse)]" : "bg-surface-raised"}`}>
                <span className="label uppercase">{w}</span>
                <span className="font-mono text-2xl">{d.slice(8)}</span>
                {shootsN > 0 && <span className="small flex items-center gap-1.5"><span className="size-2 bg-sinal" /> Diária</span>}
                {dues > 0 && <span className="small flex items-center gap-1.5"><span className="size-2 bg-croma" /> Entrega</span>}
              </div>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between"><h2 className="title-3">Em andamento</h2><Link href="/projetos" className="small text-sinal-ink">Ver os {projects.length} projetos</Link></div>
        <div className="grid gap-4 md:grid-cols-3">
          {ongoing.map((p) => (
            <Link key={p.id} href={`/projetos/${p.id}`} className="sd-card sd-card-fluid hover:border-line-strong">
              <div className="sd-card-top"><span className="sd-card-kind">{KIND_LABEL[p.kind]}</span><StatusTag tag={p.tag} /></div>
              <div><h3 className="sd-card-title">{p.title}</h3>{p.client && <p className="sd-card-client">{p.client}</p>}</div>
            </Link>
          ))}
          {!ongoing.length && <p className="small text-ink-muted">Nenhum projeto em produção.</p>}
        </div>
      </section>
    </div>
  );
}
