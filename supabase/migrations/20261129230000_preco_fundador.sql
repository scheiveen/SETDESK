-- Preço de fundador: produtora com alguém (pelo e-mail de login) que entrou na lista de espera.
create function public.org_is_founder(p_org uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_member(p_org) and exists (
    select 1 from public.memberships m join auth.users u on u.id = m.user_id
      join public.waitlist w on lower(w.email) = lower(u.email)
     where m.org_id = p_org);
$$;
revoke execute on function public.org_is_founder(uuid) from public, anon;
grant execute on function public.org_is_founder(uuid) to authenticated;
