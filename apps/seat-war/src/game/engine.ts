// กติกาล้วนๆ ไม่แตะหน้าจอ ทดสอบได้ด้วย npm test ที่ root
import { CALM_EVERY, COMBO_MAX, COMBO_STEP, DECOYS, FAKES, FAST_DASH, POINTS, PRIORITY, RIDERS, STATIONS, STATION_TIME, type DecoyId, type TitleId } from '../data/gameData.ts';

export const SEATS = 4;
export const TOTAL_TIME = STATIONS.length * STATION_TIME;

export type Seat = { by: 'rider'; who: number } | { by: 'me' } | { by: 'visitor'; who: number } | { by: 'empty' } | { by: 'decoy'; what: DecoyId };
export interface Offer { seat: number; decoy: DecoyId | null; t: number; ttl: number }
export interface Visit { real: boolean; who: number; t: number; ttl: number; say: number }
export interface Stats { yields: number; noYield: number; caught: number; badSeat: number; fakeYield: number; seats: number; sitTime: number; standTime: number; sleepTime: number; bestCombo: number }

export type PointKey = keyof typeof POINTS;
export type GameEvent =
  | { type: 'station'; index: number; slid: boolean; asleep: boolean }
  | { type: 'offer'; decoy: boolean }
  | { type: 'visit'; real: boolean }
  | { type: 'points'; key: PointKey; score: number; karma: number; combo: number }
  | { type: 'note'; key: 'missedSeat' | 'noSeat' | 'standUp' | 'needSeat' | 'sleptThrough' }
  | { type: 'end'; kicked: boolean };

export interface Game {
  readonly seats: Seat[]; readonly stats: Stats;
  time: number; station: number; score: number; karma: number; combo: number;
  seat: number | null; asleep: boolean; offer: Offer | null; visit: Visit | null;
  over: boolean; kicked: boolean;
  dash(): void; yieldSeat(): void; sleep(on: boolean): void; tick(dt: number): void; drain(): GameEvent[];
}

export function createGame(rng: () => number = Math.random): Game {
  const pick = (n: number) => Math.floor(rng() * n);
  let events: GameEvent[] = [];
  let gap = 1.2, visitIn = 0, lock = 0, sleepLock = 0, sitAcc = 0, calmAcc = 0, glanceAcc = 0, lastFake = false;
  const emit = (e: GameEvent) => { events.push(e); };
  const cfg = () => STATIONS[g.station];
  const newRider = (): Seat => {
    const used = g.seats.map(s => (s.by === 'rider' ? s.who : -1)), free = RIDERS.map((_, i) => i).filter(i => !used.includes(i));
    return { by: 'rider', who: free[pick(free.length)] };
  };

  const finish = (kicked: boolean) => {
    if (g.over) return;
    g.over = true; g.kicked = kicked; g.asleep = false; g.offer = null; g.visit = null;
    emit({ type: 'end', kicked });
  };
  const give = (key: PointKey, mult = 1) => {
    const score = Math.round(POINTS[key].score * mult), before = g.karma;
    g.score += score; g.karma = Math.max(0, Math.min(100, g.karma + POINTS[key].karma));
    emit({ type: 'points', key, score, karma: g.karma - before, combo: g.combo });
    if (g.karma <= 0) finish(true);
  };
  const fail = (key: PointKey) => { g.combo = 0; give(key); };
  const stand = (next: Seat) => {
    if (g.seat !== null) g.seats[g.seat] = next;
    g.seat = null; g.asleep = false; g.visit = null; gap = cfg().seatGap; calmAcc = 0;
  };
  const closeOffer = () => { if (g.offer) g.seats[g.offer.seat] = newRider(); g.offer = null; gap = cfg().seatGap; };

  const g: Game = {
    seats: [], stats: { yields: 0, noYield: 0, caught: 0, badSeat: 0, fakeYield: 0, seats: 0, sitTime: 0, standTime: 0, sleepTime: 0, bestCombo: 0 },
    time: 0, station: 0, score: 0, karma: 100, combo: 0, seat: null, asleep: false, offer: null, visit: null, over: false, kicked: false,

    dash() {
      if (g.over || g.seat !== null || lock > 0) return;
      const o = g.offer;
      if (!o) { lock = 0.5; calmAcc = 0; emit({ type: 'note', key: 'noSeat' }); return; } // กันกดรัว
      if (o.decoy) { lock = 0.7; calmAcc = 0; g.stats.badSeat++; closeOffer(); fail('decoySeat'); return; }
      g.offer = null; g.seat = o.seat; g.seats[o.seat] = { by: 'me' }; g.stats.seats++;
      visitIn = cfg().visitGap; sitAcc = glanceAcc = 0;
      give(o.t < FAST_DASH ? 'fastSeat' : 'seat');
    },
    yieldSeat() {
      if (g.over || g.seat === null) return;
      const v = g.visit;
      if (!v) { stand(newRider()); emit({ type: 'note', key: 'standUp' }); return; }
      if (v.real) {
        stand({ by: 'visitor', who: v.who }); g.stats.yields++; g.combo++; g.stats.bestCombo = Math.max(g.stats.bestCombo, g.combo);
        give('yield', Math.min(COMBO_MAX, 1 + COMBO_STEP * (g.combo - 1)));
      } else { stand(newRider()); g.stats.fakeYield++; fail('fakeYield'); }
    },
    sleep(on) {
      if (g.over) return;
      if (!on) { g.asleep = false; return; }
      if (g.seat === null) { emit({ type: 'note', key: 'needSeat' }); return; }
      if (sleepLock <= 0) { g.asleep = true; glanceAcc = 0; }
    },
    tick(dt) {
      if (g.over) return;
      g.time = Math.min(TOTAL_TIME, g.time + dt); lock -= dt; sleepLock -= dt;
      if (g.time >= TOTAL_TIME - 1e-6) { finish(false); return; }
      const index = Math.floor(g.time / STATION_TIME);
      if (index !== g.station) {
        // เข้าสถานีใหม่: เบรกแรง คนนั่งไหลตกเบาะ ต้องแย่งกันใหม่
        const slid = g.seat !== null, asleep = g.asleep; g.station = index;
        if (slid) stand(newRider());
        if (g.offer) closeOffer();
        g.seats.forEach((s, i) => { if (s.by === 'visitor') g.seats[i] = newRider(); });
        gap = 1.4; emit({ type: 'station', index, slid, asleep });
      }
      if (g.seat === null) tickStanding(dt); else tickSeated(dt);
    },
    drain() { const e = events; events = []; return e; },
  };

  function tickStanding(dt: number) {
    g.stats.standTime += dt; calmAcc += dt;
    if (calmAcc >= CALM_EVERY) { calmAcc -= CALM_EVERY; give('calm'); if (g.over) return; }
    if (g.offer) {
      g.offer.t += dt;
      if (g.offer.t >= g.offer.ttl) { const real = !g.offer.decoy; closeOffer(); if (real) emit({ type: 'note', key: 'missedSeat' }); }
    } else if ((gap -= dt) <= 0) {
      const decoy = rng() < cfg().decoySeat ? DECOYS[pick(DECOYS.length)] : null, seat = pick(SEATS);
      g.seats[seat] = decoy ? { by: 'decoy', what: decoy } : { by: 'empty' };
      g.offer = { seat, decoy, t: 0, ttl: cfg().seatTime }; emit({ type: 'offer', decoy: !!decoy });
    }
  }

  function tickSeated(dt: number) {
    g.stats.sitTime += dt; sitAcc += dt;
    if (g.asleep) { g.stats.sleepTime += dt; glanceAcc += dt; }
    // แกล้งหลับ = หนีความอึดอัด ได้แต้มนั่งแต่ Karma ไม่ลด
    if (sitAcc >= 1) {
      sitAcc -= 1;
      if (g.asleep) { g.score += POINTS.sitting.score; emit({ type: 'points', key: 'sitting', score: POINTS.sitting.score, karma: 0, combo: g.combo }); } else give('sitting');
      if (g.over) return;
    }
    if (g.asleep && glanceAcc >= 1) { glanceAcc -= 1; if (rng() < cfg().glance) { caught(); return; } }
    const v = g.visit;
    if (!v) {
      if ((visitIn -= dt) <= 0) {
        const real = lastFake && cfg().fakeVisit < 1 ? true : rng() >= cfg().fakeVisit, from = real ? PRIORITY : FAKES, who = pick(from.length);
        lastFake = !real; g.visit = { real, who, t: 0, ttl: cfg().react, say: pick(from[who].say.length) }; emit({ type: 'visit', real });
      }
      return;
    }
    v.t += dt; if (v.t < v.ttl) return;
    g.visit = null; visitIn = cfg().visitGap;
    if (!v.real) return;
    if (!g.asleep) { g.stats.noYield++; fail('noYield'); } else if (rng() < cfg().caught) caught(); else emit({ type: 'note', key: 'sleptThrough' });
  }
  function caught() { g.asleep = false; g.visit = null; visitIn = cfg().visitGap; sleepLock = 1.5; g.stats.caught++; fail('caught'); }

  for (let i = 0; i < SEATS; i++) g.seats.push(newRider());
  emit({ type: 'station', index: 0, slid: false, asleep: false });
  return g;
}

export const scolded = (s: Stats) => s.noYield + s.caught + s.badSeat + s.fakeYield;

export function titleFor(g: Pick<Game, 'kicked' | 'stats'>): TitleId {
  const s = g.stats;
  if (g.kicked) return 'kicked';
  if (s.caught >= 2 || s.sleepTime >= 10) return 'actor';
  if (s.noYield >= 2) return 'glue';
  if (s.yields >= 5) return 'citizen';
  return s.sitTime > s.standTime ? 'king' : 'pole';
}
