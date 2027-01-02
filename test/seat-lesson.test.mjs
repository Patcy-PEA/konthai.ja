import test from 'node:test';
import assert from 'node:assert/strict';
import { createLesson } from '../apps/seat-war/src/game/lesson.ts';

const run = (g, sec) => { const out = []; for (let t = 0; t < sec; t += 1 / 60) { g.tick(1 / 60); out.push(...g.drain()); } return out; };

test('รอบสอน: แต่ละขั้นรอจนกว่าจะกดถูก ไม่หมดเวลา ไม่เสียแต้ม', () => {
  const g = createLesson(3);
  const sit = run(g, 60); assert.equal(g.step, 'sit'); assert.ok(g.offer && !g.offer.decoy); assert.equal(g.seat, null); assert.equal(g.score, 0); assert.ok(sit.some(e => e.type === 'offer'));
  g.dash(); assert.equal(g.seat, null); assert.equal(g.offer.blocked, false); run(g, 0.5); // ครั้งแรกคือขอทาง
  g.dash(); assert.notEqual(g.seat, null); run(g, 2); assert.equal(g.step, 'yield'); assert.ok(g.visit?.real);
  run(g, 60); assert.ok(g.visit?.real); assert.equal(g.karma, 98); assert.equal(g.over, false); // 98 = หักตอนพุ่งนั่ง รอนานแค่ไหนก็ไม่ลดต่อ
  g.yieldSeat(); run(g, 2); assert.equal(g.step, 'warn'); assert.ok(g.prank && !g.prank.done);
  const k = g.karma; run(g, 60); assert.equal(g.step, 'warn'); assert.equal(g.karma, k); assert.ok(g.prank && !g.prank.done);
  g.warn(); assert.equal(g.stats.warns, 1); run(g, 4); assert.equal(g.prank, null); assert.equal(g.step, 'exit'); assert.equal(g.station, 3); assert.equal(g.doorsOpen, true);
  run(g, 60); assert.equal(g.over, false); assert.equal(g.doorsOpen, true);
  g.getOff(); g.getOff(); assert.equal(g.over, false); // ขอทางสองที
  g.getOff(); assert.equal(g.over, true); assert.equal(g.wrong, false); assert.equal(g.missed, false);
});
test('รอบสอน: ลุกก่อนมีคนมา หรือแกล้งหลับ ก็ยังเรียนต่อได้', () => {
  const g = createLesson(3); run(g, 1); g.dash(); run(g, 0.5); g.dash(); run(g, 0.1); g.yieldSeat(); run(g, 3);
  assert.equal(g.step, 'yield'); assert.notEqual(g.seat, null); assert.ok(g.visit?.real);
  g.sleep(true); run(g, 30); assert.equal(g.over, false); assert.ok(g.visit?.real);
});

test('รอบสอน: กดพุ่งนั่งก่อนเบาะว่าง ปุ่มไม่ล็อกค้าง', () => {
  const g = createLesson(3); g.dash(); run(g, 2); g.dash(); run(g, 1); g.dash(); assert.notEqual(g.seat, null);
});
