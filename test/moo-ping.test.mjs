import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, heatOf, complete, BANNER } from '../apps/moo-ping/src/game/engine.ts';
import { COOK, WARN, STAGES, PRICE, TRAY, LINES, TITLES, BRIEFS, RULES, titleFor, GOAL } from '../apps/moo-ping/src/data/gameData.ts';

const seeded = (s = 1) => () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6D2B79F5 | 0) >>> 0) / 2 ** 32;
const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) g.tick(1 / 60); };
const seeds = Array.from({ length: 40 }, (_, i) => i + 1);
/** เกมที่ผ่านแบนเนอร์แล้ว ลูกค้ายืนรอครบ */
const open = (stage = 0, seed = 3) => { const g = createGame(seeded(seed), { stage }); run(g, BANNER + 0.02); g.cards.forEach(c => { c.walk = 0; }); g.drain(); return g; };
const stick = (kind = 'lean', heat = 'good', split = true) => { const c = COOK[split ? kind : 'plain'], t = { raw: c.raw * 0.7, good: c.raw + 1, warn: c.raw + c.gold + 1, burnt: c.raw + c.gold + WARN + 1 }[heat]; return { id: Math.random(), kind, t, raw: c.raw, gold: c.gold }; };
/** จัดออเดอร์ให้การ์ดที่เลือกอยู่ */
const order = (g, o) => { const c = g.cards[g.sel]; Object.assign(c, { rider: false, got: [], need: { lean: o.lean ?? 0, fat: o.fat ?? 0 }, want: { rice: o.rice ?? 0, jaew: !!o.jaew, sauce: !!o.sauce }, bag: { rice: 0, jaew: false, sauce: false } }); return c; };
const last = (events, type) => events.filter(e => e.type === type).at(-1);

test('ความสุกเกจเดียว: ดิบ สุกทอง เตือน ไหม้ ตามเวลาที่กำหนด', () => {
  assert.deepEqual([COOK.plain.gold, COOK.fat.gold, COOK.lean.gold, WARN], [4.5, 3.8, 5.2, 2.2]);
  assert.ok(COOK.fat.raw < COOK.lean.raw);
  // ลูกค้าขอ: วางแล้วรอราว 4 วิก็เรืองแสง ไม่ว่าจะไม้ไหน
  for (const c of [COOK.lean, COOK.fat]) assert.ok(Math.abs(c.raw - 4) <= 0.4 + 1e-9, `รอ ${c.raw} วิ`);
  const g = open(0); g.place(); const s = g.slots[0];
  run(g, COOK.plain.raw - 0.1); assert.equal(heatOf(s), 'raw');
  run(g, 0.2); assert.equal(heatOf(s), 'good'); assert.ok(last(g.drain(), 'ready'));
  run(g, COOK.plain.gold); assert.equal(heatOf(s), 'warn'); assert.ok(last(g.drain(), 'warn'));
  run(g, WARN); assert.equal(heatOf(s), 'burnt'); assert.ok(last(g.drain(), 'burn'));
});

test('5 ด่าน ด่านละ 60-110 วิ ของใหม่ทีละอย่าง', () => {
  assert.equal(STAGES.length, 5);
  assert.ok(STAGES.every(s => s.time >= 60 && s.time <= 110));
  assert.deepEqual(STAGES.map(s => [s.slots, s.fat, s.jaew, s.sauce, !!s.cut, s.rider]), [
    [4, false, false, false, true, false], [6, true, true, false, true, false], [6, true, true, false, true, false], [6, true, true, true, true, false], [6, true, true, true, true, true],
  ]);
  for (const s of seeds) for (const c of open(0, s).cards) assert.ok(c.need.lean > 0 && !c.need.fat && !c.want.jaew && !c.want.sauce);
  STAGES.forEach((_, i) => assert.equal(open(i).slots.length, STAGES[i].slots));
  assert.ok(open(4).cards.some(c => c.rider)); assert.ok(!open(3).cards.some(c => c.rider));
  assert.equal(BRIEFS.length, 5); assert.ok(BRIEFS.every(b => b.length === 3)); assert.ok(RULES.length >= 3);
});

test('แตะถาดหรือช่องว่าง = วางหมู เตาเต็มวางไม่ได้ ด่านแรกไม่มีหมูมัน', () => {
  const a = open(0); a.place('fat'); assert.equal(a.slots[0].kind, 'lean');
  const g = open(1); g.place('fat'); assert.equal(g.slots[0].kind, 'fat'); assert.equal(g.kind, 'fat');
  g.tap(3); assert.equal(g.slots[3].kind, 'fat', 'ช่องว่างใช้ถาดที่เลือกล่าสุด');
  for (let i = 0; i < 8; i++) g.place('lean'); assert.ok(g.slots.every(Boolean)); assert.equal(last(g.drain(), 'deny').why, 'full');
});

test('แตะไม้สุก = เข้าออเดอร์ที่ต้องการ ไม่มีใครต้องการหรือเต็มแล้วพักถาด', () => {
  const g = open(1); order(g, { lean: 1, rice: 1 }); g.cards.slice(1).forEach(c => { c.need = { lean: 0, fat: 0 }; });
  g.slots[0] = stick('lean'); g.slots[1] = stick('lean'); g.slots[2] = stick('fat');
  g.tap(0); assert.equal(g.cards[g.sel].got.length, 1); assert.equal(g.slots[0], null);
  g.tap(1); g.tap(2); assert.equal(g.tray.length, 2);
  g.tray = Array.from({ length: TRAY }, () => stick('lean')); g.slots[0] = stick('lean'); g.tap(0); assert.ok(g.slots[0], 'ถาดเต็มไม้ยังอยู่บนเตา'); assert.equal(last(g.drain(), 'deny').why, 'tray');
});

test('ช่วงสั่นควันดำยังคีบทัน', () => {
  const g = open(0); order(g, { lean: 2 }); g.slots[0] = stick('lean', 'warn', false); g.tap(0); assert.equal(g.cards[g.sel].got.length, 1);
});

test('ไม้ดิบจัดแตะไม่ติด ดิบครึ่งๆ คีบได้แต่โดนแซวตอนเสิร์ฟ', () => {
  const g = open(0); order(g, { lean: 1 }); g.place(); g.tap(0); assert.ok(g.slots[0]); assert.equal(last(g.drain(), 'deny').why, 'tooraw');
  g.slots[0] = stick('lean', 'raw', false); g.tap(0); g.send(0); assert.deepEqual(last(g.drain(), 'serve').faults, ['raw']);
});

test('ไม้ไหม้แตะทีเดียวลงถัง ไม่หักเงิน', () => {
  const g = open(0); g.stats.score = 50; g.slots[1] = stick('lean', 'burnt', false); g.tap(1); assert.deepEqual([g.slots[1], g.stats.score, g.stats.binned], [null, 50, 1]); assert.ok(last(g.drain(), 'bin').burnt);
});

test('กดชิปล่วงหน้าได้ ครบแล้วกดเสิร์ฟ ได้เงิน ทิป คอมโบ', () => {
  const g = open(3); order(g, { lean: 1, fat: 1, rice: 2, jaew: true, sauce: true }); g.fuse = 50;
  for (const k of ['rice', 'rice', 'jaew', 'sauce']) g.chip(k);
  g.slots[0] = stick('lean'); g.slots[1] = stick('fat'); g.tap(0); assert.ok(!last(g.drain(), 'serve')); g.tap(1); g.send();
  const e = last(g.drain(), 'serve'); assert.deepEqual([e.faults, e.money, e.combo, e.soaked], [[], 2 * PRICE.stick + 2 * PRICE.rice + PRICE.tip, 1, true]); assert.ok(g.fuse < 50);
  assert.equal(g.cards[g.sel].got.length, 0);
});

test('ปุ่มส่ง: หมูยังไม่ครบส่งไม่ได้ ส่งทั้งที่ลืมของโดนแซว ใส่เกินก็โดน', () => {
  const g = open(3); order(g, { lean: 1, rice: 1, jaew: true, sauce: true }); g.send(); assert.equal(last(g.drain(), 'deny').why, 'short');
  g.slots[0] = stick('lean'); g.tap(0); assert.ok(!last(g.drain(), 'serve')); g.send(); assert.deepEqual(last(g.drain(), 'serve').faults, ['noRice', 'noJaew', 'noSauce']);
  order(g, { lean: 1 }); g.chip('jaew'); g.slots[0] = stick('lean'); g.tap(0); g.send(); assert.deepEqual(last(g.drain(), 'serve').faults, ['extra']);
});

test('ปิดชิปก่อนด่านปลดล็อกกดไม่ติด', () => {
  const g = open(0); order(g, { lean: 1 }); g.chip('jaew'); g.chip('sauce'); assert.deepEqual(g.cards[g.sel].bag, { rice: 0, jaew: false, sauce: false });
});

test('หมดเวลาด่าน สรุปผลแล้วกดไปต่อ คั่นแบนเนอร์ 2 วิ เตาเริ่มใหม่ ครบ 5 ด่านจบ', () => {
  assert.equal(BANNER, 2);
  const g = open(0); g.stats.score = GOAL; g.left = 0.01; g.place(); g.tick(0.02); assert.equal(g.phase, 'clear'); g.next(); assert.deepEqual([g.stage, g.phase, g.slots.length], [1, 'banner', 6]);
  assert.ok(g.slots.every(s => !s) && !g.tray.length, "ด่านใหม่เริ่มเตาเปล่า"); run(g, 2.1); assert.equal(g.phase, "play");
  const z = open(4); z.stats.score = GOAL; z.left = 0.01; z.tick(0.02); assert.equal(z.phase, 'done'); assert.ok(last(z.drain(), 'end')); assert.equal(z.final().stage, 5);
});

test('ป้าแซงมีคูลดาวน์ และไม่โผล่ตอนไม้สั่นเกิน 2 ไม้', () => {
  const g = open(2); g.nextCut = 0; const hold = () => [0, 1, 2].forEach(i => { g.slots[i] = stick('lean', 'warn'); g.slots[i].t = g.slots[i].raw + g.slots[i].gold + 0.1; });
  for (let i = 0; i < 60; i++) { hold(); g.tick(1 / 60); } assert.equal(g.cutter, null, 'สามไม้สั่น ป้ารอก่อน');
  g.slots[2] = null; g.tick(1 / 60); assert.ok(g.cutter, 'เหลือสองไม้ป้ามาได้');
  g.shooCd = 0; while (g.cutter) { g.shoo(); g.shooCd = 0; } assert.ok(g.nextCut >= STAGES[2].cut.gap * 0.8);
});

test('ป้าขวางอยู่ส่งไม่ได้ ไล่ไปแล้วค่อยกดเสิร์ฟ ไม่ไล่โดนคว้าสองไม้', () => {
  const g = open(2); order(g, { lean: 1 }); g.cutter = { state: 'front', t: 0, hits: 1 }; g.slots[0] = stick('lean'); g.tap(0); assert.ok(!last(g.drain(), 'serve')); g.send(); assert.equal(last(g.drain(), 'deny').why, 'auntie');
  g.shoo(); assert.ok(!last(g.drain(), 'serve')); g.send(); assert.ok(last(g.drain(), 'serve')); assert.equal(g.stats.shooed, 1);
  order(g, { lean: 3 }); g.tray = [stick('lean')]; g.cards[g.sel].got = [stick('lean'), stick('lean')]; g.cutter = { state: 'front', t: 99, hits: 1 }; g.tick(1 / 60);
  assert.equal(last(g.drain(), 'steal').n, 2); assert.deepEqual([g.tray.length, g.cards[g.sel].got.length, g.stats.stolen], [0, 1, 1]);
});

test('ถังขยะ: ปัดไม้ไหม้บนเตาและไม้ดิบในถาด ไม้ดิบในถาดแตะกลับขึ้นเตาได้', () => {
  const g = open(1); g.slots[0] = stick('lean', 'burnt'); g.slots[1] = stick('lean'); g.tray = [stick('lean', 'raw'), stick('fat')]; g.bin();
  assert.deepEqual([g.slots[0], !!g.slots[1], g.tray.length, g.stats.binned], [null, true, 1, 2]);
  g.tray = [stick('fat', 'raw')]; g.recheck(0); assert.deepEqual([g.tray.length, g.slots[0].kind], [0, 'fat']);
});

test('ไรเดอร์จ่ายสองเท่า ลูกค้าเดินหนีแล้วหมูกลับถาด', () => {
  const g = open(4); order(g, { lean: 1 }); g.cards[g.sel].rider = true; g.slots[0] = stick('lean'); g.tap(0); g.send(); const e = last(g.drain(), 'serve'); assert.equal(e.money, 2 * (PRICE.stick + PRICE.tip)); assert.ok(e.rider);
  const c = order(g, { lean: 2 }); g.slots[0] = stick('lean'); g.tap(0); c.wait = 0.001; g.tick(1 / 60); assert.ok(last(g.drain(), 'leave')); assert.equal(g.tray.length, 1);
});

test('แขกขาจร: ใส่บาตรกับเลี้ยงหมาแมว ใช้หมูสุกจากถาดก่อน มาทีละราย', () => {
  const g = open(0); g.nextCut = Infinity; run(g, 8); assert.equal(g.guest, null); run(g, 1.5); assert.equal(g.guest.kind, 'monk'); assert.ok(last(g.drain(), 'guest'));
  g.treat(); assert.equal(last(g.drain(), 'deny').why, 'nofood');
  g.fuse = 60; g.stats.score = 0; g.tray = [stick('lean', 'raw', false), stick('lean', 'good', false)]; g.treat(); assert.deepEqual([g.guest, g.tray.length, g.stats.score, g.stats.treated], [null, 1, 0, 1]); assert.ok(g.fuse <= 36);
  g.guest = { kind: 'dog', t: 0 }; g.slots[0] = stick('lean', 'good', false); g.treat(); assert.deepEqual([g.slots[0], g.stats.score], [null, PRICE.treat]);
});
test('แขกขาจรไม่ได้กินก็ไป แมวฉกจากถาดพักเอง ไม่โผล่ในรอบฝึก', () => {
  const g = open(0); g.tray = [stick('lean', 'good', false)]; g.guest = { kind: 'dog', t: 99 }; g.tick(1 / 60); assert.deepEqual([g.guest, g.tray.length], [null, 1]);
  g.guest = { kind: 'cat', t: 99 }; g.tick(1 / 60); assert.equal(g.tray.length, 0); assert.ok(last(g.drain(), 'guestLeft').swiped);
  const p = createGame(seeded(1), { practice: true }); run(p, 40); assert.equal(p.guest, null);
});

test('รอบฝึก: ไม่จับเวลา ไม้ไม่ไหม้ ครบ 5 ขั้นแล้วจบ', () => {
  const g = createGame(seeded(1), { practice: true }); assert.equal(g.phase, 'play'); assert.equal(g.cards.length, 1); assert.deepEqual(g.cards[0].want, { rice: 1, jaew: true, sauce: true });
  g.cards[0].walk = 0; g.tap(0); run(g, 1); g.tap(0); assert.ok(g.slots[0], 'รอสีทองก่อน'); run(g, 60); assert.equal(heatOf(g.slots[0]), 'good'); assert.ok(g.cards[0].wait === g.cards[0].max);
  g.tap(0); assert.equal(g.phase, 'play'); assert.equal(g.cutter, null); g.chip('rice'); g.chip('jaew'); g.chip('sauce'); assert.equal(g.cutter, null, 'ยังไม่กดเสิร์ฟ'); g.send();
  assert.deepEqual([g.phase, g.cutter?.state], ['play', 'front'], 'ส่งถุงแล้วป้าโผล่ให้ลองไล่'); run(g, 30); assert.ok(g.cutter, 'ป้าในรอบฝึกรอได้ ไม่คว้า'); g.shoo(); assert.equal(g.phase, 'done');
});

test('ตาใหม่ไม่มีของเก่าค้าง', () => {
  const a = createGame(seeded(5)); run(a, 100); const b = createGame(seeded(5));
  assert.deepEqual([b.stage, b.phase, b.slots.filter(Boolean).length, b.slots.length, b.tray.length, b.fuse, b.combo, b.stats.score, b.cutter, b.cards.every(c => !c.got.length && !complete(c))], [0, 'banner', 0, 4, 0, 0, 0, 0, null, true]);
});

/** คนเล่น: ทำทีละอย่างทุก think วินาที */
const player = (seed, think, opts) => {
  const g = createGame(seeded(seed), opts); let wait = 0, n = 0;
  while (g.phase !== 'done' && g.phase !== 'fail' && n++ < 60 * 900) {
    g.tick(1 / 60); if (g.phase === 'clear') g.next(); g.drain(); wait -= 1 / 60; if (wait > 0 || g.phase !== 'play') continue; wait = think;
    if (g.cutter && g.shooCd <= 0) { g.shoo(); continue; }
    const ready = g.cards.findIndex(c => c.walk <= 0 && c.need.lean + c.need.fat && complete(c)); if (ready >= 0 && g.cutter?.state !== 'front') { g.send(ready); continue; }
    const need = (c, k) => c.need[k] - c.got.filter(s => s.kind === k).length;
    const urgent = g.cards.map((c, i) => ({ c, i })).filter(x => x.c.walk <= 0).sort((a, b) => a.c.wait - b.c.wait);
    const topping = urgent.flatMap(({ c, i }) => ['rice', 'jaew', 'sauce'].filter(k => (k === 'rice' ? c.bag.rice < c.want.rice : c.want[k] && !c.bag[k])).map(k => ({ k, i })))[0];
    const hot = g.slots.map((s, i) => ({ s, i })).filter(x => x.s && heatOf(x.s) !== 'raw').sort((a, b) => b.s.t - b.s.raw - b.s.gold - (a.s.t - a.s.raw - a.s.gold))[0];
    if (hot) { const fit = heatOf(hot.s) === 'burnt' ? null : urgent.find(x => need(x.c, hot.s.kind) > 0); if (fit) g.select(fit.i); if (fit || heatOf(hot.s) === 'burnt' || g.tray.length < TRAY) { g.tap(hot.i); continue; } }
    const stored = g.tray.findIndex(s => heatOf(s) !== 'raw' && urgent.some(x => need(x.c, s.kind) > 0));
    if (stored >= 0) { g.select(urgent.find(x => need(x.c, g.tray[stored].kind) > 0).i); g.recheck(stored); continue; }
    const free = g.slots.indexOf(null);
    if (free >= 0) { const short = k => g.cards.reduce((t, c) => t + need(c, k), 0) - g.slots.filter(s => s?.kind === k).length - g.tray.filter(s => s.kind === k).length; if (short('fat') > 0) { g.place('fat'); continue; } if (short('lean') > 0) { g.place('lean'); continue; } }
    if (topping) g.chip(topping.k, topping.i);
  }
  return g;
};

test('ความยาก: คนเล่นรู้เรื่องผ่านได้ คนยืนเฉยไม่ผ่าน', t => {
  const rate = think => { const gs = seeds.map(s => player(s, think)); return { pass: gs.filter(g => g.passed()).length / gs.length, score: Math.round(gs.reduce((n, g) => n + g.stats.score, 0) / gs.length) }; };
  const quick = rate(0.35), mid = rate(0.55), slow = rate(0.8); t.diagnostic(`เป้า ${GOAL} มือไว ${JSON.stringify(quick)} กลางๆ ${JSON.stringify(mid)} มือช้า ${JSON.stringify(slow)}`);
  const idle = createGame(seeded(1)); run(idle, 200); assert.ok((idle.phase === 'done' || idle.phase === 'fail') && !idle.passed());
  assert.ok(quick.pass >= 0.9, `มือไว ${quick.pass}`); /* เจ้าของเกมขอเป้าสูงมาก: คนกดปานกลางอาจผ่านไม่ครบ เกณฑ์เหลือแค่คนกดไวต้องผ่านได้ */ assert.ok(slow.score < quick.score);
});

test('ฉายามีครบทุกกรณี คำแซวไม่ว่าง', () => {
  const base = { score: GOAL, served: 12, perfect: 8, goodSticks: 24, rawSticks: 0, burntSticks: 0, shooed: 1, stolen: 0, left: 0, bestCombo: 3, binned: 0, blown: false, stage: 5, riders: 1, treated: 0, passed: true };
  assert.equal(titleFor(base).id, 'rich'); assert.equal(titleFor({ ...base, blown: true, passed: false }).id, 'fuse'); assert.equal(titleFor({ ...base, passed: false }).id, 'trainee'); assert.equal(new Set(TITLES.map(x => x.id)).size, TITLES.length);
  Object.entries(LINES).forEach(([k, v]) => assert.ok(v.length && v.every(x => x.length <= 60), k));
});

test('ไม้ติดมันเป็นท่อนมันแยกชิ้นสลับท่อนเนื้อ ส่วนไม้ไม่มันเป็นเนื้อล้วน', async () => {
  const { parts } = await import('../apps/moo-ping/src/utils/porkArt.ts');
  assert.deepEqual(parts('fat'), ['meat', 'fat', 'meat', 'fat', 'meat']); assert.ok(parts('lean').every(p => p === 'meat'));
});

// ---------- ลองกดจริงก่อนด่าน 2–5 ----------
const lessonAt = stage => { const g = createGame(seeded(3), { stage }); g.stats.score = 120; g.fuse = 30; g.drain(); g.startLesson(); return g; };
const cook = g => { for (let i = 0; i < 80; i++) g.tick(0.1); };
const fillCard = g => { const c = g.cards[0]; for (const k of ['lean', 'fat']) for (let i = 0; i < c.need[k]; i++) g.place(k); cook(g); g.slots.forEach((s, i) => s && g.tap(i)); for (let i = 0; i < c.want.rice; i++) g.chip('rice', 0); if (c.want.jaew) g.chip('jaew', 0); if (c.want.sauce) g.chip('sauce', 0); g.send(0); };
const afterLesson = (g, stage) => { assert.deepEqual([g.lesson, g.phase, g.stage, g.stats.score, g.stats.served, g.stats.shooed, g.fuse, g.left], [false, 'banner', stage, 120, 0, 0, 30, STAGES[stage].time]); assert.equal(g.cards.length, STAGES[stage].cards); assert.ok(g.slots.every(s => !s)); assert.equal(g.tray.length, 0); assert.equal(g.cutter, null); };

test('รอบลองไม่จับเวลา ไม้ไม่ไหม้ และข้ามได้', () => {
  const g = lessonAt(1); assert.deepEqual([g.lesson, g.phase], [true, 'play']); const left = g.left, wait = g.cards[0].wait;
  g.place('fat'); for (let i = 0; i < 400; i++) g.tick(0.1); assert.deepEqual([heatOf(g.slots[0]), g.left, g.cards[0].wait], ['good', left, wait]);
  g.endLesson(); afterLesson(g, 1);
});
test('ด่าน 2 ลองส่งหมูมันกับไม่มันพร้อมแจ่ว แล้วเข้าด่านจริงโดยคะแนนไม่ขยับ', () => {
  const g = lessonAt(1), c = g.cards[0]; assert.deepEqual([g.cards.length, c.need, c.want.jaew], [1, { lean: 1, fat: 1 }, true]);
  fillCard(g); afterLesson(g, 1); assert.ok(last(g.drain(), 'lessonEnd'));
});
test('ด่าน 3 ลองไล่ป้า กดครั้งเดียวจบ', () => { const g = lessonAt(2); assert.equal(g.cutter.state, 'front'); cook(g); assert.ok(g.cutter); g.shoo(); afterLesson(g, 2); });
test('ด่าน 4 ลองข้าวเหนียวสองห่อกับน้ำราด แล้วไล่ป้าสองที', () => {
  const g = lessonAt(3); assert.deepEqual([g.cards[0].want.rice, g.cards[0].want.sauce, g.cutter], [2, true, null]);
  fillCard(g); assert.deepEqual([g.lesson, g.cutter.hits], [true, 2]); g.shoo(); assert.ok(g.lesson); g.tick(0.5); g.shoo(); afterLesson(g, 3);
});
test('ด่านแรกไม่มีรอบลองซ้ำ', () => { const g = createGame(seeded(3)); g.startLesson(); assert.deepEqual([!!g.lesson, g.phase], [false, 'banner']); });

test('ใส่บาตรได้บุญหนุน: ออเดอร์ถัดไปได้เงินเพิ่มครั้งเดียว เลี้ยงหมาไม่ได้บุญ', () => {
  const sell = g => { order(g, { lean: 1 }); g.combo = 0; g.slots[0] = stick('lean'); g.tap(0); g.send(); return last(g.drain(), 'serve'); };
  const g = open(0); const plain = sell(g); assert.equal(plain.bless, 0);
  g.guest = { kind: 'monk', t: 0 }; g.tray = [stick('lean', 'good', false)]; g.treat();
  const first = sell(g); assert.deepEqual([first.bless, first.money], [PRICE.bless, plain.money + PRICE.bless]);
  assert.equal(sell(g).bless, 0);
  g.guest = { kind: 'dog', t: 0 }; g.tray = [stick('lean', 'good', false)]; g.treat(); assert.equal(sell(g).bless, 0);
});

test('คำแซวตอนแบ่งหมู: ทุกแขกมีหลายประโยค สั้นพออ่านบนมือถือ และไม่ออกซ้ำติดกัน', async () => {
  const { TREAT_LINES, treatLine } = await import('../apps/moo-ping/src/data/gameData.ts');
  for (const kind of ['monk', 'dog', 'cat']) {
    const list = TREAT_LINES[kind]; assert.ok(list.length >= 6, kind); for (const [who, text] of list) assert.ok(who && text.length <= 34, text);
    let prev; const rng = () => 0; for (let i = 0; i < 4; i++) { const l = treatLine(kind, rng); assert.notEqual(l, prev); prev = l; }
  }
});

// ---------- ป้าเก่งขึ้นทุกด่าน ----------
const visits = stage => { const g = open(stage); let n = 0; for (let i = 0; i < 60 * STAGES[stage].time - 6; i++) { g.tick(1 / 60); g.fuse = 0; if (g.drain().some(e => e.type === 'cut')) n++; if (g.cutter?.state === 'front' && g.cutter.t > 1) { g.shooCd = 0; g.shoo(); } } return n; };
test('ป้ามาตั้งแต่ด่านแรก: ด่าน 1 ครั้งเดียว ด่าน 2 สองครั้ง', () => {
  assert.equal(visits(0), 1); assert.equal(visits(1), 2); assert.ok(STAGES[0].cut.nerve > STAGES[2].cut.nerve, 'ด่านแรกยืนลังเลนานกว่า');
});
test('ป้าด่าน 1–2 คว้าไม้เดียว ด่าน 3 ขึ้นไปคว้าสองไม้', () => {
  for (const [stage, n] of [[0, 1], [1, 1], [2, 2]]) { const g = open(stage); g.tray = [stick('lean'), stick('lean'), stick('lean')]; g.cutter = { state: 'front', t: 99, hits: 1 }; g.tick(1 / 60); assert.deepEqual([last(g.drain(), 'steal').n, g.tray.length], [n, 3 - n], `ด่าน ${stage + 1}`); }
});
test('ด่าน 5 ป้าปลอมตัวเป็นไรเดอร์: กดครั้งแรกโป๊ะแตก ครั้งที่สองไปหางแถว มาสลับกับแบบปกติ', () => {
  const g = open(4); const come = () => { g.cutter = null; g.nextCut = 0; g.shooCd = 0; g.tick(1 / 60); return [last(g.drain(), 'cut').disguised, g.cutter.disguised]; };
  assert.deepEqual(come(), [true, true]);
  g.shoo(); assert.ok(last(g.drain(), 'unmask')); assert.equal(g.cutter.disguised, false); g.shooCd = 0; g.shoo(); assert.equal(g.cutter, null);
  assert.deepEqual(come(), [false, false]); assert.deepEqual(come(), [true, true]);
  for (const i of [0, 1, 2, 3]) { const e = open(i); e.nextCut = 0; e.tick(1 / 60); assert.equal(e.cutter.disguised, false); }
});
test('ด่าน 5 รอบลอง: ส่งออเดอร์ไรเดอร์แล้วลองจับป้าปลอมตัว', () => { const g = lessonAt(4); fillCard(g); assert.deepEqual([g.lesson, g.cutter.disguised, g.cutter.hits], [true, true, 2]); g.shoo(); g.shooCd = 0; g.shoo(); afterLesson(g, 4); });

test('คลิปเปิดร้าน: ย่าง ส่งถุง ป้าบุก แล้วประจันหน้าผลัดกันพูด', async () => {
  const { INTRO, introBeat } = await import('../apps/moo-ping/src/data/gameData.ts');
  assert.deepEqual([0, 2, 3.8, 5.2].map(t => introBeat(t)), [0, 1, 2, 3]);
  const who = INTRO.duel.map(l => l.aunt); assert.ok(who.length >= 4); who.forEach((a, i) => i && assert.notEqual(a, who[i - 1], 'ผลัดกันพูด'));
  INTRO.duel.forEach((l, i) => { assert.ok(l.at >= INTRO.at[3] && l.at < INTRO.auto); if (i) assert.ok(l.at - INTRO.duel[i - 1].at >= 1, 'อ่านทัน'); });
  assert.ok(INTRO.auto <= 11, 'ไม่ยาวเกิน กดข้ามได้อยู่แล้ว');
});

test('คลิปประจันหน้า: โคลสอัพคนพูดทีละคน แล้วถอยกว้าง และคนต่อคิวโวยตอนป้าแซง', async () => {
  const { INTRO, introBeat, introShot } = await import('../apps/moo-ping/src/data/gameData.ts');
  assert.equal(introShot(INTRO.at[3] - 0.1), null);
  INTRO.duel.forEach(l => assert.equal(introShot(l.at + 0.3), l.aunt ? 'aunt' : 'me'));
  assert.equal(introShot(INTRO.wide), 'wide'); assert.ok(INTRO.wide >= INTRO.duel.at(-1).at + 0.8 && INTRO.auto - INTRO.wide >= 1.5, 'ช็อตคู่ค้างนานพอให้เห็น');
  assert.equal(introBeat(INTRO.crowd.at), 2, 'โวยระหว่างป้าบุก'); assert.ok(INTRO.at[3] - INTRO.crowd.at >= 0.8, 'อ่านทัน');
});

// ---------- ไม่ถึงเป้าไม่ผ่าน, ไม่ต้องแตะการ์ด ----------
test('หมดเวลาแล้วยังไม่ถึงเป้าของด่าน ไม่ได้ไปต่อ เล่นด่านเดิมใหม่ได้', () => {
  assert.equal(STAGES.reduce((n, s) => n + s.goal, 0), GOAL);
  const g = open(1); g.stats.score = 100; g.startStage(); g.left = 0.01; g.stats.score += STAGES[1].goal - 1; run(g, 0.05);
  assert.equal(g.phase, 'fail'); assert.equal(g.stage, 1); assert.equal(last(g.drain(), 'fail').short, 1);
  g.fuse = 60; g.retry(); assert.equal(g.phase, 'banner'); assert.equal(g.stage, 1); assert.equal(g.stats.score, 100); assert.equal(g.fuse, 0); assert.equal(g.earned(), 0);
  run(g, BANNER + 0.02); g.stats.score += STAGES[1].goal; g.left = 0.01; run(g, 0.05); assert.equal(g.phase, 'clear');
});
test('ไม่ต้องแตะการ์ด: ไม้สุกเข้าออเดอร์ที่ต้องการเอง ออเดอร์ที่เริ่มแล้วกับคนที่รอใกล้หมดใจได้ก่อน', () => {
  const g = open(2); const set = (i, need, wait = 20) => Object.assign(g.cards[i], { need, got: [], want: { rice: 0, jaew: false, sauce: false }, bag: { rice: 0, jaew: false, sauce: false }, wait, max: 20 });
  set(0, { lean: 2, fat: 0 }); set(1, { lean: 0, fat: 2 }); set(2, { lean: 2, fat: 0 }, 9); g.sel = 0;
  g.slots[0] = stick('fat'); g.tap(0); assert.equal(g.cards[1].got.length, 1, 'ไม้มันไปหาคนสั่งมัน');
  g.slots[0] = stick('lean'); g.tap(0); assert.equal(g.cards[2].got.length, 1, 'คนใกล้หมดความอดทน');
  g.cards[2].wait = 20; g.cards[0].wait = 10; g.slots[0] = stick('lean'); g.drain(); g.tap(0); assert.equal(last(g.drain(), 'packed').card, 2, 'ถุงที่เริ่มแล้วเติมให้เต็มก่อน');
});
test('ปุ่มของเคียงอยู่ข้างล่าง กดแล้วเข้าออเดอร์ที่สั่งเอง ไม่มีใครสั่งก็ไม่ใส่', () => {
  const g = open(3); g.cards.forEach(c => Object.assign(c, { want: { rice: 0, jaew: false, sauce: false }, bag: { rice: 0, jaew: false, sauce: false } }));
  g.cards[1].want = { rice: 2, jaew: true, sauce: false };
  g.add('jaew'); assert.equal(g.cards[1].bag.jaew, true); g.add('rice'); g.add('rice'); assert.equal(g.cards[1].bag.rice, 2);
  g.drain(); g.add('jaew'); g.add('sauce'); assert.equal(g.drain().filter(e => e.type === 'deny' && e.why === 'noorder').length, 2); assert.equal(g.cards[0].bag.jaew, false);
});
test('หมูครบแต่ลืมของเคียง: ลูกค้าใกล้หมดใจก็คว้าถุงไปเอง พร้อมคำแซวลืม', () => {
  const g = open(1); const c = order(g, { lean: 1, jaew: true }); g.slots[0] = stick('lean'); g.tap(0); g.drain();
  run(g, 0.2); assert.ok(!last(g.drain(), 'serve')); c.wait = c.max * 0.34; run(g, 0.05); assert.deepEqual(last(g.drain(), 'serve').faults, ['noJaew']);
});

test('จบทีละด่าน: ยอดของด่านเริ่มนับ 0 ผ่านเป้าแล้วหยุดสรุปผล กดไปต่อถึงเริ่มด่านถัดไป', () => {
  const g = open(0); assert.equal(g.earned(), 0); g.stats.score += STAGES[0].goal + 5; assert.equal(g.earned(), STAGES[0].goal + 5);
  g.left = 0.01; run(g, 0.05); assert.equal(g.phase, 'clear'); assert.equal(g.stage, 0); assert.ok(last(g.drain(), 'clear'));
  run(g, 3); assert.equal(g.phase, 'clear', 'ไม่เลื่อนเอง');
  g.next(); assert.equal(g.stage, 1); assert.equal(g.phase, 'banner'); assert.equal(g.earned(), 0); assert.equal(g.stats.score, STAGES[0].goal + 5, 'ยอดรวมยังสะสมไว้สรุปตอนจบ');
});

test('ป้ายออเดอร์ไม่บังกัน: ดันออกข้างกัน อยู่ในจอ และใกล้หัวเจ้าของที่สุด', async () => {
  const { spread } = await import('../apps/moo-ping/src/utils/spread.ts');
  const ok = (xs, ws, lo, hi) => { const order = xs.map((x, i) => i).sort((a, b) => xs[a] - xs[b]); order.forEach((i, n) => { assert.ok(xs[i] - ws[i] / 2 >= lo - 0.01 && xs[i] + ws[i] / 2 <= hi + 0.01, `อยู่ในจอ ${xs}`); if (n) { const p = order[n - 1]; assert.ok(xs[i] - ws[i] / 2 >= xs[p] + ws[p] / 2 + 3 - 0.01, `ไม่ซ้อน ${xs}`); } }); return order; };
  assert.deepEqual(spread([80, 250], [100, 100], 2, 410, 3), [80, 250], 'ไม่ชนกันก็อยู่ตรงหัวเดิม');
  const a = spread([200, 210, 220], [110, 90, 90], 2, 410, 3); assert.deepEqual(ok(a, [110, 90, 90], 2, 410), [0, 1, 2], 'ลำดับซ้ายขวาเหมือนเดิม');
  ok(spread([390, 405, 400], [100, 100, 100], 2, 318, 3), [100, 100, 100], 2, 318);
  ok(spread([-200, 20, 600], [100, 100, 100], 2, 318, 3), [100, 100, 100], 2, 318);
});

// ---------- ด่านแรกยากขึ้น เลือกด่านได้ และโหมดเล่นไปเรื่อยๆ ----------
test('ด่านแรก: ปิ้ง 4.5 วิ ลูกค้าสามคน เป้าสูงกว่าเดิม', () => { assert.equal(COOK.plain.raw, 4.5); assert.equal(open(0).cards.length, 3); assert.ok(STAGES[0].goal >= 70, `เป้า ${STAGES[0].goal}`); });
test('เริ่มจากด่านกลางทางแล้วผ่านถึงด่านสุดท้ายนับว่าผ่าน', () => {
  const g = open(3); g.stats.score += 999; g.left = 0.01; run(g, 0.05); assert.equal(g.phase, 'clear'); g.next(); run(g, BANNER + 0.05); g.stats.score += 999; g.left = 0.01; run(g, 0.05); assert.ok(g.phase === 'done' && g.passed());
});
const endless = (seed = 3) => { const g = createGame(seeded(seed), { endless: true }); run(g, BANNER + 0.02); g.drain(); return g; };
const surge = g => { g.fuse = 0; g.left = 0.01; run(g, 0.05); };
test('โหมดเล่นไปเรื่อยๆ: ไม่มีจบด่าน ของใหม่เข้ามาทีละรอบโดยของบนเตาไม่หาย', () => {
  const g = endless(); g.place('lean', 0); assert.deepEqual([g.stage, g.slots.length, g.stats.wave], [0, 4, 1]); surge(g);
  assert.deepEqual([g.phase, g.stage, g.slots.length, g.cards.length, g.stats.wave, !!g.slots[0]], ['play', 1, 6, 3, 2, true]); assert.ok(g.drain().some(e => e.type === 'wave' && e.wave === 2));
});
test('โหมดเล่นไปเรื่อยๆ: ครบของใหม่แล้วเร่งขึ้นเรื่อยๆ มีเพดาน', () => {
  const g = endless(); for (let i = 0; i < 4; i++) surge(g); assert.deepEqual([g.stage, g.pace()], [4, 1]);
  surge(g); const a = g.pace(); assert.ok(a > 1); for (let i = 0; i < 30; i++) surge(g); assert.deepEqual([g.stage, g.phase, g.pace()], [4, 'play', 2.5]); assert.ok(g.cards.length === 3);
});
test('โหมดเล่นไปเรื่อยๆ: จบเมื่อฟิวส์ขาด คนเล่นเป็นอยู่ได้หลายรอบแต่ไม่ตลอดกาล', () => {
  const idle = endless(); run(idle, 600); assert.ok(idle.phase === 'done' && idle.final().endless && !idle.final().passed);
  const g = player(7, 0.5, { endless: true }); assert.equal(g.phase, 'done'); assert.ok(g.stats.wave >= 4, `อยู่ได้ ${g.stats.wave} รอบ`);
});
test('ด่านยาวขึ้นและเป้าสูงขึ้นไล่ตามด่าน', () => {
  assert.deepEqual(STAGES.map(s => s.time), [60, 63, 75, 110, 80]); assert.ok(STAGES[0].goal >= 150); STAGES.slice(1).forEach((s, i) => assert.ok(s.goal > STAGES[i].goal, `เป้าด่าน ${i + 2}`));
  assert.equal(GOAL, STAGES.reduce((n, s) => n + s.goal, 0));
});
test('สรุปผลตอนเริ่มกลางทาง: บอกช่วงด่านที่เล่นจริง เป้านับเฉพาะด่านนั้น', async () => {
  const { goalFrom, verdictOf, clearedText } = await import('../apps/moo-ping/src/data/gameData.ts');
  assert.equal(goalFrom(0), GOAL); assert.equal(goalFrom(4), STAGES[4].goal);
  assert.equal(createGame(Math.random, { stage: 4 }).stats.from, 4);
  assert.equal(verdictOf({ passed: true, from: 0, stage: 5 }), 'ผ่านครบ 5 ด่าน!'); assert.equal(verdictOf({ passed: true, from: 4, stage: 5 }), 'ผ่านด่าน 5!'); assert.equal(verdictOf({ passed: true, from: 2, stage: 5 }), 'ผ่านด่าน 3–5!');
  assert.equal(clearedText({ from: 0, stage: 5 }), 'ผ่าน 5/5 ด่าน'); assert.equal(clearedText({ from: 4, stage: 5 }), 'ผ่านด่าน 5'); assert.equal(clearedText({ from: 2, stage: 2 }), 'เริ่มด่าน 3 ยังไม่ผ่าน');
});
test('นักเรียนเดินไปโรงเรียน: โผล่ตั้งแต่ด่าน 1 มีคำแซวหลายประโยค ไม่ชนรถพุ่มพวง', async () => {
  const { SCHOOL, TRUCK } = await import('../apps/moo-ping/src/data/gameData.ts');
  assert.ok(SCHOOL.lines.length >= 3); assert.ok(SCHOOL.first < STAGES[0].time - 6); assert.ok(Math.abs(SCHOOL.first - TRUCK.first) >= 5);
});

// ---------- กดเสิร์ฟเอง ----------
test('ของครบแล้วไม่ส่งเอง ต้องกดเสิร์ฟ', () => {
  const g = open(0); order(g, { lean: 1 }); g.slots[0] = stick('lean'); g.tap(0);
  const ev = g.drain(); assert.ok(!ev.some(e => e.type === 'serve')); assert.ok(ev.some(e => e.type === 'packed')); assert.equal(g.stats.served, 0);
  g.send(0); assert.ok(g.drain().some(e => e.type === 'serve')); assert.equal(g.stats.served, 1);
});
test('ของครบแต่ไม่กดเสิร์ฟ ลูกค้ารอจนหมดใจแล้วเดินหนี', () => {
  const g = open(0); order(g, { lean: 1 }); g.nextCut = g.nextGuest = Infinity; g.slots[0] = stick('lean'); g.tap(0); g.drain(); const id = g.cards[0].id;
  g.cards[0].wait = 0.5; run(g, 1); const ev = g.drain(); assert.ok(!ev.some(e => e.type === 'serve')); assert.ok(ev.some(e => e.type === 'leave')); assert.notEqual(g.cards[0].id, id);
});

// ---------- มินิเกมตบตะหลิวไล่ป้า ----------
test('ตบป้า: 10 วินาที ตบป้าได้เงิน ตบโดนลูกค้าโดนหัก โบนัสไม่ติดลบ', async () => {
  const { createWhack, WHACK } = await import('../apps/moo-ping/src/game/whack.ts');
  let n = 0; const w = createWhack(() => ((n = (n * 7 + 3) % 97) / 97)); assert.equal(w.left, WHACK.time); assert.equal(w.cells.length, 9);
  let aunts = 0, others = 0; for (let i = 0; i < 60 * 12; i++) { w.tick(1 / 60); w.cells.forEach((c, k) => { if (c && !c.hit) { if (c.aunt) aunts++; else others++; w.hit(k); } }); }
  assert.ok(w.done && w.left === 0); assert.ok(aunts >= 10, `ป้าโผล่ ${aunts}`); assert.ok(others >= 2, `ลูกค้าโผล่ ${others}`); assert.equal(w.hits, aunts); assert.equal(w.wrong, others); assert.equal(w.bonus(), Math.max(0, aunts * WHACK.pay - others * WHACK.cost));
  const e = createWhack(() => 0.5); assert.equal(e.hit(0), null); assert.equal(e.bonus(), 0);
});
test('ตบป้า: โผล่แล้วไม่ตบก็มุดกลับ', async () => {
  const { createWhack } = await import('../apps/moo-ping/src/game/whack.ts');
  const w = createWhack(() => 0.5); w.tick(0.5); const i = w.cells.findIndex(Boolean); assert.ok(i >= 0); const id = w.cells[i].id; for (let k = 0; k < 120; k++) w.tick(1 / 60); assert.notEqual(w.cells[i]?.id, id);
});
test('โบนัสมินิเกมเข้ายอดรวมครั้งเดียว ไม่นับเป็นยอดของด่านถัดไป', () => {
  const g = open(0); g.stats.score = STAGES[0].goal + 10; g.left = 0.01; g.tick(0.02); assert.equal(g.phase, 'clear');
  const before = g.stats.score; g.reward(20); g.reward(20); assert.equal(g.stats.score, before + 20); g.next(); assert.equal(g.earned(), 0);
});

test('ฝนตก: ด่านท้ายเตือนก่อน แล้วของบนเตาหายหมด ถาดพักรอด วางใหม่ได้เมื่อฝนหยุด', () => {
  const g = createGame(Math.random, { stage: 2 });
  g.tick(3); g.nextCut = g.nextGuest = 999; g.drain();
  assert.ok(Number.isFinite(g.rainIn), 'ด่าน 3 มีฝน');
  const stick = { id: 900, kind: 'lean', t: 5, raw: 4, gold: 99 }; g.tray = [stick];
  g.place('lean', 0); g.place('fat', 1); g.rainIn = 0.05; g.tick(0.1);
  assert.equal(g.rain.state, 'warn'); assert.ok(g.drain().some(e => e.type === 'rainWarn'));
  assert.equal(g.slots.filter(Boolean).length, 2, 'ช่วงเตือนยังคีบทัน');
  for (let i = 0; i < 50; i++) { g.fuse = 0; g.tick(0.1); }
  assert.equal(g.rain.state, 'pour'); assert.deepEqual(g.drain().find(e => e.type === 'rain'), { type: 'rain', n: 2, covered: false });
  assert.equal(g.slots.filter(Boolean).length, 0); assert.equal(g.tray.length, 1);
  g.place('lean', 0); assert.equal(g.slots[0], null); assert.ok(g.drain().some(e => e.type === 'deny' && e.why === 'rain'));
  for (let i = 0; i < 50; i++) { g.fuse = 0; g.tick(0.1); }
  assert.equal(g.rain, null); assert.ok(g.drain().some(e => e.type === 'rainEnd'));
  g.place('lean', 0); assert.ok(g.slots[0]);
  assert.equal(g.rainIn, Infinity, 'ด่านละครั้ง');
});

test('ฝนไม่ตกด่าน 1-2', () => {
  for (const stage of [0, 1]) assert.equal(createGame(Math.random, { stage }).rainIn, Infinity);
  assert.ok(Number.isFinite(createGame(Math.random, { stage: 4 }).rainIn));
});

test('ฝนตกแป๊บเดียว ไม่เกิน 2.5 วิ', () => {
  const g = createGame(Math.random, { stage: 2 });
  g.tick(3); g.nextCut = g.nextGuest = 999; g.rain = { state: 'pour', t: 0 }; g.rainIn = Infinity;
  for (let i = 0; i < 26; i++) { g.fuse = 0; g.tick(0.1); }
  assert.equal(g.rain, null);
});

test('กางร่มตอนเตือนทัน หมูบนเตารอดและปิ้งต่อได้ กดนอกช่วงเตือนไม่มีผล', () => {
  const g = createGame(Math.random, { stage: 2 });
  g.tick(3); g.nextCut = g.nextGuest = 999; g.place('lean', 0);
  g.cover(); assert.equal(g.rain, null, 'ยังไม่มีฝน กดไม่มีผล');
  g.rainIn = 0.05; g.tick(0.1); g.drain(); g.cover();
  assert.equal(g.rain.covered, true); assert.deepEqual(g.drain(), [{ type: 'umbrella' }]);
  g.cover(); assert.deepEqual(g.drain(), [], 'กางแล้วกดซ้ำเงียบ');
  for (let i = 0; i < 50; i++) { g.fuse = 0; g.tick(0.1); }
  assert.equal(g.rain.state, 'pour'); assert.equal(g.slots.filter(Boolean).length, 1);
  assert.deepEqual(g.drain().find(e => e.type === 'rain'), { type: 'rain', n: 0, covered: true });
  g.place('lean', 1); assert.ok(g.slots[1], 'มีร่มแล้ววางต่อได้');
});
