import { RUSH_TAPS } from '../data/gameData.ts';

/** ตัวเลขประจำตา สุ่มใหม่ทุกครั้ง: เวลาออกเลื่อนกี่นาที, ตู้, เกณฑ์รัวแย่งขึ้นรถ, เป้าคะแนนบวกลบ */
export function deal(rng: () => number = Math.random) {
  const int = (lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
  return { late: int(0, 40), car: int(1, 4), taps: RUSH_TAPS + int(-3, 3), bonus: int(-3, 3) * 100 };
}
