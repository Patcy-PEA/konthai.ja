// สมุดใบเตือน: เก็บรูปใบเตือนไว้ในเครื่อง (IndexedDB) เปิดดูย้อนหลังได้ เครื่องไหนเก็บไม่ได้ก็เล่นต่อได้ปกติ
export const KEEP = 40; // เก็บใบล่าสุดกี่ใบ ใบล่าสุดของแต่ละฉายาไม่ทิ้ง
let db;
const open = () => db ??= new Promise((ok, no) => { const r = indexedDB.open('yellowtag-album', 1); r.onupgradeneeded = () => r.result.createObjectStore('cards', { keyPath: 'at' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const run = async (mode, fn) => { const t = (await open()).transaction('cards', mode), q = fn(t.objectStore('cards')); return new Promise((ok, no) => { t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); }); };
// ใหม่สุดมาก่อน
export const all = async () => { try { return (await run('readonly', s => s.getAll())).reverse(); } catch { return []; } };
export const stale = list => { const seen = new Set(); return list.filter((c, i) => { const first = !seen.has(c.title); seen.add(c.title); return i >= KEEP && !first; }).map(c => c.at); };
export async function add(card) {
  try { await run('readwrite', s => { s.put(card); }); const old = stale(await all()); if (old.length) await run('readwrite', s => { old.forEach(k => s.delete(k)); }); } catch { /* ที่เต็มหรือโหมดส่วนตัว */ }
}
