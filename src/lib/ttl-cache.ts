// Cache em memória com validade por entrada (puro, testável). Na Vercel vive enquanto a instância da função vive.
export class TtlCache<V> {
  private map = new Map<string, { value: V; until: number }>();
  private max: number;
  private now: () => number;
  // sem parameter properties: o node --test só remove tipos
  constructor(max = 500, now: () => number = Date.now) {
    this.max = max;
    this.now = now;
  }

  get(key: string): V | undefined {
    const hit = this.map.get(key);
    if (!hit) return undefined;
    if (hit.until <= this.now()) { this.map.delete(key); return undefined; }
    return hit.value;
  }

  set(key: string, value: V, ttlMs: number) {
    this.map.delete(key);
    this.map.set(key, { value, until: this.now() + ttlMs });
    // o mais antigo sai primeiro (Map mantém a ordem de inserção)
    while (this.map.size > this.max) this.map.delete(this.map.keys().next().value!);
  }

  // apaga tudo que começa com o prefixo (ex.: os eventos de um usuário)
  deletePrefix(prefix: string) {
    for (const k of [...this.map.keys()]) if (k.startsWith(prefix)) this.map.delete(k);
  }

  get size() { return this.map.size; }
}
