// ฉากงานแฟนมีต: วาดตามสถานะเกมอย่างเดียว ไม่ตัดสินคะแนน
import * as THREE from 'three';
import { mat } from '@dolls';
import { G, Figure, part, bake, type Pose } from '@seat/scene/figure.ts';
import { BACKDROP, BOSS_SIGN, LEVELS, FAN_SIGNS, SPRINT_TIME, type ActorId, type Cell, type Mode as ShotMode, type OutfitId, type BonusAct } from '../data/gameData.ts';
import { getNames } from '../utils/names.ts';
import { HALF, LENS, type Game, type Rival, ZONE } from '../game/engine.ts';
import { Bonus } from './bonus.ts';
import { room } from './room.ts';
import { SHOT } from '../utils/frame.ts';
import { wearNext, Actor, ball, board, fanBoard, cone, cube, cyl } from './actor.ts';

/** taps/เกจ เป็นของหน้าจอวิ่ง ฉากแค่อ่าน */
export interface Sprint { t: number; gauge: number }
export type Mood = 'proud' | 'happy' | 'meh' | 'cry';
type View = { name: 'start' } | { name: 'intro' } | { name: 'finale'; idol: ActorId } | { name: 'sprint'; sprint: Sprint } | { name: 'play'; game: Game } | { name: 'result'; mood: Mood } | { name: 'bonus'; bonus: Bonus };
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), TRACK = 100, DUO: ActorId[] = ['duoA', 'duoB'], BAND: ActorId[] = ['band1', 'band2', 'band3', 'band4'];
const clear = (color: string, opacity: number) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
/** ท่าโพสของเรา วนไปเรื่อยๆ */
const POSES: { cell: Cell; pose: Partial<Pose>; heart?: boolean }[] = [
  { cell: 'heart', pose: { hands: [0, 3.1, 1.05], roll: 0.05, open: 0.5 }, heart: true }, { cell: 'peace', pose: { pole: true, roll: -0.07, open: 0.6 } },
  { cell: 'smile', pose: { wave: true, open: 1 } }, { cell: 'deadpan', pose: { hands: [0, 2.35, 0.8], lean: -0.1, mood: 0.9 } }, { cell: 'heart', pose: { hands: [0, 5.1, 0.2], open: 0.7 }, heart: true },
  { cell: 'peace', pose: { squat: 0.3, stance: 0.38, hands: [0.6, 3.3, 0.8], spread: 0.9, roll: 0.14, open: 0.7 } }, { cell: 'point', pose: { hands: [1.2, 4.3, 0.5], spread: 0.35, lean: -0.12, roll: -0.12, open: 0.8 } },
  { cell: 'smile', pose: { hands: [0, 2.8, 0.95], spread: 0.55, roll: -0.18, open: 0.9 }, heart: true }, { cell: 'spot', pose: { y: 0.28, stance: 0.4, hands: [0, 4.1, 0.5], spread: 1.6, open: 1 } },
  { cell: 'point', pose: { one: [1, 0.55, 4.55, 0.65], roll: 0.04, open: 0.3, mood: 0.6 } }, { cell: 'smile', pose: { hands: [0, 3.85, 0.95], spread: 0.95, roll: 0.16, open: 0.6 } },
  { cell: 'spot', pose: { hands: [0, 3.5, 0.45], spread: 2.3, lean: -0.08, open: 1 } },
];

export class StageScene {
  onFrame?: (dt: number) => void;
  /** ความแรงสั่นกล้อง ลดเอง */
  shake = 0;
  /** มุมกล้องที่ผู้เล่นลากหมุนเอง (เรเดียน) */
  yaw = 0;
  private introAt = 0; private glitter = new THREE.Group(); private loveEyes: THREE.Group[] = []; private bandBoards: THREE.Group[] = []; private fire = new THREE.Group(); private shower = new THREE.Group(); private brollyProp = new THREE.Group(); private fenceProp = new THREE.Group(); private cardProp = new THREE.Group(); private dressed = -1; private oshiMark = new THREE.Mesh(new THREE.OctahedronGeometry(0.3), new THREE.MeshBasicMaterial({ color: '#ffd60a' }));
  /** ประกายทองกับตาหัวใจของแฟนคลับ ใช้เฉพาะคลิปเปิด */
  private sparkle() {
    // ไฟลุกหลังนางเอกตอนจบคลิป
    const flame = new THREE.ConeGeometry(1, 1, 7); const hot = ['#ff2a00', '#ff7a00', '#ffd000'].map(color => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.88, depthWrite: false }));
    for (let i = 0; i < 27; i++) this.fire.add(new THREE.Mesh(flame, hot[i % 3])); this.fire.visible = false; this.s.add(this.fire);
    const star = new THREE.OctahedronGeometry(1), gold = ['#ffd23f', '#fff6c4'].map(color => new THREE.MeshBasicMaterial({ color }));
    for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(star, gold[i % 2]); this.glitter.add(m); } this.glitter.visible = false; this.s.add(this.glitter);
    const paper = new THREE.PlaneGeometry(0.14, 0.22), inks = ['#ffd60a', '#ff2e7e', '#8ff0ff', '#fffdf6', '#b98be0'].map(color => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    for (let i = 0; i < 90; i++) this.shower.add(new THREE.Mesh(paper, inks[i % inks.length])); this.shower.visible = false; this.s.add(this.shower);
    // ร่มป้า แผงกั้นโซน และโฟโต้การ์ด
    const pink = new THREE.MeshBasicMaterial({ color: '#c026d3' }), white = new THREE.MeshBasicMaterial({ color: '#fffdf6' }), dome = new THREE.ConeGeometry(1.35, 0.6, 10, 1, true), rod = new THREE.BoxGeometry(0.07, 1.5, 0.07);
    for (const [geo, mt, y] of [[dome, new THREE.MeshBasicMaterial({ color: '#c026d3', side: THREE.DoubleSide }), 0], [new THREE.ConeGeometry(0.72, 0.34, 10), white, 0.16], [rod, white, -0.9]] as const) { const m = new THREE.Mesh(geo, mt); m.position.y = y; this.brollyProp.add(m); }
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 5.4), new THREE.MeshBasicMaterial({ color: '#120406', transparent: true, opacity: 0.55, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.position.set(2.75, 0.06, 2.7); this.fenceProp.add(floor);
    for (const y of [0.55, 1.15]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 5.4), pink); m.material = y > 1 ? new THREE.MeshBasicMaterial({ color: '#ffd60a' }) : pink; m.position.set(0, y, 2.7); this.fenceProp.add(m); }
    for (const z of [0.2, 2.7, 5.2]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.3, 0.18), white); m.position.set(0, 0.65, z); this.fenceProp.add(m); }
    // เทปเหลืองขึงขวางหน้าเวที มองจากกล้องเห็นชัด
    const tape = new THREE.MeshBasicMaterial({ color: '#ffd60a' }); for (const [y, z] of [[1.15, 3.9], [0.6, 3.9], [1.15, 0.9]] as const) { const m = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.16, 0.06), tape); m.position.set(2.75, y, z); this.fenceProp.add(m); }
    const stop = board('⛔ กั้นโซน', 2.6, 0.9, '#c4101c', '#fff', '#ffd60a'); stop.position.set(1.5, 1.35, 4.05); this.fenceProp.add(stop);
    this.cardProp.add(board('★\nการ์ด', 1, 1.4, '#ff2e7e', '#fffdf6', '#ffd60a'));
    // การ์ดเห็นทะลุตัวคนเสมอ จะได้รู้ว่าต้องเดินไปเก็บตรงไหน
    this.cardProp.traverse(o => { if (o instanceof THREE.Mesh) { (o.material as THREE.Material).depthTest = false; o.renderOrder = 20; } });
    for (const prop of [this.brollyProp, this.fenceProp, this.cardProp]) { prop.visible = false; this.s.add(prop); }
    const red = new THREE.MeshBasicMaterial({ color: '#ff2e63' });
    this.crowd.slice(0, 6).forEach(({ f }) => [-1, 1].forEach(s => { const h = new THREE.Group(); [-1, 1].forEach(x => part(h, G.ball, red, [x * 0.07, 0.05, 0], [0.09, 0.09, 0.05])); part(h, new THREE.ConeGeometry(1, 1, 5), red, [0, -0.07, 0], [0.14, 0.16, 0.05], [Math.PI, 0, 0]); h.position.set(s * 0.2, 0.06, 0.58); h.visible = false; f.head?.add(h); this.loveEyes.push(h); }));
  }
  turn(px: number) { this.yaw = THREE.MathUtils.clamp(this.yaw - px * 0.005, -0.6, 0.6); }
  private r: THREE.WebGLRenderer; private s = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(30, 1, 0.1, 140); private lens = new THREE.PerspectiveCamera(30, 4 / 3, 0.1, 80);
  private view: View = { name: 'start' }; private actors = new Map<ActorId, Actor>(); private guard: Figure; private crowd: { f: Figure; stick: THREE.Group; at: number }[] = []; private side: { f: Figure; x: number; z: number }[] = [];
  private host: HTMLElement; private ro: ResizeObserver; private raf = 0; private last = 0; private t = 0; private w = 1; private h = 1; private top = 0; private bottom = 0; private sun: THREE.DirectionalLight;
  private guide = new THREE.Group(); private zone: THREE.Mesh; private edge: THREE.Mesh; private spot: THREE.Mesh; private cone: THREE.Mesh; private pool: THREE.Mesh; private arrow: THREE.Mesh; private heart = new THREE.Group(); private name: THREE.Group; private tripod = new THREE.Group(); private ground: THREE.Mesh; private tiles: THREE.Mesh[] = []; private signs: { auntie: THREE.Group; auntie2: THREE.Group; auntie3: THREE.Group; phone: THREE.Group; zoom: THREE.Group }; private stars: THREE.Mesh[] = []; private beams: THREE.Group[] = []; private chairs: THREE.Group[] = []; private palT = 0; private pals = false; private decor: THREE.Group[] = []; private titles: THREE.Group[] = []; private signsName: { duo: THREE.Group; band: THREE.Group }[] = []; private confetti: THREE.Mesh[] = []; private tier = 2;
  private auntSign!: THREE.Group; private bossSign!: THREE.Group; private run = 0; private eye = 0; private push = 0; private pushAt = 0;

  constructor(host: HTMLElement) {
    this.host = host; const r = this.r = new THREE.WebGLRenderer({ antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1; host.append(r.domElement); r.domElement.style.display = 'block';
    const S = this.s; S.background = new THREE.Color('#1c1018'); S.add(new THREE.HemisphereLight('#fffaf0', '#8a5a4a', 2)); const sun = this.sun = new THREE.DirectionalLight('#fff6e0', 2.2); sun.position.set(-4, 12, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 10, bottom: -8, far: 40 }); S.add(sun, sun.target);
    // เวที 3 ระดับตามด่าน สลับด้วย dress()
    const [T0, T1, T2] = this.decor = [new THREE.Group(), new THREE.Group(), new THREE.Group()]; S.add(T0, T1, T2);
    // ยาก แกรนด์: ม่านกำมะหยี่แดง เสาทอง โคมระย้า พรมแดงขอบทองบนพื้นหินดำ
    const gold = mat('#d9a93a', { metalness: 0.55, roughness: 0.3 }), velvet = ['#8c0f24', '#66081a'].map(c => mat(c, { roughness: 0.75 }));
    this.ground = part(S, cube, mat('#2b2026', { roughness: 0.35, metalness: 0.2 }).clone(), [0, -0.15, 3], [44, 0.3, 26]); part(T2, cube, '#b3132f', [0, 0.012, 2.2], [15, 0.03, 8.4]); part(T2, cube, gold, [0, 0.01, 2.2], [15.4, 0.02, 8.8]);
    part(T2, cube, velvet[1]!, [0, 3.6, -2.45], [17, 7.6, 0.2]); for (let i = 0; i < 27; i++) part(T2, cyl, velvet[i % 2]!, [-7.8 + i * 0.6, 3.6, -2.38], [0.34, 7.4, 0.16]);
    part(T2, cube, gold, [0, 7.55, -2.2], [17, 0.3, 0.5]); for (let i = 0; i < 9; i++) { const x = -6.8 + i * 1.7; part(T2, ball, velvet[0]!, [x, 7.4, -2.15], [0.95, 0.42, 0.3]); part(T2, ball, gold, [x + 0.85, 7.1, -1.9], 0.15); }
    [-1, 1].forEach(x => {
      part(T2, cyl, gold, [x * 6.9, 3.6, -1.6], [0.36, 7.2, 0.36]); [0.2, 0.55, 6.9, 7.25].forEach((y, i) => part(T2, cyl, gold, [x * 6.9, y, -1.6], [i === 0 || i === 3 ? 0.62 : 0.48, 0.3, i === 0 || i === 3 ? 0.62 : 0.48]));
      // โคมระย้า
      part(T2, cyl, gold, [x * 4.6, 7, -1.5], [0.03, 1.1, 0.03]); part(T2, cyl, gold, [x * 4.6, 6.4, -1.5], [0.6, 0.1, 0.6]);
      for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3, m = part(T2, ball, new THREE.MeshBasicMaterial({ color: '#fff3c4' }), [x * 4.6 + Math.cos(t) * 0.58, 6.58, -1.5 + Math.sin(t) * 0.58], [0.11, 0.17, 0.11]); m.castShadow = false; this.stars.push(m); part(T2, ball, gold, [x * 4.6 + Math.cos(t) * 0.36, 6.12, -1.5 + Math.sin(t) * 0.36], 0.08); }
      // ราวกั้นทองกับเชือกกำมะหยี่
      for (let i = 0; i < 4; i++) { part(T2, cyl, gold, [x * 7.6, 0.5, -0.6 + i * 2.4], [0.09, 1, 0.09]); part(T2, ball, gold, [x * 7.6, 1.08, -0.6 + i * 2.4], 0.15); if (i < 3) part(T2, cube, velvet[0]!, [x * 7.6, 0.86, 0.6 + i * 2.4], [0.11, 0.13, 2.4]); }
    });
    // บันไดทอง ตราบนยอด เสาคู่นอก และกระดาษทองโปรย
    [0, 1].forEach(i => part(T2, cube, i ? velvet[0]! : gold, [0, 0.14 + i * 0.2, -1.75 - i * 0.2], [12.6 - i * 0.7, 0.28 + i * 0.1, 0.5]));
    part(T2, ball, gold, [0, 7.75, -1.8], [0.75, 0.75, 0.2]); part(T2, ball, '#fff3c4', [0, 7.75, -1.62], [0.42, 0.42, 0.1]); [-1, 1].forEach(x => { [1, 2, 3].forEach(i => part(T2, ball, gold, [x * (0.7 + i * 0.42), 7.72 - i * 0.07, -1.85], [0.36, 0.2 - i * 0.03, 0.12], [0, 0, x * 0.3])); part(T2, cyl, gold, [x * 5.75, 3.6, -2.05], [0.2, 7.2, 0.2]); });
    for (let i = 0; i < 46; i++) { const m = part(T2, cube, new THREE.MeshBasicMaterial({ color: ['#ffd873', '#fff3c4', '#ff8fab'][i % 3] }), [((i * 37) % 130) / 10 - 6.5, 0, ((i * 53) % 34) / 10 - 1.7], [0.1, 0.02, 0.07]); m.castShadow = false; this.confetti.push(m); }
    // กลาง ดูดี: ม่านกรมท่าเรียบ ขอบเงิน พรมน้ำเงิน ไฟเส้นแนวตั้ง
    const silver = mat('#c9d3de', { metalness: 0.5, roughness: 0.35 }), navy = ['#1d3f73', '#163159'].map(c => mat(c, { roughness: 0.8 }));
    part(T1, cube, '#24508f', [0, 0.012, 2.2], [15, 0.03, 8.4]); part(T1, cube, silver, [0, 0.01, 2.2], [15.3, 0.02, 8.7]); part(T1, cube, navy[1]!, [0, 3.6, -2.45], [17, 7.6, 0.2]); for (let i = 0; i < 14; i++) part(T1, cyl, navy[i % 2]!, [-7.8 + i * 1.2, 3.6, -2.4], [0.6, 7.4, 0.14]);
    part(T1, cube, silver, [0, 7.45, -2.2], [17, 0.22, 0.4]); [-6.6, -5.3, 5.3, 6.6].forEach(x => { part(T1, cube, silver, [x, 3.6, -2.1], [0.34, 7.2, 0.2]); part(T1, cube, new THREE.MeshBasicMaterial({ color: '#dff3ff' }), [x, 3.6, -1.98], [0.12, 6.8, 0.04]).castShadow = false; });
    // ง่าย ธรรมดา: ลานหน้าห้าง ฉากไวนิลสีครีม โครงเหล็ก ธงราว พรมเขียว
    part(T0, cube, '#5aa27c', [0, 0.012, 2.2], [13.6, 0.03, 7.6]); part(T0, cube, '#f3e6c8', [0, 3.2, -2.45], [12.4, 6.6, 0.12]); [0, 1, 2, 3].forEach(i => part(T0, cube, ['#f7b267', '#8ecae6'][i % 2]!, [-4.65 + i * 3.1, 0.75, -2.37], [3.1, 1.5, 0.05]));
    [-6.3, 6.3].forEach(x => { part(T0, cyl, '#9aa2ab', [x, 3.4, -2.3], [0.09, 6.8, 0.09]); part(T0, cube, '#7d858e', [x, 0.08, -2], [0.9, 0.16, 1]); }); part(T0, cyl, '#9aa2ab', [0, 6.75, -2.3], [0.08, 12.7, 0.08], [0, 0, Math.PI / 2]);
    for (let i = 0; i < 16; i++) part(T0, cone, ['#e2342f', '#ffc929', '#3aa0d8', '#4fae5b'][i % 4]!, [-6 + i * 0.8, 6.35 - Math.sin((i % 8) / 7 * Math.PI) * 0.35, -2.34], [0.24, 0.5, 0.04], [Math.PI, 0, 0]);
    [T0, T1, T2].forEach(t => bake(t!));
    // สปอตไลต์แต่งเวที ส่ายช้าๆ ไม่เกี่ยวกับคะแนน
    ['#ff5fa8', '#5fd8ff', '#ffe27a', '#c58bff'].forEach((color, i) => {
      const g = new THREE.Group(), glow = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }); g.position.set([-5.6, -2.9, 2.9, 5.6][i]!, 7.3, -1.7);
      const cone = part(g, new THREE.CylinderGeometry(0.16, 1.15, 7.4, 24, 1, true), glow, [0, -3.7, 0]); cone.castShadow = cone.receiveShadow = false; part(g, cyl, '#17131f', [0, 0.12, 0], [0.3, 0.4, 0.3]); part(g, ball, new THREE.MeshBasicMaterial({ color }), [0, -0.1, 0], 0.2).castShadow = false;
      this.beams.push(g); S.add(g);
    });
    // เก้าอี้พลาสติกแดงของแก๊งป้า
    this.chairs = [0, 1].map(() => { const c = new THREE.Group(); part(c, cube, '#e2342f', [0, 0.86, 0], [1, 0.1, 0.85]); [-1, 1].forEach(x => [-1, 1].forEach(z => part(c, cube, '#c2202f', [x * 0.4, 0.42, z * 0.32], [0.1, 0.84, 0.1]))); c.visible = false; S.add(c); return c; });
    const ink = [['#fffdf6', '#d23b2f', '#3aa0d8'], ['#0f2444', '#eaf6ff', '#c9d3de'], ['#14090d', '#ffd873', '#d9a93a'], ['#120a2e', '#8ff0ff', '#c58bff']] as const; this.name = new THREE.Group(); S.add(this.name);
    this.titles = BACKDROP.map((b, i) => { const [bg, fg, edge] = ink[i]!, g = new THREE.Group(), /* ป้ายชื่อเมนเขียนใน writeNames() */ sub = board(b.title, 4.6, 0.75, bg, fg, edge); sub.position.set(0, 4.3, i === 0 ? -2.25 : -2.05); g.add(sub); this.name.add(g); return g; });
    for (let i = 0; i < 13; i++) { const m = part(S, ball, new THREE.MeshBasicMaterial({ color: ['#ffd873', '#fff6dc'][i % 2] }), [-7.6 + i * 1.27, 0.2, -1.95], 0.11); m.castShadow = false; this.stars.push(m); }
    [-1, 1].forEach(s => { for (let i = 0; i < 5; i++) part(S, ball, ['#ff9ccc', '#ffc929', '#b98be0'][i % 3], [s * (6.6 + (i % 2) * 0.7), 0.6 + i * 1.05, -1.7], 0.62); part(S, cube, '#8d8896', [s * 7.6, 0.95, 3], [0.1, 0.12, 9]); for (let i = 0; i < 4; i++) part(S, cyl, '#8d8896', [s * 7.6, 0.48, -0.6 + i * 2.4], [0.06, 0.95, 0.06]); });
    // กรอบกล้องบนพื้น แคบลงเมื่อเข้าใกล้เลนส์
    const Z = 4.6, k = 1 - Z / LENS, trap = (a: number, b: number, z0: number, z1: number) => [[-a, -z0], [a, -z0], [b, -z1], [-b, -z1]].map(([x, y]) => new THREE.Vector2(x, y)), shape = new THREE.Shape(trap(1, k, -0.35, Z)), ring = new THREE.Shape(trap(1, k, -0.35, Z)); ring.holes.push(new THREE.Path(trap(0.965, k * 0.955, -0.25, Z - 0.1).reverse()));
    this.zone = part(this.guide, new THREE.ShapeGeometry(shape), clear('#ffc929', 0.3), [0, 0.04, 0], 1, [-Math.PI / 2, 0, 0]); this.edge = part(this.guide, new THREE.ShapeGeometry(ring), clear('#fffaf0', 0.95), [0, 0.05, 0], 1, [-Math.PI / 2, 0, 0]);
    this.spot = part(this.guide, new THREE.RingGeometry(0.42, 0.58, 28), clear('#d4141c', 0.9), [0, 0.06, 0.8], 1, [-Math.PI / 2, 0, 0]); S.add(this.guide);
    this.cone = part(S, new THREE.CylinderGeometry(0.25, 1.35, 9, 28, 1, true), clear('#fff3b0', 0.24), [0, 4.5, 0.8]); this.pool = part(S, new THREE.CircleGeometry(1.35, 32), clear('#fff6c4', 0.75), [0, 0.07, 0.9], [1, 1.5, 1], [-Math.PI / 2, 0, 0]); [this.zone, this.edge, this.spot, this.cone, this.pool].forEach(m => { m.castShadow = m.receiveShadow = false; });
    // ขอบวงไฟสองชั้น เข้มกับส้มสด ตัดกับพื้นได้ทุกเวที
    for (const [from, to, color] of [[1.16, 1.36, '#ff7a00'], [1.36, 1.5, '#17191c']] as const) { const ring = new THREE.Mesh(new THREE.RingGeometry(from, to, 48), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, depthWrite: false })); ring.position.z = 0.01; this.pool.add(ring); }
    this.arrow = part(S, cone, '#00d5ff', [0, 5, 0], [0.34, 0.5, 0.34], [Math.PI, 0, 0]);
    const red = mat('#ff3d6e'); [-1, 1].forEach(x => part(this.heart, ball, red, [x * 0.12, 0.08, 0], [0.17, 0.17, 0.1])); part(this.heart, cone, red, [0, -0.13, 0], [0.26, 0.34, 0.1], [Math.PI, 0, 0]); S.add(this.heart);
    // กล้องของงาน
    part(this.tripod, cube, '#2a2d33', [0, 1.5, 0], [0.7, 0.5, 0.45]); part(this.tripod, cyl, '#6f7783', [0, 1.5, -0.32], [0.18, 0.3, 0.18], [Math.PI / 2, 0, 0]); [-0.35, 0, 0.35].forEach(x => part(this.tripod, cyl, '#17191c', [x, 0.7, Math.abs(x) - 0.1], [0.04, 1.5, 0.04], [0, 0, x * 0.7])); S.add(this.tripod);
    // ของในมือ
    const sg = fanBoard(FAN_SIGNS[0], this.portrait(), 2.3, 1.45); const phone = new THREE.Group(), zoom = new THREE.Group(); part(phone, cube, '#17191c', [0, 0, 0], [0.62, 1.05, 0.08]); part(phone, ball, '#6fc3f5', [-0.17, 0.36, 0.05], 0.08); part(zoom, cube, '#2a2d33', [0, 0, 0], [0.62, 0.42, 0.3]); part(zoom, cyl, '#f2f0ea', [0, 0, 0.6], [0.2, 0.95, 0.2], [Math.PI / 2, 0, 0]); part(zoom, cyl, '#17191c', [0, 0, 1.08], [0.24, 0.12, 0.24], [Math.PI / 2, 0, 0]); this.auntSign = sg; this.bossSign = fanBoard(BOSS_SIGN, this.portrait('band2'), 2.9, 1.5); this.signs = { auntie: sg, auntie2: fanBoard('ป้าจอง\nคนนี้', this.portrait('duoB'), 2.1, 1.32), auntie3: fanBoard('แก๊งป้า\nมาแล้ว', this.portrait('band1'), 2.1, 1.32), phone, zoom };
    (['me', 'auntie', 'auntie2', 'auntie3', 'staff', 'lens', 'bomb', 'pal1', 'pal2', 'pal3', 'faint', ...DUO, ...BAND] as ActorId[]).forEach((id, i) => { const a = new Actor(id, i * 1.7 + 0.4); if (id.startsWith('pal')) a.grow = 0.68; this.actors.set(id, a); S.add(a.root); a.root.visible = false; }); (['auntie', 'auntie2', 'auntie3'] as const).forEach(id => this.actors.get(id)!.root.add(this.signs[id])); this.actors.get('bomb')!.root.add(phone); this.actors.get('lens')!.root.add(zoom);
    // บัตรห้อยคอพี่ staff
    { const tag = new THREE.Group(), card = board('STAFF', 0.86, 0.5, '#fff7d6', '#c4222c', '#fff7d6'); card.position.set(0, 2.05, 0.82); tag.add(card); [-1, 1].forEach(s => part(tag, cube, '#1f5fd1', [s * 0.19, 2.58, 0.72], [0.07, 0.74, 0.04], [0, 0, s * 0.52])); this.actors.get('staff')!.root.add(tag); }
    this.guard = new Figure({ doll: 'guard' }, 3); this.guard.root.visible = false; S.add(this.guard.root);
    // แฟนคลับสองข้างเวที กับแถวยาวตอนวิ่งเข้างาน
    const fans = ['gossip', 'uni', 'nurse', 'mom', 'farang', 'worker', 'vendor', 'office', 'kid', 'lung'];
    fans.slice(0, 6).forEach((doll, i) => { const f = new Figure({ doll, scale: 0.95 }, i * 2.3); S.add(f.root); this.stick(f, i); this.side.push({ f, x: (i % 2 ? 1 : -1) * (8.5 + (i % 3) * 0.3), z: 0.2 + (i >> 1) * 2.1 }); });
    fans.forEach((doll, i) => { const f = new Figure({ doll, scale: doll === 'kid' ? 0.7 : 0.95 }, i * 1.9 + 1); S.add(f.root); f.root.visible = false; this.crowd.push({ f, stick: this.stick(f, i, i % 2 === 0 ? FAN_SIGNS[(i / 2 + 1) % FAN_SIGNS.length] : ''), at: i * 2.5 }); });
    for (let i = 0; i < 8; i++) this.tiles.push(part(S, cube, i % 2 ? '#ffc929' : '#fffaf0', [0, 0.02, 1.9], [1.5, 0.03, 0.22]));
    this.sparkle(); this.writeNames(); this.oshiMark.visible = false; S.add(this.oshiMark); this.ro = new ResizeObserver(() => this.measure()); this.ro.observe(host); this.measure(); this.raf = requestAnimationFrame(this.frame);
  }

  /** แท่งไฟหรือป้ายไฟเหนือหัว */
  private stick(f: Figure, i: number, text = '') {
    const g = new THREE.Group(); if (text) { const b = board(text, 1.9, 1.15, '#1b1424', ['#ffc929', '#8ff0ff', '#ff9ccc'][i % 3]); b.position.set(0, 5.95, 0.4); g.add(b); }
    else { part(g, cyl, '#fffaf0', [0.95, 4.9, 0.4], [0.06, 0.5, 0.06]); part(g, cyl, new THREE.MeshBasicMaterial({ color: ['#ff5fa8', '#b06cff', '#ffd447'][i % 3] }), [0.95, 5.5, 0.4], [0.13, 0.85, 0.13]); } f.root.add(g); return g;
  }

  /** เขียนป้ายชื่อเมนบนเวทีและป้ายไฟชื่อวงใหม่ ตอนเปิดเกมและหลังแก้ชื่อ */
  writeNames() {
    const n = getNames(), drop = (o: THREE.Object3D) => { o.removeFromParent(); o.traverse(m => { if (m instanceof THREE.Mesh) { const mt = m.material as THREE.MeshBasicMaterial; if (mt.map) { mt.map.dispose(); mt.dispose(); } } }); };
    this.titles.forEach((g, i) => {
      const old = this.signsName[i]; if (old) [old.duo, old.band].forEach(drop);
      // ชื่อเมนตัวใหญ่สุดบนเวที งานแรกมีเมนคนเดียว ตอนเป็นวงป้ายขึ้นชื่อวงให้ตรงกับแถบด้านบน
      const make = (text: string) => board(`★ ${text} ★`, i >= 2 ? 8.2 : 7, 1.7, '#ff2e7e', '#fffdf6', '#ffd60a'), duo = make(i ? n.duo.join(' × ') : n.duo[0]!), band = make(n.group);
      duo.position.set(0, 5.55, i === 0 ? -2.25 : -2.05); band.position.copy(duo.position); band.visible = false; g.add(duo, band); this.signsName[i] = { duo, band };
    });
    // ป้ายไฟชื่อวง สลับแทนป้ายเดิมของแฟนคลับตอนกรี๊ดในคลิป
    this.bandBoards.forEach(drop); this.bandBoards = [0, 2, 4].map((i, k) => { const b = board(n.group, 1.9, 1.15, '#1b1424', ['#ffc929', '#8ff0ff', '#ff9ccc'][k]); b.position.set(0, 5.95, 0.4); b.visible = false; this.crowd[i]!.f.root.add(b); return b; });
  }

  /** แต่งเวทีตามด่าน 0 ธรรมดา 1 ดูดี 2 ขึ้นไปแกรนด์ ป้ายชื่อกับป้าตัวแม่แยกตามด่าน */
  private dress(level: number) { this.dressed = level; this.bandSign(level, false); const tier = this.tier = Math.min(level, 2); this.decor.forEach((g, i) => { g.visible = i === tier; }); this.titles.forEach((g, i) => { g.visible = i === level; }); const boss = !!LEVELS[level]!.boss; this.actors.get('auntie')!.grow = boss ? 1.22 : 1; this.signs.auntie = boss ? this.bossSign : this.auntSign; this.actors.get('auntie')!.root.add(this.signs.auntie); (boss ? this.auntSign : this.bossSign).removeFromParent(); this.beams.forEach((g, i) => { g.visible = tier === 2 || (tier === 1 && (i === 1 || i === 2)); }); }
  private bandSign(level: number, on: boolean) { const s = this.signsName[level]!; s.duo.visible = !on; s.band.visible = on; }
  setView(v: View) { this.view = v; this.yaw = 0; if (v.name === 'intro' || v.name === 'finale') { this.dress(v.name === 'intro' ? 1 : 3); this.introAt = performance.now(); } if (v.name === 'start') this.dress(2); if (v.name === 'play') this.dress(v.game.level); if (v.name === 'sprint') { this.run = TRACK; const m = this.actors.get('me')!; m.root.position.set(TRACK, 0, 1); m.fig.fresh = true; } if (v.name === 'play') this.actors.forEach(a => { a.fig.fresh = true; }); requestAnimationFrame(() => this.measure()); this.measure(); }
  /** แขนเราพุ่งออกไปตอนผลัก */
  shove(dir: number) { this.push = 0.28; this.pushAt = dir; }

  measure() {
    const w = this.w = Math.max(1, this.host.clientWidth), h = this.h = Math.max(1, this.host.clientHeight); let top = 0, bottom = h;
    document.querySelectorAll<HTMLElement>('[data-inset]').forEach(e => { const b = e.getBoundingClientRect(); if (!b.height) return; if (e.dataset.inset === 'top') top = Math.max(top, b.bottom); else bottom = Math.min(bottom, b.top); });
    if (bottom - top < 150) { const m = (top + bottom) / 2; top = m - 75; bottom = m + 75; } this.top = top; this.bottom = bottom; this.r.setSize(w, h);
  }
  /** วางกล้องให้กล่องกว้าง hw สูง hv รอบจุด at พอดีพื้นที่ว่างบนจอ */
  private aim(at: THREE.Vector3, from: THREE.Vector3, hw: number, hv: number) {
    const { cam, w, h, top, bottom } = this, px = Math.min(w / 2 / hw, (bottom - top) / 2 / hv), d = from.distanceTo(at); cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(h / 2 / px / d)); cam.aspect = w / h; cam.position.copy(from); cam.lookAt(at);
    if (this.shake > 0.01) { cam.position.x += Math.sin(this.t * 71) * this.shake * 0.25; cam.position.y += Math.sin(this.t * 57) * this.shake * 0.18; } cam.setViewOffset(w, h, 0, h / 2 - (top + bottom) / 2, w, h); cam.updateMatrixWorld();
  }
  project(p: THREE.Vector3) { const q = p.clone().project(this.cam); return { x: (q.x + 1) / 2 * this.w, y: (1 - q.y) / 2 * this.h }; }
  /** กรอบช่องมองภาพบนจอ */
  finder(c: number, mode: ShotMode) { const q = [-1, 1].flatMap(s => [0, 4.7].map(y => this.project(V(c + s * HALF[mode], y, 0)))), xs = q.map(p => p.x), ys = q.map(p => p.y), x = Math.min(...xs), y = Math.min(...ys); return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }; }
  mouth(id: ActorId | 'guard') { const f = id === 'guard' ? this.guard : this.actors.get(id)!.fig; if (!f.root.visible) return null; const p = f.root.position; return this.project(V(p.x, p.y + f.headY() * f.root.scale.y + 0.7, p.z)); }

  /** จุดเหนือกลางตัวคนที่ล้มนอนอยู่ ใช้ลอยปุ่มเรียก staff */
  fallen(side: number) { const { root } = this.actors.get('faint')!.fig; return root.visible ? this.project(V(root.position.x + side * 1.4, 1.5, root.position.z)) : null; }

  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame); const dt = Math.min(0.05, (now - (this.last || now)) / 1000); this.last = now; this.t += dt; this.shake *= Math.exp(-9 * dt); this.push = Math.max(0, this.push - dt);
    this.onFrame?.(dt); const v = this.view; if (v.name === 'bonus') { const b = v.bonus; b.update(dt); this.aim(b.at, b.from, b.hw, b.hv); this.r.render(b.s, this.cam); return; }
    this.draw(dt); this.r.render(this.s, this.cam);
  };

  private put(id: ActorId, dt: number, pose: Pose, cell: Cell) { const a = this.actors.get(id)!; if (!a.root.visible) { a.root.visible = true; a.root.position.set(pose.x, pose.y ?? 0, pose.z); a.fig.fresh = true; } if (this.view.name === 'play' && !DUO.includes(id) && !BAND.includes(id)) { a.root.position.x = pose.x; a.root.position.z = pose.z; } /* ภาพต้องตรงกับตำแหน่งที่ใช้ตัดสิน */ a.update(dt, this.t, pose, cell); this.seen.add(id); }
  private seen = new Set<ActorId>();

  private draw(dt: number) {
    const { view: v, t } = this, lensAt = V(0, 3.4, 13); this.seen.clear(); const sprint = v.name === 'sprint', game = v.name === 'play' ? v.game : null;
    this.glitter.visible = false; this.shower.visible = false; this.brollyProp.visible = this.fenceProp.visible = this.cardProp.visible = false; this.oshiMark.visible = false; this.fire.visible = false; for (const h of this.loveEyes) h.visible = false; for (const b of this.bandBoards) b.visible = false; for (const c of this.crowd) c.stick.visible = true; this.guide.visible = !!game && game.phase === 'count'; this.arrow.visible = !!game; this.tripod.visible = !!game; this.cone.visible = this.pool.visible = !!game && game.mode() === 'group'; this.guard.root.visible = false; this.heart.visible = false; for (const c of this.chairs) c.visible = false; this.signs.auntie.visible = !sprint; this.name.visible = !!game || v.name === 'intro' || v.name === 'finale';
    this.side.forEach(({ f, x, z }, i) => { f.root.visible = !sprint; if (!sprint) f.update(dt, t, { x, z, y: Math.abs(Math.sin(t * 5 + i)) * 0.2, turn: x < 0 ? 0.7 : -0.7, wave: i % 3 !== 0, open: 0.8, look: V(0, 3, 0) }); }); this.crowd.forEach(c => { c.f.root.visible = sprint; }); this.tiles.forEach(m => { m.visible = sprint; });
    this.beams.forEach((g, i) => { g.rotation.z = Math.sin(t * 0.8 + i * 1.9) * 0.34; g.rotation.x = -0.12 + Math.sin(t * 0.6 + i) * 0.1; });
    const look = sprint ? ['#2b2026', '#1c1018'] : [['#b9966b', '#9fd0ea'], ['#39434f', '#101a2b'], ['#2b2026', '#1c1018'], ['#1d1533', '#0a0620']][game?.level ?? this.tier]!; (this.ground.material as THREE.MeshStandardMaterial).color.set(look[0]!); (this.s.background as THREE.Color).set(look[1]!);
    if (this.tier === 2) this.confetti.forEach((m, i) => { m.position.y = 7.4 - ((t * (0.7 + (i % 5) * 0.12) + i * 0.77) % 7.4); m.rotation.set(t * 2 + i, i, t * 1.4 + i); });
    this.stars.forEach((m, i) => { m.scale.setScalar(0.09 + 0.05 * Math.max(0, Math.sin(t * 5 + i * 1.3))); }); this.ground.position.x = this.sun.target.position.x = sprint ? this.run : 0; this.sun.position.x = (sprint ? this.run : 0) - 4;
    if (sprint) this.drawSprint(dt, v.sprint); else if (game) this.drawGame(dt, game, lensAt); else if (v.name === 'intro') this.drawIntro(dt, lensAt); else if (v.name === 'finale') this.drawFinale(dt, lensAt, v.idol); else if (v.name === 'result') this.drawResult(dt, v.mood);
    else {
      this.put('duoA', dt, { x: -1.35, z: 0, look: lensAt, wave: Math.sin(t * 0.9) > 0.3, open: 0.4 }, 'idle'); this.put('duoB', dt, { x: 1.35, z: 0, look: lensAt, hands: [0, 3.1, 1.05], open: 0.4 }, 'heart');
      this.put('me', dt, { x: 0, z: 0.9, y: Math.abs(Math.sin(t * 4)) * 0.12, look: lensAt, pole: true, roll: -0.12, open: 0.7 }, 'peace'); this.put('auntie', dt, { x: 2.45, z: 2.2, turn: -0.25, look: lensAt, hands: [0, 3.15, 1.05], mood: 0.9 }, 'sign'); this.hold(this.signs.auntie, 1);
      this.put('lens', dt, { x: -2.9, z: 1.7, turn: 0.3, look: V(0, 3, 0), hands: [0, 2.9, 0.9] }, 'camera'); this.signs.zoom.visible = true; this.signs.zoom.position.set(0, 2.9, 1.05); this.aim(V(0, 2.3, 0.6), V(0, 3.9, 15), 3.7, 2.95);
    }
    for (const [id, a] of this.actors) if (!this.seen.has(id)) a.root.visible = false;
  }
  private hold(g: THREE.Group, up: number) { g.visible = true; g.position.set(0, 2.2 + up * 1.7, 1.15); g.rotation.x = -0.05; }

  /** คลิปเปิด: ส่องป้ายชื่อ → เมนเดินออกมา → ป้าสามคนพุ่งตัดหน้า → เรากระโดดเข้ากลางเฟรม */
  private drawIntro(dt: number, lens: THREE.Vector3) {
    /* นับตามนาฬิกาจริง เครื่องช้าภาพจะยังตรงกับคำบรรยาย */ const k = (performance.now() - this.introAt) / 1000, ease = (from: number, to: number) => { const x = THREE.MathUtils.clamp((k - from) / (to - from), 0, 1); return x * x * (3 - 2 * x); };
    this.bandSign(1, k >= 4.6);
    // โคลสอัพทีละคนในวง มีประกายทองวิ้งๆ รอบหน้า
    if (k >= 4.6 && k < 9.8) {
      const n = Math.min(3, Math.floor((k - 4.6) / 1.3)), at = (i: number) => -2.7 + i * 1.8, zoom = ease(4.6 + n * 1.3, 4.6 + n * 1.3 + 1.2);
      const poses: Partial<Pose>[] = [{ wave: true }, { pole: true, roll: -0.1 }, { hands: [0, 2.6, 1], lean: -0.06 }, { wave: true, roll: 0.12 }], cells: Cell[] = ['spot', 'point', 'laugh', 'dance'];
      BAND.forEach((id, i) => this.put(id, dt, { x: at(i), z: 0, look: lens, open: i === n ? 0.9 : 0.3, speed: 40, ...poses[i] }, cells[i]!));
      const a = this.actors.get(BAND[n]!)!, face = a.fig.headY() * a.root.scale.y - 0.45;
      this.glitter.visible = true; this.glitter.children.forEach((m, i) => { const ang = i * 2.4 + k * 0.6, r = 0.75 + (i % 5) * 0.17; m.position.set(at(n) + Math.cos(ang) * r, face + Math.sin(ang) * r * 1.25, 0.7 + (i % 3) * 0.2); m.scale.setScalar(Math.max(0, Math.sin(k * 7 + i * 1.9)) * (i % 4 ? 0.07 : 0.13)); m.rotation.y = k * 3; });
      this.aim(V(at(n), face - 0.15, 0), V(at(n), face + 0.2, 10 - zoom * 1.2), 1.15 - zoom * 0.15, 1.5); return;
    }
    // แฟนคลับกรี๊ด ชูป้ายไฟ ตาเป็นหัวใจ
    if (k >= 9.8 && k < 12.2) {
      this.crowd.slice(0, 6).forEach((c, i) => { c.f.root.visible = true; const x = (i - 2.5) * 1.35, z = 3 - (i % 2) * 1.4; if (Math.abs(c.f.root.position.x - x) > 1) { c.f.root.position.set(x, 0, z); c.f.fresh = true; } c.f.update(dt, this.t, { x, z, y: Math.abs(Math.sin(this.t * 9 + i * 1.3)) * 0.35, wave: true, open: 1, mood: 1, speed: 40, look: V(0, 4, 14) }); });
      this.bandBoards.forEach((b, n) => { b.visible = true; this.crowd[n * 2]!.stick.visible = false; });
      for (const h of this.loveEyes) { h.visible = true; h.scale.setScalar(1 + Math.max(0, Math.sin(this.t * 10)) * 0.25); }
      this.aim(V(0, 3.5, 2.4), V(0, 4.3, 15), 4.2, 3.4); return;
    }
    // นางเอกพุ่งออกตัววิ่งเข้าไปในงาน ต่อกับฉากวิ่งของเกม
    if (k >= 17) {
      const go = ease(17, 19); this.put('me', dt, { x: 0, z: 3.2 - 6 * go, speed: 60, turn: Math.PI, lean: 0.3, mood: 1, open: 0.8 }, Math.sin(this.t * 16) > 0 ? 'run1' : 'run2');
      this.aim(V(0, 2.6, 3.2 - 6 * go), V(0, 3.6, 13 - 4 * go), 2.6, 2.6); return;
    }
    // จบที่หน้านางเอกโมโห ไฟลุก ไม่มีป้ายมาบัง
    if (k >= 14) {
      const punch = ease(14, 14.5); this.put('me', dt, { x: 0, z: 3.2, speed: 60, look: V(0, 3.3, 20), lean: 0.14, mood: 1, open: 0.6 + Math.abs(Math.sin(this.t * 16)) * 0.4, shake: 1, one: [1, 1.15, 3.5 + Math.sin(this.t * 14) * 0.15, 0.8] }, 'push');
      const a = this.actors.get('me')!, face = a.fig.headY() * a.root.scale.y - 0.45;
      this.fire.visible = true; this.fire.children.forEach((m, i) => { const row = i % 3, x = (Math.floor(i / 3) - 4) * 0.42 + row * 0.11, h = (1.5 + Math.abs(Math.sin(this.t * (9 + row * 3) + i)) * 1.5) * (1 - row * 0.22) * punch; m.scale.set(0.36 - row * 0.07, Math.max(0.01, h), 0.2); m.position.set(x + Math.sin(this.t * 11 + i) * 0.07, face - 2 + h / 2, 2.1 + row * 0.12); });
      this.shake = Math.max(this.shake, 0.12); this.aim(V(0, face - 0.1, 3.2), V(0, face - 0.25, 13 - 2 * punch), 1.55 - punch * 0.25, 2.1); return;
    }
    const walk = ease(2.2, 4.2), rush = ease(12.2, 13.8);
    if (k > 2.2) [-1, 1].forEach((s, i) => this.put(DUO[i]!, dt, { x: s * (6 - 4.65 * walk), z: 0, speed: 30, turn: walk < 1 ? -s * 1.2 : 0, look: lens, wave: walk >= 1, open: 0.5 }, walk < 1 ? (i ? 'leanL' as Cell : 'left') : 'heart'));
    if (k > 12.2) (['auntie', 'auntie2', 'auntie3'] as const).forEach((id, i) => {
      const x = 7 + i * 1.6 - rush * (7 + i * 1.6 - (i - 1) * 2.5); this.put(id, dt, { x, z: 2 + (i % 2) * 0.7, speed: 40, turn: rush < 1 ? -1.3 : 0, look: lens, lean: rush < 1 ? 0.3 : 0, mood: 0.9, open: 0.7, hands: [0, 3.1, 1.05] }, rush < 1 ? 'lean' : 'sign'); this.hold(this.signs[id], 1); });
    const pull = ease(1.6, 3.4); this.aim(V(0, 4.9 - 2.6 * pull, -1.5 + 2.3 * pull), V(0, 4.9 - 1 * pull, 13 + 3 * pull), 4.4 - 0.5 * pull, 1.5 + 2 * pull);
  }

  private drawFinale(dt: number, lens: THREE.Vector3, idol: ActorId) {
    const k = (performance.now() - this.introAt) / 1000, ease = (from: number, to: number) => { const x = THREE.MathUtils.clamp((k - from) / (to - from), 0, 1); return x * x * (3 - 2 * x); };
    this.bandSign(3, true);
    const walk = ease(4.6, 6.8), shake = k >= 7 && k < 12, pose = k >= 12, bob = Math.sin(this.t * 11) * 0.12;
    // สมาชิกคนอื่นยืนปรบมือข้างหลัง
    BAND.filter(id => id !== idol).forEach((id, i) => this.put(id, dt, { x: [-4.2, 3, 4.4][i]!, z: -0.6, speed: 40, look: lens, open: pose ? 0.9 : 0.4, mood: -0.05, hands: [0, 2.6 + Math.abs(Math.sin(this.t * 8 + i)) * 0.25, 0.9] }, 'line'));
    const at = { x: 0.68, z: 0.4 };
    if (shake) this.put(idol, dt, { ...at, speed: 40, turn: -1, look: V(-0.75, 3.2, 1.2), one: [1, 0.1, 2.5 + bob, 0.85], mood: -0.05, open: 0.15 }, 'idle');
    else this.put(idol, dt, { ...at, speed: 40, look: pose ? lens : V(-3, 3, 3), wave: !pose, mood: -0.05, open: 0.25, ...(pose ? { one: [1, 0.75, 3.5, 0.75] as [-1 | 1, number, number, number], roll: 0.08 } : {}) }, pose ? 'heart' : 'idle');
    // เรา: ในแถว ตื่นเต้น เดินขึ้นเวที จับมือ แล้วโพสคู่
    const x = -3.4 + 2.65 * walk, z = 1.4 - walk;
    if (shake) this.put('me', dt, { x: -0.68, z: 0.4, speed: 40, turn: 1, look: V(0.75, 3.3, 1.2), one: [-1, -0.1, 2.5 + bob, 0.85], mood: -0.05, open: 0.25 }, 'smile');
    else if (pose) this.put('me', dt, { x: -0.75, z: 0.4, speed: 40, look: lens, mood: -0.05, open: 0.3, pole: true }, 'peace');
    else this.put('me', dt, { x, z, y: k > 2.8 && k < 4.6 ? Math.abs(Math.sin(this.t * 8)) * 0.35 : 0, speed: 30, turn: walk > 0 && walk < 1 ? 1.2 : 0.5, look: walk > 0 ? V(0.75, 3, 1) : lens, mood: -0.05, open: k > 2.8 ? 1 : 0.3 }, walk > 0 && walk < 1 ? (Math.sin(this.t * 14) > 0 ? 'run1' : 'run2') : 'pant');
    // แถวแฟนคลับและพี่ staff
    if (k < 7) {
      this.crowd.slice(0, 3).forEach((c, i) => { c.f.root.visible = true; const cx = -4.7 - i * 1.25; if (Math.abs(c.f.root.position.x - cx) > 1) { c.f.root.position.set(cx, 0, 1.5); c.f.fresh = true; } c.f.update(dt, this.t, { x: cx, z: 1.5, y: Math.abs(Math.sin(this.t * 5 + i)) * 0.12, turn: 0.9, wave: i === 1, open: 0.7, mood: -0.05, look: V(0, 3, 1) }); });
      this.put('staff', dt, { x: -1.7, z: 0.2, speed: 40, turn: -0.5, look: V(-4, 3, 3), open: k > 2.8 && k < 4.6 ? 1 : 0.2, ...(k > 2.8 ? { one: [-1, -1.5, 2.6, 0.7] as [-1 | 1, number, number, number] } : {}) }, 'camera');
    }
    // หัวใจเหนือมือตอนจับ ประกายทอง และกระดาษโปรยตอนจบ
    if (shake && k > 7.8) { this.heart.visible = true; this.heart.position.set(0, 4.25 + bob * 0.5, 0.9); this.heart.scale.setScalar(1.6 + Math.sin(this.t * 9) * 0.25); }
    if (k >= 7) { this.glitter.visible = true; this.glitter.children.forEach((m, i) => { const ang = i * 2.4 + k * 0.5, r = 1.1 + (i % 5) * 0.28; m.position.set(Math.cos(ang) * r * 1.2, 2.9 + Math.sin(ang) * r, 1 + (i % 3) * 0.2); m.scale.setScalar(Math.max(0, Math.sin(k * 6 + i * 1.9)) * (i % 4 ? 0.08 : 0.15)); m.rotation.y = k * 3; }); }
    if (pose) { this.shower.visible = true; this.shower.children.forEach((m, i) => { const fall = (k - 12) * (2.2 + (i % 4) * 0.5) + (i * 0.23) % 2.5; m.position.set(-5 + (i * 0.61) % 10 + Math.sin(this.t * 2 + i) * 0.2, 8 - (fall % 8), -0.5 + (i % 7) * 0.4); m.rotation.set(this.t * 3 + i, this.t * 2 + i * 2, i); }); }
    const pan = ease(4.6, 7), out = ease(12, 13.2);
    if (k < 7) { const cx = -2.9 + 2.7 * pan; this.aim(V(cx, 2.3, 0.8), V(cx, 3.6, 14), 3.4 - 1.4 * pan, 2.6); return; }
    this.aim(V(0, 2.75 + out * 0.15, 0.4), V(Math.sin(k * 0.5) * 0.5, 3.2 + out * 0.4, 11), 1.6 + out * 0.9, 1.9 + out * 0.6);
  }

  private drawSprint(dt: number, s: Sprint) {
    const { t } = this, go = s.t < SPRINT_TIME, v = go ? 5 + s.gauge * 9 : 2; this.run += v * dt; const x = this.run, N = this.crowd.length * 2.5, ahead = V(x + 8, 3, 1);
    this.put('me', dt, { x, z: 1.3, speed: 60, turn: 1.25, look: ahead, lean: 0.25, wave: s.gauge > 0.75, open: 0.4 + s.gauge * 0.6, mood: 0.4 }, Math.sin(t * 16) > 0 ? 'run1' : 'run2');
    const back = 3.1 - s.gauge * 1.1 + Math.sin(t * 2) * 0.3; this.put('auntie', dt, { x: x - back, z: 2.2, speed: 30, turn: 1.25, look: ahead, lean: 0.3, mood: 1, open: 0.7, hands: [0, 2.8, 1.2] }, 'lean'); this.put('lens', dt, { x: x + 2.6 + s.gauge, z: 0.2, speed: 30, turn: 1.25, look: ahead, lean: 0.2 }, 'run1'); this.signs.zoom.visible = true; this.signs.zoom.position.set(0, 2.5, 1.05);
    this.crowd.forEach((c, i) => { const wx = TRACK + c.at + N * Math.round((x - TRACK - c.at) / N); if (Math.abs(c.f.root.position.x - wx) > 5) { c.f.root.position.x = wx; c.f.fresh = true; } c.f.update(dt, t, { x: wx, z: -1.4 - (i % 2) * 0.5, y: Math.abs(Math.sin(t * 6 + i)) * 0.18, wave: true, open: 0.8, look: V(x, 3, 1) }); });
    this.tiles.forEach((m, i) => { m.position.x = TRACK + i * 3 + 24 * Math.round((x - TRACK - i * 3) / 24); m.position.z = 3.2; }); this.aim(V(x + 0.3, 2.7, 0.4), V(x + 2.2, 5.2, 15), 4.4, 3.3);
  }

  private drawGame(dt: number, g: Game, lens: THREE.Vector3) {
    const { t } = this, mode = g.mode(), me = g.me, snap = g.phase !== 'count', shot = snap ? g.shots.at(-1)! : null, ready = snap || g.left < 1.2, spots = g.stars(), ids = spots.length > 2 ? BAND : spots.length === 2 && g.swapped ? [DUO[1], DUO[0]] : DUO, moving = Math.abs(g.to - g.c) > 0.05; if (g.level !== this.dressed) this.dress(g.level);
    this.bandSign(g.level, spots.length > 2); lens = V(g.c, 3.4, 12);
    const looks: [Cell, Partial<Pose>][] = mode === 'duo' ? [['heart', { hands: [0, 3.1, 1.05], open: 0.4 }], ['peace', { pole: true, open: 0.4 }], ['cool', { hands: [0, 2.3, 0.8], lean: -0.08 }]] : [['point', { pole: true, open: 0.6 }], ['spot', { wave: true, open: 0.8 }], ['laugh', { hands: [0, 2.4, 0.9], open: 1 }]];
    spots.forEach((x, i) => { const [cell, pose] = looks[(g.round + (spots.length > 2 ? i : 0)) % looks.length], shocked = shot && (shot.penalty || shot.fault === 'hidden');
      const c: Cell = moving ? (g.to < g.c ? (mode === 'duo' ? 'left' : 'leanL') : mode === 'duo' ? 'right' : 'leanR') : shocked && mode === 'duo' ? 'shock' : ready ? (mode === 'duo' && g.round === 4 ? 'encore' : mode === 'group' && g.round === 5 ? 'end' : cell) : mode === 'duo' ? 'idle' : g.left > 3 ? 'line' : 'dance';
      this.put(ids[i], dt, { x, z: 0, y: mode === 'group' && !ready ? Math.abs(Math.sin(t * 6 + i)) * 0.16 : 0, speed: 14, turn: moving ? Math.sign(g.to - g.c) * 0.8 : 0, look: ready ? lens : V(g.c + Math.sin(t + i) * 4, 3.2, 9), roll: mode === 'group' && !ready ? Math.sin(t * 6) * 0.1 : 0, ...(shocked ? { open: 1, mood: -0.8, hands: [0, 3.3, 0.7] as [number, number, number] } : ready ? pose : { wave: mode === 'duo' && i === 0 && g.left > 3.5 }) }, c); });
    // เรา
    const p = POSES[g.poseNow()]!, posing = me.posing > 0, run = Math.abs(me.dx) > 0.1; let pose: Partial<Pose> = { turn: me.dx * 1.1, lean: run ? 0.18 : 0, look: posing || !run ? lens : V(me.x + me.dx * 6, 3, me.z), mood: 0.2 }, cell: Cell = run ? (Math.sin(t * 16) > 0 ? 'run1' : 'run2') : 'pant';
    // ไม้ตาย: กังฟูกระโดดเตะ สลับขาซ้ายขวา ลอยไม่สูงมาก หัวจะได้ไม่หลุดรูป
    const kick = me.used % 2 ? 1 : -1;
    if (posing && me.big) { pose = { kick, y: 0.55, roll: kick * 0.32, hands: [-kick * 0.5, 3.4, 0.95], spread: 1.5, open: 1, look: lens, mood: 1, speed: 40 }; cell = 'push'; } else if (posing) { pose = { ...p.pose, look: lens }; cell = p.cell; } else if (shot) { const sad = shot.total === 0; pose = sad ? { hands: [0, 3.4, 0.6], mood: -1, open: 1, look: lens } : { look: lens, open: 0.6 }; cell = sad ? 'blocked' : shot.total >= 3 ? 'smile' : 'pant'; }
    if (this.push > 0) { pose = { hands: [this.pushAt * 1.3, 2.3, 0.8], roll: -this.pushAt * 0.28, turn: this.pushAt * 0.9, look: V(me.x + this.pushAt * 5, 3, me.z), mood: 1 }; cell = 'push'; } if (me.stun > 0) { pose = { roll: 0.4, dizzy: 1, open: 1 }; cell = 'knocked'; }
    this.put('me', dt, { x: me.x, z: me.z, speed: 40, ...pose }, cell); this.heart.visible = posing && !me.big && !!p.heart && this.push <= 0; const m = this.actors.get('me')!, top = m.fig.headY(); this.heart.position.set(me.x, (p.pose.hands?.[1] ?? 3) * 0.8 + 0.5, me.z + 0.95); this.heart.scale.setScalar(1.3 + Math.sin(t * 10) * 0.2);
    this.arrow.position.set(me.x, top + 0.45 + Math.sin(t * 6) * 0.08, me.z); this.arrow.visible = !posing;
    this.pals = g.palsOn && !g.thanked; for (const r of g.rivals) if (r.on) this.drawRival(dt, r, me, lens, !!shot);
    const h = g.hazard; if (h?.kind === 'guard' && h.on) { this.guard.root.visible = true; this.guard.update(dt, t, { x: h.x, z: h.z, speed: 60, turn: h.dir * 1.3, look: V(h.x + h.dir * 5, 3, h.z), hands: [0, 2.6, 1], mood: 0.8 }); }
    // เก้าอี้: ยืนอยู่บนเมื่อถึงที่ หิ้วไว้ข้างตัวตอนเดิน ผลักแล้วล้ม
    (['auntie2', 'auntie3'] as const).forEach((id, i) => { const r = g.rivals.find(v => v.id === id)!, c = this.chairs[i]!; if (r.on && r.chair) { c.visible = true; c.rotation.z = 0; c.position.set(r.x + (r.up ? 0 : 0.75), r.up ? 0 : 0.7, r.z); } else if (r.on && r.stun > 0 && c.position.x > -90) { c.visible = true; c.rotation.z = Math.PI / 2; c.position.y = 0.5; } else c.position.x = -99; });
    // เพื่อนติ่งวิ่งเข้ามาโพสหมู่รอบตัวเรา
    this.palT = g.palsOn ? this.palT + dt : 0;
    if (g.palsOn) { const far = 7 * Math.max(0, 1 - this.palT / 0.55) ** 2, on = far < 0.1, z = Math.max(0.9, me.z) + 0.9;
      this.put('pal1', dt, { x: me.x - 1.5 - far, z, speed: 40, look: lens, turn: on ? 0.2 : 1.2, open: 1, mood: 1, ...(on ? { squat: 0.5, stance: 0.4, hands: [0, 3.1, 0.8], spread: 1.1 } : {}) }, on ? 'peace' : 'run1');
      this.put('pal2', dt, { x: me.x + 1.5 + far, z, speed: 40, look: lens, turn: on ? -0.2 : -1.2, open: 1, mood: 1, ...(on ? { squat: 0.35, stance: 0.5, hands: [0, 4.2, 0.5], spread: 1.4, roll: -0.15 } : {}) }, on ? 'smile' : 'run2');
      this.put('pal3', dt, { x: me.x + far, z: z + 0.6, y: on ? Math.abs(Math.sin(t * 7)) * 0.15 : 0, speed: 40, look: lens, open: 1, mood: 1, ...(on ? { hands: [0, 5, 0.3], spread: 1.7 } : {}) }, on ? 'smile' : 'run1'); }
    // แฟนคลับเป็นลม แล้วพี่ staff มาลากออก
    const f = g.faint; if (f) { this.put('faint', dt, { x: f.x, z: f.z, speed: 40, ...(f.down ? { y: 0.55, roll: -f.side * 1.5, dizzy: 1, open: 0.8, mood: -1 } : { roll: Math.sin(t * 7) * 0.16, hands: [0, 3.3, 0.6], dizzy: 1, mood: -0.6 }) }, f.down ? 'knocked' : 'pant');
      if (f.helped && !g.rivals.some(r => r.id === 'staff' && r.on)) this.put('staff', dt, { x: f.x + f.side * 1.4, z: f.z - 0.3, speed: 40, turn: f.side * 1.3, lean: 0.25, hands: [0, 2.4, 1.1], open: 0.8 }, 'run1'); }
    const aunt = g.rivals[0]!; if (aunt.on && aunt.brolly) { this.brollyProp.visible = true; this.brollyProp.position.set(aunt.x, 4.25 + Math.sin(t * 5) * 0.06, aunt.z + 0.2); this.brollyProp.rotation.z = Math.sin(t * 3) * 0.08; this.brollyProp.rotation.y = t; }
    const z = g.zone; if (z?.on) { this.fenceProp.visible = true; this.fenceProp.position.x = g.c + z.side * ZONE; this.fenceProp.scale.x = z.side; this.fenceProp.children.at(-1)!.scale.x = z.side; }
    const k = g.card; if (k && !snap) { this.cardProp.visible = true; this.cardProp.position.set(k.x, 1.1 + Math.sin(t * 5) * 0.18, k.z); this.cardProp.rotation.y = Math.sin(t * 3) * 0.7; }
    // กรอบ จุดยืน ลำแสง กล้อง
    const half = HALF[mode]; this.guide.position.x = g.c; this.spot.position.x = g.spot() - g.c;
    // เพชรทองลอยบอกว่าเมนที่เลือกคือคนไหน
    if (spots.length > 1 && mode === 'duo') { const at = g.swapped && spots.length === 2 ? 1 - g.oshi : g.oshi, idol = this.actors.get(ids[at]!)!; this.oshiMark.visible = true; this.oshiMark.position.set(spots[at]!, idol.fig.headY() * idol.root.scale.y + 1.65 + Math.sin(t * 5) * 0.1, 0); this.oshiMark.rotation.y = t * 3; }
    this.zone.scale.x = this.edge.scale.x = half; this.spot.visible = mode === 'duo'; this.spot.scale.setScalar(1 + Math.sin(t * 7) * 0.12); this.cone.position.x = this.pool.position.x = g.beam; this.tripod.position.set(g.c, 0, 6.7);
    // จอตั้ง: ซูมเข้าแล้วแพนตามเฟรม คนจะได้ตัวใหญ่
    const tall = this.w < (this.bottom - this.top) * 1.25, half2 = tall ? 4.75 : 6.1; this.eye += ((tall ? g.c * 0.6 : 0) - this.eye) * (1 - Math.exp(-6 * dt)); /* แท็บเล็ตจอเตี้ยกว่าสัดส่วนมือถือ เผื่อด้านบนให้ป้ายชื่อเมนพ้นแถบคะแนน */ const tab = this.w >= 700 && this.h >= 700; const reach = 15.2 - 1.7; this.aim(V(this.eye, tab ? 2.15 : 1.55, 1.7), V(this.eye + Math.sin(this.yaw) * reach, tab ? 9.8 : 9.2, 1.7 + Math.cos(this.yaw) * reach), half2, tab ? 4.45 : 3.75);
  }

  private drawRival(dt: number, r: Rival, me: { x: number; z: number }, lens: THREE.Vector3, snap: boolean) {
    const { t } = this, out = r.stun > 0, fly = Math.min(1, Math.abs(r.vx) / 9), base: Pose = { x: r.x, z: r.z, y: out ? fly * 0.9 : 0, speed: 40 }, hit: Partial<Pose> = { roll: -Math.sign(r.vx || 1) * (0.3 + fly * 0.7), dizzy: 1, open: 1, mood: -1, wave: true };
    if (r.chair && r.up) base.y = 0.9;
    if (r.id === 'auntie' || r.id === 'auntie2' || r.id === 'auntie3') { this.put(r.id, dt, { ...base, look: lens, hands: [0, r.up ? 3.15 : 2.05, 1.05], mood: 0.9, open: snap ? 1 : 0.2, lean: r.up ? 0 : 0.15, ...(out && hit) }, out ? 'knocked' : snap ? 'shock' : r.up ? 'sign' : 'lean'); this.hold(this.signs[r.id], out ? 0 : r.up ? 1 : 0.35); }
    else if (r.id === 'staff' && r.stun > 50 && !this.pals) { this.put('staff', dt, { ...base, look: lens, wave: true, open: 0.8, mood: 1 }, 'smile'); } // ขอบคุณแล้ว ยืนโบกมือ
    else if (r.id === 'staff') { this.put('staff', dt, { ...base, look: V(me.x, 3, me.z), hands: [0, 3.2, 1.2], open: 1, mood: 1, ...(out && hit) }, out ? 'knocked' : 'push'); }
    else if (r.id === 'lens') { this.put('lens', dt, { ...base, look: r.up || snap ? lens : V(me.x, 3, me.z), hands: [0, 2.8, 0.95], open: r.up ? 0.8 : 0.1, mood: 0.5, ...(out && hit) }, out ? 'knocked' : r.up ? 'peace' : 'camera'); const z = this.signs.zoom; z.visible = !out; z.position.set(0, 2.8, 1.1); }
    else { this.put('bomb', dt, { ...base, look: lens, pole: true, roll: r.up ? -0.2 : 0, open: r.up ? 1 : 0.2, ...(out && hit) }, out ? 'knocked' : 'camera'); const p = this.signs.phone; p.visible = !out; p.position.set(1, 3.95, 0.6); p.rotation.z = -0.15 + Math.sin(t * 8) * 0.1; }
  }

  private drawResult(dt: number, mood: Mood) {
    const lens = V(0, 3.6, 12), P: Record<Mood, [Partial<Pose>, Cell]> = { proud: [{ wave: true, open: 1 }, 'smile'], happy: [{ pole: true, open: 0.6 }, 'peace'], meh: [{ hands: [0, 2.3, 0.8], mood: 0.7 }, 'deadpan'], cry: [{ hands: [0, 3.5, 0.6], mood: -1, open: 1, shake: 0.5 }, 'blocked'] };
    this.put('me', dt, { x: 0, z: 0.8, look: lens, ...P[mood][0] }, P[mood][1]); this.aim(V(0, 2.4, 0), V(0, 3.6, 14), 3.4, 3);
  }

  /** ถ่ายรูปจริงจากเลนส์หน้าเวที ใครบังก็บังจริง */
  photo(g: Game, w = 640, h = 480) {
    const half = HALF[g.mode()] * 1.12, c = this.lens, high = half * h / w; c.aspect = w / h; c.fov = THREE.MathUtils.radToDeg(2 * Math.atan(high / LENS)); c.position.set(g.c, Math.max(2.3, high - 0.35), LENS); c.lookAt(g.c, Math.max(2.3, high - 0.35), 0); c.updateProjectionMatrix();
    this.draw(0); const hide = [this.guide, this.arrow, this.tripod, this.oshiMark, this.fenceProp, this.cardProp].map(o => [o, o.visible] as const); hide.forEach(([o]) => { o.visible = false; }); const cv = this.shoot(c, w, h); hide.forEach(([o, on]) => { o.visible = on; }); return cv;
  }
  /** เปลี่ยนชุดเรา: สร้างตุ๊กตาใหม่ทั้งตัว */
  wear(id: OutfitId) {
    if (wearNext(id) === id) return;
    const old = this.actors.get('me')!, a = new Actor('me', 0.4); a.root.visible = old.root.visible; a.root.position.copy(old.root.position); this.s.remove(old.root); this.s.add(a.root); this.actors.set('me', a);
  }
  /** รูปลองชุดเต็มตัวทุกแบบ ไว้ในร้านแลกชุด ถ่ายครั้งเดียว */
  private racks?: string[];
  racksOf(ids: readonly OutfitId[]) {
    return this.racks ??= ids.map(id => {
      const was = wearNext(id), s = new THREE.Scene(), me = new Actor('me', 1), sun = new THREE.DirectionalLight(0xffffff, 1.6), cam = new THREE.PerspectiveCamera(18, 0.75, 0.1, 50); wearNext(was); s.background = new THREE.Color('#fff1d6'); sun.position.set(-3, 6, 7); s.add(new THREE.HemisphereLight(0xffffff, 0xb09a90, 2.2), sun, me.root);
      for (let i = 0; i < 30; i++) me.update(0.04, i * 0.04, { x: 0, z: 0, turn: 0.25, look: V(0, 3.2, 10), open: 0.25, mood: -0.15, speed: 40 }, 'idle');
      cam.position.set(0, 2.5, 13.5); cam.lookAt(0, 2.12, 0); return this.shoot(cam, 210, 280, s).toDataURL('image/jpeg', 0.85);
    });
  }
  /** รูปเมนติดป้ายป้า ถ่ายจากตุ๊กตาดาราตัวจริงในเกม */
  portrait(who: ActorId = 'duoA') {
    const s = new THREE.Scene(), idol = new Actor(who, 1), sun = new THREE.DirectionalLight(0xffffff, 1.6), cam = new THREE.PerspectiveCamera(20, 1, 0.1, 50); s.background = new THREE.Color('#aee4ff'); sun.position.set(-2, 6, 6); s.add(new THREE.HemisphereLight(0xffffff, 0x8a7a9a, 2), sun, idol.root);
    for (let i = 0; i < 30; i++) idol.update(0.04, i * 0.04, { x: 0, z: 0, look: V(0, 3.2, 10), open: 0.4, mood: 1 }, 'idle');
    const y = idol.fig.headY() - 0.55; cam.position.set(0, y, 7.2); cam.lookAt(0, y, 0); return this.shoot(cam, 256, 256, s);
  }
  /** คลิปโบนัสท้ายด่าน ฉากแยกจากเวที */
  playBonus(idol: ActorId, act: BonusAct, sign: string) { const bonus = new Bonus(idol, act, sign, matchMedia('(prefers-reduced-motion: reduce)').matches); this.setView({ name: 'bonus', bonus }); return bonus; }
  snapBonus(bonus: Bonus) { bonus.settle(); const c = this.lens, d = bonus.from.distanceTo(bonus.at); c.aspect = SHOT.w / SHOT.h; c.fov = THREE.MathUtils.radToDeg(2 * Math.atan(1.3 / c.aspect / d)); c.position.copy(bonus.from); c.lookAt(bonus.at.x, bonus.at.y - 0.17, 0); c.updateProjectionMatrix(); return this.shoot(c, SHOT.w, SHOT.h, bonus.s); }
  /** ภาพห้องนั่งเล่นหลังกรอบทอง */
  home(w: number, h: number) { const { s, cam } = room(w / h), cv = this.shoot(cam, w, h, s); s.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } if (o instanceof THREE.DirectionalLight) o.dispose(); }); return cv; }
  /** สีหน้าเราบนใบประกาศ */
  face(mood: Mood) { this.setView({ name: 'result', mood }); for (let i = 0; i < 40; i++) { this.t += 0.04; this.draw(0.04); } const c = this.lens; c.aspect = 1; c.fov = 15; c.position.set(0, 3.5, 11); c.lookAt(0, 3.25, 0.8); c.updateProjectionMatrix(); return this.shoot(c, 360, 360); }
  private shoot(cam: THREE.Camera, w: number, h: number, s: THREE.Scene = this.s) {
    const cv = document.createElement('canvas'), ratio = this.r.getPixelRatio(); cv.width = w; cv.height = h; this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.r.render(s, cam); cv.getContext('2d')!.drawImage(this.r.domElement, 0, 0, w, h); this.r.setPixelRatio(ratio); this.r.setSize(this.w, this.h); return cv;
  }
  dispose() { cancelAnimationFrame(this.raf); this.ro.disconnect(); this.s.traverse(o => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); this.r.dispose(); this.r.domElement.remove(); }
}
