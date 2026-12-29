import { TITLE, comment } from './lines.js';
const W = 1080, H = 1440, INK = '#17323b', RED = '#d4141c';
const words = new Intl.Segmenter('th', { granularity: 'word' });
function wrap(c, text, x, y, max, lh, limit = 3) {
  let line = '', n = 0;
  for (const { segment } of words.segment(text)) { if (line && c.measureText(line + segment).width > max && n < limit - 1) { c.fillText(line, x, y + n++ * lh); line = segment.trimStart(); } else line += segment; }
  c.fillText(line, x, y + n * lh); return y + (n + 1) * lh;
}
// ใบเตือนพนักงาน: ใช้ canvas เดียวทั้งโชว์และเซฟเป็นรูป
export function drawCard(cv, { stats: s, score, win, title, best, night, photo }) {
  cv.width = W; cv.height = H; const c = cv.getContext('2d'), f = (w, z) => { c.font = `${w} ${z}px Kanit`; };
  c.fillStyle = '#fffaf0'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffd60a'; c.fillRect(0, 0, W, 190); c.fillStyle = INK; c.fillRect(0, 190, W, 8);
  c.textAlign = 'left'; f(800, 82); c.fillText('ใบเตือนพนักงาน', 60, 122); f(500, 34); c.fillText('ป้ายเหลือง หลบป้า  ' + (night.endless ? night.name : `กะดึก คืนที่ ${night.n}`), 62, 168);
  if (photo) { const h = 400, k = Math.max((W - 120) / photo.width, h / photo.height), w = (W - 120) / k, hh = h / k; c.drawImage(photo, (photo.width - w) / 2, (photo.height - hh) * 0.42, w, hh, 60, 236, W - 120, h); c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(60, 236, W - 120, h); }
  c.fillStyle = INK; f(500, 34); c.fillText('ขอมอบฉายา', 60, 704);
  c.fillStyle = RED; let z = 86; do f(800, z--); while (c.measureText(TITLE[title][0]).width > W - 120); c.fillText(TITLE[title][0], 58, 794);
  c.fillStyle = INK; f(500, 38); c.fillText(TITLE[title][1], 60, 856);
  const rows = [night.endless ? ['หลอกคนได้', `${s.fooled} คน`] : ['คะแนนขั้นต่ำ', night.scoreGoal.toLocaleString('en-US')], ['แปะติด', night.endless ? `${s.saved} ชิ้น` : `${s.saved}/${night.goal}`], ['ตาเด็ดสุด', s.best.toLocaleString('en-US')], ['โดนฉก', `${s.stolen} ชิ้น`], ['ตีมือทัน', `${s.slaps} ที`], ['มือโดนคว้า', `${s.grabbed} ที`], night.endless ? ['อยู่ได้นาน', `${s.time.toFixed(1)} วิ`] : ['ครบเป้าใน', s.passAt ? `${s.passAt.toFixed(1)} วิ` : 'ไม่ครบ'], ['ช่วยคนจำเป็น', `${s.helped} คน`]];
  rows.forEach(([a, b], i) => { const x = i % 2 ? 560 : 60, y = 940 + Math.floor(i / 2) * 64; f(500, 36); c.fillStyle = INK; c.fillText(a, x, y); f(800, 42); c.textAlign = 'right'; c.fillText(b, x + 460, y); c.textAlign = 'left'; c.fillStyle = '#17323b33'; c.fillRect(x, y + 17, 460, 3); });
  c.fillStyle = INK; f(500, 34); c.fillText('ความเห็นผู้จัดการ', 60, 1200); f(800, 42); wrap(c, `"${comment(s, win)}"`, 60, 1250, W - 120, 50, 2);
  c.fillStyle = INK; c.fillRect(0, 1318, W, 122); c.fillStyle = '#ffd60a'; f(800, 70); c.fillText(score.toLocaleString('en-US'), 60, 1404); f(500, 32); c.textAlign = 'right'; c.fillText(`สูงสุด ${best.toLocaleString('en-US')}`, W - 60, 1398);
  // ตรายาง
  c.save(); c.translate(865, 610); c.rotate(-0.2); c.strokeStyle = c.fillStyle = win ? '#12805c' : RED; c.lineWidth = 10; c.fillStyle = '#fffaf0ee'; c.fillRect(-160, -62, 320, 124); c.strokeRect(-160, -62, 320, 124); c.fillStyle = c.strokeStyle; f(800, 70); c.textAlign = 'center'; c.fillText(night.endless ? 'หมดกะ' : win ? 'รอดกะ' : 'โดนเด้ง', 0, 26); c.restore();
}
