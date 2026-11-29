-- Cobrança das assinaturas do SETDESK pela conta Asaas da PLATAFORMA (não a da produtora).
-- O servidor cria cliente + assinatura no Asaas e grava os ids aqui; o webhook atualiza a situação.

alter table public.subscriptions add column pay_url text;

-- segredo do webhook da plataforma: ninguém lê pela API, só as funções abaixo
create table public.platform_secrets (name text primary key, value text not null);
alter table public.platform_secrets enable row level security;
revoke all on public.platform_secrets from public, anon, authenticated;
insert into public.platform_secrets values ('asaas_webhook_token', gen_random_uuid()::text);

-- token para o servidor registrar o webhook no Asaas (só o admin da plataforma)
create function public.platform_asaas_token() returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_platform_admin() then raise exception 'sem permissão'; end if;
  return (select value from public.platform_secrets where name = 'asaas_webhook_token');
end $$;
revoke execute on function public.platform_asaas_token() from public, anon;
grant execute on function public.platform_asaas_token() to authenticated;

-- depois de criar/atualizar no Asaas, o servidor (com a sessão do dono/admin) grava os ids
create function public.link_asaas_subscription(p_customer text, p_subscription text, p_pay_url text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_org uuid;
begin
  select m.org_id into v_org from public.memberships m join public.organizations o on o.id = m.org_id
   where m.user_id = (select auth.uid()) order by o.created_at limit 1;
  if v_org is null or not public.is_admin(v_org) then raise exception 'só o dono ou um admin muda o plano'; end if;
  update public.subscriptions set asaas_customer_id = p_customer, asaas_subscription_id = p_subscription,
    pay_url = coalesce(nullif(p_pay_url, ''), pay_url), updated_at = now() where org_id = v_org;
end $$;
revoke execute on function public.link_asaas_subscription(text, text, text) from public, anon;
grant execute on function public.link_asaas_subscription(text, text, text) to authenticated;

-- webhook da plataforma. A org vem do externalReference e precisa bater com a assinatura gravada,
-- então gravar o id de outra produtora não dá efeito nenhum. Idempotente (Asaas entrega "at least once").
create function public.platform_asaas_webhook(p_token text, p_org uuid, p_subscription text, p_event text, p_due date, p_pay_url text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_cycle public.billing_cycle;
begin
  if p_token is distinct from (select value from public.platform_secrets where name = 'asaas_webhook_token') then
    raise exception 'token inválido';
  end if;
  select cycle into v_cycle from public.subscriptions where org_id = p_org and asaas_subscription_id = p_subscription;
  if not found then return; end if;
  if p_event in ('PAYMENT_RECEIVED', 'PAYMENT_CONFIRMED', 'PAYMENT_RECEIVED_IN_CASH') then
    update public.subscriptions set status = 'ativa', updated_at = now(),
      current_period_end = greatest(coalesce(current_period_end, now()), (p_due + case v_cycle when 'anual' then interval '1 year' else interval '1 month' end)::timestamptz)
     where org_id = p_org;
  elsif p_event = 'PAYMENT_CREATED' then
    update public.subscriptions set pay_url = coalesce(nullif(p_pay_url, ''), pay_url), updated_at = now() where org_id = p_org;
  elsif p_event = 'PAYMENT_OVERDUE' then
    update public.subscriptions set status = 'atrasada', pay_url = coalesce(nullif(p_pay_url, ''), pay_url), updated_at = now() where org_id = p_org and status <> 'cancelada';
  elsif p_event in ('SUBSCRIPTION_DELETED', 'SUBSCRIPTION_INACTIVATED') then
    update public.subscriptions set status = 'cancelada', updated_at = now() where org_id = p_org;
  end if;
end $$;
revoke execute on function public.platform_asaas_webhook(text, uuid, text, text, date, text) from public;
grant execute on function public.platform_asaas_webhook(text, uuid, text, text, date, text) to anon, authenticated;
