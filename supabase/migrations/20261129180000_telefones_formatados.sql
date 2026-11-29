-- Telefones existentes no padrão (XX) XXXXX-XXXX / (XX) XXXX-XXXX (mesma regra de formatPhone em src/lib/format.ts).
create function pg_temp.fmt_phone(v text) returns text language sql immutable as $$
  select case
    when d ~ '^\d{11}$' then '(' || substr(d, 1, 2) || ') ' || substr(d, 3, 5) || '-' || substr(d, 8)
    when d ~ '^\d{10}$' then '(' || substr(d, 1, 2) || ') ' || substr(d, 3, 4) || '-' || substr(d, 7)
    else v end
  from (select regexp_replace(regexp_replace(coalesce(v, ''), '\D', '', 'g'), '^55(\d{10,11})$', '\1') d) x
$$;
update public.clients set phone = pg_temp.fmt_phone(phone) where phone is not null;
update public.leads set phone = pg_temp.fmt_phone(phone) where phone is not null;
update public.organizations set whatsapp = pg_temp.fmt_phone(whatsapp) where whatsapp is not null;
update public.people set phone = pg_temp.fmt_phone(phone) where phone is not null;
