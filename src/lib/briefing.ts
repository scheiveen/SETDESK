// Perguntas do briefing de vídeo (docs/produto.md 4.1).
export const QUESTIONS = [
  { key: "objetivo", label: "Qual o objetivo do vídeo?", type: "textarea", hint: "O que ele precisa causar em quem assiste?" },
  { key: "publico", label: "Para quem é?", type: "text" },
  { key: "duracao", label: "Duração aproximada", type: "text", hint: "Ex.: 30 s, 1 min, 3 min" },
  { key: "formatos", label: "Formatos", type: "multi", options: ["16:9 (horizontal)", "9:16 (vertical)", "1:1 (quadrado)", "4:5"] },
  { key: "prazo", label: "Para quando precisa?", type: "date" },
  { key: "locacao", label: "Onde vai ser gravado?", type: "text", hint: "Endereço, estúdio, externa…" },
  { key: "extras", label: "O que já existe ou precisa", type: "multi", options: ["Já tenho roteiro", "Precisa de locução", "Precisa de trilha licenciada", "Precisa de legendas", "Precisa de drone", "Precisa de motion/animação"] },
  { key: "referencias", label: "Referências", type: "textarea", hint: "Links de vídeos que você gosta" },
  { key: "verba", label: "Verba prevista", type: "text", hint: "Uma faixa já ajuda" },
  { key: "obs", label: "Algo mais?", type: "textarea" },
] as const;

export type Answers = Record<string, string | string[]>;

export function readAnswers(f: FormData): Answers {
  const out: Answers = {};
  for (const q of QUESTIONS) {
    if (q.type === "multi") {
      const v = f.getAll(q.key).map(String).filter((x) => (q.options as readonly string[]).includes(x));
      if (v.length) out[q.key] = v;
    } else {
      const v = String(f.get(q.key) ?? "").trim().slice(0, 3000);
      if (v) out[q.key] = v;
    }
  }
  return out;
}
