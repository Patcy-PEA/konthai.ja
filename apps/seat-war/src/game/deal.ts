import { CHAMPS, RUSH_TAPS } from '../data/gameData.ts';

let lastChamp = -1;

/** ตัวเลขประจำตา สุ่มใหม่ทุกครั้ง: เวลาออกเลื่อนกี่นาที, ตู้, เกณฑ์รัวแย่งขึ้นรถ, เป้าคะแนนบวกลบ, ตัวเต็ง (ไม่ซ้ำตาก่อน) กับจำนวนสมัย */
export function deal(rng: () => number = Math.random) {
  const int = (lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
  let c = int(0, CHAMPS.length - 1); if (c === lastChamp) c = (c + 1) % CHAMPS.length; lastChamp = c;
  const [doll, name, brag] = CHAMPS[c];
  return { champ: doll, champLine: `${name} แชมป์ ${int(2, 25)} สมัย ${brag}`, late: int(0, 40), car: int(1, 4), taps: RUSH_TAPS + int(-3, 3), bonus: int(-3, 3) * 100 };
}
