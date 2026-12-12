"use client";

import { useEffect } from "react";

// Landing: a cena de módulos fica presa e troca de passo conforme a rolagem (data-step).
export function LpFx() {
  useEffect(() => {
    const scenes = [...document.querySelectorAll<HTMLElement>("[data-scene]")];
    let raf = 0;
    const update = () => {
      for (const s of scenes) {
        const total = s.offsetHeight - innerHeight;
        const p = total > 0 ? Math.min(1, Math.max(0, -s.getBoundingClientRect().top / total)) : 0;
        const n = Number(s.dataset.steps || 1);
        s.dataset.step = String(Math.min(n - 1, Math.floor(p * n)));
      }
    };
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    update();
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); };
  }, []);
  return null;
}
