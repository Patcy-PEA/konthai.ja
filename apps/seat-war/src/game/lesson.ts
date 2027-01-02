// รอบสอน: ฉากเดียวกับเกมจริง แต่เวลาไม่เดิน แต่ละขั้นรอจนผู้เล่นกดเอง
import { createGame, type Game, type GameEvent } from './engine.ts';
import { EXIT_CROWD, RIDERS, STATION_TIME } from '../data/gameData.ts';

export type Step = 'sit' | 'yield' | 'warn' | 'exit';
export interface Lesson extends Game { step: Step }

const SEAT = 2, FOREVER = 1e9;

export function createLesson(dest: number): Lesson {
  const g = createGame(Math.random, dest) as Lesson;
  let events: GameEvent[] = [], wait = 0.8;
  const drain = g.drain;
  g.step = 'sit'; g.time = 3; // รถจอดนิ่ง
  g.drain = () => { const out = [...drain(), ...events]; events = []; return out; };
  g.tick = dt => {
    if (g.over) return;
    g.cool(dt);
    if (g.step === 'sit') {
      if (g.seat !== null) { g.step = 'yield'; wait = 1.2; return; }
      if (!g.offer && (wait -= dt) <= 0) {
        const rival = Math.max(0, RIDERS.findIndex((_, i) => !g.seats.some(s => s.by === 'rider' && s.who === i)));
        g.seats[SEAT] = { by: 'empty' }; g.offer = { seat: SEAT, decoy: null, rival, t: 0, ttl: FOREVER, blocked: true }; events.push({ type: 'offer', decoy: false, rival });
      }
    } else if (g.step === 'yield') {
      if (g.stats.yields > 0) {
        if ((wait -= dt) <= 0) { g.step = 'warn'; g.prank = { who: 0, t: 1, done: '', after: 0 }; events.push({ type: 'prank', who: 0 }); }
        return;
      }
      // ลุกไปก่อนมีคนมา: จับนั่งใหม่
      if (g.seat === null) { g.seat = SEAT; g.seats[SEAT] = { by: 'me' }; wait = 1.2; }
      if (!g.visit && (wait -= dt) <= 0) { g.visit = { real: true, who: 0, t: 0, ttl: FOREVER, say: 0 }; events.push({ type: 'visit', real: true }); wait = 1.2; }
    } else if (g.step === 'warn') {
      // ตัวป่วนค้างรอจนกว่าจะกดเตือน แล้วรอให้เขาขอโทษจบก่อน
      if (g.prank?.done && (g.prank.after += dt) > 2.4) { g.prank = null; g.step = 'exit'; g.station = dest; g.time = dest * STATION_TIME + 3; g.doorsOpen = true; g.crowd = EXIT_CROWD; events.push({ type: 'station', index: dest, slid: false, asleep: false }); }
    }
  };
  return g;
}
