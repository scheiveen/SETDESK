import "server-only";

// Envio de e-mail transacional pela API HTTP do Resend (sem dependência nova).
// Precisa de RESEND_API_KEY e EMAIL_FROM (ex.: "SETDESK <cobranca@setdesk.app.br>", domínio verificado no Resend).
export function emailConfigured() {
  return !!process.env.RESEND_API_KEY && !!process.env.EMAIL_FROM;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// HTML simples a partir do texto: quebra de linha e links clicáveis.
export const textToHtml = (text: string) =>
  `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5;color:#111">${esc(text)
    .replace(/https?:\/\/[^\s<]+/g, (u) => `<a href="${u}">${u}</a>`)
    .replace(/\n/g, "<br>")}</div>`;

export async function sendEmail(m: { to: string; subject: string; text: string; replyTo?: string | null; fromName?: string }) {
  const from = process.env.EMAIL_FROM!;
  // nome da produtora no remetente, mantendo o endereço verificado
  const address = from.match(/<([^>]+)>/)?.[1] ?? from;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: m.fromName ? `${m.fromName.replace(/[<>"]/g, "")} <${address}>` : from,
      to: [m.to], subject: m.subject, text: m.text, html: textToHtml(m.text),
      reply_to: m.replyTo || undefined,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Resend respondeu ${res.status}: ${(await res.text().catch(() => "")).slice(0, 200)}`);
}
