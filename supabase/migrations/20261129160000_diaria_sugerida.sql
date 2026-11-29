-- Valor de reposição e faixa de desgaste: base da diária sugerida (diária = reposição × taxa). A diária final continua editável.
alter table public.equipment
  add column replacement_cents bigint check (replacement_cents >= 0),
  add column rate_tier text check (rate_tier in ('alto_valor', 'padrao', 'desgaste'));
