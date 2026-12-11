import { Contact, Legal } from "@/components/legal";

export const metadata = { title: "Política de privacidade · SETDESK" };

export default function Privacy() {
  return (
    <Legal title="Política de privacidade">
      <p>O SETDESK é um sistema de gestão para videomakers e produtoras: orçamentos, contratos, diárias, revisão de vídeo, entregas e financeiro. Esta política explica quais dados tratamos, para quê e quais são os seus direitos, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>

      <h2>Dados que coletamos</h2>
      <ul>
        <li><b>Conta:</b> nome, e-mail e foto de perfil (opcional). Se você entrar com Google, recebemos seu nome, e-mail e foto da conta Google.</li>
        <li><b>Dados da produtora e do trabalho:</b> clientes, projetos, orçamentos, contratos, diárias, equipe, equipamentos, lançamentos financeiros e comentários de revisão que você e sua equipe cadastram.</li>
        <li><b>Dados de clientes da produtora:</b> quando um cliente aprova um orçamento, assina um contrato, responde um briefing ou comenta um vídeo pelos links enviados, registramos o que ele preencheu, a data e o hash de assinatura.</li>
        <li><b>Dados técnicos:</b> registros de acesso necessários para segurança e funcionamento.</li>
      </ul>

      <h2>Google Calendar</h2>
      <p>Se você conectar sua conta Google (no login com Google ou em Configurações → Integrações), o SETDESK pede acesso à sua agenda para:</p>
      <ul>
        <li>mostrar seus compromissos na Agenda do SETDESK;</li>
        <li>criar, editar e apagar eventos quando você pede isso dentro do SETDESK;</li>
        <li>colocar na sua agenda as diárias de gravação e os prazos de entrega dos seus projetos, e mantê-los atualizados.</li>
      </ul>
      <p>Os eventos que o SETDESK cria são marcados, e o sistema só altera ou apaga automaticamente esses eventos; seus outros compromissos só mudam quando você edita pelo SETDESK. Não guardamos cópia dos seus compromissos do Google: eles são lidos na hora em que você abre a Agenda. Guardamos apenas o token de acesso, criptografado em trânsito e acessível só à sua conta.</p>
      <p>O uso e a transferência de informações recebidas das APIs do Google pelo SETDESK seguem a <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noreferrer">Política de Dados do Usuário dos Serviços de API do Google</a>, incluindo os requisitos de Uso Limitado. Não usamos dados do Google para publicidade, não os vendemos e não os usamos para treinar modelos de inteligência artificial.</p>
      <p>Você pode desconectar a qualquer momento em Configurações → Integrações (o acesso é revogado no Google na hora) ou em <a href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">myaccount.google.com/permissions</a>.</p>

      <h2>Claude, ChatGPT e outros assistentes de IA</h2>
      <p>Você pode conectar o SETDESK a um assistente de IA (como Claude ou ChatGPT) em Configurações → Integrações. A conexão só existe se você autorizar, e cada pessoa autoriza a própria conta. Depois disso, quando você pede algo ao assistente, ele consulta no SETDESK o que a sua conta já vê (projetos, clientes, agenda e financeiro) e pode criar clientes, projetos, diárias e orçamentos em rascunho. Ele não apaga dados, não cancela cobranças e não envia nada aos seus clientes.</p>
      <p>Os dados lidos pelo assistente vão para a empresa que o oferece (Anthropic, OpenAI ou outra que você escolher) e seguem a política de privacidade dela. O SETDESK não envia dados a nenhuma IA por conta própria. Você desconecta a qualquer momento em Configurações → Integrações ou nas configurações do próprio assistente.</p>

      <h2>Para que usamos os dados</h2>
      <ul>
        <li>Fazer o SETDESK funcionar para você e sua equipe (base legal: execução de contrato).</li>
        <li>Gerar cobranças pelo Asaas, quando a produtora conecta a própria conta Asaas.</li>
        <li>Segurança, prevenção de fraude e cumprimento de obrigações legais.</li>
      </ul>

      <h2>Com quem compartilhamos</h2>
      <p>Só com os serviços necessários para operar o sistema: Supabase (banco de dados e autenticação), Vercel (hospedagem), Google (quando você conecta a agenda), Asaas (quando a produtora conecta a cobrança) e o assistente de IA que você mesmo conectar. Não vendemos dados pessoais.</p>

      <h2>Por quanto tempo guardamos</h2>
      <p>Enquanto sua conta estiver ativa. Ao excluir a conta, apagamos os dados em até 30 dias, salvo o que a lei obrigar a guardar.</p>

      <h2>Seus direitos</h2>
      <p>Você pode pedir acesso, correção, portabilidade ou exclusão dos seus dados, e revogar consentimentos, escrevendo para <Contact />.</p>

      <h2>Segurança</h2>
      <p>Usamos conexão criptografada (HTTPS), isolamento de dados por produtora no banco e acesso restrito às chaves de integração.</p>

      <h2>Contato</h2>
      <p>Dúvidas sobre privacidade: <Contact />.</p>
    </Legal>
  );
}
