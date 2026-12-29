// เสียงทั้งหมดสังเคราะห์จาก Web Audio API ไม่มีไฟล์เสียง
const MUTE_KEY = 'thaionly:mute'; // ใช้ร่วมกันทุกเกมในเว็บ
let ac: AudioContext | undefined, master: GainNode | undefined;
let muted = localStorage.getItem(MUTE_KEY) === '1';

export const isMuted = () => muted;
export function unlockSound() {
  if (!ac) { ac = new AudioContext(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.7; master.connect(ac.destination); }
  if (ac.state !== 'running') void ac.resume();
}
export function toggleMute() { muted = !muted; localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); if (master) master.gain.value = muted ? 0 : 0.7; return muted; }

function tone(from: number, to: number, dur: number, { type = 'sine' as OscillatorType, vol = 0.3, at = 0 } = {}) {
  if (!ac || !master) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
}
const tune = (notes: number[], step: number, dur: number, type: OscillatorType, vol: number) => notes.forEach((f, i) => tone(f, f, dur, { type, vol, at: i * step }));

export const sfx = {
  /** ตื๊ด ตื๊ด ประตูเปิด */
  door() { tune([1180, 1180, 1180], 0.14, 0.1, 'square', 0.09); tone(120, 60, 0.4, { type: 'sawtooth', vol: 0.08, at: 0.1 }); },
  /** ป๊อก นั่งลงเบาะ */
  pok() { tone(520, 150, 0.09, { type: 'triangle', vol: 0.55 }); tone(1500, 700, 0.03, { type: 'square', vol: 0.1 }); },
  /** วิ้ง ลุกให้สำเร็จ สูงขึ้นตามคอมโบ */
  ting(combo = 1) { const k = 2 ** (Math.min(combo - 1, 6) / 12); tune([1047 * k, 1568 * k, 2093 * k], 0.07, 0.3, 'sine', 0.25); },
  /** บ้ง โดนหัก */
  bong() { tone(190, 55, 0.5, { type: 'sawtooth', vol: 0.3 }); tone(95, 40, 0.6, { vol: 0.5 }); },
  /** ฟู่ววว ขบวนสวน */
  whoosh() { tone(90, 260, 0.45, { type: 'sawtooth', vol: 0.12 }); tone(260, 70, 0.6, { type: 'sawtooth', vol: 0.12, at: 0.42 }); },
  tick() { tone(900, 900, 0.03, { type: 'square', vol: 0.06 }); },
  alert() { tune([700, 930], 0.07, 0.07, 'triangle', 0.25); },
  snore() { tone(85, 130, 0.35, { type: 'sawtooth', vol: 0.1 }); },
  win() { tune([523, 659, 784, 1047, 784, 1047], 0.11, 0.24, 'triangle', 0.32); },
  lose() { tune([440, 415, 392, 330], 0.2, 0.28, 'sawtooth', 0.16); tone(300, 40, 0.9, { type: 'square', vol: 0.14, at: 0.8 }); },
};
