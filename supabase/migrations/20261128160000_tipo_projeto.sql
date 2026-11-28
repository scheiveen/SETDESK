-- Tipo do projeto, exibido nos cartões e no cabeçalho (Vídeo, Foto, Vídeo + Foto).
create type public.project_kind as enum ('video', 'foto', 'video_foto');
alter table public.projects add column kind public.project_kind not null default 'video';
