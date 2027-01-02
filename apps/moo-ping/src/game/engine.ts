// กติกาล้วนๆ ไม่ยุ่งกับภาพหรือเสียง เอาไปรันในเทสได้
import { COOK, CUSTOMERS, ENDLESS, FUSE, GUESTS, HALF, NAMES, PRICE, RAIN, RIDER, RIDER_DOLL, STAGES, TRAY, WARN, type GuestKind, type Kind, type Stats } from '../data/gameData.ts';

export type Heat = 'raw' | 'good' | 'warn' | 'burnt';
/** t = อยู่บนไฟมาแล้วกี่วิ, raw/gold ติดมากับไม้ตอนวาง เปลี่ยนด่านแล้วไม้เก่าไม่เพี้ยน */
export interface Stick { id: number; kind: Kind; t: number; raw: number; gold: number }
export type Topping = 'rice' | 'jaew' | 'sauce';
export interface Extras { rice: number; jaew: boolean; sauce: boolean }
export interface Card { id: number; doll: string; name: string; rider: boolean; need: Record<Kind, number>; got: Stick[]; want: Extras; bag: Extras; wait: number; max: number; /** กำลังเดินเข้าร้าน (วินาที) ยังไม่เริ่มนับความอดทน */ walk: number; nagged: boolean }
export interface Cutter { state: 'in' | 'front'; t: number; hits: number; disguised: boolean }
export interface Guest { kind: GuestKind; t: number }
export type Deny = 'auntie' | 'short' | 'full' | 'tray' | 'clean' | 'tooraw' | 'nofit' | 'nofood' | 'noorder' | 'rain';
export type Fault = 'raw' | 'burnt' | 'noRice' | 'noJaew' | 'noSauce' | 'extra';
export type GameEvent =
  | { type: 'stage' | 'go'; stage: number } | { type: 'place'; slot: number; kind: Kind } | { type: 'ready' | 'warn' | 'burn' | 'back'; slot: number }
  | { type: 'fill'; card: number; slot: number } | { type: 'rest'; slot: number } | { type: 'bin'; n: number; burnt: boolean } | { type: 'chip'; kind: Topping; on: boolean } | { type: 'deny'; why: Deny }
  | { type: 'serve'; card: number; doll: string; faults: Fault[]; money: number; bless: number; combo: number; soaked: boolean; rider: boolean; /** ของในถุงตอนส่ง */ got: Stick[]; bag: Extras }
  | { type: 'leave'; doll: string; rider: boolean } | { type: 'nag'; doll: string } | { type: 'rider' | 'stubborn' | 'shoo' | 'whiff' | 'unmask' | 'end' } | { type: 'cut'; disguised: boolean } | { type: 'steal'; n: number }
  | { type: 'lesson' | 'lessonEnd'; stage: number } | { type: 'fail'; stage: number; short: number } | { type: 'clear'; stage: number } | { type: 'wave'; wave: number; stage: number }
  | { type: 'packed'; card: number }
  | { type: 'rainWarn' | 'rainEnd' | 'umbrella' } | { type: 'rain'; n: number; covered: boolean }
  | { type: 'guest'; kind: GuestKind } | { type: 'treat'; kind: GuestKind; money: number } | { type: 'guestLeft'; kind: GuestKind; swiped: boolean };

export const BANNER = 2, WALK = 0.6, CUT_IN = 1.1, SHOO_CD = 0.4;
export const heatOf = (s: Stick): Heat => (s.t < s.raw ? 'raw' : s.t < s.raw + s.gold ? 'good' : s.t < s.raw + s.gold + WARN ? 'warn' : 'burnt');
export const gotOf = (c: Card, k: Kind) => c.got.filter(s => s.kind === k).length;
export const porked = (c: Card) => gotOf(c, 'lean') >= c.need.lean && gotOf(c, 'fat') >= c.need.fat;
export const complete = (c: Card) => porked(c) && c.bag.rice >= c.want.rice && (!c.want.jaew || c.bag.jaew) && (!c.want.sauce || c.bag.sauce);
const RANK: Record<Heat, number> = { good: 0, warn: 1, raw: 2, burnt: 3 };
const none = (): Extras => ({ rice: 0, jaew: false, sauce: false });

export function createGame(rng: () => number = Math.random, { stage = 0, practice = false, endless = false } = {}) {
  const events: GameEvent[] = [], emit = (e: GameEvent) => { events.push(e); }, int = (a: number, b: number) => a + Math.floor(rng() * (b - a + 1));
  let ids = 0, lastDoll = '', riderIn = Infinity, met = 0, visits = 0, rewarded = -1;
  const st: Omit<Stats, 'passed'> = { score: 0, served: 0, perfect: 0, goodSticks: 0, rawSticks: 0, burntSticks: 0, shooed: 0, stolen: 0, left: 0, bestCombo: 0, binned: 0, blown: false, stage: 0, riders: 0, treated: 0, endless, wave: 1, from: practice ? 0 : stage };
  /** ความเร็วของโหมดเล่นไปเรื่อยๆ: 1 จนครบของใหม่ แล้วไต่ถึงเพดาน */
  const pace = () => (endless ? Math.min(ENDLESS.max, 1 + Math.max(0, st.wave! - STAGES.length) * ENDLESS.step) : 1);

  const person = (): Card => {
    const lv = STAGES[g.stage]!; let doll: string; do doll = CUSTOMERS[int(0, CUSTOMERS.length - 1)]!; while (doll === lastDoll || g.cards.some(c => c.doll === doll)); lastDoll = doll;
    const n = int(...lv.sticks), fat = lv.fat ? int(0, n) : 0;
    return { id: ++ids, doll, name: NAMES[doll]!, rider: false, need: { lean: n - fat, fat }, got: [], want: { rice: lv.rice > 1 ? int(1, lv.rice) : rng() < 0.7 ? 1 : 0, jaew: lv.jaew && rng() < 0.55, sauce: lv.sauce && rng() < 0.6 }, bag: none(), wait: lv.patience / pace(), max: lv.patience / pace(), walk: WALK, nagged: false };
  };
  const rider = (): Card => ({ id: ++ids, doll: RIDER_DOLL, name: NAMES[RIDER_DOLL]!, rider: true, need: { lean: int(...RIDER.each), fat: int(...RIDER.each) }, got: [], want: { rice: 2, jaew: rng() < 0.5, sauce: true }, bag: none(), wait: RIDER.patience / pace(), max: RIDER.patience / pace(), walk: WALK, nagged: false });

  /** ของจริงที่พักไว้ระหว่างรอบลอง จบแล้วคืนให้ครบ */
  let mark: typeof st = { ...st };
  let saved: { st: typeof st; fuse: number; combo: number; slots: (Stick | null)[]; tray: Stick[] } | null = null;
  const g = {
    lesson: false, pace,
    /** ยอดที่ขายได้เฉพาะด่านนี้ เทียบกับ STAGES[].goal */
    earned: (): number => st.score - mark.score,
    /** โบนัสจากมินิเกมคั่นด่าน รับได้ครั้งเดียวต่อด่าน */
    reward(money: number): void { if (g.phase !== 'clear' || rewarded === g.stage || money <= 0) return; rewarded = g.stage; st.score += money; },
    /** ผ่านด่านแล้วกดไปต่อ */
    next(): void {
      if (g.phase !== 'clear') return; g.stage++; g.startStage(); g.tray = []; g.slots = g.slots.map(() => null); g.cards = []; setup(); g.phase = 'banner'; emit({ type: 'stage', stage: g.stage });
    },
    /** จำยอดตอนเริ่มด่าน ไว้คืนเมื่อเล่นด่านเดิมใหม่ */
    startStage(): void { mark = { ...st }; },
    retry(): void {
      if (g.phase !== 'fail') return; Object.assign(st, mark); g.fuse = 0; g.combo = 0; g.blessed = false; g.tray = []; g.slots = g.slots.map(() => null); g.cards = []; setup(); g.phase = 'banner'; emit({ type: 'stage', stage: g.stage });
    },
    stage: practice ? 0 : stage, practice, phase: (practice ? 'play' : 'banner') as 'banner' | 'play' | 'clear' | 'fail' | 'done', wait: BANNER, left: 0, fuse: 0, combo: 0, shooCd: 0, nextCut: Infinity, stats: st,
    slots: [] as (Stick | null)[], tray: [] as Stick[], cards: [] as Card[], sel: 0, kind: 'lean' as Kind, cutter: null as Cutter | null, guest: null as Guest | null, blessed: false, nextGuest: GUESTS.first,
    rain: null as { state: 'warn' | 'pour'; t: number; covered: boolean } | null, rainIn: Infinity,
    drain: (): GameEvent[] => events.splice(0),
    /** ลองกดของใหม่ของด่านนี้ก่อน ไม่จับเวลา ไม่คิดคะแนน */
    startLesson(): void {
      if (g.phase !== 'banner' || !g.stage || g.lesson) return;
      saved = { st: { ...st }, fuse: g.fuse, combo: g.combo, slots: [...g.slots], tray: [...g.tray] }; g.lesson = true; g.phase = 'play'; g.fuse = 0; g.combo = 0; g.tray = []; g.slots = g.slots.map(() => null); g.cutter = null; g.guest = null; g.sel = 0;
      const card = (need: Card['need'], want: Extras, doll = 'office'): Card => ({ id: ++ids, doll, name: NAMES[doll]!, rider: doll === RIDER_DOLL, need, got: [], want, bag: none(), wait: 99, max: 99, walk: 0, nagged: true });
      if (g.stage === 1) g.cards = [card({ lean: 1, fat: 1 }, { rice: 0, jaew: true, sauce: false })];
      else if (g.stage === 2) { g.cards = [card({ lean: 1, fat: 0 }, none())]; g.cutter = front(1); }
      else if (g.stage === 3) g.cards = [card({ lean: 1, fat: 0 }, { rice: 2, jaew: false, sauce: true })];
      else g.cards = [card({ lean: 1, fat: 1 }, { rice: 1, jaew: false, sauce: true }, RIDER_DOLL)];
      emit({ type: 'lesson', stage: g.stage });
    },
    /** ลองเสร็จหรือกดข้าม: คืนของจริงแล้วเริ่มด่าน */
    endLesson(): void {
      if (!saved) return; const k = saved; saved = null; g.lesson = false; Object.assign(st, k.st); g.fuse = k.fuse; g.combo = k.combo; g.slots = k.slots; g.tray = k.tray; g.cards = []; setup(); g.phase = 'banner'; emit({ type: 'lessonEnd', stage: g.stage });
    },
    passed: (): boolean => !endless && !st.blown && st.stage >= STAGES.length, /* เป้าถูกเช็กทีละด่านแล้ว */ final: (): Stats => ({ ...st, passed: g.passed() }),
    warnCount: (): number => g.slots.filter(s => s && heatOf(s) === 'warn').length,

    /** วางไม้ดิบ: ไม่บอกช่องคือช่องว่างแรก ไม่บอกชนิดคือถาดที่ใช้ล่าสุด */
    place(kind?: Kind, slot?: number): void {
      kind ??= g.kind; slot ??= g.slots.indexOf(null);
      if (g.phase !== 'play') return; if (g.rain?.state === 'pour' && !g.rain.covered) { emit({ type: 'deny', why: 'rain' }); return; } const lv = STAGES[g.stage]!; g.kind = lv.fat ? kind : 'lean';
      if (slot < 0 || g.slots[slot] !== null) { emit({ type: 'deny', why: 'full' }); return; }
      g.slots[slot] = { id: ++ids, kind: g.kind, t: 0, ...COOK[lv.fat ? g.kind : 'plain'] }; if (pace() > 1) g.slots[slot]!.gold /= Math.sqrt(pace()); emit({ type: 'place', slot, kind: g.kind });
    },
    /** แตะช่องบนเตา: ว่าง = วาง, ไหม้ = ลงถัง, ที่เหลือคีบเข้าออเดอร์ (ดิบมากคีบไม่ติด) */
    tap(slot: number): void {
      if (g.phase !== 'play' || slot < 0 || slot >= g.slots.length) return; const s = g.slots[slot]; if (!s) { g.place(g.kind, slot); return; }
      const h = heatOf(s);
      if (h === 'burnt') { g.slots[slot] = null; st.binned++; emit({ type: 'bin', n: 1, burnt: true }); heat(FUSE.burnt); return; }
      if (h === 'raw' && (g.practice || g.lesson || s.t < s.raw * HALF)) { emit({ type: 'deny', why: 'tooraw' }); return; }
      const i = taker(s.kind);
      if (i >= 0) { g.sel = i; g.slots[slot] = null; g.cards[i]!.got.push(s); emit({ type: 'fill', card: i, slot }); check(i); return; }
      if (g.tray.length >= TRAY) { emit({ type: 'deny', why: 'tray' }); return; }
      g.slots[slot] = null; g.tray.push(s); emit({ type: 'rest', slot });
    },
    /** แตะไม้ในถาดพัก: ดิบกลับขึ้นเตา สุกแล้วเข้าออเดอร์ที่ต้องการ */
    recheck(i: number): void {
      const s = g.tray[i]; if (!s || g.phase !== 'play') return;
      if (heatOf(s) === 'raw') { if (g.rain?.state === 'pour' && !g.rain.covered) { emit({ type: 'deny', why: 'rain' }); return; } const slot = g.slots.indexOf(null); if (slot < 0) { emit({ type: 'deny', why: 'full' }); return; } g.tray.splice(i, 1); g.slots[slot] = s; emit({ type: 'back', slot }); return; }
      const n = taker(s.kind); if (n < 0) { emit({ type: 'deny', why: 'nofit' }); return; }
      g.sel = n; g.tray.splice(i, 1); g.cards[n]!.got.push(s); emit({ type: 'fill', card: n, slot: -1 }); check(n);
    },
    /** ปุ่มของเคียงข้างเตา: ใส่ให้ออเดอร์ที่สั่งและยังขาด ถุงที่หมูครบแล้วได้ก่อน */
    add(kind: Topping): void {
      if (g.phase !== 'play') return; const lacks = (c: Card) => (kind === 'rice' ? c.bag.rice < c.want.rice : c.want[kind] && !c.bag[kind]);
      const i = queue().filter(x => lacks(x.c)).sort((a, b) => Number(porked(b.c)) - Number(porked(a.c)))[0]?.i;
      if (i === undefined) { emit({ type: 'deny', why: 'noorder' }); return; }
      g.chip(kind, i);
    },
    select(i: number): void { if (g.cards[i]) g.sel = i; },
    /** ชิปบนการ์ด กดล่วงหน้าได้ตลอด ข้าวเหนียววน 0 → 1 → 2 → 0 */
    chip(kind: Topping, i?: number): void {
      i ??= g.sel;
      const c = g.cards[i], lv = STAGES[g.stage]!; if (!c || g.phase !== 'play') return; if (kind !== 'rice' && !g.practice && !lv[kind]) return;
      g.sel = i; if (kind === 'rice') c.bag.rice = (c.bag.rice + 1) % (lv.rice + 1); else c.bag[kind] = !c.bag[kind];
      emit({ type: 'chip', kind, on: !!c.bag[kind] }); check(i);
    },
    /** กดเสิร์ฟ: หมูต้องครบ ของเคียงขาดได้แต่โดนหัก */
    send(i?: number): void {
      i ??= g.sel;
      const c = g.cards[i]; if (!c || g.phase !== 'play') return; g.sel = i;
      const why: Deny | null = g.cutter?.state === 'front' ? 'auntie' : !porked(c) ? 'short' : null; if (why) { emit({ type: 'deny', why }); return; }
      serve(i);
    },
    /** ปัดไม้ไหม้บนเตา กับไม้ดิบในถาดพัก ลงถังทีเดียว */
    bin(): void {
      if (g.phase !== 'play') return; let n = 0, burnt = false;
      g.slots.forEach((s, i) => { if (s && heatOf(s) === 'burnt') { g.slots[i] = null; n++; burnt = true; } });
      const keep = g.tray.filter(s => heatOf(s) !== 'raw'); n += g.tray.length - keep.length; g.tray = keep; st.binned += n;
      if (!n) emit({ type: 'deny', why: 'clean' }); else { emit({ type: 'bin', n, burnt }); if (burnt) heat(FUSE.burnt); }
    },
    /** แบ่งหมูสุกหนึ่งไม้ให้แขกขาจร หยิบจากถาดพักก่อน ไม่มีค่อยหยิบบนเตา */
    treat(): void {
      const who = g.guest; if (g.phase !== 'play' || !who) return; const ok = (s: Stick | null) => !!s && (heatOf(s) === 'good' || heatOf(s) === 'warn');
      const t = g.tray.findIndex(ok), slot = g.slots.findIndex(ok); if (t >= 0) g.tray.splice(t, 1); else if (slot >= 0) g.slots[slot] = null; else { emit({ type: 'deny', why: 'nofood' }); return; }
      // ใส่บาตรคือให้ ไม่ได้ขาย เลยไม่มีเงินเข้า ได้แค่ใจที่เย็นลง
      const money = who.kind === 'monk' ? 0 : PRICE.treat; g.guest = null; st.treated++; st.score += money; if (who.kind === 'monk') g.blessed = true; heat(who.kind === 'monk' ? FUSE.monk : FUSE.stray); emit({ type: 'treat', kind: who.kind, money });
    },
    /** กางร่มคลุมเตา กดได้เฉพาะช่วงฝนตั้งเค้า กดทันหมูรอด */
    cover(): void { const r = g.rain; if (g.phase !== 'play' || r?.state !== 'warn' || r.covered) return; r.covered = true; emit({ type: 'umbrella' }); },
    shoo(): void {
      if (g.phase !== 'play' || g.shooCd > 0) return; g.shooCd = SHOO_CD; const k = g.cutter; if (!k) { emit({ type: 'whiff' }); return; }
      const caught = k.disguised; k.disguised = false;
      if (--k.hits > 0) { k.t = Math.max(0, k.t - 0.4); emit({ type: caught ? 'unmask' : 'stubborn' }); return; }
      g.cutter = null; cool(); st.shooed++; st.score += PRICE.shoo; heat(FUSE.shoo); emit({ type: 'shoo' });
      if (g.lesson) { g.endLesson(); return; }
      g.cards.forEach((_, i) => check(i));
    },
    tick(dt: number): void {
      if (g.phase === 'done' || g.phase === 'fail' || g.phase === 'clear') return;
      if (g.phase === 'banner') { g.wait -= dt; if (g.wait <= 0) { g.phase = 'play'; emit({ type: 'go', stage: g.stage }); } return; }
      const lv = STAGES[g.stage]!; g.shooCd = Math.max(0, g.shooCd - dt);
      g.slots.forEach((s, slot) => {
        if (!s) return; const was = heatOf(s); s.t += dt; if (g.practice || g.lesson) s.t = Math.min(s.t, s.raw + s.gold * 0.4);
        const now = heatOf(s); if (now !== was) emit({ type: now === 'good' ? 'ready' : now === 'warn' ? 'warn' : 'burn', slot });
      });
      for (const c of g.cards) if (c.walk > 0) c.walk -= dt;
      if (g.practice || g.lesson) return;
      g.left -= dt;
      const r = g.rain;
      if (!r) { if ((g.rainIn -= dt) <= 0 && g.left > RAIN.warn + RAIN.pour) { g.rain = { state: 'warn', t: 0, covered: false }; g.rainIn = Infinity; emit({ type: 'rainWarn' }); } }
      else if ((r.t += dt) >= RAIN[r.state]) {
        if (r.state === 'warn') { const n = r.covered ? 0 : g.slots.filter(Boolean).length; if (!r.covered) g.slots = g.slots.map(() => null); g.rain = { state: 'pour', t: 0, covered: r.covered }; emit({ type: 'rain', n, covered: r.covered }); }
        else { g.rain = null; emit({ type: 'rainEnd' }); }
      }
      g.cards.forEach((c, i) => {
        if (c.walk > 0) return; c.wait -= dt;
        // หมูครบแต่ลืมของเคียง ใกล้หมดใจก็คว้าถุงไปเลย
        if (c.wait < c.max * 0.35 && c.need.lean + c.need.fat && porked(c) && !complete(c) && g.cutter?.state !== 'front') { serve(i); return; }
        if (!c.nagged && c.wait < c.max * 0.35) { c.nagged = true; emit({ type: 'nag', doll: c.doll }); }
        if (c.wait <= 0) { st.left++; g.combo = 0; refund(c); emit({ type: 'leave', doll: c.doll, rider: c.rider }); heat(FUSE.leave); replace(i); }
      });
      if (lv.rider && (riderIn -= dt) <= 0 && !g.cards.some(c => c.rider)) { const i = seat(); if (i >= 0 && g.left > 10) { g.cards[i] = rider(); g.sel = i; riderIn = Infinity; emit({ type: 'rider' }); } }
      if (g.guest) {
        const who = g.guest; if ((who.t += dt) >= GUESTS.stay) { g.guest = null; const swiped = who.kind === 'cat' && g.tray.length > 0; if (swiped) g.tray.pop(); emit({ type: 'guestLeft', kind: who.kind, swiped }); }
      } else if ((g.nextGuest -= dt) <= 0 && !g.cutter && g.left > GUESTS.stay - 2) {
        const kind = GUESTS.order[met++ % GUESTS.order.length]!; g.guest = { kind, t: 0 }; g.nextGuest = int(...GUESTS.gap); emit({ type: 'guest', kind });
      }
      const k = g.cutter;
      if (!k) {
        // Anti-stack: ไม้สั่นเตือนเกิน 2 ไม้ ป้ารอก่อน ไม่ซ้อนความวุ่น
        if (lv.cut && (g.nextCut -= dt) <= 0 && g.left > 4 && g.warnCount() <= 2) { const disguised = !!lv.cut.disguise && visits++ % 2 === 0; g.cutter = { state: 'in', t: 0, hits: lv.cut.hits, disguised }; emit({ type: 'cut', disguised }); }
      } else {
        k.t += dt;
        if (k.state === 'in' && k.t >= CUT_IN) { k.state = 'front'; k.t = 0; }
        else if (k.state === 'front' && k.t >= lv.cut!.nerve) { const n = steal(); g.cutter = null; cool(); st.stolen++; g.combo = 0; emit({ type: 'steal', n }); heat(FUSE.steal); g.cards.forEach((_, i) => check(i)); }
      }
      if (g.left <= 0 && g.phase === 'play') { if (endless) surge(); else advance(); }
    },
  };

  const front = (hits: number, disguised = false): Cutter => ({ state: 'front', t: 0, hits, disguised });
  const fits = (c: Card, k: Kind) => gotOf(c, k) < c.need[k];
  /** ลำดับออเดอร์ที่ควรได้ของก่อน: ถุงที่เริ่มแล้ว แล้วคนที่ใกล้หมดความอดทน */
  const queue = () => g.cards.map((c, i) => ({ c, i })).sort((a, b) => Number(b.c.got.length > 0) - Number(a.c.got.length > 0) || a.c.wait / a.c.max - b.c.wait / b.c.max || Number(b.i === g.sel) - Number(a.i === g.sel));
  const taker = (k: Kind) => queue().find(x => fits(x.c, k))?.i ?? -1;
  /** ครบแล้วไม่ส่งเอง แค่บอกให้รู้ว่าถุงนี้กดเสิร์ฟได้ */
  const check = (i: number) => { const c = g.cards[i]!; if (c.need.lean + c.need.fat && g.phase === 'play' && complete(c)) emit({ type: 'packed', card: i }); };
  /** การ์ดที่ยังไม่มีหมู เอาที่ใกล้หมดความอดทนน้อยสุด ไว้ให้ไรเดอร์แทรก */
  const seat = () => g.cards.map((c, i) => ({ c, i })).filter(x => !x.c.got.length).sort((a, b) => b.c.wait - a.c.wait)[0]?.i ?? -1;
  const refund = (c: Card) => { g.tray.push(...c.got.slice(0, TRAY - g.tray.length)); c.got = []; };
  const replace = (i: number) => { if (g.cards[i]!.rider) riderIn = RIDER.again; g.cards[i] = person(); };
  const serve = (i: number) => {
    const c = g.cards[i]!, faults: Fault[] = [];
    const count = (h: Heat) => c.got.filter(s => heatOf(s) === h).length, good = count('good') + count('warn'), raw = count('raw'), burnt = count('burnt');
    st.goodSticks += good; st.rawSticks += raw; st.burntSticks += burnt;
    if (raw) faults.push('raw'); if (burnt) faults.push('burnt'); if (c.bag.rice < c.want.rice) faults.push('noRice'); if (c.want.jaew && !c.bag.jaew) faults.push('noJaew'); if (c.want.sauce && !c.bag.sauce) faults.push('noSauce');
    if (c.bag.rice > c.want.rice || (c.bag.jaew && !c.want.jaew) || (c.bag.sauce && !c.want.sauce)) faults.push('extra');
    let money = good * PRICE.stick + Math.min(c.bag.rice, c.want.rice) * PRICE.rice; st.served++;
    if (!faults.length) { st.perfect++; g.combo++; st.bestCombo = Math.max(st.bestCombo, g.combo); money += PRICE.tip + PRICE.combo * Math.min(g.combo - 1, PRICE.comboMax); heat(FUSE.perfect); }
    else { g.combo = 0; heat(faults.reduce((n, f) => n + (f === 'raw' || f === 'burnt' ? FUSE.raw : f === 'extra' ? FUSE.extra : FUSE.missing), 0)); }
    if (c.rider) { money *= RIDER.pays; st.riders++; }
    const bless = g.blessed && !g.lesson ? PRICE.bless : 0; if (bless) { money += bless; g.blessed = false; }
    st.score += money; const soaked = !faults.length && c.want.sauce; emit({ type: 'serve', card: i, doll: c.doll, faults, money, bless, combo: g.combo, soaked, rider: c.rider, got: c.got, bag: c.bag });
    // รอบลอง: สองด่านท้ายส่งถุงแล้วต่อด้วยลองไล่ป้า (ด่าน 5 ป้าปลอมตัว) ด่านอื่นจบเลย
    if (g.lesson) { if (g.stage >= 3) { g.cards[i] = { ...c, got: [], need: { lean: 0, fat: 0 }, want: none(), bag: none() }; g.cutter = front(2, g.stage === 4); } else g.endLesson(); return; }
    replace(i); if (g.practice) g.cutter = front(1); // ขั้นสุดท้ายของรอบสอน
    // เลือกการ์ดที่รีบสุดให้ต่อเลย จะได้ไม่ต้องแตะเพิ่ม
    g.sel = g.cards.map((x, n) => ({ x, n })).sort((a, b) => a.x.wait / a.x.max - b.x.wait / b.x.max)[0]!.n;
  };
  /** ป้าคว้าไม้ที่ดีที่สุด (กี่ไม้ตามด่าน) จากถาดพักก่อน แล้วค่อยล้วงจากถุงลูกค้า */
  const steal = () => {
    const max = STAGES[g.stage]!.cut!.loot, loot = [...g.tray].sort((a, b) => RANK[heatOf(a)] - RANK[heatOf(b)]).slice(0, max); g.tray = g.tray.filter(s => !loot.includes(s)); let n = loot.length;
    for (const c of g.cards) while (n < max && c.got.length) { c.got.pop(); n++; }
    return n;
  };
  const cool = () => { g.nextCut = (STAGES[g.stage]!.cut?.gap ?? Infinity) * (0.8 + rng() * 0.4) / pace(); };
  /** ขึ้นรอบใหม่ของโหมดเล่นไปเรื่อยๆ: ของบนเตา ในถาด และคิวยังอยู่ครบ แค่เพิ่มของใหม่ */
  const surge = () => {
    st.wave!++; g.stage = Math.min(st.wave! - 1, STAGES.length - 1); st.stage = Math.min(st.wave! - 1, STAGES.length); g.left = ENDLESS.time;
    const lv = STAGES[g.stage]!; while (g.slots.length < lv.slots) g.slots.push(null); while (g.cards.length < lv.cards) g.cards.push(person());
    if (lv.rider && riderIn === Infinity && !g.cards.some(c => c.rider)) riderIn = 3; if (lv.cut) g.nextCut = Math.min(g.nextCut, lv.cut.first);
    if (g.stage >= RAIN.from && !g.rain) g.rainIn = ENDLESS.time * RAIN.at;
    emit({ type: 'wave', wave: st.wave!, stage: g.stage });
  };
  const heat = (n: number) => { g.fuse = Math.max(0, Math.min(100, g.fuse + n)); if (g.fuse >= 100 && g.phase !== 'done') { st.blown = true; end(); } };
  const end = () => { g.phase = 'done'; g.left = Math.max(0, g.left); emit({ type: 'end' }); };
  const setup = () => {
    const lv = STAGES[g.stage]!; g.left = endless ? ENDLESS.time : lv.time; g.wait = BANNER; g.cutter = null; g.guest = null; g.nextCut = lv.cut?.first ?? Infinity; g.rain = null; g.rainIn = g.stage >= RAIN.from ? g.left * RAIN.at : Infinity;
    g.slots = Array.from({ length: lv.slots }, (_, i) => g.slots[i] ?? null);
    g.cards.forEach(refund); g.cards = []; g.sel = 0; for (let i = 0; i < lv.cards; i++) g.cards.push(person());
    riderIn = Infinity; visits = 0; if (lv.rider) { g.cards[1] = rider(); g.sel = 1; }
  };
  const advance = () => {
    const short = STAGES[g.stage]!.goal - g.earned(); if (short > 0) { g.phase = 'fail'; g.left = 0; emit({ type: 'fail', stage: g.stage, short }); return; }
    st.stage = g.stage + 1;
    if (g.stage === STAGES.length - 1) { end(); return; }
    g.phase = 'clear'; g.left = 0; emit({ type: 'clear', stage: g.stage });
  };

  setup();
  if (practice) g.cards = [{ id: ++ids, doll: 'office', name: NAMES.office!, rider: false, need: { lean: 1, fat: 0 }, got: [], want: { rice: 1, jaew: true, sauce: true }, bag: none(), wait: 99, max: 99, walk: 0, nagged: true }];
  // รอบฝึกไม่มีด่านต่อ ส่งถุงแรกได้ก็จบ
  if (practice) { const base = g.chip, tap = g.tap, done = () => { if (st.shooed && g.phase !== 'done') end(); }, shoo = g.shoo; g.shoo = () => { shoo(); done(); }; g.chip = (k, i) => { base(k, i); done(); }; g.tap = s => { tap(s); done(); }; }
  else emit({ type: 'stage', stage: g.stage });
  return g;
}
export type Game = ReturnType<typeof createGame>;
