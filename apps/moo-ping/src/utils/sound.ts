// เสียงของเกมนี้ สังเคราะห์จาก Web Audio API ทั้งหมด ไม่มีไฟล์เสียง ใช้เครื่องเสียงร่วมกับเกมรถไฟฟ้า
import { mixer, tone, tune } from '@seat/utils/sound.ts';
export { announce, hush, isMuted, talkAs, unlockSound } from '@seat/utils/sound.ts';

let noise: AudioBuffer | undefined, hiss: { gain: GainNode; band: BiquadFilterNode } | undefined;
const buffer = (ac: AudioContext) => { if (!noise) { noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.02 ? 1.6 : 0.6); } return noise; };
/** เสียงซ่าสั้นๆ */
function burst(freq: number, dur: number, vol: number, at = 0) {
  const m = mixer(); if (!m) return; const { ac, master } = m, t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buffer(ac); f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(freq * 0.6, t + dur); f.Q.value = 0.7;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + dur + 0.02);
}
/** ฉ่าเตา ดังตามจำนวนไม้บนเตา (0 = เงียบ) */
export function sizzle(n: number) {
  const m = mixer(); if (!m) return; const { ac, master } = m; if (!hiss) { const s = ac.createBufferSource(), band = ac.createBiquadFilter(), gain = ac.createGain(); s.buffer = buffer(ac); s.loop = true; band.type = 'highpass'; band.frequency.value = 3200; gain.gain.value = 0; s.connect(band).connect(gain).connect(master); s.start(); hiss = { gain, band }; }
  hiss.gain.gain.setTargetAtTime(n ? 0.018 + n * 0.007 : 0, ac.currentTime, 0.15);
}

// เพลงระนาดเด้งๆ แต่งเอง ห้าเสียงแบบไทย วน 32 จังหวะ
const N = [523, 587, 659, 784, 880, 1047, 1175], LEAD = '3.4.5.4.3.2.1.2.3.3.4.2.1.......4.5.6.5.4.3.4.2.3.2.1.0.1.......'.split(''), BASS = [131, 196, 147, 220, 131, 196, 98, 196];
let song = 0, step = 0, soft = 1;
const BEAT = 0.145;
export function bgm(on: boolean) {
  clearInterval(song); song = 0; if (!on) return; step = 0; let due = 0;
  song = window.setInterval(() => { const m = mixer(); if (!m || document.hidden || m.ac.state !== 'running') { due = 0; return; } const now = m.ac.currentTime; if (due < now) due = now + 0.05;
    while (due < now + 0.25) { const at = due - now, c = LEAD[step % LEAD.length]!, f = N[Number(c)]; if (c !== '.' && f) { tone(f, f * 0.995, 0.16, { type: 'triangle', vol: 0.07 * soft, at }); tone(f * 4, f * 4, 0.03, { vol: 0.02 * soft, at }); } if (step % 4 === 0) { const b = BASS[(step >> 2) % 8]!; tone(b, b * 0.98, 0.2, { type: 'sine', vol: 0.12 * soft, at }); } if (step % 4 === 2) tone(2100, 1500, 0.03, { type: 'square', vol: 0.012 * soft, at }); step++; due += BEAT; } }, 90);
}
/** พักเกม: เพลงกับเตาเงียบ */
export function hold(on: boolean) { soft = on ? 0.001 : 1; if (on) sizzle(0); }

export const sfx = {
  /** ฉ่า! ตอนวาง */
  place() { burst(5200, 0.5, 0.3); tone(210, 120, 0.06, { type: 'triangle', vol: 0.25 }); },
  /** คีบขึ้นจากเตา */
  rest() { burst(4300, 0.22, 0.2); tone(380, 760, 0.09, { type: 'triangle', vol: 0.18 }); },
  lift() { tune([660, 880], 0.05, 0.08, 'triangle', 0.22); },
  /** สุกแล้ว ติ๊ง */
  ready() { tone(1568, 1568, 0.16, { vol: 0.13 }); },
  burn() { burst(1500, 0.6, 0.2); tone(300, 180, 0.3, { type: 'sawtooth', vol: 0.08 }); },
  rice() { tone(260, 150, 0.09, { type: 'triangle', vol: 0.35 }); },
  /** แจ่วซ่า */
  jaew() { burst(6500, 0.35, 0.2); tone(900, 1500, 0.12, { vol: 0.12 }); },
  /** น้ำราด จ๊อก */
  sauce() { [0, 1, 2, 3].forEach(i => tone(420 + i * 60, 260, 0.08, { vol: 0.2, at: i * 0.07 })); },
  bin() { tone(190, 70, 0.14, { type: 'square', vol: 0.16 }); burst(900, 0.2, 0.2, 0.05); },
  deny() { tune([220, 180], 0.09, 0.09, 'square', 0.1); },
  /** เงินเข้า สูงขึ้นตามคอมโบ */
  sold(combo: number) { const k = 2 ** (Math.min(combo - 1, 7) / 12); tune([784 * k, 1047 * k, 1568 * k], 0.07, 0.26, 'triangle', 0.26); burst(8000, 0.12, 0.08, 0.14); },
  bong() { tone(190, 55, 0.5, { type: 'sawtooth', vol: 0.3 }); tone(95, 40, 0.6, { vol: 0.5 }); },
  /** ติ๊งเตือน ป้ามา */
  alert() { tune([1175, 1568, 1175, 1568], 0.09, 0.1, 'triangle', 0.26); },
  /** ตะหลิวเคาะ แก๊ง! */
  smack() { tone(1450, 1380, 0.35, { type: 'triangle', vol: 0.32 }); tone(2310, 2200, 0.25, { type: 'square', vol: 0.06 }); tone(240, 55, 0.16, { type: 'square', vol: 0.26 }); tone(95, 38, 0.24, { vol: 0.6 }); },
  tock() { tone(1100, 900, 0.1, { type: 'triangle', vol: 0.25 }); tone(160, 90, 0.1, { type: 'square', vol: 0.14 }); },
  whiff() { tone(520, 190, 0.12, { vol: 0.12 }); },
  /** ฟิวส์ขาด เปรี๊ยะ */
  blow() { burst(3000, 0.7, 0.5); tone(900, 40, 0.8, { type: 'sawtooth', vol: 0.25 }); },
  tick() { tone(980, 980, 0.05, { type: 'square', vol: 0.08 }); },
  /** ปิ๊ง! */
  pling() { tune([2093, 2637, 3136], 0.05, 0.35, 'sine', 0.2); },
  /** ฉ่า-ซ่า-ปิ๊ง ตอนแม่ค้ายื่นถุง */
  opening() { burst(5200, 0.45, 0.34); burst(7000, 0.4, 0.22, 0.35); tune([2093, 2637, 3136], 0.05, 0.4, 'sine', 0.22); tone(1568, 1568, 0.3, { vol: 0.12, at: 0.72 }); },
  woof() { [0, 0.17].forEach(at => { tone(330, 150, 0.11, { type: 'sawtooth', vol: 0.18, at }); burst(700, 0.09, 0.2, at); }); },
  meow() { tone(620, 930, 0.16, { type: 'triangle', vol: 0.2 }); tone(930, 520, 0.3, { type: 'triangle', vol: 0.18, at: 0.16 }); },
  /** ระฆังเบาๆ ตอนพระผ่าน */
  temple() { tone(528, 526, 1.4, { vol: 0.16 }); tone(1056, 1052, 0.9, { vol: 0.06 }); tone(1584, 1578, 0.6, { vol: 0.03 }); },
  /** เพลงประจำรถพุ่มพวง */
  truck() { [523, 659, 784, 659, 880, 784, 659, 523, 587, 784].forEach((f, i) => tone(f, f, 0.17, { type: 'square', vol: 0.045, at: i * 0.16 })); },
  win() { tune([523, 659, 784, 1047, 784, 1047, 1319], 0.11, 0.24, 'triangle', 0.32); },
  lose() { tune([440, 415, 392, 330], 0.2, 0.28, 'sawtooth', 0.16); },
};
