// Regra dos lembretes de cobrança (puro, testável). Cada parcela em aberto recebe até 3 lembretes:
// 2 dias antes, no dia e 3 dias depois do vencimento. Datas são "de calendário" (YYYY-MM-DD, fuso de São Paulo).
import { addDays } from "./dates.ts";
import { formatBRL } from "./format.ts";

export type Stage = "antes" | "no_dia" | "depois";
export const STAGES: { stage: Stage; offset: number }[] = [
  { stage: "antes", offset: -2 },
  { stage: "no_dia", offset: 0 },
  { stage: "depois", offset: 3 },
];
export const STAGE_LABEL: Record<Stage, string> = { antes: "2 dias antes", no_dia: "no dia", depois: "3 dias depois" };
// Se o cron falhar num dia, o lembrete ainda sai no dia seguinte (não mais que isso, para o texto não ficar errado; o "no dia" só sai no dia).
export const GRACE_DAYS = 1;

// Vencimentos que o cron precisa olhar hoje.
export function dueWindow(today: string) {
  return { from: addDays(today, -(3 + GRACE_DAYS)), to: addDays(today, 2) };
}

export type Candidate = { due_date: string | null; status: string; created_on?: string | null; sent: string[] };

// Qual lembrete a parcela recebe hoje (ou null). Vale a etapa mais recente já alcançada, se ainda estiver
// na janela, não tiver sido enviada e a cobrança não tiver sido criada no dia (ou depois) dessa etapa.
export function reminderStage(c: Candidate, today: string): Stage | null {
  if (!c.due_date || (c.status !== "pendente" && c.status !== "atrasado")) return null;
  for (const s of [...STAGES].reverse()) {
    const day = addDays(c.due_date, s.offset);
    if (day > today) continue;
    if (day < addDays(today, -GRACE_DAYS)) return null;
    if (c.sent.includes(s.stage)) return null;
    // o texto do "no dia" diz "vence hoje": atrasado, ficaria errado (o "depois" cobre)
    if (s.stage === "no_dia" && day !== today) return null;
    // cobrança criada no próprio dia do lembrete (ex.: sinal que vence na aprovação): o cliente acabou de recebê-la
    if (c.created_on && c.created_on >= day) return null;
    return s.stage;
  }
  return null;
}

const dm = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;

export type ReminderData = {
  stage: Stage; clientName: string | null; orgName: string; project: string; description: string;
  amountCents: number; dueDate: string; payUrl: string | null; pixKey: string | null; orgContact: string | null;
};

// Assunto e texto do e-mail.
export function reminderEmail(r: ReminderData) {
  const what = `${r.description} de "${r.project}"`;
  const value = formatBRL(r.amountCents);
  const subject = {
    antes: `Lembrete: ${what} vence em ${dm(r.dueDate)}`,
    no_dia: `Vence hoje: ${what}`,
    depois: `Pagamento em aberto: ${what}`,
  }[r.stage];
  const line = {
    antes: `passando para lembrar que a parcela ${what}, no valor de ${value}, vence em ${dm(r.dueDate)}.`,
    no_dia: `a parcela ${what}, no valor de ${value}, vence hoje (${dm(r.dueDate)}).`,
    depois: `a parcela ${what}, no valor de ${value}, venceu em ${dm(r.dueDate)} e ainda consta em aberto.`,
  }[r.stage];
  const pay = r.payUrl ? `Para pagar (Pix, boleto ou cartão): ${r.payUrl}` : r.pixKey ? `Chave Pix: ${r.pixKey}` : null;
  const text = [
    `Olá${r.clientName ? `, ${r.clientName.split(" ")[0]}` : ""}!`,
    "",
    `${r.orgName} ${line}`,
    pay ? `\n${pay}` : null,
    "",
    r.stage === "depois" ? "Se já pagou, desconsidere esta mensagem." : "Se já pagou, obrigado e desconsidere esta mensagem.",
    r.orgContact ? `Dúvidas: ${r.orgContact}` : null,
    "",
    `— ${r.orgName}`,
  ].filter((l) => l !== null).join("\n");
  return { subject, text };
}

// Texto pronto para o botão "Lembrar no WhatsApp" (a produtora manda do próprio celular, a qualquer momento).
export function whatsappReminder(t: { description: string; amount_cents: number; due_date: string | null; invoice_url: string | null; project?: string | null }, today: string) {
  const what = `${t.description}${t.project ? ` de "${t.project}"` : ""} (${formatBRL(t.amount_cents)})`;
  const when = !t.due_date ? "está em aberto" : t.due_date > today ? `vence em ${dm(t.due_date)}` : t.due_date === today ? "vence hoje" : `venceu em ${dm(t.due_date)} e ainda está em aberto`;
  return `Olá! Passando para lembrar que a parcela ${what} ${when}.${t.invoice_url ? ` Link para pagamento: ${t.invoice_url}` : ""}`;
}

// Aviso de que o link de entrega vai expirar: sai de 3 a 1 dia antes (uma vez só, marcado no banco).
export function deliveryWarnWindow(today: string) {
  return { from: addDays(today, 1), to: addDays(today, 3) };
}

export function deliveryExpiryEmail(d: { clientName: string | null; orgName: string; project: string; title: string; expiresAt: string; url: string; orgContact: string | null }) {
  const subject = `Seus arquivos de "${d.project}" ficam disponíveis até ${dm(d.expiresAt)}`;
  const text = [
    `Olá${d.clientName ? `, ${d.clientName.split(" ")[0]}` : ""}!`,
    "",
    `${d.orgName} avisa que o link de entrega "${d.title}" fica no ar até ${dm(d.expiresAt)}. Baixe e guarde os arquivos antes disso:`,
    d.url,
    "",
    d.orgContact ? `Dúvidas: ${d.orgContact}` : null,
    "",
    `— ${d.orgName}`,
  ].filter((l) => l !== null).join("\n");
  return { subject, text };
}
