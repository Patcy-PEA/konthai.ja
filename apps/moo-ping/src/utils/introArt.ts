// ภาพคลิปเปิดร้านสามช็อต วาดสดลง canvas: โคลสอัพหมูบนตะแกรง, เทน้ำราด, แม่ค้ายื่นถุงหน้าปากซอย
import { BAG, drawBag, STICK, stickCanvas } from './porkArt.ts';
import { drawSign, SIGN } from './sign.ts';

type C = CanvasRenderingContext2D;
const INK = '#17323b', TAU = Math.PI * 2;
/** วินาทีที่แต่ละช็อตเริ่ม */
export const SHOTS = [0, 1.9, 3.7] as const;
export const shotAt = (t: number) => (t < SHOTS[1] ? 0 : t < SHOTS[2] ? 1 : 2);
/** พื้นที่ออกแบบ ฉากสำคัญอยู่ในกรอบนี้ พื้นหลังแผ่เต็มจอ */
const W = 360, H = 460;
const clamp = (v: number) => Math.max(0, Math.min(1, v)), ease = (v: number) => 1 - (1 - clamp(v)) ** 3;
const oval = (c: C, x: number, y: number, a: number, b: number, fill: string | CanvasGradient, line = 0, rot = 0) => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); } };
const box = (c: C, x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient, line = 0) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); } };
const word = (c: C, text: string, x: number, y: number, size: number, fill: string, k: number, rot = 0) => { if (k <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); const s = k < 1 ? 0.4 + ease(k) * 0.6 : 1; c.scale(s, s); c.font = `800 ${size}px Kanit`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = size * 0.22; c.strokeStyle = INK; c.strokeText(text, 0, 0); c.fillStyle = fill; c.fillText(text, 0, 0); c.restore(); };
const smoke = (c: C, x: number, y: number, t: number, seed: number, rise = 150) => { for (let i = 0; i < 6; i++) { const u = (t * 0.45 + i / 6 + seed) % 1, px = x + Math.sin(u * 7 + seed * 9 + i) * 18 * u, r = 10 + u * 34; const g = c.createRadialGradient(px, y - u * rise, 1, px, y - u * rise, r); g.addColorStop(0, `rgba(255,255,255,${0.34 * Math.sin(u * Math.PI)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); oval(c, px, y - u * rise, r, r, g); } };
const shine = (c: C, x: number, y: number, k: number) => { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 3 : 14, a = i * Math.PI / 4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.restore(); };

/** ไม้หมูปิ้งสุก k = 1 ยาวราว 300 จุดกลางอยู่กลางก้อนหมู */
function skewer(c: C, x: number, y: number, k: number, rot: number, fatty: boolean, seed: number) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(k * 2.4, k * 2.4); c.drawImage(stickCanvas(fatty ? 'fat' : 'lean', 'good', seed), -STICK.w / 2, -STICK.mid, STICK.w, STICK.h); c.restore();
}

/** เตาถ่านยาวมองเฉียง หมูสองแถวหันด้ามออก ควันลอยผ่านแสงเช้า */
function closeup(c: C, t: number) {
  c.save(); c.translate(W / 2, 236); c.rotate(0.5); const zoom = 1.04 + t * 0.06; c.scale(zoom, zoom); c.translate(-t * 16, 0);
  box(c, -640, -205, 1280, 410, 0, '#17110f');
  for (let i = 0; i < 190; i++) { const x = -620 + (i * 97.3) % 1240, y = -190 + (i * 61.7) % 380, hot = (Math.sin(i * 5.1 + t * 3) + 1) / 2, r = 13 + i % 9; oval(c, x, y, r, r * 0.72, i % 3 ? ['#3a302d', '#4b403b', '#2a2220'][i % 3]! : `rgb(${200 + hot * 55},${62 + hot * 70},18)`, 0, i); }
  const glow = c.createLinearGradient(0, -200, 0, 200); glow.addColorStop(0, 'rgba(255,110,20,.05)'); glow.addColorStop(0.5, 'rgba(255,120,24,.34)'); glow.addColorStop(1, 'rgba(255,110,20,.05)'); c.fillStyle = glow; c.fillRect(-640, -205, 1280, 410);
  c.lineCap = 'round'; for (const y of [-168, -122, -76, -30, 30, 76, 122, 168]) for (const [dy, color, w] of [[2, '#1b1513', 9], [0, '#8d8580', 6], [-1.5, '#efe3d6', 1.8]] as const) { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(-640, y + dy); c.lineTo(640, y + dy); c.stroke(); }
  for (const s of [-1, 1]) box(c, -640, s * 205 - 11, 1280, 22, 0, '#5a4a43', 4);
  for (let i = 0; i < 13; i++) { const x = -420 + i * 68; skewer(c, x + 30, -98, 0.62, Math.PI + (i % 3 - 1) * 0.04, i % 2 === 0, i); skewer(c, x, 98, 0.62, (i % 3 - 1) * 0.04, i % 2 === 1, i + 1); }
  // น้ำมันหยดลงถ่าน ประกายแวบ
  for (let i = 0; i < 7; i++) { const u = (t * 1.4 + i * 0.19) % 1; oval(c, -190 + i * 66, 40 + u * 60, 2.6, 5 + u * 3, `rgba(255,214,90,${1 - u})`); }
  c.restore();
  const sun = c.createRadialGradient(20, 20, 10, 20, 20, 420); sun.addColorStop(0, 'rgba(255,190,90,.5)'); sun.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = sun; c.fillRect(-900, -900, 2160, 2260);
  for (let i = 0; i < 7; i++) smoke(c, 10 + i * 58, 330 - (i * 53) % 190, t, i * 0.27, 230); shine(c, 118, 196, Math.max(0, Math.sin(t * 5))); shine(c, 250, 268, Math.max(0, Math.sin(t * 5 + 2.4)));
}

/** ถาดอลูมิเนียมน้ำราดนองสีอำพัน กระบวยราดลงถุงข้าวเหนียว หมูปิ้งกองข้างๆ */
function pour(c: C, t: number) {
  const fill = ease((t - 0.25) / 1.3), steel = c.createLinearGradient(-40, 0, 400, 460); steel.addColorStop(0, '#eef1ef'); steel.addColorStop(0.5, '#b9bfbd'); steel.addColorStop(1, '#dfe4e1');
  c.save(); c.translate(180, 235); c.rotate(-0.1); box(c, -480, -190, 960, 440, 46, '#868d8c', 5); box(c, -464, -174, 928, 408, 38, steel, 0);
  c.beginPath(); c.moveTo(-470, -40); c.bezierCurveTo(-250, -120, -120, -20, 10, 20); c.bezierCurveTo(120, 60, 250, 80, 210, 150); c.bezierCurveTo(150, 235, -200, 240, -470, 234); c.closePath(); const pool = c.createRadialGradient(-150, 150, 20, -80, 90, 340); pool.addColorStop(0, '#6d1e05'); pool.addColorStop(0.45, '#b4500d'); pool.addColorStop(0.8, '#e09a26'); pool.addColorStop(1, 'rgba(240,196,84,.55)'); c.fillStyle = pool; c.fill();
  c.strokeStyle = 'rgba(255,244,200,.8)'; c.lineCap = 'round'; c.lineWidth = 5; for (const [x, y, q] of [[-160, 40, 60], [-30, 196, 80], [120, 126, 44]] as const) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + q / 2, y - 9, x + q, y + 3); c.stroke(); }
  c.restore();
  // กองหมูราดน้ำแล้ว ด้ามชี้ไปทางขวา
  [[286, 118, 2], [262, 152, 1], [300, 186, 0], [268, 224, 3], [306, 262, 4]].forEach(([x, y, i]) => { c.save(); c.shadowColor = 'rgba(60,20,0,.45)'; c.shadowBlur = 8; c.shadowOffsetY = 5; skewer(c, x!, y!, 0.62, -Math.PI / 2 - 0.36 + (i! % 3) * 0.13, i! % 2 === 1, i!); c.restore(); });
  // ถุงใสใส่ข้าวเหนียวกับหมู
  c.save(); c.translate(22, 150); c.scale(1.85, 1.85); drawBag(c, { sticks: [{ kind: 'fat', heat: 'good' }, { kind: 'lean', heat: 'good' }], rice: 1, jaew: false, sauce: fill > 0.55 }); c.restore();
  // น้ำราดเคลือบข้าวในถุง
  c.save(); c.globalAlpha = 0.88; oval(c, 76, 344, 34 * fill + 3, 13 * fill + 1, '#9c420c'); [-22, -4, 14].forEach((x, i) => box(c, 76 + x * fill, 344, 8, (20 + i * 9) * fill, 4, '#9c420c')); c.restore();
  if (t > 0.2) { const sway = Math.sin(t * 14) * 2; const line = () => { c.beginPath(); c.moveTo(112, 112); c.bezierCurveTo(86, 124, 78 + sway, 200, 77, 342); }; c.lineCap = 'round'; for (const [color, w] of [['#5e1c04', 17], ['#a8480c', 13], ['#f0a53a', 4]] as const) { line(); c.strokeStyle = color; c.lineWidth = w; c.stroke(); } for (let i = 0; i < 6; i++) { const u = (t * 2.2 + i / 6) % 1; oval(c, 77 + (i - 2.5) * 15 * u, 338 - Math.sin(u * Math.PI) * 26, 3.4, 3.4, '#b65a16'); } }
  // กระบวยเงาวาว
  c.save(); c.translate(134, 96); c.rotate(-0.42 - ease(t / 0.3) * 0.22); box(c, 24, -8, 190, 15, 7, '#d9dfe0', 3); c.fillStyle = '#fff'; c.fillRect(36, -4, 160, 3); const cup = c.createLinearGradient(-38, 0, 38, 30); cup.addColorStop(0, '#fafcfb'); cup.addColorStop(0.5, '#9aa3a5'); cup.addColorStop(1, '#e6ebeb'); c.beginPath(); c.arc(0, 0, 38, 0, Math.PI); c.closePath(); c.fillStyle = cup; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke(); oval(c, 0, 0, 36, 10, '#7a2a06', 3); oval(c, -10, -2, 14, 3, '#e08a2e'); c.restore();
  smoke(c, 90, 320, t, 0.2, 110); word(c, 'ฉ่ำ!', 262, 372, 58, '#ffc929', (t - 0.9) / 0.25, -0.12); shine(c, 210, 236, Math.max(0, Math.sin(t * 6))); shine(c, 316, 300, Math.max(0, Math.sin(t * 6 + 2)));
}

/** คนครึ่งตัวแบบการ์ตูน dir = 1 หันขวา */
function person(c: C, x: number, y: number, skin: string, shirt: string, o: { dir: 1 | -1; band?: string; apron?: boolean; hair: string; reach: [number, number]; happy?: boolean }) {
  box(c, x - 46, y, 92, 130, 34, shirt, 5); if (o.apron) { box(c, x - 30, y + 30, 60, 110, 10, '#2f9e4b', 4); box(c, x - 18, y + 62, 36, 28, 6, '#ffc929', 3); }
  // แขนยื่น
  c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 26; c.beginPath(); c.moveTo(x + o.dir * 34, y + 34); c.quadraticCurveTo(x + o.dir * 56, y + 74, o.reach[0], o.reach[1]); c.stroke(); c.strokeStyle = skin; c.lineWidth = 17; c.stroke(); oval(c, o.reach[0], o.reach[1], 14, 13, skin, 4);
  oval(c, x, y - 44, 44, 48, skin, 5); c.beginPath(); c.arc(x, y - 52, 45, Math.PI * 0.95, Math.PI * 2.05); c.quadraticCurveTo(x, y - 76, x - 44, y - 58); c.fillStyle = o.hair; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  if (o.band) { box(c, x - 46, y - 80, 92, 17, 8, o.band, 4); oval(c, x + 24, y - 88, 15, 8, o.band, 3, -0.6); }
  [-1, 1].forEach(s => { oval(c, x + o.dir * 8 + s * 15, y - 40, 5, 7, INK); oval(c, x + o.dir * 8 + s * 24, y - 24, 9, 6, '#f39a90'); });
  c.lineWidth = 4; c.strokeStyle = INK; c.beginPath(); c.arc(x + o.dir * 8, y - 24, 12, 0.2, Math.PI - 0.2); if (o.happy) { c.closePath(); c.fillStyle = '#c4142e'; c.fill(); } c.stroke();
}

function handover(c: C, t: number, aunt: number, shooed: number) {
  // ปากซอยตอนเช้า: ฟ้า ตึกแถว เสาไฟ
  const sky = c.createLinearGradient(0, -100, 0, 300); sky.addColorStop(0, '#7cc4ea'); sky.addColorStop(1, '#ffd9a0'); box(c, -400, -400, 1160, 700, 0, sky); oval(c, 296, 62, 28, 28, '#fff3b0');
  ['#f3d9b1', '#cfe3d4', '#f2c3b3', '#dfe3ea', '#f6e2a8', '#c9d8ea'].forEach((f, i) => { const x = -110 + i * 100, top = 130 - (i * 37 % 60); box(c, x, top, 96, 300, 4, f, 3); [0, 1].forEach(k => box(c, x + 16 + k * 38, top + 20, 28, 34, 3, '#4f7f95', 3)); box(c, x + 6, top + 72, 84, 16, 3, ['#d4141c', '#2f8fd0', '#2f9e4b'][i % 3]!, 3); });
  box(c, 28, 118, 8, 210, 2, '#6f6a61'); c.strokeStyle = '#22262b'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-200, 120 + i * 9); c.quadraticCurveTo(120, 160 + i * 12, 560, 112 + i * 8); c.stroke(); }
  box(c, -400, 322, 1160, 500, 0, '#c9b9a4'); for (let i = -8; i < 16; i++) box(c, i * 40, 420, 40, 12, 0, i % 2 ? '#d4141c' : '#fffaf0');
  // ป้ายร้าน
  c.save(); c.translate(30, 18); c.scale(300 / SIGN.w, 300 / SIGN.w); drawSign(c); c.restore();
  const k = ease(t / 0.8), bx = 108 + k * 122, by = 292 - Math.sin(k * Math.PI) * 26;
  person(c, 74, 252, '#eab892', '#6d35a8', { dir: 1, band: '#d4141c', apron: true, hair: '#2b1d18', reach: [bx - 20, by - 6], happy: true });
  person(c, 282, 260, '#dba67e', '#a9c4e8', { dir: -1, hair: '#241a17', reach: [k > 0.85 ? bx + 24 : 238, k > 0.85 ? by - 6 : 318], happy: t > 0.8 });
  // ถุงใส ไม้โผล่ปากถุง ถุงหนึ่งราดน้ำ อีกถุงใส่แจ่ว
  for (const [dx, rot, jaew] of [[14, 0.14, true], [-10, -0.1, false]] as const) { c.save(); c.translate(bx + dx, by - 18); c.rotate(rot); c.scale(0.86, 0.86); c.translate(-BAG.w / 2, -20); drawBag(c, { sticks: [{ kind: 'lean', heat: 'good' }, { kind: 'fat', heat: 'good' }, { kind: 'lean', heat: 'good' }], rice: jaew ? 0 : 1, jaew, sauce: !jaew }); c.restore(); }
  // แผงเตาหน้าร้าน
  box(c, -20, 392, 172, 30, 8, '#cfd6db', 5); [0, 1, 2, 3].forEach(i => skewer(c, 8 + i * 40, 386, 0.2, 0, i % 2 === 1, i)); smoke(c, 64, 372, t, 0.6, 80);
  word(c, 'ฉ่า~', 70, 160, 34, '#fffdf6', t / 0.2, -0.2); word(c, 'ซ่า~', 180, 148, 36, '#9fdcf2', (t - 0.25) / 0.2, 0.08); word(c, 'ปิ๊ง!', 290, 166, 42, '#ffc929', (t - 0.5) / 0.2, 0.16); shine(c, bx + 34, by - 14, clamp((t - 0.7) * 4) * (0.7 + Math.sin(t * 8) * 0.3));
  // ป้าโผล่จากขอบจอ ถูกตบก็ปลิว
  if (aunt > 0) { const fly = shooed >= 0 ? shooed : 0; c.save(); c.translate(372 - ease(aunt / 0.3) * 70 + fly * 260, 320 - fly * 220); c.rotate(-0.22 + fly * 7); person(c, 0, 0, '#c98d62', '#6b3f86', { dir: -1, hair: '#4b3a37', reach: [-74, 30], happy: shooed < 0 }); [-1, 1].forEach(s => { c.beginPath(); c.arc(-8 + s * 16, -40, 13, 0, TAU); c.lineWidth = 3.5; c.strokeStyle = '#7a1f3d'; c.stroke(); }); c.restore(); }
}

/** t = วินาทีของคลิป, aunt = วินาทีตั้งแต่ป้าโผล่ (≤0 = ยังไม่มา), shooed = วินาทีตั้งแต่โดนไล่ (-1 = ยังไม่กด) */
export function drawIntro(c: C, w: number, h: number, t: number, aunt: number, shooed: number) {
  const shot = shotAt(t), local = t - SHOTS[shot]!, k = Math.min(w / W, h / H);
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = ['#1d1512', '#3b2a4d', '#c9b9a4'][shot]!; c.fillRect(0, 0, w, h);
  c.setTransform(k, 0, 0, k, (w - W * k) / 2, (h - H * k) / 2);
  if (shot === 0) closeup(c, local); else if (shot === 1) pour(c, local); else handover(c, local, aunt, shooed);
  c.setTransform(1, 0, 0, 1, 0, 0); if (local < 0.18 && shot) { c.fillStyle = `rgba(255,250,240,${1 - local / 0.18})`; c.fillRect(0, 0, w, h); }
}
