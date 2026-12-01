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
  { t: "Orçamento", hoje: "Copiado do último job.", nos: "Sai pronto do seu catálogo." },
  { t: "Diária", hoje: "Combinada em áudio no WhatsApp.", nos: "Ordem do dia na agenda de todos." },
  { t: "Sinal", hoje: "Caiu? Ninguém conferiu.", nos: "Pix com baixa automática." },
  { t: "Lucro", hoje: "Freela e aluguel somem da conta.", nos: "A margem real de cada job." },
];

const MODULES = [
  { short: "Projetos", color: "#FF4D17", img: "/lp/projetos.webp", t: "Cada job no seu lugar.", d: "Do briefing à entrega, com o próximo passo e os atrasos à vista." },
  { short: "Financeiro", color: "#34D399", img: "/lp/financeiro.webp", t: "Cada real na conta certa.", d: "Cobre por Pix ou boleto. Quando cai, baixa sozinho." },
  { short: "Orçamento", color: "#A78BFA", img: "/lp/orcamento.webp", t: "Orçou, o cliente aprova.", d: "Mande o link. Ele aprova online e o contrato sai junto." },
  { short: "Diárias", color: "#FBBF24", img: "/lp/diaria.webp", t: "Todo mundo no lugar certo.", d: "Horário, local, equipe e equipamento num link só." },
  { short: "Agenda", color: "#60A5FA", img: "/lp/agenda.webp", t: "O mês inteiro numa tela.", d: "Captações e entregas, sincronizadas com o Google Calendar." },
  { short: "Entrega", color: "#F472B6", img: "/lp/revisao.webp", t: "Do corte à aprovação.", d: "O cliente comenta no vídeo. O download libera depois do pagamento." },
];

const AUDIENCE = [
  { t: "Casamento e eventos", d: "Nenhuma data perdida." },
  { t: "Institucional", d: "Orçamento que fecha." },
  { t: "Clipe e doc", d: "Set organizado." },
  { t: "Social e reels", d: "Cada entrega no prazo." },
  { t: "Videomaker solo", d: "Adeus, planilha." },
  { t: "Produtora até 10", d: "Equipe e freelas juntos." },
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
          <p className="lp-lead" data-reveal>Orçamento, set e financeiro num lugar só. O sistema de gestão de quem vive de vídeo.</p>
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
          <p className="lp-place-foot">No computador e no celular.</p>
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
