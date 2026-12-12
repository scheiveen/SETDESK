import { SubmitButton } from "@/components/submit-button";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getProjectHead } from "@/lib/project";
import { shortDate } from "@/lib/stages";
import { Card, Empty, Field, Row } from "@/components/page";
import { createShootDay } from "../../../diaria-actions";
import { todaySP } from "@/lib/dates";

export default async function ShootDaysTab({ params }: PageProps<"/projetos/[id]/diarias">) {
  const { id } = await params;
  const { supabase } = await getProjectHead(id);
  const { data: days } = await supabase
    .from("shoot_days")
    .select("id, date, title, call_time, location, shoot_crew(confirmed), shoot_schedule(count)")
    .eq("project_id", id)
    .order("date");
  const today = todaySP();

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <Card title="Diárias">
        {days?.length ? (
          days.map((d, i) => {
            const { dm, wd } = shortDate(d.date);
            const confirmed = d.shoot_crew.filter((c) => c.confirmed).length;
            return (
              <Link key={d.id} href={`/diarias/${d.id}`} className={`block hover:bg-surface-sunken/40 ${d.date === today ? "bg-sinal-soft" : ""}`}>
                <Row>
                  <div className="w-16 shrink-0">
                    <p className={`label ${d.date === today ? "text-sinal-ink" : "text-ink-muted"}`}>{wd}</p>
                    <p className="font-mono text-xl">{dm}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="body-strong">Diária {i + 1}{d.title ? ` · ${d.title}` : ""}</p>
                    <p className="small text-ink-muted">
                      {[d.location, d.call_time && `call ${d.call_time.slice(0, 5)}`, d.shoot_crew.length && `${confirmed} de ${d.shoot_crew.length} confirmados`].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <span className="sd-btn sd-btn-secondary sd-btn-sm">Ordem do dia</span>
                </Row>
              </Link>
            );
          })
        ) : (
          <Empty title="Nenhuma diária marcada">Marque a primeira no formulário abaixo.</Empty>
        )}
      </Card>
      <Card title="Nova diária">
        <form action={createShootDay.bind(null, id)} className="flex flex-col gap-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Data"><input name="date" type="date" required className="sd-field-input" /></Field>
            <Field label="Nome"><input name="title" placeholder="Externas — Minhocão" className="sd-field-input" /></Field>
            <Field label="Call"><input name="call_time" type="time" className="sd-field-input" /></Field>
            <Field label="Fim previsto"><input name="wrap_time" type="time" className="sd-field-input" /></Field>
          </div>
          <Field label="Local"><input name="location" placeholder="Estúdio 2 · Vila Leopoldina" className="sd-field-input" /></Field>
          <SubmitButton className="sd-btn sd-btn-primary self-start"><Plus size={16} /> Criar diária</SubmitButton>
        </form>
      </Card>
    </div>
  );
}
