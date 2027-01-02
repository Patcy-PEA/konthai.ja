import test from 'node:test';
import assert from 'node:assert/strict';
import { cleared, createGame, scolded, titleFor, TOTAL_TIME } from '../apps/seat-war/src/game/engine.ts';
import { BOARD, createQueue, gotSeat, inZone, planCuts } from '../apps/seat-war/src/game/queue.ts';
import { RED_GROUP, RED_SEATS, LINES, MASTER, DECOY_EXTRA, destFor, hurryFor, targetFor, eventsFor, POINTS, STATIONS, STORIES, TITLES } from '../apps/seat-war/src/data/gameData.ts';

const seeded = (s = 1) => () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6D2B79F5 | 0) >>> 0) / 2 ** 32;
const run = (g, sec) => { for (let t = 0; t < sec && !g.over; t += 1 / 60) g.tick(1 / 60); return g.drain(); };
const until = (g, ok, max = 120) => { for (let t = 0; t < max && !ok() && !g.over; t += 1 / 60) g.tick(1 / 60); assert.ok(ok()); };
const sit = seed => { const g = createGame(seeded(seed)); until(g, () => g.offer); g.dash(); return g; };
const visit = (g, real) => { g.visit = { real, who: 0, t: 0, ttl: 1, say: 0 }; g.drain(); };

test('ปลายทางสถานีที่ 6 ผ่านครบหกสถานี แล้วจบเองถ้าไม่ลง', () => {
  assert.equal(STATIONS.length, 10); assert.equal(TOTAL_TIME, 240);
  const g = createGame(seeded(3), 5), ev = run(g, 151);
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
  const k = createGame(seeded(4), 3); run(k, 151); assert.equal(titleFor(k), 'missed'); assert.ok(k.time > 72 && k.time < 80);
});
test('ด่าน: 1-3 นั่ง 6 สถานี 4-5 นั่ง 9 ถึงสุดสาย และไวขึ้น', () => {
  assert.deepEqual(Array.from({ length: 5 }, (_, i) => destFor(i + 1) + 1), [7, 7, 7, 9, 9]); assert.ok(destFor(5, 0.99) < STATIONS.length); assert.ok(hurryFor(5) < hurryFor(1) && hurryFor(5) > 0.75);
  assert.equal(cleared('king', 2700, targetFor(3)), true); assert.equal(cleared('king', 2699, targetFor(3)), false); assert.equal(cleared('missed', 9999, 100), false);
  const g = createGame(seeded(4), 7); run(g, 210); assert.equal(g.missed || g.kicked, true); const h = createGame(seeded(4), 7); until(h, () => { h.karma = 100; return h.station === 7; }, 210); h.getOff(); assert.equal(h.wrong, false);
});
test('เหตุช่วงหลัง: สถานีที่ 4 เป็นต้นไปสลับกับตัวป่วน ชานมมาก่อน ช่วยทัน +100 ไม่ช่วยหรือทำไม่ทัน -100', () => {
  const ride = act => { const g = createGame(seeded(3), 7), pts = [], kinds = [], at = [], pranks = []; while (!g.over) { g.karma = 100; g.tick(1 / 60); if (g.help) act(g); for (const e of g.drain()) { if (e.type === 'help') { kinds.push(e.kind); at.push(g.station); } if (e.type === 'prank') pranks.push(g.station); if (e.type === 'points' && /tea|call/i.test(e.key)) pts.push(e.score); } } return { pts, kinds, at, pranks }; };
  const good = ride(g => { if (g.help.state === 'ask') g.goHelp(); else if (g.help.state === 'busy') { const t = g.time; g.tick(1); assert.equal(g.time, t); g.helped(true); g.helped(true); } });
  assert.deepEqual(good.at, [3, 5]); assert.deepEqual(good.pranks, [0, 1, 2, 4, 6]); assert.equal(good.kinds[0], 'tea'); assert.ok(['broken', 'fight'].includes(good.kinds[1])); assert.deepEqual(good.pts, [100, 100]);
  assert.deepEqual(ride(() => {}).pts, [-100, -100]); assert.deepEqual(ride(g => { g.goHelp(); g.helped(false); }).pts, [-100, -100]);
});
test('ยืนนานเกิน 10 วิ เมื่อย -40 นั่งแล้วหาย / ลุกเองก่อนเบาะอุ่นโดนริบแต้ม', () => {
  const g = createGame(seeded(6)), ev = run(g, 13).filter(e => e.type === 'points').map(e => e.key); assert.deepEqual(ev, ['calm', 'calm', 'calm', 'calm', 'calm', 'tired']);
  const h = sit(2); h.yieldSeat(); assert.equal(h.score, 0);
});

test('ต่อแถว: กั้นทันรักษาคิวไว้ได้ ไม่กั้นโดนแซงจนได้ยืน กดมั่วไม่ช่วย', () => {
  const play = (seed, bot) => { const q = createQueue({ crew: 6, first: 3, rng: seeded(seed) }), ev = []; while (q.t < 0.1) { bot(q); ev.push(...q.tick(1 / 60)); } return { q, ev }; };
  const good = q => { const c = q.cuts.find(c => inZone(c, q.t)); if (c) q.tap(c.side); }, mash = q => q.tap(Math.floor(q.t * 5) % 2 ? 1 : -1);
  for (let seed = 1; seed <= 30; seed++) {
    const { q, ev } = play(seed, good); assert.equal(q.rank, 3); assert.ok(q.blocks >= 9); assert.equal(q.live, false); assert.equal(q.tap(1), null);
    assert.ok(!gotSeat(play(seed, () => {}).q.rank)); assert.ok(!gotSeat(play(seed, mash).q.rank), `mash ${seed}`);
  }
  const q = createQueue({ from: BOARD.clip, crew: 6, first: 3 }); assert.equal(q.tap(1), null); q.skip(); assert.equal(q.t, BOARD.ready); assert.equal(q.tap(1).type, 'whiff'); assert.equal(q.tap(-1), null);
});
test('ต่อแถว: ลำดับคนแซงสุ่มใหม่ทุกตา', () => {
  assert.notDeepEqual(planCuts(seeded(1)).map(c => c.side), planCuts(seeded(9)).map(c => c.side));
});
test('ขึ้นรถ: คิวต้นๆ ได้นั่งกับแต้มครั้งเดียว คิวท้ายได้ยืน', () => {
  const g = createGame(seeded(1)); g.tick(0); g.rush(1); assert.notEqual(g.seat, null); assert.equal(g.seats[g.seat].by, 'me'); assert.equal(g.score, 750); g.rush(1); assert.equal(g.score, 750);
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

test('ด่านหลังๆ มีคนเดินมาบังเบาะ ต้องขอทางก่อนถึงจะพุ่งได้', () => {
  const g = createGame(() => 0.1); g.time = 24 + 9; g.tick(0); g.drain(); until(g, () => g.offer);
  assert.equal(g.offer.blocked, true); assert.ok(g.offer.ttl <= 2.3);
  g.dash(); assert.equal(g.seat, null); assert.equal(g.offer.blocked, false); assert.ok(g.drain().some(e => e.type === 'note' && e.key === 'excused'));
  run(g, 0.5); g.offer.decoy = null; g.dash(); assert.notEqual(g.seat, null);
});

test('สถานีแรกไม่มีคนบัง', () => { const g = createGame(() => 0); until(g, () => g.offer); assert.equal(g.offer.blocked, false); });

test('เวลามินิเกมช่วยเหลือ เริ่ม 3.5 วิ แล้วสั้นลง', () => {
  const limits = [], g = createGame(seeded(3), 7); while (!g.over) { g.karma = 100; g.tick(1 / 60); if (g.help?.state === 'ask' && g.help.t > 1) { limits.push(g.help.limit); g.goHelp(); g.helped(true); } }
  assert.deepEqual(limits, [3.5, 3]);
});

test('เวลาพุ่งนั่งไม่เกิน 2.3 วิทุกสถานี', () => { assert.ok(STATIONS.every(s => s.seatTime <= 2.3)); });

// อีเว้นระหว่างทาง: เปิดด้วยตัวเลือกที่สี่ของ createGame
const ride = (kind, seated) => { const g = createGame(seeded(4), 7, 1, true); g.time = 24 + 8; g.tick(0); if (seated) { g.rush(1); g.seat = 1; g.seats[1] = { by: 'me' }; } g.event = { kind, t: 0, done: false }; g.drain(); return g; };
const keys = ev => ev.filter(e => e.type === 'points').map(e => e.key);

test('รถเบรก: จับราวค้างไว้ถึงจะไม่เซ', () => {
  const a = ride('brake'); a.hold(true); assert.ok(keys(run(a, 3)).includes('gripped'));
  const b = ride('brake'); b.hold(true); run(b, 1); b.hold(false); assert.ok(keys(run(b, 2)).includes('fell'));
});
test('ฝากถือของ: รับได้แต้ม แต่พุ่งนั่งมีเวลาน้อยลง', () => {
  const g = ride('bag'); run(g, 0.6); g.choose(true); assert.ok(keys(g.drain()).includes('carry')); g.offer = null; until(g, () => g.offer); assert.ok(g.offer.ttl < STATIONS[1].seatTime);
  const n = ride('bag'), s = n.score; run(n, 0.6); n.choose(false); assert.equal(n.event.done, true); assert.equal(keys(n.drain()).includes('carry'), false);
});
test('แม่โทรมา: รับได้ Karma แต่พุ่งนั่งไม่ได้ชั่วครู่', () => {
  const g = ride('call'); run(g, 0.6); g.choose(true); g.offer = { seat: 0, decoy: null, rival: 7, t: 0, ttl: 3, blocked: false }; g.dash(); assert.equal(g.seat, null);
  const n = ride('call'); assert.ok(keys(run(n, 4)).includes('callNo'));
});
test('เด็กเตะเบาะ: ลุกหรือทน', () => {
  const up = ride('kid', true); run(up, 0.6); up.choose(true); assert.equal(up.seat, null); assert.ok(keys(up.drain()).includes('kidUp'));
  const stay = ride('kid', true); run(stay, 0.6); stay.choose(false); assert.equal(stay.seat, 1); assert.ok(keys(stay.drain()).includes('kidStay'));
});
test('ถึงปลายทางกดลงได้เลย ไม่มีคนขวาง', () => {
  const g = createGame(seeded(4), 3, 1, true); until(g, () => { g.karma = 100; return g.doorsOpen && g.station === 3; });
  g.getOff(); assert.equal(g.over, true); assert.equal(g.wrong, false);
});
test('ตลอดเที่ยวได้เจออีเว้นหลายแบบ ไม่ชนกับตัวป่วนและเหตุ', () => {
  const g = createGame(seeded(9), 7, 1, true), seen = new Set(); while (!g.over) { g.karma = 100; g.tick(1 / 30); if (g.event && !g.event.done) { seen.add(g.event.kind); assert.ok(!g.prank && !g.help); } } assert.ok(seen.size >= 3, [...seen].join());
});
test('จับราวครั้งก่อนไม่ค้างไปถึงเบรกครั้งหน้า แม้ไม่ได้ส่งสัญญาณปล่อยนิ้ว', () => {
  const g = ride('brake'); g.hold(true); run(g, 3); g.event = { kind: 'brake', t: 0, done: false }; assert.ok(keys(run(g, 3)).includes('fell'));
});
test('คุยสายอยู่: บอกหน้าจอว่าพุ่งไม่ได้ แล้วหายเองใน 5 วิ', () => {
  const g = ride('call'); run(g, 0.6); g.choose(true); assert.ok(g.busy > 4.9); run(g, 4.8); g.offer = { seat: 0, decoy: null, rival: 7, t: 0, ttl: 3, blocked: false }; g.dash(); assert.equal(g.seat, null); run(g, 0.4); assert.ok(g.busy <= 0);
});
test('อีเว้นโผล่สถานีเว้นสถานี', () => {
  const at = [], g = createGame(seeded(9), 7, 1, true); while (!g.over) { g.karma = 100; g.tick(1 / 30); if (g.event && !g.event.done && at.at(-1) !== g.station) at.push(g.station); } assert.ok(at.length > 0 && at.every(s => s % 2 === 1), at.join());
});
test('อีเว้นครั้งแรก (สอน): เวลาหยุดรอจนกว่าจะตอบ', () => {
  const g = ride('bag'); g.event.teach = true; run(g, 30); const t = g.time; run(g, 5); assert.equal(g.time, t); assert.equal(g.event.done, false); g.choose(true); assert.equal(g.event.done, true); run(g, 1); assert.ok(g.time > t);
  const b = ride('brake'); b.event.teach = true; run(b, 10); assert.equal(b.event.done, false); b.hold(true); assert.ok(keys(run(b, 2)).includes('gripped'));
});
test('ป้ายอีเว้นขึ้นอยู่ เกมหยุดรอ เบาะไม่หายระหว่างอ่าน', () => {
  const g = ride('bag'); g.offer = { seat: 0, decoy: null, rival: 7, t: 0, ttl: 2, blocked: false }; const t = g.time; run(g, 3); assert.equal(g.time, t); assert.equal(g.offer.t, 0); run(g, 1); assert.equal(g.event.done, true); assert.ok(g.time > t);
});
test('รถเบรกตอนนั่งอยู่ไม่โดนอะไร', () => {
  const g = ride('brake', true); const ev = run(g, 0.1); assert.equal(g.event.done, true); assert.ok(!keys(ev).includes('fell') && !keys(ev).includes('gripped'));
});
test('ภารกิจมีครบ: เพื่อน ทำฟัน กินข้าว คอนเสิร์ต ช้อปปิ้ง และมีตอนจบทุกแบบ', () => {
  for (const w of ['เพื่อน', 'ทำฟัน', 'กินข้าว', 'คอนเสิร์ต', 'ช้อปปิ้ง']) assert.ok(STORIES.some(s => s.title.includes(w)), w);
  for (const s of STORIES) assert.ok(s.win && s.missed && s.wrong && s.kicked && /^\d\d:\d\d$/.test(s.clock), s.title);
});
const endless = seed => createGame(seeded(seed), 5, 1, false, true);
const ride8 = (g, stops) => { let t = 0; while (g.stops < stops && !g.over && t++ < 60000) { g.karma = 100; g.tick(1 / 30); } };
test('∞: รถวนไปเรื่อยๆ ไม่มีเลยป้าย ไม่มีปลายทาง', () => {
  const g = endless(3); ride8(g, 19); assert.equal(g.over, false); assert.equal(g.stops, 19); assert.equal(g.station, 19 % STATIONS.length); assert.ok(g.time > STATIONS.length * 24); assert.equal(g.missed, false);
});
test('∞: ลงตรงตั๋วได้แต้มแล้วรับตั๋วใบใหม่ เกมไม่จบ', () => {
  const g = endless(3), first = g.dest; assert.ok(first >= 2 && first <= 4);
  ride8(g, first); assert.equal(g.doorsOpen, true); const s = g.score; g.drain(); g.getOff();
  assert.equal(g.over, false); assert.equal(g.tickets, 1); assert.ok(g.score > s); assert.ok(g.dest >= first + 2 && g.dest <= first + 4);
  assert.ok(g.drain().some(e => e.type === 'ticket' && !e.missed));
});
test('∞: ป้ายที่ไม่ตรงตั๋วกดลงไม่มีผล เลยป้ายโดนหักแล้วได้ตั๋วใหม่ กดจบเองได้', () => {
  const g = endless(3), first = g.dest; ride8(g, 1); g.karma = 80; g.drain(); g.getOff(); g.getOff(); assert.equal(g.over, false); assert.equal(g.tickets, 0); assert.equal(g.dest, first);
  assert.equal(g.drain().filter(e => e.type === 'points' && e.key === 'wrongStop').length, 1); assert.equal(g.karma, 70);
  ride8(g, first); g.karma = 100; g.drain(); for (let i = 0; i < 30 * 9 && g.dest === first; i++) g.tick(1 / 30);
  const ev = g.drain(); assert.ok(ev.some(e => e.type === 'points' && e.key === 'overshoot')); assert.ok(ev.some(e => e.type === 'ticket' && e.missed)); assert.equal(g.over, false); assert.ok(g.dest > first);
  g.stop(); assert.equal(g.over, true); assert.equal(g.wrong, false); assert.equal(g.missed, false);
});
test('∞: ยิ่งนั่งนาน เบาะว่างยิ่งอยู่ไม่นาน', () => {
  const ttl = stops => { const g = endless(5); ride8(g, stops); let n = 0; while (!g.offer && n++ < 3000) { g.karma = 100; g.tick(1 / 30); } return g.offer.ttl - (g.offer.blocked ? 0.8 : 0); };
  assert.ok(ttl(20) < ttl(7));
});
const act = (kind, seated) => { const g = ride(kind, seated); run(g, 0.5); return g; };
test('หลับพิงไหล่: กดค้างพอดีแล้วปล่อย = ผ่าน นานไป = เขาตื่น แตะสั้นไปลองใหม่ได้', () => {
  const a = act('lean', true); a.hold(true); run(a, 0.6); a.hold(false); assert.ok(keys(a.drain()).includes('leanOk'));
  const b = act('lean', true); b.hold(true); assert.ok(keys(run(b, 1.4)).includes('leanWoke'));
  const c = act('lean', true); c.hold(true); run(c, 0.1); c.hold(false); assert.equal(c.event.done, false); c.choose(true); assert.equal(c.event.done, false);
});
test('ของหล่น: แตะทีเดียวได้คืน ปล่อยไว้ไม่โดนหัก', () => {
  const a = act('drop'); a.hold(true); assert.ok(keys(a.drain()).includes('returned')); assert.equal(a.event.done, true);
  const b = act('drop'); const ev = run(b, 4); assert.equal(b.event.done, true); assert.ok(!keys(ev).includes('returned'));
});
test('กั้นประตู: ต้องกดค้างครบ ได้ Karma แต่เสียแต้ม กดปล่อยไปไม่โดนอะไร', () => {
  const a = act('door'); a.hold(true); run(a, 0.3); a.hold(false); assert.equal(a.event.done, false); a.hold(true); assert.ok(keys(run(a, 1)).includes('doorHeld'));
  const b = act('door'); const s = b.score; b.choose(false); assert.equal(b.event.done, true); assert.equal(b.score, s);
});
test('อีเว้นใหม่ค่อยๆ มา: ของหล่นด่าน 3 ประตูด่าน 4 ∞ ครบ', () => {
  assert.ok(eventsFor(1).includes('lean') && !eventsFor(2).includes('drop') && eventsFor(3).includes('drop') && !eventsFor(3).includes('door') && eventsFor(4).includes('door'));
  assert.equal(eventsFor(Infinity).length, 7);
});
test('แกล้งหลับรอดคนที่ควรลุกให้ ได้ +100 Karma ไม่ลด', () => {
  const g = createGame(() => 0.99); until(g, () => g.offer); g.offer.decoy = null; g.dash(); g.visit = { real: true, who: 0, t: 0, ttl: 0.5, say: 0 }; g.sleep(true); g.drain();
  const ev = run(g, 0.6).find(e => e.key === 'sleptThrough' || e.key === 'caught');
  assert.equal(ev.key, 'sleptThrough'); assert.deepEqual([ev.score, ev.karma], [100, 0]);
});
test('กดพุ่งตอนไม่มีเบาะ ปุ่มล็อก 1 วิ', () => {
  const g = createGame(seeded(4)); g.dash(); run(g, 0.8); g.offer = { seat: 0, decoy: null, rival: 7, t: 0, ttl: 3, blocked: false };
  g.dash(); assert.equal(g.seat, null); run(g, 0.3); g.dash(); assert.notEqual(g.seat, null);
});
test('ปลายทางสุ่มต่อรอบ ด่าน 1-3 ลง H6-H8 ด่าน 4-5 ลง H8-H10', () => {
  const span = level => [...new Set([0, 0.4, 0.99].map(r => destFor(level, r)))];
  assert.deepEqual(span(1), [5, 6, 7]); assert.deepEqual(span(3), [5, 6, 7]); assert.deepEqual(span(4), [7, 8, 9]);
});
test('ด่าน 2 ขึ้นไปเจอเบาะของจองได้ตั้งแต่ป้ายแรก', () => {
  const offer = fool => { const g = createGame(() => 0.1, 6, 1, false, false, [], fool); until(g, () => g.offer); return g.offer.decoy; };
  assert.equal(offer(0), null); assert.notEqual(offer(DECOY_EXTRA), null);
});
