import { Contact, Legal } from "@/components/legal";

export const metadata = { title: "Termos de uso · SETDESK" };

export default function Terms() {
  return (
    <Legal title="Termos de uso">
      <p>Ao criar uma conta ou usar o SETDESK, você concorda com estes termos.</p>

      <h2>O serviço</h2>
      <p>O SETDESK ajuda videomakers e produtoras a organizar orçamentos, contratos, diárias, revisões, entregas e financeiro. Algumas funções dependem de serviços de terceiros (Google Calendar, Asaas), sujeitos aos termos deles.</p>

      <h2>Sua conta</h2>
      <ul>
        <li>Você é responsável pelos dados que cadastra e pelo acesso da sua equipe.</li>
        <li>Mantenha sua senha em segurança e avise-nos se suspeitar de uso indevido.</li>
        <li>Os dados da sua produtora são seus. Você pode exportá-los ou pedir a exclusão.</li>
      </ul>

      <h2>Uso adequado</h2>
      <p>Não use o SETDESK para atividades ilegais, para enviar conteúdo de terceiros sem autorização ou para tentar acessar dados de outras produtoras.</p>

      <h2>Cobranças</h2>
      <p>As cobranças aos seus clientes são feitas pela sua própria conta Asaas. Taxas e repasses seguem o contrato entre você e o Asaas.</p>

      <h2>Contratos e assinaturas</h2>
      <p>Os modelos de contrato são um ponto de partida. Revise-os com um advogado para o seu caso. O SETDESK registra data, nome e hash da assinatura eletrônica, mas não presta assessoria jurídica.</p>

      <h2>Disponibilidade</h2>
      <p>Trabalhamos para manter o serviço no ar, mas podem ocorrer interrupções para manutenção ou por falhas de terceiros.</p>

      <h2>Alterações</h2>
      <p>Podemos atualizar estes termos. Mudanças relevantes serão avisadas no próprio sistema.</p>

      <h2>Contato</h2>
      <p><Contact /></p>
    </Legal>
  );
}
