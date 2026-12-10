# Navegação mais rápida (Agenda, Painel, Projetos, Financeiro)

## O que pesava em cada clique da Agenda (Dia, Semana, Mês, setas)

Cada clique é uma navegação por URL renderizada na função (cle1, Ohio). Do Brasil, só a ida e volta até a função custa cerca de 130 ms. Dentro da função, as chamadas eram **6 idas sequenciais**:

1. `auth.getUser()`: ida ao servidor de auth (o proxy já validava o JWT com `getClaims`);
2. produtora + assinatura;
3. `google_connections`, em paralelo com diárias e entregas;
4. POST `oauth2.googleapis.com/token` (refresh do token **a cada clique**);
5. GET `calendar/v3/events` (100 a 300 ms, a mais cara);
6. `syncIfStale`: mais uma query **depois** de tudo, antes de responder.

E nada do período seguinte vinha pré-carregado: só o esqueleto da rota (`loading.tsx`).

## O que mudou

- `requireOrg` usa `getClaims()` (JWT ES256 verificado localmente, com a JWKS em cache no processo) no lugar de `getUser()`. O usuário (id, e-mail, user_metadata) vem das claims. Foto, cor e menu continuam aparecendo na hora: `updateUserMeta` renova a sessão depois de `updateUser`.
- O portão (`requireOrg`) roda **em paralelo** com as queries da página (Agenda, Painel, Financeiro, Projetos). O RLS já limita os dados ao usuário, e o redirect continua igual.
- Layout: `pendingReviews` e `isPlatformAdmin` em paralelo.
- Google: o access token fica em cache até 1 minuto antes de vencer (chave: hash do refresh token). Os eventos ficam em cache por 60 s, por usuário e período. Criar, editar ou apagar evento limpa o cache do usuário e troca o cookie `sd_gcal_v`, que entra na chave e invalida as outras instâncias.
- `syncIfStale` saiu do caminho crítico: o `synced_at` vem na mesma query da conexão, e a sincronização roda em `after()`, num `<Suspense>` à parte.
- A Agenda carrega os dados num `"use cache: private"` (60 s, só no navegador da sessão). Os links de visões e períodos vizinhos (Dia/Semana/Mês, Hoje, ← →) usam `prefetch={true}`, então os dados chegam antes do clique e a troca é imediata. As actions de evento chamam `revalidatePath("/agenda")`, que limpa esse cache.
- Clique sem prefetch pronto: o botão mostra uma barrinha pulsando (`useLinkStatus`), sem pular layout.

## Como testar (precisa de login)

1. Abra a Agenda com o Google conectado e espere 1 a 2 s. No DevTools → Rede, aparecem os prefetches de `/agenda?v=…&d=…`.
2. Clique em → e ←, depois em Dia, Semana e Mês: a tela troca sem esqueleto.
3. Crie um evento: ele aparece na hora. Edite e apague: idem.
4. Mude a cor ou o menu em Configurações: o menu e a cor mudam na hora.
5. Na Vercel → Logs: a Agenda não faz mais POST em `oauth2.googleapis.com/token` a cada clique.

## Custo e decisões

- Cada visita à Agenda dispara até 5 prefetches com dados, ou seja, 5 invocações da função. Com o cache do Google, a maioria não chama o Google.
- Um evento criado direto no Google (fora do SETDESK) leva até cerca de 1 min para aparecer.
- A região continua em cle1: o Supabase está em us-east-2. Os ~130 ms Brasil ↔ Ohio de cada navegação não somem; o prefetch os esconde nos períodos vizinhos.

## Também nesta branch: rolagem horizontal e esqueletos (celular, 390px)

- **Rolagem horizontal** (`sd-hscroll` + `HScroll`): abas do projeto e do Admin, quadro de Projetos, tabelas do Orçamento e do Financeiro. A barra fica escondida, sem `overflow-y` (acabou a barra vertical), com padding para a sombra e o foco da aba ativa. Tem snap e esmaecido nas bordas quando há mais conteúdo para o lado, e a aba ativa rola sozinha para a vista. A linha das abas passou a ser fundo, não borda, então a aba ativa continua cobrindo a linha.
- **Esqueletos**: cada `loading.tsx` tem uma variante que segue a tela real. Exemplos: Painel com anel, 3 mini cartões, barras e pipeline; Agenda em lista no celular e em grade no computador; Projetos com quadro de colunas de 220px. Toda barra tem `max-w-full`, e as linhas flex usam `min-w-0 flex-1`.
- Conferido com Chrome headless a 390px, numa página de prévia temporária (não commitada): scrollWidth = 390 nas 25 variantes, nas abas e na tabela.
- Como ver: no celular, abra um projeto e arraste as abas. Depois troque de tela: o esqueleto já tem o formato da página.
