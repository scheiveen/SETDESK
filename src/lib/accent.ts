// Cor de destaque escolhida pelo usuário (user_metadata.accent). Laranja é o padrão da marca.
export const DEFAULT_ACCENT = "#FF4D17";
export const ACCENTS: { name: string; hex: string }[] = [
  { name: "Laranja", hex: "#FF4D17" }, { name: "Vermelho", hex: "#E5484D" }, { name: "Rosa", hex: "#F472B6" },
  { name: "Roxo", hex: "#A78BFA" }, { name: "Azul", hex: "#3B82F6" }, { name: "Ciano", hex: "#22D3EE" },
  { name: "Verde", hex: "#22C55E" }, { name: "Amarelo", hex: "#FACC15" },
];
export const isHex = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);

// Texto sobre a cor: escuro em cores claras, branco em cores escuras (luminância relativa).
export function onColor(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? "#14120F" : "#FFFFFF";
}

// CSS que troca a cor da marca em todo o app (inclusive no menu, que tem tema próprio).
export function accentCss(hex: string) {
  if (!isHex(hex) || hex.toUpperCase() === DEFAULT_ACCENT) return "";
  return `html:root, html [data-theme] { --sinal: ${hex}; --on-sinal: ${onColor(hex)}; --sinal-soft: color-mix(in srgb, ${hex} 18%, transparent); --sinal-ink: color-mix(in srgb, ${hex} 78%, white); --focus-ring: ${hex}; }
html[data-theme="papel"]:root, html[data-theme="papel"] main { --sinal-ink: color-mix(in srgb, ${hex} 72%, black); }`;
}

// Marca da produtora nas páginas que o cliente dela abre (organizations.brand_color / brand_theme).
export type Brand = { color: string | null; theme: "ilha" | "papel"; logo: string | null; name: string | null };
export const NO_BRAND: Brand = { color: null, theme: "ilha", logo: null, name: null };
export function toBrand(data: unknown): Brand {
  const b = (data ?? {}) as Partial<Brand>;
  return { color: isHex(b.color) ? b.color : null, theme: b.theme === "papel" ? "papel" : "ilha", logo: typeof b.logo === "string" ? b.logo : null, name: typeof b.name === "string" ? b.name : null };
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex).map((c) => c / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
// Fundo dos cartões de cada tema: é contra ele que a cor da marca precisa aparecer.
const CARD = { ilha: "#131313", papel: "#FBF9F4" };

// A cor da marca clareada (tema escuro) ou escurecida (tema claro) só até dar o contraste pedido com o fundo.
export function readable(color: string, theme: Brand["theme"], min: number) {
  const toward = theme === "papel" ? 0 : 255;
  for (let t = 0; t <= 1; t += 0.05) {
    const c = "#" + rgb(color).map((v) => Math.round(v + (toward - v) * t).toString(16).padStart(2, "0")).join("");
    if (contrast(c, CARD[theme]) >= min) return c;
  }
  return toward ? "#FFFFFF" : "#000000";
}

// Variáveis de cor para o bloco da página pública. Vão no style do bloco: o --accent do body já foi resolvido com a cor padrão.
// Marca que some no fundo (preto no tema escuro, branco no claro): textos e blocos usam a versão que aparece.
export function brandVars({ color, theme }: Pick<Brand, "color" | "theme">): Record<string, string> {
  if (!color) return {};
  const ink = readable(color, theme, 4.5);
  const solid = contrast(color, CARD[theme]) >= 1.6 ? color : readable(color, theme, 10);
  return {
    "--sinal": solid, "--on-sinal": onColor(solid), "--sinal-soft": `color-mix(in srgb, ${ink} 18%, transparent)`, "--sinal-ink": ink, "--focus-ring": ink,
    "--accent": solid, "--accent-ink": ink, "--accent-soft": `color-mix(in srgb, ${ink} 16%, transparent)`,
  };
}
