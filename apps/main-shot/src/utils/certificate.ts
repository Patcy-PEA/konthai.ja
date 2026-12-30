// ใบประกาศเกียรติคุณสายติ่ง วาดลง canvas ใช้ทั้งโชว์และดาวน์โหลด
import { wrap } from '@seat/utils/card.ts';
import { MAX_SCORE, SEAL, SIGNED } from '../data/gameData.ts';

export const CERT = { w: 1080, h: 1500 };
const INK = '#17323b', VIOLET = '#5a2894', GOLD = '#c8921a', RED = '#d4141c';
export interface CertInfo { name: string; title: string; line: string; stamp: string; score: number; record: boolean; duo: number; group: number; no: string; photo: CanvasImageSource; face: CanvasImageSource; caption: string }

export async function drawCertificate(o: CertInfo) {
  await Promise.all([document.fonts.load('800 80px Kanit', 'กA1'), document.fonts.load('500 40px Kanit', 'กA1')]);
  const { w: W, h: H } = CERT, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d')!, f = (w: number, z: number) => { c.font = `${w} ${z}px Kanit`; };
  const mid = (t: string, y: number, w: number, z: number, color = INK, max = W - 170, x = W / 2) => { do f(w, z--); while (c.measureText(t).width > max && z > 18); c.fillStyle = color; c.textAlign = 'center'; c.fillText(t, x, y); };
  // กระดาษ ลายน้ำรัศมี กรอบทองซ้อนสามชั้น มุมลายไทยแบบง่าย
  c.fillStyle = '#fffaf0'; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, 620); c.strokeStyle = '#ffc92926'; c.lineWidth = 14; for (let i = 0; i < 48; i++) { c.rotate(Math.PI / 24); c.beginPath(); c.moveTo(0, 150); c.lineTo(0, 1100); c.stroke(); } c.restore();
  c.strokeStyle = VIOLET; c.lineWidth = 26; c.strokeRect(13, 13, W - 26, H - 26); c.strokeStyle = GOLD; c.lineWidth = 8; c.strokeRect(40, 40, W - 80, H - 80); c.lineWidth = 3; c.strokeRect(54, 54, W - 108, H - 108);
  for (const [x, y, sx, sy] of [[40, 40, 1, 1], [W - 40, 40, -1, 1], [40, H - 40, 1, -1], [W - 40, H - 40, -1, -1]]) { c.save(); c.translate(x, y); c.scale(sx, sy); c.fillStyle = VIOLET; c.beginPath(); c.moveTo(0, 0); c.lineTo(120, 0); c.quadraticCurveTo(52, 22, 46, 46); c.quadraticCurveTo(22, 52, 0, 120); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 5; for (const r of [26, 46]) { c.beginPath(); c.arc(62, 62, r, Math.PI, Math.PI * 1.9); c.stroke(); } c.fillStyle = GOLD; c.beginPath(); c.arc(62, 62, 11, 0, 7); c.fill(); c.restore(); }
  c.textAlign = 'right'; f(500, 28); c.fillStyle = INK; c.fillText(`เลขที่ ${o.no}`, W - 160, 118); c.textAlign = 'left'; c.fillText('konthai.ja', 160, 118);
  mid('ใบประกาศเกียรติคุณสายติ่ง', 212, 800, 78, VIOLET); mid('ให้ไว้เพื่อแสดงว่า', 268, 500, 34);
  mid(o.name, 352, 800, 74, INK, 760); c.strokeStyle = GOLD; c.lineWidth = 4; c.setLineDash([4, 8]); c.beginPath(); c.moveTo(190, 376); c.lineTo(W - 190, 376); c.stroke(); c.setLineDash([]);
  mid('ได้เบียดป้าจนได้ฉายา', 424, 500, 34); mid(o.title, 508, 800, 76, RED); mid(o.line, 562, 500, 36);
  // โพลารอยด์เอียงๆ กับหน้าเรา
  c.save(); c.translate(424, 822); c.rotate(-0.045); c.shadowColor = '#0004'; c.shadowBlur = 24; c.shadowOffsetY = 10; c.fillStyle = '#fff'; c.fillRect(-310, -218, 620, 446); c.shadowColor = 'transparent'; c.drawImage(o.photo, 0, 0, 640, 480, -284, -194, 568, 340); c.strokeStyle = '#17323b33'; c.lineWidth = 2; c.strokeRect(-310, -218, 620, 446);
  let z = 32, ls: string[]; do { f(800, z--); ls = wrap(c, o.caption, 560); } while (ls.length > 2 && z > 20); c.fillStyle = '#1546b0'; c.textAlign = 'center'; ls.forEach((l, i) => c.fillText(l, 0, (ls.length > 1 ? 178 : 196) + i * 36)); c.restore();
  c.save(); c.beginPath(); c.arc(878, 760, 118, 0, 7); c.clip(); c.drawImage(o.face, 760, 642, 236, 236); c.restore(); c.strokeStyle = GOLD; c.lineWidth = 10; c.beginPath(); c.arc(878, 760, 118, 0, 7); c.stroke(); mid('สีหน้าเจ้าตัว', 922, 500, 28, INK, 230, 878);
  // คะแนนกับสถิติ
  const box = (x: number, w: number, a: string, b: string, bg: string, fg = INK) => { c.fillStyle = bg; c.beginPath(); c.roundRect(x, 1080, w, 138, 22); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); mid(b, 1162, 800, 70, fg, w - 30, x + w / 2); mid(a, 1200, 500, 29, fg, w - 24, x + w / 2); };
  box(84, 292, o.record ? 'คะแนน สถิติใหม่!' : 'คะแนนรวม', `${o.score}/${MAX_SCORE}`, '#ffc929'); box(394, 292, 'ประกบคู่สำเร็จ', `${o.duo}/5 รอบ`, '#fff'); box(704, 292, 'ติดเฟรมวงเต็ม', `${o.group}/2 รอบ`, VIOLET, '#fffaf0');
  // ลายเซ็นกับตราประทับ
  c.save(); c.strokeStyle = '#1546b0'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(150, 1322); c.bezierCurveTo(190, 1240, 215, 1390, 250, 1300); c.bezierCurveTo(275, 1250, 285, 1370, 330, 1305); c.bezierCurveTo(360, 1268, 372, 1352, 420, 1300); c.lineTo(500, 1286); c.stroke(); c.restore();
  c.fillStyle = INK; c.fillRect(120, 1348, 420, 3); mid(SIGNED, 1396, 800, 36, INK, 420, 330); mid('(เซ็นแทนเมน เมนไม่ว่าง)', 1434, 500, 26, INK, 420, 330);
  c.save(); c.translate(782, 1326); c.rotate(-0.2); c.globalAlpha = 0.9; c.strokeStyle = RED; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 100, 0, 7); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 86, 0, 7); c.stroke(); SEAL.split('\n').forEach((l, i) => mid(l, -30 + i * 30, 500, 26, RED, 140, 0)); c.fillStyle = '#fffaf0'; c.fillRect(-150, 14, 300, 62); c.lineWidth = 7; c.strokeRect(-150, 14, 300, 62); mid(o.stamp, 60, 800, 44, RED, 276, 0); c.restore();
  return new Promise<Blob>((ok, no) => cv.toBlob(b => (b ? ok(b) : no(new Error('no image'))), 'image/png'));
}
