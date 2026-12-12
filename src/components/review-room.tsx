"use client";

import Link from "next/link";
import { BrandFrame, BrandLogo } from "@/components/public-shell";
import type { Brand } from "@/lib/accent";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeft, Check, MessageSquare } from "lucide-react";
import { VideoPlayer, detectSource, type PlayerHandle } from "@/components/video-player";
import { CopyLink } from "@/components/copy-link";
import { Avatar } from "@/components/ui";
import { formatTimecode, parseTimecode, timeAgo } from "@/lib/format";

export type ReviewComment = {
  id: string;
  author_name: string;
  timecode_seconds: number | null;
  body: string;
  resolved: boolean;
  from_client: boolean;
  created_at: string;
};
export type ReviewVersion = { id: string; number: number; video_url: string; notes: string | null; created_at: string; comments: ReviewComment[] };
export type Review = {
  deliverable: { title: string; approved_at: string | null; approved_by: string | null };
  project: { title: string; rounds_included: number };
  org_name: string;
  versions: ReviewVersion[];
};

type Result = { error?: string };
type Props = { review: Review } & (
  | {
      mode: "team";
      backHref: string;
      clientPath: string;
      onComment: (versionId: string, body: string, timecode: number | null) => Promise<Result>;
      onResolve: (commentId: string, resolved: boolean) => Promise<void>;
      newVersion: React.ReactNode;
    }
  | {
      mode: "client";
      brand?: Brand;
      onComment: (versionId: string, body: string, timecode: number | null, author: string) => Promise<Result>;
      onApprove: (name: string) => Promise<Result>;
    }
);

export function ReviewRoom(props: Props) {
  const { review, mode } = props;
  const { deliverable, project, versions } = review;
  const latest = versions.at(-1);
  const [versionId, setVersionId] = useState(latest?.id);
  const version = versions.find((v) => v.id === versionId) ?? latest;
  const approved = !!deliverable.approved_at;
  const canComment = !!version && version.id === latest?.id && !approved;

  const player = useRef<PlayerHandle>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const [now, setNow] = useState(0);
  const [duration, setDuration] = useState<number | null>(null);
  const [composing, setComposing] = useState(false);
  const [timecode, setTimecode] = useState("");
  const [body, setBody] = useState("");
  const [tab, setTab] = useState<"open" | "done">("open");
  const [activeId, setActiveId] = useState<string>();
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  useEffect(() => {
    if (nameInput.current) nameInput.current.value = localStorage.getItem("setdesk:nome") ?? "";
  }, []);

  // Tempo atual e duração vêm do player; com o comentário em edição o tempo fica congelado.
  useEffect(() => {
    const id = setInterval(async () => {
      const [t, d] = await Promise.all([player.current?.getTime(), player.current?.getDuration()]);
      if (t != null) setNow(t);
      if (d) setDuration(d);
    }, 500);
    return () => clearInterval(id);
  }, [versionId]);

  if (!version) {
    return (
      <Frame props={props}>
        <div className="grid flex-1 place-items-center p-10 text-center">
          <div className="flex flex-col items-center gap-4">
            <p className="title-3">Ainda não há versão para revisar.</p>
            {mode === "team" && props.newVersion}
          </div>
        </div>
      </Frame>
    );
  }

  const hasTime = detectSource(version.video_url).kind !== "drive";
  const comments = version.comments;
  const shown = comments.filter((c) => (tab === "open" ? !c.resolved : c.resolved));
  const round = version.number;

  function focusComposer() {
    if (composing) return;
    setComposing(true);
    player.current?.pause();
    if (hasTime && !timecode) setTimecode(formatTimecode(now));
  }

  function seek(c: ReviewComment) {
    setActiveId(c.id);
    if (c.timecode_seconds != null) player.current?.seek(c.timecode_seconds);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const seconds = timecode.trim() ? parseTimecode(timecode) : null;
    if (timecode.trim() && seconds === null) return setError("Tempo inválido. Use o formato 1:32.");
    const author = nameInput.current?.value.trim() ?? "";
    if (mode === "client") {
      if (!author) return setError("Informe seu nome.");
      localStorage.setItem("setdesk:nome", author);
    }
    start(async () => {
      const res =
        props.mode === "client"
          ? await props.onComment(version!.id, body, seconds, author)
          : await props.onComment(version!.id, body, seconds);
      setError(res.error);
      if (!res.error) {
        setBody("");
        setTimecode("");
        setComposing(false);
        setTab("open");
      }
    });
  }

  function approve() {
    if (props.mode !== "client") return;
    const name = nameInput.current?.value.trim() ?? "";
    if (!name) {
      nameInput.current?.focus();
      return setError("Informe seu nome para aprovar.");
    }
    localStorage.setItem("setdesk:nome", name);
    start(async () => setError((await props.onApprove(name)).error));
  }

  const roundLabel = approved
    ? `Aprovado por ${deliverable.approved_by} em ${new Date(deliverable.approved_at!).toLocaleDateString("pt-BR")}`
    : round > project.rounds_included
      ? `Rodada extra · v${round}`
      : `Rodada ${round} de ${project.rounds_included}`;

  return (
    <Frame
      props={props}
      subtitle={`${roundLabel} · enviado ${timeAgo(version.created_at)}`}
      right={
        <>
          {versions.length > 1 && (
            <div className="sd-seg" role="group" aria-label="Versão">
              {versions.map((v) => (
                <button key={v.id} onClick={() => setVersionId(v.id)} className={`sd-seg-btn ${v.id === version.id ? "is-on" : ""}`} aria-pressed={v.id === version.id}>
                  V{v.number}
                </button>
              ))}
            </div>
          )}
          {mode === "team" && <CopyLink path={props.clientPath} label="Copiar link do cliente" />}
          {mode === "client" && !approved && (
            <button onClick={approve} disabled={pending} className="sd-btn sd-btn-primary">
              <Check size={18} strokeWidth={2} /> Aprovar corte
            </button>
          )}
          {approved && <span className="sd-tag sd-tag-aprovado">Aprovado</span>}
        </>
      }
    >
      <div className={mode === "client" ? "mx-auto flex w-full max-w-4xl flex-col" : "grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_380px]"}>
        <div className="flex min-w-0 flex-col gap-4 p-6 lg:p-7">
          <div className="sd-frame sd-frame-sinal block p-4">
            <span className="sd-frame-c sd-frame-tl" /><span className="sd-frame-c sd-frame-tr" />
            <span className="sd-frame-c sd-frame-bl" /><span className="sd-frame-c sd-frame-br" />
            <VideoPlayer ref={player} url={version.video_url} title={`${deliverable.title} V${version.number}`} />
          </div>

          <div className="flex items-center gap-2 font-mono">
            <span className="timecode">{hasTime ? formatTimecode(now) : "--:--"}</span>
            <span className="text-ink-muted">/ {duration ? formatTimecode(duration) : "--:--"}</span>
            <span className="mono-sm ml-auto text-ink-muted">V{version.number}</span>
          </div>

          {duration ? (
            <div className="relative h-6" aria-label="Comentários na linha do tempo">
              <div className="absolute inset-x-0 top-3 h-1 bg-line" />
              <div className="absolute left-0 top-3 h-1 bg-sinal" style={{ width: `${Math.min(100, (now / duration) * 100)}%` }} />
              {comments.filter((c) => c.timecode_seconds != null).map((c) => (
                <button
                  key={c.id}
                  onClick={() => seek(c)}
                  title={`${formatTimecode(c.timecode_seconds!)} · ${c.body}`}
                  aria-label={`Ir para ${formatTimecode(c.timecode_seconds!)}`}
                  className={`absolute top-0 size-2.5 -translate-x-1/2 ${c.resolved ? "bg-line-strong" : "bg-sinal"}`}
                  style={{ left: `${Math.min(100, (c.timecode_seconds! / duration) * 100)}%` }}
                />
              ))}
            </div>
          ) : null}

          {version.notes && <p className="small border-l-2 border-sinal pl-3 text-ink-muted">{version.notes}</p>}
          {mode === "team" && !approved && props.newVersion}
        </div>

        <aside className={`flex min-h-0 flex-col border-line ${mode === "client" ? "border-t" : "border-l"}`}>
          <div className="px-5 pt-5">
            <h2 className="title-3">Comentários</h2>
            {mode === "client" && !approved && (
              <label className="sd-field mt-3 min-w-0">
                <span className="sd-field-label">Seu nome</span>
                <input ref={nameInput} name="author" maxLength={80} autoComplete="name" className="sd-field-input" />
              </label>
            )}
            <div className="sd-tabs mt-3" role="tablist">
              {(["open", "done"] as const).map((t) => (
                <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`sd-tab ${tab === t ? "is-on" : ""}`}>
                  {t === "open" ? "Abertos" : "Resolvidos"}
                  <span className="sd-tab-count">{comments.filter((c) => (t === "open" ? !c.resolved : c.resolved)).length}</span>
                </button>
              ))}
            </div>
          </div>

          <ul className={mode === "client" ? "" : "min-h-0 flex-1 overflow-y-auto"}>
            {shown.length === 0 && <li className="small p-5 text-ink-muted">{tab === "open" ? "Nenhum ajuste aberto." : "Nada resolvido ainda."}</li>}
            {shown.map((c) => (
              <li key={c.id} className={`sd-cmt ${activeId === c.id ? "is-active" : ""} ${c.resolved ? "is-resolved" : ""}`}>
                <Avatar name={c.author_name} size={28} />
                <div className="sd-cmt-body">
                  <div className="sd-cmt-head">
                    <span className="sd-cmt-author">{c.author_name}</span>
                    <span className="sd-cmt-role">{c.from_client ? "Cliente" : "Equipe"}</span>
                    <span className="sd-cmt-when">{timeAgo(c.created_at)}</span>
                  </div>
                  <p className="sd-cmt-text">
                    {c.timecode_seconds != null ? (
                      <button className="sd-cmt-tc" onClick={() => seek(c)}>{formatTimecode(c.timecode_seconds)}</button>
                    ) : (
                      <span className="sd-cmt-tc cursor-default">geral</span>
                    )}
                    {c.body}
                  </p>
                  {mode === "team" ? (
                    <button
                      onClick={() => start(() => props.onResolve(c.id, !c.resolved))}
                      className={`sd-cmt-done self-start ${c.resolved ? "" : "text-ink-muted! hover:text-ink!"}`}
                    >
                      <Check size={14} strokeWidth={2} /> {c.resolved ? "Resolvido" : "Marcar como resolvido"}
                    </button>
                  ) : (
                    c.resolved && <span className="sd-cmt-done"><Check size={14} strokeWidth={2} /> Resolvido</span>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {canComment ? (
            <form onSubmit={submit} className="flex flex-col gap-3 border-t border-line p-5">
              <label className="flex items-center gap-2 text-[13px] font-semibold">
                Comentar em
                <input
                  value={composing || timecode ? timecode : hasTime ? formatTimecode(now) : ""}
                  onChange={(e) => {
                    setComposing(true);
                    setTimecode(e.target.value);
                  }}
                  placeholder={hasTime ? "" : "1:32"}
                  aria-label="Tempo do comentário (vazio = geral)"
                  className="sd-cmt-tc w-20 cursor-text outline-none"
                />
                {!hasTime && <span className="font-normal text-ink-muted">digite o tempo</span>}
              </label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                onFocus={focusComposer}
                required
                maxLength={2000}
                rows={3}
                placeholder="Escreva o ajuste. O timecode vai junto."
                aria-label="Comentário"
                className="sd-field-input h-auto py-2"
              />
              {error && <p role="alert" className="small rounded-[var(--radius-xs)] bg-erro-soft px-3 py-2 text-erro-ink">{error}</p>}
              <button disabled={pending} className="sd-btn sd-btn-secondary self-end">
                <MessageSquare size={16} strokeWidth={1.75} /> Comentar
              </button>
            </form>
          ) : (
            <p className="small border-t border-line p-5 text-ink-muted">
              {approved ? "Este corte foi aprovado." : "Comentários só na versão mais recente."}
            </p>
          )}
        </aside>
      </div>
    </Frame>
  );
}

function Frame({ props, subtitle, right, children }: { props: Props; subtitle?: string; right?: React.ReactNode; children: React.ReactNode }) {
  const { review } = props;
  const client = props.mode === "client";
  const body = (
    <>
      {client && <div aria-hidden className="h-1.5 shrink-0 bg-sinal" />}
      <header className="flex flex-wrap items-center gap-4 border-b border-line px-6 py-4">
        {props.mode === "team" && (
          <Link href={props.backHref} aria-label="Voltar ao projeto" className="sd-btn sd-btn-ghost sd-btn-icon">
            <ArrowLeft size={20} strokeWidth={1.75} />
          </Link>
        )}
        {/* cliente vê a marca da produtora; a equipe, a do SETDESK */}
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
        {client ? <BrandLogo org={review.org_name} logo={props.brand?.logo} size={40} /> : <img src="/brand/setdesk-icone-app.svg" alt="" width={28} height={28} />}
        <div className="min-w-0 flex-1">
          <h1 className="body-strong truncate">
            {review.project.title} · {review.deliverable.title}
          </h1>
          <p className="small truncate text-ink-muted">{props.mode === "client" ? `${review.org_name}${subtitle ? ` · ${subtitle}` : ""}` : subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">{right}</div>
      </header>
      {children}
    </>
  );
  return client ? <BrandFrame brand={props.brand} className="flex min-h-screen flex-col">{body}</BrandFrame> : <div className="flex h-screen flex-col">{body}</div>;
}
