# Dia do lançamento

Tudo já está pronto atrás de uma chave. Na ordem:

1. **Asaas de produção**
   - Ative a chave Pix na conta real do Asaas (sem ela o checkout não gera QR code).
   - Copie a chave da API de produção e rode `sh .env.asaas.sh production`.
   - Publique de novo e clique em **Admin → Assinaturas → Conectar webhook**.
2. **Abrir os preços**: rodar `supabase/lancamento/abrir-precos.sql` no banco. Antes disso, visitantes não conseguem ler os preços. O mesmo arquivo fecha a lista de espera (quem entrasse depois ainda ganharia o preço de fundador).
3. **Abrir o app**: na Vercel, criar `NEXT_PUBLIC_LAUNCHED=1` em Production e publicar de novo (Redeploy). Para conferir antes, só você vê: o preview da branch `lancamento` já tem essa variável.
4. **Avisar a lista de espera**: Admin → Lista de espera → Copiar e-mails. Diga que quem criar a conta com **o mesmo e-mail** da lista ganha o preço de fundador (30% a menos enquanto a assinatura estiver ativa).

## Lançamento em duas etapas

- `NEXT_PUBLIC_LAUNCHED=1` (ligado em produção desde 30/11/2026): abre cadastro e app para todos. A página inicial continua com a lista de espera.
- `NEXT_PUBLIC_LP_OPEN=1` (só no preview `lancamento` por enquanto): mostra na página inicial "Começar grátis" e os preços. Para ligar em produção: criar a variável em Production, rodar `supabase/lancamento/abrir-precos.sql` e publicar de novo.

## O que muda com as duas ligadas

- **Página inicial**: botões "Começar grátis" e "Testar 14 dias grátis" no lugar da lista de espera, link "Entrar", preços nos planos (mensal e anual), pergunta "Tem teste grátis?" e bloco final "Comece hoje" no lugar do formulário da lista.
- **/criar-conta**: cadastro com 14 dias grátis, sem cartão (antes do lançamento, volta para o login).
- **/login**: "Ainda não tem conta? Criar conta".
- **App**: qualquer pessoa entra (antes, só administradores); teste vencido ou pagamento atrasado bloqueia e leva para Assinatura.
