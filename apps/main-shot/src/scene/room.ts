// ห้องนั่งเล่นไว้แขวนกรอบทอง เรนเดอร์เป็นภาพนิ่งตามสัดส่วนจอ
import * as THREE from 'three';

/** กล่องขอบมน ไว้ทำเบาะ */
function soft(w: number, h: number, d: number, r: number) {
  const g = new THREE.BoxGeometry(w, h, d, 12, 12, 12), p = g.attributes.position!, v = new THREE.Vector3(), core = new THREE.Vector3(), half = new THREE.Vector3(w / 2 - r, h / 2 - r, d / 2 - r), low = half.clone().negate();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); core.copy(v).clamp(low, half); v.sub(core); if (v.lengthSq() > 0) v.setLength(r); v.add(core); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
/** ความสูงของห้องที่เห็นในภาพ (หน่วยฉาก) */
const H = 10;
export function room(aspect: number) {
  const s = new THREE.Scene(), w = H * aspect, wide = aspect > 1.1, half = w / 2, paint = (color: string, roughness = 0.9) => new THREE.MeshStandardMaterial({ color, roughness });
  const put = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rot: [number, number, number] = [0, 0, 0]) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(...rot); o.castShadow = o.receiveShadow = true; s.add(o); return o; };
  const box = (x: number, y: number, z: number, a: number, b: number, c: number, m: THREE.Material, r = 0) => put(r ? soft(a, b, c, r) : new THREE.BoxGeometry(a, b, c), m, x, y, z);
  const wall = paint('#d9c4ab'), trim = paint('#e4d3bd'), oak = paint('#a97648', 0.55), brass = new THREE.MeshStandardMaterial({ color: '#d9a441', metalness: 0.7, roughness: 0.3 });
  s.background = new THREE.Color('#d9c4ab'); box(0, 5, -0.25, 60, 30, 0.5, wall);
  // คิ้วบัวผนังเรียบๆ บัวพื้น พื้นไม้
  const step = 4.6; for (let i = -6; i <= 6; i++) { const x = i * step, a = 3.9, y0 = 2.1, y1 = 11; for (const e of [-1, 1]) box(x + e * a / 2, (y0 + y1) / 2, 0.03, 0.09, y1 - y0, 0.09, trim); box(x, y0, 0.03, a + 0.09, 0.09, 0.09, trim); }
  box(0, 1.15, 0.08, 60, 0.7, 0.16, trim); for (let i = 0; i < 9; i++) box(0, 0.7, 0.4 + i * 0.82, 60, 0.2, 0.79, paint(['#9c6b42', '#a87549', '#946239'][i % 3]!, 0.6));
  // โซฟา หมอน (จอกว้างอยู่ใต้แผงปุ่ม จอแคบอยู่กลาง)
  const sx = wide ? half * 0.47 : 0, len = wide ? 6.4 : Math.min(5.4, w * 0.95), cloth = paint('#5f7f78'), pad = paint('#6d8f87');
  box(sx, 1.25, 1.7, len, 0.7, 2, cloth, 0.2); box(sx, 1.95, 0.95, len, 1.7, 0.6, cloth, 0.26); for (const e of [-1, 1]) { box(sx + e * len / 2, 1.55, 1.7, 0.6, 1.3, 2.05, cloth, 0.26); box(sx + e * len * 0.235, 1.72, 1.85, len * 0.46, 0.42, 1.8, pad, 0.18); box(sx + e * len * 0.4, 0.85, 2.4, 0.14, 0.4, 0.14, oak); }
  const left = box(sx - len * 0.34, 2.4, 1.65, 1.15, 1.05, 0.42, paint('#e2a93b'), 0.2); left.rotation.set(-0.25, 0.1, 0.16); const right = box(sx + len * 0.35, 2.36, 1.65, 1.05, 0.95, 0.42, paint('#d97f8c'), 0.2); right.rotation.set(-0.25, -0.1, -0.2);
  if (wide) {
    // โคมตั้งพื้น กับต้นไม้
    const lx = half * 0.94, px = half * 0.05; put(new THREE.CylinderGeometry(0.5, 0.55, 0.1, 32), brass, lx, 0.86, 1); put(new THREE.CylinderGeometry(0.05, 0.05, 5, 12), brass, lx, 3.3, 1); put(new THREE.CylinderGeometry(0.5, 0.85, 1.1, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#fff0d2', emissive: '#ffcf87', emissiveIntensity: 0.55, side: THREE.DoubleSide }), lx, 6, 1);
    const lamp = new THREE.PointLight('#ffc87a', 14, 7); lamp.position.set(lx, 5.9, 1.3); s.add(lamp);
    put(new THREE.CylinderGeometry(0.5, 0.36, 0.85, 28), paint('#f0e6d8'), px, 1.22, 1.3); const leaf = paint('#3f7350', 0.6); for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.25 + (i % 4) * 0.16, tall = 0.9 + (i % 5) * 0.32, o = put(new THREE.SphereGeometry(1, 14, 10), leaf, px + Math.cos(a) * r, 1.75 + tall * 0.75, 1.3 + Math.sin(a) * r * 0.6); o.scale.set(0.2, tall * 0.6, 0.07); o.rotation.set(Math.sin(a) * 0.35, a, -Math.cos(a) * 0.5); }
  }
  // แดดลอดหน้าต่างบานตาราง: ตัวบังแสงอยู่หน้าผนัง กล้องมองไม่เห็นแต่ทอดเงา
  const veil = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), wx = wide ? half * 0.3 : 0.2, vz = 9, block = (x: number, y: number, a: number, b: number) => { box(wx + x, 9.6 + y, vz, a, b, 0.1, veil).receiveShadow = false; };
  block(-12.6, 0, 20, 40); block(12.6, 0, 20, 40); block(0, 13.4, 5.4, 20); block(0, -13.4, 5.4, 20); block(0, 0, 0.22, 7); block(0, 0.9, 5.4, 0.2); block(0, -1.5, 5.4, 0.2);
  const sun = new THREE.DirectionalLight('#ffe2b0', 2.6); sun.position.set(wx + 5, 15.2, 18); sun.target.position.set(wx - 3.6, 4.6, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.normalBias = 0.03; Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 18, bottom: -18, near: 1, far: 50 });
  const fill = new THREE.DirectionalLight('#fff3e2', 0.7); fill.position.set(-4, 9, 14); s.add(sun, sun.target, fill, new THREE.HemisphereLight('#fffaf0', '#b89a80', 1.7));
  const cam = new THREE.PerspectiveCamera(THREE.MathUtils.radToDeg(2 * Math.atan(H / 2 / 34)), aspect, 1, 80); cam.position.set(0, H / 2, 34); cam.lookAt(0, H / 2, 0); return { s, cam };
}
