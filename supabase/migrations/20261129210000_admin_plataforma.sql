-- Área Admin do SETDESK (só administradores da plataforma): visão de todas as produtoras, assinaturas e usuários.
-- Funções security definer que conferem is_platform_admin() antes de ler qualquer coisa.

create function public.admin_orgs()
returns table (id uuid, name text, created_at timestamptz, people bigint, projects bigint, plan text, status public.subscription_status, cycle public.billing_cycle, trial_ends_at timestamptz, owner_email text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_platform_admin() then raise exception 'sem permissão'; end if;
  return query
    select o.id, o.name, o.created_at,
      (select count(*) from public.memberships m where m.org_id = o.id),
      (select count(*) from public.projects p where p.org_id = o.id),
      bp.name, s.status, s.cycle, s.trial_ends_at,
      (select u.email::text from public.memberships m join auth.users u on u.id = m.user_id where m.org_id = o.id and m.role = 'owner' limit 1)
    from public.organizations o
    left join public.subscriptions s on s.org_id = o.id
    left join public.billing_plans bp on bp.id = s.plan_id
    order by o.created_at desc;
end $$;

create function public.admin_users()
returns table (id uuid, email text, created_at timestamptz, last_sign_in_at timestamptz, provider text, orgs text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_platform_admin() then raise exception 'sem permissão'; end if;
  return query
    select u.id, u.email::text, u.created_at, u.last_sign_in_at, coalesce(u.raw_app_meta_data ->> 'provider', 'email'),
      (select string_agg(o.name, ', ' order by o.name) from public.memberships m join public.organizations o on o.id = m.org_id where m.user_id = u.id)
    from auth.users u
    order by u.created_at desc;
end $$;

revoke execute on function public.admin_orgs() from public, anon;
revoke execute on function public.admin_users() from public, anon;
grant execute on function public.admin_orgs() to authenticated;
grant execute on function public.admin_users() to authenticated;
