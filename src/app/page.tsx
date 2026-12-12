import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { WaitlistForm } from "@/components/waitlist-form";
import { LAUNCHED, LP_OPEN } from "@/lib/launch";
import { publicPlans } from "@/lib/public-plans";
import { formatBRL } from "@/lib/format";
import { LpFx } from "@/components/lp-fx";
import { LpDemos } from "@/components/lp-demos";
import "./lp.css";

export const metadata: Metadata = {
  title: "SETDESK · Sistema de gestão para videomaker e produtora",
  description: "O sistema de gestão do videomaker e da produtora pequena: orçamentos, projetos, diárias, equipe, equipamento, agenda, entregas e financeiro num lugar só.",
};

const LISTA = "#lista";
// Antes do lançamento tudo leva à lista de espera; depois, ao cadastro com teste grátis (src/lib/launch.ts).
const CTA = LP_OPEN ? { href: "/criar-conta", label: "Testar 14 dias grátis", short: "Começar grátis" } : { href: LISTA, label: "Entrar na lista de espera", short: "Lista de espera" };

const PAINS = [
  { t: "Orçamento", hoje: "Copiado do último job e ajustado na mão.", nos: "Montado com os itens do seu catálogo. O cliente aprova pelo link." },
  { t: "Diária", hoje: "Combinada em áudio no WhatsApp.", nos: "Ordem do dia com horário, local, equipe e equipamento, na agenda de todo mundo." },
  { t: "Sinal", hoje: "Alguém precisa lembrar de conferir o extrato.", nos: "Pix, boleto ou cartão pelo Asaas. Quando o cliente paga, a parcela é baixada sozinha." },
  { t: "Lucro", hoje: "Freela e aluguel de equipamento ficam fora da conta.", nos: "Margem de cada projeto, já descontando equipe e aluguel das diárias." },
];

const MODULES = [
  { short: "Projetos", img: "/lp/projetos.webp", t: "Quadro com todos os jobs, do briefing à entrega.", d: "Cada projeto mostra a etapa, o prazo e o que está atrasado." },
  { short: "Financeiro", img: "/lp/financeiro.webp", t: "Cobrança por Pix, boleto ou cartão.", d: "Conecte o Asaas. Quando o cliente paga, a parcela é baixada sozinha e a margem do projeto atualiza." },
  { short: "Orçamento", img: "/lp/orcamento.webp", t: "Orçamento que o cliente aprova pelo link.", d: "Depois de aprovado, o contrato sai com os dados do projeto e do cliente já preenchidos." },
  { short: "Diárias", img: "/lp/diaria.webp", t: "Ordem do dia num link só.", d: "Horário, local, equipe e equipamento. O freela abre o link, sem precisar criar conta." },
  { short: "Agenda", img: "/lp/agenda.webp", t: "Captações e entregas no mesmo calendário.", d: "Sincroniza com o Google Calendar." },
  { short: "Entrega", img: "/lp/revisao.webp", t: "Revisão no vídeo e entrega com a sua marca.", d: "O cliente comenta no ponto exato do corte. O download libera depois do pagamento." },
];

const PLANS = [
  { id: "solo", n: "Solo", who: "Para quem faz tudo sozinho", people: "1 pessoa" },
  { id: "produtora", n: "Produtora", who: "Para o núcleo fixo pequeno", people: "Até 3 pessoas", hi: true },
  { id: "estudio", n: "Estúdio", who: "Para a produtora estruturada", people: "Até 10 pessoas" },
];
const ALL_IN = ["Todos os módulos", "Projetos e clientes ilimitados", "Freelas não contam como usuário"];

const FAQ = [
  ...(LP_OPEN ? [{ q: "Tem teste grátis?", a: "Sim. 14 dias com tudo liberado, sem cartão." }] : []),
  { q: "O cliente precisa criar conta?", a: "Não. Ele aprova, assina, comenta e baixa por link." },
  { q: "Como funciona a cobrança?", a: "Conecte seu Asaas e gere Pix, boleto ou cartão. Quando o cliente paga, baixa sozinho." },
  { q: "Funciona no celular?", a: "Sim. Abre em tela cheia, como app, no Android e no iPhone." },
  { q: "Freelancer conta como usuário?", a: "Não. Freela só recebe a ordem do dia por link." },
];

function Browser({ children, url = "setdesk.app" }: { children: React.ReactNode; url?: string }) {
  return (
    <div className="lp-browser">
      <div className="lp-browser-bar"><span>{url}</span></div>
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
        {/* eslint-disable-next-line @next/next/no-img-element -- fundo fotográfico */}
        <img src="/lp/bg-estudio.webp" alt="" fetchPriority="high" className="lp-hero-bg" />
        <div className="lp-hero-in">
          <p className="lp-kicker">Para videomaker solo e produtora de até 10 pessoas</p>
          <h1>O sistema de gestão da sua produtora de vídeo.</h1>
          <p className="lp-lead">Orçamento, contrato, diárias, equipe, agenda, entrega e cobrança no mesmo lugar. Funciona no computador e no celular.</p>
          <div className="lp-ctas">
            <a href={CTA.href} className="sd-btn sd-btn-primary">{CTA.label} <ArrowRight size={18} /></a>
            <a href="#modulos" className="sd-btn sd-btn-secondary">Ver os módulos</a>
          </div>
        </div>
      </section>

      {/* O PRODUTO */}
      <section className="lp-sec lp-first" aria-label="O painel do SETDESK">
        <figure className="lp-shot">
          {/* eslint-disable-next-line @next/next/no-img-element -- print do produto */}
          <img src="/lp/painel.webp" alt="Painel do SETDESK com recebido do mês, gráfico e próximas entregas" width={1600} height={920} />
        </figure>
      </section>

      {/* DORES */}
      <section className="lp-sec">
        <p className="lp-kicker">O que muda</p>
        <h2>Onde a produtora perde tempo e dinheiro hoje.</h2>
        <div className="lp-compare">
          {PAINS.map((p) => (
            <div key={p.t} className="lp-compare-row">
              <h3>{p.t}</h3>
              <p className="is-old"><span>Hoje</span>{p.hoje}</p>
              <p><span>Com o SETDESK</span>{p.nos}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CENA: módulos (a única presa à rolagem) */}
      <section id="modulos" className="lp-mods" data-scene data-steps={MODULES.length} aria-label="Módulos">
        <div className="lp-sticky">
          <div className="lp-mods-grid">
            <div className="lp-mods-text">
              <p className="lp-kicker">Módulos</p>
              <div className="lp-mods-stack">
                {MODULES.map((m, i) => (
                  <article key={m.short} className="lp-mod" data-i={i}>
                    <p className="lp-mod-n">{m.short}</p>
                    <h3>{m.t}</h3>
                    <p>{m.d}</p>
                  </article>
                ))}
              </div>
            </div>
            <Browser>
              {MODULES.map((m, i) => (
                // eslint-disable-next-line @next/next/no-img-element -- print do produto
                <img key={m.img} src={m.img} alt={`Tela de ${m.short} do SETDESK`} loading="lazy" data-i={i} width={1484} height={812} />
              ))}
            </Browser>
          </div>
          <div className="lp-mods-tabs" aria-hidden>
            {MODULES.map((m, i) => <span key={m.short} className="lp-tab" data-i={i}>{m.short}</span>)}
          </div>
        </div>
      </section>

      <LpDemos />

      {/* PARA QUEM */}
      <section id="para-quem" className="lp-sec lp-who">
        <div className="lp-who-text">
          <p className="lp-kicker">Para quem</p>
          <h2>Do videomaker solo à produtora de dez pessoas.</h2>
          <p className="lp-lead">Serve para quem filma casamento e evento, institucional, clipe, documentário e conteúdo para redes. Freelancer não conta como usuário: recebe a ordem do dia por link.</p>
        </div>
        <div className="lp-who-phone">
          {/* eslint-disable-next-line @next/next/no-img-element -- print do produto */}
          <img src="/lp/celular.webp" alt="SETDESK no celular" loading="lazy" width={390} height={844} />
        </div>
      </section>

      {/* PLANOS */}
      <section id="planos" className="lp-sec">
        <p className="lp-kicker">Planos</p>
        <h2>Todos os planos têm todos os módulos.</h2>
        <p className="lp-lead">O que muda de um para o outro é o tamanho da equipe.</p>
        <div className="lp-grid lp-grid-3">
          {PLANS.map((p) => (
            <article key={p.n} className={`lp-card lp-plan ${p.hi ? "is-hi" : ""}`}>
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
        <p className="lp-kicker">Dúvidas</p>
        <h2>Perguntas frequentes</h2>
        <div className="lp-faq">
          {FAQ.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </div>
      </section>

      {/* LISTA DE ESPERA (antes do lançamento) ou CADASTRO (depois) */}
      <section id="lista" className="sd-split lp-split">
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
                  <p className="mt-2 text-ink-muted">Pronto em 1 minuto.</p>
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
