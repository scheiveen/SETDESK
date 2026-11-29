"use server";

import { refresh } from "next/cache";
import { requireOrg } from "@/lib/org";
import { str } from "@/lib/form";
import { MEDIA_MAX, MEDIA_TYPES, presignMedia, zernio } from "@/lib/zernio";

type S = { error?: string; ok?: string };

// Publica (ou agenda) um post nas redes conectadas no Zernio da produtora.
export async function publishPost(_: S, f: FormData): Promise<S> {
  const { supabase, org } = await requireOrg();
  const { data } = await supabase.from("org_integrations").select("zernio_api_key").eq("org_id", org.id).maybeSingle();
  if (!data?.zernio_api_key) return { error: "Conecte o Zernio em Configurações → Integrações." };

  const content = str(f, "content");
  const media = str(f, "media_url");
  const when = str(f, "when");
  const platforms = f.getAll("account").map(String).map((v) => { const [platform, accountId] = v.split(":"); return { platform, accountId }; });
  if (!platforms.length) return { error: "Escolha pelo menos uma rede." };
  if (!content && !media) return { error: "Escreva um texto ou coloque uma mídia." };
  if (media && !/^https:\/\/\S+$/.test(media)) return { error: "O link da mídia precisa começar com https:// e apontar direto para o arquivo." };
  if (when && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(when)) return { error: "Data e hora inválidas." };

  try {
    await zernio(data.zernio_api_key, "/posts", {
      body: {
        content,
        platforms,
        ...(media ? { mediaItems: [{ url: media }] } : {}),
        ...(when ? { scheduledFor: `${when}:00`, timezone: "America/Sao_Paulo" } : { publishNow: true }),
      },
    });
  } catch (e) {
    return { error: (e as Error).message };
  }
  refresh();
  return { ok: when ? "Post agendado." : "Post publicado." };
}

async function zernioKey() {
  const { supabase, org } = await requireOrg();
  const { data } = await supabase.from("org_integrations").select("zernio_api_key").eq("org_id", org.id).maybeSingle();
  return data?.zernio_api_key ?? null;
}

function checkFile(name: string, type: string, size: number) {
  if (!MEDIA_TYPES.includes(type)) return "Formato não aceito. Use JPG, PNG, GIF, WebP, MP4, MOV ou WebM.";
  if (!(size > 0) || size > MEDIA_MAX) return "O arquivo pode ter até 5 GB.";
  if (!name.trim()) return "Arquivo sem nome.";
  return null;
}

// Endereço temporário para o navegador enviar o arquivo direto ao Zernio (a chave fica no servidor).
export async function getUploadUrl(name: string, type: string, size: number): Promise<{ error?: string; uploadUrl?: string; publicUrl?: string }> {
  const bad = checkFile(name, type, size);
  if (bad) return { error: bad };
  const key = await zernioKey();
  if (!key) return { error: "Conecte o Zernio em Configurações → Integrações." };
  try {
    return await presignMedia(key, name.slice(0, 120), type, size);
  } catch (e) {
    return { error: (e as Error).message };
  }
}

// Plano B quando o navegador não consegue enviar direto: o servidor repassa (até 3 MB, limite das server actions). Nada é gravado.
export async function uploadViaServer(f: FormData): Promise<{ error?: string; publicUrl?: string }> {
  const file = f.get("file");
  if (!(file instanceof File)) return { error: "Escolha um arquivo." };
  if (file.size > 3 * 1024 * 1024) return { error: "Não deu para enviar direto deste navegador. Para arquivos acima de 3 MB, use o campo de link." };
  const r = await getUploadUrl(file.name, file.type, file.size);
  if (!r.uploadUrl) return { error: r.error };
  const put = await fetch(r.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file, signal: AbortSignal.timeout(30_000) }).catch(() => null);
  return put?.ok ? { publicUrl: r.publicUrl } : { error: "Não foi possível enviar o arquivo ao Zernio." };
}
