// เสียงสังเคราะห์ ยกเว้นเสียงหมา (bark.wav)
let ac, master, music, noise, muted = localStorage.getItem('thaionly:mute') === '1', timer, step = 0, next = 0, hurry = false, tens, barkBuf, barkSrc;
export const isMuted = () => muted;
export function unlock() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ac.destination);
    music = ac.createGain(); music.gain.value = 0.3; music.connect(master);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    fetch(new URL('bark.wav', import.meta.url)).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => { barkBuf = b; }).catch(() => {});
  }
  if (ac.state !== 'running') ac.resume();
}
export function toggleMute() { muted = !muted; localStorage.setItem('thaionly:mute', muted ? '1' : '0'); if (master) master.gain.value = muted ? 0 : 0.8; if (muted) window.speechSynthesis?.cancel(); return muted; }
function clip(dur, vol = 1) {
  if (!barkBuf) return; barkSrc?.stop(); barkSrc = ac.createBufferSource(); barkSrc.buffer = barkBuf; const g = ac.createGain(); g.gain.value = vol; barkSrc.connect(g).connect(master); barkSrc.start(0, 0, dur);
}
function tone(f0, f1, dur, { type = 'sine', vol = 0.3, at = 0, out = master } = {}) {
  if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
}
function hiss(freq, dur, { vol = 0.3, at = 0, q = 1, type = 'bandpass', out = master } = {}) {
  if (!ac) return; const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.5, dur + 0.02);
}
// เสียงพูดอู้อี้ประจำตัว
const PITCH = { auntie: 330, uncle: 130, boss: 260, creator: 430, gossip: 375, vendor: 285, bully: 210, lung: 105, fake: 375, student: 230, mom: 340, guard: 115 };
export function babble(id, n = 4) {
  if (!ac) return; const base = PITCH[id] ?? 220;
  for (let i = 0; i < n; i++) { const f = base * (0.85 + Math.random() * 0.4), at = i * 0.095, t = ac.currentTime + at, o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (Math.random() < 0.5 ? 1.25 : 0.8), t + 0.08); b.type = 'bandpass'; b.Q.value = 5; b.frequency.setValueAtTime(500 + Math.random() * 500, t); b.frequency.linearRampToValueAtTime(700 + Math.random() * 1100, t + 0.08);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.28, t + 0.015); g.gain.linearRampToValueAtTime(0.0001, t + 0.09); o.connect(b).connect(g).connect(master); o.start(t); o.stop(t + 0.1); }
}
export const sfx = {
  stick() { hiss(3400, 0.03, { vol: 0.6, q: 3 }); tone(1300, 500, 0.04, { type: 'square', vol: 0.12 }); hiss(1500, 0.07, { vol: 0.5, at: 0.05 }); },
  saved() { tone(880, 890, 0.09, { type: 'square', vol: 0.09 }); tone(1320, 1330, 0.14, { type: 'square', vol: 0.09, at: 0.08 }); },
  bonk(n) { hiss(700, 0.12, { vol: 0.5 }); for (let i = 0; i < n; i++) { tone(620 - i * 60, 170, 0.16, { vol: 0.4, at: 0.05 + i * 0.075 }); tone(1500, 700, 0.05, { type: 'square', vol: 0.08, at: 0.05 + i * 0.075 }); } },
  stolen() { tone(420, 130, 0.35, { type: 'sawtooth', vol: 0.16 }); hiss(1200, 0.12, { vol: 0.3 }); },
  grabbed() { tone(900, 1500, 0.18, { type: 'sawtooth', vol: 0.2 }); tone(1500, 160, 0.8, { type: 'sawtooth', vol: 0.2, at: 0.16 }); hiss(300, 0.5, { vol: 0.6, at: 0.85 }); tone(90, 40, 0.4, { vol: 0.7, at: 0.85 }); },
  cat() { tone(520, 980, 0.18, { type: 'sawtooth', vol: 0.14 }); tone(980, 430, 0.4, { type: 'sawtooth', vol: 0.14, at: 0.17 }); },
  scratch() { hiss(5200, 0.5, { vol: 0.9, q: 0.6 }); tone(700, 1500, 0.16, { type: 'sawtooth', vol: 0.22 }); tone(1500, 500, 0.4, { type: 'sawtooth', vol: 0.2, at: 0.15 }); [0.34, 0.42, 0.5].forEach(at => hiss(3200, 0.09, { vol: 1, q: 2, at })); },
  bark() { clip(0.75); }, // ชี้หมา: บ๊อกเดียว
  yip() { clip(0.75, 0.3); }, // หมาเล่นกับป้า: บ๊อกเบาๆ
  woof() { clip(); },     // หมาเซเว่นโผล่: เสียงหมาจริง 2 วิ
  promo() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, 0.13, { type: 'square', vol: 0.16, at: i * 0.08 })); hiss(5000, 0.4, { vol: 0.3, at: 0.4 }); },
  slap() { [0, 0.13, 0.25, 0.36].forEach((at, i) => { hiss(2600 - i * 150, 0.08, { vol: 1 - i * 0.18, q: 0.7, at }); tone(700, 120, 0.07, { type: 'square', vol: 0.2 - i * 0.04, at }); }); },
  tug() { [0, 0.12, 0.24].forEach(at => tone(340, 520, 0.09, { type: 'square', vol: 0.12, at })); },
  needy() { tone(660, 660, 0.12, { type: 'triangle', vol: 0.25 }); tone(880, 880, 0.2, { type: 'triangle', vol: 0.25, at: 0.13 }); },
  helped() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.22, { type: 'triangle', vol: 0.22, at: i * 0.07 })); },
  ding() { [[784, 0], [622, 0.42]].forEach(([f, at]) => { tone(f, f, 0.9, { vol: 0.4, at }); tone(f * 2, f * 2, 0.5, { vol: 0.12, at }); }); },
  dark() { tone(300, 30, 0.7, { type: 'sawtooth', vol: 0.25 }); hiss(200, 0.3, { vol: 0.5 }); },
  light() { [0, 0.09, 0.2].forEach(at => hiss(3000, 0.04, { vol: 0.3, at })); tone(120, 124, 0.35, { type: 'square', vol: 0.08, at: 0.2 }); },
  ready() { [659, 880, 1175].forEach((f, i) => tone(f, f, 0.14, { type: 'triangle', vol: 0.2, at: i * 0.07 })); },
  tick() { tone(1100, 1000, 0.04, { type: 'square', vol: 0.07 }); },
  win() { [523, 523, 523, 698, 880, 784, 698, 1047].forEach((f, i) => tone(f, f, 0.2, { type: 'square', vol: 0.12, at: i * 0.12 })); },
  lose() { [330, 311, 294, 277, 220].forEach((f, i) => tone(f, f * 0.94, 0.34, { type: 'sawtooth', vol: 0.13, at: i * 0.26 })); },
};
// เสียงลุ้นตอนล่อ สูงขึ้นตามเกจมือสั่น
export function tension(level) {
  if (!ac) return;
  if (level > 0 && !tens) { const o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain(); o.type = 'triangle'; l.frequency.value = 9; lg.gain.value = 14; l.connect(lg).connect(o.frequency); g.gain.value = 0; o.connect(g).connect(master); o.start(); l.start(); tens = { o, l, g }; }
  if (!tens) return;
  tens.o.frequency.setTargetAtTime(220 + level * 620, ac.currentTime, 0.04); tens.l.frequency.setTargetAtTime(7 + level * 16, ac.currentTime, 0.05); tens.g.gain.setTargetAtTime(level > 0 ? 0.03 + level * 0.1 : 0, ac.currentTime, 0.03);
}
// เพลงพื้นหลัง: แซ่บๆ สเกลเพนทาโทนิกแบบพิณ
const LEAD = [0, 3, 5, 7, 5, 3, 0, null, 3, 5, 7, 10, 7, 5, 3, null, 12, 10, 7, 10, 7, 5, 7, null, 5, 3, 5, 7, 3, 0, 0, null], BASS = [0, null, 0, 7, null, 0, 5, 7];
const hz = n => 220 * 2 ** (n / 12);
function sched() {
  while (next < ac.currentTime + 0.15) {
    const at = next - ac.currentTime, n = LEAD[step % 32], b = BASS[step % 8], o = { at, out: music };
    if (n !== null) { tone(hz(n + 12), hz(n + 12), 0.16, { ...o, type: 'sawtooth', vol: 0.22 }); if (step % 4 === 0) tone(hz(n + 12), hz(n + 12), 0.06, { ...o, at: at + 0.06, type: 'sawtooth', vol: 0.14 }); }
    if (b !== null) tone(hz(b - 12), hz(b - 12), 0.17, { ...o, type: 'triangle', vol: 0.6 });
    if (step % 4 === 0) tone(140, 45, 0.12, { ...o, vol: 0.8 });
    if (step % 4 === 2) hiss(1900, 0.09, { ...o, vol: 0.45 });
    hiss(8000, 0.03, { ...o, vol: 0.16, type: 'highpass' });
    if (step % 8 === 0) [0, 7, 12].forEach(k => tone(hz(k), hz(k), 0.5, { ...o, type: 'square', vol: 0.045 }));
    step++; next += hurry ? 0.108 : 0.142;
  }
}
export function playMusic(on, fast = false) { hurry = fast; if (!ac) return; if (on && !timer) { next = ac.currentTime + 0.05; step = 0; timer = setInterval(sched, 40); } if (!on && timer) { clearInterval(timer); timer = null; } }
// เสียงพูดไทยเฉพาะจังหวะเด็ด เครื่องไหนไม่มีเสียงไทยก็ข้าม
export function say(text, rate = 1.15, pitch = 1.2) {
  const s = window.speechSynthesis; if (muted || !s) return; const v = s.getVoices().find(x => x.lang.replace('_', '-').startsWith('th')); if (!v) return;
  s.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = 'th-TH'; u.rate = rate; u.pitch = pitch; s.speak(u);
}
window.speechSynthesis?.getVoices();
export function silence() { tension(0); playMusic(false); window.speechSynthesis?.cancel(); }
