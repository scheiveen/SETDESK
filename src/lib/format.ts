// Timecode em segundos -> "1:32" ou "1:02:14".
export function formatTimecode(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

// "1:32", "01:02:14" ou "92" -> segundos. Retorna null se inválido.
export function parseTimecode(input: string): number | null {
  const parts = input.trim().split(":");
  if (!parts[0] || parts.length > 3 || parts.some((p) => !/^\d+$/.test(p))) return null;
  const nums = parts.map(Number);
  if (nums.slice(1).some((n) => n >= 60)) return null;
  return nums.reduce((acc, n) => acc * 60 + n, 0);
}

// "1.500,00", "1500", "150,5" -> centavos. Retorna null se inválido.
export function parseBRL(input: string): number | null {
  const clean = input.replace(/[R$\s]/g, "");
  if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/.test(clean)) return null;
  const [int, dec = ""] = clean.replace(/\./g, "").split(",");
  return Number(int) * 100 + Number(dec.padEnd(2, "0"));
}

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const formatBRL = (cents: number) => brl.format(cents / 100);

// "-R$ 1.234,56" -> ["-R$ ", "1.234", ",56"]: a moeda e os centavos aparecem menores que o valor.
export function splitBRL(cents: number): [string, string, string] {
  const s = formatBRL(cents), a = s.search(/\d/), b = s.lastIndexOf(",");
  return [s.slice(0, a), s.slice(a, b), s.slice(b)];
}

// Data/hora ISO -> "há 12 min", "há 2 h", "ontem", "28/11".
export function timeAgo(iso: string, now = Date.now()): string {
  const min = Math.floor((now - Date.parse(iso)) / 60_000);
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h} h`;
  if (h < 48) return "ontem";
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

// Telefone no padrão (XX) XXXXX-XXXX (celular) ou (XX) XXXX-XXXX (fixo). Aceita +55 na frente.
// Enquanto a pessoa digita, formata o que já tem; número fora do padrão brasileiro fica como veio.
export function formatPhone(value: string) {
  let d = value.replace(/\D/g, "");
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  if (d.length > 11) return value.trim();
  if (d.length <= 2) return d ? `(${d}` : "";
  const ddd = `(${d.slice(0, 2)}) `, rest = d.slice(2);
  if (rest.length <= 4) return ddd + rest;
  const split = rest.length === 9 ? 5 : 4;
  return `${ddd}${rest.slice(0, split)}-${rest.slice(split)}`;
}

// "1 projeto", "3 projetos".
export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
