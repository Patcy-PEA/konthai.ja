// ตัวละครหนึ่งตัวในฉาก: ตัว 3D ชุดเดียวกับเกมป้ายเหลือง + ขา หรือรูป sprite ถ้าใส่ไว้ใน gameData
import * as THREE from 'three';
import { LOOK, Person, mat } from '@dolls';
import type { Character } from '../data/gameData.ts';

const cube = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.SphereGeometry(1, 18, 12), cyl = new THREE.CylinderGeometry(1, 1, 1, 14);
export const part = (parent: THREE.Object3D, geo: THREE.BufferGeometry, color: string | THREE.Material, pos: [number, number, number], size: number | [number, number, number] = 1, rot: [number, number, number] = [0, 0, 0]) => {
  const m = new THREE.Mesh(geo, typeof color === 'string' ? mat(color) : color); m.position.set(...pos); m.rotation.set(...rot);
  if (typeof size === 'number') m.scale.setScalar(size); else m.scale.set(...size);
  m.castShadow = m.receiveShadow = true; parent.add(m); return m;
};
export const G = { cube, ball, cyl };

// ---------- ตัวละครใหม่ของเกมนี้ ----------
LOOK.grandma = { skin: '#d2a07c', cloth: () => mat('#b9a3d6'), fat: 1.08, extra(h, b) {
  for (let i = 0; i < 20; i++) { const a = i * 2.4, y = 0.14 + (i / 20) * 0.46, r = 0.54 * Math.sqrt(1 - ((y - 0.1) / 0.72) ** 2); part(h, ball, i % 3 ? '#f1eef0' : '#dcd7de', [Math.cos(a) * r, y, Math.sin(a) * r * 0.85 - 0.12], 0.2); }
  part(h, ball, '#f1eef0', [0, 0.72, -0.22], 0.24);
  [-1, 1].forEach(s => { part(h, new THREE.TorusGeometry(0.17, 0.028, 8, 22), '#e0a81a', [s * 0.21, 0.04, 0.53]); part(h, ball, '#eda49a', [s * 0.31, -0.16, 0.42], [0.1, 0.07, 0.04]); });
  part(b, new THREE.TorusGeometry(0.42, 0.13, 8, 22), '#7a4fa8', [0, 1.36, 0.06], 1, [1.4, 0, 0]);
} };
LOOK.kid = { skin: '#eab892', cloth: () => mat('#ffd447'), fat: 0.98, extra(h, b) {
  part(h, ball, '#2a1a16', [0, 0.17, -0.1], [0.56, 0.48, 0.5]); part(h, ball, '#d4141c', [0, 0.3, -0.05], [0.58, 0.42, 0.54]); part(h, cube, '#d4141c', [0, 0.28, 0.55], [0.62, 0.06, 0.36]);
  [-1, 1].forEach(s => part(h, ball, '#f39a90', [s * 0.3, -0.14, 0.42], [0.11, 0.08, 0.04]));
  part(b, cube, '#2f8fd0', [0, 0.8, -0.62], [0.9, 1, 0.4]); [-1, 1].forEach(s => part(b, cube, '#2f8fd0', [s * 0.34, 0.85, 0.47], [0.13, 1.05, 0.06], [-0.1, 0, 0]));
} };
LOOK.crutch = { skin: '#c78f66', cloth: () => mat('#4fa3a0'), fat: 0.98, extra(h, b) {
  part(h, ball, '#2b1d18', [0, 0.17, -0.1], [0.56, 0.48, 0.5]); part(h, cube, '#fffdf6', [0, 0.27, 0.05], [1.05, 0.2, 1.02]); part(h, cube, '#d4141c', [0.24, 0.28, 0.57], [0.18, 0.06, 0.02]); part(h, cube, '#d4141c', [0.24, 0.28, 0.57], [0.06, 0.18, 0.02]);
  // แขนใส่เฝือกห้อยผ้าคล้อง
  part(b, cube, '#fffdf6', [0.05, 0.62, 0.58], [0.85, 0.34, 0.26], [0, 0, 0.15]); part(b, cube, '#dfe7ea', [-0.2, 1.05, 0.5], [0.12, 0.95, 0.05], [-0.1, 0, -0.45]);
} };
LOOK.backpacker = { skin: '#f0c4a4', cloth: () => mat('#6f8f3f'), fat: 0.95, extra(h, b) {
  part(h, ball, '#d08a3c', [0, 0.17, -0.1], [0.57, 0.48, 0.5]); part(h, cyl, '#e9d9ae', [0, 0.36, -0.02], [0.82, 0.05, 0.8]); part(h, ball, '#e9d9ae', [0, 0.4, -0.02], [0.5, 0.34, 0.48]);
  part(b, cube, '#d2622a', [0, 0.95, -0.75], [1.05, 1.7, 0.6]); part(b, cyl, '#3f6fa8', [0, 1.95, -0.75], [0.2, 1.2, 0.2], [0, 0, Math.PI / 2]); [-1, 1].forEach(s => part(b, cube, '#8f3f18', [s * 0.36, 0.85, 0.46], [0.15, 1.1, 0.06], [-0.1, 0, 0]));
} };
LOOK.runner = { skin: '#b57c54', cloth: () => mat('#22b3c7'), fat: 0.9, extra(h, b) {
  part(h, ball, '#17120f', [0, 0.18, -0.12], [0.55, 0.46, 0.49]); part(h, cyl, '#ff5c8a', [0, 0.24, 0], [0.55, 0.14, 0.55]); part(b, cube, '#fffdf6', [0, 0.8, 0.46], [0.6, 0.5, 0.04], [-0.05, 0, 0]);
  [-1, 1].forEach(s => part(h, ball, '#fffdf6', [s * 0.55, -0.06, 0.05], 0.09));
} };

const PANTS: Record<string, string> = { student: '#1f2c52', creator: '#f0e6d8', gossip: '#7a4a7f', grandma: '#5c3f7d', kid: '#2f5fa8', mom: '#46608a', vendor: '#7a3b2a', bully: '#171215', boss: '#2b1a22', guard: '#24365e', lung: '#4a4a50', uncle: '#7c6a4d', runner: '#17191c' };

export interface Pose {
  x: number; y?: number; z: number; turn?: number; sit?: boolean; speed?: number;
  look?: THREE.Vector3; hands?: [number, number, number]; pole?: boolean; wave?: boolean;
  mood?: number; open?: number; lean?: number; shake?: number; dizzy?: number; asleep?: boolean; roll?: number; phone?: boolean;
}
const FRONT = new THREE.Vector3(0, 3, 9), damp = (r: number, dt: number) => 1 - Math.exp(-r * dt);

export class Figure {
  root = new THREE.Group();
  fresh = true;
  private person?: Person; private legs: { hip: THREE.Group; knee: THREE.Group; s: number }[] = [];
  private sheet?: { tex: THREE.Texture; frames: number; fps: number; mesh: THREE.Mesh; h: number };
  private sit = 0; private size: number; private last = new THREE.Vector3(); private walk = 0; private crutch?: THREE.Object3D; shoe?: THREE.Mesh; private phone?: THREE.Object3D; private down = new THREE.Vector3();
  private look = new THREE.Vector3(); private to = new THREE.Vector3();

  constructor(who: Character, seed: number) {
    this.size = who.scale ?? 1;
    if (who.sprite) {
      const { src, height, frames = 1, fps = 6 } = who.sprite, m = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.05, side: THREE.DoubleSide }), mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m);
      const tex = new THREE.TextureLoader().load(src, t => { const im = t.image as HTMLImageElement; mesh.scale.set(height * (im.width / frames) / im.height, height, 1); });
      tex.colorSpace = THREE.SRGBColorSpace; tex.repeat.x = 1 / frames; m.map = tex; mesh.scale.setScalar(height); this.root.add(mesh); this.sheet = { tex, frames, fps, mesh, h: height }; return;
    }
    const p = this.person = new Person(who.doll, 0, 0, 2.15), pants = PANTS[who.doll] ?? '#33415c'; p.seed = seed; p.rest = (s, out) => out.set(s * 0.66 * p.fat, -0.2, 0.3); this.root.add(p.root);
    for (const s of [-1, 1]) {
      const hip = new THREE.Group(), knee = new THREE.Group(); hip.add(knee); knee.position.y = -0.78; this.root.add(hip); this.legs.push({ hip, knee, s });
      part(hip, cube, pants, [0, -0.36, 0], [0.42, 0.95, 0.44]); part(knee, cube, pants, [0, -0.32, 0], [0.36, 0.72, 0.38]); const shoe = part(knee, cube, who.doll === 'student' ? '#fffdf6' : '#2a2326', [0, -0.74, 0.1], [0.38, 0.18, 0.62]); if (s > 0) this.shoe = shoe;
    }
    const ph = this.phone = new THREE.Group(); part(ph, cube, '#17191c', [0, 0, 0], [0.42, 0.72, 0.06]); this.root.add(ph); ph.rotation.x = -0.5;
    if (who.doll === 'crutch' || who.doll === 'grandma') { const c = this.crutch = new THREE.Group(); part(c, cyl, who.doll === 'crutch' ? '#c9ced2' : '#8a5a2e', [0, 1.15, 0], [0.06, 2.3, 0.06]); part(c, cube, '#4a2f1c', [0, 2.3, 0], [0.12, 0.12, 0.42]); this.root.add(c); }
  }

  /** ส่วนหัว ไว้ติดเหงื่อ น้ำตา */
  get head() { return this.person?.head; }
  get body() { return this.person?.root; }
  headY() { return (this.sheet ? this.sheet.h + 0.1 : 5 - this.sit * 0.6) * this.size; }

  update(dt: number, t: number, o: Pose) {
    const r = this.root, k = damp(o.speed ?? 9, dt); if (this.fresh) { this.fresh = false; this.last.copy(r.position); this.sit = o.sit ? 1 : 0; r.rotation.y = o.turn ?? 0; }
    r.position.x += (o.x - r.position.x) * k; r.position.y += ((o.y ?? 0) - r.position.y) * k; r.position.z += (o.z - r.position.z) * k;
    r.rotation.y += ((o.turn ?? 0) - r.rotation.y) * damp(9, dt); r.rotation.z += ((o.roll ?? 0) - r.rotation.z) * damp(8, dt); this.sit += ((o.sit ? 1 : 0) - this.sit) * damp(14, dt);
    const v = Math.min(1, this.last.distanceTo(r.position) / Math.max(dt, 0.001) / 4); this.last.copy(r.position); this.walk += dt * (6 + v * 8);
    const bob = v * Math.abs(Math.sin(this.walk)) * 0.16; r.scale.setScalar(this.size);
    if (this.sheet) { const s = this.sheet; s.mesh.position.y = s.h / 2 + bob; s.tex.offset.x = Math.floor(t * s.fps) % s.frames / s.frames; return; }
    const p = this.person!, hip = 1.62 - this.sit * 0.62; p.root.position.y = hip + 0.55 + bob;
    for (const { hip: h, knee, s } of this.legs) { const a = Math.sin(this.walk + (s > 0 ? Math.PI : 0)) * 0.7 * v * (1 - this.sit); h.position.set(s * 0.27, hip + bob, 0); h.rotation.x = a - this.sit * 1.5; knee.rotation.x = Math.max(0, -a) + this.sit * 1.5; }
    if (this.crutch) { this.crutch.position.set(0.95, 0, 0.35); this.crutch.rotation.z = -0.08; }
    if (this.phone) { this.phone.visible = !!o.phone; this.phone.position.set(0, hip + 1.05, 1.02); }
    this.look.copy(o.phone ? this.down.set(r.position.x, 1, r.position.z + 2) : o.look ?? FRONT); r.updateMatrixWorld(); r.worldToLocal(this.look);
    let reach: Parameters<Person['update']>[2]['reach'];
    if (o.pole) reach = { to: this.to.set(0.95, 3.15, 0.35), side: 1 };
    else if (o.wave) reach = { to: this.to.set(0, 5.3 + Math.sin(t * 9) * 0.25, 0.4), both: true };
    else if (o.phone) reach = { to: this.to.set(0, hip + 0.85, 0.85), both: true };
    else if (o.hands) reach = { to: this.to.set(...o.hands), both: true };
    else if (this.crutch && !o.sit) reach = { to: this.to.set(0.92, 2.35, 0.4), side: 1 };
    else if (o.sit) reach = { to: this.to.set(0, 1.32, 0.75), both: true };
    p.update(dt, t, { look: this.look, reach, lean: o.lean ?? 0, mood: o.mood ?? 0, open: o.asleep ? 0 : o.open ?? 0, shake: o.shake ?? 0, dizzy: o.dizzy ?? 0 });
    if (o.phone) p.head.rotation.x += 0.2;
    if (o.asleep) { p.head.rotation.x += 0.24 + Math.sin(t * 2) * 0.06; p.head.rotation.z = 0.24; for (const { e, p: pupil } of p.eyes) { e.scale.setScalar(0.001); pupil.scale.set(0.13, 0.02, 0.04); } p.mouth.scale.set(0.09, 0.05 + Math.sin(t * 2) * 0.03, 0.04); }
  }
}
