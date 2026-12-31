"use client";

import { useEffect, useRef, useState } from "react";
import { splitBRL } from "@/lib/format";

// Valor em reais que rola até o novo número quando muda (ex.: um pagamento cai). Na primeira vez aparece direto.
export function RollBRL({ cents }: { cents: number }) {
  const [shown, setShown] = useState(cents);
  const from = useRef(cents);
  useEffect(() => {
    const start = from.current;
    from.current = cents;
    if (start === cents || matchMedia("(prefers-reduced-motion: reduce)").matches) return setShown(cents);
    const t0 = performance.now();
    let raf = requestAnimationFrame(function tick(t) {
      const k = Math.min(1, (t - t0) / 400);
      setShown(Math.round(start + (cents - start) * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [cents]);
  const [unit, int, dec] = splitBRL(shown);
  return <><span className="sd-unit">{unit}</span>{int}<span className="sd-unit">{dec}</span></>;
}
