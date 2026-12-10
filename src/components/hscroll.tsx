"use client";

import { useEffect, useRef, type ComponentProps } from "react";

// Faixa com rolagem horizontal (abas, quadro, tabelas largas): sem barra, sem rolagem vertical, bordas esmaecidas
// quando há mais conteúdo para o lado, e o item ativo (aria-current ou .is-on) rola para a vista ao abrir.
// `focusKey` muda quando o item ativo muda (ex.: pathname nas abas).
export function HScroll({ as = "div", snap = false, focusKey, className = "", children, ...props }: ComponentProps<"div"> & { as?: "div" | "nav"; snap?: boolean; focusKey?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      el.dataset.start = el.scrollLeft > 2 ? "more" : "";
      el.dataset.end = el.scrollLeft + el.clientWidth < el.scrollWidth - 2 ? "more" : "";
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => { el.removeEventListener("scroll", update); ro.disconnect(); };
  }, []);

  useEffect(() => {
    const active = ref.current?.querySelector<HTMLElement>('[aria-current="page"], .is-on');
    active?.scrollIntoView({ inline: "nearest", block: "nearest" });
  }, [focusKey]);

  const Tag = as;
  return (
    <Tag ref={ref} className={`sd-hscroll ${snap ? "sd-hscroll-snap" : ""} ${className}`} {...props}>
      {children}
    </Tag>
  );
}
