"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { NAV_KEYS, navLabel, type NavKey } from "@/lib/nav";
import { NAV_ICONS } from "@/lib/nav-icons";

// Lista ordenável com liga/desliga. Os marcados, na ordem, vão no campo escondido `name` (JSON).
export function MenuEditor({ name, initial, max, locked = [] }: { name: string; initial: NavKey[]; max?: number; locked?: NavKey[] }) {
  const [order, setOrder] = useState<NavKey[]>([...initial, ...NAV_KEYS.filter((k) => !initial.includes(k))]);
  const [on, setOn] = useState<Set<NavKey>>(new Set(initial));
  const move = (i: number, d: number) => setOrder((o) => { const n = [...o]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n; });
  const toggle = (k: NavKey) => setOn((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const full = max !== undefined && on.size >= max;
  const chosen = order.filter((k) => on.has(k));

  return (
    <div className="flex flex-col gap-2">
      <input type="hidden" name={name} value={JSON.stringify(chosen)} />
      {max !== undefined && <p className={`small ${on.size === max ? "text-croma-ink" : "text-ink-muted"}`}>{on.size} de {max} escolhidos</p>}
      <ol className="flex flex-col gap-1.5">
        {order.map((k, i) => {
          const Icon = NAV_ICONS[k], checked = on.has(k), fixed = locked.includes(k);
          return (
            <li key={k} className={`flex items-center gap-3 rounded-[var(--radius-sm)] border px-3 py-2 ${checked ? "border-line bg-surface-raised" : "border-transparent opacity-60"}`}>
              <input type="checkbox" checked={checked} disabled={fixed || (!checked && full)} onChange={() => toggle(k)} aria-label={`Mostrar ${navLabel(k)}`} className="size-4 accent-[var(--sinal)]" />
              <Icon size={18} strokeWidth={1.75} className="text-ink-muted" aria-hidden />
              <span className="min-w-0 flex-1 text-sm font-semibold">{navLabel(k)}{fixed && <span className="small font-normal text-ink-muted"> · sempre visível</span>}</span>
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="sd-icon-btn size-8" aria-label={`Subir ${navLabel(k)}`}><ArrowUp size={14} /></button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === order.length - 1} className="sd-icon-btn size-8" aria-label={`Descer ${navLabel(k)}`}><ArrowDown size={14} /></button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
