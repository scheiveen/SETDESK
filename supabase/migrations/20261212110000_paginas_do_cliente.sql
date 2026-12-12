-- Textos, ordem das seções, blocos livres e cor de fundo das páginas que o cliente da produtora abre.
alter table public.organizations
  add column public_page jsonb not null default '{}' check (octet_length(public_page::text) < 20000);

create or replace function public.public_brand(p_kind text, p_key text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('color', o.brand_color, 'theme', o.brand_theme, 'logo', coalesce(o.doc_logo_url, o.logo_url), 'name', o.name, 'page', o.public_page)
  from public.organizations o
  where o.id = case p_kind
    when 'quote' then (select org_id from public.quotes where public_token::text = p_key)
    when 'contract' then (select org_id from public.contracts where public_token::text = p_key)
    when 'briefing' then (select org_id from public.briefings where public_token::text = p_key)
    when 'delivery' then (select org_id from public.deliveries where public_token::text = p_key)
    when 'review' then (select org_id from public.deliverables where review_token::text = p_key)
    when 'slug' then (select id from public.organizations where slug = p_key)
  end;
$$;
