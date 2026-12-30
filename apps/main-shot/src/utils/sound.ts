// เสียงของเกมนี้ สังเคราะห์จาก Web Audio API ใช้เครื่องเสียงร่วมกับเกมรถไฟฟ้า (ปุ่มปิดเสียงและเสียงป้าบ่น)
import { tone, tune } from '@seat/utils/sound.ts';
export { hush, talkAs, unlockSound } from '@seat/utils/sound.ts';

let foot = 0;
export const sfx = {
  /** ตั่บๆ รัวฝีเท้า สลับซ้ายขวา */
  step() { foot ^= 1; tone(foot ? 190 : 160, 70, 0.06, { type: 'triangle', vol: 0.3 }); },
  /** ผลักปึ้ก */
  push() { tone(240, 55, 0.16, { type: 'square', vol: 0.26 }); tone(95, 38, 0.24, { vol: 0.6 }); },
  whiff() { tone(520, 190, 0.12, { vol: 0.12 }); },
  pose() { tune([880, 1175], 0.05, 0.09, 'triangle', 0.22); },
  beep(n: number) { tone(n === 1 ? 1320 : 880, n === 1 ? 1320 : 880, 0.09, { type: 'square', vol: 0.09 }); },
  /** แชะ! */
  shutter() { tone(2600, 900, 0.03, { type: 'square', vol: 0.3 }); tone(1500, 300, 0.05, { type: 'sawtooth', vol: 0.25, at: 0.06 }); tone(3200, 2400, 0.4, { vol: 0.05, at: 0.05 }); },
  /** วิ้ง สวยสับ */
  ting() { tune([1047, 1568, 2093], 0.07, 0.3, 'sine', 0.25); },
  ok() { tune([659, 784], 0.09, 0.14, 'triangle', 0.24); },
  /** บ้ง โดนบัง */
  bong() { tone(190, 55, 0.5, { type: 'sawtooth', vol: 0.3 }); tone(95, 40, 0.6, { vol: 0.5 }); },
  round() { tune([523, 784], 0.1, 0.16, 'triangle', 0.24); },
  encore() { tune([523, 659, 784, 1047], 0.09, 0.2, 'triangle', 0.28); },
  alert() { tune([700, 930, 700], 0.08, 0.08, 'square', 0.1); },
  move() { tone(420, 760, 0.18, { vol: 0.2 }); },
  win() { tune([523, 659, 784, 1047, 784, 1047], 0.11, 0.24, 'triangle', 0.32); },
  lose() { tune([440, 415, 392, 330], 0.2, 0.28, 'sawtooth', 0.16); },
};
