// ชานชาลา: ฉากอ่านตั๋วก่อนขึ้นรถ แล้วแย่งกันเข้าประตู วางห่างจากโบกี้ในฉากเดียวกัน
import * as THREE from 'three';
import { mat } from '@dolls';
import { EXTRAS, INTRO_AT, INTRO_EACH, INTRO_N, PLATFORM_SIGNS, POSTERS as PLATFORM_POSTERS, PRIORITY, RIDERS, type Character } from '../data/gameData.ts';
import { BOARD, crowdAt, type Rush } from '../game/rush.ts';
import { G, part, type Pose } from './figure.ts';

export const PLATFORM_X = 80;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), clamp = (n: number) => Math.max(0, Math.min(1, n));

export type Label = (parent: THREE.Object3D, text: string, bg: string, fg: string, w: number, h: number, at: [number, number, number]) => void;

export function buildPlatform(scene: THREE.Object3D, label: Label) {
  const root = new THREE.Group(), train = new THREE.Group(), doors: THREE.Group[] = []; root.position.x = PLATFORM_X; scene.add(root); root.add(train);
  // พื้น เส้นเหลือง ราง ตึกไกลๆ
  part(root, G.cube, '#b9b3c6', [0, -0.15, 5.6], [50, 0.3, 15]); part(root, G.cube, '#e7b321', [0, 0.02, -1.1], [50, 0.04, 0.4]); part(root, G.cube, '#6b6480', [0, -1.6, -6], [50, 0.3, 9]);
  part(root, G.cube, '#bfe3f2', [0, 8, -16], [70, 26, 0.2]).castShadow = false;
  for (let i = 0; i < 13; i++) { const h = 4 + (i * 37) % 7; part(root, G.cube, ['#e3dcee', '#d3c9e4', '#f0dce7'][i % 3], [-27 + i * 4.5, h / 2 - 1.5, -14], [3.4, h, 1]).castShadow = false; }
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
    const k = clamp(t / BOARD.stop); train.visible = boarding && t > 0; train.position.x = -44 * (1 - k) ** 3;
    const open = clamp((t - BOARD.open) / 0.5); doors.forEach((d, i) => { d.position.x = (i ? 1 : -1) * 1.66 * open; });
  };
}

/** คนรอรถ: [ตัวละคร, ที่ยืน x, z] ช่องแรกคือตัวเต็งที่กล้องซูมหา */
const x = (doll: string) => EXTRAS.find(e => e.doll === doll) ?? EXTRAS[0];
const CROWD: [string, Character, number, number][] = [
  ['p0', PRIORITY[0], 4.6, 2.2],
  ['r0', RIDERS[0], -1.55, 0.9], ['r1', RIDERS[1], 1.6, 0.7], ['r2', RIDERS[2], -2.9, 1.7], ['r3', RIDERS[3], 2.9, 1.8], ['r4', RIDERS[4], -2.7, -0.2], ['r5', RIDERS[5], 2.8, -0.2],
  ['r6', RIDERS[6], -4.3, 0.7], ['r7', RIDERS[7], 3.5, 0.9], ['x0', x('chef'), -5.600, 1.7], ['x1', x('genz'), 6.8, 2.9], ['x2', x('farang'), -4.4, 2.9],
];

/** สุ่มคนรอรถใหม่: คนที่จะแนะนำตัวอยู่ช่องแรกๆ ตามลำดับ ที่เหลือสุ่มเติม */
let crowd = CROWD;
const shuffle = <T,>(a: T[]) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function dealCrowd(cast: string[]) {
  const all: [string, Character][] = [['p0', PRIORITY[0]], ...RIDERS.map((who, i): [string, Character] => ['r' + i, who]), ...EXTRAS.map((who, i): [string, Character] => ['x' + i, who])];
  const stars = cast.map(doll => all.find(([, who]) => who.doll === doll) ?? all[0]), rest = shuffle(all.filter(a => a[0] !== 'p0' && !stars.includes(a)));
  const people = [...stars, ...rest];
  crowd = CROWD.map(([, , sx, sz], i) => [...people[i], sx, sz]);
}

/** ที่ยืนแนะนำตัว หน้าฝูงชน ไม่มีใครบัง */
const STAGE_Z = -1.2;
const introAt = (t: number) => (t >= INTRO_AT && t < BOARD.short ? Math.min(INTRO_N - 1, Math.floor((t - INTRO_AT) / INTRO_EACH)) : -1);

/** กล้องของคลิปเปิด: กวาดดูฝูงชน, แนะนำตัวทีละคน, รถเข้า, ป้ายที่นั่งเหลือ  null = จบคลิปแล้ว */
export function clipCamera(t: number, aspect: number): { from: THREE.Vector3; to: THREE.Vector3 } | null {
  const at = (x: number, y: number, z: number) => V(PLATFORM_X + x, y, z), wide = Math.max(1, 1 / aspect);
  if (t >= BOARD.ready) return null;
  if (t < INTRO_AT) { const x = -4.6 + clamp((t - BOARD.clip) / (INTRO_AT - BOARD.clip)) * 7.6; return { from: at(x - 0.8, 3.1, -7.2), to: at(x, 2.9, 1) }; }
  if (t < BOARD.short) { const k = ((t - INTRO_AT) % INTRO_EACH) / INTRO_EACH; return { from: at(0.9 - k * 0.3, 3.3, STAGE_Z - 6 + k * 0.9), to: at(0, 2.8, STAGE_Z) }; }
  if (t < 1.7) { const k = clamp((t + 1.2) / 2.9); return { from: at(-9 + k * 3, 6.5 - k, 13 + wide * 3), to: at(0, 3, -1) }; }
  const k = clamp((t - 1.7) / 1.3), d = Math.max(7, 4.4 / (0.536 * aspect)) * (0.8 + k * 0.4); return { from: at(0, 6.1, -2 + d), to: at(0, 6.1 - k * 0.6, -2) };
}

const MY_Z = 2.4;
/** ท่าของทุกคนบนชานชาลา rush = null คือยังอ่านตั๋วอยู่ */
export function boardPoses(rush: Rush | null) {
  const t = rush?.t ?? 0, going = !!rush;
  // k: 0 = ที่ยืนรอ, 1 = ถึงประตู, มากกว่านั้น = เดินเข้าไปข้างใน
  const run = (sx: number, sz: number, k: number, i: number): Pose => {
    const side = sx < 0 ? -1 : 1, door = V(side * (i % 2 ? 0.75 : 0.35), 0, -1.7), inside = V(side * (0.6 + (i % 4) * 0.9), 0, -4.6 - (i % 3) * 0.7);
    const a = k < 1 ? V(sx, 0, sz).lerp(door, k) : door.clone().lerp(inside, clamp((k - 1) * 1.6)), to = k < 1 ? door : inside, on = k > 0;
    return { x: PLATFORM_X + a.x, z: a.z, turn: going ? Math.atan2(to.x - a.x, to.z - a.z - 0.01) : 0, speed: 16, look: going ? V(PLATFORM_X + to.x * 2, 3, -9) : V(PLATFORM_X + sx * 0.6, 3.4, 9), mood: going ? 1 : 0, open: on ? 0.9 : 0, lean: on ? 0.28 : 0, hands: on ? [0, 3, 1.1] : undefined };
  };
  const myZ = MY_Z + (-1.7 - MY_Z) * Math.min(1, rush?.at ?? 0);
  const people = crowd.map(([key, who, sx, sz], i) => ({ key, who, pose: { ...run(sx, sz, going ? crowdAt(i, rush) : 0, i), phone: !rush && i % 3 === 1 } }));
  const star = rush ? introAt(t) : -1;
  if (star >= 0) Object.assign(people[star].pose, { x: PLATFORM_X, z: STAGE_Z, turn: Math.PI, speed: 18, look: V(PLATFORM_X + 0.8, 3.2, -7), mood: 0.6, open: 0.5, wave: star % 2 === 0, phone: false });
  // เบียดกัน: คนที่วิ่งอยู่โยกชนไหล่กัน ใครอยู่ใกล้เราโดนกระแทกกระเด็นออกข้าง
  if (rush && rush.canRun) people.forEach(({ pose: p }, i) => {
    if (!p.lean) return; const dx = p.x - PLATFORM_X, dz = p.z - myZ, side = dx < 0 ? -1 : 1, near = Math.max(0, 1 - Math.hypot(dx, dz) / 2.6), hit = near * rush.shove;
    p.x += Math.sin(t * 11 + i * 2) * 0.13 + side * hit * 1.7; p.y = hit * 0.9; p.roll = Math.sin(t * 11 + i * 2) * 0.12 - side * hit * 0.9; if (hit > 0.15) { p.dizzy = 1; p.mood = -1; p.hands = undefined; p.wave = true; }
  });
  const me = run(0, MY_Z, rush ? rush.at + rush.after * 1.5 : 0, 0); me.x = PLATFORM_X; me.speed = 10; if (rush?.canRun) { me.roll = Math.sin(t * 13) * 0.16; me.lean = 0.28 + rush.shove * 0.25; }
  if (!going) { me.ticket = true; me.turn = 0; } else if (rush.tripped > 0) { me.hands = [0, 3.4, 0.6]; me.dizzy = 1; me.lean = -0.25; } else if (t < BOARD.run) me.shake = 0.4;
  return { crowd: people, me };
}
