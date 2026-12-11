import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { summarize } from "@/lib/finance";
import { formatBRL, parseBRL } from "@/lib/format";
import { addDays, todaySP } from "@/lib/dates";
import { syncLater } from "@/lib/google";

// Ferramentas do conector MCP (Claude, ChatGPT). Tudo roda com o token da própria pessoa: o RLS limita à produtora dela.
// Sem apagar, cancelar cobrança ou enviar nada ao cliente: isso fica só dentro do SETDESK.

type Supa = SupabaseClient<Database>;
export type Ctx = { supabase: Supa; orgId: string; origin: string };
type Args = Record<string, unknown>;

export class ToolError extends Error {}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STAGES = ["orcamento", "pre_producao", "captacao", "edicao", "revisao", "entrega", "pago", "cancelado"] as const;
const KINDS = ["video", "foto", "video_foto"] as const;

function text(a: Args, k: string, { required = false, max = 200 } = {}) {
  const v = a[k];
  if (v === undefined || v === null || v === "") {
    if (required) throw new ToolError(`Falta o campo "${k}".`);
    return null;
  }
  if (typeof v !== "string" || v.trim().length > max) throw new ToolError(`"${k}" precisa ser um texto de até ${max} caracteres.`);
  return v.trim() || null;
}
function pick<T extends string>(a: Args, k: string, options: readonly T[]) {
  const v = text(a, k);
  if (v !== null && !options.includes(v as T)) throw new ToolError(`"${k}" precisa ser um destes: ${options.join(", ")}.`);
  return v as T | null;
}
function date(a: Args, k: string, required = false) {
  const v = text(a, k, { required });
  if (v !== null && (!DATE.test(v) || Number.isNaN(Date.parse(v)))) throw new ToolError(`"${k}" precisa ser uma data AAAA-MM-DD.`);
  return v;
}
function id(a: Args, k: string) {
  const v = text(a, k, { required: true })!;
  if (!UUID.test(v)) throw new ToolError(`"${k}" precisa ser o id que veio de outra ferramenta.`);
  return v;
}
function check(error: { message: string } | null) {
  if (error) throw new ToolError(`O SETDESK recusou: ${error.message}`);
}
const like = (s: string) => `%${s.replace(/[%_\\]/g, "\\$&")}%`;

const str = (description: string) => ({ type: "string", description });
const RO = { readOnlyHint: true, openWorldHint: false };
const WRITE = { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false };

export const TOOLS = [
  {
    name: "listar_projetos",
    title: "Listar projetos",
    description: "Projetos da produtora (os 50 mais recentes) com cliente, etapa, prazo e margem (receita menos custos de equipe, equipamento e despesas). Valores em reais.",
    inputSchema: { type: "object", properties: { etapa: { type: "string", enum: STAGES, description: "Filtra por etapa." }, busca: str("Parte do título do projeto.") } },
    annotations: RO,
  },
  {
    name: "ver_projeto",
    title: "Ver projeto",
    description: "Detalhes de um projeto: cliente, etapa, diárias com equipe, orçamentos, lançamentos financeiros e margem.",
    inputSchema: { type: "object", properties: { projeto_id: str("id do projeto (de listar_projetos).") }, required: ["projeto_id"] },
    annotations: RO,
  },
  {
    name: "listar_clientes",
    title: "Listar clientes",
    description: "Clientes da produtora (até 50), com contato.",
    inputSchema: { type: "object", properties: { busca: str("Parte do nome ou da empresa.") } },
    annotations: RO,
  },
  {
    name: "cobrancas_em_aberto",
    title: "Cobranças em aberto",
    description: "Receitas ainda não recebidas (pendentes e vencidas), com vencimento, projeto e cliente. Vencidas primeiro.",
    inputSchema: { type: "object", properties: {} },
    annotations: RO,
  },
  {
    name: "agenda",
    title: "Agenda",
    description: "Diárias de gravação e prazos de entrega num período. Sem datas: de hoje até 14 dias à frente.",
    inputSchema: { type: "object", properties: { de: str("Data inicial AAAA-MM-DD."), ate: str("Data final AAAA-MM-DD (até 92 dias depois da inicial).") } },
    annotations: RO,
  },
  {
    name: "diarias_a_pagar",
    title: "Diárias a pagar",
    description: "Diárias de equipe já feitas (até hoje) e ainda não pagas, com pessoa, valor, data e projeto.",
    inputSchema: { type: "object", properties: {} },
    annotations: RO,
  },
  {
    name: "criar_cliente",
    title: "Criar cliente",
    description: "Cadastra um cliente na produtora.",
    inputSchema: { type: "object", properties: { nome: str("Nome do cliente."), empresa: str("Empresa."), email: str("E-mail."), telefone: str("Telefone com DDD.") }, required: ["nome"] },
    annotations: WRITE,
  },
  {
    name: "criar_projeto",
    title: "Criar projeto",
    description: "Cria um projeto. Se o cliente informado não existir, ele é cadastrado com esse nome.",
    inputSchema: {
      type: "object",
      properties: {
        titulo: str("Título do projeto."),
        tipo: { type: "string", enum: KINDS, description: "video, foto ou video_foto." },
        cliente: str("Nome do cliente."),
        prazo: str("Prazo de entrega AAAA-MM-DD."),
        etapa: { type: "string", enum: STAGES, description: "Etapa inicial (padrão: orcamento)." },
      },
      required: ["titulo", "tipo"],
    },
    annotations: WRITE,
  },
  {
    name: "criar_diaria",
    title: "Criar diária",
    description: "Marca uma diária de gravação num projeto. A equipe é escalada depois, dentro do SETDESK.",
    inputSchema: {
      type: "object",
      properties: { projeto_id: str("id do projeto."), data: str("Data AAAA-MM-DD."), titulo: str("Ex.: Gravação na fábrica."), chamada: str("Horário de chamada HH:MM."), fim: str("Horário de fim HH:MM."), local: str("Endereço ou local.") },
      required: ["projeto_id", "data"],
    },
    annotations: WRITE,
  },
  {
    name: "criar_orcamento",
    title: "Criar orçamento em rascunho",
    description: "Cria um orçamento em rascunho no projeto, com itens. Ele não é enviado ao cliente: a produtora revisa e envia pelo SETDESK.",
    inputSchema: {
      type: "object",
      properties: {
        projeto_id: str("id do projeto."),
        itens: {
          type: "array",
          minItems: 1,
          maxItems: 50,
          items: { type: "object", properties: { descricao: str("Descrição do item."), quantidade: { type: "number", description: "Quantidade (padrão 1)." }, valor: { type: "number", description: "Valor unitário em reais, ex.: 1500.5." } }, required: ["descricao", "valor"] },
        },
        observacoes: str("Observações do orçamento."),
      },
      required: ["projeto_id", "itens"],
    },
    annotations: WRITE,
  },
] as const;

type Name = (typeof TOOLS)[number]["name"];

export async function callTool(name: string, a: Args, ctx: Ctx): Promise<unknown> {
  const { supabase: db, orgId, origin } = ctx;
  const today = todaySP();
  switch (name as Name) {
    case "listar_projetos": {
      let q = db
        .from("projects")
        .select("id, title, kind, stage, due_date, clients(name), transactions(kind, status, amount_cents), shoot_days(shoot_crew(rate_cents), shoot_equipment(cost_cents))")
        .order("created_at", { ascending: false })
        .limit(50);
      const etapa = pick(a, "etapa", STAGES);
      const busca = text(a, "busca");
      if (etapa) q = q.eq("stage", etapa);
      if (busca) q = q.ilike("title", like(busca));
      const { data, error } = await q;
      check(error);
      return (data ?? []).map((p) => {
        const m = summarize(p.transactions, p.shoot_days.flatMap((d) => d.shoot_crew), p.shoot_days.flatMap((d) => d.shoot_equipment));
        return { id: p.id, titulo: p.title, tipo: p.kind, etapa: p.stage, prazo: p.due_date, cliente: p.clients?.name ?? null, receita: formatBRL(m.receita), custos: formatBRL(m.custos), margem: formatBRL(m.margem), margem_pct: m.margemPct, link: `${origin}/projetos/${p.id}` };
      });
    }
    case "ver_projeto": {
      const { data: p, error } = await db
        .from("projects")
        .select("id, title, kind, stage, due_date, notes, review_rounds_included, clients(name, email, phone), quotes(id, status, created_at, discount_cents, quote_items(description, quantity, unit_price_cents)), transactions(description, kind, status, amount_cents, due_date, paid_at, category), shoot_days(date, title, call_time, location, shoot_crew(role, rate_cents, paid_at, people(name)), shoot_equipment(cost_cents))")
        .eq("id", id(a, "projeto_id"))
        .maybeSingle();
      check(error);
      if (!p) throw new ToolError("Projeto não encontrado.");
      const m = summarize(p.transactions, p.shoot_days.flatMap((d) => d.shoot_crew), p.shoot_days.flatMap((d) => d.shoot_equipment));
      return {
        id: p.id, titulo: p.title, tipo: p.kind, etapa: p.stage, prazo: p.due_date, observacoes: p.notes, rodadas_de_revisao: p.review_rounds_included, cliente: p.clients,
        financeiro: { receita: formatBRL(m.receita), recebido: formatBRL(m.recebido), a_receber: formatBRL(m.pendente), vencido: formatBRL(m.atrasado), custos: formatBRL(m.custos), margem: formatBRL(m.margem), margem_pct: m.margemPct },
        diarias: p.shoot_days.map((d) => ({ data: d.date, titulo: d.title, chamada: d.call_time, local: d.location, equipe: d.shoot_crew.map((c) => ({ nome: c.people?.name, funcao: c.role, diaria: formatBRL(c.rate_cents), pago: !!c.paid_at })) })),
        orcamentos: p.quotes.map((q) => ({ status: q.status, criado_em: q.created_at.slice(0, 10), total: formatBRL(q.quote_items.reduce((s, i) => s + Math.round(i.quantity * i.unit_price_cents), 0) - q.discount_cents), itens: q.quote_items.map((i) => `${i.quantity} × ${i.description} (${formatBRL(i.unit_price_cents)})`) })),
        lancamentos: p.transactions.map((t) => ({ descricao: t.description, tipo: t.kind, status: t.status, valor: formatBRL(t.amount_cents), vencimento: t.due_date, pago_em: t.paid_at?.slice(0, 10) ?? null, categoria: t.category })),
        link: `${origin}/projetos/${p.id}`,
      };
    }
    case "listar_clientes": {
      let q = db.from("clients").select("id, name, company, email, phone").order("name").limit(50);
      const busca = text(a, "busca");
      if (busca) q = q.or(`name.ilike.${JSON.stringify(like(busca))},company.ilike.${JSON.stringify(like(busca))}`);
      const { data, error } = await q;
      check(error);
      return (data ?? []).map((c) => ({ id: c.id, nome: c.name, empresa: c.company, email: c.email, telefone: c.phone }));
    }
    case "cobrancas_em_aberto": {
      const { data, error } = await db
        .from("transactions")
        .select("description, amount_cents, status, due_date, invoice_url, projects(title, clients(name))")
        .eq("kind", "receita")
        .in("status", ["pendente", "atrasado"])
        .order("due_date", { ascending: true, nullsFirst: false })
        .limit(100);
      check(error);
      const rows = (data ?? []).map((t) => ({ descricao: t.description, valor: formatBRL(t.amount_cents), vencimento: t.due_date, vencida: t.status === "atrasado" || (!!t.due_date && t.due_date < today), projeto: t.projects?.title ?? null, cliente: t.projects?.clients?.name ?? null, link_de_pagamento: t.invoice_url }));
      return rows.sort((x, y) => Number(y.vencida) - Number(x.vencida));
    }
    case "agenda": {
      const de = date(a, "de") ?? today;
      const ate = date(a, "ate") ?? addDays(de, 14);
      if (ate < de || ate > addDays(de, 92)) throw new ToolError('"ate" precisa ficar entre "de" e 92 dias depois.');
      const [days, dues] = await Promise.all([
        db.from("shoot_days").select("date, title, call_time, wrap_time, location, projects(id, title), shoot_crew(role, people(name))").gte("date", de).lte("date", ate).order("date"),
        db.from("projects").select("id, title, due_date, stage").gte("due_date", de).lte("due_date", ate).not("stage", "in", "(pago,cancelado)").order("due_date"),
      ]);
      check(days.error ?? dues.error);
      return {
        periodo: { de, ate },
        diarias: (days.data ?? []).map((d) => ({ data: d.date, titulo: d.title, chamada: d.call_time, fim: d.wrap_time, local: d.location, projeto: d.projects?.title, projeto_id: d.projects?.id, equipe: d.shoot_crew.map((c) => [c.people?.name, c.role].filter(Boolean).join(" · ")) })),
        prazos_de_entrega: (dues.data ?? []).map((p) => ({ data: p.due_date, projeto: p.title, projeto_id: p.id, etapa: p.stage })),
      };
    }
    case "diarias_a_pagar": {
      const { data, error } = await db
        .from("shoot_crew")
        .select("rate_cents, role, people(name), shoot_days!inner(date, projects(title))")
        .is("paid_at", null)
        .lte("shoot_days.date", today)
        .limit(200);
      check(error);
      const rows = (data ?? []).sort((x, y) => x.shoot_days.date.localeCompare(y.shoot_days.date));
      return {
        total: formatBRL(rows.reduce((s, c) => s + c.rate_cents, 0)),
        diarias: rows.map((c) => ({ pessoa: c.people?.name, funcao: c.role, valor: formatBRL(c.rate_cents), data: c.shoot_days.date, projeto: c.shoot_days.projects?.title })),
      };
    }
    case "criar_cliente": {
      const { data, error } = await db
        .from("clients")
        .insert({ org_id: orgId, name: text(a, "nome", { required: true })!, company: text(a, "empresa"), email: text(a, "email"), phone: text(a, "telefone", { max: 30 }) })
        .select("id, name")
        .single();
      check(error);
      return { criado: true, id: data!.id, nome: data!.name, link: `${origin}/clientes/${data!.id}` };
    }
    case "criar_projeto": {
      const title = text(a, "titulo", { required: true })!;
      const kind = pick(a, "tipo", KINDS);
      if (!kind) throw new ToolError('Falta o campo "tipo".');
      const due = date(a, "prazo");
      const stage = pick(a, "etapa", STAGES) ?? "orcamento";
      const clientName = text(a, "cliente");
      let client_id: string | null = null;
      if (clientName) {
        const { data: found } = await db.from("clients").select("id").ilike("name", clientName.replace(/[%_\\]/g, "\\$&")).limit(1).maybeSingle();
        client_id = found?.id ?? null;
        if (!client_id) {
          const { data: created, error } = await db.from("clients").insert({ org_id: orgId, name: clientName }).select("id").single();
          check(error);
          client_id = created!.id;
        }
      }
      const { data, error } = await db.from("projects").insert({ org_id: orgId, title, kind, stage, due_date: due, client_id }).select("id").single();
      check(error);
      if (due) syncLater(db, orgId);
      return { criado: true, id: data!.id, cliente_id: client_id, link: `${origin}/projetos/${data!.id}` };
    }
    case "criar_diaria": {
      const time = (k: string) => {
        const v = text(a, k, { max: 5 });
        if (v !== null && !/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) throw new ToolError(`"${k}" precisa ser um horário HH:MM.`);
        return v;
      };
      const { data, error } = await db
        .from("shoot_days")
        .insert({ org_id: orgId, project_id: id(a, "projeto_id"), date: date(a, "data", true)!, title: text(a, "titulo"), call_time: time("chamada"), wrap_time: time("fim"), location: text(a, "local", { max: 300 }) })
        .select("id")
        .single();
      check(error);
      syncLater(db, orgId);
      return { criada: true, id: data!.id, link: `${origin}/diarias/${data!.id}` };
    }
    case "criar_orcamento": {
      const projectId = id(a, "projeto_id");
      const raw = a.itens;
      if (!Array.isArray(raw) || raw.length < 1 || raw.length > 50) throw new ToolError('"itens" precisa ser uma lista de 1 a 50 itens.');
      const items = raw.map((it: Args, i) => {
        const description = text(it ?? {}, "descricao", { required: true, max: 300 })!;
        const quantity = it.quantidade === undefined ? 1 : Number(it.quantidade);
        const price = typeof it.valor === "number" ? Math.round(it.valor * 100) : parseBRL(String(it.valor ?? ""));
        if (!(quantity > 0) || quantity > 10_000) throw new ToolError(`Item ${i + 1}: quantidade inválida.`);
        if (price === null || !(price >= 0) || price > 1e11) throw new ToolError(`Item ${i + 1}: valor inválido.`);
        return { description, quantity, unit_price_cents: price, position: i };
      });
      const { data: quote, error } = await db.from("quotes").insert({ org_id: orgId, project_id: projectId, notes: text(a, "observacoes", { max: 2000 }) }).select("id").single();
      check(error);
      const ins = await db.from("quote_items").insert(items.map((it) => ({ ...it, org_id: orgId, quote_id: quote!.id })));
      if (ins.error) {
        await db.from("quotes").delete().eq("id", quote!.id); // não deixa orçamento vazio para trás
        check(ins.error);
      }
      const total = items.reduce((s, it) => s + Math.round(it.quantity * it.unit_price_cents), 0);
      return { criado: true, status: "rascunho", total: formatBRL(total), link: `${origin}/projetos/${projectId}/orcamento`, aviso: "Revise e envie ao cliente pelo SETDESK." };
    }
    default:
      throw new ToolError(`Ferramenta desconhecida: ${name}`);
  }
}
