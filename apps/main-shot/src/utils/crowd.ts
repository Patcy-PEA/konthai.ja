// เสียงตบมือกับกรี๊ดจากไฟล์ที่เจ้าของเกมส่งมา ตัดต่อให้ตรงจังหวะคลิปเปิด ต่อเข้าปุ่มปิดเสียงเดียวกับเกม
import { mixer } from '@seat/utils/sound.ts';
import file from '../assets/sfx/cheer.m4a';

/** เล่นคลอไปกับคลิป เบาลงช่วง quietAt ให้ได้ยินเสียงพูด คืนฟังก์ชันหยุดเสียง (ตอนกดข้าม) */
export function cheer(quietAt: number, quietFor: number) {
  const m = mixer(); if (!m) return () => {}; const { ac, master } = m, t0 = ac.currentTime;
  const out = ac.createGain(); out.gain.setValueAtTime(1, t0); out.gain.setTargetAtTime(0.35, t0 + quietAt, 0.1); out.gain.setTargetAtTime(1, t0 + quietAt + quietFor, 0.2); out.connect(master);
  let src: AudioBufferSourceNode | undefined, stopped = false;
  fetch(file).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).then(buffer => {
    // โหลดช้าก็ข้ามไปให้ตรงกับภาพ
    const late = ac.currentTime - t0; if (stopped || late >= buffer.duration) return;
    src = ac.createBufferSource(); src.buffer = buffer; src.connect(out); src.start(0, late);
  }).catch(() => { /* โหลดไม่ได้ก็ดูคลิปแบบไม่มีเสียงเชียร์ */ });
  return () => { stopped = true; src?.stop(); out.disconnect(); };
}
