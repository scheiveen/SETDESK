-- Todos os módulos do MVP (docs/produto.md): equipe, equipamentos, diárias/ordem do dia, catálogo e orçamento
-- com aprovação online, contrato com assinatura, briefing por link, entrega, financeiro com Asaas, portfólio e leads.

-- ---------- helpers ----------
create function public.is_admin(org uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.memberships
                 where org_id = org and user_id = (select auth.uid()) and role in ('owner', 'admin'));
$$;

alter table public.clients add constraint clients_id_org_key unique (id, org_id);

-- ---------- organização: perfil público e agenda ----------
alter table public.organizations
  add column slug text unique check (slug ~ '^[a-z0-9](-?[a-z0-9])*$' and length(slug) between 3 and 40),
  add column bio text,
  add column city text,
  add column whatsapp text,
  add column instagram text,
  add column public_email text,
  add column calendar_token uuid not null unique default gen_random_uuid();

-- ---------- equipe e equipamentos ----------
create table public.people (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  name text not null check (length(name) between 1 and 120),
  role text,                    -- função: câmera, som, gaffer…
  phone text,
  email text,
  day_rate_cents bigint not null default 0 check (day_rate_cents >= 0),
  is_core boolean not null default false,   -- núcleo fixo x freelancer
  notes text,
  created_at timestamptz not null default now(),
  unique (id, org_id)
);

create table public.equipment (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  name text not null check (length(name) between 1 and 120),
  category text,
  owned boolean not null default true,      -- próprio x alugado
  daily_cost_cents bigint not null default 0 check (daily_cost_cents >= 0),
  notes text,
  created_at timestamptz not null default now(),
  unique (id, org_id)
);

-- ---------- diárias e ordem do dia ----------
alter table public.shoot_days
  add column title text,
  add column wrap_time time,
  add constraint shoot_days_id_org_key unique (id, org_id),
  drop constraint shoot_days_project_id_fkey,
  add constraint shoot_days_project_fk foreign key (project_id, org_id) references public.projects (id, org_id) on delete cascade;

create table public.shoot_schedule (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  shoot_day_id uuid not null,
  time time not null,
  title text not null check (length(title) between 1 and 200),
  details text,
  foreign key (shoot_day_id, org_id) references public.shoot_days (id, org_id) on delete cascade
);

create table public.shoot_crew (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  shoot_day_id uuid not null,
  person_id uuid not null,
  role text,
  rate_cents bigint not null default 0 check (rate_cents >= 0),  -- diária combinada (custo do projeto)
  confirmed boolean not null default false,
  unique (shoot_day_id, person_id),
  foreign key (shoot_day_id, org_id) references public.shoot_days (id, org_id) on delete cascade,
  foreign key (person_id, org_id) references public.people (id, org_id) on delete cascade
);

create table public.shoot_equipment (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  shoot_day_id uuid not null,
  equipment_id uuid not null,
  cost_cents bigint not null default 0 check (cost_cents >= 0),  -- aluguel (custo do projeto)
  unique (shoot_day_id, equipment_id),
  foreign key (shoot_day_id, org_id) references public.shoot_days (id, org_id) on delete cascade,
  foreign key (equipment_id, org_id) references public.equipment (id, org_id) on delete cascade
);

-- ---------- catálogo e orçamento ----------
create table public.catalog_items (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  name text not null check (length(name) between 1 and 160),
  unit text not null default 'unidade',      -- diária, minuto final, unidade…
  price_cents bigint not null check (price_cents >= 0),
  created_at timestamptz not null default now()
);

create type public.payment_plan as enum ('avista', '50_50', '30_70', '3x');

alter table public.quotes
  add column public_token uuid not null unique default gen_random_uuid(),
  add column payment_plan public.payment_plan not null default '50_50',
  add column notes text,
  add column sent_at timestamptz,
  add column approved_at timestamptz,
  add column approved_by text,
  add constraint quotes_id_org_key unique (id, org_id),
  drop constraint quotes_project_id_fkey,
  add constraint quotes_project_fk foreign key (project_id, org_id) references public.projects (id, org_id) on delete cascade;

alter table public.quote_items
  drop constraint quote_items_quote_id_fkey,
  add constraint quote_items_quote_fk foreign key (quote_id, org_id) references public.quotes (id, org_id) on delete cascade;

-- ---------- contrato ----------
create table public.contracts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  project_id uuid not null,
  title text not null,
  body text not null check (length(body) <= 100000),
  public_token uuid not null unique default gen_random_uuid(),
  sent_at timestamptz,
  signed_at timestamptz,
  signed_by_name text,
  signed_by_document text,
  signed_body_hash text,        -- sha256 do texto assinado
  created_at timestamptz not null default now(),
  foreign key (project_id, org_id) references public.projects (id, org_id) on delete cascade
);

-- ---------- briefing ----------
create table public.briefings (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  project_id uuid not null,
  public_token uuid not null unique default gen_random_uuid(),
  answers jsonb not null default '{}'::jsonb check (length(answers::text) <= 20000),
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (project_id, org_id) references public.projects (id, org_id) on delete cascade
);

-- ---------- entrega ----------
create table public.deliveries (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  project_id uuid not null,
  title text not null,
  message text,
  public_token uuid not null unique default gen_random_uuid(),
  expires_at date,
  require_payment boolean not null default true,  -- download só depois do pagamento final
  created_at timestamptz not null default now(),
  unique (id, org_id),
  foreign key (project_id, org_id) references public.projects (id, org_id) on delete cascade
);

create table public.delivery_files (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  delivery_id uuid not null,
  label text not null,                 -- "Clipe final 16:9 · ProRes"
  url text not null check (url ~ '^https?://'),
  position int not null default 0,
  foreign key (delivery_id, org_id) references public.deliveries (id, org_id) on delete cascade
);

-- ---------- financeiro ----------
create type public.cost_category as enum ('equipe', 'equipamento', 'deslocamento', 'trilha', 'locacao', 'outro');

alter table public.transactions
  add column quote_id uuid references public.quotes on delete set null,
  add column category public.cost_category,
  add column invoice_url text;

create table public.org_integrations (
  org_id uuid primary key references public.organizations on delete cascade,
  asaas_api_key text,
  asaas_env text not null default 'sandbox' check (asaas_env in ('sandbox', 'production')),
  asaas_webhook_token uuid not null default gen_random_uuid()
);

alter table public.clients add column asaas_customer_id text;

-- ---------- portfólio e contatos ----------
create table public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  title text not null,
  client text,
  year int,
  video_url text not null check (video_url ~ '^https?://'),
  position int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  name text not null check (length(name) between 1 and 120),
  email text check (length(email) <= 200),
  phone text check (length(phone) <= 40),
  message text check (length(message) <= 4000),
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- índices ----------
create index on public.people (org_id);
create index on public.equipment (org_id);
create index on public.shoot_days (org_id, date);
create index on public.shoot_schedule (shoot_day_id, time);
create index on public.shoot_crew (shoot_day_id);
create index on public.shoot_equipment (shoot_day_id);
create index on public.catalog_items (org_id);
create index on public.contracts (project_id);
create index on public.briefings (project_id);
create index on public.deliveries (project_id);
create index on public.delivery_files (delivery_id);
create index on public.transactions (project_id);
create index on public.transactions (external_provider, external_id);
create index on public.portfolio_items (org_id, position);
create index on public.leads (org_id, created_at desc);

-- ---------- RLS ----------
do $$
declare t text;
begin
  foreach t in array array['people','equipment','shoot_schedule','shoot_crew','shoot_equipment','catalog_items',
                           'contracts','briefings','deliveries','delivery_files','portfolio_items','leads'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "membros acessam" on public.%I for all to authenticated using (public.is_member(org_id)) with check (public.is_member(org_id))', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- chave do Asaas: só dono/admin
alter table public.org_integrations enable row level security;
create policy "admins gerenciam integrações" on public.org_integrations for all to authenticated
  using (public.is_admin(org_id)) with check (public.is_admin(org_id));
grant select, insert, update on public.org_integrations to authenticated;

-- ---------- funções públicas (links sem login) ----------

-- total do orçamento em centavos
create function public.quote_total(p_quote uuid) returns bigint
language sql stable security definer set search_path = '' as $$
  select greatest(0, coalesce((select sum(round(quantity * unit_price_cents))::bigint from public.quote_items where quote_id = p_quote), 0)
         - (select discount_cents from public.quotes where id = p_quote));
$$;

create function public.get_quote(p_token uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', q.id, 'status', q.status, 'valid_until', q.valid_until, 'discount_cents', q.discount_cents,
    'payment_plan', q.payment_plan, 'notes', q.notes, 'approved_at', q.approved_at, 'approved_by', q.approved_by,
    'total_cents', public.quote_total(q.id),
    'project', jsonb_build_object('title', p.title, 'due_date', p.due_date, 'rounds', p.review_rounds_included, 'extra_round_cents', p.extra_round_price_cents),
    'client', (select name from public.clients c where c.id = p.client_id),
    'org', jsonb_build_object('name', o.name, 'city', o.city, 'email', o.public_email, 'whatsapp', o.whatsapp),
    'items', coalesce((select jsonb_agg(jsonb_build_object('description', i.description, 'quantity', i.quantity, 'unit_price_cents', i.unit_price_cents) order by i.position, i.id)
                       from public.quote_items i where i.quote_id = q.id), '[]'::jsonb)
  )
  from public.quotes q join public.projects p on p.id = q.project_id join public.organizations o on o.id = q.org_id
  where q.public_token = p_token and q.status <> 'rascunho';
$$;

-- aprova o orçamento e gera as parcelas (sinal/saldo) no financeiro
create function public.approve_quote(p_token uuid, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  q public.quotes%rowtype;
  v_total bigint;
  v_due date;
  v_parts int[];
  v_labels text[];
  v_dates date[];
  i int;
  v_sum bigint := 0;
  v_amount bigint;
begin
  if length(trim(coalesce(p_name, ''))) = 0 then raise exception 'informe seu nome'; end if;
  select * into q from public.quotes where public_token = p_token for update;
  if q.id is null or q.status <> 'enviado' then raise exception 'orçamento indisponível para aprovação'; end if;
  if q.valid_until is not null and q.valid_until < current_date then raise exception 'orçamento vencido'; end if;

  v_total := public.quote_total(q.id);
  select coalesce(due_date, current_date + 30) into v_due from public.projects where id = q.project_id;

  case q.payment_plan
    when 'avista' then v_parts := array[100]; v_labels := array['Pagamento único']; v_dates := array[current_date];
    when '50_50' then v_parts := array[50, 50]; v_labels := array['Sinal 50%', 'Saldo 50%']; v_dates := array[current_date, v_due];
    when '30_70' then v_parts := array[30, 70]; v_labels := array['Sinal 30%', 'Saldo 70%']; v_dates := array[current_date, v_due];
    when '3x' then v_parts := array[34, 33, 33]; v_labels := array['Parcela 1/3', 'Parcela 2/3', 'Parcela 3/3'];
                   v_dates := array[current_date, current_date + 30, current_date + 60];
  end case;

  update public.quotes set status = 'aprovado', approved_at = now(), approved_by = left(trim(p_name), 80) where id = q.id;

  for i in 1 .. array_length(v_parts, 1) loop
    -- a última parcela absorve o arredondamento
    v_amount := case when i = array_length(v_parts, 1) then v_total - v_sum else (v_total * v_parts[i]) / 100 end;
    v_sum := v_sum + v_amount;
    if v_amount > 0 then
      insert into public.transactions (org_id, project_id, quote_id, kind, description, amount_cents, due_date, status)
      values (q.org_id, q.project_id, q.id, 'receita', v_labels[i], v_amount, v_dates[i], 'pendente');
    end if;
  end loop;

  update public.projects set stage = 'pre_producao' where id = q.project_id and stage = 'orcamento';
end $$;

create function public.get_contract(p_token uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('title', c.title, 'body', c.body, 'signed_at', c.signed_at, 'signed_by_name', c.signed_by_name,
                            'signed_body_hash', c.signed_body_hash, 'org_name', o.name, 'project_title', p.title)
  from public.contracts c join public.organizations o on o.id = c.org_id join public.projects p on p.id = c.project_id
  where c.public_token = p_token and c.sent_at is not null;
$$;

create function public.sign_contract(p_token uuid, p_name text, p_document text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if length(trim(coalesce(p_name, ''))) < 3 then raise exception 'informe seu nome completo'; end if;
  if length(regexp_replace(coalesce(p_document, ''), '\D', '', 'g')) not in (11, 14) then raise exception 'CPF ou CNPJ inválido'; end if;
  update public.contracts
     set signed_at = now(), signed_by_name = left(trim(p_name), 120),
         signed_by_document = regexp_replace(p_document, '\D', '', 'g'),
         signed_body_hash = encode(extensions.digest(body, 'sha256'), 'hex')
   where public_token = p_token and sent_at is not null and signed_at is null;
  if not found then raise exception 'contrato indisponível para assinatura'; end if;
end $$;

create function public.get_briefing(p_token uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('answers', b.answers, 'submitted_at', b.submitted_at, 'org_name', o.name, 'project_title', p.title)
  from public.briefings b join public.organizations o on o.id = b.org_id join public.projects p on p.id = b.project_id
  where b.public_token = p_token;
$$;

create function public.submit_briefing(p_token uuid, p_answers jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if jsonb_typeof(p_answers) <> 'object' or length(p_answers::text) > 20000 then raise exception 'respostas inválidas'; end if;
  update public.briefings set answers = p_answers, submitted_at = now() where public_token = p_token;
  if not found then raise exception 'link inválido'; end if;
end $$;

-- entrega: só libera os arquivos se não venceu e (se exigido) não há receita pendente do projeto
create function public.get_delivery(p_token uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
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
    'project_title', (select title from public.projects where id = d.project_id),
    'invoices', case when d.require_payment then coalesce((select jsonb_agg(jsonb_build_object('description', t.description, 'amount_cents', t.amount_cents, 'invoice_url', t.invoice_url))
                  from public.transactions t where t.project_id = d.project_id and t.kind = 'receita' and t.status in ('pendente', 'atrasado')), '[]'::jsonb) else '[]'::jsonb end,
    'files', case when v_locked then '[]'::jsonb else coalesce((select jsonb_agg(jsonb_build_object('label', f.label, 'url', f.url) order by f.position, f.label)
                  from public.delivery_files f where f.delivery_id = d.id), '[]'::jsonb) end,
    'file_count', (select count(*) from public.delivery_files f where f.delivery_id = d.id)
  );
end $$;

create function public.get_portfolio(p_slug text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', o.name, 'bio', o.bio, 'city', o.city, 'instagram', o.instagram, 'whatsapp', o.whatsapp, 'email', o.public_email,
    'items', coalesce((select jsonb_agg(jsonb_build_object('title', i.title, 'client', i.client, 'year', i.year, 'video_url', i.video_url) order by i.position, i.created_at desc)
                       from public.portfolio_items i where i.org_id = o.id and i.published), '[]'::jsonb))
  from public.organizations o where o.slug = p_slug;
$$;

create function public.submit_lead(p_slug text, p_name text, p_email text, p_phone text, p_message text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_org uuid;
begin
  select id into v_org from public.organizations where slug = p_slug;
  if v_org is null then raise exception 'página não encontrada'; end if;
  if length(trim(coalesce(p_name, ''))) = 0 or (coalesce(trim(p_email), '') = '' and coalesce(trim(p_phone), '') = '') then
    raise exception 'informe nome e um contato';
  end if;
  -- shortcut: limite simples contra spam (20 contatos/hora por produtora); trocar por captcha se houver abuso
  if (select count(*) from public.leads where org_id = v_org and created_at > now() - interval '1 hour') >= 20 then
    raise exception 'muitos contatos agora, tente mais tarde';
  end if;
  insert into public.leads (org_id, name, email, phone, message)
  values (v_org, left(trim(p_name), 120), nullif(left(trim(p_email), 200), ''), nullif(left(trim(p_phone), 40), ''), left(p_message, 4000));
end $$;

-- webhook do Asaas: confere o token da produtora e dá baixa na cobrança
create function public.asaas_webhook(p_org uuid, p_token uuid, p_payment_id text, p_event text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.org_integrations where org_id = p_org and asaas_webhook_token = p_token) then
    raise exception 'token inválido';
  end if;
  if p_event in ('PAYMENT_RECEIVED', 'PAYMENT_CONFIRMED', 'PAYMENT_RECEIVED_IN_CASH') then
    update public.transactions set status = 'pago', paid_at = coalesce(paid_at, now())
     where org_id = p_org and external_provider = 'asaas' and external_id = p_payment_id;
  elsif p_event = 'PAYMENT_OVERDUE' then
    update public.transactions set status = 'atrasado'
     where org_id = p_org and external_provider = 'asaas' and external_id = p_payment_id and status = 'pendente';
  elsif p_event in ('PAYMENT_DELETED', 'PAYMENT_REFUNDED') then
    update public.transactions set status = 'cancelado'
     where org_id = p_org and external_provider = 'asaas' and external_id = p_payment_id;
  end if;
end $$;

-- agenda em formato de feed (assinada no Google Calendar pelo token secreto)
create function public.get_calendar(p_token uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('org_name', o.name,
    'shoots', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'date', s.date, 'call_time', s.call_time, 'wrap_time', s.wrap_time,
                                         'title', coalesce(s.title, 'Diária'), 'location', s.location, 'project', p.title))
                        from public.shoot_days s join public.projects p on p.id = s.project_id where s.org_id = o.id), '[]'::jsonb),
    'deadlines', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'date', p.due_date, 'project', p.title))
                           from public.projects p where p.org_id = o.id and p.due_date is not null and p.stage not in ('pago', 'cancelado')), '[]'::jsonb))
  from public.organizations o where o.calendar_token = p_token;
$$;

do $$
declare f text;
begin
  foreach f in array array[
    'quote_total(uuid)', 'get_quote(uuid)', 'approve_quote(uuid, text)', 'get_contract(uuid)', 'sign_contract(uuid, text, text)',
    'get_briefing(uuid)', 'submit_briefing(uuid, jsonb)', 'get_delivery(uuid)', 'get_portfolio(text)',
    'submit_lead(text, text, text, text, text)', 'asaas_webhook(uuid, uuid, text, text)', 'get_calendar(uuid)'] loop
    execute format('revoke execute on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
end $$;
revoke execute on function public.is_admin(uuid) from public, anon;
grant execute on function public.is_admin(uuid) to authenticated;
