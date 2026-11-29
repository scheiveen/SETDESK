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
