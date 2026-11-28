"use client";

import { useEffect, useRef } from "react";

// Registra o service worker (só no app publicado: no next dev ele atrapalharia o recarregamento).
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
    }
  }, []);
  return null;
}

type InstallEvent = Event & { prompt: () => Promise<void> };

// Convite para instalar o app (só no celular e fora do app instalado).
// Android/Chrome: botão "Instalar". iPhone: instrução do Compartilhar → Adicionar à Tela de Início.
export function InstallCard() {
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const ios = useRef<HTMLParagraphElement>(null);
  const evt = useRef<InstallEvent | null>(null);

  useEffect(() => {
    if (localStorage.getItem("sd-install-dismissed") || matchMedia("(display-mode: standalone)").matches) return;
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (isIos && box.current && ios.current) { box.current.hidden = false; ios.current.hidden = false; }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      evt.current = e as InstallEvent;
      if (box.current && btn.current) { box.current.hidden = false; btn.current.hidden = false; }
    };
    addEventListener("beforeinstallprompt", onPrompt);
    return () => removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const close = () => { localStorage.setItem("sd-install-dismissed", "1"); if (box.current) box.current.hidden = true; };

  return (
    <div ref={box} hidden className="sd-install lg:hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- ícone estático do app */}
      <img src="/pwa/icon-192.png" alt="" width={44} height={44} className="rounded-[12px]" />
      <div className="min-w-0 flex-1">
        <p className="body-strong">Instale o SETDESK no celular</p>
        <p ref={ios} hidden className="small text-ink-muted">Toque em <b>Compartilhar</b> (o quadrado com seta) e depois em <b>Adicionar à Tela de Início</b>.</p>
        <p className="small text-ink-muted">Abre em tela cheia, como um app.</p>
      </div>
      <button ref={btn} hidden onClick={() => evt.current?.prompt().then(close)} className="sd-btn sd-btn-primary sd-btn-sm">Instalar</button>
      <button onClick={close} aria-label="Agora não" className="sd-icon-btn">×</button>
    </div>
  );
}
