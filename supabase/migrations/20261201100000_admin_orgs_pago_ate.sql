-- admin_orgs passa a devolver até quando a assinatura está paga (current_period_end), para o "pago até" no admin e em Clientes.
-- Mudar o retorno exige recriar a função (e refazer as permissões).
drop function public.admin_orgs();
create function public.admin_orgs()
returns table (id uuid, name text, created_at timestamptz, people bigint, projects bigint, plan text, status public.subscription_status, cycle public.billing_cycle, trial_ends_at timestamptz, owner_email text, current_period_end timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_platform_admin() then raise exception 'sem permissão'; end if;
  return query
    select o.id, o.name, o.created_at,
      (select count(*) from public.memberships m where m.org_id = o.id),
      (select count(*) from public.projects p where p.org_id = o.id),
      bp.name, s.status, s.cycle, s.trial_ends_at,
      (select u.email::text from public.memberships m join auth.users u on u.id = m.user_id where m.org_id = o.id and m.role = 'owner' limit 1),
      s.current_period_end
    from public.organizations o
    left join public.subscriptions s on s.org_id = o.id
    left join public.billing_plans bp on bp.id = s.plan_id
    order by o.created_at desc;
end $$;
revoke execute on function public.admin_orgs() from public, anon;
grant execute on function public.admin_orgs() to authenticated;
