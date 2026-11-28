-- Dados de exemplo do SETDESK (para demonstrar e testar o app).
-- Rodar:   supabase db query --linked -f supabase/exemplo.sql
-- Remover: supabase db query --linked -f supabase/exemplo-remover.sql
-- Vai para a produtora mais antiga do banco. Datas são relativas a hoje.
-- Tudo é marcado ('[exemplo]' nas observações, e-mail @exemplo.com ou nome exato) para poder ser removido.
-- CPF/CNPJ são números válidos de teste, não pertencem a ninguém.

do $$
declare
  o uuid := (select id from public.organizations order by created_at limit 1);
  t date := (now() at time zone 'America/Sao_Paulo')::date;
  mk constant text := '[exemplo]';
  -- clientes
  c_selo uuid; c_fermento uuid; c_bixiga uuid; c_duna uuid; c_lia uuid; c_tola uuid; c_cafe uuid; c_nunes uuid;
  -- equipe e equipamento
  p_bia uuid; p_rafael uuid; p_joao uuid; p_teo uuid; p_carla uuid; p_livia uuid;
  e_fx6 uuid; e_luz uuid; e_steadi uuid; e_drone uuid; e_audio uuid;
  -- projetos
  pr_fermento uuid; pr_ensaio uuid; pr_bixiga uuid; pr_clipe uuid; pr_casamento uuid; pr_catalogo uuid; pr_reels uuid; pr_tola uuid; pr_nunes uuid;
  q uuid; d uuid; v uuid; sd uuid; dl uuid;
begin
  if o is null then raise exception 'nenhuma produtora no banco'; end if;
  if exists (select 1 from public.projects where org_id = o and notes = mk) then
    raise exception 'já existem dados de exemplo; rode exemplo-remover.sql antes';
  end if;

  update public.organizations set
    slug = coalesce(slug, 'visioart'), city = coalesce(city, 'São Paulo'),
    bio = coalesce(bio, 'Produtora de vídeo: clipes, documentários e filmes de marca. Do briefing à entrega.'),
    whatsapp = coalesce(whatsapp, '11999990000'), instagram = coalesce(instagram, 'visioart'),
    public_email = coalesce(public_email, 'contato@exemplo.com')
  where id = o;

  -- ---------------- clientes ----------------
  insert into public.clients (org_id, name, email, phone, document, notes) values (o, 'Selo Correnteza', 'marina@exemplo.com', '11988880001', '11222333000181', mk) returning id into c_selo;
  insert into public.clients (org_id, name, email, phone, document, notes) values (o, 'Fermento & Cia', 'contato.fermento@exemplo.com', '11988880002', '44555666000181', mk) returning id into c_fermento;
  insert into public.clients (org_id, name, email, phone, document, notes) values (o, 'Coletivo Bixiga (Edital ProAC)', 'bixiga@exemplo.com', '11988880003', '77888999000181', mk) returning id into c_bixiga;
  insert into public.clients (org_id, name, email, phone, document, notes) values (o, 'Ateliê Duna', 'duna@exemplo.com', '11988880004', '23123123000115', mk) returning id into c_duna;
  insert into public.clients (org_id, name, email, phone, document, notes) values (o, 'Lia & Téo', 'lia.teo@exemplo.com', '11988880005', '12345678143', mk) returning id into c_lia;
  insert into public.clients (org_id, name, email, phone, document, notes) values (o, 'Tô Lá Tecnologia', 'marketing@exemplo.com', '11988880006', '45645645000110', mk) returning id into c_tola;
  insert into public.clients (org_id, name, email, phone, document, notes) values (o, 'Café Origem', 'cafe.origem@exemplo.com', '11988880007', '78978978000110', mk) returning id into c_cafe;
  insert into public.clients (org_id, name, email, phone, document, notes) values (o, 'Escritório Nunes', 'nunes@exemplo.com', '11988880008', '98765432100', mk) returning id into c_nunes;

  -- ---------------- equipe ----------------
  insert into public.people (org_id, name, role, phone, day_rate_cents, is_core, notes) values (o, 'Bia Lacerda', 'Direção e fotografia', '11977770001', 0, true, mk) returning id into p_bia;
  insert into public.people (org_id, name, role, phone, day_rate_cents, is_core, notes) values (o, 'Lívia Vaz', 'Produção', '11977770002', 0, true, mk) returning id into p_livia;
  insert into public.people (org_id, name, role, phone, day_rate_cents, notes) values (o, 'Rafael Moura', '1º assistente de câmera', '11977770003', 60000, mk) returning id into p_rafael;
  insert into public.people (org_id, name, role, phone, day_rate_cents, notes) values (o, 'João Pires', 'Steadicam', '11977770004', 120000, mk) returning id into p_joao;
  insert into public.people (org_id, name, role, phone, day_rate_cents, notes) values (o, 'Téo Souza', 'Gaffer', '11977770005', 70000, mk) returning id into p_teo;
  insert into public.people (org_id, name, role, phone, day_rate_cents, notes) values (o, 'Carla Andrade', 'Still e making of', '11977770006', 55000, mk) returning id into p_carla;

  -- ---------------- equipamentos ----------------
  insert into public.equipment (org_id, name, category, owned, daily_cost_cents, notes) values (o, 'Sony FX6', 'Câmera', true, 0, mk) returning id into e_fx6;
  insert into public.equipment (org_id, name, category, owned, daily_cost_cents, notes) values (o, 'Sony FX3', 'Câmera', true, 0, mk);
  insert into public.equipment (org_id, name, category, owned, daily_cost_cents, notes) values (o, 'Kit lentes Sigma Cine', 'Lentes', true, 0, mk);
  insert into public.equipment (org_id, name, category, owned, daily_cost_cents, notes) values (o, 'Kit de luz Aputure 600d', 'Luz', false, 45000, mk) returning id into e_luz;
  insert into public.equipment (org_id, name, category, owned, daily_cost_cents, notes) values (o, 'Steadicam Tiffen', 'Estabilização', false, 80000, mk) returning id into e_steadi;
  insert into public.equipment (org_id, name, category, owned, daily_cost_cents, notes) values (o, 'Drone DJI Mavic 3', 'Drone', true, 0, mk) returning id into e_drone;
  insert into public.equipment (org_id, name, category, owned, daily_cost_cents, notes) values (o, 'Kit áudio Sennheiser', 'Áudio', true, 0, mk) returning id into e_audio;

  -- ---------------- catálogo ----------------
  insert into public.catalog_items (org_id, name, unit, price_cents) values
    (o, 'Diária de captação', 'diária', 720000),
    (o, 'Meia diária de captação', 'meia diária', 420000),
    (o, 'Edição', 'minuto final', 80000),
    (o, 'Color grading', 'vídeo', 150000),
    (o, 'Motion graphics', 'vídeo', 120000),
    (o, 'Drone', 'diária', 150000),
    (o, 'Trilha licenciada', 'faixa', 60000),
    (o, 'Legendas', 'vídeo', 30000),
    (o, 'Deslocamento', 'km', 250);

  -- ---------------- projetos ----------------
  insert into public.projects (org_id, client_id, title, kind, stage, due_date, notes, review_rounds_included, extra_round_price_cents)
    values (o, c_fermento, 'Institucional — Padaria Fermento', 'video', 'orcamento', t + 20, mk, 2, 35000) returning id into pr_fermento;
  insert into public.projects (org_id, client_id, title, kind, stage, due_date, notes) values (o, c_selo, 'Ensaio — Banda Maré', 'foto', 'orcamento', t + 9, mk) returning id into pr_ensaio;
  insert into public.projects (org_id, client_id, title, kind, stage, due_date, notes) values (o, c_bixiga, 'Documentário — Feira do Bixiga', 'video', 'pre_producao', t + 45, mk) returning id into pr_bixiga;
  insert into public.projects (org_id, client_id, title, kind, stage, due_date, notes, review_rounds_included, extra_round_price_cents)
    values (o, c_selo, 'Clipe — Banda Maré', 'video', 'captacao', t + 14, mk, 3, 45000) returning id into pr_clipe;
  insert into public.projects (org_id, client_id, title, kind, stage, due_date, notes) values (o, c_lia, 'Casamento Lia & Téo', 'video_foto', 'revisao', t + 5, mk) returning id into pr_casamento;
  insert into public.projects (org_id, client_id, title, kind, stage, due_date, notes) values (o, c_duna, 'Catálogo Verão 27', 'foto', 'edicao', t - 3, mk) returning id into pr_catalogo;
  insert into public.projects (org_id, client_id, title, kind, stage, due_date, notes) values (o, c_cafe, 'Reels de dezembro', 'video', 'edicao', t + 11, mk) returning id into pr_reels;
  insert into public.projects (org_id, client_id, title, kind, stage, due_date, notes) values (o, c_tola, 'Vídeo de lançamento — App Tô Lá', 'video', 'entrega', t + 1, mk) returning id into pr_tola;
  insert into public.projects (org_id, client_id, title, kind, stage, due_date, notes) values (o, c_nunes, 'Retratos corporativos', 'foto', 'pago', t - 4, mk) returning id into pr_nunes;

  -- ---------------- briefings ----------------
  insert into public.briefings (org_id, project_id, submitted_at, answers) values (o, pr_fermento, now() - interval '1 day', jsonb_build_object(
    'objetivo', 'Mostrar o processo artesanal da padaria e levar gente para a loja nova.',
    'publico', 'Moradores do bairro, 25 a 55 anos', 'duracao', '1 min + cortes de 15 s',
    'formatos', jsonb_build_array('16:9 (horizontal)', '9:16 (vertical)'), 'prazo', (t + 20)::text,
    'locacao', 'Rua Augusta, 1200 — loja e cozinha', 'extras', jsonb_build_array('Precisa de trilha licenciada', 'Precisa de legendas'),
    'referencias', 'https://vimeo.com/76979871', 'verba', 'R$ 12 a 18 mil'));
  insert into public.briefings (org_id, project_id) values (o, pr_ensaio);

  -- ---------------- orçamentos ----------------
  -- Fermento: rascunho
  insert into public.quotes (org_id, project_id, status, payment_plan, valid_until) values (o, pr_fermento, 'rascunho', '50_50', t + 15) returning id into q;
  insert into public.quote_items (org_id, quote_id, description, quantity, unit_price_cents, position) values
    (o, q, 'Diária de captação (diária)', 1, 720000, 0), (o, q, 'Edição (minuto final)', 2, 80000, 1),
    (o, q, 'Color grading (vídeo)', 1, 150000, 2), (o, q, 'Trilha licenciada (faixa)', 1, 60000, 3), (o, q, 'Legendas (vídeo)', 2, 30000, 4);
  -- Ensaio: enviado, aguardando aprovação
  insert into public.quotes (org_id, project_id, status, payment_plan, valid_until, sent_at, notes) values (o, pr_ensaio, 'enviado', 'avista', t + 10, now() - interval '1 day', 'Inclui 40 fotos tratadas e galeria online.') returning id into q;
  insert into public.quote_items (org_id, quote_id, description, quantity, unit_price_cents, position) values
    (o, q, 'Meia diária de captação (meia diária)', 1, 420000, 0), (o, q, 'Tratamento de fotos', 40, 4500, 1);
  -- Bixiga: aprovado 30/70
  insert into public.quotes (org_id, project_id, status, payment_plan, sent_at, approved_at, approved_by) values (o, pr_bixiga, 'aprovado', '30_70', now() - interval '12 days', now() - interval '10 days', 'Ana Ribeiro') returning id into q;
  insert into public.quote_items (org_id, quote_id, description, quantity, unit_price_cents, position) values
    (o, q, 'Diária de captação (diária)', 4, 720000, 0), (o, q, 'Edição (minuto final)', 25, 80000, 1), (o, q, 'Color grading (vídeo)', 1, 150000, 2);
  insert into public.transactions (org_id, project_id, quote_id, kind, description, amount_cents, due_date, status, paid_at) values
    (o, pr_bixiga, q, 'receita', 'Sinal 30%', 1458000, t - 10, 'pago', now() - interval '9 days'),
    (o, pr_bixiga, q, 'receita', 'Saldo 70%', 3402000, t + 45, 'pendente', null);
  -- Clipe: aprovado 50/50
  insert into public.quotes (org_id, project_id, status, payment_plan, sent_at, approved_at, approved_by) values (o, pr_clipe, 'aprovado', '50_50', now() - interval '20 days', now() - interval '18 days', 'Marina Costa') returning id into q;
  insert into public.quote_items (org_id, quote_id, description, quantity, unit_price_cents, position) values
    (o, q, 'Equipe técnica (3 diárias)', 3, 720000, 0), (o, q, 'Locação de equipamento', 1, 690000, 1), (o, q, 'Estúdio e locações', 1, 420000, 2),
    (o, q, 'Arte e figurino', 1, 310000, 3), (o, q, 'Pós-produção e cor', 1, 800000, 4), (o, q, 'Produção e imprevistos (10%)', 1, 420000, 5);
  insert into public.transactions (org_id, project_id, quote_id, kind, description, amount_cents, due_date, status, paid_at) values
    (o, pr_clipe, q, 'receita', 'Sinal 50%', 2420000, t - 18, 'pago', now() - interval '17 days'),
    (o, pr_clipe, q, 'receita', 'Saldo 50%', 2420000, t + 14, 'pendente', null);
  -- Casamento, Catálogo, Reels, Tô Lá, Nunes: aprovados
  insert into public.quotes (org_id, project_id, status, payment_plan, sent_at, approved_at, approved_by) values (o, pr_casamento, 'aprovado', '50_50', now() - interval '60 days', now() - interval '58 days', 'Lia Moreira') returning id into q;
  insert into public.quote_items (org_id, quote_id, description, quantity, unit_price_cents) values (o, q, 'Cobertura de casamento (vídeo + foto)', 1, 1104000);
  insert into public.transactions (org_id, project_id, quote_id, kind, description, amount_cents, due_date, status, paid_at) values
    (o, pr_casamento, q, 'receita', 'Sinal 50%', 552000, t - 58, 'pago', now() - interval '57 days'),
    (o, pr_casamento, q, 'receita', 'Saldo 50%', 552000, t + 5, 'pendente', null);
  insert into public.quotes (org_id, project_id, status, payment_plan, sent_at, approved_at, approved_by) values (o, pr_catalogo, 'aprovado', '50_50', now() - interval '30 days', now() - interval '29 days', 'Duda Leal') returning id into q;
  insert into public.quote_items (org_id, quote_id, description, quantity, unit_price_cents) values (o, q, 'Catálogo — 60 fotos still', 1, 1920000);
  insert into public.transactions (org_id, project_id, quote_id, kind, description, amount_cents, due_date, status, paid_at) values
    (o, pr_catalogo, q, 'receita', 'Sinal 50%', 960000, t - 29, 'pago', now() - interval '28 days'),
    (o, pr_catalogo, q, 'receita', 'Saldo 50%', 960000, t - 3, 'atrasado', null);
  insert into public.quotes (org_id, project_id, status, payment_plan, sent_at, approved_at, approved_by) values (o, pr_reels, 'aprovado', 'avista', now() - interval '15 days', now() - interval '14 days', 'Paulo Origem') returning id into q;
  insert into public.quote_items (org_id, quote_id, description, quantity, unit_price_cents) values (o, q, 'Pacote 8 reels', 1, 640000);
  insert into public.transactions (org_id, project_id, quote_id, kind, description, amount_cents, due_date, status, paid_at) values
    (o, pr_reels, q, 'receita', 'Pagamento único', 640000, t - 14, 'pago', now() - interval '13 days');
  insert into public.quotes (org_id, project_id, status, payment_plan, sent_at, approved_at, approved_by) values (o, pr_tola, 'aprovado', '50_50', now() - interval '40 days', now() - interval '38 days', 'Renata Tô Lá') returning id into q;
  insert into public.quote_items (org_id, quote_id, description, quantity, unit_price_cents) values (o, q, 'Vídeo de lançamento 90 s + 3 cortes', 1, 1840000);
  insert into public.transactions (org_id, project_id, quote_id, kind, description, amount_cents, due_date, status, paid_at) values
    (o, pr_tola, q, 'receita', 'Sinal 50%', 920000, t - 38, 'pago', now() - interval '37 days'),
    (o, pr_tola, q, 'receita', 'Saldo 50%', 920000, t + 1, 'pendente', null);
  insert into public.quotes (org_id, project_id, status, payment_plan, sent_at, approved_at, approved_by) values (o, pr_nunes, 'aprovado', 'avista', now() - interval '35 days', now() - interval '34 days', 'Dr. Nunes') returning id into q;
  insert into public.quote_items (org_id, quote_id, description, quantity, unit_price_cents) values (o, q, 'Retratos corporativos — 12 pessoas', 1, 480000);
  insert into public.transactions (org_id, project_id, quote_id, kind, description, amount_cents, due_date, status, paid_at) values
    (o, pr_nunes, q, 'receita', 'Pagamento único', 480000, t - 30, 'pago', now() - interval '30 days');

  -- despesas
  insert into public.transactions (org_id, project_id, kind, category, description, amount_cents, due_date, status, paid_at) values
    (o, pr_clipe, 'despesa', 'trilha', 'Trilha licenciada (Artlist)', 60000, t - 5, 'pago', now() - interval '5 days'),
    (o, pr_clipe, 'despesa', 'locacao', 'Estúdio 2 — Vila Leopoldina', 380000, t, 'pago', now()),
    (o, pr_casamento, 'despesa', 'deslocamento', 'Combustível e pedágio — Campos do Jordão', 42000, t - 20, 'pago', now() - interval '20 days'),
    (o, pr_catalogo, 'despesa', 'equipe', 'Produtora de moda (freela)', 90000, t - 25, 'pago', now() - interval '25 days'),
    (o, null, 'despesa', 'equipamento', 'Assinatura Adobe Creative Cloud', 29000, t - 2, 'pago', now() - interval '2 days');

  -- ---------------- contratos ----------------
  insert into public.contracts (org_id, project_id, title, body, sent_at, signed_at, signed_by_name, signed_by_document, signed_body_hash) values
    (o, pr_clipe, 'Contrato de prestação de serviço audiovisual',
     'CONTRATANTE: Selo Correnteza, CNPJ 11.222.333/0001-81.' || chr(10) || 'CONTRATADA: VISIOART.' || chr(10) || chr(10) ||
     '1. OBJETO' || chr(10) || 'Produção do videoclipe "Clipe — Banda Maré", conforme orçamento aprovado.' || chr(10) || chr(10) ||
     '4. REVISÕES' || chr(10) || 'Estão incluídas 3 rodadas de revisão. Cada rodada adicional custa R$ 450,00.',
     now() - interval '18 days', now() - interval '17 days', 'Marina Costa', '12345678143', repeat('a1', 32)),
    (o, pr_bixiga, 'Termo de cessão de direitos de uso',
     'CEDENTE: VISIOART.' || chr(10) || 'CESSIONÁRIO: Coletivo Bixiga.' || chr(10) || chr(10) || '2. PRAZO DE USO' || chr(10) || '24 meses a partir da entrega.' || chr(10) || chr(10) ||
     '3. MÍDIAS' || chr(10) || 'Redes sociais, festivais e exibição pública gratuita.' || chr(10) || chr(10) || '4. TERRITÓRIO' || chr(10) || 'Brasil.',
     now() - interval '9 days', null, null, null, null);

  -- ---------------- diárias (Clipe) ----------------
  insert into public.shoot_days (org_id, project_id, date, title, call_time, wrap_time, location, notes) values
    (o, pr_clipe, t - 2, 'Externas — Minhocão', '05:30', '15:10', 'Elevado João Goulart, São Paulo', 'Cenas 1, 2 e 7. Concluída.') returning id into sd;
  insert into public.shoot_crew (org_id, shoot_day_id, person_id, role, rate_cents, confirmed) values
    (o, sd, p_bia, 'Direção e fotografia', 0, true), (o, sd, p_rafael, '1º assistente de câmera', 60000, true), (o, sd, p_joao, 'Steadicam', 120000, true);
  insert into public.shoot_equipment (org_id, shoot_day_id, equipment_id, cost_cents) values (o, sd, e_fx6, 0), (o, sd, e_steadi, 80000), (o, sd, e_drone, 0);

  insert into public.shoot_days (org_id, project_id, date, title, call_time, wrap_time, location, notes) values
    (o, pr_clipe, t, 'Estúdio 2', '06:30', '18:00', 'Estúdio 2 · Vila Leopoldina', 'Almoço no local. Devolver kit de luz até 19h.') returning id into sd;
  insert into public.shoot_schedule (org_id, shoot_day_id, time, title, details) values
    (o, sd, '06:30', 'Call da equipe técnica', 'Estúdio 2 · Vila Leopoldina'),
    (o, sd, '07:15', 'Montagem de luz e palco', 'Gaffer: Téo Souza'),
    (o, sd, '08:00', 'Cena 3 — banda no palco', 'Plano geral + travelling'),
    (o, sd, '12:30', 'Almoço', '45 min · catering no local'),
    (o, sd, '13:15', 'Cena 5 — closes do vocalista', 'Lente 85 mm · luz dura'),
    (o, sd, '17:00', 'Desprodução', 'Devolver kit de luz até 19h');
  insert into public.shoot_crew (org_id, shoot_day_id, person_id, role, rate_cents, confirmed) values
    (o, sd, p_bia, 'Direção e fotografia', 0, true), (o, sd, p_livia, 'Produção', 0, true), (o, sd, p_rafael, '1º assistente de câmera', 60000, true),
    (o, sd, p_joao, 'Steadicam', 120000, true), (o, sd, p_teo, 'Gaffer', 70000, true), (o, sd, p_carla, 'Still e making of', 55000, false);
  insert into public.shoot_equipment (org_id, shoot_day_id, equipment_id, cost_cents) values (o, sd, e_fx6, 0), (o, sd, e_luz, 45000), (o, sd, e_audio, 0);

  insert into public.shoot_days (org_id, project_id, date, title, call_time, wrap_time, location, notes) values
    (o, pr_clipe, t + 4, 'Casa da banda — Pinheiros', '16:00', '23:30', 'Rua dos Pinheiros, 800', 'Cenas 6 e 8 · noturna') returning id into sd;
  insert into public.shoot_crew (org_id, shoot_day_id, person_id, role, rate_cents, confirmed) values
    (o, sd, p_bia, 'Direção e fotografia', 0, true), (o, sd, p_rafael, '1º assistente de câmera', 60000, true), (o, sd, p_teo, 'Gaffer', 70000, false);

  -- Documentário: diária marcada
  insert into public.shoot_days (org_id, project_id, date, title, call_time, location) values (o, pr_bixiga, t + 10, 'Feira — manhã', '05:00', 'Rua 13 de Maio, Bixiga') returning id into sd;
  insert into public.shoot_crew (org_id, shoot_day_id, person_id, role, rate_cents, confirmed) values (o, sd, p_bia, 'Direção', 0, true), (o, sd, p_carla, 'Still', 55000, true);

  -- ---------------- revisões ----------------
  -- Clipe: corte final em V3 com comentários abertos
  insert into public.deliverables (org_id, project_id, title) values (o, pr_clipe, 'Corte final 16:9') returning id into d;
  insert into public.deliverable_versions (org_id, deliverable_id, number, video_url, notes, created_at) values
    (o, d, 1, 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', 'Primeiro corte, sem cor.', now() - interval '6 days');
  insert into public.deliverable_versions (org_id, deliverable_id, number, video_url, notes, created_at) values
    (o, d, 2, 'https://vimeo.com/76979871', 'Ajustes da V1 feitos. Cor ainda provisória.', now() - interval '3 days') returning id into v;
  insert into public.review_comments (org_id, version_id, author_name, timecode_seconds, body, resolved, from_client, created_at) values
    (o, v, 'Marina Costa', 8, 'Trocar o logo do selo pela versão nova.', true, true, now() - interval '2 days'),
    (o, v, 'Marina Costa', 40, 'A entrada do refrão está seca, dá pra segurar mais o plano aberto?', true, true, now() - interval '2 days');
  insert into public.deliverable_versions (org_id, deliverable_id, number, video_url, notes, created_at) values
    (o, d, 3, 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', 'Cor final aplicada. Falta só o crédito.', now() - interval '1 day') returning id into v;
  insert into public.review_comments (org_id, version_id, author_name, timecode_seconds, body, resolved, from_client, created_at) values
    (o, v, 'Marina Costa', 72.16, 'Segura 2 segundos a mais nesse plano antes do corte. A entrada do refrão precisa respirar.', false, true, now() - interval '12 minutes'),
    (o, v, 'Marina Costa', 108.64, 'O baixista some nesse trecho. Tem algum take dele que caiba aqui?', false, true, now() - interval '14 minutes'),
    (o, v, 'bia', 160.44, 'Cor do refrão ainda está fria. Puxar para o laranja do palco.', false, false, now() - interval '1 hour'),
    (o, v, 'joao', 185.08, 'O travelling da cena 3 tem um tranco no fim; dá para cortar 4 frames antes.', false, false, now() - interval '2 hours'),
    (o, v, 'Marina Costa', 8.8, 'Logo novo entrou certinho.', true, true, now() - interval '20 hours');
  insert into public.deliverables (org_id, project_id, title) values (o, pr_clipe, 'Teaser vertical 9:16');

  -- Casamento: V2 em revisão
  insert into public.deliverables (org_id, project_id, title) values (o, pr_casamento, 'Filme do casamento') returning id into d;
  insert into public.deliverable_versions (org_id, deliverable_id, number, video_url, created_at) values (o, d, 1, 'https://vimeo.com/76979871', now() - interval '10 days');
  insert into public.deliverable_versions (org_id, deliverable_id, number, video_url, notes, created_at) values
    (o, d, 2, 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', 'Nova trilha e discursos encurtados.', now() - interval '2 days') returning id into v;
  insert into public.review_comments (org_id, version_id, author_name, timecode_seconds, body, from_client, created_at) values
    (o, v, 'Lia Moreira', 95, 'Amamos! Só tirar a parte em que o tio aparece de costas.', true, now() - interval '5 hours'),
    (o, v, 'Lia Moreira', null, 'Dá para colocar o nome dos padrinhos nos créditos?', true, now() - interval '5 hours');

  -- Reels: V1 aguardando o cliente
  insert into public.deliverables (org_id, project_id, title) values (o, pr_reels, 'Reels 1 a 4') returning id into d;
  insert into public.deliverable_versions (org_id, deliverable_id, number, video_url, created_at) values (o, d, 1, 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', now() - interval '1 day');

  -- Tô Lá: aprovado
  insert into public.deliverables (org_id, project_id, title, approved_at, approved_by) values (o, pr_tola, 'Vídeo de lançamento 90 s', now() - interval '2 days', 'Renata Tô Lá') returning id into d;
  insert into public.deliverable_versions (org_id, deliverable_id, number, video_url, created_at) values (o, d, 1, 'https://vimeo.com/76979871', now() - interval '8 days');
  insert into public.deliverable_versions (org_id, deliverable_id, number, video_url, created_at) values (o, d, 2, 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', now() - interval '4 days');

  -- ---------------- entregas ----------------
  insert into public.deliveries (org_id, project_id, title, message, expires_at, require_payment) values
    (o, pr_tola, 'Arquivos finais', 'Obrigado pela parceria! Aqui estão todos os formatos.', t + 30, true) returning id into dl;
  insert into public.delivery_files (org_id, delivery_id, label, url, position) values
    (o, dl, 'Vídeo de lançamento 16:9 · ProRes 422 HQ', 'https://drive.google.com/drive/folders/exemplo-16x9', 0),
    (o, dl, 'Corte 9:16 · H.264 para Reels', 'https://drive.google.com/drive/folders/exemplo-9x16', 1),
    (o, dl, 'Cortes de 15 s (3 arquivos)', 'https://drive.google.com/drive/folders/exemplo-15s', 2);
  insert into public.deliveries (org_id, project_id, title, message, expires_at, require_payment) values
    (o, pr_nunes, 'Retratos tratados', 'Fotos em alta para impressão e versões para LinkedIn.', t + 20, true) returning id into dl;
  insert into public.delivery_files (org_id, delivery_id, label, url) values (o, dl, '12 retratos · JPG alta', 'https://drive.google.com/drive/folders/exemplo-retratos');

  -- ---------------- portfólio e contatos ----------------
  insert into public.portfolio_items (org_id, title, client, year, video_url, position) values
    (o, 'Clipe — Maré', 'Selo Correnteza', 2026, 'https://vimeo.com/76979871', 0),
    (o, 'Lançamento App Tô Lá', 'Tô Lá Tecnologia', 2026, 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', 1),
    (o, 'Feira do Bixiga (trailer)', 'Coletivo Bixiga', 2025, 'https://vimeo.com/76979871', 2);
  insert into public.leads (org_id, name, email, phone, message, created_at) values
    (o, 'Marcos Aurélio', 'marcos@exemplo.com', '11966660001', 'Quero um clipe para o lançamento do EP em fevereiro. Vocês fazem com drone?', now() - interval '3 hours'),
    (o, 'Juliana Prado', 'juliana@exemplo.com', null, 'Vídeo institucional para clínica, uns 2 minutos.', now() - interval '1 day');
end $$;
