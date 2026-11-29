import { formatPhone, parseBRL } from "@/lib/format";

// Leitura de FormData nas server actions. Lança erro em entrada inválida (fronteira de confiança).
export const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
export const optStr = (f: FormData, k: string) => str(f, k) || null;
export const optPhone = (f: FormData, k: string) => formatPhone(str(f, k)) || null;

export function money(f: FormData, k: string, required = false): number {
  const raw = str(f, k);
  if (!raw && !required) return 0;
  const cents = parseBRL(raw);
  if (cents === null) throw new Error(`Valor inválido em ${k}`);
  return cents;
}

export function date(f: FormData, k: string): string | null {
  const v = str(f, k);
  if (!v) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new Error(`Data inválida em ${k}`);
  return v;
}

export function time(f: FormData, k: string): string | null {
  const v = str(f, k);
  if (!v) return null;
  if (!/^\d{2}:\d{2}$/.test(v)) throw new Error(`Hora inválida em ${k}`);
  return v;
}

export function url(f: FormData, k: string): string {
  const v = str(f, k);
  if (!/^https?:\/\/\S+$/.test(v)) throw new Error("Link inválido (use http:// ou https://)");
  return v;
}

export function required(f: FormData, k: string): string {
  const v = str(f, k);
  if (!v) throw new Error(`Campo obrigatório: ${k}`);
  return v;
}
