// ตัวละครหนึ่งตัว: ตุ๊กตา 3D หรือรูปจาก sprite sheet ถ้าใส่ src ไว้ใน SHEETS
import * as THREE from 'three';
import { LOOK, mat } from '@dolls';
import { Figure, G, PANTS, part, type Pose } from '@seat/scene/figure.ts';
import { SHEETS, type ActorId, type Cell, type OutfitId } from '../data/gameData.ts';

const { ball, cube, cyl } = G, cone = new THREE.ConeGeometry(1, 1, 5);
/** ช่อผมปลายแหลม จุดหมุนอยู่โคน ปลายชี้ลง */
const TUFT = new THREE.LatheGeometry([[0, 0.12], [0.55, 0], [0.9, -0.2], [1, -0.42], [0.72, -0.72], [0.34, -0.9], [0, -1]].map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 14);
/** ดาราสมมติ: ผมเซ็ตปัดข้าง ตาคม แจ็กเก็ตเวทีเปิดอก สร้อยโซ่ อินทรธนู */
const idol = (hair: string, cloth: string, trim: string, skin = '#f3cdb0', style: 'curtain' | 'sweep' | 'bob' | 'cap' = 'curtain', shine = hair, inner = '#15131c') => ({ skin, cloth: () => mat(cloth, { roughness: 0.32 }), fat: 0.88, extra(h: THREE.Group, b: THREE.Group) {
  const sides = [-1, 1], metal = mat(trim, { metalness: 0.65, roughness: 0.25 }), silver = mat('#e4e9f0', { metalness: 0.7, roughness: 0.22 }), dark = mat(inner, { roughness: 0.28 }), tuft = (x: number, y: number, z: number, tilt: number, len: number, w = 0.13, color = hair, back = -0.1) => part(h, TUFT, color, [x, y, z], [w, len, w * 0.62], [back, 0, tilt]);
  const fan = (list: number[][]) => list.forEach(([x, y, z, tilt, len, w], i) => tuft(x!, y!, z!, tilt!, len!, w, i % 2 ? shine : hair));
  part(h, ball, hair, [0, 0.2, -0.1], [0.59, 0.5, 0.53]);
  // แสกกลางปล่อยข้าง / ปัดข้างโชว์หน้าผาก / หน้าม้าซอย
  if (style === 'curtain') { sides.forEach(s => { fan([[s * 0.03, 0.66, 0.36, s * 1.0, 0.56, 0.15], [s * 0.05, 0.62, 0.42, s * 0.8, 0.58, 0.11], [s * 0.3, 0.5, 0.32, s * 0.45, 0.62, 0.14], [s * 0.45, 0.3, 0.16, s * 0.12, 0.62, 0.15]]); tuft(s * 0.38, 0.05, -0.3, s * 0.35, 0.62, 0.2); tuft(s * 0.12, 0.05, -0.42, s * 0.15, 0.68, 0.2); }); }
  if (style === 'sweep') { part(h, ball, hair, [0.04, 0.5, 0], [0.5, 0.3, 0.46]); fan([[-0.26, 0.6, 0.4, 1.32, 0.8, 0.13], [-0.24, 0.66, 0.36, 1.55, 0.86, 0.14], [-0.22, 0.56, 0.44, 1.05, 0.66, 0.1], [-0.2, 0.74, 0.26, 1.85, 0.8, 0.15], [-0.26, 0.6, 0.38, -0.5, 0.4, 0.11], [-0.2, 0.8, 0.12, 2.15, 0.66, 0.15], [-0.3, 0.66, 0.24, -0.95, 0.46, 0.13]]); sides.forEach(s => { part(h, ball, inner, [s * 0.49, 0.06, -0.08], [0.1, 0.22, 0.28]); tuft(s * 0.2, 0.02, -0.4, s * 0.2, 0.55, 0.2); }); }
  if (style === 'bob') { fan([[-0.3, 0.6, 0.34, 0.05, 0.46, 0.13], [-0.17, 0.66, 0.42, 0.2, 0.5, 0.13], [-0.02, 0.68, 0.45, 0.42, 0.52, 0.13], [0.12, 0.66, 0.43, 0.66, 0.5, 0.13], [0.26, 0.58, 0.36, 0.6, 0.5, 0.13]]); sides.forEach(s => { fan([[s * 0.45, 0.4, 0.14, s * 0.16, 0.9, 0.16], [s * 0.5, 0.3, -0.06, s * 0.3, 0.84, 0.17]]); tuft(s * 0.18, 0.05, -0.42, s * 0.12, 0.7, 0.22); }); }
  if (style === 'cap') { part(h, ball, inner, [0, 0.3, -0.05], [0.61, 0.42, 0.56]); part(h, cube, inner, [0, 0.3, 0.55], [0.62, 0.06, 0.36]); part(h, cube, metal, [0, 0.45, 0.47], [0.2, 0.14, 0.05], [-0.5, 0, 0]); sides.forEach(s => fan([[s * 0.42, 0.24, 0.28, s * 0.1, 0.5, 0.1], [s * 0.26, 0.24, 0.44, s * 0.35, 0.34, 0.09]])); }
  // เปลือกตากับอายไลเนอร์ ให้ตาคมไม่ตกใจ
  sides.forEach(s => { part(h, ball, skin, [s * 0.2, 0.165, 0.445], [0.185, 0.09, 0.115]); part(h, ball, '#241a1c', [s * 0.21, 0.1, 0.525], [0.15, 0.018, 0.045], [0, s * 0.3, s * 0.14]); part(h, ball, '#ffb3b8', [s * 0.32, -0.14, 0.42], [0.09, 0.045, 0.04]); part(h, ball, silver, [s * 0.56, -0.17, 0.04], 0.05); });
  part(h, cube, silver, [0.57, -0.31, 0.04], [0.045, 0.2, 0.045]);
  // เสื้อใน ปกแจ็กเก็ต ขอบโลหะ สร้อย เข็มขัด
  part(b, cyl, dark, [0, 0.42, 0], [0.3, 1.56, 0.425]);
  sides.forEach(s => { part(b, cube, dark, [s * 0.27, 0.98, 0.385], [0.17, 0.62, 0.06], [-0.12, s * 0.35, s * -0.24]); part(b, cube, metal, [s * 0.265, 0.33, 0.375], [0.035, 1.05, 0.05], [0, s * 0.4, 0]); part(b, ball, metal, [s * 0.47, 1.4, 0], [0.24, 0.06, 0.2], [0, 0, s * -0.3]); for (let i = 0; i < 4; i++) part(b, cyl, metal, [s * (0.66 + (i % 2) * 0.02), 1.26, -0.13 + i * 0.09], [0.022, 0.17, 0.022]); });
  part(b, new THREE.TorusGeometry(0.17, 0.02, 8, 28), silver, [0, 1.2, 0.36], [1, 1.1, 1], [-0.45, 0, 0]); part(b, cube, silver, [0, 0.97, 0.45], [0.08, 0.11, 0.04], [0, 0, 0.78]);
  part(b, ball, metal, [-0.33, 0.86, 0.42], [0.075, 0.075, 0.04]); part(b, new THREE.TorusGeometry(0.17, 0.014, 6, 20, Math.PI), silver, [0.33, 0.62, 0.4], 1, [0, 0.5, Math.PI]);
  part(b, cyl, '#15131c', [0, -0.42, 0], [0.5, 0.13, 0.42]); part(b, cube, silver, [0, -0.42, 0.43], [0.18, 0.15, 0.04]);
} });
/** ชุดตัวเอก: แขนเสื้อ ลำตัว ขา กระโปรง (ยาวเท่าไร บานแค่ไหน) */
const SKIN = '#f4cfb4', DRESS: Record<OutfitId, { sleeve: string; torso: string; legs: string; skirt?: { color: string; len: number; flare: number } }> = {
  crop: { sleeve: '#4cc3ff', torso: '#4cc3ff', legs: '#17161c' },
  skirt: { sleeve: '#fffaf0', torso: '#fffaf0', legs: SKIN, skirt: { color: '#ff6fb5', len: 0.95, flare: 0.92 } },
  cami: { sleeve: SKIN, torso: '#ffd84d', legs: '#4f7fb8' },
  dress: { sleeve: '#ff6b5e', torso: '#ff6b5e', legs: SKIN, skirt: { color: '#ff6b5e', len: 1.1, flare: 1.05 } },
  leather: { sleeve: '#1b1a20', torso: '#1b1a20', legs: '#1b1a20' },
  princess: { sleeve: '#ffb3d6', torso: '#ff8fc4', legs: '#fffaf0', skirt: { color: '#ffb3d6', len: 1.75, flare: 1.35 } },
  bride: { sleeve: '#fffdf8', torso: '#fffdf8', legs: '#fffdf8', skirt: { color: '#fffdf8', len: 1.75, flare: 1.3 } },
  doll: { sleeve: SKIN, torso: '#1b1a20', legs: SKIN, skirt: { color: '#e0242c', len: 0.72, flare: 0.9 } },
};
let worn: OutfitId = 'crop';
/** เลือกชุดให้ตุ๊กตาตัวเอกตัวถัดไปที่สร้าง */
export function wearNext(id: OutfitId) { const was = worn; worn = id; PANTS.fangirl = DRESS[id].legs; return was; }
/** กระโปรงบานจากเอว ชายระบายเป็นคลื่น */
function skirt(b: THREE.Group, color: string, len: number, flare: number, hem?: string) {
  const g = new THREE.CylinderGeometry(0.5, flare, 1, 40, 4, true), p = g.attributes.position!; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = 1 + Math.sin(Math.atan2(z, x) * 10) * 0.05 * (0.5 - p.getY(i)); p.setX(i, x * k); p.setZ(i, z * k * 0.9); } g.computeVertexNormals();
  part(b, g, new THREE.MeshStandardMaterial({ color, roughness: 0.65, side: THREE.DoubleSide }), [0, -0.28 - len / 2, 0], [1, len, 1]);
  if (hem) part(b, new THREE.TorusGeometry(1, 0.05, 8, 40), hem, [0, -0.28 - len, 0], [flare * 1.01, flare * 0.92, 1], [Math.PI / 2, 0, 0]);
}
Object.assign(LOOK, {
  // ตัวเอก: สาวเก๋สายคอนเสิร์ต เปลี่ยนชุดได้
  fangirl: { skin: SKIN, cloth: () => mat(DRESS[worn].sleeve, { roughness: worn === 'leather' ? 0.25 : 0.7 }), fat: 0.86, extra(h: THREE.Group, b: THREE.Group) {
    const hair = '#4a2a20', d = DRESS[worn], gold = mat('#ffcf3f', { metalness: 0.5, roughness: 0.3 }), silver = '#e8ecf2', sides = [-1, 1];
    part(h, ball, hair, [0, 0.19, -0.1], [0.59, 0.52, 0.54]); part(h, ball, hair, [0, -0.35, -0.38], [0.52, 0.85, 0.24]);
    sides.forEach(s => { part(h, ball, hair, [s * 0.49, -0.42, 0.04], [0.15, 0.74, 0.2]); part(h, ball, '#ff9fb0', [s * 0.31, -0.14, 0.43], [0.11, 0.065, 0.04]); part(h, ball, '#ffe27a', [s * 0.57, -0.24, 0.1], 0.065); });
    part(h, ball, '#d9506a', [0, -0.27, 0.515], [0.11, 0.045, 0.04]); (b.children[0] as THREE.Mesh).material = mat(d.torso, { roughness: worn === 'leather' ? 0.25 : 0.7 });
    const hoop = (color: string) => part(h, new THREE.TorusGeometry(1, 0.09, 8, 28, Math.PI), color, [0, 0.14, 0.1], [0.6, 0.58, 0.9]);
    const bow = (g: THREE.Group, color: string, x: number, y: number, z: number, k = 1) => { sides.forEach(s => part(g, ball, color, [x + s * 0.15 * k, y, z], [0.16 * k, 0.11 * k, 0.07 * k], [0, 0, s * 0.35])); part(g, ball, color, [x, y, z + 0.03], 0.065 * k); };
    const crown = (n: number, size: number) => { part(h, cyl, gold, [0, 0.68, -0.04], [0.32, 0.1, 0.3]); for (let i = 0; i < n; i++) { const t = (i / (n - 1) - 0.5) * 2.4; part(h, cone, gold, [Math.sin(t) * 0.31, 0.72 + size / 2, -0.04 + Math.cos(t) * 0.29], [0.075, size, 0.075]); part(h, ball, i % 2 ? '#ff6fb5' : '#8fe0ff', [Math.sin(t) * 0.33, 0.68, -0.04 + Math.cos(t) * 0.32], 0.045); } };
    const bag = () => { part(b, cube, '#a8672f', [0.06, 0.78, 0.53], [0.14, 1.15, 0.05], [-0.04, 0, -0.55]); part(b, cube, '#a8672f', [0.56, 0.3, 0.38], [0.34, 0.4, 0.22]); part(b, cube, '#ffd873', [0.56, 0.36, 0.5], [0.1, 0.07, 0.03]); };
    const cross = () => { part(b, cube, silver, [-0.12, 0.93, 0.55], [0.05, 0.22, 0.03]); part(b, cube, silver, [-0.12, 0.96, 0.55], [0.15, 0.05, 0.03]); };
    if (worn === 'crop') { hoop(d.sleeve); part(b, cyl, '#17161c', [0, 0.62, 0], [0.56, 0.56, 0.5]); part(b, cyl, SKIN, [0, 0.24, 0], [0.54, 0.22, 0.48]); bag(); cross(); }
    if (worn === 'skirt') { skirt(b, d.skirt!.color, d.skirt!.len, d.skirt!.flare, '#fffaf0'); part(b, cyl, '#d94a92', [0, -0.26, 0], [0.5, 0.13, 0.43]); bow(h, '#ff6fb5', 0.3, 0.6, 0.12, 1.5); bow(b, '#ff6fb5', 0, 1.18, 0.5, 1.1); }
    if (worn === 'cami') { part(b, cyl, SKIN, [0, 1.22, 0], [0.51, 0.36, 0.42]); sides.forEach(s => part(b, cube, '#ffd84d', [s * 0.24, 1.22, 0.41], [0.07, 0.44, 0.05], [-0.15, 0, 0])); part(b, cyl, '#3f6aa0', [0, -0.42, 0], [0.5, 0.34, 0.43]); part(b, cube, '#ffd873', [0, -0.36, 0.44], [0.12, 0.1, 0.03]); part(h, cube, '#17161c', [0, 0.45, 0.42], [0.76, 0.05, 0.05]); sides.forEach(s => part(h, ball, '#26232b', [s * 0.2, 0.45, 0.42], [0.18, 0.13, 0.06])); bag(); }
    if (worn === 'dress') { skirt(b, d.skirt!.color, d.skirt!.len, d.skirt!.flare, '#fffaf0'); part(b, cyl, '#fffaf0', [0, -0.18, 0], [0.505, 0.12, 0.435]); for (let i = 0; i < 9; i++) { const t = (i % 5 - 2) * 0.42 + (i > 4 ? 0.2 : 0); part(b, ball, '#fffaf0', [Math.sin(t) * 0.53, i > 4 ? 0.85 : 0.35, Math.cos(t) * 0.44], [0.07, 0.07, 0.03]); part(b, ball, '#fffaf0', [Math.sin(t) * 0.8, i > 4 ? -1.05 : -0.7, Math.cos(t) * (i > 4 ? 0.79 : 0.65)], [0.08, 0.08, 0.04]); } for (let i = 0; i < 5; i++) part(h, ball, '#fff', [0.42 + Math.cos(i * 1.257) * 0.11, 0.48 + Math.sin(i * 1.257) * 0.11, 0.3], [0.08, 0.08, 0.04]); part(h, ball, '#ffc929', [0.42, 0.48, 0.33], 0.06); }
    // แขนตุ๊กตาพองที่ไหล่ กระโปรงสั้นแดง เบเร่ต์เอียง
    if (worn === 'doll') { skirt(b, d.skirt!.color, d.skirt!.len, d.skirt!.flare); part(b, cyl, '#a8141c', [0, -0.26, 0], [0.5, 0.14, 0.43]); sides.forEach(s => { part(b, ball, d.torso, [s * 0.55, 1.16, 0], [0.33, 0.3, 0.31]); part(b, ball, '#e0242c', [s * 0.66, 0.96, 0.05], 0.07);
        for (const [x, y, z] of [[0, 0.1, 0.3], [0.2, -0.08, 0.22], [-0.18, -0.06, 0.24], [0.28, 0.12, 0.08], [0.05, 0.27, 0.1]] as const) part(b, ball, '#fff', [s * (0.55 + x), 1.16 + y, z], 0.045); });
      // จุดโพลก้าสี่แถวรอบตัว เยื้องกันแถวเว้นแถว
      for (let row = 0; row < 4; row++) for (let i = 0; i < 10; i++) { const t = (i + (row % 2) / 2) * Math.PI / 5; part(b, ball, '#fff', [Math.sin(t) * 0.53, 0.1 + row * 0.3, Math.cos(t) * 0.45], [0.06, 0.06, 0.035], [0, t, 0]); }
      bow(b, '#e0242c', 0, 1.18, 0.5, 1.1);
      part(h, ball, '#c2161f', [0.1, 0.68, -0.08], [0.66, 0.2, 0.6], [0, 0, -0.2]); part(h, cyl, '#8f0f16', [0.02, 0.6, -0.04], [0.45, 0.07, 0.43], [0, 0, -0.2]); part(h, ball, '#8f0f16', [0.15, 0.9, -0.08], 0.07); }
    if (worn === 'leather') { part(b, cube, '#d4141c', [0, 0.6, 0.42], [0.34, 1.3, 0.12]); sides.forEach(s => { part(b, cube, silver, [s * 0.2, 0.5, 0.49], [0.035, 1.35, 0.04]); part(b, cube, '#2b2933', [s * 0.31, 1.12, 0.44], [0.24, 0.42, 0.07], [-0.2, 0, s * 0.45]); for (let i = 0; i < 3; i++) part(b, cone, silver, [s * (0.36 + i * 0.1), 1.45 - i * 0.05, 0.02], [0.05, 0.16, 0.05]); }); part(b, cyl, '#2b2933', [0, -0.42, 0], [0.51, 0.14, 0.44]); part(b, cube, silver, [0, -0.42, 0.45], [0.2, 0.15, 0.04]); part(h, ball, '#1b1a20', [0, 0.36, -0.04], [0.61, 0.36, 0.56]); part(h, cube, '#1b1a20', [0, 0.36, 0.56], [0.6, 0.05, 0.3]); cross(); }
    if (worn === 'princess') { skirt(b, '#ff8fc4', d.skirt!.len, d.skirt!.flare, '#ffcf3f'); skirt(b, d.skirt!.color, 1, 1.12, '#fffaf0'); sides.forEach(s => part(b, ball, d.sleeve, [s * 0.52, 1.18, 0], [0.3, 0.27, 0.29])); part(b, cyl, gold, [0, -0.2, 0], [0.51, 0.09, 0.44]); part(b, ball, '#8fe0ff', [0, 1.02, 0.5], [0.1, 0.12, 0.05]); crown(7, 0.26); }
    if (worn === 'bride') { skirt(b, d.skirt!.color, d.skirt!.len, d.skirt!.flare, '#f3e3c4'); skirt(b, '#fff6e6', 0.55, 0.85); part(b, cyl, '#f3e3c4', [0, -0.2, 0], [0.51, 0.1, 0.44]); for (let i = 0; i < 7; i++) { const t = (i - 3) * 0.3; part(b, ball, '#fff', [Math.sin(t) * 0.4, 1.3 - Math.cos(t) * 0.14, 0.34 + Math.cos(t) * 0.1], 0.055); }
      part(h, new THREE.CylinderGeometry(0.5, 1, 1, 28, 1, true, Math.PI * 0.62, Math.PI * 0.76), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }), [0, -0.55, -0.05], [1.3, 2.5, 0.85]).castShadow = false; crown(5, 0.18); [-0.22, 0, 0.22].forEach((x, i) => part(b, ball, ['#ff9ccc', '#fff', '#ff6fb5'][i]!, [x, -0.18, 0.48], 0.11)); }
  } },
  pal1: { ...LOOK.student, cloth: () => mat('#ff9f43') }, pal2: { ...LOOK.genz, cloth: () => mat('#ff6fb5') }, pal3: { ...LOOK.student, cloth: () => mat('#7be05a') }, faint: { ...LOOK.creator, cloth: () => mat('#f2ead8') },
  auntie3: { ...LOOK.auntie, cloth: () => mat('#e8761e') },
  duoA: idol('#dfe3ee', '#1d1b2c', '#ffc929', '#f3cdb0', 'curtain', '#ffffff', '#3a3654'), duoB: idol('#f58fc0', '#fffaf0', '#b98be0', '#f7d6bd', 'bob', '#ffc0dc', '#4a3566'),
  band1: idol('#24479e', '#5b2a96', '#e4e9f0', '#f0c7a6', 'sweep', '#4f86f0'), band2: idol('#e9b94c', '#5b2a96', '#ffc929', '#f6d3b8', 'curtain', '#ffe08a'), band3: idol('#17121a', '#5b2a96', '#ffc929', '#d9a27a', 'cap'), band4: idol('#d9483c', '#5b2a96', '#e4e9f0', '#f3cdb0', 'sweep', '#ff8a70'),
});
const DOLL: Record<ActorId, { doll: string; scale?: number }> = { duoA: { doll: 'duoA', scale: 1.06 }, duoB: { doll: 'duoB' }, band1: { doll: 'band1' }, band2: { doll: 'band2', scale: 1.05 }, band3: { doll: 'band3', scale: 1.04 }, band4: { doll: 'band4' }, auntie: { doll: 'auntie', scale: 1.02 }, auntie2: { doll: 'auntie2', scale: 0.98 }, auntie3: { doll: 'auntie3', scale: 1.05 }, staff: { doll: 'office', scale: 1.04 }, me: { doll: 'fangirl' }, lens: { doll: 'genz', scale: 0.98 }, bomb: { doll: 'creator', scale: 0.98 }, pal1: { doll: 'pal1' }, pal2: { doll: 'pal2', scale: 0.94 }, pal3: { doll: 'pal3', scale: 1.03 }, faint: { doll: 'faint', scale: 0.96 } };

export class Actor {
  root: THREE.Group; fig: Figure;
  private card?: { mesh: THREE.Mesh; tex: THREE.Texture; body: THREE.Object3D[] };
  private id: ActorId;
  /** ขยายจากขนาดปกติ (ป้าตัวแม่) ตุ๊กตาเขียนขนาดทับทุกเฟรม จึงคูณหลังอัปเดต */
  grow = 1;
  constructor(id: ActorId, seed: number) {
    this.id = id; this.fig = new Figure(DOLL[id], seed); this.root = this.fig.root; const s = SHEETS[id];
    if (s.src) new THREE.TextureLoader().load(s.src, tex => {
      const im = tex.image as HTMLImageElement, w = im.width / s.cols, h = im.height / s.rows; tex.colorSpace = THREE.SRGBColorSpace; tex.repeat.set(1 / s.cols, 1 / s.rows);
      const body = [...this.root.children], mesh = part(this.root, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide }), [0, s.height / 2 / 0.8, 0], [s.height * w / h / 0.8, s.height / 0.8, 1]);
      this.card = { mesh, tex, body };
    });
  }
  update(dt: number, t: number, pose: Pose, cell: Cell) {
    this.fig.update(dt, t, pose); this.root.scale.multiplyScalar(this.grow); const c = this.card; if (!c) return;
    // มีรูปแล้ว ซ่อนตุ๊กตา ให้รูปหันหน้าหากล้องเสมอ
    const s = SHEETS[this.id], i = Math.max(0, (s.cells as readonly string[]).indexOf(cell)); for (const o of c.body) o.visible = false;
    c.tex.offset.set((i % s.cols) / s.cols, 1 - (Math.floor(i / s.cols) + 1) / s.rows); c.mesh.rotation.y = -this.root.rotation.y;
  }
}

/** แผ่นป้ายมีตัวหนังสือ */
export function board(text: string, w: number, h: number, bg = '#1b1424', fg = '#ffc929', glow = '#ff5fa8') {
  const g = new THREE.Group(), cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w); const c = cv.getContext('2d')!, tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const paint = () => {
    const W = cv.width, H = cv.height, lines = text.split('\n'); c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = glow; const e = Math.min(16, H * 0.08); c.lineWidth = e; c.strokeRect(e, e, W - e * 2, H - e * 2); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '800 100px Kanit'; const z = Math.min(100 * (W - e * 7) / Math.max(...lines.map(l => c.measureText(l).width)), (H - e * 4) / lines.length / 1.4); c.font = `800 ${z}px Kanit`; lines.forEach((l, i) => c.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * z * 1.35 + z * 0.06)); tex.needsUpdate = true;
  };
  paint(); void document.fonts.load('800 40px Kanit', 'กA').then(paint);
  part(g, cube, '#17131f', [0, 0, -0.05], [w + 0.12, h + 0.12, 0.08]); const face = part(g, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }), [0, 0, 0.01]); face.castShadow = false; return g;
}
/** ป้ายของป้า: รูปเมนบนพื้นลายดอกไม้สดๆ แบบผ้าถุงป้า */
export function fanBoard(text: string, face: HTMLCanvasElement, w: number, h: number) {
  const g = board('', w, h), mesh = g.children[1] as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>, cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w);
  const c = cv.getContext('2d')!, tex = new THREE.CanvasTexture(cv), W = cv.width, H = cv.height; tex.colorSpace = THREE.SRGBColorSpace; mesh.material = new THREE.MeshBasicMaterial({ map: tex });
  const dot = (x: number, y: number, r: number, color: string) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
  const flower = (x: number, y: number, r: number, petal: string, heart: string) => {
    for (const s of [-1, 1]) { c.fillStyle = '#1f9d55'; c.beginPath(); c.ellipse(x + s * r * 1.15, y + r * 0.8, r * 0.75, r * 0.34, s * 0.6, 0, Math.PI * 2); c.fill(); }
    for (let i = 0; i < 6; i++) dot(x + Math.cos(i * Math.PI / 3) * r * 0.8, y + Math.sin(i * Math.PI / 3) * r * 0.8, r * 0.56, petal);
    dot(x, y, r * 0.48, heart);
  };
  const paint = () => {
    c.fillStyle = '#ff4f9a'; c.fillRect(0, 0, W, H);
    const colors = [['#ffe14d', '#ff7a1a'], ['#ffffff', '#ffc929'], ['#3fd0e0', '#fff3a8'], ['#b56cf0', '#ffe14d']];
    for (let row = 0, n = 0; row * 62 < H + 40; row++) for (let col = 0; col * 76 < W + 60; col++, n++) flower(col * 76 + (row % 2) * 38, row * 62 + 8, 19 + (n % 3) * 4, ...(colors[n % 4] as [string, string]));
    const r = H * 0.41, x = r + 24, y = H / 2; dot(x, y, r + 13, '#ffc929'); dot(x, y, r + 5, '#fff');
    c.save(); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.clip(); c.drawImage(face, x - r, y - r, r * 2, r * 2); c.restore();
    const lines = text.split('\n'), left = x + r + 26, mid = (left + W - 10) / 2; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.font = '800 100px Kanit';
    const z = Math.min(100 * (W - left - 26) / Math.max(...lines.map(l => c.measureText(l).width)), H / 4.2); c.font = `800 ${z}px Kanit`;
    lines.forEach((l, i) => { const at = H / 2 + (i - (lines.length - 1) / 2) * z * 1.4; c.strokeStyle = '#17323b'; c.lineWidth = z * 0.42; c.strokeText(l, mid, at); c.fillStyle = '#fff'; c.fillText(l, mid, at); });
    c.strokeStyle = '#ffc929'; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, H - 14); tex.needsUpdate = true;
  };
  paint(); void document.fonts.load('800 40px Kanit', 'กA').then(paint); return g;
}
export { cone, cube, ball, cyl };
