"use client";

import { useEffect, useState } from "react";

// Efeitos da landing: aparecer ao rolar, cenas presas que avançam com a rolagem (--p e data-step),
// paralaxe do mouse (--mx/--my) e inclinação 3D nos cards. Respeita "reduzir movimento".
export function LpFx() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { threshold: 0.12 },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

    const scenes = [...document.querySelectorAll<HTMLElement>("[data-scene]")];
    let raf = 0;
    const update = () => {
      for (const s of scenes) {
        const total = s.offsetHeight - innerHeight;
        const p = total > 0 ? Math.min(1, Math.max(0, -s.getBoundingClientRect().top / total)) : 0;
        const n = Number(s.dataset.steps || 1);
        s.style.setProperty("--p", p.toFixed(4));
        s.dataset.step = String(Math.min(n - 1, Math.floor(p * n)));
        // cenas contínuas: cada item sabe a sua distância (--d) do ponto atual da rolagem
        if (s.dataset.continuous !== undefined) {
          const x = p * (n - 1);
          s.dataset.step = String(Math.round(x));
          s.querySelectorAll<HTMLElement>("[data-i]").forEach((el) => {
            const d = Number(el.dataset.i) - x;
            el.style.setProperty("--d", d.toFixed(3));
            el.style.setProperty("--ad", Math.abs(d).toFixed(3));
          });
        }
        // demos: cada elemento acende quando a rolagem passa do seu ponto (data-at, 0 a 1)
        s.querySelectorAll<HTMLElement>("[data-at]").forEach((el) => el.classList.toggle("on", p >= Number(el.dataset.at)));
      }
    };
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    update();

    // abas das cenas: pulam para o passo clicado
    const onClick = (e: MouseEvent) => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>("[data-goto-step]");
      const scene = btn?.closest<HTMLElement>("[data-scene]");
      if (!btn || !scene) return;
      const n = Number(scene.dataset.steps || 1);
      const top = scene.getBoundingClientRect().top + scrollY + ((Number(btn.dataset.gotoStep) + 0.5) / n) * (scene.offsetHeight - innerHeight);
      scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
    };
    addEventListener("click", onClick);

    const onMove = (e: PointerEvent) => {
      root.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
      root.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
    };
    if (!reduce) addEventListener("pointermove", onMove);

    const cleanups = reduce ? [] : [...document.querySelectorAll<HTMLElement>("[data-tilt]")].map((el) => {
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -8}deg`);
        el.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
      };
      const leave = () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
    });

    return () => {
      io.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      removeEventListener("click", onClick);
      removeEventListener("pointermove", onMove);
      cleanups.forEach((c) => c());
    };
  }, []);
  return null;
}

// Palavra que troca letra por letra, como placa de aeroporto.
export function Flap({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % words.length), 2600);
    return () => clearInterval(t);
  }, [words.length]);
  const width = Math.max(...words.map((w) => w.length));
  const word = words[i].padEnd(width, " ");
  return (
    <span className="lp-flap" aria-label={words[i]}>
      {[...word].map((ch, k) => (
        <span key={`${i}-${k}`} className="lp-flap-ch" style={{ animationDelay: `${k * 55}ms` }} aria-hidden>{ch === " " ? " " : ch}</span>
      ))}
    </span>
  );
}
