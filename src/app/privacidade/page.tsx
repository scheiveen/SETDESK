import { Contact, Legal, type Section } from "@/components/legal";

export const metadata = { title: "Política de privacidade · SETDESK" };

const ext = (href: string, label: string) => <a href={href} target="_blank" rel="noreferrer">{label}</a>;

const sections: Section[] = [
  {
    id: "quem-somos",
    title: "Quem somos",
    summary: "O SETDESK é o responsável pelos dados da sua conta. Fale com a gente pelo e-mail do fim da página.",
    body: (
      <>
        <p>O SETDESK é um sistema de gestão para videomakers e produtoras: orçamentos, contratos, agenda, diárias, equipe, revisão de vídeo, entregas e financeiro.</p>
        <p>Para os dados de cadastro e uso da sua conta, o SETDESK é o <b>controlador</b>, nos termos da Lei Geral de Proteção de Dados (Lei 13.709/2018, a LGPD). O canal do <b>encarregado pelo tratamento de dados</b> é o e-mail <Contact />.</p>
      </>
    ),
  },
  {
    id: "a-quem-se-aplica",
    title: "A quem esta política se aplica",
    body: (
      <ul>
        <li><b>Quem usa o SETDESK:</b> donos, admins e membros de uma produtora.</li>
        <li><b>Clientes das produtoras:</b> quem abre um link enviado pela produtora (orçamento, contrato, briefing, revisão ou entrega).</li>
        <li><b>Equipe e freelancers</b> que a produtora cadastra para diárias e pagamentos.</li>
        <li><b>Visitantes</b> do site, da lista de espera e dos portfólios públicos das produtoras.</li>
      </ul>
    ),
  },
  {
    id: "papeis",
    title: "Quem decide sobre cada dado",
    summary: "Os dados que a produtora cadastra sobre clientes e equipe são da produtora. O SETDESK só guarda e processa esses dados para ela.",
    body: (
      <>
        <p>Quando uma produtora cadastra clientes, pessoas da equipe, freelancers, projetos e lançamentos financeiros, é ela quem decide o que cadastrar e para quê. Nesses casos, a produtora é a <b>controladora</b> e o SETDESK atua como <b>operador</b>: tratamos esses dados só para prestar o serviço à produtora, seguindo as instruções dela.</p>
        <p>Se você é cliente ou freelancer de uma produtora e quer exercer seus direitos sobre esses dados, fale primeiro com ela. Se preferir, escreva para nós que encaminhamos o pedido.</p>
      </>
    ),
  },
  {
    id: "dados",
    title: "Dados que coletamos",
    body: (
      <>
        <h3>Da sua conta</h3>
        <ul>
          <li>Nome, e-mail, foto de perfil (opcional) e preferências, como cor de destaque e menu.</li>
          <li>Se você entra com o Google, recebemos nome, e-mail e foto da conta Google.</li>
        </ul>
        <h3>Da produtora</h3>
        <ul>
          <li>Nome, logo, cidade, contatos públicos, bio e endereço do portfólio.</li>
          <li>Para contratos e cobranças: razão social, CPF ou CNPJ, endereço, representante legal, chave Pix e dados bancários, se a produtora preencher.</li>
          <li>Cor e fundo escolhidos para as páginas enviadas aos clientes.</li>
        </ul>
        <h3>Do trabalho cadastrado pela produtora</h3>
        <ul>
          <li>Clientes (nome, empresa, e-mail, telefone, documento e endereço), projetos, orçamentos, contratos, briefings, diárias, equipe, equipamentos, entregas, lançamentos financeiros e comentários de revisão.</li>
          <li>Pessoas da equipe e freelancers: nome, contato, função, valor da diária e se a diária foi paga.</li>
        </ul>
        <h3>Dos links enviados aos clientes</h3>
        <ul>
          <li><b>Aprovação de orçamento ou de corte:</b> nome de quem aprovou, data e hora.</li>
          <li><b>Assinatura de contrato:</b> nome, CPF ou CNPJ, data e hora, e um código (hash) do texto assinado.</li>
          <li><b>Briefing e comentários de revisão:</b> as respostas e os comentários escritos.</li>
          <li><b>Contato pelo portfólio:</b> nome, e-mail, WhatsApp e a mensagem.</li>
        </ul>
        <h3>Técnicos</h3>
        <ul>
          <li>Registros de acesso (endereço IP, navegador, data e hora), usados para segurança e para cumprir o Marco Civil da Internet.</li>
          <li>Métricas de desempenho do site, agregadas e sem identificar você.</li>
          <li>Se você liga os avisos no celular: o endereço de inscrição de notificações do seu navegador.</li>
        </ul>
      </>
    ),
  },
  {
    id: "finalidades",
    title: "Para que usamos e com qual base legal",
    summary: "Usamos os dados para o SETDESK funcionar. Não vendemos dados e não usamos para publicidade.",
    body: (
      <ul>
        <li><b>Prestar o serviço</b> a você e à sua equipe: guardar e mostrar os dados, gerar documentos e links, enviar e-mails e avisos do sistema. Base legal: execução de contrato.</li>
        <li><b>Cobrar a assinatura do SETDESK.</b> Base legal: execução de contrato.</li>
        <li><b>Enviar, em nome da produtora, lembretes de cobrança e avisos de entrega</b> aos clientes dela, quando ela liga essas funções. Base legal: execução do contrato com a produtora, que é a controladora desses dados.</li>
        <li><b>Segurança e prevenção de fraude</b>, como registros de acesso e bloqueio de abuso. Base legal: legítimo interesse e cumprimento de obrigação legal.</li>
        <li><b>Cumprir obrigações legais e fiscais</b> e atender ordens de autoridades. Base legal: cumprimento de obrigação legal.</li>
        <li><b>Lista de espera e aviso de lançamento.</b> Base legal: consentimento, que você pode retirar a qualquer momento.</li>
      </ul>
    ),
  },
  {
    id: "google",
    title: "Google Calendar",
    body: (
      <>
        <p>Se você conectar sua conta Google (no login com Google ou em Configurações → Integrações), o SETDESK pede acesso à sua agenda para:</p>
        <ul>
          <li>mostrar seus compromissos na Agenda do SETDESK;</li>
          <li>criar, editar e apagar eventos quando você pede isso dentro do SETDESK;</li>
          <li>colocar na sua agenda as diárias de gravação e os prazos de entrega dos seus projetos, e mantê-los atualizados.</li>
        </ul>
        <p>Os eventos que o SETDESK cria são marcados, e o sistema só altera ou apaga automaticamente esses eventos. Seus outros compromissos só mudam quando você edita pelo SETDESK. Não guardamos cópia dos seus compromissos do Google: eles são lidos na hora em que você abre a Agenda. Guardamos apenas o token de acesso, acessível só à sua conta.</p>
        <p>O uso e a transferência de informações recebidas das APIs do Google pelo SETDESK seguem a {ext("https://developers.google.com/terms/api-services-user-data-policy", "Política de Dados do Usuário dos Serviços de API do Google")}, incluindo os requisitos de Uso Limitado. Não usamos dados do Google para publicidade, não os vendemos e não os usamos para treinar modelos de inteligência artificial.</p>
        <p>Você pode desconectar a qualquer momento em Configurações → Integrações (o acesso é revogado no Google na hora) ou em {ext("https://myaccount.google.com/permissions", "myaccount.google.com/permissions")}.</p>
      </>
    ),
  },
  {
    id: "ia",
    title: "Claude, ChatGPT e outros assistentes de IA",
    summary: "Só existe se você conectar. O SETDESK nunca manda dados para uma IA por conta própria.",
    body: (
      <>
        <p>Você pode conectar o SETDESK a um assistente de IA (como Claude ou ChatGPT) em Configurações → Integrações. A conexão só existe se você autorizar, e cada pessoa autoriza a própria conta. Depois disso, quando você pede algo ao assistente, ele consulta no SETDESK o que a sua conta já vê (projetos, clientes, agenda e financeiro) e pode criar clientes, projetos, diárias e orçamentos em rascunho. Ele não apaga dados, não cancela cobranças e não envia nada aos seus clientes.</p>
        <p>Os dados lidos pelo assistente vão para a empresa que o oferece (Anthropic, OpenAI ou outra que você escolher) e seguem a política de privacidade dela. Você desconecta a qualquer momento em Configurações → Integrações ou nas configurações do próprio assistente.</p>
      </>
    ),
  },
  {
    id: "pagamentos",
    title: "Pagamentos e cobranças",
    body: (
      <ul>
        <li><b>Assinatura do SETDESK:</b> o pagamento é processado pelo Asaas. Os dados do cartão são digitados e guardados pelo Asaas; o SETDESK não vê nem guarda o número do cartão.</li>
        <li><b>Cobranças da produtora aos clientes dela:</b> quando a produtora conecta a própria conta Asaas, enviamos ao Asaas os dados do cliente necessários para gerar a cobrança (nome, documento, e-mail e valor). A chave da conta Asaas fica guardada e só o dono e os admins da produtora têm acesso a ela.</li>
      </ul>
    ),
  },
  {
    id: "compartilhamento",
    title: "Com quem compartilhamos",
    summary: "Só com os serviços que fazem o SETDESK funcionar, e com autoridades quando a lei exige.",
    body: (
      <>
        <p>Usamos estes fornecedores, que tratam dados em nosso nome e só para isso:</p>
        <ul>
          <li><b>Supabase:</b> banco de dados, login e arquivos (como fotos de perfil e logos).</li>
          <li><b>Vercel:</b> hospedagem do site e métricas de desempenho.</li>
          <li><b>Resend:</b> envio de e-mails do sistema.</li>
          <li><b>Asaas:</b> pagamento da assinatura e, quando a produtora conecta, as cobranças dela.</li>
          <li><b>Google:</b> login com Google e agenda, quando você conecta.</li>
          <li><b>Zernio:</b> publicação nas redes sociais, quando a produtora conecta.</li>
          <li><b>Serviços de notificação</b> da Apple, do Google e da Mozilla, para entregar os avisos no celular que você ligar.</li>
          <li><b>O assistente de IA</b> que você mesmo conectar.</li>
        </ul>
        <p>Dentro de uma produtora, as pessoas convidadas veem os dados da produtora conforme o papel de cada uma (dono, admin ou membro). Também podemos compartilhar dados quando a lei ou uma ordem judicial exigir. Não vendemos dados pessoais.</p>
      </>
    ),
  },
  {
    id: "transferencia",
    title: "Transferência internacional",
    body: <p>Os servidores do banco de dados e da hospedagem ficam nos Estados Unidos. Essa transferência é feita com as garantias previstas no art. 33 da LGPD, como as cláusulas de proteção de dados dos contratos com esses fornecedores, e com o mesmo nível de segurança descrito nesta política.</p>,
  },
  {
    id: "cookies",
    title: "Cookies e armazenamento no navegador",
    summary: "Só usamos o necessário para o login e a tela funcionarem. Nada de cookies de publicidade.",
    body: (
      <ul>
        <li><b>Cookies de sessão:</b> mantêm você logado com segurança.</li>
        <li><b>Convite:</b> guarda por até 7 dias o convite de equipe que você abriu antes de entrar.</li>
        <li><b>Volta para a autorização:</b> guarda por 15 minutos a tela de conexão do Claude ou do ChatGPT, para voltar a ela depois do login.</li>
        <li><b>No próprio navegador (armazenamento local):</b> tema claro ou escuro e o último jeito de entrar que você usou.</li>
      </ul>
    ),
  },
  {
    id: "retencao",
    title: "Por quanto tempo guardamos",
    body: (
      <ul>
        <li><b>Dados da conta e da produtora:</b> enquanto a conta estiver ativa. Se a assinatura vencer, os dados ficam guardados para você voltar. Quando você pede a exclusão da conta, apagamos os dados em até 30 dias.</li>
        <li><b>Registros de assinatura de contrato e dados financeiros:</b> podem ser guardados pelo prazo que a lei exige (por exemplo, prazos fiscais e de defesa em processos), mesmo após a exclusão da conta.</li>
        <li><b>Registros de acesso:</b> pelo prazo exigido pelo Marco Civil da Internet.</li>
        <li><b>Links de entrega:</b> deixam de funcionar na data definida pela produtora.</li>
        <li><b>Lista de espera:</b> até o lançamento ou até você pedir para sair.</li>
      </ul>
    ),
  },
  {
    id: "seguranca",
    title: "Segurança",
    body: (
      <>
        <ul>
          <li>Conexão criptografada (HTTPS) em todo o site.</li>
          <li>Isolamento de dados por produtora no próprio banco: uma produtora não consegue ler os dados de outra.</li>
          <li>Links enviados aos clientes usam códigos aleatórios difíceis de adivinhar.</li>
          <li>Senhas guardadas de forma cifrada pelo serviço de login; ninguém do SETDESK vê sua senha.</li>
          <li>Chaves de integração acessíveis só ao dono e aos admins da produtora.</li>
        </ul>
        <p>Nenhum sistema é 100% seguro. Se acontecer um incidente que possa causar risco ou dano relevante, avisaremos as pessoas afetadas e a Autoridade Nacional de Proteção de Dados (ANPD), como a lei determina.</p>
      </>
    ),
  },
  {
    id: "direitos",
    title: "Seus direitos",
    summary: "Você pode pedir acesso, correção, cópia ou exclusão dos seus dados pelo e-mail. Respondemos em até 15 dias.",
    body: (
      <>
        <p>Pela LGPD (art. 18), você pode pedir:</p>
        <ul>
          <li>confirmação de que tratamos seus dados e acesso a eles;</li>
          <li>correção de dados incompletos, errados ou desatualizados;</li>
          <li>anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desacordo com a lei;</li>
          <li>portabilidade (uma cópia dos seus dados para levar a outro serviço);</li>
          <li>eliminação dos dados tratados com base no seu consentimento;</li>
          <li>informação sobre com quem compartilhamos seus dados;</li>
          <li>revogação do consentimento e oposição a tratamentos que você considere irregulares.</li>
        </ul>
        <p>Para exercer qualquer direito, escreva para <Contact />. Podemos pedir uma confirmação de identidade antes de atender. O SETDESK não toma decisões sobre você de forma apenas automatizada. Você também pode reclamar à ANPD.</p>
      </>
    ),
  },
  {
    id: "menores",
    title: "Menores de idade",
    body: <p>O SETDESK é um serviço profissional, feito para maiores de 18 anos. Não coletamos de propósito dados de crianças e adolescentes.</p>,
  },
  {
    id: "alteracoes",
    title: "Mudanças nesta política",
    body: <p>Podemos atualizar esta política quando o SETDESK mudar ou a lei exigir. A data no topo mostra a última versão. Mudanças relevantes serão avisadas no próprio sistema ou por e-mail.</p>,
  },
];

export default function Privacy() {
  return (
    <Legal
      kicker="Privacidade"
      title="Política de privacidade"
      intro={<p>Quais dados o SETDESK trata, para quê, com quem compartilha e quais são os seus direitos, em linguagem direta.</p>}
      sections={sections}
    />
  );
}
