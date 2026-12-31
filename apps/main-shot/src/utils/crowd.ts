// เสียงกองเชียร์สังเคราะห์สด ตบมือกับกรี๊ด ไม่ต้องมีไฟล์เสียง ต่อเข้าปุ่มปิดเสียงเดียวกับเกม
import { mixer } from '@seat/utils/sound.ts';

/** ตบมือรัวกับกรี๊ดหลายเสียง ยาว sec วินาที */
export function cheer(sec: number) {
  const m = mixer(); if (!m) return; const { ac, master } = m, t0 = ac.currentTime;
  const out = ac.createGain(); out.gain.setValueAtTime(0.0001, t0); out.gain.exponentialRampToValueAtTime(1, t0 + 0.15); out.gain.setValueAtTime(1, t0 + sec * 0.7); out.gain.exponentialRampToValueAtTime(0.0001, t0 + sec); out.connect(master);
  // ตบมือ: เสียงซ่าสั้นๆ กระจายเวลาแบบคนหลายคนตบไม่พร้อมกัน
  const noise = ac.createBuffer(1, Math.ceil(ac.sampleRate * 0.04), ac.sampleRate), d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ac.sampleRate * 0.008));
  for (let i = 0; i < sec * 45; i++) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 1600; f.Q.value = 0.8; g.gain.value = 0.25 + Math.random() * 0.35;
    s.connect(f).connect(g).connect(out); s.start(t0 + Math.random() * (sec - 0.05));
  }
  // กรี๊ด: เสียงสูงไต่ขึ้นแล้วสั่น เหลื่อมกันคนละจังหวะ
  for (let i = 0; i < 9; i++) {
    const at = t0 + Math.random() * sec * 0.45, len = Math.min(sec - (at - t0), 0.8 + Math.random() * 1.1), o = ac.createOscillator(), wob = ac.createOscillator(), depth = ac.createGain(), f = ac.createBiquadFilter(), g = ac.createGain(), pitch = 850 + Math.random() * 750;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(pitch * 0.7, at); o.frequency.exponentialRampToValueAtTime(pitch * 1.15, at + 0.2); o.frequency.exponentialRampToValueAtTime(pitch * 0.9, at + len);
    wob.frequency.value = 6 + Math.random() * 4; depth.gain.value = pitch * 0.03; wob.connect(depth).connect(o.frequency);
    f.type = 'bandpass'; f.frequency.value = pitch * 1.8; f.Q.value = 2.5;
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.09, at + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(f).connect(g).connect(out); o.start(at); o.stop(at + len); wob.start(at); wob.stop(at + len);
  }
}
