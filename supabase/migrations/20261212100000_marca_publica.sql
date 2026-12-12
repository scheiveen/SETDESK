-- Marca da produtora nas páginas que o cliente dela abre (orçamento, contrato, briefing, entrega, revisão, portfólio).
alter table public.organizations
  add column brand_color text check (brand_color ~ '^#[0-9A-Fa-f]{6}$'),
  add column brand_theme text not null default 'ilha' check (brand_theme in ('ilha', 'papel'));

-- Cor, tema e logo a partir do link público (o token é o segredo; o slug do portfólio já é público).
create function public.public_brand(p_kind text, p_key text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('color', o.brand_color, 'theme', o.brand_theme, 'logo', coalesce(o.doc_logo_url, o.logo_url), 'name', o.name)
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
revoke execute on function public.public_brand(text, text) from public;
grant execute on function public.public_brand(text, text) to anon, authenticated;
