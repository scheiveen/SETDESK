-- Assinaturas do SETDESK (planos por faixa de pessoas, tudo incluso). Cobrança pelo Asaas entra depois:
-- os campos asaas_* já ficam prontos. Preços editáveis pelo administrador da plataforma (null = a definir).

create table public.billing_plans (
  id text primary key,
  name text not null,
  seats int not null check (seats > 0),
  price_month_cents int check (price_month_cents >= 0),
  price_year_cents int check (price_year_cents >= 0),
  position int not null default 0,
  active boolean not null default true
);
alter table public.billing_plans enable row level security;
create policy "todos leem os planos" on public.billing_plans for select to authenticated using (true);
create policy "admin da plataforma edita" on public.billing_plans for update to authenticated
  using (public.is_platform_admin()) with check (public.is_platform_admin());
grant select, update on public.billing_plans to authenticated;

insert into public.billing_plans (id, name, seats, position) values
  ('solo', 'Solo', 1, 1), ('produtora', 'Produtora', 3, 2), ('estudio', 'Estúdio', 10, 3);

create type public.subscription_status as enum ('teste', 'ativa', 'atrasada', 'cancelada');
create type public.billing_cycle as enum ('mensal', 'anual');

create table public.subscriptions (
  org_id uuid primary key references public.organizations on delete cascade,
  plan_id text not null references public.billing_plans default 'produtora',
  cycle public.billing_cycle not null default 'mensal',
  status public.subscription_status not null default 'teste',
  trial_ends_at timestamptz not null default now() + interval '14 days',
  current_period_end timestamptz,
  asaas_customer_id text,
  asaas_subscription_id text,
  updated_at timestamptz not null default now()
);
create index on public.subscriptions (plan_id);
alter table public.subscriptions enable row level security;
-- membros só leem; mudanças passam pelas funções abaixo (e, depois, pelo webhook do Asaas no servidor)
create policy "membros leem a assinatura" on public.subscriptions for select to authenticated using (public.is_member(org_id));
grant select on public.subscriptions to authenticated;

-- toda produtora nova começa no teste grátis de 14 dias
create function public.start_trial() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.subscriptions (org_id) values (new.id) on conflict do nothing;
  return new;
end $$;
create trigger organizations_start_trial after insert on public.organizations for each row execute function public.start_trial();
insert into public.subscriptions (org_id) select id from public.organizations on conflict do nothing;

-- dono/admin escolhe plano e ciclo (antes do Asaas: só registra a escolha)
create function public.choose_plan(p_plan text, p_cycle public.billing_cycle) returns void
language plpgsql security definer set search_path = '' as $$
declare v_org uuid; v_seats int; v_people int;
begin
  select m.org_id into v_org from public.memberships m join public.organizations o on o.id = m.org_id
   where m.user_id = (select auth.uid()) order by o.created_at limit 1;
  if v_org is null or not public.is_admin(v_org) then raise exception 'só o dono ou um admin muda o plano'; end if;
  select seats into v_seats from public.billing_plans where id = p_plan and active;
  if v_seats is null then raise exception 'plano inválido'; end if;
  select count(*) into v_people from public.memberships where org_id = v_org;
  if v_people > v_seats then raise exception 'a produtora tem % pessoas; esse plano permite %', v_people, v_seats; end if;
  update public.subscriptions set plan_id = p_plan, cycle = p_cycle, updated_at = now() where org_id = v_org;
end $$;
revoke execute on function public.choose_plan(text, public.billing_cycle) from public, anon;
grant execute on function public.choose_plan(text, public.billing_cycle) to authenticated;
