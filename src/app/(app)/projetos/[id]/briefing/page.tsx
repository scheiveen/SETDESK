import { SubmitButton } from "@/components/submit-button";
import Link from "next/link";
import { ExternalLink, Link2 } from "lucide-react";
import { getProjectHead } from "@/lib/project";
import { QUESTIONS, type Answers } from "@/lib/briefing";
import { Card, Empty } from "@/components/page";
import { CopyLink } from "@/components/copy-link";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { createBriefing } from "../../../briefing-actions";

export default async function BriefingTab({ params }: PageProps<"/projetos/[id]/briefing">) {
  const { id } = await params;
  const { supabase, project } = await getProjectHead(id);
  const { data: b } = await supabase.from("briefings").select("public_token, answers, submitted_at").eq("project_id", id).order("created_at", { ascending: false }).limit(1).maybeSingle();

  if (!b) {
    return (
      <Card>
        <Empty title="Sem briefing ainda">
          O cliente responde sozinho, por link: objetivo, duração, formatos, prazo, locação, roteiro, locução, trilha e legendas.
          <form action={createBriefing.bind(null, id)} className="mt-3"><SubmitButton className="sd-btn sd-btn-primary"><Link2 size={16} /> Gerar link de briefing</SubmitButton></form>
        </Empty>
      </Card>
    );
  }

  const answers = b.answers as Answers;
  const path = `/b/${b.public_token}`;
  return (
    <Card
      title="Briefing"
      aside={
        <div className="flex flex-wrap gap-2">
          <CopyLink path={path} label="Copiar link" className="sd-btn sd-btn-secondary sd-btn-sm" />
          <WhatsAppLink phone={project.clients?.phone} message={`Olá! Para começarmos "${project.title}", responda o briefing:`} path={path} />
          <Link href={path} target="_blank" className="sd-btn sd-btn-ghost sd-btn-sm"><ExternalLink size={14} /> Abrir</Link>
        </div>
      }
    >
      {b.submitted_at ? (
        <dl className="grid gap-x-8 gap-y-5 p-5 sm:grid-cols-2">
          {QUESTIONS.map((q) => {
            const v = answers[q.key];
            return (
              <div key={q.key} className={q.type === "textarea" ? "sm:col-span-2" : ""}>
                <dt className="label text-ink-muted">{q.label}</dt>
                <dd className="mt-1 whitespace-pre-line">{Array.isArray(v) ? v.join(" · ") : v || "—"}</dd>
              </div>
            );
          })}
          <p className="small text-ink-muted sm:col-span-2">Respondido em {new Date(b.submitted_at).toLocaleString("pt-BR")}.</p>
        </dl>
      ) : (
        <Empty title="Aguardando o cliente responder">Mande o link acima. As respostas aparecem aqui.</Empty>
      )}
    </Card>
  );
}
