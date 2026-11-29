-- Página de teste do Asaas (sandbox): o admin da plataforma zera a assinatura de uma produtora para testar de novo.
create function public.admin_reset_subscription(p_org uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_platform_admin() then raise exception 'sem permissão'; end if;
  update public.subscriptions set status = 'teste', asaas_customer_id = null, asaas_subscription_id = null,
    pay_url = null, current_period_end = null, updated_at = now() where org_id = p_org;
end $$;
revoke execute on function public.admin_reset_subscription(uuid) from public, anon;
grant execute on function public.admin_reset_subscription(uuid) to authenticated;
