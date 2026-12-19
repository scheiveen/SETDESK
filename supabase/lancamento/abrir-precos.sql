-- Rodar NO LANÇAMENTO (junto com NEXT_PUBLIC_LAUNCHED=1 em produção): libera os preços para a página inicial.
grant execute on function public.public_plans() to anon;
-- A lista de espera fecha junto: quem entrasse depois ainda ganharia o preço de fundador (30% a menos para sempre).
revoke execute on function public.join_waitlist(text, text, text) from anon, authenticated;
