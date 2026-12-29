import { CHAMPS, INTRO_N, RUSH_TAPS } from '../data/gameData.ts';

let last = '';

/** ตัวเลขประจำตา สุ่มใหม่ทุกครั้ง: เวลาออกเลื่อนกี่นาที, ตู้, เกณฑ์รัวแย่งขึ้นรถ, เป้าคะแนนบวกลบ, ผู้ท้าชิงที่จะแนะนำตัว (ไม่ซ้ำคน) กับจำนวนสมัย */
export function deal(rng: () => number = Math.random) {
  const int = (lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
  // ไม่ซ้ำคนเดิมกับตาก่อน
  const pool = CHAMPS.filter(c => c[0] !== last), cast = Array.from({ length: INTRO_N }, () => { const [doll, name, brag] = pool.splice(int(0, pool.length - 1), 1)[0]; last = doll; return { doll, line: `${name} แชมป์ ${int(2, 25)} สมัย ${brag}` }; });
  return { cast, late: int(0, 40), car: int(1, 4), taps: RUSH_TAPS + int(-3, 3), bonus: int(-3, 3) * 100 };
}
