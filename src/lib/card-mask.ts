// Máscaras dos campos do checkout. O servidor tira tudo que não é dígito, então a máscara é só visual.
const d = (v: string, max: number) => v.replace(/\D/g, "").slice(0, max);

export const maskCard = (v: string) => d(v, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
export const maskExpiry = (v: string) => d(v, 4).replace(/^(\d{2})(\d)/, "$1/$2");
export const maskCep = (v: string) => d(v, 8).replace(/^(\d{5})(\d)/, "$1-$2");
export function maskDoc(v: string) {
  const n = d(v, 14);
  if (n.length <= 11) return n.replace(/^(\d{3})(\d)/, "$1.$2").replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3").replace(/\.(\d{3})(\d)/, ".$1-$2");
  return n.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{0,2})/, "$1.$2.$3/$4-$5");
}

// shortcut: só as bandeiras mais comuns pelo prefixo; Elo e outras ficam sem selo (o Asaas aceita igual).
export function cardBrand(v: string) {
  const n = v.replace(/\D/g, "");
  if (/^606282|^3841/.test(n)) return "Hipercard";
  if (/^3[47]/.test(n)) return "Amex";
  if (/^4/.test(n)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(n)) return "Mastercard";
  return null;
}
