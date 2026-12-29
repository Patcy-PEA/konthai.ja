import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, scolded, titleFor, TOTAL_TIME } from '../apps/seat-war/src/game/engine.ts';
import { BOARD, createRush, gotSeat, rankFor, RUSH_PASS, tapsFor } from '../apps/seat-war/src/game/rush.ts';
import { RED_GROUP, RED_SEATS, LINES, MASTER, POINTS, STATIONS, TITLES } from '../apps/seat-war/src/data/gameData.ts';

const seeded = (s = 1) => () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6D2B79F5 | 0) >>> 0) / 2 ** 32;
const run = (g, sec) => { for (let t = 0; t < sec && !g.over; t += 1 / 60) g.tick(1 / 60); return g.drain(); };
const until = (g, ok, max = 120) => { for (let t = 0; t < max && !ok() && !g.over; t += 1 / 60) g.tick(1 / 60); assert.ok(ok()); };
const sit = seed => { const g = createGame(seeded(seed)); until(g, () => g.offer); g.dash(); return g; };
const visit = (g, real) => { g.visit = { real, who: 0, t: 0, ttl: 1, say: 0 }; g.drain(); };

test('ปลายทางสถานีที่ 6 ผ่านครบหกสถานี แล้วจบเองถ้าไม่ลง', () => {
  assert.equal(STATIONS.length, 7); assert.equal(TOTAL_TIME, 140);
  const g = createGame(seeded(3), 5), ev = run(g, 121);
  assert.equal(ev.filter(e => e.type === 'station').length, 6); assert.equal(g.over, true); assert.equal(g.kicked, false);
  assert.equal(g.missed, true); assert.equal(titleFor(g), 'missed'); assert.equal(scolded(g.stats), 0);
});
test('พุ่งไว +260 พุ่งช้า +200', () => {
  const g = sit(2); assert.equal(g.score, 260); assert.equal(g.karma, 98);
  const h = createGame(seeded(2)); until(h, () => h.offer); run(h, 1); h.score = 0; h.karma = 100; h.dash(); assert.equal(h.score, 200); assert.equal(h.karma, 98);
});
test('นั่งต่อหนึ่งวิ +15 -2 แต่แกล้งหลับ Karma ไม่ลด', () => {
  const g = sit(2); run(g, 1.02); assert.equal(g.score, 275); assert.equal(g.karma, 96);
  const h = createGame(() => 0.9); until(h, () => h.offer); h.dash(); h.sleep(true); run(h, 1.02); assert.equal(h.score, 275); assert.equal(h.karma, 98);
});
test('ลุกให้ทัน +180 +20 และคอมโบ', () => {
  const g = sit(2); g.karma = 50; g.score = 0; visit(g, true); g.yieldSeat();
  assert.equal(g.score, 180); assert.equal(g.karma, 70); assert.equal(g.seat, null); assert.equal(g.stats.yields, 1);
  until(g, () => g.offer); g.dash(); g.score = 0; visit(g, true); g.yieldSeat(); assert.equal(g.score, 225); assert.equal(g.combo, 2);
});
test('ไม่ลุก -150 -25, ลุกให้ตัวลวง -60 -5, ตัวลวงเดินไปเองไม่โดนอะไร', () => {
  const g = sit(2); visit(g, true); const ev = run(g, 1.01).find(e => e.key === 'noYield'); assert.deepEqual([ev.score, ev.karma], [-150, -25]); assert.notEqual(g.seat, null);
  const h = sit(2); visit(h, false); h.yieldSeat(); assert.equal(h.score, 200); assert.equal(h.karma, 93); assert.equal(h.seat, null);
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
  assert.equal(g.over, true); assert.equal(g.kicked, true); assert.equal(g.karma, 0); assert.equal(titleFor(g), 'kicked'); assert.ok(g.time < 20);
});
test('นั่งแช่ไม่ลุกให้ใครเลย ส่วนใหญ่โดนเชิญลงก่อนครบเวลา', () => {
  let out = 0; for (let s = 1; s <= 300; s++) { const g = createGame(seeded(s * 31)); while (!g.over) { if (g.offer && !g.offer.decoy) g.dash(); g.tick(1 / 60); } out += g.kicked; }
  assert.ok(out / 300 > 0.8, `โดนลง ${out}/300`);
});
test('คนเล่นเป็นรอดเกือบทุกรอบ และได้คะแนนมากกว่ายืนเฉยๆ', () => {
  let ok = 0, sum = 0; const n = 200;
  for (let s = 1; s <= n; s++) {
    const rng = seeded(s * 77), g = createGame(rng);
    while (!g.over) { if (g.offer && !g.offer.decoy && g.offer.t > 0.55) g.dash(); if (g.visit?.real && g.visit.t > 0.7) g.yieldSeat(); if (g.station === g.dest) g.getOff(); g.tick(1 / 60); }
    ok += !g.kicked; sum += g.score;
  }
  assert.ok(ok / n > 0.95, `รอด ${ok}/${n}`); assert.ok(sum / n > 4000, `เฉลี่ย ${sum / n}`);
});
test('กดรัวทุกปุ่มไม่คุ้ม', () => {
  let sum = 0; for (let s = 1; s <= 50; s++) { const g = createGame(seeded(s)); let i = 0; while (!g.over) { if (++i % 8 === 0) { g.dash(); g.yieldSeat(); } g.tick(1 / 60); } sum += g.score; }
  assert.ok(sum / 50 < 1700, `เฉลี่ย ${sum / 50}`);
});
test('มีคำแซวครบทุกเหตุการณ์ และฉายาครบ', () => {
  const key = { noYield: 'noYield', caught: 'fakeSleepCaught', decoySeat: 'badSeatGrab', yield: 'yieldSuccess' };
  for (const k of Object.keys(POINTS)) assert.ok(LINES[key[k] ?? k].length); assert.equal(Object.keys(TITLES).length, 8); for (const k of Object.keys(TITLES)) assert.ok(MASTER[k].length >= 2);
});
test('ลงถูกสถานี +500, ลงผิดจบแบบหลงทาง, ไม่ลงคือเลยป้าย, ลงได้ทั้งที่นั่งอยู่', () => {
  const g = createGame(seeded(2), 3); g.getOff(); assert.equal(g.over, false);
  until(g, () => g.station === 3); g.score = 0; g.seat = 1; g.getOff(); assert.deepEqual([g.score, g.over, g.missed, g.wrong], [500, true, false, false]);
  const h = createGame(seeded(4), 5); until(h, () => h.doorsOpen); h.getOff(); assert.equal(h.wrong, true); assert.equal(titleFor(h), 'wrong');
  const k = createGame(seeded(4), 3); run(k, 121); assert.equal(titleFor(k), 'missed'); assert.ok(k.time > 60 && k.time < 68);
});
test('ปลายทางสุ่มสถานีที่ 4-6', () => {
  const seen = new Set(Array.from({ length: 100 }, () => createGame().dest)); assert.deepEqual([...seen].sort(), [3, 4, 5]); assert.ok(Math.max(...seen) < STATIONS.length - 1);
});
test('ยืนนานเกิน 10 วิ เมื่อย -40 นั่งแล้วหาย / ลุกเองก่อนเบาะอุ่นโดนริบแต้ม', () => {
  const g = createGame(seeded(6)), ev = run(g, 13).filter(e => e.type === 'points').map(e => e.key); assert.deepEqual(ev, ['calm', 'calm', 'calm', 'calm', 'calm', 'tired']);
  const h = sit(2); h.yieldSeat(); assert.equal(h.score, 0);
});

test('แย่งขึ้นรถ: รัวไวได้นั่ง ช้าได้ยืน กดก่อนประตูเปิดเสียจังหวะ', () => {
  const play = (perSec, early) => { const r = createRush(); let next = BOARD.run + 0.1; for (let t = 0; t < 20 && !r.rank; t += 1 / 60) { r.tick(1 / 60); if (early && t > 0.5) { early = false; assert.equal(r.tap(), 'bump'); } if (perSec && r.t > next) { next += 1 / perSec; r.tap(); } } return r.rank; };
  assert.equal(RUSH_PASS, 24); assert.equal(rankFor(0), 13); for (let r = 1; r <= 5; r++) { assert.equal(rankFor(tapsFor(r)), r); if (r > 1) assert.equal(rankFor(tapsFor(r) - 1), r + 1); }
  assert.equal(play(8), 1); assert.ok(gotSeat(play(5.5))); assert.ok(play(8) < play(5.5)); assert.ok(!gotSeat(play(4))); assert.equal(play(0), 13); assert.ok(play(5.5, true) > play(5.5));
  const g = createGame(seeded(1)); g.tick(0); g.rush(1); assert.notEqual(g.seat, null); assert.equal(g.seats[g.seat].by, 'me'); assert.equal(g.score, 500); g.rush(1); assert.equal(g.score, 500);
  const h = createGame(seeded(1)); h.rush(9); assert.equal(h.seat, null); assert.equal(h.score, 0);
});

test('ตัวป่วน: เตือนทันได้แต้ม ปล่อยผ่านเสียแต้ม เตือนตอนไม่มีใครป่วนไม่มีผล', () => {
  const g = createGame(seeded(5)); g.warn(); assert.equal(g.score, 0); until(g, () => g.prank); run(g, 1); const before = g.score, k = g.karma = 50; g.warn(); assert.equal(g.score, before + 150); assert.equal(g.karma, k + 10); g.warn(); assert.equal(g.stats.warns, 1); run(g, 3); assert.equal(g.prank, null);
  const h = createGame(seeded(5)); until(h, () => h.prank); const ev = run(h, 6.2).filter(e => e.key === 'noWarn'); assert.equal(ev.length, 1);
});

test('เบาะแดง: ไม่ลุกโดนหนักกว่า และคนที่มาทวงเป็นคนท้องคนพิการ', () => {
  const g = createGame(seeded(8)); g.rush(1); g.seats[g.seat] = { by: 'rider', who: 0 }; g.seat = RED_SEATS[0]; g.seats[g.seat] = { by: 'me' };
  until(g, () => g.visit?.real); assert.ok(RED_GROUP.includes(g.visit.who)); g.karma = 100; const ev = run(g, 5).filter(e => e.key === 'redSeat' || e.key === 'noYield'); assert.deepEqual(ev.map(e => [e.key, e.score]), [['redSeat', -300]]);
});
test('เตือนตอนนั่งอยู่ต้องลุกไป เบาะโดนคนอื่นนั่งแทน', () => {
  const g = sit(5); until(g, () => g.prank && g.prank.t > 0.7); if (g.seat === null) { until(g, () => g.offer); g.dash(); }
  const seat = g.seat; assert.notEqual(seat, null); g.warn(); assert.equal(g.seat, null); assert.equal(g.seats[seat].by, 'rider'); assert.equal(g.stats.warns, 1);
});
test('เกณฑ์รัวสุ่มได้: กดครบตามตัวเลขของตานั้นถึงได้นั่ง', () => {
  for (const total of [33, 36, 39]) { assert.equal(rankFor(total - 12, total), 5); assert.equal(rankFor(total - 15, total), 6); }
});
