-- Pessoas da produtora: convite por link (válido 7 dias, uso único), respeitando o limite de pessoas do plano.
-- Quem convida e remove: dono ou admin. Freelancers (tabela people) não entram aqui: não são usuários.

create table public.org_invites (
  token uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  role public.member_role not null default 'member' check (role in ('admin', 'member')),
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  used_at timestamptz,
  used_by uuid references auth.users on delete set null
);
create index on public.org_invites (org_id);
alter table public.org_invites enable row level security;
-- só leitura pela API (admins da produtora); criar, usar e apagar passam pelas funções abaixo
create policy "admins veem convites" on public.org_invites for select to authenticated using (public.is_admin(org_id));
revoke all on public.org_invites from anon, authenticated;
grant select on public.org_invites to authenticated;

-- Limite de pessoas do plano atual da produtora.
create function public.org_seats(p_org uuid) returns int
language sql stable security definer set search_path = '' as $$
  select coalesce((select b.seats from public.subscriptions s join public.billing_plans b on b.id = s.plan_id where s.org_id = p_org), 1);
$$;
revoke execute on function public.org_seats(uuid) from public, anon;
grant execute on function public.org_seats(uuid) to authenticated;

create function public.create_invite(p_org uuid, p_role public.member_role) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_token uuid;
begin
  if not public.is_admin(p_org) then raise exception 'só o dono ou um admin convida pessoas'; end if;
  if p_role not in ('admin', 'member') then raise exception 'papel inválido'; end if;
  if (select count(*) from public.memberships where org_id = p_org) >= public.org_seats(p_org) then
    raise exception 'limite de pessoas do plano atingido';
  end if;
  insert into public.org_invites (org_id, role, created_by) values (p_org, p_role, (select auth.uid())) returning token into v_token;
  return v_token;
end $$;

create function public.revoke_invite(p_token uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.org_invites i where i.token = p_token and i.used_at is null and public.is_admin(i.org_id);
end $$;

-- Página pública do convite: só o nome da produtora e se ainda vale.
create function public.get_invite(p_token uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('org_name', o.name, 'org_logo', o.logo_url, 'role', i.role,
                            'valid', i.used_at is null and i.expires_at > now())
  from public.org_invites i join public.organizations o on o.id = i.org_id where i.token = p_token;
$$;

create function public.accept_invite(p_token uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare i public.org_invites%rowtype; v_user uuid := (select auth.uid());
begin
  if v_user is null then raise exception 'não autenticado'; end if;
  select * into i from public.org_invites where token = p_token for update;
  if i.token is null or i.used_at is not null or i.expires_at <= now() then raise exception 'convite inválido ou vencido'; end if;
  -- o app usa uma produtora por pessoa (a primeira): quem já tem uma não entra em outra
  if exists (select 1 from public.memberships where user_id = v_user) then raise exception 'você já faz parte de uma produtora'; end if;
  perform pg_advisory_xact_lock(hashtext(i.org_id::text)); -- dois aceites ao mesmo tempo não furam o limite
  if (select count(*) from public.memberships where org_id = i.org_id) >= public.org_seats(i.org_id) then
    raise exception 'limite de pessoas do plano atingido';
  end if;
  insert into public.memberships (org_id, user_id, role) values (i.org_id, v_user, i.role);
  update public.org_invites set used_at = now(), used_by = v_user where token = p_token;
  return i.org_id;
end $$;

-- Pessoas da produtora com e-mail e nome (auth.users não é exposto pela API).
create function public.org_members(p_org uuid) returns table (user_id uuid, email text, name text, role public.member_role, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select m.user_id, u.email::text, coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name'), m.role, m.created_at
    from public.memberships m join auth.users u on u.id = m.user_id
   where m.org_id = p_org and public.is_member(p_org)
   order by m.created_at;
$$;

-- Remove uma pessoa (dono/admin). O dono nunca sai; admin não remove outro admin; ninguém se remove por aqui.
create function public.remove_member(p_org uuid, p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_role public.member_role; v_mine public.member_role;
begin
  select role into v_mine from public.memberships where org_id = p_org and user_id = (select auth.uid());
  if v_mine is null or v_mine not in ('owner', 'admin') then raise exception 'só o dono ou um admin remove pessoas'; end if;
  if p_user = (select auth.uid()) then raise exception 'você não pode remover a si mesmo'; end if;
  select role into v_role from public.memberships where org_id = p_org and user_id = p_user;
  if v_role is null then return; end if;
  if v_role = 'owner' or (v_role = 'admin' and v_mine <> 'owner') then raise exception 'sem permissão para remover essa pessoa'; end if;
  delete from public.memberships where org_id = p_org and user_id = p_user;
end $$;

do $$
declare f text;
begin
  foreach f in array array['create_invite(uuid, public.member_role)', 'revoke_invite(uuid)', 'accept_invite(uuid)',
                           'org_members(uuid)', 'remove_member(uuid, uuid)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
revoke execute on function public.get_invite(uuid) from public;
grant execute on function public.get_invite(uuid) to anon, authenticated;
