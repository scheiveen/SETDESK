"use client";

import { useSyncExternalStore } from "react";
import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/quote";

// Abre o WhatsApp com a mensagem + link absoluto (o domínio só é conhecido no navegador).
export function WhatsAppLink({ phone, message, path, className = "sd-btn sd-btn-secondary sd-btn-sm" }: { phone?: string | null; message: string; path: string; className?: string }) {
  const origin = useSyncExternalStore(() => () => {}, () => window.location.origin, () => "");
  return (
    <a href={whatsappLink(phone, `${message} ${origin}${path}`)} target="_blank" rel="noreferrer" className={className}>
      <MessageCircle size={14} /> WhatsApp
    </a>
  );
}
