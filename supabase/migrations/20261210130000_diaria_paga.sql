-- Diária do freelancer paga ou a pagar (o valor já entra no custo do projeto; aqui só a situação do pagamento).
alter table public.shoot_crew add column paid_at timestamptz;
