"use client";

import { useState } from "react";
import { formatPhone } from "@/lib/format";

// Campo de telefone que formata enquanto digita: (XX) XXXXX-XXXX.
export function PhoneInput({ name, defaultValue, className = "sd-field-input" }: { name: string; defaultValue?: string | null; className?: string }) {
  const [v, setV] = useState(formatPhone(defaultValue ?? ""));
  return <input name={name} type="tel" inputMode="tel" autoComplete="tel" placeholder="(11) 99999-0000" value={v} onChange={(e) => setV(formatPhone(e.target.value))} className={className} />;
}
