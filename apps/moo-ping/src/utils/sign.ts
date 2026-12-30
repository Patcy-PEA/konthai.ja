// ป้ายไวนิลหน้าร้าน กับน้องหมูเชฟ วาดเองทั้งหมด ใช้ทั้งในฉากและบนใบสรุป
type C = CanvasRenderingContext2D;
const INK = '#17323b';
const oval = (c: C, x: number, y: number, a: number, b: number, fill: string, rot = 0, line = 0) => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); } };

/** น้องหมูเชฟ กว้างราว 220 สูงราว 300 หน่วย จุดกลางอยู่ที่หน้า */
export function drawPig(c: C, x: number, y: number, k = 1, mood: 'smile' | 'cry' = 'smile') {
  c.save(); c.translate(x, y); c.scale(k, k); c.lineJoin = c.lineCap = 'round';
  // ตัวกับเสื้อเชฟ ผ้าพันคอแดง
  oval(c, 0, 142, 88, 74, '#fffdf6', 0, 7); [-1, 1].forEach(s => { [120, 152].forEach(v => oval(c, s * 18, v + 14, 6, 6, INK)); });
  oval(c, -92, 106, 24, 40, '#ffb3c4', 0.7, 7); oval(c, 94, 82, 24, 40, '#ffb3c4', -0.5, 7);
  c.fillStyle = '#d4141c'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(-62, 74); c.quadraticCurveTo(0, 108, 62, 74); c.lineTo(56, 98); c.quadraticCurveTo(0, 130, -56, 98); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 112); c.lineTo(-26, 150); c.lineTo(4, 138); c.lineTo(28, 154); c.closePath(); c.fill(); c.stroke();
  // หู หัว แก้ม จมูก
  [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 84, -52); c.quadraticCurveTo(s * 116, -86, s * 104, -14); c.lineTo(s * 62, -30); c.closePath(); c.fillStyle = '#ff8fab'; c.fill(); c.stroke(); });
  oval(c, 0, 10, 100, 86, '#ffb3c4', 0, 7); [-1, 1].forEach(s => oval(c, s * 66, 34, 17, 12, '#ff7f9f'));
  oval(c, 0, 28, 37, 27, '#ff8fab', 0, 6); [-1, 1].forEach(s => oval(c, s * 13, 28, 6, 10, INK));
  [-1, 1].forEach(s => { oval(c, s * 40, -10, 11, 14, INK); oval(c, s * 40 + 4, -15, 4, 5, '#fff'); });
  c.lineWidth = 6; c.beginPath(); if (mood === 'smile') c.arc(0, 52, 22, 0.25, Math.PI - 0.25); else { c.arc(0, 80, 18, Math.PI + 0.35, -0.35); } c.stroke(); if (mood === 'cry') [-1, 1].forEach(s => oval(c, s * 46, 16, 7, 12, '#7fd0ff', 0, 3));
  // หมวกเชฟ
  c.lineWidth = 7; c.fillStyle = '#fffdf6'; c.beginPath(); c.moveTo(-54, -58); c.bezierCurveTo(-112, -84, -84, -146, -40, -130); c.bezierCurveTo(-26, -168, 28, -168, 40, -130); c.bezierCurveTo(86, -146, 110, -84, 54, -58); c.quadraticCurveTo(0, -78, -54, -58); c.closePath(); c.fill(); c.stroke();
  c.restore();
}

/** ไม้หมูปิ้ง ชี้ขึ้น ยาวราว 200 */
export function drawSkewer(c: C, x: number, y: number, k = 1, rot = 0, tone: [string, string] = ['#c8702a', '#8a4316']) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 15; c.beginPath(); c.moveTo(0, -96); c.lineTo(0, 108); c.stroke(); c.strokeStyle = '#ecd09a'; c.lineWidth = 7; c.stroke();
  [-62, -26, 10, 46].forEach((v, i) => { oval(c, i % 2 ? 4 : -4, v, 33 - i * 1.5, 23, tone[0], i % 2 ? 0.16 : -0.16, 6); oval(c, i % 2 ? -8 : 8, v + 7, 14, 6, tone[1], 0.2); oval(c, -9, v - 8, 11, 4, '#ffffff88', -0.2); }); c.restore();
}

const leaf = (c: C, x: number, y: number, len: number, rot: number, tone: string) => { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -len * 0.24, len, 0); c.quadraticCurveTo(len * 0.5, len * 0.24, 0, 0); c.fillStyle = tone; c.fill(); c.strokeStyle = '#d8f08a66'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(len, 0); for (let i = 1; i < 9; i++) { const u = i / 9; [-1, 1].forEach(s => { c.moveTo(len * u, 0); c.lineTo(len * (u + 0.1), s * len * 0.2 * Math.sin(u * Math.PI)); }); } c.stroke(); c.restore(); };
export const SIGN = { w: 1320, h: 380 };
export function drawSign(c: C, mood: 'smile' | 'cry' = 'smile') {
  const { w: W, h: H } = SIGN, g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#3fae49'); g.addColorStop(1, '#0f6b34'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  leaf(c, 930, 330, 480, -0.55, '#2c9440'); leaf(c, 900, 90, 500, 0.3, '#238238'); leaf(c, -40, 360, 420, -0.5, '#2c9440'); leaf(c, 300, 420, 500, -0.35, '#1d7a35');
  const text = (t: string, x: number, y: number, z: number, fill: string, edge: string, wide = 0.2, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.font = `800 ${z}px Kanit`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = edge; c.lineWidth = z * wide; c.strokeText(t, 0, 0); c.fillStyle = fill; c.fillText(t, 0, 0); c.restore(); };
  drawPig(c, 156, 196, 0.98, mood);
  text('ข้าวเหนียว', 440, 112, 74, '#fff', '#0b4f26', 0.24, -0.04); text('หมูปิ้ง', 610, 268, 186, '#e2141c', '#fff', 0.17, -0.03);
  c.save(); c.translate(720, 330); c.rotate(-0.02); c.fillStyle = '#7a4520'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.roundRect(-150, -34, 300, 62, 12); c.fill(); c.stroke(); c.font = '800 44px Kanit'; c.textAlign = 'center'; c.fillStyle = '#ffe14d'; c.fillText('สูตรโบราณ', 0, 13); c.restore();
  drawSkewer(c, 1120, 150, 1.05, 0.42); drawSkewer(c, 1220, 176, 1.05, 0.62);
  oval(c, 968, 176, 98, 98, '#ffe14d', 0, 8); text('ไม้ละ', 968, 134, 42, INK, '#ffe14d', 0); text('5', 968, 218, 104, '#e2141c', '#fff', 0.12); text('บาท', 968, 258, 38, INK, '#ffe14d', 0);
  c.strokeStyle = '#ffe14d'; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, H - 14); c.strokeStyle = '#e2141c'; c.lineWidth = 6; c.strokeRect(19, 19, W - 38, H - 38);
}
export const fonts = () => Promise.all([document.fonts.load('800 80px Kanit', 'กA1'), document.fonts.load('500 40px Kanit', 'กA1')]);
