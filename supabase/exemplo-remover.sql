-- Remove só os dados criados por exemplo.sql (marca '[exemplo]', e-mail @exemplo.com ou nome exato do catálogo/portfólio).
-- O perfil da produtora (slug, bio…) preenchido pelo exemplo não é desfeito.
do $$
declare mk constant text := '[exemplo]';
begin
  -- transações dos projetos de exemplo (a FK é "set null", então apagamos antes)
  delete from public.transactions where project_id in (select id from public.projects where notes = mk);
  delete from public.transactions where project_id is null and description = 'Assinatura Adobe Creative Cloud' and amount_cents = 29000;
  delete from public.projects where notes = mk;             -- cascata: orçamentos, contratos, briefings, diárias, revisões, entregas
  delete from public.clients where notes = mk;
  delete from public.people where notes = mk;
  delete from public.equipment where notes = mk;
  delete from public.catalog_items where name in ('Diária de captação', 'Meia diária de captação', 'Edição', 'Color grading', 'Motion graphics',
    'Drone', 'Trilha licenciada', 'Legendas', 'Deslocamento');
  delete from public.portfolio_items where title in ('Clipe — Maré', 'Lançamento App Tô Lá', 'Feira do Bixiga (trailer)');
  delete from public.leads where email like '%@exemplo.com';
end $$;
