// ใบเตือนผู้โดยสารทรงตั๋ว: วาดลง canvas ครั้งเดียว ใช้ทั้งโชว์ เซฟ และแชร์ (เข้าชุดกับใบเตือนของเกมป้ายเหลือง)
const W = 1080, H = 1800, CUT = 896, INK = '#17323b', RED = '#d4141c', GOLD = '#ffc929', GREEN = '#2f8a1d';
export const PHOTO = { w: 960, h: 440 };
export interface CardInfo { name: string; line: string; stamp: string; passed: boolean; score: number; target: number; record: boolean; high: number; route: string; rows: [string, string][]; /** ภารกิจของตานี้ ผล และจบยังไง */ color: string; mission: string; status: string; ending: string; comment: string; photo: CanvasImageSource }

export function wrap(c: CanvasRenderingContext2D, text: string, max: number) {
  const out = ['']; for (const { segment } of new Intl.Segmenter('th', { granularity: 'word' }).segment(text)) { const last = out[out.length - 1]; if (last && c.measureText(last + segment).width > max) out.push(segment.trimStart()); else out[out.length - 1] = last + segment; }
  return out;
}

export async function drawCard(o: CardInfo) {
  await Promise.all([document.fonts.load('800 80px Kanit', 'กA1'), document.fonts.load('500 40px Kanit', 'กA1')]);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d')!;
  const f = (w: number, z: number) => { c.font = `${w} ${z}px Kanit`; }, fit = (t: string, w: number, z: number, max: number) => { do f(w, z--); while (c.measureText(t).width > max && z > 20); };
  // ทรงตั๋ว: มุมมน เจาะครึ่งวงกลมสองข้างตรงรอยฉีก นอกตั๋วโปร่งใส
  const M = 6, R = 40, N = 34, shape = new Path2D(); shape.moveTo(M + R, M); shape.arcTo(W - M, M, W - M, M + R, R); shape.arc(W - M, CUT, N, -Math.PI / 2, Math.PI / 2, true); shape.arcTo(W - M, H - M, W - M - R, H - M, R); shape.arcTo(M, H - M, M, H - M - R, R); shape.arc(M, CUT, N, Math.PI / 2, -Math.PI / 2, true); shape.arcTo(M, M, M + R, M, R); shape.closePath();
  c.save(); c.clip(shape); c.fillStyle = '#fffaf0'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff1cf'; c.fillRect(0, CUT, W, H); c.fillStyle = o.color; c.fillRect(0, 0, W, 184); c.fillStyle = GOLD; c.fillRect(0, 184, W, 16); c.fillStyle = INK; c.fillRect(0, 200, W, 6);
  c.fillStyle = '#fff'; f(800, 80); c.fillText('ใบเตือนผู้โดยสาร', 60, 106); fit(o.route, 500, 34, 700); c.fillText(o.route, 62, 158);
  // บาร์โค้ดมุมขวาเหมือนบนตั๋ว
  c.fillStyle = '#fffaf0'; c.fillRect(820, 40, 200, 104); c.fillStyle = INK; for (let x = 834, i = 0; x < 1004; i++) { const w = [4, 10, 4, 7, 14, 4][i % 6]; c.fillRect(x, 52, w, 80); x += w + [5, 8, 4][i % 3]; }
  c.drawImage(o.photo, 60, 232, PHOTO.w, PHOTO.h); c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(60, 232, PHOTO.w, PHOTO.h);
  c.textAlign = 'center'; c.fillStyle = INK; f(500, 34); c.fillText('ขอมอบฉายา', W / 2, 720); c.fillStyle = RED; fit(o.name, 800, 88, W - 120); c.fillText(o.name, W / 2, 808);
  c.fillStyle = INK; fit(o.line, 500, 38, W - 120); c.fillText(o.line, W / 2, 862);
  c.strokeStyle = '#17323b88'; c.lineWidth = 6; c.setLineDash([20, 14]); c.beginPath(); c.moveTo(M + N + 14, CUT); c.lineTo(W - M - N - 14, CUT); c.stroke(); c.setLineDash([]); c.strokeStyle = INK;
  // คะแนน
  c.fillStyle = GOLD; c.beginPath(); c.roundRect(60, 940, W - 120, 140, 22); c.fill(); c.lineWidth = 6; c.stroke(); c.fillStyle = INK;
  c.textAlign = 'left'; f(500, 40); c.fillText('คะแนน', 92, 1024); c.textAlign = 'center'; f(800, 112); c.fillText(o.score.toLocaleString('en-US'), W / 2, 1050); c.textAlign = 'right'; f(o.record ? 800 : 500, 38); c.fillText(o.record ? 'สถิติใหม่!' : o.target ? `เป้า ${o.target.toLocaleString('en-US')}` : '∞', W - 92, 1000); f(500, 32); c.fillText(`สูงสุด ${o.high.toLocaleString('en-US')}`, W - 92, 1048);
  o.rows.forEach(([a, b], i) => { const x = i % 2 ? 560 : 60, y = 1148 + (i >> 1) * 72; f(500, 40); c.textAlign = 'left'; c.fillStyle = INK; c.fillText(a, x, y); const left = c.measureText(a).width; c.textAlign = 'right'; fit(b, 800, 44, 444 - left); c.fillText(b, x + 460, y); c.fillStyle = '#17323b33'; c.fillRect(x, y + 20, 460, 3); });
  // ภารกิจ: ป้ายผลสีเขียว/แดง ชื่อเรื่อง แล้วบอกว่าจบยังไง
  c.textAlign = 'left'; f(800, 36); const chip = c.measureText(o.status).width + 40; c.fillStyle = o.passed ? GREEN : RED; c.beginPath(); c.roundRect(60, 1334, chip, 56, 14); c.fill(); c.fillStyle = '#fff'; c.fillText(o.status, 80, 1375);
  c.fillStyle = INK; f(500, 40); c.fillText('ภารกิจ', 80 + chip, 1375); fit(o.mission, 800, 44, W - chip - 270); c.fillText(o.mission, 204 + chip, 1375); fit(o.ending, 800, 42, W - 120); c.fillText(o.ending, 60, 1442);
  // กล่องความเห็นนายสถานี: ตัดบรรทัดตามคำไทย
  c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(60, 1504, W - 120, 244, 22); c.fill(); c.lineWidth = 5; c.stroke();
  c.fillStyle = o.color; c.beginPath(); c.roundRect(92, 1476, 330, 58, 14); c.fill(); c.fillStyle = '#fff'; f(800, 34); c.fillText('ความเห็นนายสถานี', 116, 1517);
  let size = 47, lines: string[]; do { f(800, --size); lines = wrap(c, o.comment, W - 200); } while (lines.length > 3);
  const step = size * 1.38, first = 1644 + size * 0.32 - (lines.length - 1) * step / 2; c.fillStyle = '#1546b0'; lines.forEach((l, i) => c.fillText(l, 100, first + i * step));
  // ตรายาง
  c.save(); c.translate(860, 640); c.rotate(-0.16); c.strokeStyle = o.passed ? GREEN : RED; c.lineWidth = 10; c.fillStyle = '#fffaf0f2'; c.fillRect(-170, -58, 340, 116); c.strokeRect(-170, -58, 340, 116); c.fillStyle = c.strokeStyle; c.textAlign = 'center'; fit(o.stamp, 800, 68, 300); c.fillText(o.stamp, 0, 24); c.lineWidth = 3; c.strokeRect(-158, -46, 316, 92); c.restore();
  c.restore(); c.strokeStyle = INK; c.lineWidth = 10; c.stroke(shape);
  return new Promise<Blob>((ok, no) => cv.toBlob(b => (b ? ok(b) : no(new Error('no image'))), 'image/png'));
}

const file = (b: Blob, name = 'seat-war.png') => new File([b], name, { type: 'image/png' });
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
/** true = แชร์แล้วหรือคนกดยกเลิกเอง, false = เครื่องนี้แชร์รูปไม่ได้ */
async function shareFile(b: Blob, text?: string, name?: string) {
  const data = { files: [file(b, name)], ...(text && { text }) }; if (!navigator.canShare?.(data)) return false;
  try { await navigator.share(data); return true; } catch (e) { return (e as Error).name === 'AbortError'; }
}
function download(b: Blob, name = 'ใบเตือนผู้โดยสาร.png') { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
/** ไอโฟนเซฟลงรูปภาพได้ผ่านหน้าแชร์เท่านั้น */
export async function saveCard(b: Blob, name?: string) { if (!(isIOS && await shareFile(b, undefined, name))) download(b, name); return 'เซฟแล้ว'; }
/** คอมที่ไม่มีหน้าแชร์: ก๊อปรูปให้วางในแชต ถ้าก๊อปไม่ได้ค่อยเซฟเป็นไฟล์ */
export async function shareCard(b: Blob, text: string, name?: string) {
  if (await shareFile(b, text, name)) return 'แชร์รูป';
  try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); return 'ก๊อปรูปแล้ว'; } catch { download(b, name); return 'เซฟให้แล้ว'; }
}
