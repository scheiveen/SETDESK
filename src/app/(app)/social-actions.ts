"use server";

import { refresh } from "next/cache";
import { requireOrg } from "@/lib/org";
import { str } from "@/lib/form";
import { zernio } from "@/lib/zernio";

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
