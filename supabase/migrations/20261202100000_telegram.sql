-- Telegram no Admin: conversa entre o bot do SETDESK e o dono da plataforma.
-- Config (token do bot) e mensagens: só administradores da plataforma leem/gravam.
-- O webhook do Telegram (anônimo) grava pela função telegram_webhook, que confere o segredo.

create table public.telegram_config (
  id boolean primary key default true check (id), -- uma linha só
  bot_token text not null,
  chat_id bigint,
  webhook_secret uuid not null default gen_random_uuid()
);
alter table public.telegram_config enable row level security;
create policy "admin da plataforma" on public.telegram_config for all to authenticated
  using (public.is_platform_admin()) with check (public.is_platform_admin());
grant select, insert, update, delete on public.telegram_config to authenticated;

create table public.telegram_messages (
  id bigint generated always as identity primary key,
  chat_id bigint not null,
  message_id bigint,
  from_me boolean not null, -- true = enviado pelo admin (via bot); false = chegou no bot
  sender text,
  text text,
  file_id text,
  file_name text,
  file_kind text, -- photo, video, document, audio, voice
  created_at timestamptz not null default now()
);
create index on public.telegram_messages (chat_id, created_at desc);
alter table public.telegram_messages enable row level security;
create policy "admin da plataforma" on public.telegram_messages for all to authenticated
  using (public.is_platform_admin()) with check (public.is_platform_admin());
grant select, insert, delete on public.telegram_messages to authenticated;

create function public.telegram_webhook(p_secret uuid, p_chat_id bigint, p_message_id bigint, p_sender text, p_text text, p_file_id text, p_file_name text, p_file_kind text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.telegram_config where webhook_secret = p_secret) then raise exception 'token inválido'; end if;
  -- primeira conversa define o chat; depois só aceita mensagens dele
  update public.telegram_config set chat_id = p_chat_id where chat_id is null;
  if not exists (select 1 from public.telegram_config where chat_id = p_chat_id) then return; end if;
  insert into public.telegram_messages (chat_id, message_id, from_me, sender, text, file_id, file_name, file_kind)
  values (p_chat_id, p_message_id, false, left(p_sender, 120), left(p_text, 8000), p_file_id, left(p_file_name, 255), p_file_kind);
end $$;
revoke all on function public.telegram_webhook from public;
grant execute on function public.telegram_webhook to anon, authenticated;
