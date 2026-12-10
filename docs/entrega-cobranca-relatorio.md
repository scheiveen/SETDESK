# Cobrança e relatório do mês — entrega da branch `feat/cobranca-relatorio`

Nada foi publicado: sem push, sem deploy, sem migration aplicada. Tudo abaixo depende de aprovação do Erick.

## O que foi feito

### A) Lembretes de cobrança
- **Regra** (`src/lib/cobranca.ts`, testada em `src/lib/cobranca.test.ts`): cada parcela de projeto em aberto
  (sinal, saldo, parcelas; status `pendente` ou `atrasado`) recebe e-mail **2 dias antes**, **no dia** e
  **3 dias depois** do vencimento. Datas no fuso de São Paulo.
  - Se o cron falhar num dia, o lembrete sai no dia seguinte (1 dia de tolerância), nunca mais tarde.
  - Nunca manda uma etapa velha depois de uma mais nova.
  - Cobrança criada no próprio dia da etapa não recebe aquela etapa (ex.: sinal que vence na aprovação
    não leva "vence hoje" no mesmo dia; leva o "3 dias depois" se continuar em aberto).
  - Paga, cancelada, sem vencimento, de projeto cancelado ou cliente sem e-mail: não recebe.
- **E-mail**: o app não tinha envio de e-mail (o "e-mail de avisos do SETDESK" do commit 28af2bb é só o
  endereço que o Asaas usa para avisar falhas do webhook). Foi criado `src/lib/email.ts`, que usa a API HTTP do
  **Resend** (sem dependência nova). Remetente com o nome da produtora, `reply-to` = e-mail de contato dela.
  O texto leva o link da fatura do Asaas (`invoice_url`) ou, se não houver, a chave Pix da produtora.
- **Registro** (tabela `billing_reminders`): uma linha por parcela + etapa (`unique`), com status
  `enviando/enviado/falhou`. Falha é tentada de novo no dia seguinte (até 3 vezes). Membros da produtora só leem.
- **Liga/desliga por produtora**: coluna `organizations.billing_reminders` (padrão **ligado**), em
  Configurações › Formas de pagamento › "Lembretes de cobrança".
- **WhatsApp**: em cada parcela em aberto (Financeiro e aba Financeiro do projeto) há o botão
  **"Lembrar no WhatsApp"** (wa.me, mesmo `whatsappLink` do app) com texto pronto: valor, vencimento
  ("vence em", "vence hoje" ou "venceu em") e link de pagamento. Vai para o telefone do cliente do projeto.
- **Disparo**: `GET /api/cron/cobrancas`, protegido por `Authorization: Bearer <CRON_SECRET>` (formato que o
  cron da Vercel envia). A rota usa só a chave pública do Supabase; as funções `billing_reminder_*` no banco
  conferem o mesmo segredo contra um hash sha256 guardado em `cron_secrets` (ninguém pela API lê essa tabela).
  `?dry=1` lista o que sairia sem enviar nem gravar.
- `vercel.json` ganhou o bloco `crons` (todo dia 12:00 UTC = 09:00 em São Paulo). **Só entra em vigor no
  próximo deploy.** `/api/cron/` foi liberada no `proxy.ts` (senão redirecionava para /login).

### B) Relatório do mês (`/financeiro`)
- O seletor de mês já existia; os cartões agora são **Recebido, Pendente, Vencido e Despesas do mês**.
- Novo cartão **"Relatório de <mês>"** com, por tipo de serviço (Vídeo, Foto, Vídeo + Foto): recebido,
  pendente, vencido, receita, custos e **margem** (R$ e %). Embaixo: despesas gerais e resultado do mês.
- Cálculo em `src/lib/report.ts` (testado em `src/lib/report.test.ts`):
  - Recebido = pago com data de pagamento no mês (convertida para São Paulo).
  - Pendente = em aberto, vence no mês e ainda não venceu. Vencido = em aberto e vencimento no mês já passou.
  - Receita do tipo = parcelas que vencem no mês. Custos = despesas do projeto com data no mês + equipe e
    aluguel das diárias do mês. Margem = receita − custos.
- **Limitações explicadas na própria tela**: projeto com receita no mês sem custo lançado aparece com margem
  cheia; parcelas sem vencimento ficam fora de pendente/vencido; despesas gerais e receitas sem projeto não têm
  tipo (entram só no resultado). O cartão "Vencidas" continua mostrando todas as vencidas (todos os meses).
- O antigo cartão "Margem por tipo de serviço" (acumulado de sempre) foi substituído pelo relatório do mês;
  "Margem por projeto" continua igual.

### C) Download só depois do pagamento final
- **Já existia e está correto**, nada foi alterado:
  - Opção "Liberar download só depois do pagamento final" em cada entrega (ligada por padrão; coluna
    `deliveries.require_payment`).
  - **Servidor**: a página `/e/[token]` lê tudo pela função `get_delivery` (security definer). Com a opção ligada
    e qualquer parcela `pendente`/`atrasado` no projeto, a função devolve `files: []` (os links nem saem do banco)
    e só mostra o valor que falta e os links de pagamento. `delivery_files` tem RLS só para membros, então o
    visitante anônimo não consegue ler os links por outro caminho.
  - **Tela**: mostra o cadeado e "Falta R$ X"; no app, a aba Entrega mostra "Aguardando R$ X".
  - Com a baixa automática do Asaas, o download libera sozinho quando a última parcela é paga.

## Como testar
1. `npm test` (regras de data dos lembretes e do relatório), `npm run lint`, `npm run build`.
2. Num banco de teste (não produção), aplicar a migration e cadastrar o segredo (ver abaixo).
3. `npm run dev` com `CRON_SECRET`, `RESEND_API_KEY` e `EMAIL_FROM` no ambiente e:
   - `curl -H "Authorization: Bearer $CRON_SECRET" "http://localhost:3000/api/cron/cobrancas?dry=1"` → lista o que sairia.
   - sem o header → 401.
   - sem `?dry=1` → envia e grava em `billing_reminders`; rodar de novo não repete.
4. Financeiro: trocar de mês nas setas e conferir os cartões e o relatório; botão "Lembrar no WhatsApp" numa parcela.
5. Configurações › Formas de pagamento: desligar os lembretes → `?dry=1` não lista mais as parcelas da produtora.

## Migration a aplicar
`supabase/migrations/20261209100000_lembretes_cobranca.sql` (só arquivo; **não foi aplicada**):
- coluna `organizations.billing_reminders boolean default true`;
- tabelas `cron_secrets` (hash do segredo) e `billing_reminders` (registro);
- funções `cron_ok`, `billing_reminder_candidates`, `billing_reminder_claim`, `billing_reminder_done`.

Depois de aplicar, cadastrar o hash do segredo (uma vez, no SQL Editor):
```sql
insert into public.cron_secrets (name, secret_hash)
values ('cobrancas', encode(sha256(convert_to('<CRON_SECRET>', 'UTF8')), 'hex'));
```
**Ordem importa:** aplicar a migration **antes** do deploy desta branch (as telas leem `billing_reminders`).

## Variáveis a criar na Vercel
- `CRON_SECRET` — texto aleatório de 16+ caracteres (ex.: `openssl rand -hex 32`). O mesmo valor vai no SQL acima.
- `RESEND_API_KEY` e `EMAIL_FROM` (ex.: `SETDESK <cobranca@setdesk.app.br>`, com o domínio verificado no Resend).
  Sem elas a rota responde 503 e nada é enviado (o `?dry=1` funciona).

## O que fica para o Erick decidir
- **Provedor de e-mail**: o código usa Resend. Trocar por outro (Postmark, SES, SMTP) é mexer só em `src/lib/email.ts`.
- **Remetente**: domínio do SETDESK com o nome da produtora (como está) ou domínio próprio de cada produtora.
- **Horário do cron** (09:00 de São Paulo) e se lembretes também devem ir para produtoras com assinatura bloqueada
  (hoje vão, se a opção estiver ligada).
- **Asaas também notifica**: se a produtora deixou as notificações do Asaas ligadas, o cliente pode receber
  aviso duplicado. Decidir se o SETDESK desliga as do Asaas ao criar o cliente (`notificationDisabled`).
- **Entrega sem cobrança lançada**: com "só depois do pagamento" ligado e nenhuma parcela no projeto, o download
  fica liberado (não há nada pendente). Manter assim ou exigir ao menos uma parcela paga?
- Aprovar: aplicar a migration, criar as variáveis, cadastrar o hash e fazer o deploy (o cron só passa a rodar aí).
