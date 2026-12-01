-- Varredura de segurança (01/12/2026).
-- 1) Três ligações ainda não amarravam a produtora: dava para uma produtora gravar uma cobrança no projeto de
--    outra (aparecia na página de entrega dela, com link de pagamento à escolha) ou um projeto com cliente de outra
--    (o nome vazava no orçamento público). Agora a FK inclui org_id, como nas outras tabelas.
--    ON DELETE SET NULL (coluna): apagar o projeto/orçamento/cliente limpa só o vínculo, nunca o org_id.
alter table public.projects drop constraint projects_client_id_fkey,
  add constraint projects_client_id_fkey foreign key (client_id, org_id) references public.clients (id, org_id) on delete set null (client_id);
alter table public.transactions drop constraint transactions_project_id_fkey,
  add constraint transactions_project_id_fkey foreign key (project_id, org_id) references public.projects (id, org_id) on delete set null (project_id);
alter table public.transactions drop constraint transactions_quote_id_fkey,
  add constraint transactions_quote_id_fkey foreign key (quote_id, org_id) references public.quotes (id, org_id) on delete set null (quote_id);

-- 2) TRUNCATE ignora o RLS. A API não expõe, mas ninguém de fora precisa dele (nem de TRIGGER/REFERENCES).
revoke truncate, trigger, references on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke truncate, trigger, references on tables from anon, authenticated;
