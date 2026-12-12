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

// Marca da produtora nas páginas que o cliente dela abre (organizations.brand_color / brand_theme / public_page).
// bg: cor de fundo personalizada (o tema passa a ser o que combina com ela). page: o public_page cru, lido por parsePage.
export type Brand = { color: string | null; theme: "ilha" | "papel"; logo: string | null; name: string | null; bg: string | null; page: unknown };
export const NO_BRAND: Brand = { color: null, theme: "ilha", logo: null, name: null, bg: null, page: null };
export function toBrand(data: unknown): Brand {
  const b = (data ?? {}) as Partial<Brand>;
  const bg = (b.page as { bg?: unknown } | null)?.bg;
  const custom = isHex(bg) ? bg : null;
  const theme = custom ? (lightBg(custom) ? "papel" : "ilha") : b.theme === "papel" ? "papel" : "ilha";
  return { color: isHex(b.color) ? b.color : null, theme, logo: typeof b.logo === "string" ? b.logo : null, name: typeof b.name === "string" ? b.name : null, bg: custom, page: b.page ?? null };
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
export function readable(color: string, theme: Brand["theme"], min: number, card: string = CARD[theme]) {
  const toward = theme === "papel" ? 0 : 255;
  for (let t = 0; t <= 1; t += 0.05) {
    const c = "#" + rgb(color).map((v) => Math.round(v + (toward - v) * t).toString(16).padStart(2, "0")).join("");
    if (contrast(c, card) >= min) return c;
  }
  return toward ? "#FFFFFF" : "#000000";
}

const mix = (hex: string, toward: number, t: number) => "#" + rgb(hex).map((v) => Math.round(v + (toward - v) * t).toString(16).padStart(2, "0")).join("").toUpperCase();
const lightBg = (bg: string) => contrast(bg, "#14120F") >= contrast(bg, "#FFFFFF");

// Superfícies e texto a partir de um fundo qualquer. Os cartões se afastam do texto até ele ficar legível (cor de tom médio).
export function bgVars(bg: string): Record<string, string> {
  const light = lightBg(bg), ink = light ? "#14120F" : "#FFFFFF", far = light ? 0 : 255;
  let raised = mix(bg, 255, light ? 0.4 : 0.06);
  for (let t = 0.1; contrast(ink, raised) < 7 && t <= 1; t += 0.1) raised = mix(bg, 255 - far, t);
  return {
    "--surface": bg, "--surface-raised": raised, "--surface-sunken": mix(raised, far, 0.08), "--surface-inverse": ink,
    "--ink": ink, "--ink-muted": mix(raised, far, 0.62), "--ink-inverse": bg, "--line": mix(raised, far, 0.14), "--line-strong": mix(raised, far, 0.4),
  };
}

// Variáveis de cor para o bloco da página pública. Vão no style do bloco: o --accent do body já foi resolvido com a cor padrão.
// Marca que some no fundo (preto no tema escuro, branco no claro): textos e blocos usam a versão que aparece.
export function brandVars({ color, theme, bg }: Pick<Brand, "color" | "theme"> & { bg?: string | null }): Record<string, string> {
  if (!color) return {};
  const card = bg ? bgVars(bg)["--surface-raised"] : CARD[theme];
  const ink = readable(color, theme, 4.5, card);
  const solid = contrast(color, card) >= 1.6 ? color : readable(color, theme, 10, card);
  return {
    "--sinal": solid, "--on-sinal": onColor(solid), "--sinal-soft": `color-mix(in srgb, ${ink} 18%, transparent)`, "--sinal-ink": ink, "--focus-ring": ink,
    "--accent": solid, "--accent-ink": ink, "--accent-soft": `color-mix(in srgb, ${ink} 16%, transparent)`,
  };
}
