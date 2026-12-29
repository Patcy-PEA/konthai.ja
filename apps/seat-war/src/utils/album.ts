// ตั๋วเก่า: ใบสรุปย่อส่วน เก็บในเครื่องนี้เท่านั้น
const KEY = 'seatwar:cards', KEEP = 12;

export function readCards(): string[] {
  try { const list = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(list) ? list.filter(s => typeof s === 'string') : []; } catch { return []; }
}

export async function keepCard(blob: Blob) {
  const img = await createImageBitmap(blob), cv = document.createElement('canvas'); cv.width = 540; cv.height = 900; cv.getContext('2d')!.drawImage(img, 0, 0, 540, 900);
  const list = [cv.toDataURL('image/jpeg', 0.8), ...readCards()].slice(0, KEEP);
  // ที่เก็บเต็มก็ทิ้งใบเก่าสุดจนใส่ได้
  while (list.length) { try { localStorage.setItem(KEY, JSON.stringify(list)); return; } catch { list.pop(); } }
}
