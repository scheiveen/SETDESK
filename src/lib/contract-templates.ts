// Modelos de contrato (ponto de partida; o texto é editável antes do envio).
// Os campos {{...}} são preenchidos com os dados do projeto. Recomenda-se revisão por advogado.

export const TEMPLATES = {
  servico: {
    title: "Contrato de prestação de serviço audiovisual",
    body: `CONTRATANTE: {{cliente}}, inscrito(a) sob o CPF/CNPJ {{cliente_documento}}, com endereço em {{cliente_endereco}}{{cliente_responsavel}}.
CONTRATADA: {{produtora_razao}}, inscrita sob o CPF/CNPJ {{produtora_documento}}, com endereço em {{produtora_endereco}}, neste ato representada por {{produtora_responsavel}}.

1. OBJETO
A CONTRATADA prestará serviços de produção audiovisual para o projeto "{{projeto}}", conforme o orçamento aprovado.

2. VALOR E PAGAMENTO
O valor total é de {{valor}}, pago da seguinte forma: {{pagamento}}.
{{dados_pagamento}}
O atraso no pagamento suspende a entrega dos arquivos finais até a regularização.

3. PRAZO
A entrega final está prevista para {{entrega}}, contada a partir da aprovação do orçamento e do recebimento do sinal. Atrasos causados por falta de material, aprovações ou informações do CONTRATANTE estendem o prazo na mesma medida.

4. REVISÕES
Estão incluídas {{rodadas}} rodadas de revisão. Cada rodada adicional custa {{rodada_extra}}. Uma rodada é o conjunto de ajustes enviados de uma vez sobre uma versão. Mudanças de roteiro, de conceito ou novas captações não são revisão e serão orçadas à parte.

5. APROVAÇÃO
A aprovação de cada versão é registrada pela plataforma, com nome, data e hora de quem aprovou.

6. ARQUIVOS BRUTOS
O material bruto não faz parte da entrega, salvo se previsto no orçamento.

7. CANCELAMENTO
Em caso de cancelamento pelo CONTRATANTE após a aprovação, o sinal não será devolvido e os custos já realizados serão cobrados.

8. FORO
Fica eleito o foro da comarca da CONTRATADA para dirimir questões deste contrato.

{{data}}`,
  },
  cessao: {
    title: "Termo de cessão de direitos de uso",
    body: `CEDENTE: {{produtora_razao}}, CPF/CNPJ {{produtora_documento}}, com endereço em {{produtora_endereco}}.
CESSIONÁRIO: {{cliente}}, CPF/CNPJ {{cliente_documento}}, com endereço em {{cliente_endereco}}.

1. OBJETO
O CEDENTE cede ao CESSIONÁRIO o direito de uso das obras audiovisuais produzidas no projeto "{{projeto}}".

2. PRAZO DE USO
[Indique: ex. 12 meses a partir da entrega / prazo indeterminado].

3. MÍDIAS
[Indique: ex. redes sociais orgânicas, anúncios pagos, TV, site, eventos].

4. TERRITÓRIO
[Indique: ex. Brasil / mundial].

5. RESERVAS
O CEDENTE mantém o direito de exibir as obras em seu portfólio, salvo acordo em contrário por escrito. Usos fora do prazo, das mídias ou do território acima dependem de nova autorização e podem ser cobrados.

6. CRÉDITOS
[Indique se o crédito da produtora é obrigatório].

{{data}}`,
  },
  imagem: {
    title: "Autorização de uso de imagem e voz",
    body: `Eu, abaixo identificado(a), autorizo {{produtora}} e {{cliente}} a usar minha imagem e voz captadas no projeto "{{projeto}}".

1. A autorização vale para as mídias e o território de veiculação da obra, pelo prazo de [indique o prazo].
2. A autorização é gratuita, salvo acordo escrito em contrário.
3. A imagem não será usada de forma que atente contra minha honra, reputação ou dignidade.

Esta autorização é assinada eletronicamente com nome completo e CPF.

{{data}}`,
  },
} as const;

export type TemplateKey = keyof typeof TEMPLATES;

export function fillTemplate(body: string, values: Record<string, string>) {
  return body.replace(/\{\{(\w+)\}\}/g, (m, k: string) => values[k] ?? m);
}
