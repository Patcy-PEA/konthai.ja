// ฉากร้านหมูปิ้งปากซอย: วาดตามสถานะเกมอย่างเดียว ไม่ตัดสินอะไร
// z บวก = ฝั่งแม่ค้า (มุมตอนเล่น) z ลบ = ฝั่งถนน (มุมหน้าแรก)
import * as THREE from 'three';
import { LOOK, mat, makeCat, makeDog, CAT_COATS } from '@dolls';
import { Figure, G, PANTS, part, type Pose, bake } from '@seat/scene/figure.ts';
import { ASSETS, INTRO, introBeat, introShot, AUNTIE_SHEET, WARN, asset, type GuestKind, type Title } from '../data/gameData.ts';
import { BAG, drawBag } from '../utils/porkArt.ts';
import { heatOf, type Game, type Stick } from '../game/engine.ts';
import { SIGN, drawSign, fonts } from '../utils/sign.ts';

const { cube, ball, cyl } = G, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export type Mood = Title['mood'];
/** เวลาของคลิปเปิดร้าน: t = วินาที, hit = วินาทีที่ตบป้า (-1 = ยัง) */
export interface Film { t: number; hit: number; calm: boolean }
type View = { name: 'start' } | { name: 'intro'; film: Film } | { name: 'play'; game: Game } | { name: 'result'; mood: Mood };

// แม่ค้าของเรา: มวยผม ผ้าโพกแดง เสื้อม่วง ผ้ากันเปื้อนเขียว กระเป๋าคาดเงินทอน
PANTS.seller = '#3b4a63';
LOOK.seller = { skin: '#eab892', cloth: () => mat('#6d35a8'), fat: 0.94, extra(h, b) {
  part(h, ball, '#2b1d18', [0, 0.15, -0.12], [0.57, 0.5, 0.5]); part(h, ball, '#2b1d18', [0.1, 0.74, -0.2], 0.24); [-1, 1].forEach(s => part(h, ball, '#2b1d18', [s * 0.47, -0.12, 0.16], [0.09, 0.26, 0.1]));
  part(h, new THREE.TorusGeometry(0.535, 0.085, 8, 30), '#d4141c', [0, 0.27, -0.06], 1, [1.42, 0, 0]); [-1, 1].forEach(s => part(h, ball, '#d4141c', [0.3 + s * 0.12, 0.42, 0.36], [0.13, 0.08, 0.06], [0, 0, s * 0.6]));
  [-1, 1].forEach(s => part(h, ball, '#f39a90', [s * 0.31, -0.14, 0.42], [0.1, 0.07, 0.04]));
  part(b, cube, '#2f9e4b', [0, 0.52, 0.44], [0.78, 0.98, 0.08], [-0.05, 0, 0]); part(b, cube, '#ffc929', [0, 0.42, 0.5], [0.42, 0.3, 0.04], [-0.05, 0, 0]); [-1, 1].forEach(s => part(b, cube, '#2f9e4b', [s * 0.27, 1.2, 0.38], [0.09, 0.55, 0.05], [-0.3, 0, 0]));
} };
// พระบิณฑบาต: ศีรษะโกน จีวรเฉียง อุ้มบาตร ยืนสงบ
PANTS.monk = '#c96a12';
// ป้าปลอมตัวเป็นไรเดอร์: ชุดกับหมวกไรเดอร์ แต่โรลม้วนผมโผล่ แก้มแดง ปากแดง
LOOK.sneak = { ...LOOK.runner!, fat: 1.2, extra(h, b) {
  LOOK.runner!.extra(h, b);
  const roll = new THREE.CylinderGeometry(1, 1, 1, 12);
  [[-0.66, 0.16, 0.12], [-0.6, -0.14, 0.2], [0.66, 0.16, 0.12], [0.6, -0.14, 0.2], [-0.24, 0.5, 0.5], [0.24, 0.5, 0.5]].forEach(([x, y, z], i) => { const m = new THREE.Mesh(roll, mat(i % 2 ? '#6cc5e8' : '#ff6fa8')); m.position.set(x!, y!, z!); m.scale.set(0.14, 0.3, 0.14); m.rotation.z = Math.PI / 2; h.add(m); });
  const dot = new THREE.SphereGeometry(1, 12, 8);
  for (const [x, y, z, w, c] of [[-0.3, -0.12, 0.45, 0.1, '#f29a9a'], [0.3, -0.12, 0.45, 0.1, '#f29a9a'], [0, -0.27, 0.51, 0.14, '#d12a5b']] as const) { const m = new THREE.Mesh(dot, mat(c)); m.position.set(x, y, z); m.scale.set(w, w * 0.5, 0.05); h.add(m); }
} };
PANTS.sneak = PANTS.runner!;
LOOK.monk = { skin: '#c99068', cloth: () => mat('#e07d14'), fat: 0.96, extra(_h, b) {
  part(b, cube, '#b85f08', [-0.12, 0.95, 0.5], [0.3, 1.25, 0.06], [-0.1, 0, -0.55]);
  part(b, ball, mat('#20232a', { metalness: 0.45, roughness: 0.35 }), [0, 0.45, 0.72], [0.4, 0.36, 0.4]); part(b, cyl, '#c9d0d6', [0, 0.76, 0.72], [0.3, 0.05, 0.3]);
} };
const AUNTS = ['auntie', 'auntie2', 'gossip'] as const;
const WALKERS = ['lung', 'runner', 'guard', 'kid', 'grandma', 'engineer'] as const;

/** ก้อนหมูครึ่งบนครึ่งล่าง บิดเบี้ยวเหมือนหมูพับเสียบไม้ ใช้ฟังก์ชันเดียวกันขอบเลยต่อกันสนิท */
function lump(seed: number, half: 0 | 1) {
  const g = new THREE.SphereGeometry(1, 20, 9, 0, Math.PI * 2, half ? Math.PI / 2 : 0, Math.PI / 2), p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + Math.sin(x * 4.1 + seed * 2.3) * 0.13 + Math.sin(z * 5.3 + seed * 1.7 + x * 2) * 0.12 + Math.sin(y * 6 + x * 5 + seed) * 0.07; p.setXYZ(i, x * n, y * n, z * n); } g.computeVertexNormals(); return g;
}
const LUMPS = [0, 1, 2, 3].map(s => [lump(s, 0), lump(s, 1)] as const);
// [ดิบ, สุกทอง, เตือนก่อนไหม้, ไหม้] หมูหมักซอสออกน้ำตาล ดิบอมแดง สุกน้ำตาลทอง
const TONE = { meat: ['#b96a4c', '#76230a', '#471204', '#1a1210'], fat: ['#fbeedb', '#ffe6a0', '#c99a45', '#2a1d17'] }, INKS = Object.fromEntries(Object.entries(TONE).map(([k, v]) => [k, v.map(c => new THREE.Color(c))])) as Record<'meat' | 'fat', THREE.Color[]>;
/* เรืองแสงคนละสี ไม่งั้นตอนสุกจะส้มเท่ากันหมด */ const GLOW = { meat: new THREE.Color('#c2300a'), fat: new THREE.Color('#ffe27a') }, OFF = new THREE.Color('#000000');
/** ความสุก 0 = ดิบสด, 1 = เริ่มทอง, 2 = เริ่มไหม้, 3 = ดำเกรียม */
const ripe = (s: Stick) => (s.t < s.raw ? (s.t / s.raw) ** 1.6 : s.t < s.raw + s.gold ? 1 : s.t < s.raw + s.gold + WARN ? 1 + (s.t - s.raw - s.gold) / WARN : 3);
function paint(m: THREE.MeshStandardMaterial, kind: 'meat' | 'fat', s: Stick, t: number) {
  const c = INKS[kind], k = ripe(s), h = heatOf(s);
  if (k <= 1) m.color.lerpColors(c[0]!, c[1]!, k); else if (k < 2) m.color.lerpColors(c[1]!, c[2]!, k - 1); else m.color.copy(c[h === 'burnt' ? 3 : 2]!);
  m.roughness = h === 'burnt' ? 0.95 : h === 'raw' ? (kind === 'fat' ? 0.3 : 0.55) : kind === 'fat' ? 0.1 : 0.22;
  m.emissive.copy(h === 'good' ? GLOW[kind] : OFF); m.emissiveIntensity = (kind === 'fat' ? 0.26 : 0.14) + Math.sin(t * 7) * 0.08;
}
class Skewer {
  root = new THREE.Group(); drop = 0; id = -1;
  private spin = new THREE.Group(); private mats = ([0, 1] as const).map(() => ({ meat: new THREE.MeshStandardMaterial(), fat: new THREE.MeshStandardMaterial() })); private chars: THREE.MeshStandardMaterial[]; private fatty: THREE.Group; private plain: THREE.Group; private plate?: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  constructor(seed: number) {
    this.root.add(this.spin); part(this.spin, cyl, '#e6c98f', [0, 0, 0.36], [0.04, 2.05, 0.04], [Math.PI / 2, 0, 0]); this.chars = [0, 1].map(() => new THREE.MeshStandardMaterial({ color: '#2a130a', transparent: true, opacity: 0, roughness: 0.8 }));
    const build = (fat: boolean) => { const g = new THREE.Group(); for (let i = 0; i < 5; i++) for (const half of [0, 1] as const) {
      const z = -0.46 + i * 0.235, x = (i % 2 ? 1 : -1) * 0.035, wide = 0.4 + ((i + seed) % 3) * 0.025, fatty = fat && i % 2 === 1;
      part(g, LUMPS[(i + seed) % 4]![half], this.mats[half ? 0 : 1]![fatty ? 'fat' : 'meat'], [x, 0, z], [fatty ? wide * 1.14 : fat ? wide * 0.9 : wide, fatty ? 0.225 : 0.215, fatty ? 0.14 : fat ? 0.15 : 0.185], [0, ((i + seed) % 3 - 1) * 0.2, 0]);
    } this.spin.add(g); return g; }; this.plain = build(false); this.fatty = build(true);
    [this.plain, this.fatty].forEach(g => bake(g, false)); // สีหมูเปลี่ยนตามความสุก จึงรวมเฉพาะวัสดุเดียวกัน
    // รอยเกรียมตามตะแกรง โผล่เมื่อเริ่มสุก
    for (const half of [0, 1] as const) for (let i = 0; i < 4; i++) { const m = part(this.spin, ball, this.chars[half ? 0 : 1]!, [(i % 2 ? 0.12 : -0.13), half ? -0.175 : 0.175, -0.36 + i * 0.235], [0.16, 0.035, 0.045], [0, 0.5, 0]); m.castShadow = false; }
    bake(this.spin, false);
    if (ASSETS.porkRaw || ASSETS.porkGood || ASSETS.porkBurnt) { this.plate = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.5), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.05 })); this.plate.rotation.x = -Math.PI / 2; this.plate.position.set(0, 0.2, 0.5); this.root.add(this.plate); }
  }
  show(s: Stick, dt: number, x: number, t: number) {
    if (this.id !== s.id) { this.id = s.id; this.drop = 1; this.root.position.x = x; }
    this.root.visible = true; this.drop = Math.max(0, this.drop - dt * 5);
    const h = heatOf(s), warn = h === 'warn'; this.root.position.x += (x - this.root.position.x) * (1 - Math.exp(-12 * dt)); this.spin.position.x = warn ? Math.sin(t * 47 + s.id) * 0.05 : 0; this.spin.rotation.z = warn ? Math.sin(t * 39 + s.id) * 0.09 : 0; this.root.position.y = 2.78 + this.drop ** 2 * 1.1;
    this.plain.visible = s.kind === 'lean'; this.fatty.visible = s.kind === 'fat'; const char = THREE.MathUtils.smoothstep(ripe(s), 0.7, 2.2) * 0.8;
    for (const side of [0, 1] as const) { paint(this.mats[side]!.meat, 'meat', s, t); paint(this.mats[side]!.fat, 'fat', s, t); this.chars[side]!.opacity = char; }
    if (this.plate) { const src = PORK[h === 'warn' ? 'good' : h]; this.spin.visible = !src; this.plate.visible = !!src; if (src && this.plate.material.map !== src) { this.plate.material.map = src; this.plate.material.needsUpdate = true; } }
  }
}
const load = (src: string) => { if (!src) return null; const t = new THREE.TextureLoader().load(src); t.colorSpace = THREE.SRGBColorSpace; return t; };
const PORK = { raw: load(asset('porkRaw')), good: load(asset('porkGood')), burnt: load(asset('porkBurnt')) };
const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv), go = () => { draw(cv.getContext('2d')!); t.needsUpdate = true; }; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; go(); void fonts().then(go); return t; };
interface Gone { doll: string; t: number; happy: boolean; x: number }
interface Puff { s: THREE.Sprite; life: number; max: number; vx: number; size: number }

export class StallScene {
  onFrame?: (dt: number) => void; shake = 0;
  private r: THREE.WebGLRenderer; private s = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(30, 1, 0.1, 160); private host: HTMLElement; private ro: ResizeObserver; private raf = 0; private last = 0; private t = 0;
  private w = 1; private h = 1; private box = { left: 0, right: 1, top: 0, bottom: 1 }; private view: View = { name: 'start' };
  private folk = new Map<string, Figure>(); private seen = new Set<string>(); private gone: Gone[] = []; private skewers: Skewer[];
  /** ป้ายกับเสาในฉาก ซ่อนตอนเล่น จะได้ไม่ซ้ำกับป้ายบนจอและเหลือที่ให้เตา */
  private sign = new THREE.Group();
  private props = new THREE.Group(); private bag?: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; private bagArt: THREE.CanvasTexture[] = []; private stream?: THREE.Mesh; private ladle = new THREE.Group(); private beat = -1; private fires: THREE.Sprite[][] = []; private struck = false;
  private cutDoll = ''; private dog = makeDog(2); private cat = makeCat(CAT_COATS[0]); private truckCar = new THREE.Group(); private truckAt = -1; private schoolAt = -1; private guestLast: GuestKind | null = null; private guestOut = 9; private puffs: Puff[] = []; private puffAt = 0; private coal: THREE.MeshBasicMaterial; private spatula = new THREE.Group(); private aunt = 0; private auntGone: { t: number; loot: boolean } | null = null; private smack = 0; private demo: Stick[];

  constructor(host: HTMLElement) {
    this.host = host; const r = this.r = new THREE.WebGLRenderer({ antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; host.append(r.domElement); r.domElement.style.display = 'block';
    const S = this.s; S.background = canvasTex(8, 512, c => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#7cc4ea'); g.addColorStop(0.55, '#ffe2b0'); g.addColorStop(1, '#ffc58a'); c.fillStyle = g; c.fillRect(0, 0, 8, 512); });
    S.add(new THREE.HemisphereLight('#fff4e0', '#a08468', 2.1)); const sun = new THREE.DirectionalLight('#ffe0ac', 2.3); sun.position.set(-7, 11, 1.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -8, far: 32 }); S.add(sun);
    this.street(); this.soi(); this.coal = this.cart();
    // ตอนนี้ในฉากมีแต่ของนิ่ง รวมชิ้นก่อนใส่ของที่ขยับ
    [S, this.bench, this.sign, ...this.pots].forEach(o => bake(o));
    this.skewers = Array.from({ length: 6 }, (_, i) => { const k = new Skewer(i); k.root.position.set(slotX(i, 6), 2.78, 1.1); S.add(k.root); return k; });
    this.dog.scale.setScalar(0.85); this.cat.scale.setScalar(0.95); [this.dog, this.cat].forEach(o => { o.visible = false; S.add(o); }); this.truck3d(); this.introProps();
    this.demo = [1.1, 1.4, 1.2, 0.5, 1.6, 1.3].map((c, i) => ({ id: 900 + i, kind: i % 2 ? 'fat' : 'lean', t: c * 4, raw: 4, gold: 6 }));
    // ตะหลิวในมือแม่ค้า
    part(this.spatula, cyl, '#7a4520', [0, 0, 0], [0.07, 0.7, 0.07]); part(this.spatula, cyl, '#c9d0d6', [0, 0.75, 0], [0.04, 0.9, 0.04]); part(this.spatula, cube, mat('#d5dbe0', { metalness: 0.5, roughness: 0.3 }), [0, 1.4, 0], [0.55, 0.62, 0.05]); this.person('seller').root.add(this.spatula);
    const puff = canvasTex(64, 64, c => { c.clearRect(0, 0, 64, 64); const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, '#ffffffcc'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
    for (let i = 0; i < 44; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; S.add(s); this.puffs.push({ s, life: 9, max: 1, vx: 0, size: 1 }); }
    this.ro = new ResizeObserver(() => this.measure()); this.ro.observe(host); this.measure(); this.raf = requestAnimationFrame(this.frame);
  }

  /** ฝั่งถนน: ตึกแถวเช้าตรู่ เสาไฟสายพันกัน ป้ายซอย */
  private street() {
    const S = this.s; part(S, cube, '#c9b9a4', [0, -0.15, 0], [60, 0.3, 14]); part(S, cube, '#59606a', [0, -0.16, -11], [60, 0.3, 8.6]); part(S, cube, '#c9b9a4', [0, -0.1, -18.5], [60, 0.4, 7]); [-6.75, -15.1].forEach(z => { for (let i = 0; i < 20; i++) part(S, cube, i % 2 ? '#d4141c' : '#fffaf0', [-28.5 + i * 3, 0.03, z], [3, 0.36, 0.35]); }); for (let i = 0; i < 10; i++) part(S, cube, '#ffe14d', [-22 + i * 5, 0.01, -11], [2.4, 0.02, 0.2]);
    const wall = ['#f3d9b1', '#cfe3d4', '#f2c3b3', '#dfe3ea', '#f6e2a8', '#c9d8ea'], roof = ['#d4141c', '#2f8fd0', '#2f9e4b', '#f0962b'];
    for (let i = 0; i < 8; i++) { const x = -21 + i * 6, H = 8.5 + (i * 7 % 3) * 1.2; part(S, cube, wall[i % 6]!, [x, H / 2, -23], [5.9, H, 4]); part(S, cube, '#a9b2ba', [x, 1.75, -20.9], [4.7, 3.4, 0.1]); for (let k = 0; k < 7; k++) part(S, cube, '#8f99a2', [x, 0.4 + k * 0.46, -20.83], [4.7, 0.07, 0.06]); part(S, cube, roof[i % 4]!, [x, 3.95, -20.2], [5.4, 0.16, 1.9], [0.28, 0, 0]);
      [-1.4, 1.4].forEach(d => { part(S, cube, '#fffaf0', [x + d, 6.3, -20.95], [1.7, 1.9, 0.12]); part(S, cube, '#4f7f95', [x + d, 6.3, -20.88], [1.4, 1.6, 0.1]); }); if (i % 2) part(S, cube, '#e8ecef', [x + 2.1, 4.9, -20.7], [0.9, 0.6, 0.5]); }
    for (const x of [-9.5, 8.5]) { part(S, cyl, '#9b958c', [x, 6, -16.2], [0.2, 12, 0.2]); part(S, cube, '#7a746b', [x, 10, -16.2], [2.6, 0.18, 0.18]); part(S, cube, '#59606a', [x + 0.4, 8.8, -16], [0.7, 1, 0.6]); }
    for (let i = 0; i < 5; i++) { const a = V(-9.5 + i * 0.3, 9.9 - i * 0.25, -16), b = V(8.5 + i * 0.3, 9.9 - i * 0.3, -16), mid = a.clone().lerp(b, 0.5); mid.y -= 1 + i * 0.35; for (const [p, q] of [[a, b]]) part(S, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p!, mid, q!), 24, 0.04, 5), '#22262b', [0, 0, 0]).castShadow = false; }
    // ป้ายซอยน้ำเงิน
    const tex = canvasTex(512, 200, c => { c.fillStyle = '#1450a8'; c.fillRect(0, 0, 512, 200); c.strokeStyle = '#fff'; c.lineWidth = 10; c.strokeRect(12, 12, 488, 176); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 86px Kanit'; c.fillText('ซอยหิวส์ 9', 256, 116); c.font = '500 36px Kanit'; c.fillText('Soi Hew 9', 256, 164); });
    part(S, cyl, '#c9d0d6', [5.6, 2.6, -5.6], [0.09, 5.2, 0.09]); [0, Math.PI].forEach(y => part(S, new THREE.PlaneGeometry(2.9, 1.13), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }), [5.6, 4.9, y ? -5.71 : -5.49], 1, [0, y, 0]));
    // วินมอเตอร์ไซค์จอดรอ
    const bike = new THREE.Group(); bike.position.set(-6.2, 0, -8.6); bike.rotation.y = 0.2; S.add(bike); [-0.95, 0.95].forEach(x => part(bike, new THREE.TorusGeometry(0.46, 0.13, 8, 22), '#17191c', [x, 0.56, 0])); part(bike, cube, '#d4141c', [0.1, 1.05, 0], [1.5, 0.42, 0.4]); part(bike, cube, '#17191c', [-0.35, 1.42, 0], [1.15, 0.16, 0.46]); part(bike, cube, '#d4141c', [0.95, 1.3, 0], [0.24, 0.95, 0.46], [0, 0, 0.3]); part(bike, cyl, '#c9d0d6', [0.82, 1.9, 0], [0.05, 1, 0.05], [Math.PI / 2, 0, 0]);
  }
  /** ฝั่งในซอยหลังแม่ค้า เห็นเฉพาะจากฝั่งถนน */
  private soi() {
    const tex = canvasTex(1400, 640, c => {
      c.fillStyle = '#ffe7bd'; c.fillRect(0, 0, 1400, 640); c.fillStyle = '#e9c48c'; c.fillRect(0, 470, 1400, 170); c.fillStyle = '#c99a5e'; c.fillRect(0, 462, 1400, 12);
      // ประตูเหล็กยืดเขียว
      c.fillStyle = '#2b8c78'; c.fillRect(420, 90, 560, 550); for (let i = 0; i < 20; i++) { c.fillStyle = i % 2 ? '#247766' : '#36a08a'; c.fillRect(424 + i * 28, 96, 22, 544); } c.fillStyle = '#7a4520'; c.fillRect(400, 68, 600, 30);
      // หน้าต่างบานเกล็ดกับกันสาดลาย
      [70, 1090].forEach(x => { c.fillStyle = '#7a4520'; c.fillRect(x, 170, 240, 210); for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#a8d3dc' : '#8cc0cc'; c.fillRect(x + 14, 184 + i * 27, 212, 22); } for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fffaf0' : '#e2342f'; c.beginPath(); c.moveTo(x - 20 + i * 35, 116); c.lineTo(x + 15 + i * 35, 116); c.lineTo(x + 15 + i * 35, 160); c.arc(x - 2.5 + i * 35, 160, 17.5, 0, Math.PI); c.closePath(); c.fill(); } });
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 11.9), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 })); m.position.set(0, 5.9, 6.6); m.rotation.y = Math.PI; m.receiveShadow = true; this.s.add(m);
    // กระถางต้นไม้
    this.pots = [-6.3, 6.4].map(x => { const g = new THREE.Group(); g.position.set(x, 0, 5.4); part(g, cyl, '#c0602c', [0, 0.45, 0], [0.55, 0.9, 0.55]); for (let i = 0; i < 9; i++) part(g, ball, i % 2 ? '#3f9a52' : '#2c7d41', [Math.cos(i * 2.4) * 0.5, 1.4 + (i % 4) * 0.4, Math.sin(i * 2.4) * 0.4], [0.45, 0.5, 0.45]); this.s.add(g); return g; });
  }
  private pots: THREE.Group[] = []; private bench = new THREE.Group();
  /** รถเข็น เตาสแตนเลส ป้ายร้าน */
  private cart() {
    const S = this.s, steel = mat('#cfd6db', { metalness: 0.55, roughness: 0.32 }), dark = mat('#aab3ba', { metalness: 0.5, roughness: 0.4 }), wood = '#8a5427';
    part(S, cube, wood, [0, 1.86, 0.95], [7.5, 0.18, 3.5]); part(S, cube, '#2f9e4b', [0, 1.02, -0.62], [7.2, 1.5, 0.12]); for (let i = 0; i < 12; i++) part(S, cube, i % 2 ? '#ffe14d' : '#e2342f', [-3.3 + i * 0.6, 1.62, -0.72], [0.6, 0.34, 0.08]); [-1, 1].forEach(s => { part(S, cube, '#23803c', [s * 3.6, 1.02, 0.95], [0.12, 1.5, 3.1]); part(S, new THREE.TorusGeometry(0.52, 0.1, 8, 26), '#22262b', [s * 3.75, 0.56, 0.6], 1, [0, Math.PI / 2, 0]); for (let i = 0; i < 4; i++) part(S, cyl, '#c9d0d6', [s * 3.75, 0.56, 0.6], [0.03, 1, 0.03], [i * Math.PI / 4, 0, 0]); });
    // เตา: กล่องสแตนเลสยาว ถ่านแดง ตะแกรง หูจับ
    [[0, 0.12], [0, 2.3]].forEach(([, z]) => part(S, cube, steel, [0, 2.3, z!], [6.7, 0.72, 0.1])); [-1, 1].forEach(s => { part(S, cube, steel, [s * 3.32, 2.3, 1.21], [0.1, 0.72, 2.2]); part(S, new THREE.TorusGeometry(0.2, 0.045, 8, 20, Math.PI), dark, [s * 3.42, 2.36, 1.21], 1, [0, Math.PI / 2, 0]); }); part(S, cube, '#17191c', [0, 2.08, 2.36], [5.9, 0.13, 0.04]);
    const coal = new THREE.MeshBasicMaterial({ color: '#ff6a1c', toneMapped: false }), rnd = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); }; part(S, cube, coal, [0, 2.2, 1.21], [6.5, 0.1, 2.1]).castShadow = false; // ถ่านก้อนเหลี่ยมกองคละกัน ไม่เรียงแถว จะได้ไม่เหมือนไม้หมู
    const chunk = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), 180), at = new THREE.Object3D(); for (let i = 0; i < 180; i++) { at.position.set(-3.1 + rnd(i) * 6.2, 2.26, 0.28 + rnd(i + 200) * 1.88); at.rotation.set(rnd(i + 400) * 6, rnd(i + 500) * 6, 0); const z = 0.11 + rnd(i + 600) * 0.11; at.scale.set(z * 1.2, z * 0.8, z); at.updateMatrix(); chunk.setMatrixAt(i, at.matrix); chunk.setColorAt(i, new THREE.Color(['#0d0a0a', '#1a1413', '#0d0a0a', '#2b201d', '#6a2d14'][i % 5]!)); } S.add(chunk);
    // ชั้นฝั่งแม่ค้า ถาดหมูดิบเสียบไม้เรียงรอ
    const B = this.bench; S.add(B); part(B, cube, wood, [0, 1.8, 4.3], [7.5, 0.16, 3.2]); for (let i = 0; i < 4; i++) part(B, cube, '#6f411c', [0, 1.89, 3.2 + i * 0.72], [7.5, 0.012, 0.03]);
    const meats = new THREE.InstancedMesh(LUMPS[1]![0], new THREE.MeshStandardMaterial({ roughness: 0.5 }), 56), sticks = new THREE.InstancedMesh(cyl, new THREE.MeshStandardMaterial({ color: '#e6c98f', roughness: 0.8 }), 14); [-1, 1].forEach(s => { part(B, cube, dark, [s * 1.8, 1.92, 3.95], [3.35, 0.07, 1.9]); part(B, cube, steel, [s * 1.8, 1.98, 3.95], [3.15, 0.06, 1.7]); });
    for (let i = 0; i < 14; i++) { const x = (i < 7 ? -1.8 : 1.8) + (i % 7 - 3) * 0.42; at.rotation.set(Math.PI / 2, 0, 0); at.position.set(x, 2.08, 4.1); at.scale.set(0.03, 1.55, 0.03); at.updateMatrix(); sticks.setMatrixAt(i, at.matrix); for (let k = 0; k < 4; k++) { at.rotation.set(0, (rnd(i * 4 + k) - 0.5) * 0.7, 0); at.position.set(x, 2.05, 3.5 + k * 0.25); at.scale.set(0.19, 0.13, 0.15); at.updateMatrix(); meats.setMatrixAt(i * 4 + k, at.matrix); meats.setColorAt(i * 4 + k, INKS[i > 6 && k % 2 ? 'fat' : 'meat'][0]!); } } B.add(meats, sticks);
    for (let i = 0; i < 30; i++) part(S, cyl, steel, [-3.2 + i * 0.2207, 2.6, 1.21], [0.018, 2.12, 0.018], [Math.PI / 2, 0, 0]).castShadow = false; for (let i = 0; i < 6; i++) part(S, cyl, steel, [0, 2.585, 0.3 + i * 0.37], [0.024, 6.6, 0.024], [0, 0, Math.PI / 2]).castShadow = false;
    const front = load(asset('grill')); if (front) part(S, new THREE.PlaneGeometry(6.6, 0.8), new THREE.MeshBasicMaterial({ map: front, transparent: true }), [0, 2.3, 2.4]);
    // ของบนขอบเคาน์เตอร์ฝั่งลูกค้า: กระติ๊บ กระปุกแจ่ว ใบตอง ถุงมะนาว
    const kratip = (x: number) => { part(S, cyl, '#d9a75b', [x, 2.2, -0.35], [0.34, 0.5, 0.34]); [2.05, 2.2, 2.35].forEach(y => part(S, new THREE.TorusGeometry(0.345, 0.025, 6, 24), '#a8752f', [x, y, -0.35], 1, [Math.PI / 2, 0, 0])); part(S, cyl, '#c98f42', [x, 2.52, -0.35], [0.38, 0.16, 0.38]); }; kratip(-2.9); kratip(-2.15);
    part(S, cyl, '#7a2a12', [2.2, 2.15, -0.35], [0.26, 0.4, 0.26]); part(S, cyl, '#ffe14d', [2.2, 2.4, -0.35], [0.28, 0.1, 0.28]); part(S, cyl, '#4a200e', [2.95, 2.15, -0.35], [0.26, 0.4, 0.26]); part(S, cyl, '#7be05a', [2.95, 2.4, -0.35], [0.28, 0.1, 0.28]);
    // เสากับป้ายไวนิลสองหน้า
    S.add(this.sign); [-1, 1].forEach(s => part(this.sign, cyl, '#c9d0d6', [s * 3.45, 4.4, -0.5], [0.08, 5.1, 0.08])); const own = load(asset('sign')), tex = own ?? canvasTex(SIGN.w, SIGN.h, c => drawSign(c)), vinyl = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); [0, Math.PI].forEach(y => { part(this.sign, new THREE.PlaneGeometry(7.1, 2.04), vinyl, [0, 6.35, y ? -0.62 : -0.46], 1, [0, y, 0]).castShadow = false; }); part(this.sign, cube, '#ffe14d', [0, 6.35, -0.54], [7.2, 2.14, 0.12]);
    for (let i = 0; i < 9; i++) { const m = part(S, ball, new THREE.MeshBasicMaterial({ color: '#fff3b0' }), [-3.4 + i * 0.85, 5.18 - Math.sin(i / 8 * Math.PI) * 0.16, -0.5], 0.1); m.castShadow = false; }
    return coal;
  }

  setView(v: View) { this.view = v; this.gone = []; this.auntGone = null; this.guestLast = null; this.truckAt = -1; this.schoolAt = -1; if (v.name !== 'play' || !v.game.cutter) this.aunt = Math.floor(Math.random() * 3); this.folk.forEach(f => { f.fresh = true; f.root.visible = false; }); this.skewers.forEach(k => { k.id = -1; k.root.visible = false; }); requestAnimationFrame(() => this.measure()); this.measure(); }
  /** รถพุ่มพวงวิ่งผ่านหลังร้าน */
  truck() { this.truckAt = 0; }
  /** นักเรียนสามคนเดินต่อแถวกันไปโรงเรียน */
  school() { this.schoolAt = 0; }
  private truck3d() {
    const g = this.truckCar, wheel = new THREE.TorusGeometry(0.42, 0.14, 8, 20); g.visible = false; this.s.add(g);
    part(g, cube, '#2f8fd0', [0, 1.05, 0], [3.6, 0.6, 1.5]); part(g, cube, '#2f8fd0', [1.45, 1.85, 0], [1, 1.1, 1.45]); part(g, cube, '#bfe6ff', [1.98, 2.05, 0], [0.06, 0.6, 1.2]);
    for (const x of [-1.6, 0.6]) for (const z of [-0.65, 0.65]) part(g, cyl, '#c9d0d6', [x, 2.2, z], [0.05, 1.7, 0.05]); part(g, cube, '#2f9e4b', [-0.5, 3.1, 0], [2.6, 0.18, 1.7]);
    for (let i = 0; i < 16; i++) part(g, ball, ['#e2342f', '#53c22b', '#ffc929', '#8a4fb8', '#f47b20'][i % 5]!, [-1.55 + (i % 8) * 0.29, 2.75 - (i % 3) * 0.3, i < 8 ? 0.7 : -0.7], [0.17, 0.24, 0.17]);
    for (let i = 0; i < 9; i++) part(g, ball, i % 2 ? '#3f9a52' : '#f2a33a', [-1.5 + i * 0.24, 1.5, (i % 3 - 1) * 0.35], 0.22);
    part(g, cube, '#e8ecef', [1.45, 2.55, 0], [0.5, 0.25, 0.4]); [-1.2, 1.35].forEach(x => [-0.78, 0.78].forEach(z => part(g, wheel, '#17191c', [x, 0.55, z])));
  }
  /** ลูกค้าคนที่เพิ่งออกจากแถว เดินออกไปทางขวา */
  bye(doll: string, happy: boolean, x: number) { this.gone.push({ doll, t: 0, happy, x }); }
  /** ป้าไปแล้ว: ปลิว (โดนไล่) หรือวิ่งหนีพร้อมของ */
  auntOff(loot: boolean) { this.auntGone = { t: 0, loot }; if (!loot) this.smack = 0.25; }
  auntNext() { this.aunt = (this.aunt + 1) % AUNTS.length; this.auntGone = null; const f = this.person(AUNTS[this.aunt]!); f.fresh = true; f.root.position.set(7.5, 0, -1.2); }

  measure() {
    const w = this.w = Math.max(1, this.host.clientWidth), h = this.h = Math.max(1, this.host.clientHeight), b = { left: 0, right: w, top: 0, bottom: h };
    document.querySelectorAll<HTMLElement>('[data-inset]').forEach(e => { const q = e.getBoundingClientRect(); if (!q.height) return; const side = q.height > h * 0.8 ? 'right' : e.dataset.inset; if (side === 'top') b.top = Math.max(b.top, q.bottom); else if (side === 'right') b.right = Math.min(b.right, q.left); else b.bottom = Math.min(b.bottom, q.top); });
    if (b.bottom - b.top < 140) { const m = (b.top + b.bottom) / 2; b.top = m - 70; b.bottom = m + 70; } this.box = b; this.r.setSize(w, h);
  }
  private aim(at: THREE.Vector3, from: THREE.Vector3, hw: number, hv: number, drop = 0) {
    const { cam, w, h, box: b } = this, px = Math.min((b.right - b.left) / 2 / hw, (b.bottom - b.top) / 2 / hv), d = from.distanceTo(at); cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(h / 2 / px / d)); cam.aspect = w / h; cam.position.copy(from); cam.lookAt(at);
    if (this.shake > 0.01) { cam.position.x += Math.sin(this.t * 71) * this.shake * 0.22; cam.position.y += Math.sin(this.t * 57) * this.shake * 0.16; } cam.setViewOffset(w, h, w / 2 - (b.left + b.right) / 2, h / 2 - (b.top + b.bottom) / 2 - drop, w, h); cam.updateMatrixWorld();
  }
  private project(p: THREE.Vector3) { const q = p.project(this.cam); return { x: (q.x + 1) / 2 * this.w, y: (1 - q.y) / 2 * this.h }; }
  /** กรอบของไม้ช่องที่ i จากทั้งหมด n ช่องบนจอ ไว้วางปุ่มทับ */
  slot(i: number, n: number) { const x = slotX(i, n), g = slotGap(n) / 2 - 0.01, a = this.project(V(x - g, 2.8, 0.25)), b = this.project(V(x + g, 2.8, 2.45)), c = this.project(V(x + g, 2.8, 0.25)), d = this.project(V(x - g, 2.8, 2.45)), l = Math.min(a.x, d.x), r = Math.max(b.x, c.x), wide = this.project(V(g * 2, 2.8, 1.3)).x - this.project(V(0, 2.8, 1.3)).x, mid = (l + r) / 2; return { x: mid - wide / 2, y: a.y, w: wide, h: d.y - a.y }; }
  /** หัวของลูกค้าบนจอ ไว้ลอยป้ายออเดอร์ */
  headAt(doll: string) { const f = this.folk.get(doll); return f?.root.visible ? this.project(V(f.root.position.x, f.headY() + 0.45, f.root.position.z)) : null; }
  /** รูปหน้าตัวละครสำหรับมินิเกม วาดด้วยเรนเดอร์แยกครั้งเดียวแล้วเก็บไว้ */
  private faces: Record<string, string> = {};
  portraits(dolls: readonly string[]): Record<string, string> {
    const need = dolls.filter(d => !this.faces[d]); if (!need.length) return this.faces;
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(192, 192, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
    for (const doll of need) {
      const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 30), f = new Figure({ doll }, 1), sun = new THREE.DirectionalLight('#ffe0ac', 2.3); sun.position.set(-3, 5, 4); s.add(new THREE.HemisphereLight('#fff4e0', '#a08468', 2.1), sun, f.root);
      f.fresh = true; f.update(0.016, 0, { x: 0, z: 0, look: V(0, 3, 8), open: 0.5, mood: 0.6 }); const y = f.headY() - 0.62; cam.position.set(0, y, 3.4); cam.lookAt(0, y, 0); r.render(s, cam); this.faces[doll] = r.domElement.toDataURL();
    }
    r.dispose(); r.forceContextLoss(); return this.faces;
  }
  /** หัวของแขกขาจรบนจอ ไว้ลอยปุ่มแบ่งหมู */
  guestAt() { const k = this.view.name === 'play' ? this.view.game.guest?.kind : null; if (!k) return null; const f = this.folk.get('monk'); if (k === 'monk') return f?.root.visible ? this.project(V(f.root.position.x, f.headY() + 0.3, f.root.position.z)) : null; const o = k === 'dog' ? this.dog : this.cat; return this.project(V(o.position.x, o.position.y + (k === 'dog' ? 2.2 : 1.75), o.position.z)); }

  /** key แยกคนเดินผ่านออกจากลูกค้าที่ใช้โมเดลเดียวกัน */
  private person(doll: string, key = doll) {
    let f = this.folk.get(key); if (!f) { const aunt = (AUNTS as readonly string[]).includes(doll), src = aunt ? asset('auntie') : ''; f = new Figure({ doll, scale: doll === 'kid' ? 0.8 : 1, ...(src && { sprite: { src, ...AUNTIE_SHEET } }) }, this.folk.size * 1.7 + 0.4); f.root.visible = false; this.folk.set(key, f); this.s.add(f.root); } return f;
  }
  private put(doll: string, dt: number, pose: Pose, from?: [number, number], key = doll) { const f = this.person(doll, key); if (!f.root.visible) { f.root.visible = true; f.root.position.set(from?.[0] ?? pose.x, 0, from?.[1] ?? pose.z); f.fresh = true; } f.update(dt, this.t, pose); this.seen.add(key); return f; }

  private frame = (now: number) => { this.raf = requestAnimationFrame(this.frame); const dt = Math.min(0.05, (now - (this.last || now)) / 1000); this.last = now; this.t += dt; this.shake *= Math.exp(-9 * dt); this.smack = Math.max(0, this.smack - dt); this.onFrame?.(dt); this.draw(dt); this.r.render(this.s, this.cam); };

  private draw(dt: number) {
    const { view: v, t } = this; this.seen.clear(); this.coal.color.setHSL(0.055 + Math.sin(t * 5) * 0.008, 1, 0.5 + Math.sin(t * 3.1) * 0.05); const street = v.name !== 'play'; this.pots.forEach(p => { p.visible = street; }); this.bench.visible = !street;
    const sticks = v.name === 'play' ? v.game.slots : this.demo; this.skewers.forEach((k, i) => { const s = sticks[i]; if (s) k.show(s, dt, slotX(i, sticks.length), t); else { k.root.visible = false; k.id = -1; } }); this.smoke(dt, sticks);
    this.props.visible = false; this.fires.forEach(f => f.forEach(x => { x.visible = false; })); if (v.name === 'play') this.drawPlay(dt, v.game); else if (v.name === 'intro') { this.dog.visible = this.cat.visible = this.truckCar.visible = false; this.drawIntro(dt, v.film); } else { this.dog.visible = this.cat.visible = this.truckCar.visible = false; this.drawFront(dt, v.name === 'result' ? v.mood : null); }
    for (const [id, f] of this.folk) if (!this.seen.has(id)) f.root.visible = false;
  }

  private smoke(dt: number, sticks: (Stick | null)[]) {
    this.puffAt -= dt; const hot = sticks.map((s, i) => ({ s, i })).filter(x => x.s) as { s: Stick; i: number }[], loud = (s: Stick) => ({ raw: 0.6, good: 1.4, warn: 7, burnt: 3 })[heatOf(s)] * (s.kind === 'fat' ? 1.6 : 1);
    if (this.puffAt <= 0) { const warn = hot.some(h => heatOf(h.s) === 'warn'); this.puffAt = warn ? 0.08 : hot.length ? 0.34 / Math.min(3, 1 + hot.length * 0.3) : 0.5; const pick = hot.length ? hot.map(h => ({ ...h, k: Math.random() * loud(h.s) })).sort((a, b) => b.k - a.k)[0]! : null, p = this.puffs.find(q => q.life >= q.max);
      if (p) { const heat = pick ? heatOf(pick.s) : 'raw', dark = heat === 'warn' || heat === 'burnt'; p.life = 0; p.max = 1.3 + Math.random() * 0.7; p.vx = (Math.random() - 0.3) * 0.5; p.size = (pick?.s.kind === 'fat' ? 1.15 : 0.8) * (dark ? 1.1 : 1); p.s.visible = true; p.s.position.set(pick ? slotX(pick.i, sticks.length) : (Math.random() - 0.5) * 6, 2.95, 0.9 - Math.random() * 0.8); p.s.material.color.set(dark ? '#1c1819' : '#ffffff'); } }
    for (const p of this.puffs) { if (p.life >= p.max) { p.s.visible = false; continue; } p.life += dt; const u = Math.min(1, p.life / p.max); p.s.position.y += dt * (1.3 - u * 0.5); p.s.position.x += dt * p.vx; p.s.scale.setScalar(p.size * (0.4 + u * 1.5)); p.s.material.opacity = Math.sin(Math.min(1, u * 1.15 + 0.05) * Math.PI) * (p.s.material.color.r < 0.5 ? 0.66 : 0.36); }
  }

  private drawPlay(dt: number, g: Game) {
    this.sign.visible = false;
    const { t } = this, k = g.cutter, inFront = !!k && k.state === 'front', cam = V(0, 6, 8), n = g.cards.length, at = (i: number) => (i - (n - 1) / 2) * 2;
    g.cards.forEach((c, i) => { const mad = 1 - c.wait / c.max, on = i === g.sel, mood = k ? 1 : mad > 0.65 ? 1 : mad - 0.3;
      this.put(c.doll, dt, { x: at(i), z: on ? -1.15 : -1.5, speed: 4, look: k ? V(1, 3.5, -1) : cam, mood, open: mad > 0.65 ? 0.5 + Math.sin(t * 9 + i) * 0.4 : 0.1, shake: mad > 0.65 ? 0.6 : 0, lean: on ? 0.12 : 0, hands: on && !k ? [0, 2.55, 0.95] : undefined }, [i < n / 2 ? -9 : 9, -4.5]); });
    this.gone = this.gone.filter(o => o.t < 1.8 && !g.cards.some(c => c.doll === o.doll)); for (const o of this.gone) { o.t += dt; const stay = o.t < 0.45, x = at(o.x); this.put(o.doll, dt, { x: stay ? x : 10, z: stay ? -1.6 : -3, speed: stay ? 7 : 1.5, turn: stay ? 0 : 1.2, look: stay ? cam : V(12, 3, -2), open: o.happy ? 0.7 : 0.9, mood: o.happy ? -0.4 : 1, wave: o.happy && stay, shake: o.happy ? 0 : 0.8 }); }
    const id = k?.disguised ? 'sneak' : AUNTS[this.aunt]!; // โป๊ะแตกแล้วเปลี่ยนร่างตรงที่ยืนอยู่
    if (this.cutDoll === 'sneak' && id !== 'sneak') { const f = this.person(id), from = this.person('sneak').root; f.root.position.copy(from.position); f.root.rotation.y = from.rotation.y; f.fresh = false; }
    this.cutDoll = id; if (k) this.put(id, dt, { x: inFront ? 1 : 2.4, z: inFront ? -0.95 : -1.3, speed: inFront ? 9 : 4.5, turn: inFront ? 0 : -1, lean: inFront ? 0.25 : 0.12, look: V(0.4, 2.6, 2), mood: 0.9, open: 0.4 + Math.sin(t * 11) * 0.35, hands: inFront ? [0, 2.9 + Math.sin(t * 7) * 0.2, 1.35] : undefined }, [7.5, -1.2]);
    else if (this.auntGone) { const a = this.auntGone; a.t += dt; if (a.t > 1.1) this.auntGone = null; else this.put(id, dt, a.loot ? { x: 9, z: -2.6, speed: 2.4, turn: 1.3, look: V(12, 3, -2), wave: true, open: 1, mood: -0.4 } : { x: 9.5, z: -2.2, y: Math.sin(Math.min(1, a.t / 0.9) * Math.PI) * 1.4, speed: 3.6, roll: -1.1, dizzy: 1, open: 1, mood: -1, wave: true }); }
    this.street3d(dt, g);
    this.playCam(1, 1);
  }
  /** ชีวิตหลังร้าน: คนเดินผ่าน รถพุ่มพวง พระ หมา แมว */
  private street3d(dt: number, g: Game) {
    const { t } = this;
    // คนเดินไปมาบนฟุตบาทหลังลูกค้า สลับทิศ สลับจังหวะ
    [0, 1].forEach(i => { const lap = t * (i ? 0.085 : 0.06) + i * 0.55, u = lap % 1, dir = i ? -1 : 1; this.put(WALKERS[(Math.floor(lap) * 2 + i) % WALKERS.length]!, dt, { x: dir * (u * 22 - 11), z: -4.4 - i * 1.4, speed: 30, turn: dir * Math.PI / 2, look: V(dir * 20, 3, -5) }, undefined, 'walk' + i); });
    if (this.truckAt >= 0) { this.truckAt += dt; this.truckCar.position.set(-13 + this.truckAt * 3.4, Math.abs(Math.sin(t * 13)) * 0.04, -7.6); if (this.truckCar.position.x > 13) this.truckAt = -1; }
    this.truckCar.visible = this.truckAt >= 0;
    if (this.schoolAt >= 0) { this.schoolAt += dt; [0, 1, 2].forEach(i => { const x = 10 - this.schoolAt * 3 + i * 1.3; this.put('kid', dt, { x, z: -9, speed: 30, turn: -Math.PI / 2, look: V(-20, 3, -3) }, undefined, 'school' + i); }); if (this.schoolAt > 8) this.schoolAt = -1; }
    const who = g.guest?.kind ?? null; if (who) { if (who !== this.guestLast) this.guestOut = 0; this.guestLast = who; this.guestOut = 0; } else this.guestOut += dt;
    const show = who ?? (this.guestOut < 1.6 ? this.guestLast : null), leave = !who;
    if (show === 'monk') this.put('monk', dt, { x: leave ? -10 : 3.05, z: leave ? -2.4 : -1.2, speed: leave ? 1.1 : 2.2, turn: leave ? -Math.PI / 2 : -0.25, look: leave ? V(-12, 3, -2) : V(1, 3, 8) }, [9, -1.6]);
    const pet = (o: THREE.Group & { tail?: THREE.Object3D; head?: THREE.Object3D }, on: boolean, x: number, y: number, z: number, from: number) => { if (!on) { o.visible = false; return; } if (!o.visible) { o.visible = true; o.position.set(from, y, z); } o.position.x += ((leave ? from * 2 : x) - o.position.x) * (1 - Math.exp(-(leave ? 1.6 : 4) * dt)); o.position.y = y + Math.abs(Math.sin(t * 4)) * 0.03; o.position.z = z; };
    pet(this.dog, show === 'dog', -2.95, 2.25, -0.3, -7); if (this.dog.visible && this.dog.tail) this.dog.tail.rotation.x = Math.sin(t * 16) * 0.7;
    pet(this.cat, show === 'cat', 2.85, 2.6, -0.4, 6); if (this.cat.visible && this.cat.head) this.cat.head.rotation.z = Math.sin(t * 2.2) * 0.16;
  }
  /** มุมแม่ค้า ก้มมองเตา k: 0 = ถอยไกลตอนฉากเปิด */
  private playCam(k: number, look: number) { const b = this.box, wide = (b.right - b.left) / (b.bottom - b.top) > 1.15; /* เล่นจริงก้มเข้าหาเตา จอแนวนอนเตี้ยๆ เล็งที่ตัวเตาเลย */ if (this.view.name === 'play') { const low = (wide && this.h <= 520) || b.bottom - b.top < 240; /* พื้นที่เตี้ย ตัดหลังร้านออก ให้ช่องเตาใหญ่พอแตะ */ const at = V(0, low ? 2.85 : 3.05, low ? 0.9 : 0.6), from = V(0, 11.4, 10.6), hv = low ? 1.7 : wide ? 2.75 : 2.5; this.aim(at, from, 3.5, hv);
      /* หัวลูกค้าต้องอยู่ใต้ขอบหัวจอเสมอ ป้ายออเดอร์จะได้ไม่บังหน้า: ไม่พอดีก็ย่อ แล้วเลื่อนฉากลง */
      const span = () => [this.project(V(0, HEAD, -1.15)).y, this.project(V(0, 2.8, 2.5)).y] as const; let [top, bottom] = span(); if (top >= b.top) return;
      const k = Math.max(0.7, Math.min(1, (b.bottom - b.top) / (bottom - top))); this.aim(at, from, 3.5 / k, hv / k); [top, bottom] = span(); this.aim(at, from, 3.5 / k, hv / k, Math.max(0, b.top - top)); return; } this.aim(V(0, 3.75 + (1 - k) * 0.4, 0.4 - (1 - k) * 2.2), V((1 - k) * -3.5, 9.4 - (1 - k) * 1.5, 11.2 + (1 - k) * 2), (wide ? 4.2 : 3.62) + (1 - k) * 1.9, (wide ? (this.h > 520 ? 3.65 : 3.1) : 3.3) * look); }

  /** มุมหน้าร้านจากฝั่งถนน */
  private drawFront(dt: number, mood: Mood | null) {
    this.sign.visible = true;
    const { t } = this, PI = Math.PI, cam = V(0, 4, -16), swing = Math.sin(t * 2.6);
    const face: Record<Mood, Partial<Pose>> = { proud: { open: 1, mood: 0.2, one: [1, 1.1, 4.9 + swing * 0.12, 0.5] }, happy: { open: 0.7, mood: -0.1, one: [1, 1.05, 4.6 + swing * 0.12, 0.5] }, meh: { open: 0.1, mood: 0.6, one: [1, 0.95, 3.4, 0.7] }, cry: { open: 1, mood: -1, shake: 0.5, one: [1, 0.95, 3.4, 0.7] } };
    const me = this.put('seller', dt, { x: 0, z: 3.4, y: 0.45, turn: PI, look: cam, ...face[mood ?? 'happy'] }); this.holdSpatula(me, -0.25 + swing * 0.12);
    if (!mood) { this.put('auntie', dt, { x: -2.55, z: -2.3, turn: PI - 0.5, look: cam, mood: 0.9, open: 0.3 + Math.max(0, Math.sin(t * 5)) * 0.5, lean: 0.12, hands: [0, 3 + swing * 0.15, 1.2] }); this.put('office', dt, { x: 2.75, z: -2.1, turn: PI + 0.35, look: V(-2.6, 3, -2.3), mood: 1, open: 0.7, shake: 0.4, hands: [0, 3.3, 0.7] }); }
    if (mood) this.aim(V(0, 4.9, 0), V(0, 5, -17), 3.9, 2.75); else this.aim(V(0, 3.75, 0), V(0, 4.6, -18), 3.95, 3.75);
  }

  private holdSpatula(me: Figure, tilt: number) {
    const h = me.arms?.[1]?.hand ?? me.arms?.[0]?.hand; if (!h) return; const p = h.getWorldPosition(new THREE.Vector3()); me.root.worldToLocal(p); this.spatula.position.set(p.x, p.y + 0.15, p.z + 0.05); this.spatula.rotation.z = tilt;
  }
  /** ถุงใส กระบวย และสายน้ำราด ใช้เฉพาะในคลิปเปิดร้าน */
  private introProps() {
    const sticks = [{ kind: 'fat', heat: 'good' }, { kind: 'lean', heat: 'good' }, { kind: 'fat', heat: 'good' }] as const;
    this.bagArt = [false, true].map(sauce => canvasTex(BAG.w * 3, BAG.h * 3, c => { c.clearRect(0, 0, BAG.w * 3, BAG.h * 3); c.save(); c.scale(3, 3); drawBag(c, { sticks: [...sticks], rice: 1, jaew: false, sauce }); c.restore(); }));
    this.bag = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2), new THREE.MeshBasicMaterial({ map: this.bagArt[0]!, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, toneMapped: false })); this.bag.rotation.y = Math.PI;
    const steel = mat('#d5dbe0', { metalness: 0.5, roughness: 0.3 }); part(this.ladle, new THREE.SphereGeometry(0.34, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), steel, [0, 0, 0]); part(this.ladle, cyl, steel, [-0.7, 0.18, 0], [0.05, 1.1, 0.05], [0, 0, Math.PI / 2 - 0.3]); part(this.ladle, cyl, '#a8480c', [0, -0.02, 0], [0.31, 0.04, 0.31]);
    // ไฟลุกหลังคู่ดวล ป้าไฟม่วงแดง แม่ค้าไฟส้มทอง
    this.fires = [['#7a0f6e', '#e0242f', '#ff9a3c'], ['#d7261c', '#ff8a1f', '#ffe45c']].map(([out, mid, core]) => {
      const tex = canvasTex(128, 256, c => { c.clearRect(0, 0, 128, 256); [[out!, 1], [mid!, 0.72], [core!, 0.42]].forEach(([color, k]) => { const w = 60 * (k as number), h = 250 * (k as number); c.fillStyle = color as string; c.beginPath(); c.moveTo(64, 256 - h); c.bezierCurveTo(64 + w * 0.2, 256 - h * 0.65, 64 + w * 1.25, 256 - h * 0.4, 64 + w * 0.75, 256 - h * 0.1); c.quadraticCurveTo(64, 262, 64 - w * 0.75, 256 - h * 0.1); c.bezierCurveTo(64 - w * 1.25, 256 - h * 0.45, 64 - w * 0.1, 256 - h * 0.55, 64, 256 - h); c.fill(); }); });
      return Array.from({ length: 9 }, () => { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.94 })); f.center.set(0.5, 0); f.visible = false; this.s.add(f); return f; });
    });
    this.stream = part(this.props, cyl, new THREE.MeshStandardMaterial({ color: '#b4500d', roughness: 0.2 }), [0, 0, 0], [0.09, 1, 0.09]); this.props.add(this.bag, this.ladle); this.props.visible = false; this.s.add(this.props);
  }
  /** คลิปเปิดร้านด้วยตัวละครในเกม: ย่าง ราดส่งถุง ป้ามหาภัยบุก แล้วประจันหน้ากันหน้าเตา */
  private drawIntro(dt: number, film: Film) {
    const PI = Math.PI, { t } = this, beat = introBeat(film.t), u = film.t - INTRO.at[beat]!, hit = film.hit < 0 ? -1 : film.t - film.hit, front = V(0, 4, -16);
    if (beat !== this.beat) { this.beat = beat; if (beat === 2) this.shake = 1; } if (hit >= 0 && !this.struck) this.shake = 1.4; this.struck = hit >= 0;
    if (film.calm) this.shake = 0; // ลดการเคลื่อนไหว: ไม่สั่น ไม่เลื่อนกล้อง
    this.sign.visible = beat >= 2; /* สองช่วงแรกซ่อนป้าย ไม่ให้บังเตากับถุง */ this.props.visible = beat === 1;
    const said = hit < 0 ? INTRO.duel.reduce<(typeof INTRO.duel)[number] | null>((a, l) => (film.t >= l.at ? l : a), null) : null, talk = (who: boolean) => (said && said.aunt === who && film.t - said.at < 0.9 ? 0.5 + Math.sin(t * 17) * 0.5 : 0.05);
    if (beat < 2) { // แม่ค้าหลังเตา ลูกค้ายืนรอหน้าร้าน
      const give = THREE.MathUtils.smoothstep(beat === 1 ? u : 0, 1, 1.7);
      const me = this.put('seller', dt, { x: beat === 1 ? 0.6 : 0, z: 3.4, y: 0.45, turn: PI, look: front, mood: -0.3, open: 0.5, hands: beat === 1 ? [0, 2.9, 1.3] : [0.2, 2.8 + Math.sin(t * 6) * 0.15, 1.1] }); this.holdSpatula(me, -0.3);
      this.put('office', dt, { x: 2.3, z: -1.7, turn: -1.25, look: V(0, 4, 2), mood: -0.2, open: 0.2 + give * 0.6, hands: give > 0.6 ? [0, 2.9, 1.2] : undefined });
      [['mom', 3, -1.9], ['student', 3.7, -2.1], ['uncle', 4.4, -2.3]].forEach(([doll, x, z], i) => this.put(doll as string, dt, { x: x as number, z: z as number, turn: -1.3, look: V(0, 4, 1), mood: 0.1, open: Math.max(0, Math.sin(t * 3 + i * 2)) * 0.3 }, undefined, `q${i}`));
      if (beat === 1) {
        const pouring = u > 0.15 && u < 1; this.bag!.material.map = this.bagArt[u > 0.55 ? 1 : 0]!; this.bag!.position.set(-0.9 + give * 2.5, 3.4 - give * 0.2, -0.9 - give * 0.5);
        this.ladle.visible = u < 1.1; this.ladle.position.set(-1.1, 5.3, -0.9); this.ladle.rotation.z = -THREE.MathUtils.smoothstep(u, 0, 0.3) * 0.9; this.stream!.visible = pouring; this.stream!.position.set(-0.9, 4.6, -0.92); this.stream!.scale.set(0.09 + Math.sin(t * 30) * 0.015, 1.4, 0.09);
      }
      const d = film.calm ? 0.8 : u;
      if (beat === 0) this.aim(V(0, 3.1, 1.4), V(2 - d * 0.5, 7.2, -5.5 + d * 0.5), 2.9 - d * 0.25, 2.5 - d * 0.2); else this.aim(V(1.2, 3.8, -0.9), V(0.5, 5, -15), 3.5, 2.8);
      return;
    }
    // ป้าบุกจากขวาจอ ชนลูกค้ากระเด็น แม่ค้าออกมาขวางหน้าร้าน
    const face = beat === 3 && hit < 0 && introShot(film.t) === 'wide'; // ช็อตคู่ครึ่งตัว ขยับเข้าประชิดกัน
    const rush = beat === 2 ? THREE.MathUtils.smoothstep(u, 0, 0.8) : 1, gone = beat === 2 ? u : 9;
    if (gone < 1.2) this.put('office', dt, { x: 0.4 + gone * 6, z: -1.9, speed: 14, roll: -Math.min(1.2, gone * 1.6), dizzy: 1, open: 1, mood: -1, wave: true, turn: -0.4 });
    const fly = hit < 0 ? 0 : hit, aunt = this.put('bully', dt, { x: -7 + rush * 5.5 + (face ? 0.45 : 0) - fly * 7, y: fly ? Math.sin(Math.min(1, fly / 0.9) * PI) * 2.4 : 0, z: -1.9, speed: 16, turn: fly ? fly * 9 : PI / 2 + 0.55, roll: fly ? fly * 2.6 : 0, lean: fly ? 0 : 0.3, look: V(1.5, 4.2, -2.4), mood: 0.9, open: fly ? 1 : beat === 2 ? 0.8 : talk(true), dizzy: fly ? 1 : 0, shake: talk(true) > 0.1 ? 0.35 : 0, hands: fly ? undefined : [0, 3, 1.15] }, [-7, -1.9]);
    const me = this.put('seller', dt, { x: (face ? 1.05 : 1.5) - (hit >= 0 && hit < 0.25 ? 0.7 : 0), z: -1.9, speed: 12, turn: -PI / 2 - 0.55, look: V(aunt.root.position.x, 4.2, -2.4), lean: hit >= 0 ? 0.35 : beat === 3 ? 0.26 : 0, mood: 0.9, open: hit >= 0 ? 0.9 : talk(false), wave: hit >= 0, hands: beat === 3 && hit < 0 ? [0.3, 3.3, 1] : undefined }, [3.6, 1.5]);
    this.holdSpatula(me, hit >= 0 ? -1.6 + Math.min(1, hit * 5) * 2.4 : -0.5 + Math.sin(t * 9) * 0.06);
    // คนต่อคิวยืนล้อม โวยตอนโดนแซง เฮตอนป้าปลิว
    const angry = film.t >= INTRO.crowd.at;
    [['mom', 2.65, -0.8, -0.8], ['uncle', 3.55, -1.3, -1.1], ['student', -2.65, -0.8, 0.8]].forEach(([doll, x, z, turn], i) => { const hop = hit >= 0 && !film.calm ? Math.abs(Math.sin(t * 9 + i)) * 0.3 : 0; this.put(doll as string, dt, { x: x as number, y: hop, z: z as number, turn: turn as number, look: V(0, 3.8, -2), lean: beat === 2 && !angry ? -0.2 : 0.08, mood: hit >= 0 ? -0.6 : angry ? 0.9 : -1, open: angry ? 0.4 + Math.sin(t * 13 + i * 2) * 0.4 : 0.9, wave: hit >= 0, shake: beat === 2 && angry ? 0.25 : 0, hands: hit < 0 && angry && i !== 1 ? [0, 3.1, 1.2] : undefined }, undefined, `q${i}`); });
    const shot = hit >= 0 ? 'wide' : introShot(film.t), calm = film.calm;
    if (beat === 3 && (shot === 'aunt' || shot === 'me')) [aunt, me].forEach((who, side) => { const p = who.root.position, rise = THREE.MathUtils.smoothstep(u, 0, 0.4), now = calm ? 0 : t;
      this.fires[side]!.forEach((f, i) => { const k = i / 8 - 0.5, flick = 1 + Math.sin(now * (11 + i) + i * 2.4) * 0.18 + Math.sin(now * 23 + i) * 0.08, tall = (4.7 - Math.abs(k) * 3.6 + (i % 2) * 0.6) * rise; f.visible = true; f.position.set(p.x + k * 2.3, 0.6 + (i % 3) * 0.35, p.z + 0.75 + (i % 2) * 0.12); f.scale.set(1.35 * flick, Math.max(0.01, tall * flick), 1); }); });
    const flat = this.w > this.h, mid = flat ? 2.9 : 3.3; // จอแนวนอนเตี้ย เล็งที่หน้าคน จอตั้งเห็นทั้งตัว
    if (beat === 2) this.aim(V(0.3, 3.5, -1.5), V(0, 4.6, -14), 3.7, 3.1);
    else if (face) { const y = me.headY() - (flat ? 1.15 : 1); this.aim(V(0, y, -1.9), V(0, y - 0.3, -13), 1.85, flat ? 2.05 : 2.4); } // ครึ่งตัวสองคน ขาอยู่ใต้แถบดำ
    else if (shot === 'wide') this.aim(V(0, mid, -1.9), V(0, mid - 0.1, -13), 3.2, 2.8);
    else { // โคลสอัพหน้าคนพูด มุมเสยเล็กน้อย ค่อยๆ ดันเข้า
      const dir = shot === 'aunt' ? 1 : -1, who = shot === 'aunt' ? aunt : me, p = who.root.position, y = who.headY() - 0.35, since = film.t - INTRO.duel.reduce<number>((a, l) => (film.t >= l.at ? l.at : a), 0), push = calm ? 0.1 : Math.min(1, since) * 0.18;
      this.aim(V(p.x + dir * 0.15, y, p.z), V(p.x + dir * 3, y - 0.9, -10), 1.25 - push, 1.45 - push);
    }
  }

  /** ภาพหน้าร้านสำหรับใบสรุป */
  photo(mood: Mood, w = 960, h = 600) {
    this.setView({ name: 'result', mood }); const keep = { w: this.w, h: this.h, box: this.box }, ratio = this.r.getPixelRatio(); Object.assign(this, { w, h, box: { left: 0, right: w, top: 0, bottom: h } }); this.shake = 0; for (let i = 0; i < 40; i++) { this.t += 0.04; this.draw(0.04); }
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.r.render(this.s, this.cam); cv.getContext('2d')!.drawImage(this.r.domElement, 0, 0); Object.assign(this, keep); this.r.setPixelRatio(ratio); this.r.setSize(this.w, this.h); return cv;
  }
  dispose() { cancelAnimationFrame(this.raf); this.ro.disconnect(); this.r.dispose(); this.r.domElement.remove(); }
}
/** ความสูงยอดหัวลูกค้าในฉากเล่น */
const HEAD = 5.45;
/** เตา 4 ช่องวางห่างกว่า ช่องใหญ่แตะง่าย */
const slotGap = (n: number) => (n > 4 ? 1.05 : 1.5), slotX = (i: number, n: number) => (i - (n - 1) / 2) * slotGap(n);
