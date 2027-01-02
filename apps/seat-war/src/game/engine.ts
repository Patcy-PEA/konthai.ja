// กติกาล้วนๆ ไม่แตะหน้าจอ ทดสอบได้ด้วย npm test ที่ root
import { gotSeat } from './queue.ts';
import { LEAN_MIN, LEAN_MAX, DOOR_HOLD, ENDLESS_RAMP, ENDLESS_FLOOR, TICKET_HOPS, EVENT_AT, EVENT_TIME, BRAKE_AT, CARRY_TIME, CARRY_RATE, CALL_BUSY, EXIT_CROWD, type EventKind, BLOCK_CHANCE, BLOCK_BONUS, SEAT_MAX, MINI_TIME, MINI_STEP, RED_GROUP, RED_SEATS, PRANK_AT, PRANK_TIME, PRANKS, RUSH_SEATS, HELP_FROM, HELP_TIME, type HelpKind, EXIT_WINDOW, TIRED_AFTER, WARM_SEAT, CALM_EVERY, COMBO_MAX, COMBO_STEP, DECOYS, FAKES, FAST_DASH, POINTS, PRIORITY, RIDERS, STAR_CHANCE, STAR_RIVALS, STATIONS, STATION_TIME, type DecoyId, type TitleId } from '../data/gameData.ts';

export const SEATS = 6;
export const TOTAL_TIME = STATIONS.length * STATION_TIME;

export type Seat = { by: 'rider'; who: number } | { by: 'me' } | { by: 'visitor'; who: number } | { by: 'empty' } | { by: 'decoy'; what: DecoyId };
export interface Offer { seat: number; decoy: DecoyId | null; /** คู่แข่งที่กำลังเดินมาแย่ง */ rival: number; t: number; ttl: number; /** มีคนยืนบัง มองไม่เห็นเบาะ ต้องขอทางก่อน */ blocked: boolean }
export interface Visit { real: boolean; who: number; t: number; ttl: number; say: number }
/** ตัวป่วน t = เวลาที่ป่วน, done = เตือนแล้ว/ไม่มีใครเตือน, after = เวลาหลังจากนั้น */
export interface PrankState { who: number; t: number; done: '' | 'warned' | 'ignored'; after: number }
/** เหตุช่วงหลัง ask = รอเราไปช่วย, busy = กำลังเล่นมินิเกม (เวลาในรถหยุด) */
export interface HelpState { kind: HelpKind; t: number; state: 'ask' | 'busy' | 'ok' | 'fail'; after: number; /** เวลามินิเกม */ limit: number }
export interface Stats { yields: number; noYield: number; caught: number; badSeat: number; fakeYield: number; seats: number; sitTime: number; standTime: number; sleepTime: number; bestCombo: number; warns: number }

/** อีเว้นระหว่างทาง done = ตัดสินใจ/หมดเวลาแล้ว */
export interface RideEvent { kind: EventKind; t: number; done: boolean; /** กดค้างมาแล้วกี่วิ */ held?: number; /** เจอครั้งแรก: เวลาหยุดรอจนกว่าจะตอบ */ teach?: boolean }

export type PointKey = keyof typeof POINTS;
export type GameEvent =
  | { type: 'station'; index: number; slid: boolean; asleep: boolean }
  | { type: 'offer'; decoy: boolean; rival: number }
  | { type: 'visit'; real: boolean }
  | { type: 'prank'; who: number }
  | { type: 'help'; kind: HelpKind }
  | { type: 'event'; kind: EventKind }
  | { type: 'points'; key: PointKey; score: number; karma: number; combo: number }
  | { type: 'note'; key: 'missedSeat' | 'noSeat' | 'excused' | 'standUp' | 'needSeat' | 'rushLate' | 'sleptThrough' }
  | { type: 'ticket'; missed: boolean }
  | { type: 'end'; kicked: boolean };

export interface Game {
  readonly seats: Seat[]; readonly stats: Stats;
  time: number; station: number; /** ผ่านมากี่ป้ายแล้ว (∞ ใช้นับต่อหลังรถวน) */ stops: number; score: number; karma: number; combo: number;
  seat: number | null; asleep: boolean; offer: Offer | null; visit: Visit | null;
  prank: PrankState | null; help: HelpState | null;
  over: boolean; kicked: boolean;
  event: RideEvent | null;
  /** คนขวางประตูตอนถึงปลายทาง ต้องขอทางอีกกี่ที */
  crowd: number;
  /** คุยสายอยู่อีกกี่วิ พุ่งนั่งไม่ได้ */
  busy: number;
  /** ตอบอีเว้น: true = ปุ่มรับ / false = ปุ่มปฏิเสธ */
  choose(yes: boolean): void;
  /** กดค้าง/ปล่อย ปุ่มจับราว */
  hold(on: boolean): void;
  /** เดินเฉพาะตัวกันกดรัว สำหรับรอบสอนที่เวลาไม่เดิน */
  cool(dt: number): void;
  /** ลำดับสถานีที่ต้องลง */
  readonly dest: number;
  /** ∞: dest นับเป็นป้ายที่ผ่าน (เทียบกับ stops) และมีตั๋วใบใหม่เรื่อยๆ */
  readonly endless: boolean; /** ∞: ลงถูกป้ายมาแล้วกี่ใบ */ tickets: number;
  /** ∞: เลิกเล่นเอง เก็บแต้ม */
  stop(): void;
  /** รถจอดอยู่ ลงได้ */
  doorsOpen: boolean; missed: boolean; wrong: boolean;
  /** ผลการแย่งขึ้นรถ: เข้าเป็นคนที่เท่าไร */
  rush(rank: number): void;
  /** ลุกไปเตือนตัวป่วน (เสียเบาะ) */
  warn(): void;
  /** ลุกไปช่วย (เสียเบาะ) แล้วบอกผลมินิเกม */
  goHelp(): void; helped(ok: boolean): void;
  dash(): void; getOff(): void; yieldSeat(): void; sleep(on: boolean): void; tick(dt: number): void; drain(): GameEvent[];
}

export function createGame(rng: () => number = Math.random, dest = 5, base = 1, extras = false, endless = false, kinds: EventKind[] = ['brake', 'bag', 'call', 'kid']): Game {
  let hurry = base;
  const pick = (n: number) => Math.floor(rng() * n);
  let events: GameEvent[] = [];
  let gap = 1.2, visitIn = 0, lock = 0, sleepLock = 0, sitAcc = 0, calmAcc = 0, glanceAcc = 0, lastFake = false, standFor = 0, satFor = 0, firstPrank = -1, redVisit = false, helps: HelpKind[] = [], helped = 0, deck: EventKind[] = [], holding = false, carry = 0;
  const emit = (e: GameEvent) => { events.push(e); };
  const atDest = () => (endless ? g.stops : g.station) === g.dest;
  /** ∞: แจกตั๋วใบใหม่ ให้ลงอีก 2-4 ป้าย */
  const newTicket = (missed: boolean) => {
    (g as { dest: number }).dest = g.stops + TICKET_HOPS[0] + pick(TICKET_HOPS[1] - TICKET_HOPS[0] + 1); g.crowd = 0;
    emit({ type: 'ticket', missed });
  };
  const onRed = () => g.seat !== null && RED_SEATS.includes(g.seat);
  const cfg = () => STATIONS[Math.min(g.stops, STATIONS.length - 1)]; // ∞ วนรถแต่ความยากค้างที่ป้ายท้าย
  const newRider = (not = -1): { by: 'rider'; who: number } => {
    const used = g.seats.map(s => (s.by === 'rider' ? s.who : -1)), free = RIDERS.map((_, i) => i).filter(i => !used.includes(i) && i !== not);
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
    g.seat = null; g.asleep = false; g.visit = null; gap = cfg().seatGap; calmAcc = standFor = 0;
  };
  const closeOffer = () => { if (g.offer) g.seats[g.offer.seat] = { by: 'rider', who: g.offer.rival }; g.offer = null; gap = cfg().seatGap; };

  const g: Game = {
    seats: [], stats: { yields: 0, noYield: 0, caught: 0, badSeat: 0, fakeYield: 0, seats: 0, sitTime: 0, standTime: 0, sleepTime: 0, bestCombo: 0, warns: 0 },
    time: 0, station: 0, stops: 0, score: 0, karma: 100, combo: 0, seat: null, asleep: false, offer: null, visit: null, prank: null, help: null, over: false, kicked: false, dest, endless, tickets: 0, doorsOpen: false, missed: false, wrong: false, event: null, crowd: 0, busy: 0,

    choose(yes) {
      const v = g.event;
      if (g.over || !v || v.done || v.kind === 'brake' || v.kind === 'drop' || v.kind === 'lean' || v.t < 0.4) return; // กันนิ้วที่กดปุ่มอื่นอยู่พอดี
      if (v.kind === 'door' && yes) return; // กั้นประตูต้องกดค้าง
      settle(v, yes);
    },
    hold(on) {
      holding = on;
      const v = g.event;
      if (g.over || !v || v.done) return;
      if (v.kind === 'drop' && on) { v.done = true; holding = false; give('returned'); }
      else if (!on && v.held) {
        if (v.kind === 'lean' && v.held >= LEAN_MIN) { v.done = true; give('leanOk'); } else v.held = 0;
      }
    },
    cool(dt) { lock -= dt; sleepLock -= dt; },
    stop() { if (endless) finish(false); },

    rush(rank) {
      if (g.seat !== null || g.time > 0) return;
      if (!gotSeat(rank)) { emit({ type: 'note', key: 'rushLate' }); return; }
      g.seat = pick(SEATS); g.seats[g.seat] = { by: 'me' }; g.stats.seats++; visitIn = cfg().visitGap; give('rush', RUSH_SEATS + 1 - rank);
    },
    warn() {
      if (g.over || !g.prank || g.prank.done || g.prank.t < 0.6) return;
      g.prank.done = 'warned'; g.asleep = false; g.stats.warns++;
      // ต้องลุกจากเบาะเดินไปเตือน ที่นั่งโดนคนอื่นเสียบ
      if (g.seat !== null) stand(newRider());
      give('warn');
    },
    goHelp() {
      if (g.over || g.help?.state !== 'ask' || g.help.t < 0.6) return;
      g.help.state = 'busy'; g.asleep = false; if (g.seat !== null) stand(newRider());
    },
    helped(ok) { if (g.help?.state !== 'busy') return; g.help.state = ok ? 'ok' : 'fail'; give(HELP_KEY[g.help.kind][ok ? 0 : 1]); },
    dash() {
      if (g.over || g.seat !== null) return;
      if (lock > 0) return;
      const o = g.offer;
      if (!o) { lock = 0.5; calmAcc = 0; emit({ type: 'note', key: 'noSeat' }); return; } // กันกดรัว
      if (o.blocked) { o.blocked = false; lock = 0.35; emit({ type: 'note', key: 'excused' }); return; }
      if (o.decoy) { lock = 0.7; calmAcc = 0; g.stats.badSeat++; closeOffer(); fail('decoySeat'); return; }
      g.offer = null; g.seat = o.seat; g.seats[o.seat] = { by: 'me' }; g.stats.seats++;
      visitIn = cfg().visitGap; sitAcc = glanceAcc = satFor = 0;
      give(o.t < FAST_DASH ? 'fastSeat' : 'seat');
    },
    getOff() {
      if (g.over || !g.doorsOpen) return;
      if (atDest() && g.crowd > 0) { g.crowd--; emit({ type: 'note', key: 'excused' }); return; }
      if (endless) {
        if (!atDest()) return;
        // ลงแล้วขึ้นใหม่ต่อเลย ที่นั่งเดิมมีคนเสียบ
        if (g.seat !== null) stand(newRider());
        g.tickets++; give('exit'); newTicket(false); return;
      }
      g.seat = null; if (atDest()) give('exit'); else g.wrong = true;
      finish(false);
    },
    yieldSeat() {
      if (g.over || g.seat === null) return;
      const v = g.visit;
      if (!v) { const cold = satFor < WARM_SEAT; stand(newRider()); if (cold) give('coldSeat'); else emit({ type: 'note', key: 'standUp' }); return; }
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
      if (g.over || g.help?.state === 'busy') return;
      // ป้ายอีเว้นขึ้นอยู่ เกมหยุดรอ เดินแค่เวลาตัดสินใจ (ครั้งแรกหยุดเวลานั้นด้วย หลัง 0.5 วิที่กันนิ้วลั่น)
      const v = g.event;
      if (v && !v.done) {
        if (!(v.teach && v.t >= 0.5 && !holding)) v.t += dt;
        if (v.kind === 'brake') {
          if (g.seat !== null) { v.done = true; holding = false; } // นั่งอยู่ไม่โดนอะไร
          else if (v.t >= BRAKE_AT) { const ok = holding; v.done = true; holding = false; give(ok ? 'gripped' : 'fell'); }
        }
        else if ((v.kind === 'kid' || v.kind === 'lean') && g.seat === null) v.done = true;
        else if (holding && (v.kind === 'lean' || v.kind === 'door')) {
          v.held = (v.held ?? 0) + dt;
          if (v.kind === 'lean' && v.held > LEAN_MAX) { v.done = true; holding = false; give('leanWoke'); }
          else if (v.kind === 'door' && v.held >= DOOR_HOLD) { v.done = true; holding = false; give('doorHeld'); }
        }
        else if (v.t >= EVENT_TIME) settle(v, false, true);
        return;
      }
      g.time = endless ? g.time + dt : Math.min(TOTAL_TIME, g.time + dt); lock -= dt; sleepLock -= dt;
      if (!endless && g.time >= TOTAL_TIME - 1e-6) { g.missed = true; finish(false); return; }
      const clock = g.time % STATION_TIME, p = g.prank, h = g.help;
      if (h) { if (h.state !== 'ask') { h.after += dt; if (h.after > 2.4) g.help = null; } else if ((h.t += dt) >= HELP_TIME) { h.state = 'fail'; give(HELP_KEY[h.kind][1]); if (g.over) return; } }
      if (!p) { if (clock >= PRANK_AT && clock - dt < PRANK_AT) {
        // สถานีท้ายๆ สลับเหตุกับตัวป่วนทีละสถานี เหตุ: ชานมหกก่อน แล้วสลับของพังกับป้าทะเลาะ
        if (g.stops >= HELP_FROM && (g.stops - HELP_FROM) % 2 === 0) { if (!helps.length) helps = pick(2) ? ['tea', 'broken', 'fight'] : ['tea', 'fight', 'broken']; const kind = helps.shift()!; g.help = { kind, t: 0, state: 'ask', after: 0, limit: Math.max(2, MINI_TIME - MINI_STEP * helped++) * hurry }; emit({ type: 'help', kind }); return; }
         if (firstPrank < 0) firstPrank = pick(PRANKS.length); g.prank = { who: (firstPrank + g.stops) % PRANKS.length, t: 0, done: '', after: 0 }; emit({ type: 'prank', who: g.prank.who }); } }
      else if (p.done) { p.after += dt; if (p.after > 2.4) g.prank = null; }
      else if ((p.t += dt) >= PRANK_TIME) { p.done = 'ignored'; give('noWarn'); if (g.over) return; }
      carry -= dt; g.busy -= dt;
      if (extras && !g.event && clock >= EVENT_AT && clock - dt < EVENT_AT) spawn();
      const index = Math.floor(g.time / STATION_TIME);
      if (index !== g.stops) {
        // เข้าสถานีใหม่: เบรกแรง คนนั่งไหลตกเบาะ ต้องแย่งกันใหม่
        const slid = g.seat !== null, asleep = g.asleep; g.stops = index; g.station = index % STATIONS.length;
        if (endless) hurry = base * Math.max(ENDLESS_FLOOR, 1 - index * ENDLESS_RAMP);
        if (slid) stand(newRider());
        if (g.offer) closeOffer();
        g.seats.forEach((s, i) => { if (s.by === 'visitor') g.seats[i] = newRider(); });
        g.event = null; holding = false; if (extras && index === g.dest) g.crowd = EXIT_CROWD;
        gap = 1.4; emit({ type: 'station', index: g.station, slid, asleep });
      }
      const into = g.time - index * STATION_TIME; g.doorsOpen = index > 0 && into < EXIT_WINDOW;
      if (index === g.dest && !g.doorsOpen) {
        if (!endless) { g.missed = true; finish(false); return; }
        give('overshoot'); if (g.over) return; newTicket(true);
      }
      if (g.seat === null) tickStanding(dt); else tickSeated(dt);
    },
    drain() { const e = events; events = []; return e; },
  };

  // สับไพ่อีเว้นแล้วแจกทีละใบ ใบที่ใช้กับท่าตอนนี้ไม่ได้ (เบรกตอนนั่ง เด็กเตะตอนยืน) เก็บไว้ก่อน
  function spawn() {
    if (g.stops % 2 === 0 || atDest()) return; // สถานีเว้นสถานี ไม่ให้ถี่เกิน
    const fits = (k: EventKind) => (k === 'brake' ? g.seat === null : k === 'kid' || k === 'lean' ? g.seat !== null : true);
    if (!deck.some(fits)) { const all: EventKind[] = [...kinds]; while (all.length) deck.push(all.splice(pick(all.length), 1)[0]); }
    const [kind] = deck.splice(deck.findIndex(fits), 1); g.event = { kind, t: 0, done: false }; emit({ type: 'event', kind });
  }
  /** ตัดสินอีเว้น timeout = ปล่อยจนหมดเวลา */
  function settle(v: RideEvent, yes: boolean, timeout = false) {
    v.done = true;
    if (v.kind === 'bag') { if (yes) { carry = CARRY_TIME; give('carry'); } }
    else if (v.kind === 'call') { if (yes) { lock = g.busy = CALL_BUSY; give('callYes'); } else give('callNo'); }
    else if (v.kind === 'kid' && g.seat !== null) { if (yes && !timeout) { stand(newRider()); give('kidUp'); } else give('kidStay'); }
  }

  function tickStanding(dt: number) {
    g.stats.standTime += dt; calmAcc += dt; standFor += dt;
    if (calmAcc >= CALM_EVERY) { calmAcc -= CALM_EVERY; give(standFor > TIRED_AFTER + 0.05 ? 'tired' : 'calm'); if (g.over) return; }
    if (g.offer) {
      g.offer.t += dt;
      if (g.offer.t >= g.offer.ttl) { const real = !g.offer.decoy; closeOffer(); if (real) emit({ type: 'note', key: 'missedSeat' }); }
    } else if ((gap -= dt) <= 0) {
      const decoy = rng() < cfg().decoySeat ? DECOYS[pick(DECOYS.length)] : null, seat = pick(SEATS), was = g.seats[seat];
      g.seats[seat] = decoy ? { by: 'decoy', what: decoy } : { by: 'empty' };
      const stars = STAR_RIVALS.filter(i => !g.seats.some(s => s.by === 'rider' && s.who === i) && !(was.by === 'rider' && was.who === i));
      const rival = stars.length && rng() < STAR_CHANCE ? stars[pick(stars.length)] : newRider(was.by === 'rider' ? was.who : -1).who;
      const blocked = g.stops > 0 && rng() < BLOCK_CHANCE;
      g.offer = { seat, decoy, rival, t: 0, ttl: Math.min(SEAT_MAX, cfg().seatTime + (blocked ? BLOCK_BONUS : 0)) * hurry * (carry > 0 ? CARRY_RATE : 1), blocked }; emit({ type: 'offer', decoy: !!decoy, rival });
    }
  }

  function tickSeated(dt: number) {
    g.stats.sitTime += dt; sitAcc += dt; satFor += dt;
    if (g.asleep) { g.stats.sleepTime += dt; glanceAcc += dt; }
    // แกล้งหลับ = หนีความอึดอัด ได้แต้มนั่งแต่ Karma ไม่ลด
    if (sitAcc >= 1) {
      sitAcc -= 1;
      if (g.asleep) { g.score += POINTS.sitting.score; emit({ type: 'points', key: 'sitting', score: POINTS.sitting.score, karma: 0, combo: g.combo }); } else give('sitting');
      if (g.over) return;
    }
    if (g.asleep && glanceAcc >= 1) { glanceAcc -= 1; if (rng() < cfg().glance) { redVisit = !!g.visit?.real; caught(); return; } }
    const v = g.visit;
    if (!v) {
      if ((visitIn -= dt) <= 0) {
        const real = lastFake && cfg().fakeVisit < 1 ? true : rng() >= cfg().fakeVisit * (onRed() ? 0.4 : 1), from = real ? PRIORITY : FAKES, who = real && onRed() ? RED_GROUP[pick(RED_GROUP.length)] : pick(from.length);
        lastFake = !real; g.visit = { real, who, t: 0, ttl: cfg().react * hurry, say: pick(from[who].say.length) }; emit({ type: 'visit', real });
      }
      return;
    }
    v.t += dt; if (v.t < v.ttl) return;
    redVisit = v.real; g.visit = null; visitIn = cfg().visitGap;
    if (!v.real) { if (g.asleep) give('dodge'); return; }
    if (!g.asleep) { g.stats.noYield++; fail(onRed() ? 'redSeat' : 'noYield'); } else if (rng() < cfg().caught) caught(); else emit({ type: 'note', key: 'sleptThrough' });
  }
  function caught() { const red = onRed() && !!redVisit; g.asleep = false; g.visit = null; visitIn = cfg().visitGap; sleepLock = 1.5; g.stats.caught++; fail(red ? 'redSeat' : 'caught'); }

  for (let i = 0; i < SEATS; i++) g.seats.push(newRider());
  if (endless) { newTicket(false); events = []; }
  emit({ type: 'station', index: 0, slid: false, asleep: false });
  return g;
}

const HELP_KEY: Record<HelpKind, [PointKey, PointKey]> = { tea: ['tea', 'noTea'], broken: ['call', 'noCall'], fight: ['call', 'noCall'] };
/** ผ่านด่าน: ลงถูกสถานีและแต้มถึงเป้า */
export const cleared = (title: TitleId, score: number, target: number) => !['kicked', 'missed', 'wrong'].includes(title) && score >= target;
export const scolded = (s: Stats) => s.noYield + s.caught + s.badSeat + s.fakeYield;

export function titleFor(g: Pick<Game, 'kicked' | 'missed' | 'wrong' | 'stats'>): TitleId {
  const s = g.stats;
  if (g.kicked) return 'kicked';
  if (g.missed) return 'missed';
  if (g.wrong) return 'wrong';
  if (s.caught >= 2 || s.sleepTime >= 20) return 'actor';
  if (s.noYield >= 2) return 'glue';
  if (s.yields >= 9) return 'citizen';
  return s.sitTime > s.standTime ? 'king' : 'pole';
}
