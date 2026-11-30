-- Rodar NO LANÇAMENTO (junto com NEXT_PUBLIC_LAUNCHED=1 em produção): libera os preços para a página inicial.
grant execute on function public.public_plans() to anon;
