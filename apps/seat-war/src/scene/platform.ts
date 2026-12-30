// ชานชาลา: ฉากอ่านตั๋ว ต่อแถวกั้นคนแซง แล้วเดินขึ้นรถตามคิว วางห่างจากโบกี้ในฉากเดียวกัน
import * as THREE from 'three';
import { mat } from '@dolls';
import { CHAMP_SAY, CUTTERS, EXTRAS, INTRO_AT, INTRO_END, PLATFORM_SIGNS, POSTERS as PLATFORM_POSTERS, PRIORITY, RIDERS, type Character } from '../data/gameData.ts';
import { BOARD, progress, sideOf, SWAP, type Queue } from '../game/queue.ts';
import { G, part, type Pose } from './figure.ts';

export const PLATFORM_X = 80;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), clamp = (n: number) => Math.max(0, Math.min(1, n));

export type Label = (parent: THREE.Object3D, text: string, bg: string, fg: string, w: number, h: number, at: [number, number, number]) => void;

export function buildPlatform(scene: THREE.Object3D, label: Label) {
  const root = new THREE.Group(), train = new THREE.Group(), doors: THREE.Group[] = []; root.position.x = PLATFORM_X; scene.add(root); root.add(train);
  // พื้น เส้นเหลือง ราง ตึกไกลๆ
  part(root, G.cube, '#b9b3c6', [0, -0.15, 5.6], [50, 0.3, 15]); part(root, G.cube, '#e7b321', [0, 0.02, -1.1], [50, 0.04, 0.4]); part(root, G.cube, '#6b6480', [0, -1.6, -6], [50, 0.3, 9]);
  const sky = new THREE.Group(); root.add(sky); // ซ่อนตอนกล้องถอยไปอยู่ฝั่งราง
  part(sky, G.cube, '#bfe3f2', [0, 8, -16], [70, 26, 0.2]).castShadow = false;
  for (let i = 0; i < 13; i++) { const h = 4 + (i * 37) % 7; part(sky, G.cube, ['#e3dcee', '#d3c9e4', '#f0dce7'][i % 3], [-27 + i * 4.5, h / 2 - 1.5, -14], [3.4, h, 1]).castShadow = false; }
  // เสาหลังคากับป้าย
  [-7.6, 7.6].forEach(x => part(root, G.cube, '#f7f4fb', [x, 4.500, 1], [0.7, 9, 0.7]));
  part(root, G.cube, '#6d35a8', [0, 9.25, 0.5], [8.6, 0.16, 0.2]);
  [-1.6, 1.6].forEach(x => part(root, G.cyl, '#8d8896', [x, 10.6, 0.5], [0.05, 2.7, 0.05]));
  label(root, PLATFORM_SIGNS.name, '#4a1f73', '#fffaf0', 5.4, 1.1, [0, 8.6, 0.55]);
  [-7.6, 7.6].forEach((x, i) => label(root, PLATFORM_SIGNS.pillars[i], '#ffc929', '#17323b', 2.3, 1.5, [x * 0.97, 4.3, 1.45]));
  // ผนังหลังชานชาลา เห็นเฉพาะมุมกล้องที่ย้อนมาส่องหน้าคน
  const back = new THREE.Group(); back.position.set(0, 0, 8); back.rotation.y = Math.PI; root.add(back); const wall = part(back, new THREE.PlaneGeometry(50, 14), '#cfc3e2', [0, 6, 0]); wall.castShadow = false;
  PLATFORM_POSTERS.forEach((p, i) => label(back, p, ['#ffc929', '#fffaf0', '#6d35a8'][i], i === 2 ? '#fffaf0' : '#17323b', 3, 2, [(i - 1) * 4.6, 4.2, 0.05]));
  // รถ: ผนังนอก ประตูกลางเลื่อนได้ มองเห็นเบาะข้างใน
  const Z = -2.1, white = '#f7f4fb';
  for (const s of [-1, 1]) {
    part(train, G.cube, white, [s * 9.85, 3.5, Z], [16.2, 7.4, 0.3]); part(train, G.cube, '#6d35a8', [s * 9.85, 1.5, Z + 0.02], [16.2, 0.7, 0.32]); part(train, G.cube, '#e7b321', [s * 9.85, 1, Z + 0.02], [16.2, 0.16, 0.32]);
    [3.7, 7, 10.3, 13.6].forEach(x => part(train, G.cube, mat('#4d6f8f', { roughness: 0.2 }), [s * x, 4.3, Z + 0.1], [2.500, 2.2, 0.2]));
    const d = new THREE.Group(); train.add(d); doors.push(d); part(d, G.cube, '#dcd6e8', [s * 0.88, 3, Z + 0.2], [1.74, 6, 0.12]); part(d, G.cube, mat('#79bfe0', { roughness: 0.2 }), [s * 0.85, 3.9, Z + 0.28], [1, 2.3, 0.04]); part(d, G.cube, '#e7b321', [s * 0.88, 1.9, Z + 0.28], [1.74, 0.14, 0.04]);
  }
  part(train, G.cube, white, [0, 6.6, Z], [3.6, 1.2, 0.3]); label(train, PLATFORM_SIGNS.led, '#1b1420', '#ffc929', 3.2, 0.8, [0, 6.6, Z + 0.17]);
  part(train, G.cube, '#8d93ab', [0, -0.1, -5], [36, 0.2, 5.6]); part(train, G.cube, '#fbf7ff', [0, 3.5, -7.6], [36, 7.4, 0.2]); part(train, G.cube, '#ff86b3', [0, 0.8, -7], [8, 0.4, 1.1]); part(train, G.cube, '#ff86b3', [0, 1.9, -7.4], [8, 2, 0.3]);
  part(train, G.cube, mat('#79bfe0', { roughness: 0.2 }), [0, 4.7, -7.48], [6, 2, 0.06]);
  return (t: number, boarding: boolean) => {
    const k = clamp(t / BOARD.stop); sky.visible = !boarding || t >= 0; train.visible = boarding && t > 0; train.position.x = -44 * (1 - k) ** 3;
    const open = clamp((t - BOARD.open) / 0.5); doors.forEach((d, i) => { d.position.x = (i ? 1 : -1) * 1.66 * open; });
  };
}

/** คนต่อแถว: [ที่ยืนตอนเราอ่านตั๋ว x, z, ที่ยืนในแถว x, z] สองคนแรกคือหัวแถวซ้ายขวาที่มาก่อนเรา สามคนถัดมาต่อหลังเรา */
const LINE: [number, number, number, number][] = [
  [-2.9, 1.7, -3.3, 0.3], [2.9, 1.8, 3.3, 0.3], [-1.55, 0.9, 0.5, 2.2], [1.6, 0.7, -0.5, 3.9], [3.5, 0.9, 0.45, 5.5],
  [-4.3, 0.7, -3.8, 2], [-4.4, 2.9, -3.3, 3.7], [6.8, 2.9, 3.8, 2], [4.6, 2.2, 3.3, 3.7],
];
type Person = [string, Character];
const shuffle = <T,>(a: T[]) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ALL: Person[] = [...RIDERS.map((who, i): Person => ['r' + i, who]), ...EXTRAS.map((who, i): Person => ['x' + i, who]), ...CUTTERS.filter(c => !RIDERS.some(r => r.doll === c.doll)).map((who, i): Person => ['c' + i, who])];
const VIP: Person = ['p5', PRIORITY[5]];
let line: Person[] = [], crew: Person[] = [];

/** จัดคนประจำตา: แชมป์เป็นคนแซงคนแรก ตามด้วยขาประจำ ที่เหลือสุ่มมาต่อแถว */
export function dealCrowd(champ: string) {
  const find = (doll: string) => ALL.find(([, who]) => who.doll === doll)!;
  crew = [champ, ...CUTTERS.map(c => c.doll).filter(d => d !== champ)].map(find); line = shuffle(ALL.filter(p => !crew.includes(p))).slice(0, LINE.length);
}
export const crewFor = (champ: string) => 1 + CUTTERS.filter(c => c.doll !== champ).length;
/** ชื่อตัวในฉากกับข้ออ้างของคนที่กำลังแซง (who = -1 คือคนท้อง) */
export function cutter(who: number) {
  const [key, c] = who < 0 ? VIP : crew[who], say = who < 0 ? ['ขอทางหน่อยค่ะ ❤️'] : CUTTERS.find(x => x.doll === c.doll)?.say ?? CHAMP_SAY;
  return { key, say: say[Math.floor(Math.random() * say.length)] };
}

/** ที่ยืนแนะนำตัวแชมป์ หน้าแถวเรา */
const STAGE_Z = -1.2, MY_Z = 0.3, WALK_IN = 1.6;

/** กล้องบนชานชาลา: มองจากฝั่งรางเห็นหน้าทุกคนตอนต่อแถว, ซูมแชมป์, แล้วกลับมาดูรถเข้ากับคนเดินขึ้น */
export function clipCamera(t: number, aspect: number): { from: THREE.Vector3; to: THREE.Vector3 } {
  const at = (x: number, y: number, z: number) => V(PLATFORM_X + x, y, z), wide = Math.max(1, 1 / aspect);
  if (t >= INTRO_AT && t < INTRO_END) { const k = (t - INTRO_AT) / (INTRO_END - INTRO_AT); return { from: at(0.9 - k * 0.3, 3.3, STAGE_Z - 6 + k * 0.9), to: at(0, 2.8, STAGE_Z) }; }
  if (t < 0) { const flat = aspect > 1.3, d = Math.max(flat ? 19 : 15.5, 5.6 / (0.536 * aspect)); return { from: at(0, 5.4, MY_Z - d), to: at(0, flat ? 1.7 : 1.1, MY_Z) }; }
  if (t < 1.7) { const k = clamp(t / 1.7); return { from: at(-9 + k * 3, 6.5 - k, 13 + wide * 3), to: at(0, 3, -1) }; }
  const k = clamp((t - 1.7) / 1.6), d = Math.max(13, 5.6 / (0.536 * aspect)) * (1.1 - k * 0.15); return { from: at(0, 7, -2 + d), to: at(0, 3, -2) };
}

/** ท่าของทุกคนบนชานชาลา queue = null คือยังอ่านตั๋วอยู่ */
export function boardPoses(queue: Queue | null) {
  const t = queue?.t ?? 0, view = V(PLATFORM_X, 3, -14), out: { key: string; who: Character; pose: Pose }[] = [];
  if (!queue) {
    line.forEach(([key, who], i) => { const [sx, sz] = LINE[i]; out.push({ key, who, pose: { x: PLATFORM_X + sx, z: sz, look: V(PLATFORM_X + sx * 0.6, 3.4, 9), phone: i % 3 === 1 } }); });
    return { crowd: out, me: { x: PLATFORM_X, z: 2.4, ticket: true, turn: 0 } as Pose };
  }
  // เดินขึ้นรถตามคิว order = คิวที่ (0 = คนแรก)
  const board = (sx: number, sz: number, order: number, pose: Pose): Pose => {
    const k = (t - BOARD.open - 0.3 - order * 0.17) / 0.7; if (k <= 0) return pose;
    const side = sx < 0 ? -1 : 1, door = V(side * 0.6, 0, -1.7), inside = V(side * (0.7 + (order % 4) * 0.9), 0, -4.4 - (order % 3) * 0.8), a = k < 1 ? V(sx, 0, sz).lerp(door, k) : door.clone().lerp(inside, clamp(k - 1)), to = k < 1 ? door : inside;
    return { x: PLATFORM_X + a.x, z: a.z, turn: Math.PI - Math.atan2(to.x - a.x, a.z - to.z + 0.01), speed: 16, look: V(PLATFORM_X + to.x * 2, 3, -9), mood: pose.mood, lean: 0.15 };
  };
  const ahead = queue.rank - 1;
  line.forEach(([key, who], i) => {
    const [, , sx, sz] = LINE[i]; out.push({ key, who, pose: board(sx, sz, i < 2 ? i : ahead + i - 1, { x: PLATFORM_X + sx, z: sz, turn: Math.PI, look: view, phone: i % 3 === 1, open: 0 }) });
  });

  let slot = 0; // คนที่แซงสำเร็จไปยืนลอยหน้าอยู่หน้าแถว
  for (const c of queue.cuts) {
    if (c.state === 'wait') continue; const [key, who] = c.vip ? VIP : crew[c.who], k = progress(c, t), lane = -sideOf(c, t), ago = t - c.since; // กล้องมองย้อน ขวาจอ = ซ้ายของฉาก
    if (c.state === 'run') {
      if (t >= 0) continue; const hop = c.swap ? Math.max(0, 1 - Math.abs(k - SWAP - 0.05) / 0.14) : 0;
      out.push({ key, who, pose: { x: PLATFORM_X + lane * (2.5 - k * 1.2), y: hop * 1.3, z: 6.4 - k * 6.4, turn: Math.PI, speed: 14, look: view, mood: c.vip ? -0.3 : 1, open: 0.6, lean: c.vip ? 0 : 0.3, roll: c.vip ? 0 : Math.sin(t * 14) * 0.12, hands: c.vip ? undefined : [0, 2.7, 1.2] } });
    } else if (c.state === 'blocked') {
      if (ago > 0.9 || (t >= 0)) continue;
      out.push({ key, who, pose: { x: PLATFORM_X + lane * (1.7 + ago * 4), y: Math.sin(Math.min(1, ago / 0.8) * Math.PI) * 1.9, z: 1 + ago * 3, turn: Math.PI, speed: 13, roll: lane * ago * -6, look: view, mood: -1, open: 1, dizzy: 1, wave: true } });
    } else if (c.vip) out.push({ key, who, pose: board(lane * 5, -0.7, 0, { x: PLATFORM_X + lane * (ago < 1 ? 1.9 : 5), z: -0.7, turn: Math.PI, speed: 5, look: view, mood: 1, wave: ago < 1.4 }) });
    else {
      const n = slot++, sx = lane * (ago < 0.9 ? 1.2 : 4.5 + Math.floor(n / 2) * 0.8), sz = -0.5 - (n % 2) * 0.3; // โบกมือเย้ยหน้าเราแป๊บ แล้วหลบออกข้าง ไม่บังคนที่กำลังมา
      out.push({ key, who, pose: board(sx, sz, 2 + n, { x: PLATFORM_X + sx, z: sz, turn: Math.PI, speed: 5, look: view, mood: 1, open: ago < 1.2 ? 0.8 : 0.1, wave: ago < 1.2, phone: ago > 2.4 }) });
    }
  }
  if (t >= INTRO_AT && t < INTRO_END) { const [key, who] = crew[0]; out.push({ key, who, pose: { x: PLATFORM_X, z: STAGE_Z, turn: Math.PI, speed: 18, look: V(PLATFORM_X + 0.8, 3.2, -7), mood: 0.6, open: 0.5, wave: true } }); }

  // เรา: เดินอ่านตั๋วมาเข้าแถว แล้วกางแขนกั้นฝั่งที่กด
  const w = clamp((t - BOARD.clip) / WALK_IN), g = queue.guard.left > 0 ? queue.guard.side : 0, me: Pose = { x: PLATFORM_X + (1 - w) * 4 - g * 0.55, z: MY_Z, turn: w < 1 ? Math.PI * 1.35 : Math.PI, speed: 22, look: view };
  if (t < INTRO_AT) me.ticket = true; else if (t < BOARD.ready) { me.shake = 0.3; me.open = 0.6; me.mood = -1; }
  else if (g) { me.roll = -g * 0.3; me.hands = [g * 1.7, 2.7, 0.7]; me.open = 0.9; me.mood = 1; }
  else if (queue.lock > 0) { me.dizzy = 0.8; me.mood = -1; me.open = 0.5; }
  else { const c = queue.cuts.find(c => c.state === 'run'); if (c && t < 0) me.look = V(PLATFORM_X - sideOf(c, t) * 7, 2.6, -4); if (t >= 0) me.mood = queue.rank <= 5 ? 1 : -1; }
  return { crowd: out, me: board(0, MY_Z, ahead, me) };
}
