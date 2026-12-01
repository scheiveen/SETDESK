"use client";

import { useEffect } from "react";
import { StatusScreen } from "@/components/status-screen";
import "./globals.css";

// Erro no layout raiz: substitui o documento inteiro, por isso traz <html>, <body> e o CSS.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  const digest = error instanceof Error ? (error as Error & { digest?: string }).digest : undefined;
  return (
    <html lang="pt-BR">
      <body className="font-sans antialiased">
        <title>Erro · SETDESK</title>
        <StatusScreen code="00:00:05:00" rec="Corta!" title="O SETDESK saiu do ar por um instante." text="Recarregue a página. Se continuar, fale com a gente." digest={digest}>
          <button onClick={() => retry()} className="sd-btn sd-btn-primary">Tentar de novo</button>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- o layout raiz quebrou; navegação completa */}
          <a href="/" className="sd-btn sd-btn-secondary">Página inicial</a>
        </StatusScreen>
      </body>
    </html>
  );
}
