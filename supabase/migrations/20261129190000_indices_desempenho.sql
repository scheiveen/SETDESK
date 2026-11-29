-- Desempenho (checklist item 26): índices para as chaves estrangeiras apontadas pelo verificador do Supabase.
-- org_id entra em toda regra de segurança (RLS); os pares (x_id, org_id) cobrem os joins entre tabelas.
-- Tabelas pequenas hoje: create index simples (sem concurrently, que não roda dentro de transação).
create index if not exists briefings_org_id_idx on public.briefings (org_id);
create index if not exists briefings_project_id_org_id_idx on public.briefings (project_id, org_id);
create index if not exists contracts_org_id_idx on public.contracts (org_id);
create index if not exists contracts_project_id_org_id_idx on public.contracts (project_id, org_id);
create index if not exists deliverable_versions_deliverable_id_org_id_idx on public.deliverable_versions (deliverable_id, org_id);
create index if not exists deliverable_versions_org_id_idx on public.deliverable_versions (org_id);
create index if not exists deliverables_org_id_idx on public.deliverables (org_id);
create index if not exists deliverables_project_id_org_id_idx on public.deliverables (project_id, org_id);
create index if not exists deliveries_org_id_idx on public.deliveries (org_id);
create index if not exists deliveries_project_id_org_id_idx on public.deliveries (project_id, org_id);
create index if not exists delivery_files_delivery_id_org_id_idx on public.delivery_files (delivery_id, org_id);
create index if not exists delivery_files_org_id_idx on public.delivery_files (org_id);
create index if not exists projects_client_id_idx on public.projects (client_id);
create index if not exists quote_items_org_id_idx on public.quote_items (org_id);
create index if not exists quote_items_quote_id_org_id_idx on public.quote_items (quote_id, org_id);
create index if not exists quotes_org_id_idx on public.quotes (org_id);
create index if not exists quotes_project_id_org_id_idx on public.quotes (project_id, org_id);
create index if not exists review_comments_org_id_idx on public.review_comments (org_id);
create index if not exists review_comments_version_id_org_id_idx on public.review_comments (version_id, org_id);
create index if not exists shoot_crew_org_id_idx on public.shoot_crew (org_id);
create index if not exists shoot_crew_person_id_org_id_idx on public.shoot_crew (person_id, org_id);
create index if not exists shoot_crew_shoot_day_id_org_id_idx on public.shoot_crew (shoot_day_id, org_id);
create index if not exists shoot_days_project_id_org_id_idx on public.shoot_days (project_id, org_id);
create index if not exists shoot_equipment_equipment_id_org_id_idx on public.shoot_equipment (equipment_id, org_id);
create index if not exists shoot_equipment_org_id_idx on public.shoot_equipment (org_id);
create index if not exists shoot_equipment_shoot_day_id_org_id_idx on public.shoot_equipment (shoot_day_id, org_id);
create index if not exists shoot_schedule_org_id_idx on public.shoot_schedule (org_id);
create index if not exists shoot_schedule_shoot_day_id_org_id_idx on public.shoot_schedule (shoot_day_id, org_id);
create index if not exists transactions_quote_id_idx on public.transactions (quote_id);

-- auth.uid() dentro de (select ...) é avaliado uma vez por consulta, não uma vez por linha.
alter policy "cada um gerencia a própria conexão" on public.google_connections
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
