-- Formas de pagamento personalizadas da produtora.
-- parts: [{label, pct, due}] — due = dias após a aprovação (0 = na aprovação) ou null = na data de entrega do projeto.
create table public.payment_plans (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  name text not null check (length(trim(name)) between 1 and 80),
  parts jsonb not null check (jsonb_typeof(parts) = 'array' and jsonb_array_length(parts) between 1 and 12),
  created_at timestamptz not null default now()
);
create index on public.payment_plans (org_id);
alter table public.payment_plans enable row level security;
create policy "membros acessam" on public.payment_plans for all to authenticated
  using (public.is_member(org_id)) with check (public.is_member(org_id));
grant select, insert, update, delete on public.payment_plans to authenticated;

-- O orçamento guarda uma cópia da forma escolhida: editar ou apagar a forma não muda orçamentos já feitos.
alter table public.quotes add column custom_plan jsonb;

CREATE OR REPLACE FUNCTION public.approve_quote(p_token uuid, p_name text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  q public.quotes%rowtype;
  v_total bigint;
  v_due date;
  v_parts int[];
  v_labels text[];
  v_dates date[];
  i int;
  v_sum bigint := 0;
  v_amount bigint;
begin
  if length(trim(coalesce(p_name, ''))) = 0 then raise exception 'informe seu nome'; end if;
  select * into q from public.quotes where public_token = p_token for update;
  if q.id is null or q.status <> 'enviado' then raise exception 'orçamento indisponível para aprovação'; end if;
  if q.valid_until is not null and q.valid_until < current_date then raise exception 'orçamento vencido'; end if;

  v_total := public.quote_total(q.id);
  select coalesce(due_date, current_date + 30) into v_due from public.projects where id = q.project_id;

  if q.custom_plan is not null then
    -- forma personalizada: cópia gravada no orçamento (due = dias após a aprovação; null = na entrega)
    select array_agg((p->>'pct')::int order by n), array_agg(p->>'label' order by n),
           array_agg(case when p->>'due' is null then v_due else current_date + (p->>'due')::int end order by n)
      into v_parts, v_labels, v_dates
      from jsonb_array_elements(q.custom_plan->'parts') with ordinality as t(p, n);
  else
    case q.payment_plan
      when 'avista' then v_parts := array[100]; v_labels := array['Pagamento único']; v_dates := array[current_date];
      when '50_50' then v_parts := array[50, 50]; v_labels := array['Sinal 50%', 'Saldo 50%']; v_dates := array[current_date, v_due];
      when '30_70' then v_parts := array[30, 70]; v_labels := array['Sinal 30%', 'Saldo 70%']; v_dates := array[current_date, v_due];
      when '3x' then v_parts := array[34, 33, 33]; v_labels := array['Parcela 1/3', 'Parcela 2/3', 'Parcela 3/3'];
                     v_dates := array[current_date, current_date + 30, current_date + 60];
    end case;
  end if;

  update public.quotes set status = 'aprovado', approved_at = now(), approved_by = left(trim(p_name), 80) where id = q.id;

  for i in 1 .. array_length(v_parts, 1) loop
    -- a última parcela absorve o arredondamento
    v_amount := case when i = array_length(v_parts, 1) then v_total - v_sum else (v_total * v_parts[i]) / 100 end;
    v_sum := v_sum + v_amount;
    if v_amount > 0 then
      insert into public.transactions (org_id, project_id, quote_id, kind, description, amount_cents, due_date, status)
      values (q.org_id, q.project_id, q.id, 'receita', v_labels[i], v_amount, v_dates[i], 'pendente');
    end if;
  end loop;

  update public.projects set stage = 'pre_producao' where id = q.project_id and stage = 'orcamento';
end $function$;

CREATE OR REPLACE FUNCTION public.get_quote(p_token uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select jsonb_build_object(
    'id', q.id, 'status', q.status, 'valid_until', q.valid_until, 'discount_cents', q.discount_cents,
    'payment_plan', q.payment_plan, 'custom_plan', q.custom_plan, 'notes', q.notes, 'approved_at', q.approved_at, 'approved_by', q.approved_by,
    'total_cents', public.quote_total(q.id),
    'project', jsonb_build_object('title', p.title, 'due_date', p.due_date, 'rounds', p.review_rounds_included, 'extra_round_cents', p.extra_round_price_cents),
    'client', (select name from public.clients c where c.id = p.client_id),
    'org', jsonb_build_object('name', o.name, 'logo', coalesce(o.doc_logo_url, o.logo_url), 'city', o.city, 'email', o.public_email, 'whatsapp', o.whatsapp, 'bio', o.bio, 'instagram', o.instagram, 'slug', o.slug),
    'items', coalesce((select jsonb_agg(jsonb_build_object('description', i.description, 'quantity', i.quantity, 'unit_price_cents', i.unit_price_cents) order by i.position, i.id)
                       from public.quote_items i where i.quote_id = q.id), '[]'::jsonb)
  )
  from public.quotes q join public.projects p on p.id = q.project_id join public.organizations o on o.id = q.org_id
  where q.public_token = p_token and q.status <> 'rascunho';
$function$;
