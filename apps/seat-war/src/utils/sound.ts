// เสียงทั้งหมดสังเคราะห์จาก Web Audio API ไม่มีไฟล์เสียง
const MUTE_KEY = 'thaionly:mute'; // ใช้ร่วมกันทุกเกมในเว็บ
let ac: AudioContext | undefined, master: GainNode | undefined;
let muted = localStorage.getItem(MUTE_KEY) === '1';

export const isMuted = () => muted;
export function unlockSound() {
  if (!ac) { ac = new AudioContext(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.7; master.connect(ac.destination); }
  if (ac.state !== 'running') void ac.resume();
  // มือถือให้พูดได้ต่อเมื่อเคยเริ่มพูดจากการแตะครั้งแรก
  if (!spoke && synth) { spoke = true; synth.getVoices(); const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); }
}
export function toggleMute() { muted = !muted; localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); if (master) master.gain.value = muted ? 0 : 0.7; if (muted) hush(); return muted; }

// เสียงประกาศ: ใช้เสียงอ่านภาษาไทยของเครื่อง เลือกเสียงผู้หญิงก่อน เครื่องไหนไม่มีเสียงไทยก็เงียบ ยังอ่านจากป้ายได้
const synth = window.speechSynthesis as SpeechSynthesis | undefined; let spoke = false;
export const hush = () => synth?.cancel();
export function announce(text: string) {
  if (muted || !synth || document.hidden) return;
  const thai = synth.getVoices().filter(v => /^th/i.test(v.lang)), voice = thai.find(v => /kanya|narisa|premwadee|achara|female/i.test(v.name)) ?? thai.find(v => !/pattara|niwat|male/i.test(v.name)); if (!voice) return;
  hush(); quietUntil = Date.now() + 8000; const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = voice.lang; u.rate = 1.05; u.pitch = 1.1; synth.speak(u);
}

/** เสียงคนพูดแยกตามตัวละคร [ความสูงเสียง, ความเร็ว]: ลุงทุ้มช้า ป้าแหลมไว  เครื่องที่มีเสียงผู้ชายไทยจะใช้เสียงนั้นกับผู้ชาย */
const VOICES: Record<string, [number, number]> = { lung: [0.3, 0.95], aunt: [1.75, 1.3], man: [0.65, 1.2], woman: [1.4, 1.1], kid: [2, 1.2] };
const CAST: Record<string, string> = { lung: 'lung', lung2: 'lung', uncle: 'lung', boss: 'lung', guard: 'lung', chef: 'lung', auntie: 'aunt', auntie2: 'aunt', gossip: 'aunt', gossip2: 'aunt', vendor: 'aunt', grandma: 'aunt', mom: 'woman', pregnant: 'woman', nurse: 'woman', genz: 'woman', worker: 'woman', kid: 'kid' };
/** ไม่ให้หนวกหู: คนพูดได้เมื่อห่างจากเสียงก่อนหน้าอย่างน้อย 8 วิ */
let quietUntil = 0;
/** ให้ตัวละครพูด อิโมจิไม่อ่าน ถ้ามีใครพูดหรือประกาศอยู่ก็เงียบไว้ ไม่พูดทับกัน */
export function talkAs(doll: string, text: string) {
  const words = text.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').trim(); if (muted || !synth || document.hidden || !words || synth.speaking || synth.pending || Date.now() < quietUntil) return;
  const kind = CAST[doll] ?? 'man', thai = synth.getVoices().filter(v => /^th/i.test(v.lang)), man = kind === 'lung' || kind === 'man', male = thai.find(v => /pattara|niwat|\bmale/i.test(v.name)), voice = (man ? male : thai.find(v => v !== male)) ?? thai[0]; if (!voice) return;
  const u = new SpeechSynthesisUtterance(words); u.voice = voice; u.lang = voice.lang; [u.pitch, u.rate] = VOICES[kind]; u.volume = 0.8; quietUntil = Date.now() + 8000; synth.speak(u);
}

function tone(from: number, to: number, dur: number, { type = 'sine' as OscillatorType, vol = 0.3, at = 0 } = {}) {
  if (!ac || !master) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
}
const tune = (notes: number[], step: number, dur: number, type: OscillatorType, vol: number) => notes.forEach((f, i) => tone(f, f, dur, { type, vol, at: i * step }));

// เสียงรถ: ล้อครืดๆ (noise ผ่าน lowpass) + มอเตอร์หวีดตามความเร็ว + ข้อต่อรางตึกตัก
let rail: { rumble: GainNode; lp: BiquadFilterNode; motor: OscillatorNode; whine: GainNode } | undefined, clack = 0;
export function trainSound(speed: number, dt: number) {
  if (!ac || !master) return; const t = ac.currentTime;
  if (!rail) {
    const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(), lp = ac.createBiquadFilter(), rumble = ac.createGain(), motor = ac.createOscillator(), whine = ac.createGain(); src.buffer = buf; src.loop = true; lp.type = 'lowpass'; rumble.gain.value = 0; whine.gain.value = 0; motor.type = 'triangle';
    src.connect(lp).connect(rumble).connect(master); motor.connect(whine).connect(master); src.start(); motor.start(); rail = { rumble, lp, motor, whine };
  }
  rail.rumble.gain.setTargetAtTime(0.05 + speed * 0.3, t, 0.12); rail.lp.frequency.setTargetAtTime(160 + speed * 520, t, 0.12); rail.motor.frequency.setTargetAtTime(110 + speed * 520, t, 0.15); rail.whine.gain.setTargetAtTime(speed * 0.05, t, 0.12);
  if (speed > 0.15 && (clack += dt * (1.5 + speed * 3)) > 1) { clack = 0; tone(150, 70, 0.05, { type: 'triangle', vol: 0.22 }); tone(130, 60, 0.05, { type: 'triangle', vol: 0.18, at: 0.09 }); }
}
export function stopTrain() { if (rail && ac) { rail.rumble.gain.setTargetAtTime(0, ac.currentTime, 0.2); rail.whine.gain.setTargetAtTime(0, ac.currentTime, 0.1); } }
document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); void ac?.suspend(); } else void ac?.resume(); });

export const sfx = {
  /** ติ๊งต่อง ก่อนประกาศสถานี */
  chime() { tune([1319, 1047], 0.32, 0.55, 'sine', 0.22); },
  /** ตื๊ด ตื๊ด ประตูเปิด */
  door() { [0, 1, 2].forEach(i => tone(1180, 1180, 0.1, { type: 'square', vol: 0.08, at: 0.7 + i * 0.14 })); tone(120, 60, 0.4, { type: 'sawtooth', vol: 0.08, at: 0.1 }); },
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
