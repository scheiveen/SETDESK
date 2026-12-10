-- Aviso ao cliente antes de o link de entrega expirar: 1 e-mail, de 3 a 1 dia antes (se o cron falhar num dia,
-- sai no seguinte). Só entregas com arquivos liberados (não vencidas, sem pagamento pendente bloqueando).
-- Mesmo cron e mesmo segredo dos lembretes de cobrança (/api/cron/cobrancas).
alter table public.deliveries add column expiry_warned_at timestamptz;

create function public.delivery_expiry_candidates(p_secret text, p_from date, p_to date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.cron_ok('cobrancas', p_secret) then raise exception 'token inválido'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', d.id, 'title', d.title, 'token', d.public_token, 'expires_at', d.expires_at,
      'project_title', p.title, 'client_name', c.name, 'client_email', c.email,
      'org_name', o.name, 'org_email', o.public_email, 'org_whatsapp', o.whatsapp
    ) order by d.expires_at)
      from public.deliveries d
      join public.projects p on p.id = d.project_id
      join public.organizations o on o.id = d.org_id
      left join public.clients c on c.id = p.client_id
     where d.expires_at between p_from and p_to and d.expiry_warned_at is null
       and exists (select 1 from public.delivery_files f where f.delivery_id = d.id)
       and not (d.require_payment and exists (select 1 from public.transactions t where t.project_id = d.project_id
                and t.kind = 'receita' and t.status in ('pendente', 'atrasado')))
  ), '[]'::jsonb);
end $$;

-- p_claim true: reserva o envio (false se outra execução já reservou). false: libera de novo (envio falhou).
create function public.delivery_expiry_claim(p_secret text, p_delivery uuid, p_claim boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not public.cron_ok('cobrancas', p_secret) then raise exception 'token inválido'; end if;
  if p_claim then
    update public.deliveries set expiry_warned_at = now() where id = p_delivery and expiry_warned_at is null;
  else
    update public.deliveries set expiry_warned_at = null where id = p_delivery;
  end if;
  return found;
end $$;

do $$
declare f text;
begin
  foreach f in array array['delivery_expiry_candidates(text, date, date)', 'delivery_expiry_claim(text, uuid, boolean)'] loop
    execute format('revoke execute on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
end $$;
