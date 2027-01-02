// คลิปโบนัสท้ายด่าน: เรากับเมนหนึ่งคน ถ่าย close-up รูปเดียว ท่าเปลี่ยนตามด่าน
import * as THREE from 'three';
import type { Pose } from '@seat/scene/figure.ts';
import { part } from '@seat/scene/figure.ts';
import { mat } from '@dolls';
import type { ActorId, BonusAct } from '../data/gameData.ts';
import { Actor, board, cube } from './actor.ts';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), GAP = 0.53;
/** วินาที: เริ่มซูมเข้า, เริ่มแอ็ค, ลั่นชัตเตอร์ */
export const BONUS_AT = { zoom: 1.7, start: 2.1, shot: 4.8 };
type Act = 'hi' | BonusAct;
const ease = (k: number) => { const x = THREE.MathUtils.clamp(k, 0, 1); return x * x * (3 - 2 * x); };

const shape = new THREE.Shape(); shape.moveTo(0, -0.3); shape.bezierCurveTo(-0.5, 0.02, -0.26, 0.36, 0, 0.14); shape.bezierCurveTo(0.26, 0.36, 0.5, 0.02, 0, -0.3);
const HEART = new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 4, curveSegments: 14 }).translate(0, 0, -0.04), GRIN = new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
const heart = (color: string) => new THREE.Mesh(HEART, mat(color, { roughness: 0.3 }));
/** ฉากหลังชมพูฟุ้ง โบเก้ไฟกลมกับหัวใจ */
function glow() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const c = cv.getContext('2d')!, g = c.createRadialGradient(512, 512, 30, 512, 512, 460); g.addColorStop(0, '#fff2d9'); g.addColorStop(0.45, '#ffc3d6'); g.addColorStop(1, '#ef7fae'); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 190; i++) {
    const x = (i * 197) % 1024, y = (i * 331) % 1024, r = 7 + (i * 37) % 27; c.globalAlpha = 0.16 + (i % 4) * 0.07; c.fillStyle = ['#ffffff', '#ffe38a', '#ff8fbf'][i % 3]!; c.beginPath();
    if (i % 4 === 0) { c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.8, y - r * 1.2, x, y - r * 0.35); c.bezierCurveTo(x + r * 0.8, y - r * 1.2, x + r * 1.7, y - r * 0.1, x, y + r); } else c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Bonus {
  s = new THREE.Scene(); t = 0; private chosen: BonusAct;
  at = V(0, 0, 0); from = V(0, 0, 0); hw = 1; hv = 1;
  private calm: boolean; private card: THREE.Group; private pair: { a: Actor; side: -1 | 1; pop: THREE.Mesh; thumbs: { at: THREE.Vector3; q: THREE.Quaternion }[] }[]; private floats: THREE.Mesh[] = [];

  constructor(idol: ActorId, chosen: BonusAct, sign: string, calm: boolean) {
    this.calm = calm; this.chosen = chosen; const S = this.s; S.background = new THREE.Color('#ef7fae'); const sun = new THREE.DirectionalLight('#fff4e4', 1.7), rim = new THREE.DirectionalLight('#ff9cc8', 1.3); sun.position.set(-3, 6, 8); rim.position.set(5, 5, -4);
    S.add(new THREE.HemisphereLight('#ffffff', '#e0a5b5', 2), sun, rim); const wall = part(S, new THREE.PlaneGeometry(20, 20), new THREE.MeshBasicMaterial({ map: glow(), toneMapped: false }), [0, 3.3, -5]); wall.castShadow = false;
    this.pair = ([[new Actor('me', 1), -1], [new Actor(idol, 2), 1]] as const).map(([a, side]) => { const pop = heart('#ff2f63'); S.add(a.root, pop); a.root.position.set(side * GAP, 0, 0); if (a.fig.head) { const h = a.fig.head; part(h, GRIN, '#7a1420', [0, -0.2, 0.49], [0.19, 0.16, 0.08]); part(h, cube, '#ffffff', [0, -0.225, 0.55], [0.27, 0.05, 0.06]); } return { a, side, pop, thumbs: a.fig.arms!.map(x => ({ at: x.hand.children[5]!.position.clone(), q: x.hand.children[5]!.quaternion.clone() })) }; });
    this.card = board(sign, 1.5, 0.86, '#2a1238', '#ffe14d', '#ff5fa8'); this.pair[0]!.a.root.add(this.card);
    for (let i = 0; i < 12; i++) { const h = heart(['#ff6f9f', '#ffd35c', '#ffffff'][i % 3]!); S.add(h); this.floats.push(h); }
    this.update(0);
  }

  /** ก่อนถึงเวลาเป็นช่วงทักทาย จากนั้นค้างท่าของด่านนี้ */
  private act(): [Act, number] { return this.t <= BONUS_AT.start ? ['hi', 0] : [this.chosen, BONUS_AT.start]; }
  /** ไปวินาทีลั่นชัตเตอร์ ท่านิ่งและตาไม่กะพริบ */
  settle() { const at = BONUS_AT.shot; if (this.t < at - 0.1) { this.t = at - 1.6; for (let i = 0; i < 40; i++) this.update(0.04); } while (this.blinking()) this.t += 0.02; this.update(0); }
  private blinking() { return [1, 2].some(seed => (this.t * 0.7 + seed * 1.7) % 3.1 < 0.12); }

  private pose(act: Act, side: -1 | 1): Pose {
    const { t, calm } = this, base = { x: side * GAP, z: 0, turn: side * -0.1, roll: side * 0.035, look: V(side * -0.3, 3.3, 12), open: 0.3, mood: -0.35 };
    if (act === 'hi') return { x: side * (GAP + 0.12), y: calm ? 0 : Math.abs(Math.sin(t * 6 + side)) * 0.09, z: 0, turn: side * -0.35, look: V(-side * 3, 3.4, 3), one: [side, side * (1 + Math.sin(t * 10) * 0.14), 3.95, 0.45], open: 0.25, mood: -0.1 };
    if (act === 'heart') return { ...base, one: [side, side * 0.72, 3.5, 0.9] };
    // ต่อครึ่งหัวใจคนละมือด้านใน ยกเหนือหัวตรงกลาง
    if (act === 'big') return { ...base, x: side * GAP, one: [side < 0 ? 1 : -1, -side * 0.45, 4.35, 0.35], roll: side * -0.05, open: 0.6 };
    // เราชูป้ายสองมือ เมนชี้ป้าย
    if (act === 'sign') return side < 0 ? { ...base, x: -GAP - 0.1, hands: [0.05, 2.5, 1.08], spread: 0.6, open: 0.6 } : { ...base, x: GAP + 0.12, one: [-1, -0.5, 3.44, 0.95], turn: -0.2, roll: -0.03 };
    return { ...base, x: side * (GAP - 0.05), one: [side, side * 0.56, 3.45, 1], roll: side * 0.02 };
  }

  update(dt: number) {
    this.t += dt; const { t, calm } = this, [act, since] = this.act(), on = act !== 'hi', near = calm ? 1 : ease((t - BONUS_AT.zoom) / 1.5), k = on ? ease((t - since - 0.25) / 0.35) : 0;
    this.pair.forEach(({ a, side, pop, thumbs }) => {
      a.update(dt, t, this.pose(act, side), act === 'heart' ? 'heart' : act === 'peace' ? 'peace' : 'smile'); const { head, arms } = a.fig; pop.visible = false; if (!head || !arms) return;
      if (on) head.rotation.z += side * (act === 'peace' ? 0.05 : 0.13);
      arms.forEach((arm, i) => { const hand = arm.hand as THREE.Group & { fingers: THREE.Group[] }, thumb = hand.children[5]!; thumb.position.copy(thumbs[i]!.at); thumb.quaternion.copy(thumbs[i]!.q); hand.fingers.forEach(f => { f.rotation.y = 0; }); });
      const point = act === 'sign' && side > 0, arm = arms[(side < 0) !== point ? 0 : 1]!, hand = arm.hand as THREE.Group & { fingers: THREE.Group[] }, thumb = hand.children[5]!;
      // เมนชี้ป้าย: นิ้วชี้เหยียด ที่เหลือกำ
      if (point) { hand.rotation.set(0.15, -0.9, 0, 'YXZ'); hand.fingers.forEach((f, i) => { f.rotation.x = i === 3 ? 0 : 1.7 * k; }); return; }
      if (act === 'sign') return;
      if (act === 'big') { const inner = arms[side < 0 ? 1 : 0]!.hand; pop.visible = side < 0 && k > 0.5; if (pop.visible) { a.root.updateMatrixWorld(true); inner.getWorldPosition(pop.position); pop.position.set(0, pop.position.y + 0.38, pop.position.z); pop.scale.setScalar(1.5 * ease((k - 0.5) * 2)); } return; }
      // มือตั้งขึ้น: มินิฮาร์ทไขว้นิ้วชี้กับนิ้วโป้ง หรือชูสองนิ้ว
      hand.rotation.set(-Math.PI / 2, 0, act === 'peace' ? side * 0.12 : 0); hand.scale.setScalar(1.2); hand.scale.x *= -side; if (act === 'hi') return;
      if (act === 'heart') { hand.fingers.forEach((f, i) => f.rotation.set(i === 3 ? 0.12 * k : 0.1 + 1.75 * k, i === 3 ? 0.42 * k : 0, 0)); thumb.position.set(0.2, -0.05, 0.2); thumb.quaternion.setFromUnitVectors(UP, V(-0.42, -0.1, 1).normalize()); }
      else { hand.fingers.forEach((f, i) => f.rotation.set(i > 1 ? 0 : 1.85 * k, i === 3 ? 0.24 : i === 2 ? -0.2 : 0, 0)); thumb.position.set(0.02, -0.13, 0.13); thumb.quaternion.setFromUnitVectors(UP, V(-1, 0, 0.25).normalize()); }
      pop.visible = act === 'heart' && k > 0.5; if (pop.visible) { a.root.updateMatrixWorld(true); hand.getWorldPosition(pop.position); pop.position.y += 0.5 + (calm ? 0 : Math.sin(t * 5 + side) * 0.02); pop.position.x += side * -0.03; pop.scale.setScalar(0.62 * ease((k - 0.5) * 2)); }
    });
    this.card.visible = act === 'sign'; if (this.card.visible) { this.card.position.set(0.05, 2.2 + 0.62 * k, 0.92); this.card.rotation.set(-0.08, 0, calm ? 0.03 : 0.03 + Math.sin(t * 5) * 0.025); }
    this.floats.forEach((h, i) => { const f = ((calm ? 2 : t) * 0.35 + i * 0.37) % 4.2; h.visible = on; h.position.set((i % 2 ? 1 : -1) * (1.3 + (i * 0.53) % 1.9), 1.7 + f, -1.6 - (i % 3) * 0.5); h.scale.setScalar(0.5 + (i % 3) * 0.2); h.rotation.set(0, Math.sin(t + i) * 0.5, Math.sin(t * 0.8 + i) * 0.25); });
    this.at.set(0, 2.55 + near * 0.6, 0); this.from.set((1 - near) * 1.4, 3 + near * 0.2, 13); this.hw = 2.2 - near * 0.88; this.hv = 2.2 - near * 0.85;
  }
  dispose() { this.s.traverse(o => { if (o instanceof THREE.Mesh) { const m = o.material as THREE.MeshBasicMaterial; if (m.map) m.map.dispose(); } }); }
}
