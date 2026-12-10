-- Lembretes de cobrança: e-mail ao cliente 2 dias antes, no dia e 3 dias depois do vencimento de cada
-- parcela (sinal, saldo, parcelas) que não está paga. O disparo é a rota /api/cron/cobrancas (cron da Vercel).
-- A rota usa a chave pública e só lê/grava pelas funções abaixo, que conferem o segredo do cron
-- (guardado aqui só como hash sha256; o valor fica na variável CRON_SECRET da Vercel).

-- 1) Liga/desliga por produtora (ligado por padrão).
alter table public.organizations add column billing_reminders boolean not null default true;

-- 2) Segredos dos crons (hash). Ninguém pela API lê ou grava: só as funções security definer.
--    Para cadastrar: insert into public.cron_secrets (name, secret_hash)
--      values ('cobrancas', encode(sha256(convert_to('<CRON_SECRET>', 'UTF8')), 'hex'));
create table public.cron_secrets (
  name text primary key,
  secret_hash text not null
);
alter table public.cron_secrets enable row level security;
revoke all on public.cron_secrets from anon, authenticated;

-- 3) O que já foi enviado (um lembrete por parcela e etapa: nunca repete).
create table public.billing_reminders (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  transaction_id uuid not null references public.transactions on delete cascade,
  stage text not null check (stage in ('antes', 'no_dia', 'depois')),
  channel text not null default 'email',
  sent_to text,
  status text not null default 'enviando' check (status in ('enviando', 'enviado', 'falhou')),
  error text,
  attempts int not null default 1,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  unique (transaction_id, stage)
);
create index on public.billing_reminders (org_id);
alter table public.billing_reminders enable row level security;
create policy "membros veem" on public.billing_reminders for select to authenticated using (public.is_member(org_id));
revoke all on public.billing_reminders from anon, authenticated;
grant select on public.billing_reminders to authenticated;

create function public.cron_ok(p_name text, p_secret text) returns boolean
language sql stable security definer set search_path = '' as $$
  select length(coalesce(p_secret, '')) >= 16 and exists (
    select 1 from public.cron_secrets
     where name = p_name and secret_hash = encode(sha256(convert_to(p_secret, 'UTF8')), 'hex'));
$$;

-- Parcelas em aberto com vencimento na janela, de produtoras com lembrete ligado, e as etapas já enviadas.
create function public.billing_reminder_candidates(p_secret text, p_from date, p_to date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.cron_ok('cobrancas', p_secret) then raise exception 'token inválido'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', t.id, 'description', t.description, 'amount_cents', t.amount_cents, 'due_date', t.due_date,
      'status', t.status, 'invoice_url', t.invoice_url, 'created_at', t.created_at,
      'project_title', p.title, 'client_name', c.name, 'client_email', c.email,
      'org_name', o.name, 'org_email', o.public_email, 'org_whatsapp', o.whatsapp, 'pix_key', o.pix_key,
      'sent', coalesce((select jsonb_agg(r.stage) from public.billing_reminders r
                         where r.transaction_id = t.id and r.status <> 'falhou'), '[]'::jsonb)
    ) order by t.due_date)
      from public.transactions t
      join public.projects p on p.id = t.project_id
      join public.organizations o on o.id = t.org_id
      left join public.clients c on c.id = p.client_id
     where t.kind = 'receita' and t.status in ('pendente', 'atrasado')
       and t.due_date between p_from and p_to
       and o.billing_reminders and p.stage <> 'cancelado'
  ), '[]'::jsonb);
end $$;

-- Reserva o envio (evita duplicar se duas execuções correrem juntas). Falhou antes? tenta de novo, até 3 vezes.
create function public.billing_reminder_claim(p_secret text, p_transaction uuid, p_stage text, p_to text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_org uuid; v_id uuid;
begin
  if not public.cron_ok('cobrancas', p_secret) then raise exception 'token inválido'; end if;
  select org_id into v_org from public.transactions
   where id = p_transaction and kind = 'receita' and status in ('pendente', 'atrasado');
  if v_org is null then return false; end if;
  insert into public.billing_reminders as r (org_id, transaction_id, stage, sent_to)
  values (v_org, p_transaction, p_stage, left(p_to, 200))
  on conflict (transaction_id, stage) do update
     set status = 'enviando', attempts = r.attempts + 1, error = null, sent_to = excluded.sent_to
   where r.status = 'falhou' and r.attempts < 3
  returning r.id into v_id;
  return v_id is not null;
end $$;

create function public.billing_reminder_done(p_secret text, p_transaction uuid, p_stage text, p_error text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.cron_ok('cobrancas', p_secret) then raise exception 'token inválido'; end if;
  update public.billing_reminders
     set status = case when p_error is null then 'enviado' else 'falhou' end,
         error = left(p_error, 500), sent_at = case when p_error is null then now() end
   where transaction_id = p_transaction and stage = p_stage and status = 'enviando';
end $$;

revoke execute on function public.cron_ok(text, text) from public, anon, authenticated;
do $$
declare f text;
begin
  foreach f in array array['billing_reminder_candidates(text, date, date)', 'billing_reminder_claim(text, uuid, text, text)',
                           'billing_reminder_done(text, uuid, text, text)'] loop
    execute format('revoke execute on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
end $$;
