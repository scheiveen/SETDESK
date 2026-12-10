"use client";

import { useEffect, useState } from "react";
import { removePushSubscription, savePushSubscription } from "@/app/(app)/config-actions";

const KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

// chave VAPID (base64url) no formato que o PushManager pede
const bytes = (b64: string) => Uint8Array.from(atob(b64.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (b64.length % 4)) % 4)), (c) => c.charCodeAt(0));

// Liga/desliga os avisos (pagamento caiu, cliente aprovou, contato novo) neste aparelho.
export function PushToggle() {
  const [state, setState] = useState<"loading" | "unsupported" | "off" | "on" | "blocked">("loading");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      if (!KEY || !("serviceWorker" in navigator) || !("PushManager" in window)) return "unsupported" as const;
      if (Notification.permission === "denied") return "blocked" as const;
      const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
      return s ? ("on" as const) : ("off" as const);
    })().then(setState, () => setState("unsupported"));
  }, []);

  async function turnOn() {
    setMsg(null);
    const reg = await navigator.serviceWorker.ready;
    if ((await Notification.requestPermission()) !== "granted") { setState("blocked"); return; }
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(KEY!) });
    const r = await savePushSubscription(sub.toJSON() as { endpoint: string; keys?: { p256dh?: string; auth?: string } });
    if (r.error) { await sub.unsubscribe(); setMsg(r.error); return; }
    setState("on");
  }

  async function turnOff() {
    const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
    if (sub) { await removePushSubscription(sub.endpoint); await sub.unsubscribe(); }
    setState("off");
  }

  if (state === "loading") return null;
  if (state === "unsupported") return <p className="small text-ink-muted">Este navegador não recebe avisos. No iPhone, instale o SETDESK na Tela de Início (Compartilhar › Adicionar à Tela de Início) e abra por lá.</p>;
  if (state === "blocked") return <p className="small text-ink-muted">Os avisos estão bloqueados para o SETDESK neste navegador. Libere nas configurações do site e volte aqui.</p>;
  return (
    <div className="flex flex-col gap-2">
      {state === "on"
        ? <button type="button" onClick={turnOff} className="sd-btn sd-btn-secondary self-start">Desligar avisos neste aparelho</button>
        : <button type="button" onClick={turnOn} className="sd-btn sd-btn-primary self-start">Ligar avisos neste aparelho</button>}
      {msg && <p role="alert" className="small text-erro-ink">{msg}</p>}
    </div>
  );
}
