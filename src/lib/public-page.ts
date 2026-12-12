// O que a produtora escreve e ordena nas páginas que o cliente dela abre (organizations.public_page).
export type Block = { title: string; text: string };
export type PageCfg = {
  bg: string | null;
  footer: string;
  quote: { order: string[]; intro: string; steps: string; closing: string; blocks: Block[] };
  portfolio: { order: string[]; worksTitle: string; ctaTitle: string; ctaText: string; blocks: Block[] };
  briefing: { intro: string };
  contract: { intro: string };
  delivery: { intro: string };
};

export const QUOTE_SECTIONS = [
  { key: "itens", label: "O que está incluído" }, { key: "observacoes", label: "Observações do orçamento" }, { key: "bloco1", label: "Bloco de texto 1" },
  { key: "como", label: "Como funciona" }, { key: "bloco2", label: "Bloco de texto 2" }, { key: "sobre", label: "Sobre a produtora" },
  { key: "bloco3", label: "Bloco de texto 3" }, { key: "valor", label: "Investimento e parcelas" },
];
export const PORTFOLIO_SECTIONS = [
  { key: "trabalhos", label: "Trabalhos" }, { key: "bloco1", label: "Bloco de texto 1" }, { key: "bloco2", label: "Bloco de texto 2" }, { key: "contato", label: "Pedido de orçamento" },
];

const obj = (v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Só as chaves conhecidas, sem repetir, na ordem salva; sem nada salvo, a ordem padrão. O que é obrigatório volta para o fim.
function order(v: unknown, all: { key: string }[], required: string[]) {
  const keys = all.map((s) => s.key);
  const saved = Array.isArray(v) ? [...new Set(v.filter((k): k is string => keys.includes(k)))] : keys;
  return [...saved, ...required.filter((k) => !saved.includes(k))];
}
const blocks = (v: unknown, n: number): Block[] =>
  Array.from({ length: n }, (_, i) => { const b = obj(Array.isArray(v) ? v[i] : null); return { title: clip(b.title, 80), text: clip(b.text, 2000) }; });

// Lê o que veio do banco ou do formulário: nunca falha, corta tamanhos e ignora o que não conhece.
export function parsePage(data: unknown): PageCfg {
  const p = obj(data), q = obj(p.quote), f = obj(p.portfolio);
  return {
    bg: typeof p.bg === "string" && /^#[0-9a-f]{6}$/i.test(p.bg) ? p.bg.toUpperCase() : null,
    footer: clip(p.footer, 300),
    quote: { order: order(q.order, QUOTE_SECTIONS, ["valor"]), intro: clip(q.intro, 1000), steps: clip(q.steps, 1000), closing: clip(q.closing, 600), blocks: blocks(q.blocks, 3) },
    portfolio: { order: order(f.order, PORTFOLIO_SECTIONS, []), worksTitle: clip(f.worksTitle, 60), ctaTitle: clip(f.ctaTitle, 80), ctaText: clip(f.ctaText, 300), blocks: blocks(f.blocks, 2) },
    briefing: { intro: clip(obj(p.briefing).intro, 600) },
    contract: { intro: clip(obj(p.contract).intro, 600) },
    delivery: { intro: clip(obj(p.delivery).intro, 600) },
  };
}

// "Título: descrição", um passo por linha (até 6). Sem dois-pontos, a linha inteira é o título.
export function parseSteps(text: string) {
  return text.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 6).map((l) => {
    const i = l.indexOf(":");
    return i < 0 ? { t: l, d: "" } : { t: l.slice(0, i).trim(), d: l.slice(i + 1).trim() };
  });
}
