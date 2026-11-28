import type { Metadata } from "next";
import Link from "next/link";
import { WaitlistForm } from "@/components/waitlist-form";
import { ArrowRight, CalendarDays, Check, FileSignature, FolderKanban, PackageCheck, ReceiptText, Users, X } from "lucide-react";

export const metadata: Metadata = {
  title: "SETDESK · Sistema para videomaker e produtora",
  description: "O sistema de gestão do videomaker e da produtora pequena: orçamentos, projetos, diárias, equipe, equipamento, agenda, entregas e financeiro num lugar só.",
};

const SIGNUP = "#lista";

const PAINS = [
  { t: "Orçamento feito em cima do outro", hoje: "Você copia o último orçamento, troca o nome e torce para não sobrar o dado do cliente anterior.", nos: "Catálogo com seus serviços e preços. O orçamento sai pronto, com link para o cliente aprovar." },
  { t: "Diária combinada no WhatsApp", hoje: "Horário, endereço e equipe espalhados em áudio. Alguém sempre chega no lugar errado.", nos: "Ordem do dia com horários, local, equipe e equipamento de cada diária, na agenda de todo mundo." },
  { t: "O sinal que ninguém conferiu", hoje: "Os 50% caíram? Alguém olhou o extrato? Ninguém sabe ao certo.", nos: "Sinal e saldo gerados na aprovação, cobrança por Pix ou boleto e baixa automática quando cai." },
  { t: "O job que não deu lucro", hoje: "A diária do freela e o aluguel saíram do seu bolso e sumiram da conta do projeto.", nos: "Diárias, aluguel e despesas entram no projeto. A margem real de cada job aparece pronta." },
];

const MODULES = [
  { Icon: FolderKanban, t: "Projetos", d: "Cada job num quadro por etapa: briefing, pré-produção, captação, pós e entrega. Prazos e atrasos à vista." },
  { Icon: ReceiptText, t: "Financeiro", d: "Receitas, despesas, sinal e saldo, cobrança com baixa automática e margem real por projeto e por tipo de serviço." },
  { Icon: FileSignature, t: "Orçamento e contrato", d: "Briefing por link, orçamento com seu catálogo e aprovação online, contrato com modelos prontos e assinatura." },
  { Icon: Users, t: "Equipe e equipamento", d: "Freelas e núcleo fixo com diária combinada, equipamento próprio e alugado, tudo somando no custo do job." },
  { Icon: CalendarDays, t: "Agenda e diárias", d: "Captações e entregas no calendário, ordem do dia por diária e sincronização com o Google Calendar." },
  { Icon: PackageCheck, t: "Revisão e entrega", d: "Cliente comenta no ponto exato do vídeo, você entrega por link com a sua marca e libera o download após o pagamento." },
];

const AUDIENCE = [
  { t: "Casamento e eventos", d: "Contrato, sinal e entrega do filme sem perder data nem prazo." },
  { t: "Institucional e publicidade", d: "Orçamento profissional, aprovação online e cobrança em dia." },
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
const ALL_IN = ["Projetos e clientes ilimitados", "Equipe, equipamento e agenda", "Orçamento, contrato e entrega", "Cobrança com baixa automática", "Google Calendar e app no celular", "Freelas não contam como usuário"];

const FAQ = [
  { q: "O que dá para gerenciar no SETDESK?", a: "Clientes, orçamentos, contratos, projetos por etapa, diárias com equipe e equipamento, agenda, entregas, cobranças, despesas e a margem de cada job. Também tem página de portfólio e publicação nas redes." },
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
          <a href={SIGNUP} className="sd-btn sd-btn-primary sd-btn-sm">Lista de espera</a>
        </div>
      </header>

      <section className="lp-hero">
        <span className="lp-pill"><span className="sd-tc-dot" /> Feito para videomaker e produtora</span>
        <h1>Toda a produtora.<br /><em>Num lugar só.</em></h1>
        <p className="lp-lead">O sistema de gestão do videomaker e da produtora pequena: orçamentos, projetos, diárias, equipe, equipamento, agenda, entregas e financeiro. Sem planilha, sem caderno, sem caçar coisa no WhatsApp.</p>
        <div className="lp-ctas">
          <a href={SIGNUP} className="sd-btn sd-btn-primary">Entrar na lista de espera <ArrowRight size={18} /></a>
          <a href="#por-dentro" className="sd-btn sd-btn-secondary">Ver por dentro</a>
        </div>
        <p className="lp-fine">Vagas abrindo aos poucos · grátis para entrar na lista</p>
        <div className="lp-shot lp-shot-hero">
          {/* eslint-disable-next-line @next/next/no-img-element -- print do produto */}
          <img fetchPriority="high" decoding="async" src="/lp/painel.webp" alt="Painel do SETDESK com recebido do mês, gráfico dos últimos 12 meses e próximas entregas" width={1600} height={920} />
        </div>
      </section>

      <section className="lp-sec lp-narrow">
        <p className="lp-kicker">Em uma frase</p>
        <h2>O que é o SETDESK?</h2>
        <p className="lp-lead">É o sistema de gestão de quem vive de vídeo: o comercial, o operacional e o financeiro da produtora no mesmo lugar. Não é editor e não é um CRM genérico. Ele segue o caminho de um job de verdade, do orçamento à diária, à entrega e ao dinheiro na conta.</p>
      </section>

      <section className="lp-sec">
        <p className="lp-kicker">Perrengues</p>
        <h2>Você filma bem.<br />A gestão é que pesa.</h2>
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
        <h2>A produtora inteira,<br />sem planilha.</h2>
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
            <img loading="lazy" decoding="async" src="/lp/projetos.webp" alt="Quadro de projetos por etapa: briefing, pré-produção, captação, pós-produção e entrega" width={1600} height={920} />
            <figcaption>Projetos por etapa de audiovisual, do briefing à entrega.</figcaption>
          </figure>
          <figure className="lp-shot">
            {/* eslint-disable-next-line @next/next/no-img-element -- print do produto */}
            <img loading="lazy" decoding="async" src="/lp/financeiro.webp" alt="Financeiro do projeto com receita, recebido, custos e margem real" width={1600} height={920} />
            <figcaption>Margem real do job, com diárias e aluguel descontados.</figcaption>
          </figure>
          <figure className="lp-shot lp-phone">
            {/* eslint-disable-next-line @next/next/no-img-element -- print do produto */}
            <img loading="lazy" decoding="async" src="/lp/celular.webp" alt="SETDESK no celular, instalado como app" width={390} height={844} />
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
        <p className="lp-lead">Projetos e clientes ilimitados em todos os planos.</p>
        <div className="lp-grid lp-grid-3">
          {PLANS.map((p) => (
            <article key={p.n} className={`lp-card lp-plan ${p.hi ? "is-hi" : ""}`}>
              {p.hi && <span className="lp-badge">Mais escolhido</span>}
              <h3>{p.n}</h3>
              <p>{p.who}</p>
              <p className="lp-people">{p.people}</p>
              <p className="lp-price">Preço de lançamento em breve</p>
              <ul>{ALL_IN.map((f) => <li key={f}><Check size={15} aria-hidden /> {f}</li>)}</ul>
              <a href={SIGNUP} className={`sd-btn ${p.hi ? "sd-btn-primary" : "sd-btn-secondary"} justify-center`}>Entrar na lista de espera</a>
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

      <section id="lista" className="lp-final">
        <p className="lp-kicker">Lista de espera</p>
        <h2>Chega de tocar a produtora<br />no improviso.</h2>
        <p className="lp-lead">O SETDESK está abrindo vagas aos poucos. Entre na lista e seja avisado primeiro.</p>
        <WaitlistForm />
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
