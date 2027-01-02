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

const GOLD_PIN = '#ffc929';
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
LOOK.superstar = { skin: '#efc19a', cloth: () => mat('#f7f4fb'), fat: 0.96, extra(h, b) {   // พระเอกซุปตาร์ (ตัวละครสมมติ) สูทขาว ผมเสย แว่นดำ
  part(h, ball, '#1b120e', [0, 0.2, -0.1], [0.58, 0.5, 0.52]); part(h, ball, '#1b120e', [0.08, 0.6, 0.18], [0.42, 0.24, 0.34], [0, 0, -0.25]);
  [-1, 1].forEach(s => part(h, cube, '#17191c', [s * 0.2, 0.05, 0.55], [0.3, 0.16, 0.06])); part(h, cube, '#17191c', [0, 0.09, 0.56], [0.12, 0.04, 0.04]); part(h, cube, '#ffffff', [0, -0.27, 0.53], [0.22, 0.06, 0.03]);
  [-1, 1].forEach(s => part(b, cube, '#1f2c52', [s * 0.2, 1.05, 0.5], [0.12, 0.6, 0.05], [0, 0, s * 0.35])); part(b, ball, '#d4141c', [0.34, 1.08, 0.5], 0.1);
} };
LOOK.runner = { skin: '#b57c54', cloth: () => mat('#22b3c7'), fat: 0.9, extra(h, b) {
  part(h, ball, '#17120f', [0, 0.18, -0.12], [0.55, 0.46, 0.49]); part(h, cyl, '#ff5c8a', [0, 0.24, 0], [0.55, 0.14, 0.55]); part(b, cube, '#fffdf6', [0, 0.8, 0.46], [0.6, 0.5, 0.04], [-0.05, 0, 0]);
  [-1, 1].forEach(s => part(h, ball, '#fffdf6', [s * 0.55, -0.06, 0.05], 0.09));
} };

LOOK.genz = { skin: '#f0c7a6', cloth: () => mat('#8fd14f'), fat: 1.06, extra(h, b) {   // ผมชมพู ฮู้ดเขียว หูฟังครอบ
  part(h, ball, '#ff7ac8', [0, 0.18, -0.1], [0.58, 0.5, 0.52]); for (let i = 0; i < 5; i++) part(h, ball, i % 2 ? '#7fd8ff' : '#ff7ac8', [-0.34 + i * 0.17, 0.32, 0.35], [0.12, 0.18, 0.1]);
  part(h, new THREE.TorusGeometry(0.6, 0.05, 8, 24, Math.PI), '#fffdf6', [0, 0.08, 0]); [-1, 1].forEach(s => part(h, ball, '#6d35a8', [s * 0.6, 0, 0], [0.12, 0.22, 0.2]));
  part(b, new THREE.TorusGeometry(0.42, 0.17, 8, 20), '#79b83f', [0, 1.36, -0.05], 1, [1.35, 0, 0]); part(b, cube, '#17191c', [0, 0.75, 0.46], [0.6, 0.24, 0.04], [-0.05, 0, 0]);
} };
LOOK.office = { skin: '#dba67e', cloth: () => mat('#a9c4e8'), fat: 1, extra(h, b) {   // เชิ้ต บัตรพนักงาน ตาคล้ำ
  part(h, ball, '#241a17', [0, 0.18, -0.1], [0.56, 0.47, 0.5]); part(h, ball, '#241a17', [0.12, 0.42, 0.26], [0.38, 0.14, 0.2]);
  [-1, 1].forEach(s => { part(h, ball, '#a77fa0', [s * 0.2, -0.07, 0.45], [0.13, 0.05, 0.04]); part(b, cube, '#d4141c', [s * 0.13, 1.1, 0.48], [0.05, 0.6, 0.03], [-0.12, 0, s * 0.35]); });
  part(b, cube, '#fffdf6', [0, 0.72, 0.52], [0.36, 0.46, 0.04]); part(b, ball, '#dba67e', [0, 0.78, 0.54], [0.09, 0.1, 0.02]); part(b, cube, '#1746a2', [0, 0.57, 0.545], [0.28, 0.07, 0.01]);
} };
LOOK.worker = { skin: '#f0c7a6', cloth: () => mat('#e9dff5'), fat: 0.96, extra(h, b) {   // สาวออฟฟิศของเต็มมือ ผมยาว สูทม่วงอ่อน กระเป๋าสองใบ แก้วเก็บเย็นว่างเปล่า
  part(h, ball, '#4a2c20', [0, 0.17, -0.12], [0.58, 0.5, 0.5]); [-1, 1].forEach(s => { part(h, ball, '#4a2c20', [s * 0.48, -0.4, -0.08], [0.18, 0.5, 0.2]); part(b, cube, '#6d35a8', [s * 0.3, 0.75, 0.42], [0.34, 1, 0.1], [-0.06, 0, s * 0.06]); });
  part(b, cube, '#c9832f', [0.85, 0.2, 0.1], [0.3, 0.6, 0.6]); part(b, cube, '#f08fb0', [-0.85, 0.15, 0.1], [0.3, 0.7, 0.55]); part(b, cyl, '#8fc6e0', [0.1, 0.75, 0.62], [0.13, 0.42, 0.13], [0.5, 0, 0.5]);
} };
LOOK.farang = { skin: '#f59a86', cloth: () => mat('#fffdf6'), fat: 1.24, extra(h, b) {   // ฝรั่งแดดเผา เครายาว กล้องห้อยคอ
  part(h, ball, '#f2c94c', [0, 0.18, -0.12], [0.57, 0.47, 0.5]); part(h, ball, '#e0b23c', [0, -0.36, 0.26], [0.36, 0.26, 0.26]); part(h, ball, '#a83a3a', [0, -0.27, 0.51], [0.1, 0.03, 0.03]);
  [-1, 1].forEach(s => { part(h, cube, '#17191c', [s * 0.21, 0.44, 0.4], [0.34, 0.16, 0.05], [-0.5, 0, 0]); part(b, cube, '#17191c', [s * 0.24, 1.12, 0.47], [0.05, 0.62, 0.03], [-0.12, 0, s * 0.35]); });
  part(b, cube, '#2a2d33', [0, 0.76, 0.58], [0.5, 0.36, 0.22]); part(b, cyl, '#6f7783', [0, 0.76, 0.72], [0.14, 0.12, 0.14], [Math.PI / 2, 0, 0]);
} };
LOOK.nurse = { skin: '#ecc0a0', cloth: () => mat('#7fd3d0'), fat: 0.96, extra(h, b) {   // พยาบาลเพิ่งออกเวร
  part(h, ball, '#2b1d18', [0, 0.17, -0.12], [0.57, 0.49, 0.5]); part(h, ball, '#2b1d18', [0, 0.34, -0.55], 0.24); part(h, cube, '#fffdf6', [0, 0.62, 0.08], [0.5, 0.2, 0.3], [-0.2, 0, 0]); part(h, cube, '#d4141c', [0, 0.63, 0.24], [0.14, 0.05, 0.03], [-0.2, 0, 0]);
  part(b, new THREE.TorusGeometry(0.33, 0.035, 8, 24), '#2a2d33', [0, 1.18, 0.38], 1, [-0.5, 0, 0]); part(b, cyl, '#c9ced2', [0, 0.84, 0.54], [0.09, 0.05, 0.09], [Math.PI / 2, 0, 0]);
} };
LOOK.chef = { skin: '#d69a72', cloth: () => mat('#fffdf6'), fat: 1.2, extra(h, b) {   // เชฟเพิ่งปิดร้าน
  part(h, ball, '#2b1d18', [0, 0.12, -0.12], [0.55, 0.45, 0.48]); part(h, cyl, '#fffdf6', [0, 0.52, -0.02], [0.46, 0.34, 0.46]); [0, 1, 2, 3, 4].forEach(i => part(h, ball, '#fffdf6', [Math.cos(i * 1.257) * 0.26, 0.86, Math.sin(i * 1.257) * 0.26], 0.3));
  [-1, 1].forEach(s => part(h, cube, '#2b1d18', [s * 0.13, -0.18, 0.54], [0.26, 0.07, 0.05], [0, 0, s * 0.35])); part(b, new THREE.TorusGeometry(0.36, 0.1, 8, 20), '#d4141c', [0, 1.38, 0.05], 1, [1.4, 0, 0]);
  [0.4, 0.7, 1].forEach(y => [-1, 1].forEach(s => part(b, ball, '#2a2d33', [s * 0.16, y, 0.52], 0.045)));
} };
LOOK.engineer = { skin: '#a9714b', cloth: () => mat('#f47b20'), fat: 1.1, extra(h, b) {   // พี่วิศวะหมวกเหลือง
  part(h, new THREE.SphereGeometry(0.62, 22, 12, 0, 6.3, 0, 1.5), '#ffd12e', [0, 0.14, -0.03]); part(h, cyl, '#ffd12e', [0, 0.18, 0.06], [0.72, 0.05, 0.74]); part(h, cube, '#17100c', [0, -0.18, 0.54], [0.32, 0.08, 0.05]);
  [0.5, 0.95].forEach(y => part(b, cube, mat('#f4f7c8', { emissive: '#777755' }), [0, y, 0.02], [1.24, 0.13, 0.98])); part(b, cyl, '#8fc6e0', [-0.3, 1.28, 0.42], [0.06, 0.4, 0.06]);
} };

LOOK.pregnant = { skin: '#e8b691', cloth: () => mat('#f08fb0'), fat: 1, extra(h, b) {   // คนท้อง เข็มกลัด
  part(h, ball, '#3a221a', [0, 0.16, -0.12], [0.58, 0.5, 0.5]); [-1, 1].forEach(s => part(h, ball, '#3a221a', [s * 0.5, -0.35, -0.05], [0.16, 0.42, 0.18])); part(h, ball, '#d4141c', [0.36, 0.5, 0.2], 0.13);
  part(b, ball, '#f08fb0', [0, 0.45, 0.42], [0.62, 0.6, 0.62]); part(b, cyl, '#fffdf6', [-0.3, 1.05, 0.46], [0.15, 0.04, 0.15], [Math.PI / 2, 0, 0]); part(b, ball, '#d4141c', [-0.3, 1.05, 0.49], 0.07);
} };
LOOK.uni = { skin: '#dca27c', cloth: () => mat('#fffdf6'), fat: 0.94, extra(h, b) {   // เด็กมหาลัย เชิ้ตหลุดเนกไทเบี้ยว ผมตั้ง
  part(h, ball, '#4a2416', [0, 0.18, -0.1], [0.57, 0.48, 0.5]); for (let i = 0; i < 6; i++) part(h, new THREE.ConeGeometry(0.15, 0.4, 5), '#4a2416', [-0.38 + i * 0.15, 0.64, 0.12 - (i % 2) * 0.15], 1, [0.25, 0, 0.45 - i * 0.18]);
  part(b, cube, '#7a1f2b', [0.06, 0.82, 0.5], [0.17, 0.8, 0.05], [-0.08, 0, 0.22]); part(b, ball, GOLD_PIN, [-0.3, 1.02, 0.46], 0.07); part(b, cube, '#26324a', [0, 0.75, -0.6], [0.85, 0.95, 0.35]);
} };
LOOK.streamer = { skin: '#6f4530', cloth: () => mat('#ff5f3d'), fat: 1.02, extra(h, b) {   // ฝรั่งสายไลฟ์ หมวกกลับหลัง แว่นเหลือง ลำโพงห้อยคอ
  part(h, ball, '#17100c', [0, 0.14, -0.12], [0.56, 0.46, 0.5]); part(h, ball, '#22b3c7', [0, 0.27, -0.06], [0.58, 0.42, 0.54]); part(h, cube, '#1a8fa0', [0, 0.26, -0.62], [0.6, 0.06, 0.34]);
  [-1, 1].forEach(s => { part(h, new THREE.TorusGeometry(0.18, 0.04, 8, 22), GOLD_PIN, [s * 0.21, 0.04, 0.53]); part(b, cyl, '#17191c', [s * 0.2, 0.72, 0.6], [0.15, 0.06, 0.15], [Math.PI / 2, 0, 0]); part(b, cube, '#fff3b0', [s * 0.32, 1.1, 0.42], [0.14, 0.14, 0.05], [0, 0, 0.6]); }); part(h, cyl, GOLD_PIN, [0, 0.04, 0.55], [0.03, 0.1, 0.03], [0, 0, Math.PI / 2]);
  part(b, cube, '#3a3f4a', [0, 0.72, 0.52], [0.86, 0.44, 0.14]);
} };

// ชุดอื่นของคนเดิม ให้โบกี้ดูคนเยอะไม่ซ้ำหน้า
LOOK.auntie2 = { ...LOOK.auntie, skin: '#b87c55', cloth: () => mat('#2f9e6b') };
LOOK.lung2 = { ...LOOK.lung, skin: '#c48a61', cloth: () => mat('#2f6fb3'), fat: 1.15 };
LOOK.gossip2 = { ...LOOK.gossip, skin: '#e3b48f', cloth: () => mat('#f2a7c3'), fat: 1.02 };

/** ย่อทุกคนเท่ากัน เล็กลง = ใส่เบาะและคนได้มากขึ้น */
const BODY = 0.8;
export const PANTS: Record<string, string> = { fangirl: '#17161c', student: '#1f2c52', uni: '#22262e', streamer: '#5f7fae', genz: '#c9b48a', office: '#2b2f3a', farang: '#d0643c', nurse: '#5fb8b4', engineer: '#3f5f8f', creator: '#f0e6d8', gossip: '#7a4a7f', grandma: '#5c3f7d', kid: '#2f5fa8', mom: '#46608a', vendor: '#7a3b2a', bully: '#171215', boss: '#2b1a22', guard: '#24365e', lung: '#4a4a50', uncle: '#7c6a4d', runner: '#17191c', superstar: '#f7f4fb' };

export interface Pose {
  x: number; y?: number; z: number; turn?: number; sit?: boolean; speed?: number;
  look?: THREE.Vector3; hands?: [number, number, number]; /** มือข้างเดียว: ข้าง (-1 ซ้ายจอ, 1 ขวาจอ) แล้วพิกัด */ one?: [-1 | 1, number, number, number]; pole?: boolean; wave?: boolean;
  mood?: number; open?: number; lean?: number; shake?: number; dizzy?: number; asleep?: boolean; roll?: number; /** กระโดดเตะ: ขาข้างไหนเหยียดออก (-1 ซ้ายจอ, 1 ขวาจอ) */ kick?: -1 | 1; squat?: number; stance?: number; spread?: number; phone?: boolean; ticket?: boolean; /** ยกมือถือแนบหูคุยสาย */ call?: boolean;
}
const FRONT = new THREE.Vector3(0, 3, 9), damp = (r: number, dt: number) => 1 - Math.exp(-r * dt);

export class Figure {
  root = new THREE.Group(); doll: string;
  fresh = true;
  private person?: Person; private legs: { hip: THREE.Group; knee: THREE.Group; s: number }[] = [];
  private sheet?: { tex: THREE.Texture; frames: number; fps: number; mesh: THREE.Mesh; h: number };
  private sit = 0; private size: number; private last = new THREE.Vector3(); private walk = 0; private crutch?: THREE.Object3D; shoe?: THREE.Mesh; private phone?: THREE.Object3D; private held?: THREE.Mesh; private down = new THREE.Vector3();
  private look = new THREE.Vector3(); private to = new THREE.Vector3();

  constructor(who: Character, seed: number) {
    this.size = (who.scale ?? 1) * BODY; this.doll = who.doll;
    if (who.sprite) {
      const { src, height, frames = 1, fps = 6 } = who.sprite, m = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.05, side: THREE.DoubleSide }), mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m);
      const tex = new THREE.TextureLoader().load(src, t => { const im = t.image as HTMLImageElement; mesh.scale.set(height * (im.width / frames) / im.height, height, 1); });
      tex.colorSpace = THREE.SRGBColorSpace; tex.repeat.x = 1 / frames; m.map = tex; mesh.scale.setScalar(height); this.root.add(mesh); this.sheet = { tex, frames, fps, mesh, h: height }; return;
    }
    const p = this.person = new Person(who.doll, 0, 0, 2.15), pants = PANTS[who.doll] ?? '#33415c'; p.seed = seed; p.rest = (s, out) => out.set(s * 0.66 * p.fat, -0.2, 0.3); this.root.add(p.root);
    for (const s of [-1, 1]) {
      const hip = new THREE.Group(), knee = new THREE.Group(); hip.add(knee); knee.position.y = -0.78; this.root.add(hip); this.legs.push({ hip, knee, s });
      part(hip, cube, pants, [0, -0.36, 0], [0.42, 0.95, 0.44]); part(knee, cube, pants, [0, -0.32, 0], [0.36, 0.72, 0.38]); const shoe = part(knee, cube, who.doll === 'student' || who.doll === 'fangirl' ? '#fffdf6' : '#2a2326', [0, -0.74, 0.1], [0.38, 0.18, 0.62]); if (s > 0) this.shoe = shoe;
    }
    const ph = this.phone = new THREE.Group(); this.held = part(ph, cube, '#17191c', [0, 0, 0], [0.42, 0.72, 0.06]); this.root.add(ph); ph.rotation.x = -0.5;
    if (who.doll === 'crutch' || who.doll === 'grandma') { const c = this.crutch = new THREE.Group(); part(c, cyl, who.doll === 'crutch' ? '#c9ced2' : '#8a5a2e', [0, 1.15, 0], [0.06, 2.3, 0.06]); part(c, cube, '#4a2f1c', [0, 2.3, 0], [0.12, 0.12, 0.42]); this.root.add(c); }
  }

  /** ส่วนหัว ไว้ติดเหงื่อ น้ำตา */
  get head() { return this.person?.head; }
  get body() { return this.person?.root; }
  get arms() { return this.person?.arms; }
  headY() { return (this.sheet ? this.sheet.h + 0.1 : 5 - this.sit * 0.6) * this.size; }

  update(dt: number, t: number, o: Pose) {
    const r = this.root, k = damp(o.speed ?? 9, dt); if (this.fresh) { this.fresh = false; this.last.copy(r.position); this.sit = o.sit ? 1 : 0; r.rotation.y = o.turn ?? 0; }
    r.position.x += (o.x - r.position.x) * k; r.position.y += ((o.y ?? 0) - r.position.y) * k; r.position.z += (o.z - r.position.z) * k;
    r.rotation.y += ((o.turn ?? 0) - r.rotation.y) * damp(9, dt); r.rotation.z += ((o.roll ?? 0) - r.rotation.z) * damp(8, dt); this.sit += ((o.sit ? 1 : 0) - this.sit) * damp(14, dt);
    const v = Math.min(1, this.last.distanceTo(r.position) / Math.max(dt, 0.001) / 4); this.last.copy(r.position); this.walk += dt * (6 + v * 8);
    const bob = v * Math.abs(Math.sin(this.walk)) * 0.16; r.scale.setScalar(this.size);
    if (this.sheet) { const s = this.sheet; s.mesh.position.y = s.h / 2 + bob; s.tex.offset.x = Math.floor(t * s.fps) % s.frames / s.frames; return; }
    const p = this.person!, squat = o.squat ?? 0, stance = o.stance ?? 0, hip = 1.62 - this.sit * 0.62 - squat - (1 - Math.cos(stance)) * 1.5; p.root.position.y = hip + 0.55 + bob;
    for (const { hip: h, knee, s } of this.legs) { const a = Math.sin(this.walk + (s > 0 ? Math.PI : 0)) * 0.7 * v * (1 - this.sit); h.position.set(s * 0.27, hip + bob, 0); h.rotation.x = a - this.sit * 1.5 - squat * 1.5; h.rotation.z = s * stance; knee.rotation.x = Math.max(0, -a) + this.sit * 1.5 + squat * 2.6;
      if (o.kick) { const out = s === o.kick; h.rotation.x = out ? -0.25 : -0.9; h.rotation.z = out ? s * 1.5 : s * 0.15; knee.rotation.x = out ? 0 : 2.1; } }
    if (this.crutch) { this.crutch.position.set(0.95, 0, 0.35); this.crutch.rotation.z = -0.08; }
    if (o.ticket) o = { ...o, phone: true }; if (this.held) { this.held.material = mat(o.ticket ? '#ffc929' : o.call ? '#e8434a' : '#17191c'); this.held.scale.set(o.ticket ? 0.95 : 0.42, o.ticket ? 0.55 : 0.72, 0.06); }
    if (this.phone) { this.phone.visible = !!(o.phone || o.call); this.phone.position.set(o.call ? 0.66 : 0, hip + (o.call ? 2.3 : 1.05), o.call ? 0.55 : 1.02); this.phone.scale.setScalar(o.call ? 1.45 : 1); this.phone.rotation.set(o.call ? 0 : -0.5, o.call ? 0.5 : 0, o.call ? -0.3 : 0); }
    if (o.call) o = { ...o, phone: false };
    this.look.copy(o.phone ? this.down.set(r.position.x + Math.sin(r.rotation.y) * 2, 1, r.position.z + Math.cos(r.rotation.y) * 2) : o.look ?? FRONT); r.updateMatrixWorld(); r.worldToLocal(this.look);
    let reach: Parameters<Person['update']>[2]['reach'];
    if (o.call) reach = { to: this.to.set(0.76, hip + 1.95, 0.42), side: 1 };
    else if (o.one) reach = { to: this.to.set(o.one[1], o.one[2], o.one[3]), side: o.one[0] };
    else if (o.pole) reach = { to: this.to.set(0.95, 3.15, 0.35), side: 1 };
    else if (o.wave) reach = { to: this.to.set(0, 5.3 + Math.sin(t * 9) * 0.25, 0.4), both: true };
    else if (o.phone) reach = { to: this.to.set(0, hip + 0.85, 0.85), both: true };
    else if (o.hands) reach = { to: this.to.set(...o.hands), both: true, spread: o.spread };
    else if (this.crutch && !o.sit) reach = { to: this.to.set(0.92, 2.35, 0.4), side: 1 };
    else if (o.sit) reach = { to: this.to.set(0, 1.32, 0.75), both: true };
    p.update(dt, t, { look: this.look, reach, lean: o.lean ?? 0, mood: o.mood ?? 0, open: o.asleep ? 0 : o.open ?? 0, shake: o.shake ?? 0, dizzy: o.dizzy ?? 0 });
    if (o.phone) p.head.rotation.x += 0.2;
    if (o.call) p.head.rotation.z = -0.14 + Math.sin(t * 5) * 0.03;
    if (o.asleep) { p.head.rotation.x += 0.24 + Math.sin(t * 2) * 0.06; p.head.rotation.z = 0.24; for (const { e, p: pupil } of p.eyes) { e.scale.setScalar(0.001); pupil.scale.set(0.13, 0.02, 0.04); } p.mouth.scale.set(0.09, 0.05 + Math.sin(t * 2) * 0.03, 0.04); }
  }
}

/** รวมชิ้นนิ่งเป็นก้อนใหญ่ ลดจำนวนครั้งสั่งวาดต่อเฟรม สีเก็บไว้ที่จุดยอด จึงรวมข้ามสีได้ ใช้กับของที่ไม่ขยับรายชิ้นเท่านั้น ถ้ามีการเปลี่ยนสีวัสดุทีหลังให้ส่ง recolor = false (รวมเฉพาะวัสดุเดียวกัน) */
export function bake(parent: THREE.Object3D, recolor = true) {
  const groups = new Map<string, THREE.Mesh[]>(), flat = (m: THREE.Material): m is THREE.MeshStandardMaterial => recolor && m.type === 'MeshStandardMaterial' && !m.transparent && !(m as THREE.MeshStandardMaterial).map && !(m as THREE.MeshStandardMaterial).flatShading && (m as THREE.MeshStandardMaterial).emissive.getHex() === 0;
  for (const o of parent.children) { const m = o as THREE.Mesh & { isInstancedMesh?: boolean }; if (!m.isMesh || m.isInstancedMesh || m.children.length || !m.visible || Array.isArray(m.material)) continue; const x = m.material, key = `${flat(x) ? `${x.roughness}/${x.metalness}/${x.side}` : x.uuid}/${m.castShadow}${m.receiveShadow}`; groups.set(key, [...(groups.get(key) ?? []), m]); }
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const first = list[0]!, base = first.material as THREE.Material, paint = flat(base);
    const geos = list.map(m => { m.updateMatrix(); const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix); if (paint) { const c = (m.material as THREE.MeshStandardMaterial).color, data = new Float32Array(g.getAttribute('position').count * 3); for (let i = 0; i < data.length; i += 3) data.set([c.r, c.g, c.b], i); g.setAttribute('color', new THREE.BufferAttribute(data, 3)); } return g; }), all = new THREE.BufferGeometry();
    for (const name of paint ? ['position', 'normal', 'uv', 'color'] : ['position', 'normal', 'uv']) { const size = geos[0]!.getAttribute(name).itemSize, data = new Float32Array(geos.reduce((n, g) => n + g.getAttribute(name).array.length, 0)); let at = 0; for (const g of geos) { data.set(g.getAttribute(name).array as Float32Array, at); at += g.getAttribute(name).array.length; } all.setAttribute(name, new THREE.BufferAttribute(data, size)); }
    const material = paint ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: base.roughness, metalness: base.metalness, side: base.side }) : base, one = new THREE.Mesh(all, material); one.castShadow = first.castShadow; one.receiveShadow = first.receiveShadow; parent.remove(...list); parent.add(one); geos.forEach(g => g.dispose());
  }
}
