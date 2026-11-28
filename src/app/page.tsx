import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Clapperboard, FileSignature, MessageSquareText, PackageCheck, ReceiptText, Share2, X } from "lucide-react";

export const metadata: Metadata = {
  title: "SETDESK · Sistema para videomaker e produtora",
  description: "Orçamento aprovado, contrato assinado, sinal no Pix e revisão no minuto exato do vídeo. O sistema de gestão do videomaker e da produtora pequena.",
};

const SIGNUP = "/login";

const PAINS = [
  { t: "Ajuste perdido no WhatsApp", hoje: "O cliente manda um áudio: “no 1:32 muda a música”. Vira caça ao tesouro no chat.", nos: "Ele comenta no 1:32 da v2, no próprio vídeo. Você marca como resolvido." },
  { t: "A sexta revisão de graça", hoje: "O contrato não dizia nada sobre rodadas. Você refaz calado.", nos: "O sistema mostra “rodada 3 de 3” e oferece a rodada extra com o preço do contrato." },
  { t: "O sinal que ninguém conferiu", hoje: "Os 50% caíram? Alguém olhou o extrato? Ninguém sabe.", nos: "Cobrança por Pix, boleto ou cartão com baixa automática. Caiu, aparece pago." },
  { t: "O job que não deu lucro", hoje: "A diária do freela saiu do seu bolso e sumiu da conta do projeto.", nos: "Diárias, aluguel e despesas entram no projeto. A margem real aparece pronta." },
];

const MODULES = [
  { Icon: FileSignature, t: "Briefing, orçamento e contrato", d: "Briefing por link, orçamento com seu catálogo e aprovação online, contrato com assinatura e cláusula de rodadas." },
  { Icon: MessageSquareText, t: "Revisão no timecode", d: "O cliente assiste e comenta no segundo exato. Versões numeradas, checklist de ajustes e aprovação registrada." },
  { Icon: Clapperboard, t: "Projetos e diárias", d: "Quadro por etapa de audiovisual, ordem do dia, equipe e equipamento de cada diária, agenda no Google." },
  { Icon: PackageCheck, t: "Entrega com a sua marca", d: "Link de entrega com prazo de validade e download liberado só depois do pagamento final." },
  { Icon: ReceiptText, t: "Cobrança e margem real", d: "Sinal e saldo (50/50, 30/70, parcelado), baixa automática pelo Asaas e margem por projeto." },
  { Icon: Share2, t: "Portfólio e redes", d: "Página de portfólio com vídeo e captura de contato, e post agendado nas redes direto do sistema." },
];

const AUDIENCE = [
  { t: "Casamento e eventos", d: "Contrato, sinal e entrega do filme sem perder data nem prazo." },
  { t: "Institucional e publicidade", d: "Orçamento profissional, revisão com a agência e cobrança em dia." },
  { t: "Clipe e documentário", d: "Diárias, equipe e equipamento de cada gravação no mesmo lugar." },
  { t: "Social e reels", d: "Vários entregáveis por mês, cada um com sua versão e aprovação." },
  { t: "Videomaker solo", d: "Do primeiro contato à cobrança, sem planilha e sem caderno." },
  { t: "Produtora de 2 a 10", d: "Núcleo fixo e freelas por diária, com o custo de cada um no projeto." },
];

const PLANS = [
  { n: "Solo", who: "Para quem faz tudo sozinho", people: "1 pessoa" },
  { n: "Produtora", who: "Para o núcleo fixo pequeno", people: "Até 3 pessoas", hi: true },
  { n: "Estúdio", who: "Para a produtora estruturada", people: "Até 10 pessoas" },
];
const ALL_IN = ["Projetos e clientes ilimitados", "Revisão no timecode", "Orçamento, contrato e entrega", "Cobrança com baixa automática", "Google Calendar e app no celular", "Freelas não contam como usuário"];

const FAQ = [
  { q: "Onde ficam os vídeos da revisão?", a: "Onde você já hospeda: Vimeo, YouTube, Google Drive ou link direto do arquivo. O SETDESK guarda o link e os comentários no timecode." },
  { q: "O cliente precisa criar conta?", a: "Não. Ele recebe um link para aprovar o orçamento, assinar o contrato, comentar o vídeo ou baixar a entrega." },
  { q: "Como funciona a cobrança?", a: "Você conecta a sua conta do Asaas e gera Pix, boleto ou cartão a partir do financeiro. Quando o cliente paga, a parcela é baixada sozinha." },
  { q: "Funciona no celular?", a: "Sim. É um app web: abra no navegador e adicione à tela de início. Abre em tela cheia, como um app, no Android e no iPhone." },
  { q: "Conecta com a minha agenda?", a: "Sim. Entrando com Google, sua agenda já fica conectada: você vê seus compromissos no SETDESK e as diárias e entregas aparecem no Google Calendar." },
  { q: "Freelancer conta como usuário?", a: "Não. Freela chamado por diária só recebe a ordem do dia e o link do projeto. Usuário é quem trabalha no sistema." },
  { q: "Os contratos têm validade?", a: "A assinatura registra nome, data e um código de verificação do documento. Os modelos são um ponto de partida: revise com um advogado para o seu caso." },
];

export default function Landing() {
  return (
    <div className="lp" data-theme="ilha">
      <header className="lp-nav">
        <Link href="/" aria-label="SETDESK">
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
          <img src="/brand/setdesk-logo-horizontal-negativo.svg" alt="SETDESK" width={132} height={16} />
        </Link>
        <nav className="hidden gap-7 md:flex">
          <a href="#modulos">Módulos</a><a href="#para-quem">Para quem</a><a href="#planos">Planos</a><a href="#duvidas">Dúvidas</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className="sd-btn sd-btn-ghost sd-btn-sm">Entrar</Link>
          <Link href={SIGNUP} className="sd-btn sd-btn-primary sd-btn-sm">Criar conta</Link>
        </div>
      </header>

      <section className="lp-hero">
        <span className="lp-pill"><span className="sd-tc-dot" /> Feito para videomaker e produtora</span>
        <h1>Orça. Grava. Revisa.<br /><em>Recebe.</em></h1>
        <p className="lp-lead">Orçamento aprovado, contrato assinado, sinal no Pix e revisão no minuto exato do vídeo. Do briefing à entrega, num lugar só.</p>
        <div className="lp-ctas">
          <Link href={SIGNUP} className="sd-btn sd-btn-primary">Começar 14 dias grátis <ArrowRight size={18} /></Link>
          <a href="#por-dentro" className="sd-btn sd-btn-secondary">Ver por dentro</a>
        </div>
        <p className="lp-fine">Sem cartão para testar · cancela quando quiser</p>
        <div className="lp-shot lp-shot-hero">
          {/* eslint-disable-next-line @next/next/no-img-element -- print do produto */}
          <img src="/lp/painel.webp" alt="Painel do SETDESK com recebido do mês, gráfico dos últimos 12 meses e próximas entregas" width={1600} height={920} />
        </div>
      </section>

      <section className="lp-sec lp-narrow">
        <p className="lp-kicker">Em uma frase</p>
        <h2>O que é o SETDESK?</h2>
        <p className="lp-lead">É o sistema de gestão de quem vive de vídeo. Não é editor e não é mais um CRM: ele foi feito em volta do jeito que um job anda, do orçamento à pré-produção, diária, edição, revisão do cliente e entrega, com o financeiro junto.</p>
      </section>

      <section className="lp-sec">
        <p className="lp-kicker">Perrengues</p>
        <h2>Você filma bem.<br />O resto é que pesa.</h2>
        <div className="lp-grid lp-grid-2">
          {PAINS.map((p) => (
            <article key={p.t} className="lp-card">
              <h3>{p.t}</h3>
              <p className="lp-before"><X size={16} aria-hidden /> <span><b>Hoje:</b> {p.hoje}</span></p>
              <p className="lp-after"><Check size={16} aria-hidden /> <span><b>No SETDESK:</b> {p.nos}</span></p>
            </article>
          ))}
        </div>
      </section>

      <section id="modulos" className="lp-sec">
        <p className="lp-kicker">Módulos</p>
        <h2>O set inteiro,<br />sem planilha.</h2>
        <div className="lp-grid lp-grid-3">
          {MODULES.map(({ Icon, t, d }) => (
            <article key={t} className="lp-card">
              <span className="lp-icon"><Icon size={22} strokeWidth={1.75} /></span>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="por-dentro" className="lp-sec">
        <p className="lp-kicker">Por dentro</p>
        <h2>Cada job no seu lugar.<br />Cada real na conta.</h2>
        <div className="lp-showcase">
          <figure className="lp-shot">
            {/* eslint-disable-next-line @next/next/no-img-element -- print do produto */}
            <img src="/lp/projetos.webp" alt="Quadro de projetos por etapa: briefing, pré-produção, captação, pós-produção e entrega" width={1600} height={920} />
            <figcaption>Projetos por etapa de audiovisual, do briefing à entrega.</figcaption>
          </figure>
          <figure className="lp-shot">
            {/* eslint-disable-next-line @next/next/no-img-element -- print do produto */}
            <img src="/lp/financeiro.webp" alt="Financeiro do projeto com receita, recebido, custos e margem real" width={1600} height={920} />
            <figcaption>Margem real do job, com diárias e aluguel descontados.</figcaption>
          </figure>
          <figure className="lp-shot lp-phone">
            {/* eslint-disable-next-line @next/next/no-img-element -- print do produto */}
            <img src="/lp/celular.webp" alt="SETDESK no celular, instalado como app" width={390} height={844} />
            <figcaption>No celular, como app.</figcaption>
          </figure>
        </div>
      </section>

      <section id="para-quem" className="lp-sec">
        <p className="lp-kicker">Para quem</p>
        <h2>Para qual videomaker<br />o SETDESK serve?</h2>
        <div className="lp-grid lp-grid-3">
          {AUDIENCE.map((a) => (
            <article key={a.t} className="lp-card"><h3>{a.t}</h3><p>{a.d}</p></article>
          ))}
        </div>
      </section>

      <section id="planos" className="lp-sec">
        <p className="lp-kicker">Planos</p>
        <h2>Tudo incluso.<br />Só muda quantas pessoas.</h2>
        <p className="lp-lead">Projetos e clientes ilimitados em todos os planos. Teste 14 dias com tudo liberado.</p>
        <div className="lp-grid lp-grid-3">
          {PLANS.map((p) => (
            <article key={p.n} className={`lp-card lp-plan ${p.hi ? "is-hi" : ""}`}>
              {p.hi && <span className="lp-badge">Mais escolhido</span>}
              <h3>{p.n}</h3>
              <p>{p.who}</p>
              <p className="lp-people">{p.people}</p>
              <p className="lp-price">Preço de lançamento em breve</p>
              <ul>{ALL_IN.map((f) => <li key={f}><Check size={15} aria-hidden /> {f}</li>)}</ul>
              <Link href={SIGNUP} className={`sd-btn ${p.hi ? "sd-btn-primary" : "sd-btn-secondary"} justify-center`}>Testar 14 dias grátis</Link>
            </article>
          ))}
        </div>
        <p className="lp-fine">Pix ou cartão · anual com desconto · cancela quando quiser · seus dados ficam salvos</p>
      </section>

      <section id="duvidas" className="lp-sec lp-narrow">
        <p className="lp-kicker">Dúvidas</p>
        <h2>Perguntas frequentes</h2>
        <div className="lp-faq">
          {FAQ.map((f) => (
            <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
          ))}
        </div>
      </section>

      <section className="lp-final">
        <h2>Cada revisão de graça<br />é lucro indo embora.</h2>
        <p className="lp-lead">Organize o próximo job no SETDESK. 14 dias com tudo liberado.</p>
        <div className="lp-ctas">
          <Link href={SIGNUP} className="sd-btn sd-btn-primary">Começar agora <ArrowRight size={18} /></Link>
          <a href="#planos" className="sd-btn sd-btn-secondary">Ver planos</a>
        </div>
      </section>

      <footer className="lp-foot">
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
        <img src="/brand/setdesk-logo-horizontal-negativo.svg" alt="SETDESK" width={110} height={14} />
        <p>Do briefing à entrega, tudo no set.</p>
        <nav className="flex gap-5"><Link href="/privacidade">Privacidade</Link><Link href="/termos">Termos</Link><Link href="/login">Entrar</Link></nav>
        <p>© 2026 SETDESK</p>
      </footer>
    </div>
  );
}
