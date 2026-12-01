"use client";

import Link from "next/link";
import { useEffect } from "react";
import { StatusScreen } from "@/components/status-screen";

// Erro dentro do app: o menu continua na tela, só o conteúdo troca.
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  const digest = error instanceof Error ? (error as Error & { digest?: string }).digest : undefined;
  return (
    <StatusScreen full={false} code="00:00:05:00" rec="Corta!" title="Algo saiu do roteiro." text="Não foi culpa sua. Tente de novo; se continuar, fale com a gente." digest={digest}>
      <button onClick={() => retry()} className="sd-btn sd-btn-primary">Tentar de novo</button>
      <Link href="/painel" className="sd-btn sd-btn-secondary">Voltar ao painel</Link>
    </StatusScreen>
  );
}
