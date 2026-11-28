"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import VimeoPlayer from "@vimeo/player";
import { detectSource } from "@/lib/video";

export { detectSource };

export type PlayerHandle = {
  /** null quando o player não informa o tempo (Google Drive). */
  getTime: () => Promise<number | null>;
  getDuration: () => Promise<number | null>;
  seek: (seconds: number) => void;
  pause: () => void;
};

type YTPlayer = { getCurrentTime(): number; getDuration(): number; seekTo(s: number, allow: boolean): void; pauseVideo(): void };
type YTGlobal = { Player: new (el: HTMLElement, opts: object) => YTPlayer };
declare global {
  interface Window { YT?: YTGlobal; onYouTubeIframeAPIReady?: () => void }
}

let ytReady: Promise<YTGlobal> | undefined;
function loadYouTube(): Promise<YTGlobal> {
  ytReady ??= new Promise((resolve) => {
    if (window.YT?.Player) return resolve(window.YT);
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(s);
  });
  return ytReady;
}

export const VideoPlayer = forwardRef<PlayerHandle, { url: string; title: string }>(function VideoPlayer(
  { url, title },
  ref,
) {
  const source = detectSource(url);
  const mount = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const yt = useRef<YTPlayer | null>(null);
  const vimeo = useRef<VimeoPlayer | null>(null);
  const key = source.kind === "youtube" || source.kind === "drive" ? source.id : source.url;

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    if (source.kind === "youtube") {
      let cancelled = false;
      const target = document.createElement("div");
      el.appendChild(target);
      loadYouTube().then((YT) => {
        if (cancelled) return;
        yt.current = new YT.Player(target, {
          videoId: source.id,
          width: "100%",
          height: "100%",
          playerVars: { rel: 0 },
        });
      });
      return () => {
        cancelled = true;
        yt.current = null;
        el.innerHTML = "";
      };
    }
    if (source.kind === "vimeo") {
      const player = new VimeoPlayer(el, { url: source.url as `https://vimeo.com/${string}` });
      vimeo.current = player;
      return () => {
        vimeo.current = null;
        player.destroy().catch(() => {});
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- recria só quando o vídeo muda
  }, [source.kind, key]);

  useImperativeHandle(ref, () => ({
    getTime: async () => {
      if (video.current) return video.current.currentTime;
      if (yt.current?.getCurrentTime) return yt.current.getCurrentTime();
      if (vimeo.current) return vimeo.current.getCurrentTime();
      return null;
    },
    getDuration: async () => {
      if (video.current) return Number.isFinite(video.current.duration) ? video.current.duration : null;
      if (yt.current?.getDuration) return yt.current.getDuration() || null;
      if (vimeo.current) return vimeo.current.getDuration();
      return null;
    },
    seek: (s) => {
      if (video.current) video.current.currentTime = s;
      yt.current?.seekTo(s, true);
      vimeo.current?.setCurrentTime(s).catch(() => {});
    },
    pause: () => {
      video.current?.pause();
      yt.current?.pauseVideo();
      vimeo.current?.pause().catch(() => {});
    },
  }));

  const box = "aspect-video w-full bg-black [&_iframe]:h-full [&_iframe]:w-full";
  if (source.kind === "file") return <video ref={video} src={source.url} controls className={box} title={title} />;
  if (source.kind === "drive")
    return (
      <iframe
        src={`https://drive.google.com/file/d/${source.id}/preview`}
        className={box}
        allow="autoplay; fullscreen"
        title={title}
      />
    );
  return <div ref={mount} className={box} />;
});
