import Link from "next/link";
import { Contact, Legal, type Section } from "@/components/legal";

export const metadata = { title: "Termos de uso · SETDESK" };

const sections: Section[] = [
  {
    id: "aceitacao",
    title: "Aceitação",
    body: (
      <>
        <p>Estes termos regem o uso do SETDESK. Ao criar uma conta, aceitar um convite ou usar o sistema, você concorda com eles e com a <Link href="/privacidade">Política de privacidade</Link>. Se não concordar, não use o SETDESK.</p>
        <p>Para usar, você precisa ter 18 anos ou mais. Se usa em nome de uma produtora ou empresa, você declara que pode aceitar estes termos por ela.</p>
      </>
    ),
  },
  {
    id: "servico",
    title: "O serviço",
    body: (
      <>
        <p>O SETDESK ajuda videomakers e produtoras a organizar o trabalho: briefings, orçamentos, contratos, agenda, diárias, equipe, equipamentos, revisão de vídeo, entregas, portfólio e financeiro.</p>
        <p>Algumas funções dependem de serviços de terceiros, como Google Calendar, Asaas, Zernio e assistentes de IA. Esses serviços têm termos próprios, e o funcionamento deles não depende só do SETDESK.</p>
      </>
    ),
  },
  {
    id: "conta",
    title: "Sua conta e sua equipe",
    summary: "Você cuida do acesso da sua conta e do que a sua equipe faz nela.",
    body: (
      <ul>
        <li>Use dados verdadeiros no cadastro e mantenha seu e-mail atualizado.</li>
        <li>Guarde sua senha com cuidado e não compartilhe sua conta. Cada pessoa da equipe deve ter o próprio acesso, por convite.</li>
        <li>O dono e os admins da produtora decidem quem entra e quem sai, e respondem pelo que a equipe faz no sistema.</li>
        <li>O número de pessoas segue o plano contratado.</li>
        <li>Avise-nos pelo e-mail de contato se suspeitar de uso indevido da sua conta.</li>
      </ul>
    ),
  },
  {
    id: "planos",
    title: "Teste grátis, planos e pagamento",
    summary: "14 dias grátis, sem cartão. Depois, assinatura mensal ou anual paga antes do período.",
    body: (
      <ul>
        <li><b>Teste grátis:</b> 14 dias, sem precisar de cartão. Ao fim do teste, o acesso fica bloqueado até você escolher um plano. Seus dados continuam guardados.</li>
        <li><b>Planos:</b> os preços e o que cada plano inclui estão na página inicial e em Configurações → Assinatura. A cobrança é feita antes de cada período, mensal ou anual, e se renova sozinha.</li>
        <li><b>Pagamento:</b> processado pelo Asaas, por Pix, boleto ou cartão, conforme as opções disponíveis.</li>
        <li><b>Atraso:</b> há 7 dias de tolerância depois do vencimento. Passado esse prazo, o acesso fica bloqueado até o pagamento, sem perda de dados.</li>
        <li><b>Mudança de preço:</b> avisamos com pelo menos 30 dias de antecedência. O novo valor vale a partir da renovação seguinte.</li>
      </ul>
    ),
  },
  {
    id: "cancelamento",
    title: "Cancelamento e reembolso",
    body: (
      <ul>
        <li>Você pode cancelar a qualquer momento escrevendo para <Contact />. Não há multa.</li>
        <li>Ao cancelar, o acesso continua até o fim do período já pago, e não há cobrança nova.</li>
        <li>Na primeira contratação, você pode desistir em até 7 dias após o pagamento e receber o valor de volta.</li>
        <li>Fora desse caso, não devolvemos valores proporcionais de períodos já iniciados.</li>
      </ul>
    ),
  },
  {
    id: "dados",
    title: "Seus dados e conteúdos",
    summary: "O que você cadastra é seu. Só usamos para fazer o SETDESK funcionar para você.",
    body: (
      <>
        <p>Os dados, textos, logos, arquivos e links que você e sua equipe cadastram continuam sendo seus. Você nos dá apenas a permissão necessária para guardar, processar e mostrar esse conteúdo a quem você escolher (sua equipe e seus clientes), enquanto usar o SETDESK.</p>
        <p>Você pode pedir uma cópia dos seus dados ou a exclusão da conta pelo e-mail de contato. Os prazos de exclusão estão na <Link href="/privacidade#retencao">Política de privacidade</Link>.</p>
      </>
    ),
  },
  {
    id: "clientes",
    title: "Clientes, equipe e links públicos",
    body: (
      <ul>
        <li>Quando a produtora cadastra clientes, freelancers e pessoas da equipe, ela é responsável por ter uma base legal para isso e por informar essas pessoas, como pede a LGPD.</li>
        <li>O conteúdo dos orçamentos, contratos, briefings, entregas e do portfólio é definido pela produtora, que responde por ele perante os clientes dela.</li>
        <li>Os links enviados aos clientes podem ser abertos por qualquer pessoa que os tenha. Envie apenas para quem deve ver.</li>
      </ul>
    ),
  },
  {
    id: "cobrancas",
    title: "Cobranças aos seus clientes",
    body: <p>As cobranças que a produtora faz aos clientes dela passam pela conta Asaas da própria produtora. O SETDESK não é parte desse negócio, não recebe, não guarda e não repassa esse dinheiro. Taxas, prazos de repasse, estornos e disputas seguem o contrato entre a produtora e o Asaas e a relação entre a produtora e o cliente.</p>,
  },
  {
    id: "contratos",
    title: "Contratos e assinatura eletrônica",
    summary: "Os modelos de contrato são um ponto de partida. Revise com um advogado.",
    body: (
      <>
        <p>Os modelos de contrato do SETDESK servem de ponto de partida e não substituem orientação jurídica. Revise cada contrato para o seu caso. O SETDESK não presta assessoria jurídica.</p>
        <p>A assinatura pelo link é uma assinatura eletrônica simples: registramos o nome, o CPF ou CNPJ, a data e a hora, e um código (hash) do texto assinado. Ela vale entre as partes que a aceitam como forma de assinatura (Medida Provisória 2.200-2/2001, art. 10, § 2º). Ela não usa certificado digital ICP-Brasil.</p>
      </>
    ),
  },
  {
    id: "integracoes",
    title: "Integrações",
    body: <p>Google Calendar, Asaas, Zernio e assistentes de IA (como Claude e ChatGPT) só funcionam se você conectar. Ao conectar, você também aceita os termos desses serviços. Você pode desconectar a qualquer momento em Configurações → Integrações. Não respondemos por falhas, mudanças ou cobranças desses serviços.</p>,
  },
  {
    id: "uso",
    title: "Uso proibido",
    summary: "Nada de ilegal, de abuso ou de tentar acessar o que não é seu.",
    body: (
      <>
        <p>Não é permitido usar o SETDESK para:</p>
        <ul>
          <li>atividades ilegais, fraude ou cobranças indevidas;</li>
          <li>publicar ou enviar conteúdo sem ter os direitos sobre ele, ou que viole direitos de terceiros;</li>
          <li>enviar spam ou mensagens em massa não solicitadas;</li>
          <li>tentar acessar dados de outras produtoras, burlar limites do plano ou a segurança do sistema;</li>
          <li>copiar, revender ou fazer engenharia reversa do SETDESK, ou sobrecarregá-lo com acessos automatizados.</li>
        </ul>
      </>
    ),
  },
  {
    id: "propriedade",
    title: "Propriedade intelectual",
    body: <p>A marca SETDESK, o software, o visual e os textos do sistema são nossos. Estes termos não transferem nenhum desses direitos a você, só a permissão de usar o SETDESK enquanto sua conta estiver ativa. Os vídeos, fotos e conteúdos da produtora são dela.</p>,
  },
  {
    id: "disponibilidade",
    title: "Disponibilidade e suporte",
    body: (
      <>
        <p>Trabalhamos para manter o SETDESK no ar e seguro, mas podem acontecer interrupções para manutenção ou por falhas de fornecedores e da internet. Sempre que possível, avisamos manutenções com antecedência.</p>
        <p>Os vídeos e arquivos finais ficam nos serviços onde você os hospeda (YouTube, Vimeo, Google Drive e outros). Guarde sempre uma cópia do seu material. O suporte é feito pelo e-mail de contato.</p>
      </>
    ),
  },
  {
    id: "responsabilidade",
    title: "Limites de responsabilidade",
    body: (
      <>
        <p>O SETDESK é uma ferramenta de organização. As decisões de negócio, os valores cobrados, os contratos e a relação com os seus clientes e a sua equipe são de responsabilidade da produtora.</p>
        <p>Na medida permitida pela lei, não respondemos por lucros cessantes, perda de negócios ou danos indiretos, nem por falhas de serviços de terceiros. Quando houver responsabilidade nossa, ela fica limitada ao valor pago ao SETDESK nos 12 meses anteriores ao fato. Nada nestes termos limita direitos que o Código de Defesa do Consumidor garante a quem for consumidor.</p>
      </>
    ),
  },
  {
    id: "suspensao",
    title: "Suspensão e encerramento",
    body: <p>Podemos suspender ou encerrar contas que violem estes termos ou a lei, de preferência com aviso prévio. Em casos graves, como fraude ou risco à segurança de outras pessoas, a suspensão pode ser imediata. Você pode encerrar sua conta quando quiser, pelo e-mail de contato.</p>,
  },
  {
    id: "alteracoes",
    title: "Mudanças nestes termos",
    body: <p>Podemos atualizar estes termos. Mudanças relevantes serão avisadas no próprio sistema ou por e-mail, com pelo menos 15 dias de antecedência. Se continuar usando o SETDESK depois disso, você concorda com a nova versão. Se não concordar, pode cancelar.</p>,
  },
  {
    id: "lei",
    title: "Lei e foro",
    body: <p>Estes termos seguem as leis do Brasil. Para quem é consumidor, vale o foro do seu domicílio. Nos demais casos, fica eleito o foro da Comarca de Bom Retiro, Santa Catarina.</p>,
  },
];

export default function Terms() {
  return (
    <Legal
      kicker="Termos"
      title="Termos de uso"
      intro={<p>As regras para usar o SETDESK: o que oferecemos, o que você pode esperar e o que cabe a cada um.</p>}
      sections={sections}
    />
  );
}
