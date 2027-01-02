import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import { bake } from '../games/yellow-tag/bake.js';

const paint = color => new THREE.MeshStandardMaterial({ color });
const put = (parent, geo, m, x = 0) => { const o = new THREE.Mesh(geo, m); o.position.x = x; parent.add(o); return o; };
const box = () => new THREE.BoxGeometry(1, 1, 1);

test('รวมชิ้นต่างสีเป็นก้อนเดียว ตำแหน่ง สี และรูปทรงยังอยู่ครบ', () => {
  const g = new THREE.Group(), soup = box().toNonIndexed(); // มีทั้งแบบมีและไม่มี index
  put(g, box(), paint('#ff0000'), -3); put(g, soup, paint('#0000ff'), 3); bake(g);
  assert.equal(g.children.length, 1);
  const geo = g.children[0].geometry; geo.computeBoundingBox();
  assert.deepEqual([geo.boundingBox.min.x, geo.boundingBox.max.x], [-3.5, 3.5]);
  assert.equal(geo.index.count, 36 * 2);
  assert.equal(Math.max(...geo.index.array), geo.getAttribute('position').count - 1);
  const c = geo.getAttribute('color');
  assert.deepEqual([c.getX(0), c.getZ(0)], [1, 0]);
  assert.deepEqual([c.getX(c.count - 1), c.getZ(c.count - 1)], [0, 1]);
});

test('ชิ้นที่สั่งเก็บไว้ ชิ้นที่ซ่อน และวัสดุหลายด้าน ไม่ถูกรวม', () => {
  const g = new THREE.Group(), m = paint('#fff'), eye = put(g, box(), m), hidden = put(g, box(), m), dice = put(g, box(), [m, m, m, m, m, m]);
  hidden.visible = false; put(g, box(), m); put(g, box(), m); bake(g, true, new Set([eye]));
  assert.ok([eye, hidden, dice].every(o => o.parent === g));
  assert.equal(g.children.length, 4);
});

test('วัสดุมีลายหรือสั่งไม่ย้ายสี รวมเฉพาะวัสดุตัวเดียวกันและใช้วัสดุเดิม', () => {
  for (const [m, recolor] of [[new THREE.MeshBasicMaterial({ color: '#fff' }), true], [paint('#fff'), false]]) {
    const g = new THREE.Group(); put(g, box(), m); put(g, box(), m); put(g, box(), m.clone()); bake(g, recolor);
    assert.equal(g.children.length, 2);
    assert.ok(g.children.some(o => o.material === m && o.geometry.getAttribute('uv')));
  }
});
