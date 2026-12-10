-- Avisos no celular (Web Push): pagamento caiu, cliente aprovou, contato novo. Cada pessoa liga no próprio aparelho.
create table public.push_subscriptions (
  endpoint text primary key check (endpoint ~ '^https://'),
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
create index on public.push_subscriptions (user_id);
alter table public.push_subscriptions enable row level security;
create policy "cada um os seus" on public.push_subscriptions for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.push_subscriptions from anon, authenticated;
grant select, insert, update, delete on public.push_subscriptions to authenticated;

-- Aparelhos das pessoas da produtora, achada por: org (id), quote (token do orçamento),
-- review (token da revisão), contract (token do contrato) ou slug (portfólio). Só o servidor chama (segredo do cron).
create function public.push_targets(p_secret text, p_kind text, p_key text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_org uuid;
begin
  if not public.cron_ok('cobrancas', p_secret) then raise exception 'token inválido'; end if;
  v_org := case p_kind
    when 'org' then (select id from public.organizations where id::text = p_key)
    when 'quote' then (select org_id from public.quotes where public_token::text = p_key)
    when 'review' then (select org_id from public.deliverables where review_token::text = p_key)
    when 'contract' then (select org_id from public.contracts where public_token::text = p_key)
    when 'slug' then (select id from public.organizations where slug = p_key)
  end;
  return coalesce((select jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth))
                     from public.push_subscriptions s join public.memberships m on m.user_id = s.user_id
                    where m.org_id = v_org), '[]'::jsonb);
end $$;

-- Aparelho que o navegador desativou (404/410): sai da lista.
create function public.push_forget(p_secret text, p_endpoint text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.cron_ok('cobrancas', p_secret) then raise exception 'token inválido'; end if;
  delete from public.push_subscriptions where endpoint = p_endpoint;
end $$;

do $$
declare f text;
begin
  foreach f in array array['push_targets(text, text, text)', 'push_forget(text, text)'] loop
    execute format('revoke execute on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
end $$;
