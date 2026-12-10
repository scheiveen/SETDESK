# Agenda: visões Dia, Semana e Mês

## O que mudou
- No topo da Agenda: seletor **Dia | Semana | Mês**, botão **Hoje** e setas que andam 1 dia, 1 semana ou 1 mês conforme a visão.
- Rótulo do período: "10 de dezembro de 2026", "7 a 13 de dezembro" (com o ano quando não é o ano atual ou a semana vira o ano) e "Dezembro de 2026".
- Estado na URL: `/agenda?v=dia|semana|mes&d=YYYY-MM-DD`. O link antigo `/agenda?m=YYYY-MM` continua abrindo o Mês.
- **Dia:** lista em ordem de horário (dia inteiro primeiro), com horário de início e fim (call/wrap da diária, início/fim do evento Google), tipo e local.
- **Semana:** 7 colunas no computador; no celular, lista por dia com os títulos inteiros. Clicar no nome do dia abre o Dia.
- **Mês:** a grade de sempre.
- Banco e Google buscam só o intervalo da visão (1 dia, 7 dias ou as 6 semanas da grade).
- Sem `?v=`: **Mês no computador** e **Semana no celular** (detectado pelo user agent). No celular a grade do mês tem células de ~50 px e corta os títulos em "Entre…"/"06:3…"; a Semana mostra horário e título inteiros e o Mês continua a um toque.
- Novo evento (`&novo=`), editar evento Google (`&ev=`), links para diária/projeto e o botão Conectar Google Calendar seguem iguais. Depois de salvar, a Agenda volta para a mesma visão, no dia do evento; apagar volta para a tela de onde saiu.

## Arquivos
- `src/lib/agenda-view.ts` (+ `agenda-view.test.ts`): leitura da URL, intervalo, passo, rótulo e ordem por horário.
- `src/app/(app)/agenda/page.tsx`: seletor e as três visões.
- `src/app/(app)/agenda-actions.ts`: redirecionamento para a visão certa.

## Como testar
1. `/agenda` no computador abre o Mês; no celular, a Semana.
2. Alternar Dia/Semana/Mês mantém o dia; Hoje volta para hoje; as setas andam conforme a visão.
3. `/agenda?m=2027-02` abre Fevereiro de 2027.
4. Com o Google conectado: Novo evento, editar e apagar evento em cada visão.

## Precisa de aprovação
Nada de banco, migration ou variável de ambiente. Só falta revisar e subir.
