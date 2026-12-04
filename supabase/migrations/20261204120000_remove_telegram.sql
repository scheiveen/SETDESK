-- Telegram no Admin descontinuado (04/12/2026): remove função do webhook e tabelas.
drop function if exists public.telegram_webhook(uuid, bigint, bigint, text, text, text, text, text);
drop table if exists public.telegram_messages;
drop table if exists public.telegram_config;
