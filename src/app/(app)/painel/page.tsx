import Link from "next/link";
import { pendingReviews, requestClient, requireOrg } from "@/lib/org";
import { todaySP } from "@/lib/dates";
import { formatBRL, plural } from "@/lib/format";
import { COLUMNS, columnIndex, daysUntil, projectTag, shortDate } from "@/lib/stages";
import { Card, Empty, PageHeader, Row } from "@/components/page";
import { StatusTag } from "@/components/ui";
import { InstallCard } from "@/components/pwa";
import { RollBRL } from "@/components/roll-number";

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const DOTS = ["#8C8C8C", "#6FB3A8", "#FF4D17", "#D9A441", "#6DBF8B"];
const shiftMonth = (m: string, d: number) => { const [y, mo] = m.split("-").map(Number); return new Date(Date.UTC(y, mo - 1 + d, 1)).toISOString().slice(0, 7); };

export default async function DashboardPage() {
  const supabase = await requestClient();
  // portão (login, produtora, assinatura) e dados na mesma ida: o RLS já limita as queries ao usuário
  const today = todaySP();
  const [, { data: tx }, { data: projects }, { data: shoots }, reviews] = await Promise.all([
    requireOrg(),
    supabase.from("transactions").select("id, kind, status, amount_cents, due_date, paid_at, description, projects(title)").neq("status", "cancelado"),
    supabase.from("projects").select("id, title, stage, due_date, clients(name)").neq("stage", "cancelado"),
    supabase.from("shoot_days").select("id, title, call_time, location, projects(title)").eq("date", today).order("call_time"),
    pendingReviews(),
  ]);
  const month = today.slice(0, 7);
  const all = tx ?? [];
  const sum = (xs: { amount_cents: number }[]) => xs.reduce((a, t) => a + t.amount_cents, 0);
  const paidIn = (m: string, kind: string) => sum(all.filter((t) => t.kind === kind && t.status === "pago" && t.paid_at?.startsWith(m)));
  const recebido = paidIn(month, "receita");
  const gasto = paidIn(month, "despesa");
  const aReceber = sum(all.filter((t) => t.kind === "receita" && t.status !== "pago" && t.due_date?.startsWith(month)));
  const aPagar = sum(all.filter((t) => t.kind === "despesa" && t.status !== "pago" && t.due_date?.startsWith(month)));
  const previsto = recebido + aReceber;
  const pct = previsto ? Math.round((recebido / previsto) * 100) : 0;

  const months = Array.from({ length: 12 }, (_, i) => shiftMonth(month, i - 11));
  const series = months.map((m) => ({ m, v: paidIn(m, "receita") }));
  const max = Math.max(1, ...series.map((s) => s.v));
  const year = months.reduce((a, m) => a + paidIn(m, "receita"), 0);

  const ps = projects ?? [];
  const active = ps.filter((p) => p.stage !== "pago");
  const perColumn = COLUMNS.map((c, i) => ({ ...c, n: ps.filter((p) => columnIndex(p.stage) === i && p.stage !== "pago").length }));
  const upcoming = active.filter((p) => p.due_date).sort((a, b) => a.due_date!.localeCompare(b.due_date!)).slice(0, 5);
  const receivables = all
    .filter((t) => t.kind === "receita" && t.status !== "pago" && t.due_date && daysUntil(t.due_date, today) <= 14)
    .sort((a, b) => a.due_date!.localeCompare(b.due_date!))
    .slice(0, 5);
  const late = active.filter((p) => p.due_date && p.due_date < today);
  const overdue = all.filter((t) => t.kind === "receita" && t.status !== "pago" && t.due_date && t.due_date < today);
  const todayLabel = new Date(today + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const monthLabel = new Date(month + "-15").toLocaleDateString("pt-BR", { month: "long", year: "numeric" });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Painel" kicker={monthLabel} />
      <InstallCard />

      <Card title="Hoje" aside={<span className="small text-ink-muted">{todayLabel}</span>}>
        {(shoots ?? []).map((s) => (
          <Link key={s.id} href={`/diarias/${s.id}`} className="block hover:bg-surface-sunken">
            <Row>
              <p className="w-14 shrink-0 font-mono">{s.call_time?.slice(0, 5) ?? "—"}</p>
              <div className="min-w-0 flex-1">
                <p className="body-strong truncate">Diária · {s.projects?.title ?? s.title}</p>
                {s.location && <p className="small truncate text-ink-muted">{s.location}</p>}
              </div>
              <span className="sd-tag sd-tag-producao">Captação</span>
            </Row>
          </Link>
        ))}
        {late.length > 0 && (
          <Link href="/projetos?f=atrasado" className="block hover:bg-surface-sunken">
            <Row><p className="body-strong min-w-0 flex-1">{plural(late.length, "projeto com entrega atrasada", "projetos com entrega atrasada")}</p><span className="sd-tag sd-tag-atrasado">Atrasado</span></Row>
          </Link>
        )}
        {reviews > 0 && (
          <Link href="/revisoes" className="block hover:bg-surface-sunken">
            <Row><p className="body-strong min-w-0 flex-1">{plural(reviews, "ajuste pedido pelo cliente", "ajustes pedidos pelo cliente")}</p><span className="sd-tag sd-tag-revisao">Revisão</span></Row>
          </Link>
        )}
        {overdue.length > 0 && (
          <Link href="/financeiro" className="block hover:bg-surface-sunken">
            <Row>
              <p className="body-strong min-w-0 flex-1">{plural(overdue.length, "cobrança vencida", "cobranças vencidas")}</p>
              <span className="font-mono text-erro-ink">{formatBRL(sum(overdue))}</span>
            </Row>
          </Link>
        )}
        {!shoots?.length && !late.length && !reviews && !overdue.length && <Empty title="Nada pendente hoje">Sem diária marcada, entrega atrasada, ajuste de cliente ou cobrança vencida.</Empty>}
      </Card>

      <section className="sd-hero">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-6">
            <div className="sd-ring" style={{ "--p": pct } as React.CSSProperties} role="img" aria-label={`${pct}% do previsto no mês já recebido`}>
              <span className="sd-ring-v">{pct}%</span>
              <span className="label text-ink-muted">do mês</span>
            </div>
            <div className="min-w-0">
              <p className="label text-ink-muted">Recebido em {MONTHS[Number(month.slice(5)) - 1]}</p>
              <p className="sd-hero-value"><RollBRL cents={recebido} /></p>
              <p className="small text-ink-muted">de {formatBRL(previsto)} previstos</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "Sobrou", v: recebido - gasto, tone: recebido - gasto >= 0 ? "text-croma-ink" : "text-erro-ink" },
              { label: "A receber", v: aReceber, tone: "text-alerta-ink" },
              { label: "A pagar", v: aPagar, tone: "" },
            ].map((s) => (
              <div key={s.label} className="sd-mini">
                <span className="label text-ink-muted">{s.label}</span>
                <span className={`font-semibold ${s.tone}`}>{formatBRL(s.v)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <p className="label text-ink-muted">Últimos 12 meses</p>
            <p className="font-mono text-xs text-ink-muted">{formatBRL(year)} recebidos</p>
          </div>
          <ol className="sd-bars" aria-label="Recebido por mês">
            {series.map(({ m, v }) => (
              <li key={m} className={m === month ? "is-now" : ""} title={`${MONTHS[Number(m.slice(5)) - 1]}/${m.slice(2, 4)}: ${formatBRL(v)}`}>
                <span className="sd-bar" style={{ height: `${Math.max(3, (v / max) * 100)}%` }} />
                <span className="sd-bar-m">{MONTHS[Number(m.slice(5)) - 1][0]}</span>
                <span className="sr-only">{formatBRL(v)}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sd-pipeline-strip">
        <span className="label text-ink-muted">Pipeline · {active.length} ativos</span>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {perColumn.map((c, i) => (
            <Link key={c.label} href={`/projetos#etapa-${i}`} className="flex items-center gap-2 text-[13px] text-ink-muted hover:text-ink">
              <span className="size-2 rounded-full" style={{ background: DOTS[i] }} aria-hidden />
              <b className="text-ink">{c.n}</b> {c.label}
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <Card title="Próximas entregas" aside={<Link href="/projetos" className="small text-ink-muted hover:text-ink">Ver quadro</Link>}>
          {upcoming.length ? upcoming.map((p) => {
            const d = shortDate(p.due_date!);
            return (
              <Link key={p.id} href={`/projetos/${p.id}`} className="block hover:bg-surface-sunken">
                <Row>
                  <div className="w-14 shrink-0 font-mono">
                    <p className="text-lg">{d.dm}</p>
                    <p className="text-xs text-ink-muted">{d.wd}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="body-strong truncate">{p.title}</p>
                    <p className="small text-ink-muted truncate">{p.clients?.name ?? "Sem cliente"}</p>
                  </div>
                  <StatusTag tag={projectTag(p, today)} />
                </Row>
              </Link>
            );
          }) : <Empty title="Nenhuma entrega marcada"><Link href="/projetos/novo">Criar projeto</Link></Empty>}
        </Card>

        <Card title="A receber · 14 dias" aside={<Link href="/financeiro" className="small text-ink-muted hover:text-ink">Financeiro</Link>}>
          {receivables.length ? receivables.map((t) => {
            const isLate = daysUntil(t.due_date!, today) < 0;
            return (
              <Row key={t.id}>
                <div className="min-w-0 flex-1">
                  <p className="body-strong truncate">{t.description}</p>
                  <p className="small text-ink-muted truncate">{t.projects?.title ?? "Avulso"} · vence {shortDate(t.due_date!).dm}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono">{formatBRL(t.amount_cents)}</p>
                  <p className={`small ${isLate ? "text-erro-ink" : "text-alerta-ink"}`}>{isLate ? "Vencido" : "Pendente"}</p>
                </div>
              </Row>
            );
          }) : <Empty title="Nada a receber nos próximos 14 dias" />}
        </Card>
      </div>
    </div>
  );
}
