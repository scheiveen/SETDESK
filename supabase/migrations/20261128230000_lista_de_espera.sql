-- Lista de espera da landing page e administradores da plataforma (quem vê os inscritos).
create table public.waitlist (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  company text,
  created_at timestamptz not null default now()
);
create unique index waitlist_email_unico on public.waitlist (lower(email));
alter table public.waitlist enable row level security; -- sem policies: só as funções abaixo leem/gravam

-- e-mails com acesso ao /admin (cadastrados por SQL, fora do git)
create table public.platform_admins (email text primary key);
alter table public.platform_admins enable row level security;

create function public.is_platform_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.platform_admins where email = lower(auth.jwt() ->> 'email'));
$$;

create function public.join_waitlist(p_name text, p_email text, p_company text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if length(trim(coalesce(p_name, ''))) < 2 then raise exception 'informe seu nome'; end if;
  if trim(coalesce(p_email, '')) !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'e-mail inválido'; end if;
  -- shortcut: limite simples contra spam (60 inscrições/hora no total); trocar por captcha se houver abuso
  if (select count(*) from public.waitlist where created_at > now() - interval '1 hour') >= 60 then
    raise exception 'muitas inscrições agora, tente mais tarde';
  end if;
  insert into public.waitlist (name, email, company)
  values (left(trim(p_name), 120), lower(left(trim(p_email), 200)), nullif(left(trim(coalesce(p_company, '')), 120), ''))
  on conflict (lower(email)) do nothing; -- inscrito de novo: não duplica nem revela que já existia
end $$;

create function public.list_waitlist() returns setof public.waitlist
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_platform_admin() then raise exception 'sem permissão'; end if;
  return query select * from public.waitlist order by created_at desc;
end $$;

revoke execute on function public.join_waitlist(text, text, text) from public;
grant execute on function public.join_waitlist(text, text, text) to anon, authenticated;
revoke execute on function public.list_waitlist() from public;
grant execute on function public.list_waitlist() to authenticated;
revoke execute on function public.is_platform_admin() from public;
grant execute on function public.is_platform_admin() to authenticated;
