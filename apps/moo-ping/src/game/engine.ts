// กติกาล้วนๆ ไม่ยุ่งกับภาพหรือเสียง เอาไปรันในเทสได้
import { BURN, COOK, CUSTOMERS, FUSE, LEVELS, PRICE, SLOTS, TRAY, type Stats } from '../data/gameData.ts';

export type Done = 'raw' | 'good' | 'burnt';
export interface Stick { id: number; fat: boolean; /** ความสุกสองด้าน */ cook: [number, number]; /** ด้านที่โดนไฟอยู่ */ down: 0 | 1; flipped: boolean }
export interface Order { lean: number; fat: number; rice: number; jaew: boolean; sauce: boolean }
export interface Customer { id: number; doll: string; order: Order; wait: number; max: number; /** เดินมาถึงหน้าร้านหรือยัง (วินาที) */ walk: number; nagged: boolean }
export interface Cutter { state: 'in' | 'front'; t: number; hits: number }
export interface Bag { rice: number; jaew: boolean; sauce: boolean }
export type Deny = 'auntie' | 'short' | 'empty' | 'full' | 'tray' | 'clean' | 'good';
export type Fault = 'raw' | 'burnt' | 'noRice' | 'noJaew' | 'noSauce' | 'extra';
export type GameEvent =
  | { type: 'place'; slot: number; fat: boolean } | { type: 'flip'; slot: number } | { type: 'lift'; slot: number; done: Done } | { type: 'back'; slot: number } | { type: 'ready'; slot: number } | { type: 'burn'; slot: number }
  | { type: 'bin'; n: number } | { type: 'topping'; kind: 'rice' | 'jaew' | 'sauce'; on: boolean } | { type: 'deny'; why: Deny }
  | { type: 'serve'; doll: string; faults: Fault[]; money: number; combo: number; soaked: boolean } | { type: 'nag' } | { type: 'leave'; doll: string }
  | { type: 'cut' } | { type: 'stubborn'; left: number } | { type: 'shoo' } | { type: 'whiff' } | { type: 'steal'; n: number } | { type: 'end' };

export const sideDone = (c: number): Done => (c < 1 ? 'raw' : c < BURN ? 'good' : 'burnt');
export const doneness = (s: Stick): Done => { const d = s.cook.map(sideDone); return d.includes('burnt') ? 'burnt' : d.includes('raw') ? 'raw' : 'good'; };
export const WALK = 0.7, CUT_IN = 1.1, SHOO_CD = 0.45;
const RANK: Record<Done, number> = { good: 0, raw: 1, burnt: 2 };

export function createGame(rng: () => number = Math.random, level = 0) {
  const lv = LEVELS[level]!, events: GameEvent[] = [], emit = (e: GameEvent) => { events.push(e); }, int = (a: number, b: number) => a + Math.floor(rng() * (b - a + 1));
  let ids = 0, lastDoll = '', nextCut = lv.cut.first;
  const st: Omit<Stats, 'passed'> = { score: 0, served: 0, perfect: 0, goodSticks: 0, rawSticks: 0, burntSticks: 0, shooed: 0, stolen: 0, left: 0, bestCombo: 0, binned: 0, blown: false };
  const order = (): Order => {
    const n = int(...lv.sticks), fat = lv.fat ? int(0, n) : 0, rice = lv.rice > 1 ? int(1, lv.rice) : rng() < 0.65 ? 1 : 0;
    return { lean: n - fat, fat, rice, jaew: lv.jaew && rng() < 0.6, sauce: lv.sauce && rng() < 0.6 };
  };
  const person = (): Customer => { let doll: string; do doll = CUSTOMERS[int(0, CUSTOMERS.length - 1)]!; while (doll === lastDoll || g.queue.some(c => c.doll === doll)); lastDoll = doll; return { id: ++ids, doll, order: order(), wait: lv.patience, max: lv.patience, walk: WALK, nagged: false }; };
  const g = {
    level, phase: 'play' as 'play' | 'done', left: lv.time, fuse: 0, combo: 0, shooCd: 0, stats: st,
    slots: Array.from({ length: SLOTS }, () => null) as (Stick | null)[], tray: [] as Stick[], bag: { rice: 0, jaew: false, sauce: false } as Bag, queue: [] as Customer[], cutter: null as Cutter | null,
    drain: () => events.splice(0), front: () => g.queue[0]!,
    /** มีไม้พอสำหรับคนหน้าแถวหรือยัง */
    enough: () => { const o = g.front().order, fat = g.tray.filter(s => s.fat).length; return fat >= o.fat && g.tray.length - fat >= o.lean; },
    passed: () => !st.blown && st.score >= lv.min, final: (): Stats => ({ ...st, passed: g.passed() }),

    place(fat: boolean) {
      if (g.phase === 'done') return; const slot = g.slots.indexOf(null); if (slot < 0) { emit({ type: 'deny', why: 'full' }); return; }
      g.slots[slot] = { id: ++ids, fat: fat && lv.fat, cook: [0, 0], down: 0, flipped: false }; emit({ type: 'place', slot, fat });
    },
    /** แตะครั้งแรกพลิก ครั้งต่อไปยกลงถาดพัก */
    tap(slot: number) {
      const s = g.slots[slot]; if (!s || g.phase === 'done') return;
      if (!s.flipped) { s.flipped = true; s.down = s.down ? 0 : 1; emit({ type: 'flip', slot }); return; }
      if (g.tray.length >= TRAY) { emit({ type: 'deny', why: 'tray' }); return; }
      g.slots[slot] = null; g.tray.push(s); emit({ type: 'lift', slot, done: doneness(s) });
    },
    /** แตะไม้ในถาดพัก: ดิบกลับขึ้นเตา ไหม้ลงถัง */
    recheck(i: number) {
      const s = g.tray[i]; if (!s || g.phase === 'done') return; const d = doneness(s);
      if (d === 'good') { emit({ type: 'deny', why: 'good' }); return; }
      if (d === 'burnt') { g.tray.splice(i, 1); st.binned++; emit({ type: 'bin', n: 1 }); return; }
      const slot = g.slots.indexOf(null); if (slot < 0) { emit({ type: 'deny', why: 'full' }); return; }
      g.tray.splice(i, 1); s.down = s.cook[0] <= s.cook[1] ? 0 : 1; s.flipped = s.cook[s.down ? 0 : 1] >= 1; g.slots[slot] = s; emit({ type: 'back', slot });
    },
    /** ปัดไม้ไหม้ทั้งหมดบนเตาและในถาดลงถัง */
    bin() {
      if (g.phase === 'done') return; let n = 0; const bad = (s: Stick | null) => s && doneness(s) === 'burnt';
      g.slots.forEach((s, i) => { if (bad(s)) { g.slots[i] = null; n++; } }); const keep = g.tray.filter(s => !bad(s)); n += g.tray.length - keep.length; g.tray = keep; st.binned += n;
      emit(n ? { type: 'bin', n } : { type: 'deny', why: 'clean' });
    },
    topping(kind: 'rice' | 'jaew' | 'sauce') {
      if (g.phase === 'done') return; const b = g.bag; if (kind === 'rice') b.rice = (b.rice + 1) % (lv.rice + 1); else if (lv[kind]) b[kind] = !b[kind]; else return;
      emit({ type: 'topping', kind, on: !!b[kind] });
    },
    serve() {
      if (g.phase === 'done') return; const c = g.front(), o = c.order, b = g.bag;
      const deny: Deny | null = g.cutter?.state === 'front' ? 'auntie' : c.walk > 0 ? 'empty' : !g.enough() ? 'short' : null; if (deny) { emit({ type: 'deny', why: deny }); return; }
      const take = (fat: boolean, n: number) => { const pick = g.tray.filter(s => s.fat === fat).sort((x, y) => RANK[doneness(x)] - RANK[doneness(y)]).slice(0, n); g.tray = g.tray.filter(s => !pick.includes(s)); return pick; };
      const got = [...take(false, o.lean), ...take(true, o.fat)].map(doneness), count = (d: Done) => got.filter(x => x === d).length, faults: Fault[] = [];
      const good = count('good'), raw = count('raw'), burnt = count('burnt'); st.goodSticks += good; st.rawSticks += raw; st.burntSticks += burnt;
      if (raw) faults.push('raw'); if (burnt) faults.push('burnt'); if (b.rice < o.rice) faults.push('noRice'); if (o.jaew && !b.jaew) faults.push('noJaew'); if (o.sauce && !b.sauce) faults.push('noSauce');
      if (b.rice > o.rice || (b.jaew && !o.jaew) || (b.sauce && !o.sauce)) faults.push('extra');
      let money = good * PRICE.stick + Math.min(b.rice, o.rice) * PRICE.rice; st.served++;
      if (!faults.length) { st.perfect++; g.combo++; st.bestCombo = Math.max(st.bestCombo, g.combo); money += PRICE.tip + PRICE.combo * Math.min(g.combo - 1, PRICE.comboMax); heat(FUSE.perfect); }
      else { g.combo = 0; heat(faults.reduce((n, f) => n + (f === 'raw' || f === 'burnt' || f === 'extra' ? FUSE[f] : FUSE.missing), 0)); }
      st.score += money; const soaked = !faults.length && o.sauce; g.bag = { rice: 0, jaew: false, sauce: false }; next(); emit({ type: 'serve', doll: c.doll, faults, money, combo: g.combo, soaked });
    },
    shoo() {
      if (g.phase === 'done' || g.shooCd > 0) return; g.shooCd = SHOO_CD; const c = g.cutter; if (!c) { emit({ type: 'whiff' }); return; }
      if (--c.hits > 0) { c.t = Math.max(0, c.t - 0.35); emit({ type: 'stubborn', left: c.hits }); return; }
      g.cutter = null; schedule(); st.shooed++; st.score += PRICE.shoo; heat(FUSE.shoo); emit({ type: 'shoo' });
    },
    tick(dt: number) {
      if (g.phase === 'done') return; g.left -= dt; g.shooCd = Math.max(0, g.shooCd - dt);
      g.slots.forEach((s, slot) => {
        if (!s) return; const before = s.cook[s.down], now = s.cook[s.down] = before + dt * lv.heat / (s.fat ? COOK.fat : COOK.lean);
        if (before < 1 && now >= 1) emit({ type: 'ready', slot }); if (before < BURN && now >= BURN) emit({ type: 'burn', slot });
      });
      const c = g.front(); if (c.walk > 0) c.walk -= dt; else { c.wait -= dt; if (!c.nagged && c.wait < c.max * 0.4) { c.nagged = true; emit({ type: 'nag' }); } if (c.wait <= 0) { st.left++; g.combo = 0; next(); emit({ type: 'leave', doll: c.doll }); heat(FUSE.leave); } }
      const k = g.cutter; if (!k) { nextCut -= dt; if (nextCut <= 0 && g.left > 4) { g.cutter = { state: 'in', t: 0, hits: lv.cut.hits }; emit({ type: 'cut' }); } }
      else { k.t += dt; if (k.state === 'in' && k.t >= CUT_IN) { k.state = 'front'; k.t = 0; } else if (k.state === 'front' && k.t >= lv.cut.nerve) {
        // คว้าไม้ที่ดีที่สุดในถาดไปสองไม้
        const loot = [...g.tray].sort((x, y) => RANK[doneness(x)] - RANK[doneness(y)]).slice(0, 2); g.tray = g.tray.filter(s => !loot.includes(s)); g.cutter = null; schedule(); st.stolen++; g.combo = 0; emit({ type: 'steal', n: loot.length }); heat(FUSE.steal);
      } }
      if (g.left <= 0 && !st.blown) end();
    },
  };
  const schedule = () => { nextCut = lv.cut.gap * (0.8 + rng() * 0.4); };
  const next = () => { g.queue.shift(); g.queue.push(person()); };
  const end = () => { if (g.phase === 'done') return; g.phase = 'done'; g.left = Math.max(0, g.left); emit({ type: 'end' }); };
  const heat = (n: number) => { g.fuse = Math.max(0, Math.min(100, g.fuse + n)); if (g.fuse >= 100) { st.blown = true; end(); } };
  for (let i = 0; i < 4; i++) g.queue.push(person());
  return g;
}
export type Game = ReturnType<typeof createGame>;
