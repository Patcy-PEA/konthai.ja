import { CHAMPS } from '../data/gameData.ts';

let last = '';

/** ตัวเลขประจำตา สุ่มใหม่ทุกครั้ง: เวลาออกเลื่อนกี่นาที, ตู้, เป้าคะแนนบวกลบ, แชมป์แซงคิว (ไม่ซ้ำตาก่อน) กับจำนวนสมัย */
export function deal(rng: () => number = Math.random) {
  const int = (lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
  const pool = CHAMPS.filter(c => c[0] !== last), [champ, name, brag] = pool[int(0, pool.length - 1)]; last = champ;
  return { champ, line: `${name} แชมป์แซงคิว ${int(2, 25)} สมัย ${brag}`, late: int(0, 40), car: int(1, 4), bonus: int(-3, 3) * 100 };
}
