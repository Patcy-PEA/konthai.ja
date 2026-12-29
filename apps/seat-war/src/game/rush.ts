import { RUSH_SEATS, RUSH_STEP, RUSH_TAPS, RUSH_TIME } from '../data/gameData.ts';

/** จังหวะบนชานชาลา (วินาที): คลิปเต็ม/คลิปย่อเริ่มที่, รถเข้าที่ 0, รถจอด, จบคลิป, ประตูเริ่มเปิด, เริ่มกดได้ */
export const BOARD = { clip: -10.2, short: -1.2, stop: 1.6, ready: 3, open: 3.7, run: 4.1 };
export const CROWD_SIZE = 12;
/** กดก่อนประตูเปิด = ชนประตู เสียเวลาไปเท่านี้ */
const TRIP = 0.6;

/** กดครบเท่านี้ได้เข้าเป็นคนที่เท่าไร */
export const rankFor = (taps: number, total = RUSH_TAPS) => Math.max(1, Math.min(CROWD_SIZE + 1, 1 + Math.ceil((total - taps) / RUSH_STEP)));
/** อยากเข้าเป็นคนที่ rank ต้องกดกี่ครั้ง */
export const tapsFor = (rank: number, total = RUSH_TAPS) => total - (rank - 1) * RUSH_STEP;
/** ต้องกดกี่ครั้งถึงได้นั่ง */
export const RUSH_PASS = tapsFor(RUSH_SEATS);
export const gotSeat = (rank: number) => rank > 0 && rank <= RUSH_SEATS;

export interface Rush { /** กดครบเท่านี้เข้าคนแรก */ total: number; t: number; at: number; taps: number; /** เหลือเวลากดกี่วิ */ left: number; rank: number; /** รู้ผลมาแล้วกี่วิ */ after: number; tripped: number; /** แรงเบียด 1 = เพิ่งกระแทก ใช้วาดคนข้างๆ กระเด็น */ shove: number; canRun: boolean; /** ข้ามคลิป */ skip(): void; tap(): 'go' | 'bump' | null; tick(dt: number): void }

/** คนที่ i ไปได้เท่าไร: ออกันแน่นหน้าประตูจนรู้ผล แล้วคนที่ชนะเราทะลุเข้าไปก่อน (เกิน 1 = เข้าไปข้างในแล้ว) */
export const crowdAt = (i: number, r: Rush) => {
  const jam = Math.max(0, Math.min(1, (r.t - BOARD.run - i * 0.12) / 1.6)) * (0.86 - i * 0.02);
  return jam + (r.rank && i < r.rank - 1 ? r.after * 2.5 : 0);
};

export function createRush(from = BOARD.ready, total = RUSH_TAPS): Rush {
  const r: Rush = {
    total, t: from, at: 0, taps: 0, left: RUSH_TIME, rank: 0, after: 0, tripped: 0, shove: 0, canRun: false,
    skip() { r.t = Math.max(r.t, BOARD.ready); },
    tap() {
      if (r.rank || r.tripped > 0) return null;
      if (!r.canRun) { if (r.t < BOARD.ready + 0.2) return null; r.tripped = BOARD.run - r.t + TRIP; return 'bump'; }
      r.taps++; r.at = r.taps / total * 0.95; r.shove = 1; if (r.taps >= total) finish(); return 'go';
    },
    tick(dt) {
      r.t += dt; r.tripped = Math.max(0, r.tripped - dt); r.shove = Math.max(0, r.shove - dt * 2.8); r.canRun = r.t >= BOARD.run;
      if (r.rank) r.after += dt; else if (r.canRun) { r.left = Math.max(0, BOARD.run + RUSH_TIME - r.t); if (!r.left) finish(); }
    },
  };
  const finish = () => { r.rank = rankFor(r.taps, total); r.at = 1; };
  return r;
}
