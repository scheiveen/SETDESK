-- Logo da produtora (aparece no menu lateral). O arquivo fica no bucket avatars, na pasta de quem enviou.
alter table public.organizations add column logo_url text;
