"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

const EVERY = 5 * 60_000;

// Saiu versão nova com o app aberto: oferece recarregar. Confere ao voltar para o app e a cada 5 min com ele na tela.
export function UpdateButton() {
  const [stale, setStale] = useState(false);

  useEffect(() => {
    const mine = process.env.APP_VERSION;
    if (!mine || stale) return;
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      const r = await fetch("/api/versao", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (r?.version && r.version !== mine) setStale(true);
    };
    check();
    const timer = setInterval(check, EVERY);
    document.addEventListener("visibilitychange", check);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", check); };
  }, [stale]);

  return (
    <div role="status" className="sd-update">
      {stale && (
        <button type="button" onClick={() => location.reload()} className="sd-btn sd-btn-primary">
          <RefreshCw size={16} aria-hidden /> Nova versão: atualizar
        </button>
      )}
    </div>
  );
}
