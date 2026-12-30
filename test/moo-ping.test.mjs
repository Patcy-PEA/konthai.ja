import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, doneness } from '../apps/moo-ping/src/game/engine.ts';
import { BURN, COOK, LEVELS, LINES, PRICE, SLOTS, TITLES, titleFor } from '../apps/moo-ping/src/data/gameData.ts';

const seeded = (s = 1) => () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6D2B79F5 | 0) >>> 0) / 2 ** 32;
const run = (g, sec) => { for (let i = 0; i < sec * 60; i++) g.tick(1 / 60); };
const stick = (a, b, fat = false) => ({ id: 0, fat, cook: [a, b], down: 0, flipped: true });
/** จัดออเดอร์เอง ลูกค้ายืนรออยู่แล้ว */
const setup = (order, tray, bag = {}, level = 3) => { const g = createGame(seeded(3), level); Object.assign(g.front(), { walk: 0, order: { lean: 0, fat: 0, rice: 0, jaew: false, sauce: false, ...order } }); g.tray = tray; Object.assign(g.bag, bag); return g; };
const serve = g => { g.drain(); g.serve(); return g.drain().find(e => e.type === 'serve' || e.type === 'deny'); };
const seeds = Array.from({ length: 60 }, (_, i) => i + 1);

/** คนเล่น: ทำทีละอย่างทุก think วินาที พลาดจังหวะบ้างตามความเร็วมือ */
const player = (level, seed, think) => {
  const g = createGame(seeded(seed), level); let wait = 0;
  while (g.phase === 'play') {
    g.tick(1 / 60); g.drain(); wait -= 1 / 60; if (wait > 0) continue; wait = think;
    if (g.cutter && g.shooCd <= 0) { g.shoo(); continue; }
    const hot = g.slots.map((s, i) => ({ s, i })).filter(({ s }) => s && s.cook[s.down] >= 1).sort((a, b) => b.s.cook[b.s.down] - a.s.cook[a.s.down])[0]; if (hot && (!hot.s.flipped || g.tray.length < 8)) { g.tap(hot.i); continue; }
    if (g.slots.some(s => s && doneness(s) === 'burnt') || g.tray.some(s => doneness(s) === 'burnt')) { g.bin(); continue; }
    const o = g.front().order, b = g.bag; if (b.rice !== o.rice) { g.topping('rice'); continue; } if (b.jaew !== o.jaew) { g.topping('jaew'); continue; } if (b.sauce !== o.sauce) { g.topping('sauce'); continue; }
    if (g.front().walk <= 0 && g.enough() && !g.cutter) { g.serve(); continue; }
    // เตรียมของเผื่อสองคิวหน้า
    const have = [...g.tray, ...g.slots.filter(Boolean)], need = f => g.queue.slice(0, 2).reduce((n, c) => n + (f ? c.order.fat : c.order.lean), 0) - have.filter(s => s.fat === f).length;
    if (g.slots.includes(null) && have.length < 9) { if (need(false) > 0) g.place(false); else if (need(true) > 0) g.place(true); }
  }
  return g;
};

test('ความสุก: สองด้านต้องถึงและไม่เกิน', () => {
  assert.deepEqual([stick(1.2, 0.5), stick(1.2, 1.2), stick(1.2, BURN), stick(0.2, BURN + 1)].map(doneness), ['raw', 'good', 'burnt', 'burnt']);
  const g = createGame(seeded(1), 0); g.place(false); run(g, COOK.lean + 0.1); g.tap(0); assert.equal(g.slots[0].down, 1); run(g, COOK.lean + 0.1); g.tap(0); assert.equal(g.slots[0], null); assert.equal(doneness(g.tray[0]), 'good');
});
test('หมูมันสุกและไหม้ไวกว่า ด่านแรกไม่มีหมูมัน', () => {
  assert.ok(COOK.fat < COOK.lean); const g = createGame(seeded(1), 1); g.place(false); g.place(true); run(g, 3); assert.ok(g.slots[1].cook[0] > g.slots[0].cook[0]);
  const a = createGame(seeded(1), 0); a.place(true); assert.equal(a.slots[0].fat, false);
});
test('ของเพิ่มตามด่าน: หมูมัน แล้วแจ่ว แล้วน้ำราด ป้าถี่ขึ้น', () => {
  assert.deepEqual(LEVELS.map(l => [l.fat, l.jaew, l.sauce]), [[false, false, false], [true, false, false], [true, true, false], [true, true, true]]);
  LEVELS.slice(1).forEach((l, i) => assert.ok(l.cut.gap < LEVELS[i].cut.gap)); assert.ok(LEVELS.every(l => l.time >= 60 && l.time <= 75));
  for (const s of seeds) for (const c of createGame(seeded(s), 0).queue) assert.ok(!c.order.fat && !c.order.jaew && !c.order.sauce && c.order.lean > 0);
});
test('เตาเต็ม 6 ช่องวางเพิ่มไม่ได้', () => { const g = createGame(seeded(1)); for (let i = 0; i < SLOTS + 1; i++) g.place(false); const e = g.drain(); assert.equal(e.filter(x => x.type === 'place').length, SLOTS); assert.equal(e.at(-1).why, 'full'); });
test('เสิร์ฟถูกครบได้เงิน ทิป และคอมโบ', () => {
  const g = setup({ lean: 1, fat: 1, rice: 1, jaew: true, sauce: true }, [stick(1.1, 1.1), stick(1.1, 1.1, true)], { rice: 1, jaew: true, sauce: true }); g.fuse = 50;
  const e = serve(g); assert.deepEqual([e.faults, e.money, e.combo, e.soaked], [[], 2 * PRICE.stick + PRICE.rice + PRICE.tip, 1, true]); assert.ok(g.fuse < 50); assert.deepEqual(g.bag, { rice: 0, jaew: false, sauce: false });
});
test('ดิบ ไหม้ ลืมของ ใส่เกิน โดนด่าและฟิวส์ร้อน', () => {
  const f = (o, t, b) => { const g = setup(o, t, b), e = serve(g); assert.ok(g.fuse > 0); assert.equal(e.combo, 0); return e.faults; };
  assert.deepEqual(f({ lean: 1 }, [stick(1.1, 0.4)]), ['raw']); assert.deepEqual(f({ lean: 1 }, [stick(1.1, 3)]), ['burnt']); assert.deepEqual(f({ lean: 1, rice: 1, jaew: true, sauce: true }, [stick(1.1, 1.1)]), ['noRice', 'noJaew', 'noSauce']); assert.deepEqual(f({ lean: 1 }, [stick(1.1, 1.1)], { jaew: true }), ['extra']);
});
test('หยิบไม้สุกพอดีก่อนเสมอ ไม้ไม่พอเสิร์ฟไม่ได้', () => { const g = setup({ lean: 1 }, [stick(1.1, 3), stick(1.1, 1.1)]); assert.deepEqual(serve(g).faults, []); assert.equal(g.tray.length, 1); assert.equal(serve(setup({ lean: 2 }, [stick(1.1, 1.1)])).why, 'short'); assert.equal(serve(setup({ fat: 1 }, [stick(1.1, 1.1)])).why, 'short'); });
test('ป้าขวางอยู่เสิร์ฟไม่ได้ ไล่ครบทีถึงไป ปล่อยไว้โดนคว้าสองไม้', () => {
  const g = setup({ lean: 1 }, [stick(1.1, 1.1), stick(1.1, 1.1), stick(1.1, 1.1)]); g.cutter = { state: 'front', t: 0, hits: 2 }; assert.equal(serve(g).why, 'auntie');
  g.shoo(); g.shoo(); assert.equal(g.cutter.hits, 1, 'คูลดาวน์กันรัว'); run(g, 0.5); g.shoo(); assert.equal(g.cutter, null); assert.equal(g.stats.shooed, 1);
  g.cutter = { state: 'front', t: 0, hits: 2 }; run(g, 6); assert.equal(g.stats.stolen, 1); assert.equal(g.tray.length, 1); assert.ok(g.fuse > 0);
});
test('ไม้ดิบในถาดเอากลับขึ้นเตา ไม้ไหม้ปัดทิ้ง', () => {
  const g = setup({ lean: 5 }, [stick(1.1, 0.4), stick(1.1, 3), stick(1.1, 1.1)]); g.recheck(0); assert.deepEqual([g.slots[0].down, g.slots[0].flipped, g.tray.length], [1, true, 2]); g.slots[3] = stick(3, 0); g.bin(); assert.equal(g.slots[3], null); assert.equal(g.tray.length, 1); assert.equal(g.stats.binned, 2);
});
test('ฟิวส์เต็มจบทันทีและไม่ผ่านแม้ยอดถึง', () => { const g = createGame(seeded(2), 0); g.stats.score = 999; run(g, 200); assert.equal(g.phase, 'done'); const h = setup({ lean: 1 }, [stick(0, 0)]); h.stats.score = 999; h.fuse = 95; serve(h); assert.deepEqual([h.phase, h.stats.blown, h.passed()], ['done', true, false]); });
test('ตาใหม่ไม่มีของเก่าค้าง', () => { const a = createGame(seeded(5), 2); a.place(false); a.topping('rice'); run(a, 100); const b = createGame(seeded(5), 2); assert.deepEqual([b.slots.every(s => !s), b.tray.length, b.bag, b.fuse, b.combo, b.stats.score, b.cutter], [true, 0, { rice: 0, jaew: false, sauce: false }, 0, 0, 0, null]); });
test('ความยาก: คนเล่นรู้เรื่องผ่านได้ คนยืนเฉยไม่ผ่าน และยากขึ้นตามด่าน', t => {
  const rate = (lv, think) => { const gs = seeds.map(s => player(lv, s, think)); return [gs.filter(g => g.passed()).length / gs.length, Math.round(gs.reduce((n, g) => n + g.stats.score, 0) / gs.length)]; };
  const quick = LEVELS.map((_, i) => rate(i, 0.4)), mid = LEVELS.map((_, i) => rate(i, 0.6)), slow = LEVELS.map((_, i) => rate(i, 0.75)); t.diagnostic(`กลางๆ ${JSON.stringify(mid)} มือไว ${JSON.stringify(quick)} มือช้า ${JSON.stringify(slow)}`);
  LEVELS.forEach((_, i) => { const idle = createGame(seeded(1), i); run(idle, 90); assert.ok(!idle.passed()); assert.ok(quick[i][0] >= 0.7, `ด่าน ${i + 1} ${quick[i]}`); }); assert.ok(slow[0][0] > 0.7); assert.ok(slow[3][0] < slow[0][0]);
});
test('ฉายามีครบทุกกรณี คำแซวไม่ว่าง', () => { const base = { score: 200, served: 9, perfect: 5, goodSticks: 20, rawSticks: 0, burntSticks: 0, shooed: 1, stolen: 0, left: 0, bestCombo: 3, binned: 0, blown: false, passed: true }; assert.equal(titleFor(base).id, 'rich'); assert.equal(titleFor({ ...base, blown: true, passed: false }).id, 'fuse'); assert.equal(titleFor({ ...base, passed: false }).id, 'trainee'); assert.equal(new Set(TITLES.map(x => x.id)).size, TITLES.length); Object.entries(LINES).forEach(([k, v]) => assert.ok(v.length && v.every(x => x.length <= 60), k)); });
