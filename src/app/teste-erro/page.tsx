import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false } };

// Rota para ver a tela de erro da marca (src/app/error.tsx). shortcut: apagar quando não precisar mais.
export default function TesteErro() {
  throw new Error("Erro de teste");
}
