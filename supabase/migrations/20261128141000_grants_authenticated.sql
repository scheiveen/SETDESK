-- O projeto não concede DML por padrão às roles da API. Só usuários logados acessam; o RLS filtra por organização.
grant select, update on public.organizations to authenticated;
grant select on public.memberships to authenticated;
grant select, insert, update, delete on
  public.clients, public.projects, public.quotes, public.quote_items,
  public.shoot_days, public.deliverables, public.review_comments, public.transactions
to authenticated;
