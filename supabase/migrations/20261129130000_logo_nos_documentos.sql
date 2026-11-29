-- Logo opcional só para os documentos públicos (portfólio, orçamento, contrato, briefing, entrega).
-- Sem ele, os documentos usam o mesmo logo do menu.
alter table public.organizations add column doc_logo_url text;

CREATE OR REPLACE FUNCTION public.get_briefing(p_token uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select jsonb_build_object('answers', b.answers, 'submitted_at', b.submitted_at, 'org_name', o.name, 'org_logo', coalesce(o.doc_logo_url, o.logo_url), 'project_title', p.title)
  from public.briefings b join public.organizations o on o.id = b.org_id join public.projects p on p.id = b.project_id
  where b.public_token = p_token;
$function$;

CREATE OR REPLACE FUNCTION public.get_contract(p_token uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select jsonb_build_object('title', c.title, 'body', c.body, 'signed_at', c.signed_at, 'signed_by_name', c.signed_by_name,
                            'signed_body_hash', c.signed_body_hash, 'org_name', o.name, 'org_logo', coalesce(o.doc_logo_url, o.logo_url), 'project_title', p.title)
  from public.contracts c join public.organizations o on o.id = c.org_id join public.projects p on p.id = c.project_id
  where c.public_token = p_token and c.sent_at is not null;
$function$;

CREATE OR REPLACE FUNCTION public.get_delivery(p_token uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare d public.deliveries%rowtype; v_pending bigint; v_expired boolean; v_locked boolean;
begin
  select * into d from public.deliveries where public_token = p_token;
  if d.id is null then return null; end if;
  select coalesce(sum(amount_cents), 0) into v_pending from public.transactions
   where project_id = d.project_id and kind = 'receita' and status in ('pendente', 'atrasado');
  v_expired := d.expires_at is not null and d.expires_at < current_date;
  v_locked := v_expired or (d.require_payment and v_pending > 0);
  return jsonb_build_object(
    'title', d.title, 'message', d.message, 'expires_at', d.expires_at, 'expired', v_expired,
    'locked', v_locked, 'pending_cents', case when d.require_payment then v_pending else 0 end,
    'org_name', (select name from public.organizations where id = d.org_id),
    'org_logo', (select coalesce(o.doc_logo_url, o.logo_url) from public.organizations o where o.id = d.org_id),
    'project_title', (select title from public.projects where id = d.project_id),
    'invoices', case when d.require_payment then coalesce((select jsonb_agg(jsonb_build_object('description', t.description, 'amount_cents', t.amount_cents, 'invoice_url', t.invoice_url))
                  from public.transactions t where t.project_id = d.project_id and t.kind = 'receita' and t.status in ('pendente', 'atrasado')), '[]'::jsonb) else '[]'::jsonb end,
    'files', case when v_locked then '[]'::jsonb else coalesce((select jsonb_agg(jsonb_build_object('label', f.label, 'url', f.url) order by f.position, f.label)
                  from public.delivery_files f where f.delivery_id = d.id), '[]'::jsonb) end,
    'file_count', (select count(*) from public.delivery_files f where f.delivery_id = d.id)
  );
end $function$;

CREATE OR REPLACE FUNCTION public.get_portfolio(p_slug text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select jsonb_build_object('name', o.name, 'logo', coalesce(o.doc_logo_url, o.logo_url), 'bio', o.bio, 'city', o.city, 'instagram', o.instagram, 'whatsapp', o.whatsapp, 'email', o.public_email,
    'items', coalesce((select jsonb_agg(jsonb_build_object('title', i.title, 'client', i.client, 'year', i.year, 'video_url', i.video_url) order by i.position, i.created_at desc)
                       from public.portfolio_items i where i.org_id = o.id and i.published), '[]'::jsonb))
  from public.organizations o where o.slug = p_slug;
$function$;

CREATE OR REPLACE FUNCTION public.get_quote(p_token uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select jsonb_build_object(
    'id', q.id, 'status', q.status, 'valid_until', q.valid_until, 'discount_cents', q.discount_cents,
    'payment_plan', q.payment_plan, 'notes', q.notes, 'approved_at', q.approved_at, 'approved_by', q.approved_by,
    'total_cents', public.quote_total(q.id),
    'project', jsonb_build_object('title', p.title, 'due_date', p.due_date, 'rounds', p.review_rounds_included, 'extra_round_cents', p.extra_round_price_cents),
    'client', (select name from public.clients c where c.id = p.client_id),
    'org', jsonb_build_object('name', o.name, 'logo', coalesce(o.doc_logo_url, o.logo_url), 'city', o.city, 'email', o.public_email, 'whatsapp', o.whatsapp),
    'items', coalesce((select jsonb_agg(jsonb_build_object('description', i.description, 'quantity', i.quantity, 'unit_price_cents', i.unit_price_cents) order by i.position, i.id)
                       from public.quote_items i where i.quote_id = q.id), '[]'::jsonb)
  )
  from public.quotes q join public.projects p on p.id = q.project_id join public.organizations o on o.id = q.org_id
  where q.public_token = p_token and q.status <> 'rascunho';
$function$;
