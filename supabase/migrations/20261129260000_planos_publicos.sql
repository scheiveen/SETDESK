-- Preços dos planos para a página inicial. Fica FECHADA até o lançamento (não divulgamos preço antes):
-- no lançamento, rodar supabase/lancamento/abrir-precos.sql, que libera para visitantes (anon).
create function public.public_plans() returns table (id text, name text, seats int, price_month_cents int, price_year_cents int)
language sql stable security definer set search_path = '' as $$
  select id, name, seats, price_month_cents, price_year_cents from public.billing_plans where active order by position;
$$;
revoke execute on function public.public_plans() from public, anon;
grant execute on function public.public_plans() to authenticated;
