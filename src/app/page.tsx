import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import { WaitlistForm } from "@/components/waitlist-form";
import { LAUNCHED, LP_OPEN } from "@/lib/launch";
import { publicPlans } from "@/lib/public-plans";
import { formatBRL } from "@/lib/format";
import { Flap, LpFx } from "@/components/lp-fx";
import { LpDemos } from "@/components/lp-demos";
import "./lp.css";

export const metadata: Metadata = {
  title: "SETDESK · Sistema de gestão para videomaker e produtora",
  description: "O sistema de gestão do videomaker e da produtora pequena: orçamentos, projetos, diárias, equipe, equipamento, agenda, entregas e financeiro num lugar só.",
};

const LISTA = "#lista";
// Antes do lançamento tudo leva à lista de espera; depois, ao cadastro com teste grátis (src/lib/launch.ts).
const CTA = LP_OPEN ? { href: "/criar-conta", label: "Testar 14 dias grátis", short: "Começar grátis" } : { href: LISTA, label: "Entrar na lista de espera", short: "Lista de espera" };

const PLACES = [
  { bg: "/lp/bg-mesa.webp", word: "No escritório." },
  { bg: "/lp/bg-case.webp", word: "No set." },
  { bg: "/lp/bg-asfalto.webp", word: "Na estrada.", hi: true },
];

const PAINS = [
  { t: "Orçamento feito em cima do outro", hoje: "Você copia o último, troca o nome e torce para não sobrar dado do cliente anterior.", nos: "Catálogo com seus serviços e preços. O orçamento sai pronto, com link para o cliente aprovar." },
  { t: "Diária combinada no WhatsApp", hoje: "Horário, endereço e equipe espalhados em áudio. Alguém sempre chega no lugar errado.", nos: "Ordem do dia com horários, local, equipe e equipamento, na agenda de todo mundo." },
  { t: "O sinal que ninguém conferiu", hoje: "Os 50% caíram? Alguém olhou o extrato? Ninguém sabe ao certo.", nos: "Sinal e saldo gerados na aprovação, cobrança por Pix e baixa automática." },
  { t: "O job que não deu lucro", hoje: "A diária do freela e o aluguel saíram do seu bolso e sumiram da conta.", nos: "Diárias, aluguel e despesas entram no projeto. A margem real aparece pronta." },
];

const MODULES = [
  { short: "Projetos", color: "#FF4D17", img: "/lp/projetos.webp", t: "Cada job no seu lugar.", d: "Um quadro por etapa de audiovisual, do briefing à entrega. Prazos, atrasos e o próximo passo à vista.", b: ["Briefing, pré, captação, pós e entrega", "Arrasta o card e muda a etapa", "Atrasos destacados sozinhos"] },
  { short: "Financeiro", color: "#34D399", img: "/lp/financeiro.webp", t: "Cada real na conta certa.", d: "Receitas, despesas, sinal e saldo. A margem real de cada job, já com diárias e aluguel descontados.", b: ["Cobrança por Pix e boleto (Asaas)", "Baixa automática quando cai", "Margem por projeto e por serviço"] },
  { short: "Orçamento", color: "#A78BFA", img: "/lp/orcamento.webp", t: "Orçou, o cliente aprova.", d: "Monte com o seu catálogo, mande o link e receba a aprovação online. O contrato sai com os mesmos dados.", b: ["Catálogo com seus preços", "Aprovação online pelo cliente", "Contrato com assinatura"] },
  { short: "Diárias", color: "#FBBF24", img: "/lp/diaria.webp", t: "A diária redondinha.", d: "Ordem do dia com cronograma, equipe e equipamento. Cada um sabe onde estar e o custo entra no projeto.", b: ["Equipe e freelas com diária", "Equipamento próprio e alugado", "Envio para a equipe pelo WhatsApp"] },
  { short: "Agenda", color: "#60A5FA", img: "/lp/agenda.webp", t: "O mês inteiro numa tela.", d: "Captações e entregas no calendário, sincronizadas com o Google Calendar de cada pessoa da equipe.", b: ["Diárias e prazos de entrega", "Google Calendar nos dois sentidos", "No celular, como app"] },
  { short: "Entrega", color: "#F472B6", img: "/lp/revisao.webp", t: "Do corte à aprovação.", d: "O cliente comenta no ponto exato do vídeo, você entrega por link com a sua marca e libera o download após o pagamento.", b: ["Comentário no timecode", "Versões numeradas", "Download liberado após o pagamento"] },
];

const AUDIENCE = [
  { t: "Casamento e eventos", d: "Contrato, sinal e entrega do filme sem perder data." },
  { t: "Institucional e publicidade", d: "Orçamento profissional e cobrança em dia." },
  { t: "Clipe e documentário", d: "Diárias, equipe e equipamento de cada gravação." },
  { t: "Social e reels", d: "Vários entregáveis por mês, cada um com seu status." },
  { t: "Videomaker solo", d: "Do primeiro contato à cobrança, sem planilha." },
  { t: "Produtora de 2 a 10", d: "Núcleo fixo e freelas, com o custo de cada um no job." },
];

const PLANS = [
  { id: "solo", n: "Solo", who: "Para quem faz tudo sozinho", people: "1 pessoa" },
  { id: "produtora", n: "Produtora", who: "Para o núcleo fixo pequeno", people: "Até 3 pessoas", hi: true },
  { id: "estudio", n: "Estúdio", who: "Para a produtora estruturada", people: "Até 10 pessoas" },
];
const ALL_IN = ["Projetos e clientes ilimitados", "Equipe, equipamento e agenda", "Orçamento, contrato e entrega", "Cobrança com baixa automática", "Google Calendar e app no celular", "Freelas não contam como usuário"];

const FAQ = [
  ...(LP_OPEN ? [{ q: "Tem teste grátis?", a: "Sim. São 14 dias com tudo liberado e sem cartão de crédito. Depois, você escolhe o plano e paga por Pix ou cartão dentro do próprio SETDESK." }] : []),
  { q: "O que dá para gerenciar no SETDESK?", a: "Clientes, orçamentos, contratos, projetos por etapa, diárias com equipe e equipamento, agenda, entregas, cobranças, despesas e a margem de cada job. Também tem página de portfólio e publicação nas redes." },
  { q: "O cliente precisa criar conta?", a: "Não. Ele recebe um link para aprovar o orçamento, assinar o contrato, comentar o vídeo ou baixar a entrega." },
  { q: "Como funciona a cobrança?", a: "Você conecta a sua conta do Asaas e gera Pix, boleto ou cartão a partir do financeiro. Quando o cliente paga, a parcela é baixada sozinha." },
  { q: "Funciona no celular?", a: "Sim. É um app web: abra no navegador e adicione à tela de início. Abre em tela cheia, como um app, no Android e no iPhone." },
  { q: "Conecta com a minha agenda?", a: "Sim. Entrando com Google, sua agenda já fica conectada: você vê seus compromissos no SETDESK e as diárias e entregas aparecem no Google Calendar." },
  { q: "Freelancer conta como usuário?", a: "Não. Freela chamado por diária só recebe a ordem do dia e o link do projeto. Usuário é quem trabalha no sistema." },
  { q: "Onde ficam os vídeos da revisão?", a: "Onde você já hospeda: Vimeo, YouTube, Google Drive ou link direto do arquivo. O SETDESK guarda o link e os comentários no timecode." },
];

function Browser({ children, url = "setdesk.app" }: { children: React.ReactNode; url?: string }) {
  return (
    <div className="lp-browser">
      <div className="lp-browser-bar"><i /><i /><i /><span>{url}</span></div>
      <div className="lp-browser-body">{children}</div>
    </div>
  );
}

export default async function Landing() {
  const prices = LP_OPEN ? await publicPlans() : [];
  return (
    <div className="lp" data-theme="ilha">
      <LpFx />

      <header className="lp-nav">
        <Link href="/" aria-label="SETDESK">
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
          <img src="/brand/setdesk-logo-horizontal-negativo.svg" alt="SETDESK" width={124} height={15} />
        </Link>
        <nav className="hidden gap-6 md:flex">
          <a href="#modulos">Módulos</a><a href="#para-quem">Para quem</a><a href="#planos">Planos</a><a href="#duvidas">Dúvidas</a>
        </nav>
        <div className="flex items-center gap-2">
          {LAUNCHED && <Link href="/login" className="sd-btn sd-btn-ghost sd-btn-sm">Entrar</Link>}
          <a href={CTA.href} className="sd-btn sd-btn-primary sd-btn-sm">{CTA.short}</a>
        </div>
      </header>

      {/* HERO */}
      <section className="lp-hero">
        <div className="lp-hero-bg" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element -- fundo fotográfico */}
          <img src="/lp/bg-estudio.webp" alt="" fetchPriority="high" />
        </div>
        <div className="lp-hero-in">
          <span className="lp-pill" data-reveal><span className="sd-tc-dot" /> Feito para videomaker e produtora</span>
          <h1 data-reveal>Toda a produtora<br />no <Flap words={["controle.", "lucro.", "prazo.", "azul."]} /></h1>
          <p className="lp-lead" data-reveal>Orçamentos, projetos, diárias, equipe, equipamento, agenda, entregas e financeiro. O sistema de gestão de quem vive de vídeo, num lugar só.</p>
          <div className="lp-ctas" data-reveal>
            <a href={CTA.href} className="sd-btn sd-btn-primary">{CTA.label} <ArrowRight size={18} /></a>
            <a href="#modulos" className="sd-btn sd-btn-secondary">Ver por dentro</a>
          </div>
        </div>
        <div className="lp-scroll-cue" aria-hidden><span /></div>
      </section>

      {/* CENA: o sistema em todo lugar */}
      <section className="lp-places" data-scene data-steps={4} aria-label="O SETDESK em todo lugar">
        <div className="lp-sticky">
          {PLACES.map((p, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- fundo fotográfico
            <img key={p.bg} src={p.bg} alt="" loading="lazy" className="lp-place-bg" data-i={i} />
          ))}
          <div className="lp-tablet">
            {/* eslint-disable-next-line @next/next/no-img-element -- print do produto */}
            <img src="/lp/painel.webp" alt="Painel do SETDESK com recebido do mês, gráfico e próximas entregas" width={1600} height={920} />
          </div>
          {PLACES.map((p, i) => <p key={p.word} className={`lp-place-word ${p.hi ? "is-hi" : ""}`} data-i={i + 1}>{p.word}</p>)}
          <p className="lp-place-foot">Mesmo login. Mesmos dados. No computador e no celular.</p>
        </div>
      </section>

      {/* DORES */}
      <section className="lp-sec">
        <p className="lp-kicker" data-reveal>Perrengues</p>
        <h2 data-reveal>Você filma bem.<br />A gestão é que pesa.</h2>
        <div className="lp-grid lp-grid-2">
          {PAINS.map((p, i) => (
            <article key={p.t} className="lp-card" data-reveal data-tilt style={{ transitionDelay: `${i * 80}ms` }}>
              <h3>{p.t}</h3>
              <p className="lp-before"><X size={16} aria-hidden /> <span><b>Hoje:</b> {p.hoje}</span></p>
              <p className="lp-after"><Check size={16} aria-hidden /> <span><b>No SETDESK:</b> {p.nos}</span></p>
            </article>
          ))}
        </div>
      </section>

      {/* CENA: módulos */}
      <section id="modulos" className="lp-mods" data-scene data-continuous data-steps={MODULES.length} aria-label="Módulos">
        <div className="lp-sticky">
          <div className="lp-mods-glow" aria-hidden />
          <div className="lp-mods-grid">
            <div className="lp-mods-text">
              <p className="lp-kicker">Módulos · tudo conectado</p>
              <div className="lp-mods-stack">
                {MODULES.map((m, i) => (
                  <article key={m.short} className="lp-mod" data-i={i}>
                    <p className="lp-mod-n" style={{ color: m.color }}>0{i + 1} — {m.short}</p>
                    <h3>{m.t}</h3>
                    <p>{m.d}</p>
                    <ul>{m.b.map((x) => <li key={x}><Check size={15} style={{ color: m.color }} aria-hidden /> {x}</li>)}</ul>
                  </article>
                ))}
              </div>
            </div>
            <div className="lp-mods-screen" data-tilt>
              <Browser>
                {MODULES.map((m, i) => (
                  // eslint-disable-next-line @next/next/no-img-element -- print do produto
                  <img key={m.img} src={m.img} alt={`Tela de ${m.short} do SETDESK`} loading="lazy" data-i={i} width={1600} height={920} />
                ))}
              </Browser>
            </div>
          </div>
          <div className="lp-mods-tabs" aria-hidden>
            {MODULES.map((m, i) => <span key={m.short} className="lp-tab" data-tab={i} style={{ "--c": m.color } as React.CSSProperties}>{m.short}</span>)}
          </div>
          <div className="lp-rail" aria-hidden><span /></div>
        </div>
      </section>

      <LpDemos />

      {/* PARA QUEM */}
      <section id="para-quem" className="lp-sec lp-who">
        <p className="lp-kicker" data-reveal>Para quem</p>
        <h2 data-reveal>Se você vive de vídeo,<br />o SETDESK é seu.</h2>
        <div className="lp-who-stage">
          <div className="lp-who-phone" data-reveal>
            {/* eslint-disable-next-line @next/next/no-img-element -- print do produto */}
            <img src="/lp/celular.webp" alt="SETDESK no celular" loading="lazy" width={390} height={844} />
          </div>
          {AUDIENCE.map((a, i) => (
            <article key={a.t} className="lp-who-card" data-reveal data-tilt data-i={i} style={{ transitionDelay: `${i * 70}ms` }}>
              <h3>{a.t}</h3><p>{a.d}</p>
            </article>
          ))}
        </div>
      </section>

      {/* PLANOS */}
      <section id="planos" className="lp-sec">
        <p className="lp-kicker" data-reveal>Planos</p>
        <h2 data-reveal>Tudo incluso.<br />Só muda quantas pessoas.</h2>
        <p className="lp-lead" data-reveal>Projetos e clientes ilimitados em todos os planos.</p>
        <div className="lp-grid lp-grid-3">
          {PLANS.map((p, i) => (
            <article key={p.n} className={`lp-card lp-plan ${p.hi ? "is-hi" : ""}`} data-reveal data-tilt style={{ transitionDelay: `${i * 90}ms` }}>
              {p.hi && <span className="lp-badge">Mais escolhido</span>}
              <h3>{p.n}</h3>
              <p>{p.who}</p>
              <p className="lp-people">{p.people}</p>
              <PlanPrice price={prices.find((x) => x.id === p.id)} />
              <ul>{ALL_IN.map((f) => <li key={f}><Check size={15} aria-hidden /> {f}</li>)}</ul>
              <a href={CTA.href} className={`sd-btn ${p.hi ? "sd-btn-primary" : "sd-btn-secondary"} justify-center`}>{CTA.label}</a>
            </article>
          ))}
        </div>
      </section>

      {/* DÚVIDAS */}
      <section id="duvidas" className="lp-sec lp-narrow">
        <p className="lp-kicker" data-reveal>Dúvidas</p>
        <h2 data-reveal>Perguntas frequentes</h2>
        <div className="lp-faq">
          {FAQ.map((f) => <details key={f.q} data-reveal><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </div>
      </section>

      {/* LISTA DE ESPERA (antes do lançamento) ou CADASTRO (depois) */}
      <section id="lista" className="sd-split lp-split" data-reveal>
        <div data-theme="ilha" className="sd-split-art">
          <p className="lp-kicker">{LP_OPEN ? "Teste grátis" : "Lista de espera"}</p>
          <div>
            <h2 className="sd-split-title">Chega de tocar a produtora<br /><em>no improviso.</em></h2>
            <p className="sd-split-lead">{LP_OPEN ? "Crie sua conta e use tudo por 14 dias. Sem cartão de crédito." : "O SETDESK está abrindo vagas aos poucos. Entre na lista e seja avisado primeiro."}</p>
          </div>
        </div>
        <div data-theme="papel" className="sd-split-pane">
          <div className="sd-split-form">
            {LP_OPEN ? (
              <>
                <div>
                  <h3 className="text-[28px] font-bold leading-tight tracking-[-0.01em]">Comece hoje</h3>
                  <p className="mt-2 text-ink-muted">Em 1 minuto sua produtora está no ar.</p>
                </div>
                <ul className="flex flex-col gap-2">
                  {["14 dias com tudo liberado", "Sem cartão de crédito", "Cancele quando quiser"].map((t) => <li key={t} className="flex items-center gap-2"><Check size={16} aria-hidden /> {t}</li>)}
                </ul>
                <Link href="/criar-conta" className="sd-btn sd-btn-primary h-14 justify-center text-base">Criar minha conta <ArrowRight size={18} /></Link>
                <p className="small text-ink-muted">Já tem conta? <Link href="/login" className="underline underline-offset-4">Entrar</Link></p>
              </>
            ) : (
              <>
                <div>
                  <h3 className="text-[28px] font-bold leading-tight tracking-[-0.01em]">Garanta sua vaga</h3>
                  <p className="mt-2 text-ink-muted">Leva 10 segundos. Avisamos por e-mail quando abrir.</p>
                </div>
                <WaitlistForm />
              </>
            )}
          </div>
        </div>
      </section>

      <footer className="lp-foot">
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
        <img src="/brand/setdesk-logo-horizontal-negativo.svg" alt="SETDESK" width={110} height={14} />
        <p>Do briefing à entrega, tudo no set.</p>
        <nav className="flex gap-5"><Link href="/privacidade">Privacidade</Link><Link href="/termos">Termos</Link></nav>
        <p>© 2026 SETDESK</p>
      </footer>
    </div>
  );
}

// Preço do plano na página inicial: só aparece depois do lançamento (antes, o banco não libera os preços).
function PlanPrice({ price }: { price?: { price_month_cents: number | null; price_year_cents: number | null } }) {
  if (!price?.price_month_cents) return <p className="lp-price">Preço de lançamento em breve</p>;
  return (
    <p className="lp-price">
      <b>{formatBRL(price.price_month_cents)}</b>/mês
      {price.price_year_cents ? <small className="block">ou {formatBRL(price.price_year_cents)}/ano</small> : null}
    </p>
  );
}
