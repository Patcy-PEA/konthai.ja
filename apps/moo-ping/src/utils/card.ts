// ใบสรุปยอดขาย: หัวเป็นป้ายร้าน ตัวเป็นบิลเงินสด วาดลง canvas ใช้ทั้งโชว์ เซฟ และแชร์
import { wrap } from '@seat/utils/card.ts';
import { GOAL, STAGES, type Stats } from '../data/gameData.ts';
import { SIGN, drawSign, fonts } from './sign.ts';

export const CARD = { w: 1080, h: 1500 };
const INK = '#17323b', RED = '#d4141c', GREEN = '#1f7a3a';
export interface CardInfo { stats: Stats; title: string; line: string; comment: string; high: number; record: boolean; photo: CanvasImageSource }
export async function drawCard(o: CardInfo) {
  await fonts(); const { w: W, h: H } = CARD, s = o.stats, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d')!;
  const text = (t: string, x: number, y: number, z: number, fill = INK, max = W - 140, align: CanvasTextAlign = 'center', weight = 800) => { do c.font = `${weight} ${z--}px Kanit`; while (c.measureText(t).width > max && z > 16); c.fillStyle = fill; c.textAlign = align; c.fillText(t, x, y); };
  c.fillStyle = '#fffaf0'; c.fillRect(0, 0, W, H); c.save(); const k = W / SIGN.w; c.scale(k, k); c.beginPath(); c.rect(0, 0, SIGN.w, SIGN.h); c.clip(); drawSign(c, s.passed ? 'smile' : 'cry'); c.restore(); const top = SIGN.h * k;
  // รูปหน้าร้าน กับตราผล
  c.drawImage(o.photo, 60, top + 32, 520, 325); c.strokeStyle = INK; c.lineWidth = 7; c.strokeRect(60, top + 32, 520, 325);
  text('ฉายาแม่ค้า', 805, top + 78, 34, INK, 380, 'center', 500); c.font = '800 58px Kanit'; let z = 58, ls: string[]; do { c.font = `800 ${z--}px Kanit`; ls = wrap(c, o.title, 400); } while (ls.length > 2 && z > 30); if (ls.length === 2) for (let m = 380; m > 160; m -= 12) { const t = wrap(c, o.title, m); if (t.length > 2) break; if (!(t[0]!.endsWith('หมู') && t[1]?.startsWith('ปิ้ง'))) ls = t; }  ls.forEach((l, i) => text(l, 805, top + 152 + i * z * 1.25, z, RED, 420)); const y0 = top + 152 + ls.length * z * 1.25; c.font = '500 34px Kanit'; wrap(c, o.line, 400).slice(0, 3).forEach((l, i) => text(l, 805, y0 + 6 + i * 44, 34, INK, 410, 'center', 500));
  // ยอดขาย
  const y1 = top + 392; c.fillStyle = '#ffc929'; c.beginPath(); c.roundRect(60, y1, W - 120, 150, 24); c.fill(); c.lineWidth = 7; c.stroke(); text('ยอดขาย', 96, y1 + 92, 44, INK, 220, 'left'); text(`${s.score} บาท`, W / 2 + 10, y1 + 110, 104, INK, 480); text(o.record ? 'สถิติใหม่!' : `สูงสุด ${o.high}`, W - 92, y1 + 68, 36, o.record ? RED : INK, 230, 'right'); text(s.endless ? 'โหมด ∞' : `ต้องได้ ${GOAL}`, W - 92, y1 + 116, 34, INK, 230, 'right', 500);
  const all = s.goodSticks + s.rawSticks + s.burntSticks, rows: [string, string][] = [['เสิร์ฟไปแล้ว', `${all} ไม้`], ['สุกพอดี', `${s.goodSticks} ไม้`], ['ดิบ / ไหม้', `${s.rawSticks} / ${s.burntSticks} ไม้`], ['ไล่ป้าได้', `${s.shooed} คน`], ['ป้าคว้าไป', `${s.stolen} รอบ`], ['คอมโบสูงสุด', `×${s.bestCombo}`]];
  rows.forEach(([a, b], i) => { const x = i % 2 ? 566 : 60, y = y1 + 226 + (i >> 1) * 84; text(a, x, y, 38, INK, 240, 'left', 500); text(b, x + 454, y, 46, INK, 230, 'right'); c.fillStyle = '#17323b33'; for (let d = x; d < x + 454; d += 16) c.fillRect(d, y + 20, 9, 4); });
  // เสียงจากลูกค้า
  const y2 = y1 + 474; c.fillStyle = '#e9f6df'; c.beginPath(); c.roundRect(60, y2, W - 120, 176, 24); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); text('ลูกค้าหน้าแถวฝากบอก', 96, y2 + 56, 32, GREEN, 500, 'left'); let q = 52, cs: string[]; do { c.font = `800 ${q--}px Kanit`; cs = wrap(c, `“${o.comment}”`, W - 200); } while (cs.length > 1 && q > 34); cs.slice(0, 2).forEach((l, i) => text(l, 96, y2 + 124 + i * q * 1.2, q, '#1546b0', W - 190, 'left'));
  c.save(); c.translate(820, y2 + 238); c.rotate(-0.06); c.strokeStyle = s.passed ? GREEN : RED; c.lineWidth = 9; c.strokeRect(-190, -48, 380, 92); text(s.passed ? 'ผ่าน ขายหมดเตา' : s.blown ? 'ฟิวส์ขาด' : 'ยอดไม่ถึง', 0, 18, 50, s.passed ? GREEN : RED, 350); c.restore(); text(s.endless ? `ยืนได้ ${s.wave} รอบ` : `ผ่าน ${s.stage}/${STAGES.length} ด่าน`, 60, y2 + 236, 40, INK, 500, 'left'); text('ป้าอย่าแซง โมโหหิวส์', 60, y2 + 284, 32, INK, 500, 'left', 500);
  c.strokeStyle = INK; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, H - 14);
  return new Promise<Blob>((ok, no) => cv.toBlob(b => (b ? ok(b) : no(new Error('no image'))), 'image/png'));
}
