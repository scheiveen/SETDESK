-- O banco roda em UTC: depois das 21h em São Paulo, current_date já é o dia seguinte. Orçamento válido até hoje
-- dava "vencido", o sinal nascia com vencimento amanhã e o link de entrega fechava 3 h antes.
-- Só as funções que usam current_date mudam de fuso (now() e os timestamptz não mudam).
alter function public.approve_quote(uuid, text) set timezone to 'America/Sao_Paulo';
alter function public.get_delivery(uuid) set timezone to 'America/Sao_Paulo';
