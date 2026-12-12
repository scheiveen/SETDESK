import { Check, CheckCheck, MessageCircle, Zap } from "lucide-react";

// Demonstrações da landing: três faixas de cor com um exemplo real de cada parte do sistema.

const ITEMS = [["Diária de captação", "2", "R$ 4.800"], ["Drone", "1", "R$ 1.200"], ["Edição · filme 8 min", "1", "R$ 3.500"], ["Teaser para redes", "1", "R$ 1.400"]];
const SCHEDULE = [["06:30", "Call da equipe", "Igreja Matriz"], ["08:00", "Cerimônia", "2 câmeras + áudio"], ["11:30", "Drone na saída", "Autorização ok"], ["19:00", "Festa", "Luz e making of"]];
const CREW = [["BL", "Bia", "Direção"], ["RM", "Rafa", "Câmera 2"], ["JP", "João", "Drone"]];

function Demo({ color, ink, title, lead, children }: { color: string; ink: string; title: string; lead: string; children: React.ReactNode }) {
  return (
    <section className="lp-demo" style={{ "--bg": color, "--ink-d": ink } as React.CSSProperties}>
      <div className="lp-demo-in">
        <header className="lp-demo-head">
          <h2>{title}</h2>
          <p>{lead}</p>
        </header>
        <div className="lp-demo-stage">{children}</div>
      </div>
    </section>
  );
}

export function LpDemos() {
  return (
    <>
      <Demo color="#FF4D17" ink="#14120F" title="Orçamento" lead="O pedido chega pelo WhatsApp e sai como orçamento com link de aprovação.">
        <div className="lp-phone-chat">
          <div className="lp-chat-top"><MessageCircle size={14} /> Marina · noiva</div>
          <p className="lp-bubble">Oi! Casamento dia 14/03, cerimônia às 8h e festa à noite. Queria filme de 8 min, teaser pras redes e drone na saída 🙏</p>
        </div>
        <div className="lp-app-card">
          <p className="lp-app-k">Orçamento · Casamento Marina &amp; Pedro</p>
          {ITEMS.map(([d, q, v]) => (
            <div key={d} className="lp-row"><span>{d}</span><span className="lp-mono">{q}×</span><b className="lp-mono">{v}</b></div>
          ))}
          <div className="lp-total"><span>Total</span><b>R$ 10.900</b></div>
          <div className="lp-cta-fake"><Check size={15} /> Link enviado · aguardando aprovação</div>
        </div>
      </Demo>

      <Demo color="#F4F0E8" ink="#14120F" title="Ordem do dia" lead="A equipe vê horário e local de cada cena e confirma presença.">
        <div className="lp-app-card lp-wide">
          <p className="lp-app-k">Ordem do dia · Sáb 14/03 · call 06:30</p>
          {SCHEDULE.map(([h, t, d]) => (
            <div key={h} className="lp-sched"><b className="lp-mono">{h}</b><span>{t}</span><em>{d}</em></div>
          ))}
        </div>
        <div className="lp-app-card">
          <p className="lp-app-k">Equipe</p>
          {CREW.map(([ini, nome, f]) => (
            <div key={nome} className="lp-crew">
              <span className="lp-av">{ini}</span><span>{nome} · {f}</span>
              <span className="lp-ok"><CheckCheck size={14} /> confirmou</span>
            </div>
          ))}
        </div>
      </Demo>

      <Demo color="#24211C" ink="#F4F0E8" title="Financeiro" lead="O Pix cai, a parcela é baixada e a margem do projeto aparece.">
        <div className="lp-notif"><Zap size={16} /> <span><b>Pix recebido</b> · Sinal 50% · Marina &amp; Pedro</span><b className="lp-mono">R$ 5.450</b></div>
        <div className="lp-app-card lp-wide">
          <p className="lp-app-k">Casamento Marina &amp; Pedro</p>
          <div className="lp-row"><span>Sinal 50%</span><span className="lp-tag-swap"><b>Pago</b></span><b className="lp-mono">R$ 5.450</b></div>
          <div className="lp-row"><span>Saldo 50%</span><span className="lp-tag-swap"><em>Na entrega</em></span><b className="lp-mono">R$ 5.450</b></div>
          <div className="lp-row"><span>Equipe e drone</span><span /><b className="lp-mono lp-neg">− R$ 3.100</b></div>
          <div className="lp-margin">
            <div><span>Margem real</span><b>R$ 7.800 · 72%</b></div>
            <div className="lp-meter"><span /></div>
          </div>
        </div>
      </Demo>
    </>
  );
}
