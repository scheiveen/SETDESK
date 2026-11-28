-- Módulo de revisão: versões numeradas, comentários no timecode, rodadas e aprovação por link público.

-- Etapas do quadro conforme docs/produto.md (orçamento continua como etapa anterior à produção).
alter type public.project_stage rename value 'gravacao' to 'captacao';
alter type public.project_stage rename value 'concluido' to 'pago';

alter table public.projects
  add column review_rounds_included int not null default 3 check (review_rounds_included >= 0),
  add column extra_round_price_cents bigint not null default 0 check (extra_round_price_cents >= 0),
  add constraint projects_id_org_key unique (id, org_id);

-- Sem dados ainda: recria as tabelas de revisão no novo formato.
drop table public.review_comments;
drop table public.deliverables;
drop type public.deliverable_status;

create table public.deliverables (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  project_id uuid not null,
  title text not null,
  review_token uuid not null unique default gen_random_uuid(), -- segredo do link do cliente
  approved_at timestamptz,
  approved_by text,
  created_at timestamptz not null default now(),
  unique (id, org_id),
  -- FK composta: impede apontar para projeto de outra organização
  foreign key (project_id, org_id) references public.projects (id, org_id) on delete cascade
);

create table public.deliverable_versions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  deliverable_id uuid not null,
  number int not null check (number > 0),
  video_url text not null check (video_url ~ '^https?://'),
  notes text,
  created_at timestamptz not null default now(),
  unique (deliverable_id, number),
  unique (id, org_id),
  foreign key (deliverable_id, org_id) references public.deliverables (id, org_id) on delete cascade
);

create table public.review_comments (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  version_id uuid not null,
  author_name text not null check (length(author_name) between 1 and 80),
  timecode_seconds numeric(10,3) check (timecode_seconds >= 0),
  body text not null check (length(body) between 1 and 2000),
  from_client boolean not null default true,
  resolved boolean not null default false, -- checklist do editor
  created_at timestamptz not null default now(),
  foreign key (version_id, org_id) references public.deliverable_versions (id, org_id) on delete cascade
);

create index on public.deliverables (project_id);
create index on public.deliverable_versions (deliverable_id);
create index on public.review_comments (version_id, timecode_seconds);

do $$
declare t text;
begin
  foreach t in array array['deliverables','deliverable_versions','review_comments'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "membros acessam" on public.%I for all to authenticated using (public.is_member(org_id)) with check (public.is_member(org_id))', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- Portal do cliente (sem login). Tudo passa por estas funções, que só expõem o que pertence ao token.
create function public.get_review(p_token uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'deliverable', jsonb_build_object('title', d.title, 'approved_at', d.approved_at, 'approved_by', d.approved_by),
    'project', jsonb_build_object('title', p.title, 'rounds_included', p.review_rounds_included),
    'org_name', o.name,
    'versions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', v.id, 'number', v.number, 'video_url', v.video_url, 'notes', v.notes, 'created_at', v.created_at,
        'comments', coalesce((
          select jsonb_agg(jsonb_build_object(
            'id', c.id, 'author_name', c.author_name, 'timecode_seconds', c.timecode_seconds,
            'body', c.body, 'resolved', c.resolved, 'from_client', c.from_client, 'created_at', c.created_at
          ) order by c.timecode_seconds nulls last, c.created_at)
          from public.review_comments c where c.version_id = v.id), '[]'::jsonb)
      ) order by v.number)
      from public.deliverable_versions v where v.deliverable_id = d.id), '[]'::jsonb)
  )
  from public.deliverables d
  join public.projects p on p.id = d.project_id
  join public.organizations o on o.id = d.org_id
  where d.review_token = p_token;
$$;

create function public.add_review_comment(
  p_token uuid, p_version_id uuid, p_author text, p_timecode numeric, p_body text
) returns void
language plpgsql security definer set search_path = '' as $$
declare v record;
begin
  select v.id, v.org_id, d.approved_at into v
  from public.deliverable_versions v join public.deliverables d on d.id = v.deliverable_id
  where d.review_token = p_token and v.id = p_version_id;
  if v.id is null then raise exception 'link inválido'; end if;
  if v.approved_at is not null then raise exception 'vídeo já aprovado'; end if;
  insert into public.review_comments (org_id, version_id, author_name, timecode_seconds, body, from_client)
  values (v.org_id, v.id, trim(p_author), p_timecode, trim(p_body), true);
end $$;

create function public.approve_deliverable(p_token uuid, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if length(trim(coalesce(p_name, ''))) = 0 then raise exception 'informe seu nome'; end if;
  update public.deliverables set approved_at = now(), approved_by = left(trim(p_name), 80)
  where review_token = p_token and approved_at is null
    and exists (select 1 from public.deliverable_versions v where v.deliverable_id = deliverables.id);
  if not found then raise exception 'link inválido ou já aprovado'; end if;
end $$;

revoke execute on function public.get_review(uuid), public.add_review_comment(uuid, uuid, text, numeric, text),
  public.approve_deliverable(uuid, text) from public;
grant execute on function public.get_review(uuid), public.add_review_comment(uuid, uuid, text, numeric, text),
  public.approve_deliverable(uuid, text) to anon, authenticated;
