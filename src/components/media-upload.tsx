"use client";

import { useState } from "react";
import { Check, Upload, X } from "lucide-react";
import { getUploadUrl, uploadViaServer } from "@/app/(app)/social-actions";

// PUT com progresso; resolve true se o armazenamento aceitou (falha de CORS/rede = false).
function put(url: string, file: File, onProgress: (p: number) => void) {
  return new Promise<boolean>((resolve) => {
    const x = new XMLHttpRequest();
    x.open("PUT", url);
    x.setRequestHeader("Content-Type", file.type);
    x.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    x.onload = () => resolve(x.status >= 200 && x.status < 300);
    x.onerror = () => resolve(false);
    x.send(file);
  });
}

// Envia a mídia direto do navegador para o Zernio e preenche o campo media_url do formulário. Nada vai para o nosso banco.
export function MediaUpload() {
  const [state, setState] = useState<{ phase: "idle" | "sending" | "done" | "error"; p?: number; url?: string; msg?: string; preview?: string; video?: boolean; name?: string }>({ phase: "idle" });
  const [link, setLink] = useState("");

  async function pick(file: File | undefined) {
    if (!file) return;
    const preview = URL.createObjectURL(file);
    const base = { preview, video: file.type.startsWith("video/"), name: file.name };
    setState({ phase: "sending", p: 0, ...base });
    const r = await getUploadUrl(file.name, file.type, file.size);
    if (!r.uploadUrl) return setState({ phase: "error", msg: r.error, ...base });
    if (await put(r.uploadUrl, file, (p) => setState((s) => ({ ...s, p })))) return setState({ phase: "done", url: r.publicUrl, ...base });
    // navegador bloqueado: o servidor repassa (arquivos pequenos)
    const f = new FormData();
    f.set("file", file);
    const v = await uploadViaServer(f);
    setState(v.publicUrl ? { phase: "done", url: v.publicUrl, ...base } : { phase: "error", msg: v.error, ...base });
  }

  const clear = () => { if (state.preview) URL.revokeObjectURL(state.preview); setState({ phase: "idle" }); };
  const busy = state.phase === "sending";

  return (
    <div className="flex flex-col gap-2">
      <span className="sd-field-label">Mídia</span>
      <input type="hidden" name="media_url" value={state.url ?? link} />
      {state.phase === "idle" ? (
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-[var(--radius-md)] border border-dashed border-line px-4 py-6 text-center hover:border-[var(--accent)]">
          <Upload size={20} className="text-ink-muted" />
          <span className="text-sm font-semibold">Escolher foto ou vídeo</span>
          <span className="small text-ink-muted">JPG, PNG, WebP, GIF, MP4, MOV ou WebM · até 5 GB · vai direto para o Zernio</span>
          <input type="file" accept="image/jpeg,image/png,image/gif,image/webp,video/mp4,video/quicktime,video/webm,video/x-m4v" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
        </label>
      ) : (
        <div className="flex items-center gap-3 rounded-[var(--radius-md)] border border-line p-3">
          <span className="size-16 shrink-0 overflow-hidden rounded-[10px] bg-surface-sunken">
            {state.video
              ? <video src={state.preview} muted preload="metadata" className="size-full object-cover" />
              // eslint-disable-next-line @next/next/no-img-element -- prévia local do arquivo escolhido
              : <img src={state.preview} alt="" className="size-full object-cover" />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{state.name}</p>
            {busy && <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-sunken"><span className="block h-full bg-[var(--accent)] transition-[width]" style={{ width: `${Math.round((state.p ?? 0) * 100)}%` }} /></div>}
            {state.phase === "done" && <p className="small mt-1 flex items-center gap-1 text-croma-ink"><Check size={14} /> Enviado. Pronto para publicar.</p>}
            {state.phase === "error" && <p role="alert" className="small mt-1 text-erro-ink">{state.msg}</p>}
          </div>
          <button type="button" onClick={clear} disabled={busy} className="sd-icon-btn" aria-label="Remover mídia"><X size={16} /></button>
        </div>
      )}
      {state.phase === "idle" && (
        <input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="ou cole um link direto (https://…/video.mp4)" aria-label="Link direto da mídia" className="sd-field-input" />
      )}
    </div>
  );
}
