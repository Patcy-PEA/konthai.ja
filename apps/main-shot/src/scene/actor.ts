// ตัวละครหนึ่งตัว: ตุ๊กตา 3D หรือรูปจาก sprite sheet ถ้าใส่ src ไว้ใน SHEETS
import * as THREE from 'three';
import { LOOK, mat } from '@dolls';
import { Figure, G, part, type Pose } from '@seat/scene/figure.ts';
import { SHEETS, type ActorId, type Cell } from '../data/gameData.ts';

const { ball, cube, cyl } = G, cone = new THREE.ConeGeometry(1, 1, 5);
/** ดาราสมมติ: ผมทรงไอดอล ผิวฉ่ำ ต่างหูวิบ */
const idol = (hair: string, cloth: string, trim: string, skin = '#f3cdb0', style: 'curtain' | 'spike' | 'bob' | 'cap' = 'curtain') => ({ skin, cloth: () => mat(cloth, { roughness: 0.35 }), fat: 0.88, extra(h: THREE.Group, b: THREE.Group) {
  part(h, ball, hair, [0, 0.2, -0.1], [0.59, 0.5, 0.53]);
  if (style === 'curtain') [-1, 1].forEach(s => part(h, ball, hair, [s * 0.27, 0.42, 0.3], [0.3, 0.19, 0.2], [0, 0, s * -0.55]));
  if (style === 'spike') for (let i = 0; i < 6; i++) part(h, cone, hair, [-0.38 + i * 0.15, 0.66, 0.14 - (i % 2) * 0.16], [0.15, 0.42, 0.15], [0.3, 0, 0.45 - i * 0.18]);
  if (style === 'bob') { part(h, ball, hair, [0, 0.42, 0.26], [0.5, 0.18, 0.26]); [-1, 1].forEach(s => part(h, ball, hair, [s * 0.5, -0.12, 0], [0.17, 0.4, 0.3])); }
  if (style === 'cap') { part(h, ball, trim, [0, 0.3, -0.05], [0.6, 0.42, 0.55]); part(h, cube, trim, [0, 0.3, 0.55], [0.62, 0.06, 0.36]); }
  [-1, 1].forEach(s => { part(h, ball, '#ffb3b8', [s * 0.31, -0.14, 0.42], [0.1, 0.06, 0.04]); part(h, ball, '#ffe27a', [s * 0.55, -0.2, 0.05], 0.06); part(b, cube, trim, [s * 0.2, 1.02, 0.47], [0.13, 0.75, 0.05], [-0.1, 0, s * 0.3]); });
  for (let i = 0; i < 7; i++) part(b, ball, trim, [-0.36 + (i * 0.29) % 0.75, 0.25 + (i * 0.37) % 0.8, 0.5], 0.045);
} });
/** สีชุดตัวเอก เปลี่ยนได้จากร้านแลกชุด */
export const outfit = { color: '#4cc3ff' };
Object.assign(LOOK, {
  // ตัวเอก: สาวเก๋สายคอนเสิร์ต คาดผมกับเสื้อแขนยาวสีฟ้า เกาะอกดำ กระเป๋าน้ำตาล
  fangirl: { skin: '#f4cfb4', cloth: () => mat(outfit.color, { roughness: 0.7 }), fat: 0.86, extra(h: THREE.Group, b: THREE.Group) {
    const hair = '#4a2a20', band = outfit.color;
    part(h, ball, hair, [0, 0.19, -0.1], [0.59, 0.52, 0.54]); part(h, ball, hair, [0, -0.35, -0.38], [0.52, 0.85, 0.24]);
    [-1, 1].forEach(s => { part(h, ball, hair, [s * 0.49, -0.42, 0.04], [0.15, 0.74, 0.2]); part(h, ball, '#ff9fb0', [s * 0.31, -0.14, 0.43], [0.11, 0.065, 0.04]); part(h, ball, '#ffe27a', [s * 0.57, -0.24, 0.1], 0.065); });
    part(h, new THREE.TorusGeometry(1, 0.09, 8, 28, Math.PI), band, [0, 0.14, 0.1], [0.6, 0.58, 0.9]); part(h, ball, '#d9506a', [0, -0.27, 0.515], [0.11, 0.045, 0.04]);
    part(b, cyl, '#17161c', [0, 0.62, 0], [0.56, 0.56, 0.5]); part(b, cyl, '#f4cfb4', [0, 0.24, 0], [0.54, 0.22, 0.48]);
    part(b, cube, '#a8672f', [0.06, 0.78, 0.53], [0.14, 1.15, 0.05], [-0.04, 0, -0.55]); part(b, cube, '#a8672f', [0.56, 0.3, 0.38], [0.34, 0.4, 0.22]); part(b, cube, '#ffd873', [0.56, 0.36, 0.5], [0.1, 0.07, 0.03]);
    part(b, cube, '#e8ecf2', [-0.12, 0.93, 0.55], [0.05, 0.22, 0.03]); part(b, cube, '#e8ecf2', [-0.12, 0.96, 0.55], [0.15, 0.05, 0.03]);
  } },
  auntie3: { ...LOOK.auntie, cloth: () => mat('#e8761e') },
  duoA: idol('#dfe3ee', '#1d1b2c', '#ffc929'), duoB: idol('#f58fc0', '#fffaf0', '#b98be0', '#f7d6bd', 'bob'),
  band1: idol('#2b6fe0', '#6d35a8', '#ffc929', '#f0c7a6', 'spike'), band2: idol('#ffcf5c', '#6d35a8', '#ffc929', '#f6d3b8'), band3: idol('#17121a', '#6d35a8', '#ffc929', '#d9a27a', 'cap'), band4: idol('#ff6b5e', '#6d35a8', '#ffc929', '#f3cdb0', 'bob'),
});
const DOLL: Record<ActorId, { doll: string; scale?: number }> = { duoA: { doll: 'duoA', scale: 1.06 }, duoB: { doll: 'duoB' }, band1: { doll: 'band1' }, band2: { doll: 'band2', scale: 1.05 }, band3: { doll: 'band3', scale: 1.04 }, band4: { doll: 'band4' }, auntie: { doll: 'auntie', scale: 1.02 }, auntie2: { doll: 'auntie2', scale: 0.98 }, auntie3: { doll: 'auntie3', scale: 1.05 }, staff: { doll: 'office', scale: 1.04 }, me: { doll: 'fangirl' }, lens: { doll: 'genz', scale: 0.98 }, bomb: { doll: 'creator', scale: 0.98 } };

export class Actor {
  root: THREE.Group; fig: Figure;
  private card?: { mesh: THREE.Mesh; tex: THREE.Texture; body: THREE.Object3D[] };
  private id: ActorId;
  constructor(id: ActorId, seed: number) {
    this.id = id; this.fig = new Figure(DOLL[id], seed); this.root = this.fig.root; const s = SHEETS[id];
    if (s.src) new THREE.TextureLoader().load(s.src, tex => {
      const im = tex.image as HTMLImageElement, w = im.width / s.cols, h = im.height / s.rows; tex.colorSpace = THREE.SRGBColorSpace; tex.repeat.set(1 / s.cols, 1 / s.rows);
      const body = [...this.root.children], mesh = part(this.root, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide }), [0, s.height / 2 / 0.8, 0], [s.height * w / h / 0.8, s.height / 0.8, 1]);
      this.card = { mesh, tex, body };
    });
  }
  update(dt: number, t: number, pose: Pose, cell: Cell) {
    this.fig.update(dt, t, pose); const c = this.card; if (!c) return;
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
