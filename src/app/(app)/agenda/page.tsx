import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { requireOrg } from "@/lib/org";
import { WEEKDAYS, addDays, todaySP, weekStart } from "@/lib/dates";
import { Card, PageHeader } from "@/components/page";
import { CopyLink } from "@/components/copy-link";

const shift = (m: string, d: number) => { const [y, mo] = m.split("-").map(Number); return new Date(Date.UTC(y, mo - 1 + d, 1)).toISOString().slice(0, 7); };

export default async function AgendaPage({ searchParams }: PageProps<"/agenda">) {
  const { m } = await searchParams;
  const { supabase, org } = await requireOrg(); // antes de ler a data: a página é por request
  const today = todaySP();
  const month = typeof m === "string" && /^\d{4}-\d{2}$/.test(m) ? m : today.slice(0, 7);
  const first = weekStart(month + "-01");
  const last = addDays(first, 41);
  const [{ data: shoots }, { data: due }, { data: o }] = await Promise.all([
    supabase.from("shoot_days").select("id, date, title, call_time, projects(title)").gte("date", first).lte("date", last).order("call_time"),
    supabase.from("projects").select("id, title, due_date").gte("due_date", first).lte("due_date", last).not("stage", "in", "(pago,cancelado)"),
    supabase.from("organizations").select("calendar_token").eq("id", org.id).single(),
  ]);
  const days = Array.from({ length: 42 }, (_, i) => addDays(first, i));
  const raw = new Date(month + "-15").toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const label = raw[0].toUpperCase() + raw.slice(1);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        kicker={org.name}
        title="Agenda"
        actions={
          <>
            {o && <CopyLink path={`/api/agenda/${o.calendar_token}`} label="Link p/ Google Calendar" className="sd-btn sd-btn-secondary" />}
            <div className="flex items-center gap-2">
              <Link href={`/agenda?m=${shift(month, -1)}`} aria-label="Mês anterior" className="sd-btn sd-btn-secondary sd-btn-icon"><ChevronLeft size={18} /></Link>
              <span className="body-strong w-44 text-center">{label}</span>
              <Link href={`/agenda?m=${shift(month, 1)}`} aria-label="Próximo mês" className="sd-btn sd-btn-secondary sd-btn-icon"><ChevronRight size={18} /></Link>
            </div>
          </>
        }
      />
      <div className="flex gap-4 small text-ink-muted">
        <span className="flex items-center gap-1.5"><span className="size-2 bg-sinal" /> Diária</span>
        <span className="flex items-center gap-1.5"><span className="size-2 bg-croma" /> Entrega</span>
      </div>
      <Card className="overflow-hidden">
        <div className="grid grid-cols-7 border-b border-line">
          {WEEKDAYS.map((w) => <div key={w} className="label px-3 py-2 uppercase text-ink-muted">{w}</div>)}
        </div>
        <div className="grid grid-cols-7">
          {days.map((d) => {
            const s = shoots?.filter((x) => x.date === d) ?? [];
            const e = due?.filter((x) => x.due_date === d) ?? [];
            const out = !d.startsWith(month);
            return (
              <div key={d} className={`min-h-28 border-b border-r border-line p-2 [&:nth-child(7n)]:border-r-0 ${out ? "opacity-40" : ""} ${d === today ? "bg-sinal-soft" : ""}`}>
                <p className={`font-mono text-sm ${d === today ? "text-sinal-ink" : ""}`}>{d.slice(8)}</p>
                <ul className="mt-1 flex flex-col gap-1">
                  {s.map((x) => (
                    <li key={x.id}>
                      <Link href={`/diarias/${x.id}`} className="block truncate rounded-[var(--radius-xs)] border-l-2 border-sinal bg-surface-sunken px-1.5 py-0.5 text-xs hover:text-sinal-ink">
                        {x.call_time ? <span className="font-mono">{x.call_time.slice(0, 5)} </span> : null}{x.projects?.title}
                      </Link>
                    </li>
                  ))}
                  {e.map((x) => (
                    <li key={x.id}>
                      <Link href={`/projetos/${x.id}`} className="block truncate rounded-[var(--radius-xs)] border-l-2 border-croma bg-surface-sunken px-1.5 py-0.5 text-xs hover:text-croma-ink">Entrega · {x.title}</Link>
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
