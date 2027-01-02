import test from 'node:test';
import assert from 'node:assert/strict';
import { bestShot, createGame, ZONE, duoWins, groupWins, judge, STAR_AT, isAunt } from '../apps/main-shot/src/game/engine.ts';
import { DUO_ROASTS, LEVELS, POSE_NAMES, BONUS, BACKDROP, MAX_SCORE, ROUNDS, SCORE_ROASTS, SHEETS, SNAP_TIME, SPRINT_TIME, TITLES, titleFor } from '../apps/main-shot/src/data/gameData.ts';

const seeded = (s = 1) => () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6D2B79F5 | 0) >>> 0) / 2 ** 32;
const still = { x: 0, z: 0 };
/** จัดฉากหนึ่งรูปเอง: เราอยู่ (x, z) มีป้าหรือไม่ */
const snap = (x, z, { mode = 'duo', posed = true, auntie, beam = 0, c = 0 } = {}) => judge({ me: { x, z, vx: 0, vz: 0, stun: 0, pose: 0, posing: posed ? 1 : 0, cool: 0, dx: 0 }, rivals: auntie ? [{ id: 'auntie', half: 0.95, on: true, up: true, vx: 0, vz: 0, stun: 0, ...auntie }] : [], c, beam, hazard: null, round: 0 }, STAR_AT[mode].map(o => c + o), mode);
const play = (seed, brain) => { const g = createGame(seeded(seed), 0, Infinity); for (let i = 0; i < 60 * 180 && g.phase !== 'done'; i++) { g.tick(1 / 60, brain(g, i / 60) ?? still); g.drain(); } assert.equal(g.phase, 'done'); return g; };
const mean = a => a.reduce((x, y) => x + y, 0) / a.length, seeds = Array.from({ length: 60 }, (_, i) => i + 1);

/** คนเล่นรู้เรื่อง: วิ่งเข้าจุด เบียดคนที่บัง โพสตอนใกล้ลั่น (ช้ากว่าคนจริงนิดๆ: ตัดสินใจทุก 0.25 วิ) */
const player = () => { let dir = still, at = 0; return (g, t) => { if (t < at) return dir; at = t + 0.25; const x = g.mode() === 'group' && g.left < 2.2 ? g.beam : g.spot(), dx = x - g.me.x, dz = 0.7 - g.me.z, d = Math.hypot(dx, dz); dir = d < 0.25 ? still : { x: dx / d, z: dz / d };
  if (g.rivals.some(r => r.on && r.stun <= 0 && Math.hypot(r.x - g.me.x, r.z - g.me.z) < 1.8)) g.push(); if (g.left < 1.1 && g.me.posing <= 0) g.pose(); return dir; }; };

test('6 รอบ คู่ดารา 4 วงเต็ม 2 (รอบ 3 กับ 6) ทั้งเกมราว 45 วิ', () => {
  assert.deepEqual(ROUNDS.map(r => r.mode), ['duo', 'duo', 'group', 'duo', 'duo', 'group']); assert.ok(ROUNDS.every(r => r.time >= 4.5 && r.time <= 5)); assert.ok(ROUNDS.every((r, i) => !r.hazard || i >= 3));
  const total = SPRINT_TIME + ROUNDS.reduce((n, r) => n + r.time + SNAP_TIME, 0); assert.ok(total > 40 && total < 50, String(total)); assert.equal(MAX_SCORE, 28); assert.deepEqual([createGame(seeded(1), 1).score(), createGame(seeded(1), 0.9).score()], [1, 0]);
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
  assert.ok(mean(good) >= 11 && mean(good) <= 27, String(mean(good))); assert.ok(mean(idle) < 5, String(mean(idle))); assert.ok(mean(mash) < mean(good));
});
test('คำแซวกับฉายาครบ ช่อง sprite ตรงตาราง และรูปเด่นเลือกถูก', () => {
  for (const s of [0, 1, 2, 3]) assert.ok(SCORE_ROASTS[s].length); for (const l of Object.values(DUO_ROASTS)) assert.equal(l.length, 5); assert.equal(titleFor(MAX_SCORE), TITLES[0]); assert.equal(titleFor(0), TITLES[3]);
  for (const s of Object.values(SHEETS)) assert.equal(s.cells.length, s.cols * s.rows);
  const a = snap(0, 0.6), b = snap(0, 0.6, { auntie: { x: 0, z: 2 } }), c = snap(4, 1); assert.equal(bestShot([c, a, b]), a); assert.equal(bestShot([c, b]), b); assert.equal(duoWins([a, b]), 1); assert.equal(groupWins([snap(0, 1, { mode: 'group' })]), 1);
});

test('ไม้ตายเริ่มมีครั้งเดียว กวาดคนบังออกไป', () => {
  const g = createGame(() => 0.5); const a = g.rivals[0]; a.x = 0.1; a.z = 2; g.me.x = 0; g.me.z = 0.7; assert.equal(g.me.ult, 1); g.special(); for (let i = 0; i < 40; i++) g.tick(1 / 60, still);
  assert.ok(Math.abs(a.x - g.me.x) > 2 && g.me.posing > 0 && g.me.ult === 0); g.me.posing = 0; g.special(); assert.equal(g.me.ult, 0);
});

test('รอบท้ายมีแก๊งป้ากับ staff และ staff ดันเราออกจากเฟรม', async () => {
  const { createGame } = await import('../apps/main-shot/src/game/engine.ts'), g = createGame(() => 0.5, 0, Infinity);
  const on = () => g.rivals.filter(r => r.on).map(r => r.id);
  while (g.round < 5) g.tick(0.05, { x: 0, z: 0 });
  assert.deepEqual(on(), ['auntie', 'lens', 'bomb', 'auntie2', 'auntie3', 'staff']);
  const s = g.rivals.find(r => r.id === 'staff'); g.drain(); s.x = g.me.x; s.z = g.me.z + 0.5; s.stun = 0; g.left = 3; g.me.stun = 0; g.me.posing = 0; g.tick(0.02, { x: 0, z: 0 });
  assert.ok(g.drain().some(e => e.type === 'bump' && e.by === 'staff') && g.me.stun > 0);
});

test('ไล่ป้าครบ 10 ครั้งได้ไม้ตายใหม่ ถือได้ครั้งเดียว และขอบคุณ staff ใกล้ๆ ได้โบนัสรอบละครั้ง', () => {
  const g = createGame(() => 0.5, 0, Infinity), a = g.rivals[0], shoo = n => { for (let i = 0; i < n; i++) { g.me.cool = 0; g.me.stun = 0; a.x = g.me.x + 0.2; a.z = g.me.z - 0.5; g.push(); } };
  g.special(); g.me.posing = 0; g.me.big = false; assert.equal(g.me.ult, 0); shoo(9); assert.equal(g.me.ult, 0); shoo(1); assert.equal(g.me.ult, 1); assert.ok(g.drain().some(e => e.type === 'unlock')); shoo(20); assert.equal(g.me.ult, 1);
  while (g.round < 4) g.tick(0.05, still);
  const s = g.rivals.find(r => r.id === 'staff'); g.me.stun = 0; s.x = g.me.x + 4; s.z = g.me.z; g.thank(); assert.equal(g.bonus, 0);
  s.x = g.me.x + 1; const before = g.score(); g.thank(); g.thank(); assert.deepEqual([g.bonus, g.score() - before], [1, 1]);
});

test('พลาดครบ 3 รูปจบเกม', () => {
  const g = createGame(seeded(3), 0, 3); for (let i = 0; i < 60 * 180 && g.phase !== 'done'; i++) { g.me.x = -5.7; g.me.z = 5.4; g.tick(1 / 60, still); g.drain(); }
  assert.deepEqual([g.phase, g.hearts, g.shots.length], ['done', 0, 3]);
});

test('สองงานแรกมีป้า 3 คน สองงานหลัง 2 คน และแลกชุดตามแต้ม', async () => {
  for (let level = 0; level < 4; level++) assert.deepEqual(createGame(() => 0.5, 0, undefined, level).rivals.filter(r => isAunt(r.id) && r.on).map(r => r.id), ['auntie', 'auntie2', 'auntie3'].slice(0, level < 2 ? 3 : 2), `งาน ${level}`);
  const { pickOutfit } = await import('../apps/main-shot/src/utils/save.ts'), s = { points: 40, owned: [0], wear: 0, cleared: 0, level: 0 };
  assert.deepEqual(pickOutfit(s, 1), { ...s, points: 10, owned: [0, 1], wear: 1 }); assert.equal(pickOutfit(s, 2), s);
});

test('ชุดใหม่ต่อท้าย ของที่ผู้เล่นซื้อไว้ไม่เลื่อน', async () => {
  const { OUTFITS } = await import('../apps/main-shot/src/data/gameData.ts');
  assert.deepEqual(OUTFITS.map(o => o.id), ['crop', 'skirt', 'cami', 'dress', 'leather', 'princess', 'bride', 'doll']);
});

test('เมนตามด่าน 1/2/4 คน เก้าอี้ป้า คนเป็นลม และพลังติ่ง', () => {
  assert.deepEqual([0, 1, 2, 3].map(l => createGame(() => 0.5, 0, Infinity, l).stars().length), [1, 2, 4, 4]);
  const g = createGame(() => 0.5, 0, 3, 1); g.hearts = 3; while (g.round < 2) { g.hearts = 3; g.tick(0.05, still); } g.hearts = 3; assert.equal(g.canHelp(), false);
  while (!g.canHelp()) g.tick(0.05, still); g.help(); g.help(); assert.equal(g.hearts, 4, 'ได้หัวใจคืนครั้งเดียว');
  while (g.round < 3) { g.hearts = 4; g.tick(0.05, still); } const a = g.rivals.find(r => r.id === 'auntie2'); assert.ok(a.on && a.chair); const wide = a.half;
  g.me.stun = 0; g.friends(); assert.ok(g.palsOn && g.pals === 0 && !a.chair && a.half < wide); for (let i = 0; i < 30; i++) g.tick(1 / 60, still); assert.ok(g.rivals.every(r => !r.on || r.stun > 3));
  while (g.round < 4) { g.hearts = 4; g.tick(0.05, still); } assert.ok(!g.palsOn && g.rivals.every(r => r.stun < 3));
});

test('ช่วยคนเป็นลมตอนหัวใจเต็ม ได้แต้มแทนไม้ตาย', () => {
  const g = createGame(() => 0.5, 0, undefined, 1); while (!g.canHelp()) { g.hearts = 4; g.tick(0.05, still); } g.hearts = 4; const ult = g.me.ult, before = g.score(); g.help();
  assert.deepEqual([g.me.ult, g.score() - before], [ult, 1]);
});

test('4 ด่านชื่อตามงาน ยากขึ้นเรื่อยๆ มีฉากและคลิปโบนัสครบ', () => {
  assert.deepEqual(LEVELS.map(l => l.name), ['มินิอีเวนต์หน้าห้าง', 'แฟนมีต', 'คอนเสิร์ตใหญ่', 'เวิลด์ทัวร์รอบสุดท้าย']);
  assert.ok(LEVELS.every((l, i) => !i || (l.min >= LEVELS[i - 1].min && l.speed >= LEVELS[i - 1].speed && l.hearts <= LEVELS[i - 1].hearts)));
  assert.equal(new Set(BONUS.map(b => b.act)).size, 4, 'รูปรางวัลท่าไม่ซ้ำกันทุกงาน');
  assert.deepEqual([BONUS.length, BACKDROP.length, LEVELS.map(l => l.boss)], [4, 4, [false, false, false, true]]);
});

test('ป้าตัวแม่: ต้องเบียดสองที ไม้ตายดันได้ครึ่งเดียว', () => {
  const setup = level => { const g = createGame(() => 0.5, 0, Infinity, level), a = g.rivals[0]; g.me.x = g.c; g.me.z = 0.8; a.x = g.c + 0.2; a.z = 2; return { g, a }; };
  const { g, a } = setup(3); g.push(); assert.equal(a.stun, 0, 'ทีแรกยังไม่กระเด็น'); assert.ok(g.drain().some(e => e.type === 'tough')); assert.equal(g.me.shooed, 0);
  g.me.cool = 0; a.x = g.me.x + 0.2; a.z = 2; g.push(); assert.ok(a.stun > 0 && g.me.shooed === 1);
  const normal = setup(2), boss = setup(3); normal.g.special(); boss.g.special(); assert.ok(Math.abs(boss.a.vx) <= Math.abs(normal.a.vx) / 2 && boss.a.stun <= normal.a.stun / 2); assert.ok(boss.a.half > normal.a.half);
});

test('โพสท่า: ไม่มีท่าที่ต้องตรง กดทีเดียวได้แต้มเต็ม ท่ายังวน 3 จาก 12', () => {
  assert.equal(new Set(POSE_NAMES).size, 12);
  const shoot = presses => { const g = createGame(seeded(5), 0, Infinity); g.rivals.forEach(r => { r.on = false; }); g.me.x = g.spot(); g.me.z = 0.6; g.left = 0.5; for (let i = 0; i < presses; i++) g.pose(); while (!g.shots.length) g.tick(0.05, still); return g.shots[0]; };
  assert.deepEqual([shoot(1).total, shoot(2).total, shoot(3).total, shoot(0).total], [4, 4, 4, 3]); assert.equal(createGame(seeded(5)).want, undefined);
  const seen = new Set(); for (let s = 1; s <= 80; s++) createGame(seeded(s)).deck.forEach(p => seen.add(p)); assert.equal(seen.size, 12);
});

test('ฝึกเล่น: ไม่จับเวลา ไม่ถ่ายรูป ผ่านทีละขั้นจนจบ', () => {
  const g = createGame(() => 0.5, 0, Infinity, 0, true), left = g.left, run = (n, dir = still) => { for (let i = 0; i < n; i++) g.tick(1 / 60, dir); };
  assert.equal(g.lesson, 'walk'); run(900); assert.deepEqual([g.lesson, g.left, g.shots.length], ['walk', left, 0]);
  g.special(); g.friends(); assert.deepEqual([g.me.ult, g.pals], [1, 1], 'ยังไม่ถึงขั้นไม้ตาย กดไม่ได้');
  g.me.x = g.c; g.me.z = 0.8; run(2); assert.equal(g.lesson, 'push'); run(120); g.push(); run(2); assert.equal(g.lesson, 'pose');
  g.pose(); run(1); assert.equal(g.lesson, 'ult'); g.special(); run(2); assert.equal(g.lesson, 'light'); assert.equal(g.mode(), 'group'); run(5); assert.equal(g.lesson, 'light'); g.me.x = g.beam; run(2); assert.equal(g.lesson, 'done'); assert.equal(g.shots.length, 0);
});

test('เรียกพลังติ่งแล้วอยู่ในกรอบ: ไม่โดนบัง ไม่โดนหัก ผ่านแน่ แต่อยู่นอกกรอบยังไม่ติด', () => {
  const shot = x => judge({ me: { x, z: 1, vx: 0, vz: 0, stun: 0, pose: 0, posing: 0, cool: 0, dx: 0 }, rivals: [{ id: 'auntie', x, z: 2, half: 0.95, on: true }], c: 0, beam: 0, hazard: null, round: 0, palsOn: true }, [-1.35, 1.35], 'duo');
  const near = shot(-1.35); assert.deepEqual([near.penalty, near.by, near.total >= 2], [false, null, true]);
  assert.equal(shot(5.7).total, 0);
});

test('เลือกเมน: ต้องยืนฝั่งเมนคนนั้นถึงได้แต้มเต็ม ยืนข้างคนอื่นแค่ติดเฟรม', () => {
  const shoot = (level, oshi, dx) => { const g = createGame(() => 0.9, 0, Infinity, level, false, oshi); g.rivals.forEach(r => { r.on = false; }); g.faint = null; g.left = 0.04; g.me.x = g.spot() + dx; g.me.z = 0.7; g.pose(); g.tick(0.05, still); return g.shots[0]; };
  for (const [level, count] of [[1, 2], [2, 4], [3, 4]]) for (let oshi = 0; oshi < count; oshi++) {
    const s = shoot(level, oshi, 0); assert.deepEqual([s.total, s.bonus, s.penalty], [4, true, false], `งาน ${level} เมน ${oshi}`);
  }
  // คู่เมน: ไปยืนฝั่งอีกคนไม่ได้โบนัส และยืนตรงกลางก็ไม่ได้
  const at = oshi => { const g = createGame(() => 0.9, 0, Infinity, 1, false, oshi); return g.spot() - g.c; };
  assert.ok(Math.sign(at(0)) !== Math.sign(at(1)));
  const other = shoot(1, 0, -2 * at(0)); assert.deepEqual([other.bonus, other.total < 4], [false, true]); assert.equal(shoot(1, 0, -at(0)).bonus, false);
});

test('เมนคนเดียวจุดยืนคือกลางเฟรมเหมือนเดิม', () => {
  const g = createGame(() => 0.9, 0, Infinity, 0); assert.equal(g.spot(), g.c);
});

test('ชื่อเมนที่แก้: ว่างใช้ชื่อเดิม ยาวเกินตัด และทุกงานมีเมนครบตามจำนวน', async () => {
  const { cleanNames, DEFAULT_NAMES, NAME_MAX } = await import('../apps/main-shot/src/utils/names.ts'), { castIds } = await import('../apps/main-shot/src/data/gameData.ts');
  const n = cleanNames({ duo: ['   ', 'ก'.repeat(40)], group: ' วงใหม่ ' });
  assert.deepEqual([n.duo[0], n.duo[1].length, n.group, n.band], [DEFAULT_NAMES.duo[0], NAME_MAX, 'วงใหม่', DEFAULT_NAMES.band]);
  assert.deepEqual([0, 1, 2, 3].map(l => castIds(l).length), [1, 2, 4, 4]);
});

const noRivals = g => { g.rivals.forEach(r => { r.on = false; }); g.faint = null; g.zone = null; g.hazard = null; };
const perfect = g => { noRivals(g); g.me.stun = 0; g.me.x = g.mode() === 'group' ? g.beam : g.spot(); g.me.z = 0.7; g.me.posing = 1; g.left = 0.02; g.tick(0.03, still); };
const miss = g => { noRivals(g); g.me.x = 5.7; g.me.z = 4; g.left = 0.02; g.tick(0.03, still); };
const onward = g => { g.left = 0; g.tick(0.01, still); };
const toRound = (g, n) => { while (g.round < n) { perfect(g); onward(g); } };

test('∞: เปลี่ยนงานทุก 5 รูป วนไปเรื่อยๆ เกินแปดรอบ จบเมื่อหัวใจหมด', () => {
  const g = createGame(() => 0.9, 0, undefined, 0, false, 0, true);
  assert.equal(g.hearts, 3);
  for (let i = 0; i < 27; i++) { assert.equal(g.level, Math.floor(i / 5) % 4, `รูปที่ ${i + 1}`); perfect(g); assert.equal(g.shots.at(-1).base, 3, `รูปที่ ${i + 1}`); onward(g); }
  assert.notEqual(g.phase, 'done');
  for (let i = 0; i < 3; i++) { miss(g); onward(g); }
  assert.deepEqual([g.phase, g.hearts, g.shots.length], ['done', 0, 30]);
});
test('∞: เป๊ะ 5 รูปติดได้หัวใจคืน ไม่เกิน 3', () => {
  const g = createGame(() => 0.9, 0, undefined, 0, false, 0, true);
  miss(g); onward(g); assert.equal(g.hearts, 2);
  for (let i = 0; i < 4; i++) { perfect(g); onward(g); } assert.equal(g.hearts, 2);
  perfect(g); assert.equal(g.hearts, 3); onward(g);
  for (let i = 0; i < 5; i++) { perfect(g); onward(g); } assert.equal(g.hearts, 3);
});
test('ป้ากางร่ม: บังกว้างขึ้น เบียดแล้วร่มหุบ', () => {
  const g = createGame(() => 0.9, 0, Infinity, 2); toRound(g, 1);
  const a = g.rivals[0]; assert.ok(a.brolly && a.half > 0.95);
  g.faint = null; a.x = g.me.x + 0.5; a.z = g.me.z + 0.3; a.on = true; g.push(); assert.deepEqual([a.brolly, a.half], [false, 0.95]);
});
test('การ์ดกั้นโซน: ช่วงกั้นเข้าฝั่งนั้นไม่ได้ พอเปิดก่อนชัตเตอร์เข้าได้', () => {
  const g = createGame(() => 0.9, 0, Infinity, 3); toRound(g, 1);
  const side = g.zone.side; g.rivals.forEach(r => { r.on = false; }); g.faint = null;
  g.left = 4; g.me.x = g.c + side * 3; g.me.z = 1; g.tick(0.05, still); assert.ok(g.zone.on && side * (g.me.x - g.c) <= ZONE + 0.01);
  g.left = 1.8; g.me.x = g.c + side * 3; g.tick(0.05, still); assert.ok(!g.zone.on && side * (g.me.x - g.c) > 2);
});
test('โฟโต้การ์ด: เดินไปเก็บได้หนึ่งใบ วางไว้นอกเฟรมคู่', () => {
  const g = createGame(() => 0.9, 0, Infinity, 1); toRound(g, 1); noRivals(g);
  assert.ok(Math.abs(g.card.x - g.to) > 2.7); g.me.x = g.card.x; g.me.z = g.card.z; g.tick(0.02, still); assert.deepEqual([g.cards, g.card], [1, null]);
});

test('ด่านยากเรียกเพื่อนได้ 2 ครั้ง ด่านง่ายครั้งเดียว', () => {
  assert.deepEqual([0, 1, 2, 3].map(l => createGame(() => 0.9, 0, Infinity, l).pals), [1, 1, 2, 2]);
  const g = createGame(() => 0.9, 0, Infinity, 3); g.friends(); g.friends(); assert.equal(g.pals, 1, 'รูปเดียวเรียกซ้ำไม่ได้');
  while (g.round < 1) g.tick(0.05, still); g.me.stun = 0; g.friends(); assert.deepEqual([g.pals, g.palsOn], [0, true]);
});

test('ด่านหลังๆ ป้าเหลือ 2 คน', () => {
  assert.deepEqual([0, 1, 2, 3].map(l => createGame(() => 0.9, 0, Infinity, l).rivals.filter(r => isAunt(r.id) && r.on).length), [3, 3, 2, 2]);
});
