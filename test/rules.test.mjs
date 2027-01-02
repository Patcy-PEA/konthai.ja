import test from 'node:test';
import assert from 'node:assert/strict';
import { TITLE, HINT, comment, comments } from '../games/yellow-tag/lines.js';
import { stale, KEEP } from '../games/yellow-tag/album.js';
import { createGame, NIGHTS, titleFor, TITLES, CURE, BELL, TAGS, PROMO, PRACTICE } from '../games/yellow-tag/rules.js';

const seeded = (s = 1) => () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6D2B79F5 | 0) >>> 0) / 2 ** 32;
const run = (g, sec) => { for (let t = 0; t < sec; t += 1 / 60) g.tick(1 / 60); return g.drain(); };
// คืนกลางสำหรับเช็กกลไก: เปิดครบและหักโทษจริง ไม่ผูกกับการจูนความยากของแต่ละคืน
const BASE = { n: 1, name: 'ทดสอบ', time: 85, goal: 10, scoreGoal: 40000, bonus: 6, hearts: 3, bell: true, needy: true, cats: 1 };
const fresh = seed => { const g = createGame({ night: BASE, rng: seeded(seed) }); g.catIn = [99, 99]; g.needyIn = 99; g.tag = g.next = TAGS[1]; return g; };
const lure = (g, slot, at = 0.5) => { g.press(slot); const goal = g.zone.lo + (g.zone.hi - g.zone.lo) * at; for (let t = 0; t < 5 && g.peak < goal && !g.over && g.holding; t += 1 / 60) g.tick(1 / 60); };
const freeze = g => g.greedy.forEach(p => Object.assign(p, { phase: 'stunned', t: 99 }));

test('แปะตรงที่ไม่มีมือใคร ของรอดถือว่าได้', () => {
  const g = fresh(); g.press(4); freeze(g); g.release();
  const ev = run(g, CURE + 0.1);
  assert.equal(g.stats.saved, 1); assert.ok(ev.some(e => e.type === 'saved'));
});
test('แปะเฉยๆ โดยไม่หลอก โดนฉกและเสียเวลา', () => {
  const g = fresh(); g.press(4); g.release(); run(g, 1.5);
  assert.equal(g.stats.stolen, 1); assert.equal(g.stats.saved, 0); assert.ok(g.timeLeft < g.night.time - 2.4);
});
test('กดค้างแล้วลากไปแปะอีกอัน คนที่ติดกับโดนหลอก', () => {
  const g = fresh(); lure(g, 3); const n = g.greedy.filter(p => p.phase === 'hooked').length;
  g.move(5); run(g, 0.1); g.release(); const e = g.drain().find(e => e.type === 'stick');
  assert.ok(n >= 3); assert.equal(e.fooled.length, n); assert.equal(e.points, Math.round(Math.min(10000, n * n * 100 * e.tag.mult * (e.clutch ? 1.2 : 1) * 1.4))); // 3→5 ห่าง 2 ช่อง
});
test('ลากห่างจากชิ้นที่ล่อยิ่งได้คะแนนเยอะ', () => {
  const go = to => { const g = fresh(); lure(g, 0); g.move(to); g.release(); return g.drain().find(e => e.type === 'stick').far; };
  assert.equal(go(1), 1); assert.ok(go(2) > go(4) && go(8) > go(2));
});
test('ป้ายลดเยอะ หลอกได้คะแนนเบิ้ล แต่เกจมือสั่นไวกว่า', () => {
  const go = tag => { const g = fresh(); g.tag = tag; g.press(3); run(g, 0.9); const d = g.danger; g.peak = (g.zone.lo + g.zone.hi) / 2; g.greedy.forEach(p => Object.assign(p, { phase: 'hooked', target: 3, lag: 0 })); g.greedy.slice(3).forEach(p => Object.assign(p, { phase: 'stunned', t: 9 })); g.move(5); g.release(); const e = g.drain().find(x => x.type === 'stick'); return { points: e.points, d }; };
  const low = go(TAGS[0]), high = go(TAGS[3]); assert.equal(high.points, Math.min(10000, low.points * 5)); // ติดเพดานได้ assert.ok(high.d > low.d);
});
test('ลากช้า คนตามทันแล้วฉกได้', () => {
  const g = fresh(); g.press(3); run(g, 0.8); g.move(5); run(g, 0.9); g.release(); run(g, 1);
  assert.equal(g.stats.stolen, 1);
});
test('ค้างนานเกิน โดนคว้ามือ เสียหัวใจ ครบสามแพ้', () => {
  const g = fresh();
  for (let i = 0; i < 3; i++) { g.press(4); run(g, 5); }
  assert.equal(g.hearts, 0); assert.equal(g.over, true); assert.equal(g.win, false);
});
test('กดกริ่งได้เมื่อหลอกครบ แล้วทุกคนหันไป แปะฟรีได้', () => {
  const g = fresh(); g.started = true; assert.equal(g.ding(), false);
  g.bell = BELL.need; assert.equal(g.ding(), true); assert.ok(g.greedy.every(p => p.phase === 'door'));
  g.press(4); g.release(); run(g, 1); assert.equal(g.stats.saved, 1); assert.equal(g.bell, 0);
  run(g, BELL.time); assert.ok(g.greedy.every(p => p.phase === 'idle'));
});
test('ตีมือทันตอนยื้อ ได้ของคืน ไม่เสียเวลา แต่ต้องแปะใหม่', () => {
  const g = fresh(); g.press(4); g.release(); run(g, 0.7); assert.equal(g.slots[4].state, 'tug');
  g.press(4); run(g, 1); assert.equal(g.stats.slaps, 1); assert.equal(g.stats.stolen, 0); assert.equal(g.stats.saved, 0); assert.equal(g.slots[4].state, 'ready'); assert.equal(g.holding, false);
});
test('ตีมือทันได้เวลา 1 วิ เฉพาะป้ายที่หลอกคนได้', () => {
  const go = bare => { const g = fresh(); g.started = true; Object.assign(g.slots[4], { state: 'tug', bare }); const t = g.timeLeft; g.press(4); return [g.timeLeft - t, g.drain().find(e => e.type === 'slap').time]; };
  assert.deepEqual(go(false), [1, 1]); assert.deepEqual(go(true), [0, 0]);
});
test('ใกล้คนจำเป็นก็ต้องล่อป้าก่อน ไม่งั้นโดนฉก', () => {
  const g = fresh(); g.started = true; g.needyIn = 0; run(g, 0.1); const j = g.needy.col;
  g.press(j); g.release(); run(g, 1.5); assert.equal(g.stats.stolen, 1); assert.equal(g.stats.helped, 0); assert.ok(g.needy && !g.needy.busy);
  lure(g, 4); g.move(j + 3); g.release(); run(g, 1); assert.equal(g.stats.helped, 1); assert.equal(g.needy, null);
});
test('แปะครบได้เวลาเพิ่ม 6 วิครั้งเดียว แล้วเล่นต่อจนหมดเวลาโดยนับว่าผ่าน', () => {
  const g = fresh(); g.stats.saved = g.night.goal - 1; g.score = g.night.scoreGoal; freeze(g); g.timeLeft = 5;
  g.press(4); g.release(); run(g, 1); assert.ok(Math.abs(g.timeLeft - 10) < 0.1); assert.equal(g.passed, true); assert.equal(g.over, false);
  g.press(5); g.release(); run(g, 1); assert.ok(g.timeLeft < 9.1); run(g, 10); assert.equal(g.over, true); assert.equal(g.win, true);
});
test('แปะแมวแล้วไม่ได้ของ', () => {
  const g = fresh(); g.cats[0] = { slot: 4, t: 5 }; g.press(4); g.release();
  assert.equal(g.stats.catTag, 1); assert.equal(g.cats[0], null); assert.equal(g.slots[4].state, 'ready');
});
test('แมวไม่ไปนอนแถวคนจำเป็น และคนจำเป็นไม่มายืนแถวแมว', () => {
  for (let k = 1; k < 80; k++) {
    const g = fresh(k); g.started = true; g.needyIn = 0; run(g, 0.1); g.catIn[0] = 0; run(g, 0.1); assert.notEqual(g.cats[0].slot % 3, g.needy.col);
    const h = fresh(k); h.started = true; h.cats[0] = { slot: k % 9, t: 9 }; h.needyIn = 0; run(h, 0.1); assert.notEqual(h.needy.col, k % 3);
  }
});
test('ล่อพลาดโดนหักคะแนนตามป้าย และติดลบได้', () => {
  const g = fresh(); g.score = 5000; g.tag = TAGS[3]; g.press(4); g.release(); let ev = run(g, 1.5); assert.equal(ev.find(e => e.type === 'stolen').cut, 1800); assert.equal(g.score, 3200);
  g.press(3); ev = run(g, 6); assert.equal(ev.find(e => e.type === 'grabbed').cut, 500); assert.equal(g.score, 2700);
  const h = fresh(); lure(h, 3); h.tag = TAGS[3]; h.greedy[4].phase = 'idle'; h.greedy[4].interest = 0; h.greedy[4].react = 0.1; h.move(5); h.release(); assert.equal(run(h, 1.5).find(e => e.type === 'stolen').cut, 500);
  g.score = 120; g.cats[0] = { slot: 4, t: 5 }; g.lock = 0; g.press(4); g.release(); assert.equal(g.score, -380); assert.equal(g.drain().find(e => e.type === 'catTag').cut, 500);
});
test('ยิ่งนานยิ่งยาก ล่อเท่าเดิมแต่เกจคว้ามือขึ้นไวกว่า', () => {
  const go = at => { const g = fresh(); g.elapsed = at; g.level = 2; g.press(4); run(g, 0.8); return g.danger; };
  assert.ok(go(70) > go(0) * 1.3);
  const g = fresh(); g.started = true; assert.equal(run(g, 55).filter(e => e.type === 'harder').length, 2);
});
test('จุดเป๊ะ: ในช่วงเขียวหลอกติด กลางช่วงได้โบนัส นอกช่วงหลอกไม่ติดและโดนฉก', () => {
  const go = at => { const g = fresh(); lure(g, 3, at); g.move(5); g.release(); const e = g.drain().find(x => x.type === 'stick'); run(g, 1.6); return { e, g }; };
  assert.equal(go(0.5).e.clutch, true); const edge = go(0.05); assert.equal(edge.e.clutch, false); assert.ok(edge.e.fooled.length);
  for (const [at, why] of [[-0.3, 'early'], [1.15, 'late']]) { const { e, g } = go(at); assert.equal(e.miss, why); assert.equal(e.fooled.length, 0); assert.equal(g.stats.stolen, 1); }
});
test('มุกเจ้านายออกตามสิ่งที่ทำ', () => {
  const none = createGame().stats, busy = { ...none, fooled: 15, late: 2, saved: 15 };
  for (const win of [true, false]) for (const t of ['เหนื่อยเหมือนเดิม', 'ตั้งแต่เมื่อวาน', 'ใจล้วนๆ']) {
    assert.ok(comments(busy, win).some(l => l.includes(t))); assert.ok(!comments(none, win).some(l => l.includes(t)));
  }
});
test('ความเห็นผู้จัดการ: สุ่มจากคลังของผลนั้น ไม่ออกซ้ำติดกัน', () => {
  const s = { ...createGame().stats, stolen: 4, grabbed: 1 };
  for (const win of [true, false]) { let prev = ''; for (let i = 0; i < 60; i++) { const t = comment(s, win); assert.ok(comments(s, win).includes(t)); assert.notEqual(t, prev); prev = t; } }
});
const nightWin = (night, o, n = 300) => { let w = 0; for (let k = 1; k <= n; k++) w += bot(k * 7919, { ...o, night }).win; return w / n; };
const NEWBIE = { hold: 1, promo: 0.8, off: 0.8, drag: 0.4, think: 1.1, taps: 0 }, MID = { hold: 1, off: 0.7, drag: 0.35, think: 0.9, taps: 0 }, PLAYER = { hold: 1, off: 0.35, drag: 0.25, think: 0.6, taps: 1 };
test('คืนหลังๆ ยากขึ้น แต่คนเล่นเป็นยังผ่านได้ทุกคืน', () => {
  const r = NIGHTS.filter(n => !n.endless).map(n => ({ n: n.n, newbie: nightWin(n, NEWBIE), mid: nightWin(n, MID), player: nightWin(n, PLAYER) }));
  console.table(r);
  assert.ok(r.every(x => x.player > 0.05)); assert.ok(r[6].player < r[1].player); assert.ok(r[6].newbie < 0.2); assert.equal(r.length, 8); assert.ok(r[7].player <= r[5].player);
});
test('กะไม่รู้จบ: จบจริง คนเก่งกว่าอยู่ได้นานกว่า', () => {
  const N = NIGHTS.at(-1), t = o => { let s = 0; for (let k = 1; k <= 60; k++) { const g = bot(k * 7919, { ...o, night: N }); assert.ok(g.elapsed < 600); assert.equal(g.win, g.elapsed >= N.survive); s += g.elapsed; } return s / 60; };
  const a = t(NEWBIE), b = t(PLAYER), c = t({ hold: 1, off: 0.15, drag: 0.15, think: 0.35, taps: 2, bell: true, slap: 0.35 }); console.log('endless', a, b, c); assert.ok(a < b && b < c);
});
const quiet = n => { const g = createGame({ night: NIGHTS[n - 1], rng: seeded(5) }); g.started = true; g.catIn = [99, 99]; g.needyIn = 99; g.bullyIn = 999; g.promoIn = 999; return g; };
test('คืน 8: แมวสองตัว นอนคนละช่อง แปะโดนตัวไหนก็ข่วน', () => {
  const g = quiet(8); g.catIn = [0, 0]; run(g, 0.1); assert.equal(g.cats.filter(Boolean).length, 2); assert.notEqual(g.cats[0].slot, g.cats[1].slot);
  g.press(g.cats[1].slot); g.release(); assert.equal(g.stats.catTag, 1); assert.equal(g.cats[1], null); assert.ok(g.cats[0]);
});
test('คืน 4: ป้ามหาภัยเดินมาชกของ ดึงทันได้แต้ม ไม่ทันเสียของกับเวลา', () => {
  const a = quiet(4); a.bullyIn = 0; const ev = run(a, 0.1); const slot = ev.find(e => e.type === 'bully').slot;
  a.press(slot); a.release(); assert.equal(a.slots[slot].state, 'ready'); // ช่องที่ป้าเล็งแปะไม่ได้
  assert.equal(a.pull(), true); assert.equal(a.score, 1000); assert.equal(a.bully, null); assert.equal(a.pull(), false);
  const b = quiet(4); b.bullyIn = 0; run(b, 0.1); const s = b.bully.slot, t = b.timeLeft; const hit = run(b, 2.9);
  assert.ok(hit.some(e => e.type === 'bullyHit' && e.slot === s)); assert.equal(b.score, -300); assert.ok(t - b.timeLeft > 4.6);
});
test('คืน 4: ป้ามหาภัยมาแค่ 2 รอบต่อกะ', () => {
  const g = quiet(4); g.bullyIn = 0; let n = 0; for (let i = 0; i < 70 * 60; i++) { g.tick(1 / 60); n += g.drain().filter(e => e.type === 'bully').length; g.pull(); } assert.equal(n, 2);
});
test('คืน 4: แปะติดของแพง ได้ รปภ. มาไล่ป้า 1 ครั้ง', () => {
  const g = quiet(4); freeze(g); g.slots[4].food = 'steak'; g.press(4); g.release(); const ev = run(g, 1); assert.ok(ev.some(e => e.type === 'guard')); assert.equal(g.guard, true);
  g.bullyIn = 0; const next = run(g, 1.2); assert.equal(next.find(e => e.type === 'pulled')?.by, 'guard'); assert.equal(g.guard, false); assert.equal(g.bully, null);
  const h = quiet(1); freeze(h); h.slots[4].food = 'steak'; h.press(4); h.release(); run(h, 1); assert.equal(h.guard, false); assert.equal(h.score, 50 + 500);
  // ใช้ รปภ. ไปแล้ว ชิ้นแพงต่อไปได้แค่ +500
  run(g, 5); g.bullyIn = 99; g.slots[4].state = 'ready'; g.slots[4].food = 'truffle'; const before = g.score; g.press(4); g.release(); const again = run(g, 1);
  assert.ok(again.some(e => e.type === 'pricey')); assert.equal(g.guard, false); assert.equal(g.score - before, 50 + 500);
});
test('คืน 8: คนแรกตัวจริง คนที่สองตัวปลอม แปะให้ตัวปลอมโดนหัก ไม่นับว่าแปะติด', () => {
  const g = quiet(8); g.needyIn = 0; run(g, 0.1); assert.notEqual(g.needy.id, 'fake'); g.needy = null; g.needyIn = 0; run(g, 0.1); assert.equal(g.needy.id, 'fake');
  g.greedy.forEach(p => { p.phase = 'stunned'; p.t = 99; }); g.drain(); const t = g.timeLeft; g.press(g.needy.col); g.release(); const ev = run(g, 1);
  assert.equal(g.score, -500); assert.equal(g.stats.saved, 0); assert.equal(g.stats.helped, 0); assert.equal(g.needy, null); assert.ok(g.timeLeft < t - 3.5); assert.ok(ev.some(e => e.type === 'tricked'));
});
test('คืน 7 ขึ้นไป: โปรโมชั่น 2.5 วิ ป้ายขึ้นเองทั้งแผง ตบทันได้แต้ม ไม่ทันของหาย', () => {
  assert.deepEqual(NIGHTS.filter(n => n.promo).map(n => n.n), [7, 8, 9]);
  const go = hit => { const g = quiet(7); g.press(0); g.promoIn = 0; const ev = run(g, 0.05); assert.equal(ev.find(e => e.type === 'promo').slots.length, 9); assert.equal(g.holding, false);
    let n = 0; for (let t = 0; t < PROMO.time + 0.1; t += 1 / 60) { g.tick(1 / 60); const u = hit && g.slots.find(s => s.state === 'tug'); if (u) { g.press(u.i); n++; } } assert.equal(g.promo, 0); assert.ok(g.slots.every(s => !s.promo && s.state !== 'tagged' && s.state !== 'tug')); return { g, n }; };
  const a = go(true); assert.equal(a.n, 6); assert.equal(a.g.score, 1200); assert.equal(a.g.stats.promoSlaps, 6); const b = go(false); assert.equal(b.g.score, -1200); assert.equal(b.g.stats.stolen, 0);
  const g = quiet(7); g.promoIn = 0; g.lock = 0.5; run(g, 0.3); assert.equal(g.promo, 0); run(g, 0.5); assert.ok(g.promo > 0); // รอเหตุการณ์อื่นจบก่อน
});
test('กระดิ่งเปิดคืน 5 และใช้ได้คืนละครั้ง', () => {
  const early = quiet(4); early.bell = BELL.need; assert.equal(early.ding(), false);
  const g = quiet(5); g.bell = BELL.need; assert.equal(g.ding(), true); run(g, 3); g.bell = BELL.need; assert.equal(g.ding(), false);
});
test('คืนแรก: โดนฉกหรือโดนคว้ามือก็ไม่หักคะแนน เวลา หรือมือ', () => {
  const g = quiet(1); g.press(4); g.release(); run(g, 1.5); assert.equal(g.stats.stolen, 1); assert.equal(g.score, 0); assert.ok(g.timeLeft > NIGHTS[0].time - 1.6);
  run(g, 1); g.press(3); run(g, 6); assert.equal(g.stats.grabbed, 1); assert.equal(g.hearts, 3); assert.equal(g.score, 0);
});
test('รอบสอน: ไม่จับเวลา รอนานแค่ไหนก็ไม่โดนคว้า และสั่งให้มีคนฉกเพื่อสอนตีมือได้', () => {
  const g = createGame({ night: PRACTICE, rng: seeded(3) }); g.press(4); run(g, 20); assert.equal(g.stats.grabbed, 0); assert.equal(g.timeLeft, PRACTICE.time); g.cancel();
  g.forceThief = true; g.press(4); g.release(); run(g, 2); assert.equal(g.slots[4].state, 'tug'); g.press(4); assert.equal(g.stats.slaps, 1);
});
test('แมวแวะมาคืนละไม่กี่รอบ และฉายาอื่นมาก่อนแมว', () => {
  const g = quiet(3); let seen = 0; for (let i = 0; i < 4000; i++) { g.timeLeft = 60; g.catIn[0] = Math.min(g.catIn[0], 0); if (g.cats[0]) g.cats[0].t = 0; g.tick(1 / 60); seen += g.drain().filter(e => e.type === 'cat').length; }
  assert.equal(seen, 3);
  assert.equal(titleFor({ ...createGame().stats, fooled: 9, catTag: 3, slaps: 6 }, false), 'slap'); assert.equal(titleFor({ ...createGame().stats, fooled: 9, catTag: 3 }, false), 'cat');
});
test('คืน 6 ขึ้นไป มีป้าเพิ่มอีกคน', () => {
  assert.equal(createGame({ night: NIGHTS[4] }).greedy.length, 5); assert.equal(createGame({ night: NIGHTS[5] }).greedy.length, 6);
});
test('ทุกฉายาได้จริง', () => {
  const z = { fooled: 9, maxFool: 2, saved: 9, stolen: 9, grabbed: 0, catTag: 0, clutch: 0, bells: 0, darkSaves: 0, slaps: 0, helped: 0, dogSaves: 0, bellSaves: 0, promoSlaps: 0, maxCombo: 0, chased: 0, tricked: 0, score: 9, near: false, late: 0, early: 0, lost: 0, passAt: 55 };
  const cases = { cat: [{ catTag: 2 }], legend: [{ stolen: 0 }, true], fool5: [{ maxFool: 5 }], clutch: [{ clutch: 6 }], bell: [{ bellSaves: 4 }], slap: [{ slaps: 6 }], kind: [{ helped: 4 }], fast: [{ passAt: 12 }, true], hand: [{ grabbed: 3 }], charity: [{ stolen: 20 }], robot: [{ fooled: 0 }], payday: [{ lost: 15000 }], later: [{ late: 3 }], hasty: [{ early: 3 }], almost: [{ near: true }], overtime: [{ saved: 40 }], debt: [{ score: -1 }], scam: [{ tricked: 1 }], chaser: [{ chased: 2 }], promo: [{ promoSlaps: 6 }], combo: [{ maxCombo: 10 }], okay: [{}, true], trainee: [{}] };
  assert.equal(Object.keys(cases).length, TITLES.length);
  for (const { id } of TITLES) assert.ok(TITLE[id] && HINT[id]);
  for (const [id, [s, w = false]] of Object.entries(cases)) assert.equal(titleFor({ ...z, ...s }, w), id);
});

test('ฉายาที่เคยได้แล้ว เลี่ยงไปอันอื่นที่เข้าข่ายก่อน', () => {
  const s = { ...createGame().stats, fooled: 9, slaps: 6, helped: 4 };
  assert.equal(titleFor(s, false), 'slap'); assert.equal(titleFor(s, false, { slap: 1 }), 'kind'); assert.equal(titleFor(s, false, { slap: 1, kind: 1, trainee: 1 }), 'slap'); assert.equal(titleFor({ ...s, helped: 0 }, true, { slap: 3, okay: 3 }), 'legend');
});

test('สมุดใบเตือน: เก็บใบล่าสุด และไม่ทิ้งใบเดียวของฉายาเก่า', () => {
  const list = Array.from({ length: KEEP + 3 }, (_, i) => ({ at: 1000 - i, title: i === KEEP + 1 ? 'cat' : 'okay' }));
  assert.deepEqual(stale(list), [1000 - KEEP, 1000 - KEEP - 2]);
});

// หุ่นเล่นแทนคน ไว้จูนความยาก: off = พลาดจังหวะจากกลางช่วงเขียวได้แค่ไหน (วินาที), drag = เวลาลาก, think = เวลาคิดต่อตา, taps = จำนวนแปะฟรีตอนเขามึน
export function bot(seed, { hold, off = 0.2, drag, think, taps, bell = false, slap = 0, grab = 0.8, promo = 0.45, night }) {
  const rng = seeded(seed), g = createGame({ rng, night }), dt = 1 / 60;
  let tug = 0, beat = 0; const wait = s => { for (let t = 0; t < s && !g.over; t += dt) { g.tick(dt); if (g.promo > 0 && (beat += dt) >= promo) { const u = g.slots.find(x => x.state === 'tug'); if (u) { g.press(u.i); beat = 0; } } if (grab && g.bully && g.bully.max - g.bully.t >= grab) { if (g.bully.hp) { while (g.bully) g.whack(); } else g.pull(); } const u = g.slots.find(x => x.state === 'tug'); tug = u ? tug + dt : 0; if (slap && !g.holding && tug >= slap) { g.press(u.i); tug = 0; } } };
  const ok = () => g.slots.filter(s => s.state === 'ready' && !g.catOn(s.i) && g.bully?.slot !== s.i && !(g.needy?.id === 'fake' && s.i % 3 === g.needy.col));
  g.started = true;
  while (!g.over) {
    if (bell) { g.ding(); g.point(); } const l = ok(); if (l.length < 2) { wait(0.1); continue; }
    const to = l[Math.floor(rng() * l.length)], rest = l.filter(s => s !== to);
    if (hold) {
      const bait = rest.sort((a, b) => Math.abs(b.i % 3 - to.i % 3) - Math.abs(a.i % 3 - to.i % 3))[0];
      g.press(bait.i); { const mid = (g.zone.lo + g.zone.hi) / 2; for (let t = 0; t < 4 && g.holding && !g.over && g.peak < mid; t += dt) g.tick(dt); const slip = (rng() + rng() - 1) * off; if (slip > 0) wait(slip); else g.peak = Math.max(0, g.peak + slip * 0.6); } g.move(null); wait(drag); g.move(to.i); g.release();
      for (let k = 0; k < taps; k++) { wait(0.38); const m = ok(); const s = m[0]; if (s) { g.press(s.i); wait(0.06); g.release(); } }
    } else { g.press(to.i); wait(0.06); g.release(); }
    wait(think);
  }
  return g;
}
test('ความยาก: แปะรัวๆ แพ้ทุกคืน หลอกเป็นชนะ', () => {
  const [first, ...rest] = NIGHTS.filter(n => !n.endless), masher = { hold: 0, drag: 0, think: 0.25, taps: 0 }, slapper = { hold: 0, drag: 0, think: 0.3, taps: 0, slap: 0.3 };
  const pro = { hold: 1, off: 0.15, drag: 0.15, think: 0.35, taps: 2, bell: true, slap: 0.35 };
  assert.ok(nightWin(first, masher) < 0.05); assert.ok(nightWin(first, pro) > 0.95);
  for (const night of rest) { assert.ok(nightWin(night, masher) < 0.05); assert.ok(nightWin(night, slapper) < 0.35); assert.ok(nightWin(night, pro) > (night.n === 8 ? 0.5 : 0.85)); }
});

test('คืน 4-7: ป้ามหาภัยสลับกับมนุษย์ลุง และมีป้าบุก', () => {
  for (const n of [4, 5, 6, 7]) {
    const g = quiet(n); g.bullyIn = 0; run(g, 0.1); assert.equal(g.bully.who, 'auntie'); assert.equal(g.whack(), false); assert.equal(g.pull(), true);
    g.bullyIn = 0; run(g, 0.1); assert.equal(g.bully.who, 'lung'); assert.equal(g.whack(), true); assert.equal(g.whack(), true); assert.ok(g.bully); g.whack(); assert.equal(g.bully, null);
    g.alertIn = 0; const ev = run(g, 0.1); assert.ok(ev.some(e => e.type === 'alert' && e.kind === 'rush')); assert.equal(g.tag, TAGS[3]);
    assert.ok(run(g, 3.2).some(e => e.type === 'calm'));
  }
});

test('ตบมือด้วยอีกนิ้วได้ขณะกดค้างของอยู่ และยังกดค้างต่อ', () => {
  const g = fresh(); g.press(0); assert.equal(g.holding, true);
  Object.assign(g.slots[4], { state: 'tug' }); g.press(4);
  assert.equal(g.stats.slaps, 1); assert.equal(g.slots[4].state, 'ready'); assert.equal(g.holding, true);
});
