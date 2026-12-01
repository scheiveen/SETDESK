import type { Metadata } from "next";
import Link from "next/link";
import { StatusScreen } from "@/components/status-screen";

export const metadata: Metadata = { title: "Página não encontrada · SETDESK", robots: { index: false } };

export default function NotFound() {
  return (
    <StatusScreen code="00:00:04:04" rec="Cena perdida" title="Essa cena não foi gravada." text="O link pode estar errado, ou a página saiu do roteiro.">
      <Link href="/painel" className="sd-btn sd-btn-primary">Ir para o painel</Link>
      <Link href="/" className="sd-btn sd-btn-secondary">Página inicial</Link>
    </StatusScreen>
  );
}
