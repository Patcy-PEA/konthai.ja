// รูปคู่เมนใส่กรอบ (ไม้ธรรมดา หรือกรอบทองของงานสุดท้าย) แขวนผนังบ้าน วาดลง canvas ใช้ทั้งโชว์ เซฟ และแชร์
import { wrap } from '@seat/utils/card.ts';

/** รูปในกรอบ และขนาดกรอบรวมเชือกแขวน (ตะปูอยู่บนสุดตรงกลาง) */
export const SHOT = { w: 640, h: 720 }, FRAME = { w: 880, h: 1120 };
const INK = '#17323b', fonts = () => Promise.all([document.fonts.load('800 80px Kanit', 'กA1'), document.fonts.load('500 40px Kanit', 'กA1')]);
const canvas = (w: number, h: number) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return [cv, cv.getContext('2d')!] as const; };
type Box = [x: number, y: number, w: number, h: number];

export async function drawFrame(photo: CanvasImageSource, title: string, sub: string, gold: boolean) {
  await fonts(); const { w: W, h: H } = FRAME, [cv, c] = canvas(W, H), top = 170, bw = 100, x0 = (W - SHOT.w) / 2, y0 = top + bw;
  const metal = (x: number, y: number, x2: number, y2: number, stops: string[]) => { const g = c.createLinearGradient(x, y, x2, y2); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; };
  const ring = ([x, y, w, h]: Box, d: number, fill: CanvasGradient | string) => { c.fillStyle = fill; c.beginPath(); c.rect(x, y, w, h); c.rect(x + d, y + d, w - d * 2, h - d * 2); c.fill('evenodd'); };
  // เชือกกับตะปู
  c.strokeStyle = '#8a5a2e'; c.lineWidth = 9; c.beginPath(); c.moveTo(170, top + 14); c.lineTo(W / 2, 26); c.lineTo(W - 170, top + 14); c.stroke();
  c.fillStyle = '#5d666b'; c.beginPath(); c.arc(W / 2, 26, 17, 0, 7); c.fill(); c.fillStyle = '#c4ced2'; c.beginPath(); c.arc(W / 2 - 4, 21, 8, 0, 7); c.fill();
  const plate = (fill: CanvasGradient | string, edge: string, py: number) => {
    c.fillStyle = fill; c.strokeStyle = edge; c.lineWidth = 6; c.beginPath(); c.roundRect(W / 2 - 200, py, 400, 92, 12); c.fill(); c.stroke();
    c.fillStyle = '#4a2a06'; c.textAlign = 'center'; c.font = '800 44px Kanit'; c.fillText(title, W / 2, py + 47, 370); c.font = '500 27px Kanit'; c.fillText(sub, W / 2, py + 79, 370);
  };
  if (!gold) {
    // กรอบไม้เรียบๆ ขอบในสีครีม
    const at = (d: number): Box => [x0 - bw + d, top + d, SHOT.w + (bw - d) * 2, SHOT.h + (bw - d) * 2];
    ring(at(28), bw - 28, metal(0, top, 0, H, ['#a9713f', '#7c4e28'])); ring(at(28), 8, '#5c3719'); ring(at(bw - 22), 22, '#f6ecd9'); c.drawImage(photo, x0, y0, SHOT.w, SHOT.h);
    plate('#f6ecd9', '#5c3719', y0 + SHOT.h - 24); return cv;
  }
  // เนื้อกรอบไล่สันนูน: นอกเข้ม กลางสว่าง ในเข้ม
  const full = (d: number): Box => [x0 - bw + d, top + d, SHOT.w + (bw - d) * 2, SHOT.h + (bw - d) * 2], shine = metal(x0 - bw, top, x0 + SHOT.w + bw, H, ['#fff0a6', '#f0b424', '#b9780f', '#ffdf6e', '#c98a16', '#ffe98f']);
  ring(full(0), bw, shine); ring(full(0), 12, '#9a5f0b'); ring(full(12), 12, '#ffe68a'); ring(full(62), 8, '#a86a0d'); ring(full(70), 14, '#ffeaa0'); ring(full(84), 16, '#7d4c08');
  c.drawImage(photo, x0, y0, SHOT.w, SHOT.h);
  const gloss = c.createLinearGradient(x0, y0, x0 + SHOT.w, y0 + SHOT.h); gloss.addColorStop(0, '#ffffff4d'); gloss.addColorStop(0.24, '#ffffff14'); gloss.addColorStop(0.25, '#ffffff00'); c.fillStyle = gloss; c.fillRect(x0, y0, SHOT.w, SHOT.h);
  // ลูกประคำรอบกรอบ
  const bead = (x: number, y: number, r: number) => { const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 1, x, y, r); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.5, '#f5bd35'); g.addColorStop(1, '#94590a'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const l = x0 - bw + 43, r = x0 + SHOT.w + bw - 43, t = top + 43, b = y0 + SHOT.h + bw - 43; for (let i = 0; i <= 18; i++) { const x = l + (r - l) * i / 18; bead(x, t, 11); bead(x, b, 11); } for (let i = 1; i < 22; i++) { const y = t + (b - t) * i / 22; bead(l, y, 11); bead(r, y, 11); }
  // ลายกนกมุม (ดอกไม้ทองกลีบซ้อน) กับหัวใจแดงบนยอด
  const petal = (x: number, y: number, a: number, len: number, wide: number) => { c.save(); c.translate(x, y); c.rotate(a); const g = c.createLinearGradient(0, 0, len, 0); g.addColorStop(0, '#b06f0c'); g.addColorStop(1, '#fff0a6'); c.fillStyle = g; c.strokeStyle = '#8a540a'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.4, -wide, len, 0); c.quadraticCurveTo(len * 0.4, wide, 0, 0); c.fill(); c.stroke(); c.restore(); };
  for (const [x, y] of [[l, t], [r, t], [l, b], [r, b]] as const) { for (let i = 0; i < 8; i++) petal(x, y, i * Math.PI / 4, i % 2 ? 62 : 50, 24); bead(x, y, 19); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) petal(W / 2 + s * 20, top + 34, s > 0 ? -0.5 + i * 0.36 : Math.PI + 0.5 - i * 0.36, 128 - i * 14, 24);
  c.fillStyle = '#e3214f'; c.strokeStyle = '#8a540a'; c.lineWidth = 6; c.beginPath(); c.moveTo(W / 2, top + 74); c.bezierCurveTo(W / 2 - 76, top + 22, W / 2 - 38, top - 28, W / 2, top + 8); c.bezierCurveTo(W / 2 + 38, top - 28, W / 2 + 76, top + 22, W / 2, top + 74); c.fill(); c.stroke(); c.fillStyle = '#ffffffb0'; c.beginPath(); c.ellipse(W / 2 - 20, top + 12, 9, 6, -0.6, 0, 7); c.fill();
  // ป้ายชื่อทองเหลือง
  plate(metal(0, b - 46, 0, b + 46, ['#fff3b8', '#f2c045', '#d99a22']), '#7d4c08', b - 46); return cv;
}

/** ภาพสำหรับเซฟกับแชร์: กรอบแขวนในห้อง พร้อมข้อความที่เจ้าของพิมพ์ (เว้นว่างได้) */
export const HOME = { w: 1080, h: 1440 };
export async function drawHome(room: CanvasImageSource, frame: HTMLCanvasElement, line: string) {
  await fonts(); const { w: W, h: H } = HOME, [cv, c] = canvas(W, H); c.drawImage(room, 0, 0, W, H); c.save(); c.shadowColor = '#3a261666'; c.shadowBlur = 34; c.shadowOffsetX = 12; c.shadowOffsetY = 20; c.drawImage(frame, 100, 26, 880, 880 * FRAME.h / FRAME.w); c.restore();
  if (line) {
    let z = 52, ls: string[]; do { c.font = `800 ${z--}px Kanit`; ls = wrap(c, line, W - 180); } while (ls.length > 2 && z > 26);
    c.fillStyle = '#fffaf0'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.roundRect(50, 1200, W - 100, 176, 28); c.fill(); c.stroke(); c.fillStyle = INK; c.textAlign = 'center'; ls.forEach((l, i) => c.fillText(l, W / 2, 1288 + z * 0.34 + (i - (ls.length - 1) / 2) * z * 1.35));
  }
  return new Promise<Blob>((ok, no) => cv.toBlob(b => (b ? ok(b) : no(new Error('no image'))), 'image/png'));
}
