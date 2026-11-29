import { Check, CheckCheck, MessageCircle, Zap } from "lucide-react";

// Demonstrações da landing: painéis coloridos de tela cheia em que o sistema "trabalha" conforme a rolagem.
// Cada elemento com data-at acende (classe .on) quando a cena passa daquele ponto (0 a 1).

const ITEMS = [["Diária de captação", "2", "R$ 4.800"], ["Drone", "1", "R$ 1.200"], ["Edição · filme 8 min", "1", "R$ 3.500"], ["Teaser para redes", "1", "R$ 1.400"]];
const SCHEDULE = [["06:30", "Call da equipe", "Igreja Matriz"], ["08:00", "Cerimônia", "2 câmeras + áudio"], ["11:30", "Drone na saída", "Autorização ok"], ["19:00", "Festa", "Luz e making of"]];
const CREW = [["BL", "Bia", "Direção"], ["RM", "Rafa", "Câmera 2"], ["JP", "João", "Drone"]];

function Stripes() {
  return (
    <section className="lp-stripes" data-scene data-steps={1} aria-label="Demonstrações">
      <div className="lp-sticky">
        <i style={{ background: "#A78BFA" }} /><i style={{ background: "#FBBF24" }} /><i style={{ background: "#34D399" }} />
        <div className="lp-stripes-txt">
          <p className="lp-kicker">Na prática</p>
          <h2>Veja o SETDESK<br />trabalhando.</h2>
        </div>
      </div>
    </section>
  );
}

function Demo({ n, color, ink, title, lead, children }: { n: string; color: string; ink: string; title: string; lead: string; children: React.ReactNode }) {
  return (
    <section className="lp-demo" data-scene data-steps={1} style={{ "--bg": color, "--ink-d": ink } as React.CSSProperties}>
      <div className="lp-sticky">
        <header className="lp-demo-head">
          <span className="lp-demo-n">{n} ——</span>
          <h2><span>{title}</span> {lead}</h2>
        </header>
        <div className="lp-demo-stage">{children}</div>
        <div className="lp-demo-bar"><span /></div>
      </div>
    </section>
  );
}

export function LpDemos() {
  return (
    <>
      <Stripes />

      <Demo n="01" color="#B9A3FF" ink="#1B1033" title="Orçamento." lead="O pedido chega no zap. O orçamento sai pronto.">
        <div className="lp-phone-chat lp-pop" data-at="0.05">
          <div className="lp-chat-top"><MessageCircle size={14} /> Marina · noiva</div>
          <p className="lp-bubble">Oi! Casamento dia 14/03, cerimônia às 8h e festa à noite. Queria filme de 8 min, teaser pras redes e drone na saída 🙏</p>
        </div>
        <div className="lp-app-card lp-pop" data-at="0.18">
          <p className="lp-app-k">Orçamento · Casamento Marina &amp; Pedro</p>
          {ITEMS.map(([d, q, v], i) => (
            <div key={d} className="lp-row lp-pop" data-at={String(0.28 + i * 0.1)}><span>{d}</span><span className="lp-mono">{q}×</span><b className="lp-mono">{v}</b></div>
          ))}
          <div className="lp-total lp-pop" data-at="0.7"><span>Total</span><b>R$ 10.900</b></div>
          <div className="lp-cta-fake lp-pop" data-at="0.82"><Check size={15} /> Link enviado · aguardando aprovação</div>
        </div>
      </Demo>

      <Demo n="02" color="#FFD166" ink="#2A1E00" title="Ordem do dia." lead="Cronograma, equipe e equipamento num link só.">
        <div className="lp-app-card lp-wide lp-pop" data-at="0.05">
          <p className="lp-app-k">Ordem do dia · Sáb 14/03 · call 06:30</p>
          {SCHEDULE.map(([h, t, d], i) => (
            <div key={h} className="lp-sched lp-pop" data-at={String(0.15 + i * 0.1)}><b className="lp-mono">{h}</b><span>{t}</span><em>{d}</em></div>
          ))}
        </div>
        <div className="lp-app-card lp-pop" data-at="0.55">
          <p className="lp-app-k">Equipe</p>
          {CREW.map(([ini, nome, f], i) => (
            <div key={nome} className="lp-crew lp-pop" data-at={String(0.6 + i * 0.08)}>
              <span className="lp-av">{ini}</span><span>{nome} · {f}</span>
              <span className="lp-ok lp-pop" data-at={String(0.68 + i * 0.08)}><CheckCheck size={14} /> confirmou</span>
            </div>
          ))}
        </div>
      </Demo>

      <Demo n="03" color="#5EE6A8" ink="#00301A" title="Financeiro." lead="O Pix cai, a parcela baixa e a margem aparece.">
        <div className="lp-notif lp-pop" data-at="0.08"><Zap size={16} /> <span><b>Pix recebido</b> · Sinal 50% · Marina &amp; Pedro</span><b className="lp-mono">R$ 5.450</b></div>
        <div className="lp-app-card lp-wide lp-pop" data-at="0.2">
          <p className="lp-app-k">Casamento Marina &amp; Pedro</p>
          <div className="lp-row"><span>Sinal 50%</span><span className="lp-tag-swap"><em>Pendente</em><b className="lp-pop" data-at="0.35">Pago</b></span><b className="lp-mono">R$ 5.450</b></div>
          <div className="lp-row"><span>Saldo 50%</span><span className="lp-tag-swap"><em>Na entrega</em></span><b className="lp-mono">R$ 5.450</b></div>
          <div className="lp-row lp-pop" data-at="0.48"><span>Equipe e drone</span><span /><b className="lp-mono lp-neg">− R$ 3.100</b></div>
          <div className="lp-margin lp-pop" data-at="0.6">
            <div><span>Margem real</span><b>R$ 7.800 · 72%</b></div>
            <div className="lp-meter"><span /></div>
          </div>
        </div>
      </Demo>
    </>
  );
}
