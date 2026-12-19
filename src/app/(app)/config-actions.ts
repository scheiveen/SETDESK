"use server";

import { refresh } from "next/cache";
import { requireOrg, updateUserMeta } from "@/lib/org";
import { asaas, ensureWebhook, type AsaasEnv } from "@/lib/asaas";
import { optPhone, optStr, str } from "@/lib/form";
import { revoke, syncGoogle } from "@/lib/google";
import { listAccounts } from "@/lib/zernio";
import { isHex } from "@/lib/accent";
import { parsePage } from "@/lib/public-page";
import { DEFAULT_DOCK, DEFAULT_SIDE, DOCK_SIZE, parseNav } from "@/lib/nav";

type S = { error?: string; ok?: string };
const ONLY_ADMIN = "Só o dono ou um admin da produtora altera esses dados.";

export async function saveProfile(_: S, f: FormData): Promise<S> {
  const { supabase, org } = await requireOrg();
  const name = str(f, "name");
  const slug = str(f, "slug").toLowerCase() || null;
  if (!name) return { error: "Informe o nome da produtora." };
  if (slug && !/^[a-z0-9](-?[a-z0-9])*$/.test(slug)) return { error: "Endereço: só letras minúsculas, números e hífen." };
  if (slug && (slug.length < 3 || slug.length > 40)) return { error: "Endereço: de 3 a 40 caracteres." };
  const { data, error } = await supabase.from("organizations").update({
    name, slug, bio: optStr(f, "bio"), city: optStr(f, "city"), whatsapp: optPhone(f, "whatsapp"),
    instagram: optStr(f, "instagram")?.replace(/^@/, "") ?? null, public_email: optStr(f, "public_email"),
  }).eq("id", org.id).select("id");
  if (error) return { error: error.code === "23505" ? "Esse endereço já está em uso." : "Não foi possível salvar." };
  if (!data.length) return { error: ONLY_ADMIN };
  refresh();
  return { ok: "Salvo." };
}

export async function saveBillingReminders(_: S, f: FormData): Promise<S> {
  const { supabase, org } = await requireOrg();
  const on = str(f, "billing_reminders") === "on";
  const { data, error } = await supabase.from("organizations").update({ billing_reminders: on }).eq("id", org.id).select("id");
  if (error) return { error: "Não foi possível salvar." };
  if (!data.length) return { error: ONLY_ADMIN };
  refresh();
  return { ok: on ? "Lembretes ligados." : "Lembretes desligados." };
}

export async function saveAsaas(_: S, f: FormData): Promise<S> {
  const { supabase, org, user } = await requireOrg();
  const env = str(f, "env") as AsaasEnv;
  if (env !== "sandbox" && env !== "production") return { error: "Ambiente inválido." };
  const key = str(f, "api_key");
  const { data: current } = await supabase.from("org_integrations").select("asaas_api_key").eq("org_id", org.id).maybeSingle();
  const apiKey = key || current?.asaas_api_key;
  if (!apiKey) return { error: "Cole a chave de API do Asaas." };
  try {
    await asaas(env, apiKey, "/customers?limit=1");
  } catch (e) {
    return { error: `A chave não funcionou no ambiente ${env === "sandbox" ? "de testes" : "de produção"}: ${(e as Error).message}` };
  }
  const { data: saved, error } = await supabase.from("org_integrations").upsert({ org_id: org.id, asaas_api_key: apiKey, asaas_env: env }).select("asaas_webhook_token").single();
  if (error) return { error: "Só o dono ou um admin pode configurar o Asaas." };
  let hook: "ok" | "sem-url" | "erro" = "erro";
  try {
    hook = await ensureWebhook(env, apiKey, org.id, saved.asaas_webhook_token, user.email ?? "");
  } catch { /* a cobrança funciona mesmo assim; só a baixa automática fica pendente */ }
  refresh();
  return { ok: hook === "ok" ? "Asaas conectado. A baixa automática já está ligada." : hook === "sem-url" ? "Asaas conectado. A baixa automática liga sozinha quando o app for publicado." : "Asaas conectado, mas não deu para ligar a baixa automática. Tente Atualizar de novo." };
}

export async function disconnectAsaas() {
  const { supabase, org } = await requireOrg();
  const { error } = await supabase.from("org_integrations").update({ asaas_api_key: null }).eq("org_id", org.id);
  if (error) throw new Error(error.message);
  refresh();
}

const AVATAR_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function saveAvatar(_: S, f: FormData): Promise<S> {
  const { supabase, user } = await requireOrg();
  const file = f.get("avatar");
  if (!(file instanceof File) || !file.size) return { error: "Escolha uma imagem." };
  const ext = AVATAR_TYPES[file.type];
  if (!ext) return { error: "Use JPG, PNG ou WebP." };
  if (file.size > 2 * 1024 * 1024) return { error: "A imagem pode ter até 2 MB." };
  const path = `${user.id}/avatar.${ext}`;
  const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true, contentType: file.type });
  if (error) return { error: "Não foi possível enviar a foto." };
  // ?v= força o navegador a buscar a foto nova no mesmo endereço
  const url = `${supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
  const { error: e2 } = await updateUserMeta(supabase, { avatar_url: url });
  if (e2) return { error: "Foto enviada, mas não foi possível salvar no perfil." };
  refresh();
  return { ok: "Foto atualizada." };
}

export async function removeAvatar() {
  const { supabase, user } = await requireOrg();
  await supabase.storage.from("avatars").remove(Object.values(AVATAR_TYPES).map((e) => `${user.id}/avatar.${e}`));
  await updateUserMeta(supabase, { avatar_url: null });
  refresh();
}

// Logo da produtora: fica na pasta de quem enviou (regra do bucket) e o endereço vai para a produtora.
export async function saveLogo(_: S, f: FormData): Promise<S> {
  const { supabase, user, org } = await requireOrg();
  const file = f.get("logo");
  if (!(file instanceof File) || !file.size) return { error: "Escolha uma imagem." };
  const ext = AVATAR_TYPES[file.type];
  if (!ext) return { error: "Use JPG, PNG ou WebP." };
  if (file.size > 2 * 1024 * 1024) return { error: "A imagem pode ter até 2 MB." };
  const docs = f.get("target") === "docs";
  const path = `${user.id}/org-${org.id}${docs ? "-docs" : ""}.${ext}`;
  const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true, contentType: file.type });
  if (error) return { error: "Não foi possível enviar o logo." };
  const url = `${supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
  const { data, error: e2 } = await supabase.from("organizations").update(docs ? { doc_logo_url: url } : { logo_url: url }).eq("id", org.id).select("id");
  if (e2) return { error: "Logo enviado, mas não foi possível salvar na produtora." };
  if (!data.length) return { error: ONLY_ADMIN };
  refresh();
  return { ok: "Logo atualizado." };
}

export async function removeLogo(f: FormData) {
  const { supabase, org } = await requireOrg();
  await supabase.from("organizations").update(f.get("target") === "docs" ? { doc_logo_url: null } : { logo_url: null }).eq("id", org.id);
  refresh();
}

export async function syncGoogleNow(): Promise<S> {
  const { supabase, org } = await requireOrg();
  try {
    const r = await syncGoogle(supabase, org.id);
    if (!r.ok) return { error: "Conecte o Google Calendar primeiro." };
    refresh();
    return { ok: r.count === 1 ? "1 evento sincronizado." : `${r.count} eventos sincronizados.` };
  } catch {
    return { error: "O Google recusou a sincronização. Desconecte e conecte de novo." };
  }
}

export async function disconnectGoogle() {
  const { supabase, user } = await requireOrg();
  const { data } = await supabase.from("google_connections").select("refresh_token").maybeSingle();
  if (data) await revoke(data.refresh_token);
  // os eventos já enviados (diárias e entregas) ficam na agenda da pessoa
  const { error } = await supabase.from("google_connections").delete().eq("user_id", user.id);
  if (error) throw new Error(error.message);
  refresh();
}

// Desconecta o Claude/ChatGPT: revoga o acesso e as sessões desse conector na conta da pessoa.
export async function disconnectAi(clientId: string) {
  const { supabase } = await requireOrg();
  const { error } = await supabase.auth.oauth.revokeGrant({ clientId });
  if (error) throw new Error("Não foi possível desconectar. Tente de novo.");
  refresh();
}

export async function saveZernio(_: S, f: FormData): Promise<S> {
  const { supabase, org } = await requireOrg();
  const key = str(f, "zernio_key");
  if (!/^sk_[0-9a-f]{64}$/i.test(key)) return { error: "A chave do Zernio começa com sk_ seguida de 64 letras e números." };
  let n: number;
  try {
    n = (await listAccounts(key)).length;
  } catch (e) {
    return { error: (e as Error).message };
  }
  const { error } = await supabase.from("org_integrations").upsert({ org_id: org.id, zernio_api_key: key });
  if (error) return { error: "Só o dono ou um admin pode conectar o Zernio." };
  refresh();
  return { ok: n ? `Zernio conectado com ${n === 1 ? "1 rede" : `${n} redes`}.` : "Zernio conectado. Conecte suas redes no painel do Zernio para elas aparecerem aqui." };
}

export async function disconnectZernio() {
  const { supabase, org } = await requireOrg();
  const { error } = await supabase.from("org_integrations").update({ zernio_api_key: null }).eq("org_id", org.id);
  if (error) throw new Error(error.message);
  refresh();
}

export async function saveAccent(_: S, f: FormData): Promise<S> {
  const { supabase } = await requireOrg();
  const pick = str(f, "accent");
  const hex = pick === "custom" ? str(f, "custom") : pick;
  if (!isHex(hex)) return { error: "Escolha uma cor." };
  const { error } = await updateUserMeta(supabase, { accent: hex.toUpperCase() });
  if (error) return { error: "Não foi possível salvar a cor." };
  refresh();
  return { ok: "Cor atualizada." };
}

// Marca nas páginas que o cliente da produtora abre (orçamento, contrato, briefing, entrega, revisão, portfólio).
export async function saveBrand(_: S, f: FormData): Promise<S> {
  const { supabase, org } = await requireOrg();
  const pick = str(f, "accent");
  const hex = pick === "custom" ? str(f, "custom") : pick;
  const theme = str(f, "theme"), bg = theme === "custom" ? str(f, "bg") : null;
  if (!isHex(hex) || (theme !== "ilha" && theme !== "papel" && !isHex(bg))) return { error: "Escolha a cor e o fundo." };
  const { data: cur } = await supabase.from("organizations").select("public_page").eq("id", org.id).single();
  const public_page = parsePage({ ...(cur?.public_page as object), bg });
  // com fundo personalizado o tema salvo não muda: é ele que volta se a produtora desistir da cor
  const { data, error } = await supabase.from("organizations").update({ brand_color: hex.toUpperCase(), ...(bg ? {} : { brand_theme: theme }), public_page }).eq("id", org.id).select("id");
  if (error || !data?.length) return { error: "Não foi possível salvar. Só o dono ou um admin da produtora muda a marca." };
  refresh();
  return { ok: "Marca atualizada. Os links que você já enviou mudam junto." };
}

// Textos, blocos livres e ordem das seções das páginas do cliente. Cada cartão da tela salva só a sua parte.
export async function savePublicPage(part: "quote" | "portfolio" | "other", _: S, f: FormData): Promise<S> {
  const { supabase, org } = await requireOrg();
  const { data: cur } = await supabase.from("organizations").select("public_page").eq("id", org.id).single();
  const old = parsePage(cur?.public_page);
  let order: unknown = [];
  try { order = JSON.parse(str(f, "order") || "[]"); } catch {}
  const blocks = (n: number) => Array.from({ length: n }, (_, i) => ({ title: str(f, `b${i}t`), text: str(f, `b${i}x`) }));
  const patch =
    part === "quote" ? { quote: f.has("reset") ? {} : { order, intro: str(f, "intro"), steps: str(f, "steps"), closing: str(f, "closing"), blocks: blocks(3) } }
    : part === "portfolio" ? { portfolio: f.has("reset") ? {} : { order, worksTitle: str(f, "worksTitle"), ctaTitle: str(f, "ctaTitle"), ctaText: str(f, "ctaText"), blocks: blocks(2) } }
    : { briefing: { intro: str(f, "briefing") }, contract: { intro: str(f, "contract") }, delivery: { intro: str(f, "delivery") }, footer: str(f, "footer") };
  const { data, error } = await supabase.from("organizations").update({ public_page: parsePage({ ...old, ...patch }) }).eq("id", org.id).select("id");
  if (error || !data?.length) return { error: "Não foi possível salvar. Só o dono ou um admin da produtora muda as páginas." };
  refresh();
  return { ok: f.has("reset") ? "Voltou ao padrão." : "Salvo. Os links que você já enviou mudam junto." };
}

// Dados legais e de pagamento: entram nos contratos e na página do orçamento.
export async function saveLegal(_: S, f: FormData): Promise<S> {
  const { supabase, org } = await requireOrg();
  const { data, error } = await supabase.from("organizations").update({
    legal_name: optStr(f, "legal_name"), document: optStr(f, "document"), address: optStr(f, "address"),
    legal_rep: optStr(f, "legal_rep"), legal_rep_document: optStr(f, "legal_rep_document"),
    pix_key: optStr(f, "pix_key"), bank_info: optStr(f, "bank_info"),
  }).eq("id", org.id).select("id");
  if (error) return { error: "Não foi possível salvar." };
  if (!data.length) return { error: ONLY_ADMIN };
  refresh();
  return { ok: "Salvo. Os próximos contratos já saem com esses dados." };
}

// Menu personalizado (Configurações → Menu): ordem/itens do desktop e os 4 atalhos do celular, por usuário.
export async function saveNav(_: S, f: FormData): Promise<S> {
  const { supabase, user } = await requireOrg();
  const current = parseNav(user.user_metadata?.nav);
  const read = (k: string) => { try { return JSON.parse(str(f, k) || "null"); } catch { return null; } };
  const reset = str(f, "reset");
  const side = reset === "side" ? DEFAULT_SIDE : read("side") ?? current.side;
  const dock = reset === "dock" ? DEFAULT_DOCK : read("dock") ?? current.dock;
  if (Array.isArray(dock) && dock.length !== DOCK_SIZE) return { error: `Escolha exatamente ${DOCK_SIZE} atalhos para a barra do celular.` };
  const { error } = await updateUserMeta(supabase, { nav: parseNav({ side, dock }) });
  if (error) return { error: "Não foi possível salvar o menu." };
  refresh();
  return { ok: reset ? "Voltou ao padrão." : "Menu salvo." };
}

// Avisos no celular: guarda (ou apaga) a inscrição Web Push deste aparelho para a pessoa logada.
export async function savePushSubscription(sub: { endpoint: string; keys?: { p256dh?: string; auth?: string } }): Promise<S> {
  const { supabase } = await requireOrg();
  const { endpoint, keys } = sub;
  if (!/^https:\/\//.test(endpoint) || !keys?.p256dh || !keys.auth || endpoint.length > 1000) return { error: "Inscrição inválida." };
  const { error } = await supabase.from("push_subscriptions").upsert({ endpoint, p256dh: keys.p256dh, auth: keys.auth });
  return error ? { error: "Não foi possível ligar os avisos neste aparelho." } : { ok: "Avisos ligados neste aparelho." };
}

export async function removePushSubscription(endpoint: string) {
  const { supabase } = await requireOrg();
  await supabase.from("push_subscriptions").delete().eq("endpoint", endpoint);
}
