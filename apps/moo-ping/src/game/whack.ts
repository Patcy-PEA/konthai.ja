// มินิเกมคั่นด่าน: ป้าโผล่ตามช่อง ตบตะหลิวให้ทัน อย่าตบโดนลูกค้าที่ต่อคิวดีๆ
export const WHACK = { time: 10, holes: 9, every: 0.45, up: [0.8, 1.15] as const, customer: 0.25, pay: 2, cost: 4, fall: 0.28, aunts: ['auntie', 'auntie2', 'gossip'], customers: ['office', 'nurse', 'worker'] } as const;

export interface Pop { id: number; doll: string; aunt: boolean; t: number; ttl: number; hit: boolean }

export function createWhack(rng: () => number = Math.random) {
  let ids = 0, wait = 0.15;
  const pick = (a: readonly string[]) => a[Math.floor(rng() * a.length)]!;
  const w = {
    left: WHACK.time as number, done: false, hits: 0, wrong: 0,
    cells: Array.from({ length: WHACK.holes }, () => null as Pop | null),
    tick(dt: number): void {
      if (w.done) return;
      w.left = Math.max(0, w.left - dt); if (!w.left) { w.done = true; return; }
      w.cells.forEach((c, i) => { if (c && (c.t += dt) >= c.ttl) w.cells[i] = null; });
      if ((wait -= dt) > 0) return; wait = WHACK.every;
      const free = w.cells.flatMap((c, i) => (c ? [] : [i])); if (!free.length) return;
      const aunt = rng() >= WHACK.customer;
      w.cells[free[Math.floor(rng() * free.length)]!] = { id: ++ids, aunt, doll: pick(aunt ? WHACK.aunts : WHACK.customers), t: 0, ttl: WHACK.up[0] + rng() * (WHACK.up[1] - WHACK.up[0]), hit: false };
    },
    /** ตบช่อง i: คืนว่าโดนใคร null = ตบลม */
    hit(i: number): 'aunt' | 'customer' | null {
      const c = w.cells[i]; if (!c || c.hit || w.done) return null;
      c.hit = true; c.ttl = c.t + WHACK.fall; if (c.aunt) w.hits++; else w.wrong++;
      return c.aunt ? 'aunt' : 'customer';
    },
    bonus: (): number => Math.max(0, w.hits * WHACK.pay - w.wrong * WHACK.cost),
  };
  return w;
}
