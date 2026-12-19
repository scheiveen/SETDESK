-- Correções da auditoria de 19/12/2026. Aplicar ANTES de publicar o código que acompanha
-- (choose_plan e link_asaas_subscription mudam de assinatura).

-- 1) Plano e ciclo só mudam pelo servidor. Antes, o dono chamava choose_plan direto pela API:
--    o banco liberava o plano maior (e o ciclo anual) enquanto o Asaas seguia cobrando o menor.
--    Agora as duas funções exigem o segredo do servidor (o mesmo CRON_SECRET, conferido por cron_ok).
drop function public.choose_plan(text, public.billing_cycle);
create function public.choose_plan(p_plan text, p_cycle public.billing_cycle, p_secret text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_org uuid; v_seats int; v_people int;
begin
  if not public.cron_ok('cobrancas', p_secret) then raise exception 'token inválido'; end if;
  select m.org_id into v_org from public.memberships m join public.organizations o on o.id = m.org_id
   where m.user_id = (select auth.uid()) order by o.created_at limit 1;
  if v_org is null or not public.is_admin(v_org) then raise exception 'só o dono ou um admin muda o plano'; end if;
  select seats into v_seats from public.billing_plans where id = p_plan and active;
  if v_seats is null then raise exception 'plano inválido'; end if;
  select count(*) into v_people from public.memberships where org_id = v_org;
  if v_people > v_seats then raise exception 'a produtora tem % pessoas; esse plano permite %', v_people, v_seats; end if;
  update public.subscriptions set plan_id = p_plan, cycle = p_cycle, updated_at = now() where org_id = v_org;
end $$;
revoke execute on function public.choose_plan(text, public.billing_cycle, text) from public, anon;
grant execute on function public.choose_plan(text, public.billing_cycle, text) to authenticated;

drop function public.link_asaas_subscription(text, text, text);
create function public.link_asaas_subscription(p_customer text, p_subscription text, p_pay_url text, p_secret text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_org uuid;
begin
  if not public.cron_ok('cobrancas', p_secret) then raise exception 'token inválido'; end if;
  select m.org_id into v_org from public.memberships m join public.organizations o on o.id = m.org_id
   where m.user_id = (select auth.uid()) order by o.created_at limit 1;
  if v_org is null or not public.is_admin(v_org) then raise exception 'só o dono ou um admin muda o plano'; end if;
  update public.subscriptions set asaas_customer_id = p_customer, asaas_subscription_id = p_subscription,
    pay_url = coalesce(nullif(p_pay_url, ''), pay_url), updated_at = now() where org_id = v_org;
end $$;
revoke execute on function public.link_asaas_subscription(text, text, text, text) from public, anon;
grant execute on function public.link_asaas_subscription(text, text, text, text) to authenticated;

-- 2) Lembretes: a rota passa a receber a produtora e a assinatura de cada parcela, para pular produtoras
--    bloqueadas e limitar os e-mails por produtora (conta de teste não vira disparador de spam).
-- 8) Reserva presa em "enviando" há mais de 1 hora (a função caiu no meio) deixa de contar como enviada.
create or replace function public.billing_reminder_candidates(p_secret text, p_from date, p_to date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.cron_ok('cobrancas', p_secret) then raise exception 'token inválido'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', t.id, 'org_id', t.org_id, 'description', t.description, 'amount_cents', t.amount_cents, 'due_date', t.due_date,
      'status', t.status, 'invoice_url', t.invoice_url, 'created_at', t.created_at,
      'project_title', p.title, 'client_name', c.name, 'client_email', c.email,
      'org_name', o.name, 'org_email', o.public_email, 'org_whatsapp', o.whatsapp, 'pix_key', o.pix_key,
      'sub', (select jsonb_build_object('status', s.status, 'trial_ends_at', s.trial_ends_at, 'current_period_end', s.current_period_end)
                from public.subscriptions s where s.org_id = t.org_id),
      'sent', coalesce((select jsonb_agg(r.stage) from public.billing_reminders r
                         where r.transaction_id = t.id and r.status <> 'falhou'
                           and not (r.status = 'enviando' and r.created_at < now() - interval '1 hour')), '[]'::jsonb)
    ) order by t.due_date)
      from public.transactions t
      join public.projects p on p.id = t.project_id
      join public.organizations o on o.id = t.org_id
      left join public.clients c on c.id = p.client_id
     where t.kind = 'receita' and t.status in ('pendente', 'atrasado')
       and t.due_date between p_from and p_to
       and o.billing_reminders and p.stage <> 'cancelado'
  ), '[]'::jsonb);
end $$;

create or replace function public.billing_reminder_claim(p_secret text, p_transaction uuid, p_stage text, p_to text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_org uuid; v_id uuid;
begin
  if not public.cron_ok('cobrancas', p_secret) then raise exception 'token inválido'; end if;
  select org_id into v_org from public.transactions
   where id = p_transaction and kind = 'receita' and status in ('pendente', 'atrasado');
  if v_org is null then return false; end if;
  insert into public.billing_reminders as r (org_id, transaction_id, stage, sent_to)
  values (v_org, p_transaction, p_stage, left(p_to, 200))
  on conflict (transaction_id, stage) do update
     -- created_at marca a reserva atual: é ele que diz se um "enviando" ficou preso
     set status = 'enviando', attempts = r.attempts + 1, error = null, sent_to = excluded.sent_to, created_at = now()
   where (r.status = 'falhou' or (r.status = 'enviando' and r.created_at < now() - interval '1 hour')) and r.attempts < 3
  returning r.id into v_id;
  return v_id is not null;
end $$;

create or replace function public.delivery_expiry_candidates(p_secret text, p_from date, p_to date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.cron_ok('cobrancas', p_secret) then raise exception 'token inválido'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', d.id, 'org_id', d.org_id, 'title', d.title, 'token', d.public_token, 'expires_at', d.expires_at,
      'project_title', p.title, 'client_name', c.name, 'client_email', c.email,
      'org_name', o.name, 'org_email', o.public_email, 'org_whatsapp', o.whatsapp
    ) order by d.expires_at)
      from public.deliveries d
      join public.projects p on p.id = d.project_id
      join public.organizations o on o.id = d.org_id
      left join public.clients c on c.id = p.client_id
     where d.expires_at between p_from and p_to and d.expiry_warned_at is null
       and exists (select 1 from public.delivery_files f where f.delivery_id = d.id)
       and not (d.require_payment and exists (select 1 from public.transactions t where t.project_id = d.project_id
                and t.kind = 'receita' and t.status in ('pendente', 'atrasado')))
  ), '[]'::jsonb);
end $$;

-- 3) Dados da produtora (nome, chave Pix, dados bancários, marca): só dono ou admin altera.
--    Antes qualquer pessoa da equipe trocava a chave Pix que vai no orçamento, no contrato e no lembrete.
alter policy "membros editam a org" on public.organizations
  using (public.is_admin(id)) with check (public.is_admin(id));

-- 6) Registro de assinatura e de aprovação: só as funções do link do cliente gravam.
--    Pela API, a equipe só mexe nas colunas de edição, e nunca num contrato assinado ou orçamento aprovado.
revoke insert, update on public.contracts, public.quotes, public.deliverables from authenticated;
grant insert (org_id, project_id, title, body) on public.contracts to authenticated;
grant update (title, body, sent_at) on public.contracts to authenticated;
grant insert (org_id, project_id, notes) on public.quotes to authenticated;
grant update (status, sent_at, discount_cents, payment_plan, custom_plan, valid_until, notes) on public.quotes to authenticated;
grant insert (org_id, project_id, title) on public.deliverables to authenticated;
grant update (title) on public.deliverables to authenticated;

create policy "contrato assinado não muda" on public.contracts as restrictive for update to authenticated
  using (signed_at is null);
create policy "contrato assinado não some" on public.contracts as restrictive for delete to authenticated
  using (signed_at is null);
create policy "orçamento aprovado não muda" on public.quotes as restrictive for update to authenticated
  using (status <> 'aprovado') with check (status <> 'aprovado');

-- 9) Forma de pagamento: percentuais inteiros, positivos, somando 100 (mesma regra de parsePlanParts).
--    Sem isso, partes 80 + 80 gravadas pela API geravam 160% de cobrança na aprovação.
create function public.plan_parts_ok(p jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p) = 'array' then
    coalesce((select sum((e->>'pct')::int) = 100 and bool_and((e->>'pct')::int > 0) from jsonb_array_elements(p) e), false)
  else false end;
$$;
grant execute on function public.plan_parts_ok(jsonb) to authenticated;
alter table public.payment_plans add constraint payment_plans_parts_100 check (public.plan_parts_ok(parts));
alter table public.quotes add constraint quotes_custom_plan_100 check (custom_plan is null or public.plan_parts_ok(custom_plan->'parts'));

-- 11) Assinatura bloqueada também não grava pela API (antes só as telas bloqueavam).
--     Espelha isBlocked em src/lib/billing.ts: mudar um exige mudar o outro.
create function public.org_active(p_org uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_platform_admin() or not exists (
    select 1 from public.subscriptions s where s.org_id = p_org and (
      s.status = 'cancelada'
      or (s.status = 'teste' and s.trial_ends_at < now())
      or (s.status = 'atrasada' and coalesce(s.current_period_end, s.trial_ends_at) + interval '7 days' < now())
      or (s.status = 'ativa' and s.current_period_end + interval '7 days' < now())));
$$;
revoke execute on function public.org_active(uuid) from public, anon;
grant execute on function public.org_active(uuid) to authenticated;

do $$
declare t text;
begin
  for t in select tablename from pg_policies where schemaname = 'public' and policyname = 'membros acessam' loop
    execute format('create policy "assinatura ativa: cria" on public.%I as restrictive for insert to authenticated with check (public.org_active(org_id))', t);
    execute format('create policy "assinatura ativa: edita" on public.%I as restrictive for update to authenticated using (public.org_active(org_id))', t);
    execute format('create policy "assinatura ativa: apaga" on public.%I as restrictive for delete to authenticated using (public.org_active(org_id))', t);
  end loop;
end $$;
