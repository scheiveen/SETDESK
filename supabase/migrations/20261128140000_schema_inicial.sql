-- SetDesk: schema inicial. Multi-tenant por organização (produtora de 1 a 10 pessoas).

create type public.member_role as enum ('owner', 'admin', 'member');
create type public.project_stage as enum (
  'orcamento', 'pre_producao', 'gravacao', 'edicao', 'revisao', 'entrega', 'concluido', 'cancelado'
);
create type public.quote_status as enum ('rascunho', 'enviado', 'aprovado', 'recusado');
create type public.deliverable_status as enum ('em_edicao', 'em_revisao', 'ajustes', 'aprovado', 'entregue');
create type public.transaction_kind as enum ('receita', 'despesa');
create type public.transaction_status as enum ('pendente', 'pago', 'atrasado', 'cancelado');

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table public.memberships (
  org_id uuid not null references public.organizations on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role public.member_role not null default 'member',
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  name text not null,
  email text,
  phone text,
  document text, -- CPF/CNPJ
  notes text,
  created_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  client_id uuid references public.clients on delete set null,
  title text not null,
  stage public.project_stage not null default 'orcamento',
  due_date date,
  notes text,
  created_at timestamptz not null default now()
);

create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  project_id uuid not null references public.projects on delete cascade,
  status public.quote_status not null default 'rascunho',
  valid_until date,
  discount_cents bigint not null default 0,
  created_at timestamptz not null default now()
);

create table public.quote_items (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  quote_id uuid not null references public.quotes on delete cascade,
  description text not null,
  quantity numeric(10,2) not null default 1 check (quantity > 0),
  unit_price_cents bigint not null check (unit_price_cents >= 0),
  position int not null default 0
);

-- diária de gravação
create table public.shoot_days (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  project_id uuid not null references public.projects on delete cascade,
  date date not null,
  call_time time,
  location text,
  notes text
);

create table public.deliverables (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  project_id uuid not null references public.projects on delete cascade,
  title text not null,
  version int not null default 1,
  status public.deliverable_status not null default 'em_edicao',
  file_url text,
  delivered_at timestamptz,
  created_at timestamptz not null default now()
);

-- comentário de revisão do cliente, opcionalmente num ponto do vídeo
create table public.review_comments (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  deliverable_id uuid not null references public.deliverables on delete cascade,
  author_name text not null,
  timecode_seconds numeric(10,3),
  body text not null,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  project_id uuid references public.projects on delete set null,
  kind public.transaction_kind not null,
  description text not null,
  amount_cents bigint not null check (amount_cents > 0),
  due_date date,
  paid_at timestamptz,
  status public.transaction_status not null default 'pendente',
  -- integração financeira (gateway/banco): id e origem do registro externo
  external_provider text,
  external_id text,
  created_at timestamptz not null default now(),
  unique (external_provider, external_id)
);

create index on public.memberships (user_id);
create index on public.clients (org_id);
create index on public.projects (org_id, stage);
create index on public.quotes (project_id);
create index on public.quote_items (quote_id);
create index on public.shoot_days (project_id, date);
create index on public.deliverables (project_id);
create index on public.review_comments (deliverable_id);
create index on public.transactions (org_id, status, due_date);

-- RLS: só membros da organização acessam os dados dela
create function public.is_member(org uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.memberships where org_id = org and user_id = (select auth.uid()));
$$;

alter table public.organizations enable row level security;
alter table public.memberships enable row level security;

create policy "membros veem a org" on public.organizations for select to authenticated
  using (public.is_member(id));
create policy "membros editam a org" on public.organizations for update to authenticated
  using (public.is_member(id));
create policy "membros veem membros" on public.memberships for select to authenticated
  using (public.is_member(org_id));

do $$
declare t text;
begin
  foreach t in array array['clients','projects','quotes','quote_items','shoot_days','deliverables','review_comments','transactions'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "membros acessam" on public.%I for all to authenticated using (public.is_member(org_id)) with check (public.is_member(org_id))', t);
  end loop;
end $$;

-- cria a organização e já coloca quem criou como owner
create function public.create_organization(org_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare new_id uuid;
begin
  if (select auth.uid()) is null then raise exception 'não autenticado'; end if;
  insert into public.organizations (name) values (org_name) returning id into new_id;
  insert into public.memberships (org_id, user_id, role) values (new_id, (select auth.uid()), 'owner');
  return new_id;
end $$;

revoke execute on function public.create_organization(text) from public, anon;
grant execute on function public.create_organization(text) to authenticated;
