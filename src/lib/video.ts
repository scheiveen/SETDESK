// Identifica onde o vídeo está hospedado a partir do link (servidor e cliente).
type Source =
  | { kind: "youtube"; id: string }
  | { kind: "vimeo"; url: string }
  | { kind: "drive"; id: string }
  | { kind: "file"; url: string };

export function detectSource(url: string): Source {
  const u = new URL(url);
  const host = u.hostname.replace(/^www\.|^m\./, "");
  if (host === "youtu.be") return { kind: "youtube", id: u.pathname.slice(1) };
  if (host === "youtube.com") {
    const id = u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1];
    if (id) return { kind: "youtube", id };
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") return { kind: "vimeo", url };
  if (host === "drive.google.com") {
    const id = u.pathname.match(/\/file\/d\/([^/]+)/)?.[1] ?? u.searchParams.get("id");
    if (id) return { kind: "drive", id };
  }
  return { kind: "file", url };
}

