-- A conexão Google pode nascer no login com Google, antes de a pessoa ter produtora: org_id sai.
drop policy "cada um gerencia a própria conexão" on public.google_connections;
alter table public.google_connections drop column org_id;
create policy "cada um gerencia a própria conexão" on public.google_connections for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
