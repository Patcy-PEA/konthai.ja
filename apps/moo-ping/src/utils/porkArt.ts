// วาดไม้หมูปิ้งกับถุงใส ใช้ตัวเดียวกันทั้งถาด การ์ด ถุงที่ส่ง และคลิปเปิดร้าน
import type { Kind } from '../data/gameData.ts';
import type { Heat } from '../game/engine.ts';

type C = CanvasRenderingContext2D;
export type Part = 'meat' | 'fat';
/** ไม้ติดมัน: ท่อนมันแยกชิ้น สลับกับท่อนเนื้อ */
export const parts = (kind: Kind): Part[] => [0, 1, 2, 3, 4].map(i => (kind === 'fat' && i % 2 ? 'fat' : 'meat'));

/** [สว่าง, เนื้อ, เงา, รอยจีบ] */
const TONE: Record<Part, Record<Heat, readonly [string, string, string, string]>> = {
  meat: { raw: ['#e0987a', '#b0603f', '#733020', '#582214'], good: ['#dd8c3c', '#a24d16', '#5a2107', '#431703'], warn: ['#a05a20', '#6a2d0b', '#311204', '#210b02'], burnt: ['#5b463d', '#2e201b', '#120b09', '#070404'] },
  fat: { raw: ['#fff6e4', '#f4dcba', '#d3a074', '#c4895f'], good: ['#ffe096', '#df9c3a', '#97500e', '#a35a15'], warn: ['#dfa24c', '#a0601f', '#4f2809', '#5d300b'], burnt: ['#6f594e', '#41302a', '#1a110e', '#0d0807'] },
};
/** ขนาดไม้หนึ่งอัน ก้อนหมูอยู่ช่วงบน ด้ามอยู่ล่าง */
export const STICK = { w: 48, h: 108, mid: 43 } as const;
const TAU = Math.PI * 2, hash = (n: number) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };

/** ขอบก้อนหมูหยักๆ ต่อเนื่อง ไม่ใช่วงกลม */
function blob(c: C, x: number, y: number, a: number, b: number, seed: number, rough: number) {
  const n = 14, at = (i: number) => { const q = i / n * TAU, r = 1 + (hash(seed * 31 + (i % n)) - 0.5) * rough; return [x + Math.sign(Math.cos(q)) * Math.abs(Math.cos(q)) ** 0.72 * a * r, y + Math.sign(Math.sin(q)) * Math.abs(Math.sin(q)) ** 0.8 * b * r] as const; };
  c.beginPath(); for (let i = 0; i <= n; i++) { const p = at(i), q = at(i + 1), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (i) c.quadraticCurveTo(p[0], p[1], mx, my); else c.moveTo(mx, my); } c.closePath();
}
const spot = (c: C, x: number, y: number, r: number, color: string, alpha: number) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, color + '00'); c.globalAlpha = alpha; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };

function chunk(c: C, part: Part, heat: Heat, y: number, i: number, seed: number) {
  const [light, base, dark, fold] = TONE[part][heat], fat = part === 'fat', s = seed * 7 + i, x = 24 + (hash(s) - 0.5) * 3.5, a = (fat ? 16.5 : 19.5) - (i === 0 ? 2 : 0) + hash(s + 2) * 1.5, b = fat ? 8.2 : 10.2, cooked = heat === 'good' || heat === 'warn';
  blob(c, x, y, a, b, s, fat ? 0.14 : 0.3); const g = c.createRadialGradient(x - a * 0.35, y - b * 0.5, 1, x, y, a * 1.15); g.addColorStop(0, light); g.addColorStop(0.45, base); g.addColorStop(1, dark); c.fillStyle = g; c.fill(); c.lineWidth = 1.7; c.strokeStyle = heat === 'burnt' ? '#050303' : heat === 'raw' ? '#6e2030' : '#451505'; c.stroke();
  c.save(); c.clip(); c.lineCap = 'round';
  if (fat) { // เนื้อมันใสๆ มีเยื่อบางกับฟองน้ำมัน
    c.strokeStyle = fold; c.lineWidth = 0.9; c.globalAlpha = 0.5; for (let k = 0; k < 2; k++) { c.beginPath(); c.moveTo(x - a, y - 2 + k * 6); c.quadraticCurveTo(x, y - 6 + k * 7 + hash(s + k) * 4, x + a, y - 1 + k * 5); c.stroke(); } c.globalAlpha = 1;
    if (cooked) for (let k = 0; k < 16; k++) { c.beginPath(); c.arc(x + (hash(s * 3 + k) - 0.5) * a * 1.7, y + (hash(s * 5 + k) - 0.5) * b * 1.6, 0.5 + hash(k + s) * 0.6, 0, TAU); c.fillStyle = k % 3 ? 'rgba(255,248,205,.75)' : 'rgba(150,78,16,.5)'; c.fill(); }
  } else for (let k = 0; k < 3; k++) { // เนื้อพับเป็นจีบ ร่องเข้มคู่กับสันสว่าง
    const fy = y - b * 0.6 + k * b * 0.62, bend = (hash(s + k * 4) - 0.5) * 7; for (const [dy, color, w, al] of [[0, fold, 2, 0.6], [1.7, light, 1.2, 0.6]] as const) { c.globalAlpha = al; c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(x - a, fy + dy + bend * 0.4); c.bezierCurveTo(x - a * 0.3, fy + dy - bend, x + a * 0.3, fy + dy + bend, x + a, fy + dy - bend * 0.3); c.stroke(); } c.globalAlpha = 1;
  }
  if (cooked) { const k = heat === 'warn' ? 1 : 0.75; spot(c, x + (i % 2 ? a : -a) * 0.95, y + b * 0.45, 8.5, '#2a0b02', k); spot(c, x + (i % 2 ? -a : a) * 0.7, y - b * 0.95, 5.5, '#2a0b02', k * 0.8); if (heat === 'warn') spot(c, x, y + 2, 10, '#1c0803', 0.6); }
  c.restore();
  // เคลือบน้ำราดเงาๆ
  if (heat !== 'burnt') { c.strokeStyle = '#fff'; c.lineCap = 'round'; c.globalAlpha = cooked ? 0.92 : fat ? 0.9 : 0.6; c.lineWidth = cooked ? 2 : 1.6; c.beginPath(); c.moveTo(x - a * 0.62, y - b * 0.25); c.quadraticCurveTo(x - a * 0.45, y - b * 0.66, x - a * 0.02, y - b * 0.62); c.stroke(); c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + a * 0.3, y + b * 0.1); c.lineTo(x + a * 0.52, y + b * 0.02); c.moveTo(x - a * 0.2, y + b * 0.5); c.lineTo(x + a * 0.02, y + b * 0.54); c.stroke(); c.globalAlpha = 1; }
}

/** วาดลงกรอบ STICK มุมบนซ้ายอยู่ที่ 0,0 */
export function drawStick(c: C, kind: Kind, heat: Heat, seed = 0) {
  c.lineCap = 'round'; for (const [color, w] of [['#6b4218', 5], ['#e9c078', 3.2], ['#fbe6b4', 1]] as const) { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(24 - (w === 1 ? 0.7 : 0), 4); c.lineTo(24 - (w === 1 ? 0.7 : 0), STICK.h - 4); c.stroke(); }
  if (heat !== 'raw') spot(c, 24, 85, 5, '#3a1804', 0.7);
  const list = parts(kind); for (let i = list.length - 1; i >= 0; i--) chunk(c, list[i]!, heat, 14 + i * 14.8, i, seed);
}

const made = new Map<string, HTMLCanvasElement>(), urls = new Map<string, string>();
const paper = (w: number, h: number, k: number, draw: (c: C) => void) => { const cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k; const c = cv.getContext('2d')!; c.scale(k, k); draw(c); return cv; };
export function stickCanvas(kind: Kind, heat: Heat, seed = 0) { const key = `${kind}-${heat}-${seed % 3}`; let cv = made.get(key); if (!cv) made.set(key, cv = paper(STICK.w, STICK.h, 4, c => drawStick(c, kind, heat, seed % 3))); return cv; }
export function stickUrl(kind: Kind, heat: Heat, seed = 0) { const key = `${kind}-${heat}-${seed % 3}`; let u = urls.get(key); if (!u) urls.set(key, u = stickCanvas(kind, heat, seed).toDataURL()); return u; }

export interface BagFill { sticks: { kind: Kind; heat: Heat }[]; rice: number; jaew: boolean; sauce: boolean }
export const BAG = { w: 120, h: 150 } as const;
/** ถุงพลาสติกใส ไม้โผล่ปากถุง น้ำราดนอนก้น */
export function drawBag(c: C, { sticks, rice, jaew, sauce }: BagFill) {
  const shape = () => { c.beginPath(); c.moveTo(12, 46); c.quadraticCurveTo(34, 53, 58, 47); c.quadraticCurveTo(84, 41, 108, 48); c.quadraticCurveTo(103, 92, 112, 138); c.quadraticCurveTo(60, 147, 8, 138); c.quadraticCurveTo(17, 92, 12, 46); c.closePath(); };
  shape(); c.fillStyle = 'rgba(214,236,246,.5)'; c.fill(); c.save(); c.beginPath(); c.rect(0, 0, 120, 141); c.clip();
  for (let i = 0; i < Math.min(2, rice); i++) { const rx = 28 + i * 22; for (let k = 0; k < 34; k++) { const q = k * 2.4, r = Math.sqrt(k / 34); c.beginPath(); c.ellipse(rx + Math.cos(q) * r * 17, 119 + Math.sin(q) * r * 17, 4.6, 2.8, q, 0, TAU); c.fillStyle = k % 3 ? '#fffdf2' : '#eee2c4'; c.fill(); } }
  const from = rice ? 52 : 26, show = sticks.slice(0, 5), gap = show.length > 1 ? Math.min(20, (94 - from) / (show.length - 1)) : 0;
  show.forEach((s, i) => { const x = show.length > 1 ? from + i * gap : (from + 94) / 2; c.save(); c.translate(x, 74); c.rotate(Math.PI + (i - (show.length - 1) / 2) * 0.09); c.scale(1, 1); c.drawImage(stickCanvas(s.kind, s.heat, i), -STICK.w / 2, -STICK.h / 2, STICK.w, STICK.h); c.restore(); });
  c.restore(); c.save(); shape(); c.clip();
  if (sauce || jaew) { const g = c.createLinearGradient(0, 112, 0, 142); g.addColorStop(0, jaew ? 'rgba(208,52,14,.45)' : 'rgba(196,96,18,.4)'); g.addColorStop(1, jaew ? 'rgba(150,24,6,.92)' : 'rgba(112,44,6,.92)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 122); c.quadraticCurveTo(30, 115, 60, 122); c.quadraticCurveTo(92, 129, 120, 119); c.lineTo(120, 150); c.lineTo(0, 150); c.closePath(); c.fill(); }
  if (jaew) for (let k = 0; k < 26; k++) { c.fillStyle = ['#ffb347', '#7a1206', '#f04a1c', '#7fbf4d'][k % 4]!; c.beginPath(); c.ellipse(12 + hash(k) * 96, 84 + hash(k + 50) * 54, 1.5, 0.9, k, 0, TAU); c.fill(); }
  // รอยยับของพลาสติก
  c.lineCap = 'round'; c.strokeStyle = '#fff'; for (const [d, w, al] of [['M20 54L26 82L19 116', 3, 0.85], ['M98 56L92 88L101 120', 2.2, 0.75], ['M46 54L54 76', 1.6, 0.65], ['M74 52L66 80L72 96', 1.4, 0.6], ['M34 100L44 130', 1.4, 0.5], ['M84 104L78 132', 1.6, 0.55]] as const) { c.globalAlpha = al; c.lineWidth = w; c.stroke(new Path2D(d)); } c.globalAlpha = 1; c.restore();
  shape(); c.lineWidth = 2; c.strokeStyle = 'rgba(40,78,94,.75)'; c.stroke(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.moveTo(12, 133); c.quadraticCurveTo(60, 141, 108, 133); c.stroke();
}
export const bagUrl = (fill: BagFill) => paper(BAG.w, BAG.h, 3, c => drawBag(c, fill)).toDataURL();
