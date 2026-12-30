import { QUEUE_START, QUEUE_TIME, RUSH_SEATS } from '../data/gameData.ts';

/** จังหวะบนชานชาลา (วินาที): คลิปเต็ม/คลิปย่อเริ่มที่, เริ่มกั้น, รถเข้าที่ 0, รถจอด, ประตูเปิด, ขึ้นรถครบ */
export const BOARD = { clip: -QUEUE_TIME - 4.2, short: -QUEUE_TIME - 2.3, ready: -QUEUE_TIME, stop: 1.6, open: 1.9, end: 4.4 };
export const gotSeat = (rank: number) => rank > 0 && rank <= RUSH_SEATS;

/** คนแซงเข้าระยะกั้นได้เมื่อวิ่งมาแล้วเท่านี้ (0-1), พวกหลอกทางเปลี่ยนฝั่งตรงนี้ */
export const ZONE = 0.5, SWAP = 0.32;
/** ยกมือกั้นค้างกี่วิ, กั้นลมแล้วเสียจังหวะกี่วิ, โดนกั้นแล้วกลับมาแซงใหม่ได้ในกี่วิ */
const GUARD = 0.35, WHIFF = 0.4, REST = 1;

export type Side = -1 | 1;
/** คนที่จะมาแซงหนึ่งครั้ง side = ฝั่งบนจอที่มาถึงตัวเรา, at = ถึงตัวเราวินาทีไหน, vip = คนท้อง ต้องปล่อยผ่าน, who = ลำดับในกลุ่มคนแซง */
export interface Cut { side: Side; at: number; reach: number; swap: boolean; vip: boolean; who: number; state: 'wait' | 'run' | 'blocked' | 'in'; since: number }
export type QueueEvent = { type: 'come' | 'slip' | 'pass'; cut: Cut };
export interface Queue {
  t: number; cuts: Cut[]; /** ตอนนี้เราเป็นคิวที่เท่าไร */ rank: number; blocks: number; guard: { side: Side; left: number }; lock: number; readonly live: boolean;
  skip(): void; tap(side: Side): { type: 'block' | 'rude' | 'whiff'; cut?: Cut } | null; tick(dt: number): QueueEvent[];
}

export const progress = (c: Cut, t: number) => Math.max(0, Math.min(1, (t - c.at + c.reach) / c.reach));
/** ตอนนี้อยู่ฝั่งไหนของจอ */
export const sideOf = (c: Cut, t: number): Side => (c.swap && progress(c, t) < SWAP ? -c.side as Side : c.side);
export const inZone = (c: Cut, t: number) => c.state === 'run' && progress(c, t) >= ZONE;

/** สุ่มว่าใครมาแซงฝั่งไหนเมื่อไร: ยิ่งใกล้รถมายิ่งถี่และไว คนท้องมาครั้งเดียวช่วงกลาง */
export function planCuts(rng: () => number = Math.random, hurry = 1): Cut[] {
  const cuts: Cut[] = [], vipAt = 4 + Math.floor(rng() * 3); let at = 1.7, run = 0, last: Side = 1;
  while (at < QUEUE_TIME - 0.4) {
    const k = at / QUEUE_TIME, n = cuts.length; let side: Side = rng() < 0.5 ? -1 : 1; if (side === last && ++run >= 2) side = -side as Side; if (side !== last) run = 0; last = side;
    const vip = n === vipAt, swap = !vip && n > 2 && rng() < 0.35;
    cuts.push({ side, at: QUEUE_START + at, reach: (1.6 - k * 0.55) * hurry + (swap ? 0.35 : 0) + (vip ? 0.5 : 0), swap, vip, who: -1, state: 'wait', since: 0 });
    at += (1.35 - k * 0.55) * (0.9 + rng() * 0.25);
  }
  return cuts;
}

/** ต่อแถวรอรถ กั้นคนแซงซ้ายขวา  crew = มีคนแซงกี่คน, first = เรามาเป็นคิวที่เท่าไร */
export function createQueue({ from = BOARD.ready, crew, first, hurry = 1, rng = Math.random }: { hurry?: number; from?: number; crew: number; first: number; rng?: () => number }): Queue {
  let turn = 0;
  const q: Queue = {
    t: from, cuts: planCuts(rng, hurry), rank: first, blocks: 0, guard: { side: 1, left: 0 }, lock: 0,
    get live() { return q.t >= BOARD.ready && q.t < 0; },
    skip() { q.t = Math.max(q.t, BOARD.ready); },
    tap(side) {
      if (!q.live || q.lock > 0) return null;
      q.guard = { side, left: GUARD };
      const cut = q.cuts.filter(c => inZone(c, q.t) && c.side === side).sort((a, b) => a.at - b.at)[0];
      if (!cut) { q.lock = WHIFF; return { type: 'whiff' }; }
      cut.state = 'blocked'; cut.since = q.t; if (cut.vip) { q.rank++; return { type: 'rude', cut }; }
      q.blocks++; return { type: 'block', cut };
    },
    tick(dt) {
      const out: QueueEvent[] = []; q.t += dt; q.guard.left = Math.max(0, q.guard.left - dt); q.lock = Math.max(0, q.lock - dt); if (q.t >= 0) return out;
      for (const c of q.cuts) {
        if (c.state === 'wait' && q.t >= c.at - c.reach) {
          // คนที่แซงเข้าไปแล้วไม่กลับมา คนที่เพิ่งโดนกั้นขอพักก่อน
          const busy = (i: number) => q.cuts.some(o => o.who === i && (o.state === 'run' || o.state === 'in' || (o.state === 'blocked' && q.t - o.since < REST)));
          if (!c.vip) { let i = 0; while (i < crew && busy((turn + i) % crew)) i++; if (i === crew) { c.at += 0.3; continue; } c.who = (turn + i) % crew; turn = c.who + 1; }
          c.state = 'run'; out.push({ type: 'come', cut: c });
        }
        if (c.state === 'run' && q.t >= c.at) { c.state = 'in'; c.since = q.t; if (!c.vip) q.rank++; out.push({ type: c.vip ? 'pass' : 'slip', cut: c }); }
      }
      return out;
    },
  };
  return q;
}
