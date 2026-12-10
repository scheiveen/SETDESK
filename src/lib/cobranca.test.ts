import { test } from "node:test";
import assert from "node:assert/strict";
import { deliveryExpiryEmail, deliveryWarnWindow, dueWindow, reminderEmail, reminderStage, whatsappReminder } from "./cobranca.ts";

const due = "2026-12-10";
const open = (today: string, sent: string[] = [], extra: Partial<Parameters<typeof reminderStage>[0]> = {}) =>
  reminderStage({ due_date: due, status: "pendente", created_on: "2026-11-01", sent, ...extra }, today);

test("lembrete 2 dias antes, no dia e 3 dias depois", () => {
  assert.equal(open("2026-12-07"), null); // 3 dias antes: nada
  assert.equal(open("2026-12-08"), "antes");
  assert.equal(open("2026-12-09", ["antes"]), null);
  assert.equal(open("2026-12-10", ["antes"]), "no_dia");
  assert.equal(open("2026-12-11", ["antes", "no_dia"]), null);
  assert.equal(open("2026-12-12", ["antes", "no_dia"]), null);
  assert.equal(open("2026-12-13", ["antes", "no_dia"]), "depois");
  assert.equal(open("2026-12-14", ["antes", "no_dia", "depois"]), null);
  assert.equal(open("2026-12-20"), null); // muito depois: para de lembrar
});

test("cron que falhou num dia manda no dia seguinte, e só isso", () => {
  assert.equal(open("2026-12-09"), "antes"); // não saiu no dia 8
  assert.equal(open("2026-12-11", ["antes"]), null); // não saiu no dia 10: "vence hoje" no dia 11 seria mentira
  assert.equal(open("2026-12-14", ["antes", "no_dia"]), "depois");
  assert.equal(open("2026-12-15", ["antes", "no_dia"]), null);
  // nunca manda uma etapa velha se a mais nova já foi
  assert.equal(open("2026-12-11", ["no_dia"]), null);
});

test("paga, cancelada ou sem vencimento não recebe", () => {
  assert.equal(open("2026-12-10", [], { status: "pago" }), null);
  assert.equal(open("2026-12-10", [], { status: "cancelado" }), null);
  assert.equal(open("2026-12-10", [], { due_date: null }), null);
  assert.equal(open("2026-12-13", [], { status: "atrasado" }), "depois"); // vencida (Asaas marcou atrasado) recebe
});

test("cobrança criada no dia do lembrete não recebe esse lembrete", () => {
  // sinal que vence na aprovação: nada no dia, lembrete 3 dias depois se continuar em aberto
  assert.equal(open("2026-12-10", [], { created_on: "2026-12-10" }), null);
  assert.equal(open("2026-12-13", [], { created_on: "2026-12-10" }), "depois");
  // criada na véspera do vencimento: pula o "antes", recebe o "no dia"
  assert.equal(open("2026-12-09", [], { created_on: "2026-12-09" }), null);
  assert.equal(open("2026-12-10", [], { created_on: "2026-12-09" }), "no_dia");
});

test("janela de vencimentos que o cron consulta", () => {
  assert.deepEqual(dueWindow("2026-12-10"), { from: "2026-12-06", to: "2026-12-12" });
  assert.deepEqual(dueWindow("2026-03-01"), { from: "2026-02-25", to: "2026-03-03" });
});

test("textos do e-mail e do WhatsApp", () => {
  const base = { clientName: "Ana Souza", orgName: "Correnteza", project: "Clipe", description: "Saldo 50%", amountCents: 150000, dueDate: due, payUrl: "https://pay/x", pixKey: null, orgContact: null };
  const a = reminderEmail({ ...base, stage: "antes" });
  assert.equal(a.subject, 'Lembrete: Saldo 50% de "Clipe" vence em 10/12');
  assert.match(a.text, /Olá, Ana!/);
  assert.match(a.text, /https:\/\/pay\/x/);
  assert.equal(reminderEmail({ ...base, stage: "no_dia" }).subject, 'Vence hoje: Saldo 50% de "Clipe"');
  assert.match(reminderEmail({ ...base, stage: "depois", payUrl: null, pixKey: "123" }).text, /Chave Pix: 123/);
  const tx = { description: "Sinal", amount_cents: 10000, due_date: due, invoice_url: "https://pay/y", project: "Clipe" };
  assert.match(whatsappReminder(tx, "2026-12-08"), /vence em 10\/12\. Link para pagamento: https:\/\/pay\/y$/);
  assert.match(whatsappReminder(tx, due), /vence hoje/);
  assert.match(whatsappReminder({ ...tx, invoice_url: null }, "2026-12-12"), /venceu em 10\/12 e ainda está em aberto\.$/);
});

test("aviso de entrega: janela de 1 a 3 dias e texto com data e link", () => {
  assert.deepEqual(deliveryWarnWindow("2026-12-30"), { from: "2026-12-31", to: "2027-01-02" });
  const m = deliveryExpiryEmail({ clientName: "Ana Souza", orgName: "Correnteza", project: "Filme X", title: "Final", expiresAt: "2026-12-12", url: "https://app/e/abc", orgContact: null });
  assert.match(m.subject, /até 12\/12/);
  assert.match(m.text, /^Olá, Ana!/);
  assert.match(m.text, /https:\/\/app\/e\/abc/);
  assert.doesNotMatch(m.text, /Dúvidas/);
});
