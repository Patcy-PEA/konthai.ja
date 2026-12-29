import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, scolded, titleFor, TOTAL_TIME } from '../apps/seat-war/src/game/engine.ts';
import { LINES, POINTS, STATIONS, TITLES } from '../apps/seat-war/src/data/gameData.ts';

const seeded = (s = 1) => () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6D2B79F5 | 0) >>> 0) / 2 ** 32;
const run = (g, sec) => { for (let t = 0; t < sec && !g.over; t += 1 / 60) g.tick(1 / 60); return g.drain(); };
const until = (g, ok, max = 60) => { for (let t = 0; t < max && !ok() && !g.over; t += 1 / 60) g.tick(1 / 60); assert.ok(ok()); };
const sit = seed => { const g = createGame(seeded(seed)); until(g, () => g.offer); g.dash(); return g; };
const visit = (g, real) => { g.visit = { real, who: 0, t: 0, ttl: 1, say: 0 }; g.drain(); };

test('หกสถานี รวม 60 วิ แล้วจบเอง', () => {
  assert.equal(STATIONS.length, 6); assert.equal(TOTAL_TIME, 60);
  const g = createGame(seeded(3)), ev = run(g, 61);
  assert.equal(ev.filter(e => e.type === 'station').length, 6); assert.equal(g.over, true); assert.equal(g.kicked, false);
  assert.equal(titleFor(g), 'pole'); assert.equal(scolded(g.stats), 0); assert.ok(g.score > 0);
});
test('พุ่งไว +130 พุ่งช้า +100', () => {
  const g = sit(2); assert.equal(g.score, 130); assert.equal(g.karma, 98);
  const h = createGame(seeded(2)); until(h, () => h.offer); run(h, 1); h.score = 0; h.karma = 100; h.dash(); assert.equal(h.score, 100); assert.equal(h.karma, 98);
});
test('นั่งต่อหนึ่งวิ +15 -3 แต่แกล้งหลับ Karma ไม่ลด', () => {
  const g = sit(2); run(g, 1.02); assert.equal(g.score, 145); assert.equal(g.karma, 95);
  const h = createGame(() => 0.9); until(h, () => h.offer); h.dash(); h.sleep(true); run(h, 1.02); assert.equal(h.score, 145); assert.equal(h.karma, 98);
});
test('ลุกให้ทัน +180 +20 และคอมโบ', () => {
  const g = sit(2); g.karma = 50; g.score = 0; visit(g, true); g.yieldSeat();
  assert.equal(g.score, 180); assert.equal(g.karma, 70); assert.equal(g.seat, null); assert.equal(g.stats.yields, 1);
  until(g, () => g.offer); g.dash(); g.score = 0; visit(g, true); g.yieldSeat(); assert.equal(g.score, 225); assert.equal(g.combo, 2);
});
test('ไม่ลุก -150 -25, ลุกให้ตัวลวง -60 -5, ตัวลวงเดินไปเองไม่โดนอะไร', () => {
  const g = sit(2); visit(g, true); const ev = run(g, 1.01).find(e => e.key === 'noYield'); assert.deepEqual([ev.score, ev.karma], [-150, -25]); assert.notEqual(g.seat, null);
  const h = sit(2); visit(h, false); h.yieldSeat(); assert.equal(h.score, 70); assert.equal(h.karma, 93); assert.equal(h.seat, null);
  const k = sit(2); visit(k, false); assert.ok(!run(k, 1.01).some(e => e.score < 0));
});
test('แกล้งหลับโดนจับ -250 -35 แล้วตื่น', () => {
  const g = createGame(() => 0); g.station = 0; until(g, () => g.offer); g.offer.decoy = null; g.dash(); g.sleep(true);
  const ev = run(g, 1.1).find(e => e.key === 'caught'); assert.deepEqual([ev.score, ev.karma], [-250, -35]); assert.equal(g.asleep, false);
});
test('พุ่งใส่เบาะลวงตา -120 -15 ยังยืนอยู่', () => {
  const g = createGame(seeded(2)); until(g, () => g.offer); g.offer.decoy = 'bag'; g.dash();
  assert.equal(g.score, -120); assert.equal(g.karma, 85); assert.equal(g.seat, null);
});
test('Karma หมด จบทันทีด้วยฉายาโดนเชิญลง', () => {
  const g = sit(2); g.karma = 20; visit(g, true); run(g, 1.1);
  assert.equal(g.over, true); assert.equal(g.kicked, true); assert.equal(g.karma, 0); assert.equal(titleFor(g), 'kicked'); assert.ok(g.time < 10);
});
test('นั่งแช่ไม่ลุกให้ใครเลย ส่วนใหญ่โดนเชิญลงก่อนครบเวลา', () => {
  let out = 0; for (let s = 1; s <= 300; s++) { const g = createGame(seeded(s * 31)); while (!g.over) { if (g.offer && !g.offer.decoy) g.dash(); g.tick(1 / 60); } out += g.kicked; }
  assert.ok(out / 300 > 0.8, `โดนลง ${out}/300`);
});
test('คนเล่นเป็นรอดเกือบทุกรอบ และได้คะแนนมากกว่ายืนเฉยๆ', () => {
  let ok = 0, sum = 0; const n = 200;
  for (let s = 1; s <= n; s++) {
    const rng = seeded(s * 77), g = createGame(rng);
    while (!g.over) { if (g.offer && !g.offer.decoy && g.offer.t > 0.55) g.dash(); if (g.visit?.real && g.visit.t > 0.7) g.yieldSeat(); g.tick(1 / 60); }
    ok += !g.kicked; sum += g.score;
  }
  assert.ok(ok / n > 0.95, `รอด ${ok}/${n}`); assert.ok(sum / n > 2000, `เฉลี่ย ${sum / n}`);
});
test('กดรัวทุกปุ่มไม่คุ้ม', () => {
  let sum = 0; for (let s = 1; s <= 50; s++) { const g = createGame(seeded(s)); let i = 0; while (!g.over) { if (++i % 8 === 0) { g.dash(); g.yieldSeat(); } g.tick(1 / 60); } sum += g.score; }
  assert.ok(sum / 50 < 1700, `เฉลี่ย ${sum / 50}`);
});
test('มีคำแซวครบทุกเหตุการณ์ และฉายาครบ', () => {
  const key = { noYield: 'noYield', caught: 'fakeSleepCaught', decoySeat: 'badSeatGrab', yield: 'yieldSuccess' };
  for (const k of Object.keys(POINTS)) assert.ok(LINES[key[k] ?? k].length); assert.equal(Object.keys(TITLES).length, 6);
});
