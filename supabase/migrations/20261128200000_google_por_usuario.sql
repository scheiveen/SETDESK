-- Google Calendar passa a ser por usuário: cada pessoa conecta a própria conta e só ela enxerga o próprio token.
create table public.google_connections (
  user_id uuid primary key references auth.users on delete cascade,
  org_id uuid not null references public.organizations on delete cascade,
  refresh_token text not null,
  email text,
  synced_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.google_connections enable row level security;
create policy "cada um gerencia a própria conexão" on public.google_connections for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_member(org_id));
grant select, insert, update, delete on public.google_connections to authenticated;

alter table public.org_integrations
  drop column google_refresh_token,
  drop column google_calendar_id,
  drop column google_email,
  drop column google_synced_at;
