-- Zernio (publicação em redes sociais): chave de API da produtora, só admins leem/alteram (RLS de org_integrations).
alter table public.org_integrations add column zernio_api_key text;
