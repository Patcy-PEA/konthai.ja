import test from 'node:test';
import assert from 'node:assert/strict';
import { bestShot, createGame, duoWins, groupWins, judge, STAR_AT } from '../apps/main-shot/src/game/engine.ts';
import { DUO_ROASTS, MAX_SCORE, ROUNDS, SCORE_ROASTS, SHEETS, SNAP_TIME, SPRINT_TIME, TITLES, titleFor } from '../apps/main-shot/src/data/gameData.ts';

const seeded = (s = 1) => () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6D2B79F5 | 0) >>> 0) / 2 ** 32;
const still = { x: 0, z: 0 };
/** จัดฉากหนึ่งรูปเอง: เราอยู่ (x, z) มีป้าหรือไม่ */
const snap = (x, z, { mode = 'duo', posed = true, auntie, beam = 0, c = 0 } = {}) => judge({ me: { x, z, vx: 0, vz: 0, stun: 0, pose: 0, posing: posed ? 1 : 0, cool: 0, dx: 0 }, rivals: auntie ? [{ id: 'auntie', half: 0.95, on: true, up: true, vx: 0, vz: 0, stun: 0, ...auntie }] : [], c, beam, hazard: null, round: 0 }, STAR_AT[mode].map(o => c + o), mode);
const play = (seed, brain) => { const g = createGame(seeded(seed), 0, Infinity); for (let i = 0; i < 60 * 180 && g.phase !== 'done'; i++) { g.tick(1 / 60, brain(g, i / 60) ?? still); g.drain(); } assert.equal(g.phase, 'done'); return g; };
const mean = a => a.reduce((x, y) => x + y, 0) / a.length, seeds = Array.from({ length: 60 }, (_, i) => i + 1);

/** คนเล่นรู้เรื่อง: วิ่งเข้าจุด เบียดคนที่บัง โพสตอนใกล้ลั่น (ช้ากว่าคนจริงนิดๆ: ตัดสินใจทุก 0.25 วิ) */
const player = () => { let dir = still, at = 0; return (g, t) => { if (t < at) return dir; at = t + 0.25; const x = g.mode() === 'group' && g.left < 2.2 ? g.beam : g.c, dx = x - g.me.x, dz = 0.7 - g.me.z, d = Math.hypot(dx, dz); dir = d < 0.25 ? still : { x: dx / d, z: dz / d };
  if (g.rivals.some(r => r.on && r.stun <= 0 && Math.hypot(r.x - g.me.x, r.z - g.me.z) < 1.8)) g.push(); if (g.left < 0.7) g.pose(); return dir; }; };

test('8 รอบ คู่ดารา 6 วงเต็ม 2 (รอบ 4 กับ 8) ทั้งเกมราว 60 วิ', () => {
  assert.deepEqual(ROUNDS.map(r => r.mode), ['duo', 'duo', 'duo', 'group', 'duo', 'duo', 'duo', 'group']); assert.ok(ROUNDS.every(r => r.time >= 4.5 && r.time <= 5)); assert.ok(ROUNDS.every((r, i) => !r.hazard || i >= 4));
  const total = SPRINT_TIME + ROUNDS.reduce((n, r) => n + r.time + SNAP_TIME, 0); assert.ok(total > 45 && total < 65, String(total)); assert.equal(MAX_SCORE, 33); assert.deepEqual([createGame(seeded(1), 1).score(), createGame(seeded(1), 0.9).score()], [1, 0]);
});
test('คะแนน 3 2 1 0 กับโบนัสแทรกกลาง', () => {
  assert.deepEqual([snap(0, 0.6).base, snap(0, 0.6).total], [3, 4]);
  assert.equal(snap(0, 0.6, { posed: false }).base, 2); assert.equal(snap(0, 3).base, 2);
  assert.equal(snap(0, 0.6, { auntie: { x: 0.8, z: 2 } }).base, 1); const hid = snap(0, 0.6, { auntie: { x: 0, z: 2 } }); assert.deepEqual([hid.total, hid.fault, hid.by], [0, 'hidden', 'auntie']);
  assert.equal(snap(4, 0.6).fault, 'out'); assert.equal(snap(0, 0.6, { auntie: { x: 0, z: 0.2 } }).total, 4, 'ป้าอยู่ข้างหลังไม่บัง');
});
test('โดนป้าบังไม่ได้โบนัส ยืนบังหน้าดาราโดนหัก', () => {
  assert.equal(snap(0, 0.6, { auntie: { x: 0.8, z: 2 } }).bonus, false); const s = snap(1.3, 1); assert.deepEqual([s.penalty, s.bonus, s.total], [true, false, 1]); assert.equal(snap(0, 0.6).penalty, false); const near = snap(0.65, 0.7); assert.deepEqual([near.bonus, near.penalty], [false, true]); /* เหลื่อมไปทับดารา ไม่ใช่ตรงกลาง */
});
test('วงเต็ม: นอกลำแสงแต้มลด ในลำแสงเต็ม 3 ไม่มีโบนัสหรือโทษของคู่', () => {
  assert.equal(snap(2, 1, { mode: 'group', beam: 2 }).total, 3); const d = snap(-2, 1, { mode: 'group', beam: 2 }); assert.deepEqual([d.total, d.fault, d.penalty], [2, 'dark', false]);
});
test('ผลัก: ป้ากระเด็นหลุดกรอบกล้อง มีคูลดาวน์ 1 วิ', () => {
  const g = createGame(seeded(4)); g.drain(); const a = g.rivals[0]; g.me.x = g.c; g.me.z = 0.8; a.x = g.c + 0.2; a.z = 2; g.push(); assert.deepEqual(g.drain().find(e => e.type === 'push').hit, ['auntie']);
  for (let i = 0; i < 36; i++) g.tick(1 / 60, still); assert.ok(Math.abs(a.x - g.c) > 2.2, String(a.x - g.c)); g.push(); assert.equal(g.drain().filter(e => e.type === 'push').length, 0); for (let i = 0; i < 30; i++) g.tick(1 / 60, still); g.push(); assert.equal(g.drain().filter(e => e.type === 'push').length, 1);
});
test('โพสแล้วเดินช้าลง บัฟวิ่งมีผลแค่รอบแรก', () => {
  const far = (boost, pose) => { const g = createGame(seeded(9), boost); g.rivals.forEach(r => { r.on = false; }); g.me.x = -5; if (pose) g.pose(); for (let i = 0; i < 30; i++) g.tick(1 / 60, { x: 1, z: 0 }); return g.me.x + 5; };
  assert.ok(far(0, true) < far(0, false) * 0.5); assert.ok(far(1, false) > far(0, false) * 1.3);
});
test('ความยาก: เล่นรู้เรื่องได้ฉายาสูง ยืนเฉยๆ ได้ฉายาต่ำสุด', () => {
  const good = seeds.map(s => play(s, player()).score()), idle = seeds.map(s => play(s, () => still).score()); const mash = seeds.map(s => play(s, g => { g.push(); g.pose(); const d = g.c - g.me.x; return { x: Math.sign(d), z: -1 }; }).score());
  console.log('คนเล่นเป็น', mean(good).toFixed(1), 'กดรัว', mean(mash).toFixed(1), 'ยืนเฉย', mean(idle).toFixed(1));
  assert.ok(mean(good) >= 15 && mean(good) <= 27, String(mean(good))); assert.ok(mean(idle) < 7, String(mean(idle))); assert.ok(mean(mash) < mean(good));
});
test('คำแซวกับฉายาครบ ช่อง sprite ตรงตาราง และรูปเด่นเลือกถูก', () => {
  for (const s of [0, 1, 2, 3]) assert.ok(SCORE_ROASTS[s].length); for (const l of Object.values(DUO_ROASTS)) assert.equal(l.length, 5); assert.equal(titleFor(33), TITLES[0]); assert.equal(titleFor(0), TITLES[3]);
  for (const s of Object.values(SHEETS)) assert.equal(s.cells.length, s.cols * s.rows);
  const a = snap(0, 0.6), b = snap(0, 0.6, { auntie: { x: 0, z: 2 } }), c = snap(4, 1); assert.equal(bestShot([c, a, b]), a); assert.equal(bestShot([c, b]), b); assert.equal(duoWins([a, b]), 1); assert.equal(groupWins([snap(0, 1, { mode: 'group' })]), 1);
});

test('ไม้ตายกวาดคนบังออกไป และใช้ได้สองครั้ง', async () => {
  const { createGame } = await import('../apps/main-shot/src/game/engine.ts'), g = createGame(() => 0.5);
  const a = g.rivals[0]; a.x = 0.1; a.z = 2; g.me.x = 0; g.me.z = 0.7; g.special(); for (let i = 0; i < 40; i++) g.tick(1 / 60, { x: 0, z: 0 });
  assert.ok(Math.abs(a.x - g.me.x) > 2 && g.me.posing > 0 && g.me.ult === 1);
  g.special(); assert.equal(g.me.ult, 1); g.me.posing = 0; g.special(); g.me.posing = 0; g.special(); assert.equal(g.me.ult, 0);
});

test('รอบท้ายมีแก๊งป้ากับ staff และ staff ดันเราออกจากเฟรม', async () => {
  const { createGame } = await import('../apps/main-shot/src/game/engine.ts'), g = createGame(() => 0.5, 0, Infinity);
  const on = () => g.rivals.filter(r => r.on).map(r => r.id);
  while (g.round < 7) g.tick(0.05, { x: 0, z: 0 });
  assert.deepEqual(on(), ['auntie', 'lens', 'bomb', 'auntie2', 'auntie3', 'staff']);
  const s = g.rivals.find(r => r.id === 'staff'); g.drain(); s.x = g.me.x; s.z = g.me.z + 0.5; s.stun = 0; g.left = 3; g.me.stun = 0; g.me.posing = 0; g.tick(0.02, { x: 0, z: 0 });
  assert.ok(g.drain().some(e => e.type === 'bump' && e.by === 'staff') && g.me.stun > 0);
});

test('ไล่ป้าครบ 3 ครั้งได้ไม้ตายเพิ่ม และขอบคุณ staff ใกล้ๆ ได้โบนัสรอบละครั้ง', async () => {
  const { createGame } = await import('../apps/main-shot/src/game/engine.ts'), g = createGame(() => 0.5, 0, Infinity), a = g.rivals[0], still = { x: 0, z: 0 };
  for (let i = 0; i < 3; i++) { g.me.cool = 0; g.me.stun = 0; a.x = g.me.x + 0.2; a.z = g.me.z - 0.5; g.push(); }
  assert.equal(g.me.ult, 3); assert.ok(g.drain().some(e => e.type === 'unlock'));
  while (g.round < 6) g.tick(0.05, still);
  const s = g.rivals.find(r => r.id === 'staff'); g.me.stun = 0; s.x = g.me.x + 4; s.z = g.me.z; g.thank(); assert.equal(g.bonus, 0);
  s.x = g.me.x + 1; const before = g.score(); g.thank(); g.thank(); assert.deepEqual([g.bonus, g.score() - before], [1, 1]);
});

test('พลาดครบ 3 รูปจบเกม', () => {
  const g = createGame(seeded(3), 0, 3); for (let i = 0; i < 60 * 180 && g.phase !== 'done'; i++) { g.me.x = -5.7; g.me.z = 5.4; g.tick(1 / 60, still); g.drain(); }
  assert.deepEqual([g.phase, g.hearts, g.shots.length], ['done', 0, 3]);
});

test('3 ด่าน: ง่ายไม่มีแก๊งป้า ยากมาตั้งแต่รอบ 3 และแลกชุดตามแต้ม', async () => {
  const gang = level => { const g = createGame(() => 0.5, 0, Infinity, level), seen = []; while (g.round < 7) { g.tick(0.05, still); if (g.rivals.find(r => r.id === 'auntie2').on) seen.push(g.round); } return seen[0]; };
  assert.deepEqual([gang(0), gang(1), gang(2)], [undefined, 5, 2]);
  const { pickOutfit } = await import('../apps/main-shot/src/utils/save.ts'), s = { points: 40, owned: [0], wear: 0, cleared: 0, level: 0 };
  assert.deepEqual(pickOutfit(s, 1), { ...s, points: 10, owned: [0, 1], wear: 1 }); assert.equal(pickOutfit(s, 2), s);
});

test('เมนตามด่าน 1/2/4 คน เก้าอี้ป้า คนเป็นลม และพลังติ่ง', () => {
  assert.deepEqual([0, 1, 2].map(l => createGame(() => 0.5, 0, Infinity, l).stars().length), [1, 2, 4]);
  const g = createGame(() => 0.5, 0, 3, 1); g.hearts = 3; while (g.round < 2) { g.hearts = 3; g.tick(0.05, still); } g.hearts = 3; assert.equal(g.canHelp(), false);
  while (!g.canHelp()) g.tick(0.05, still); g.help(); g.help(); assert.equal(g.hearts, 4, 'ได้หัวใจคืนครั้งเดียว');
  while (g.round < 5) { g.hearts = 4; g.tick(0.05, still); } const a = g.rivals.find(r => r.id === 'auntie2'); assert.ok(a.on && a.chair); const wide = a.half;
  g.me.stun = 0; g.friends(); assert.ok(g.palsOn && g.pals === 0 && !a.chair && a.half < wide); for (let i = 0; i < 30; i++) g.tick(1 / 60, still); assert.ok(g.rivals.every(r => !r.on || r.stun > 3));
  while (g.round < 6) { g.hearts = 4; g.tick(0.05, still); } assert.ok(!g.palsOn && g.rivals.every(r => r.stun < 3));
});
