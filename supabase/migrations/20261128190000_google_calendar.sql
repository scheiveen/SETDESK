-- Google Calendar via OAuth: a produtora conecta uma conta; o SETDESK cria uma agenda própria e sincroniza diárias e entregas.
alter table public.org_integrations
  add column google_refresh_token text,
  add column google_calendar_id text,
  add column google_email text,
  add column google_synced_at timestamptz;
