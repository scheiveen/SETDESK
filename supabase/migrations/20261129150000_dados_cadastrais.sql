-- Dados cadastrais para contratos e cobrança.
alter table public.organizations
  add column legal_name text,          -- razão social (ou nome completo, se pessoa física)
  add column document text,            -- CNPJ ou CPF
  add column address text,             -- endereço completo
  add column legal_rep text,           -- responsável legal que assina
  add column legal_rep_document text,  -- CPF do responsável
  add column pix_key text,
  add column bank_info text;           -- banco, agência e conta (texto livre)

alter table public.clients
  add column address text,
  add column legal_rep text;           -- responsável legal, quando o cliente é empresa

-- O cliente vê os dados de pagamento da produtora na página do orçamento.
CREATE OR REPLACE FUNCTION public.get_quote(p_token uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select jsonb_build_object(
    'id', q.id, 'status', q.status, 'valid_until', q.valid_until, 'discount_cents', q.discount_cents,
    'payment_plan', q.payment_plan, 'custom_plan', q.custom_plan, 'notes', q.notes, 'approved_at', q.approved_at, 'approved_by', q.approved_by,
    'total_cents', public.quote_total(q.id),
    'project', jsonb_build_object('title', p.title, 'due_date', p.due_date, 'rounds', p.review_rounds_included, 'extra_round_cents', p.extra_round_price_cents),
    'client', (select name from public.clients c where c.id = p.client_id),
    'org', jsonb_build_object('name', o.name, 'logo', coalesce(o.doc_logo_url, o.logo_url), 'city', o.city, 'email', o.public_email, 'whatsapp', o.whatsapp, 'bio', o.bio, 'instagram', o.instagram, 'slug', o.slug, 'pix_key', o.pix_key, 'bank_info', o.bank_info),
    'items', coalesce((select jsonb_agg(jsonb_build_object('description', i.description, 'quantity', i.quantity, 'unit_price_cents', i.unit_price_cents) order by i.position, i.id)
                       from public.quote_items i where i.quote_id = q.id), '[]'::jsonb)
  )
  from public.quotes q join public.projects p on p.id = q.project_id join public.organizations o on o.id = q.org_id
  where q.public_token = p_token and q.status <> 'rascunho';
$function$;
