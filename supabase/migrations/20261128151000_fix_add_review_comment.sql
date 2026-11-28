-- Corrige add_review_comment: a variável "v" colidia com o alias da tabela.
create or replace function public.add_review_comment(
  p_token uuid, p_version_id uuid, p_author text, p_timecode numeric, p_body text
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  v_org uuid;
  v_approved timestamptz;
begin
  select ver.id, ver.org_id, d.approved_at into v_id, v_org, v_approved
  from public.deliverable_versions ver join public.deliverables d on d.id = ver.deliverable_id
  where d.review_token = p_token and ver.id = p_version_id;
  if v_id is null then raise exception 'link inválido'; end if;
  if v_approved is not null then raise exception 'vídeo já aprovado'; end if;
  insert into public.review_comments (org_id, version_id, author_name, timecode_seconds, body, from_client)
  values (v_org, v_id, trim(p_author), p_timecode, trim(p_body), true);
end $$;
