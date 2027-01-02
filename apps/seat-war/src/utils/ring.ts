// เสียงเรียกเข้าตอนแม่โทรมา (ตัดจากไฟล์ที่ผู้ใช้ให้มา หนึ่ง "ตู๊ด" แล้ววน) แยกไฟล์จาก sound.ts เกมอื่นจะได้ไม่ต้องโหลดตาม
import url from '../assets/ring.mp3';
import { mixer } from './sound.ts';

let buffer: Promise<AudioBuffer> | undefined;
/** ดังวนจนกว่าจะเรียกฟังก์ชันที่คืนให้ ปุ่มปิดเสียงคุมได้เพราะต่อผ่านตัวรวมเสียงเดียวกัน */
export function ringPhone() {
  const m = mixer(); if (!m) return () => {};
  let src: AudioBufferSourceNode | undefined, done = false;
  buffer ??= fetch(url).then(r => r.arrayBuffer()).then(b => m.ac.decodeAudioData(b));
  buffer.then(b => { if (done) return; src = m.ac.createBufferSource(); src.buffer = b; src.loop = true; src.connect(m.master); src.start(); }).catch(() => { buffer = undefined; });
  return () => { done = true; src?.stop(); };
}
