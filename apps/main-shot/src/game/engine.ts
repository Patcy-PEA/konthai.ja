// กติกาล้วนๆ ไม่แตะหน้าจอ ทดสอบได้ด้วย npm test ที่ root
// แกน x ซ้าย-ขวา, z ยิ่งมากยิ่งใกล้กล้อง ดารายืนที่ z = 0 หันหน้าหากล้องที่ z = LENS
import { ROUNDS, SHOO_PER_ULT, SHOO_FEW, ULT_MAX, THANK_REACH, PASS_MIN, LEVELS, ENDLESS_HEARTS, EVENT_EVERY, STREAK_HEART, SNAP_TIME, SPRINT_BUFF, POSE_NAMES, DECK, type LessonStep, type Mode } from '../data/gameData.ts';

export const LENS = 12, FIELD = { x: 5.7, z: 5.4 }, HALF: Record<Mode, number> = { duo: 2.7, group: 4.3 };
export const STAR_AT: Record<Mode, number[]> = { duo: [-1.35, 1.35], group: [-3.2, -1.35, 1.35, 3.2] };
export const SPECIAL_USES = 1, SPECIAL_TIME = 2.2, PUSH_CD = 1, PUSH_REACH = 1.9, POSE_TIME = 1.2, BEAM = 1.25, NEAR = 0.75, CENTER = 0.45;
/** มีเมนหลายคน: จุดยืนห่างจากเมนที่เลือกเข้ามาทางกลางเฟรมเท่านี้ */
const OSHI_GAP = 0.6;
/** ร่มทำให้ป้าบังกว้างขึ้น การ์ดกั้นเลยจากกลางเฟรมไปเท่านี้ ระยะเก็บการ์ด */
export const ZONE = 1;
const BROLLY = 0.45, CARD_REACH = 0.8, AUNT_HALF = 0.95;
const CHAIR = 0.25, SIDES = [-2.4, 0, 2.4], SPEED = 5.2, ME_R = 0.42;

export type RivalId = 'auntie' | 'auntie2' | 'auntie3' | 'lens' | 'bomb' | 'staff';
export const isAunt = (id: unknown) => typeof id === 'string' && id.startsWith('auntie');
export interface Body { x: number; z: number; vx: number; vz: number; stun: number }
export interface Rival extends Body { id: RivalId; /** ครึ่งความกว้างที่บังได้ */ half: number; on: boolean; /** กำลังยกของบังกล้อง */ up: boolean; /** มีเก้าอี้ให้ยืน ผลักแล้วตก */ chair?: boolean; /** กางร่มอยู่ */ brolly?: boolean }
/** แฟนคลับเป็นลม: down ล้มแล้วขวางทาง, helped เปลมารับ */
export interface Faint { x: number; z: number; side: -1 | 1; down: boolean; helped: boolean }
export type Fault = '' | 'out' | 'hidden' | 'partial' | 'dark';
export interface Shot { round: number; mode: Mode; base: 0 | 1 | 2 | 3; bonus: boolean; penalty: boolean; total: number; posed: boolean; cover: number; by: RivalId | 'guard' | null; fault: Fault }
export type Hazard = { kind: 'sign'; side: -1 | 1; on: boolean } | { kind: 'guard'; dir: -1 | 1; x: number; z: number; on: boolean };
export type GameEvent = { type: 'round'; mode: Mode } | { type: 'push'; hit: RivalId[] } | { type: 'pose' } | { type: 'special'; n: number; hit: RivalId[] } | { type: 'bump'; by: 'guard' | 'staff' } | { type: 'move' } | { type: 'dash' } | { type: 'hazard'; kind: Hazard['kind'] } | { type: 'beep'; n: number } | { type: 'unlock' } | { type: 'thank' } | { type: 'faint' } | { type: 'help'; got: 'heart' | 'point' } | { type: 'friends' } | { type: 'shutter'; shot: Shot } | { type: 'tough' } | { type: 'lesson'; step: LessonStep } | { type: 'zone' } | { type: 'card' } | { type: 'heart' } | { type: 'end' };

export interface Game {
  /** ด่าน 0 ง่าย 1 กลาง 2 ยาก */ readonly level: number;
  readonly me: Body & { pose: number; posing: number; cool: number; dx: number; /** ไม้ตายที่เหลือ */ ult: number; /** กำลังโพสไม้ตาย */ big: boolean; /** ใช้ไม้ตายไปกี่ครั้ง */ used: number; /** ป้าที่ผลักกระเด็นสะสม */ shooed: number }; readonly rivals: Rival[]; readonly shots: Shot[];
  round: number; phase: 'count' | 'snap' | 'done'; left: number; /** จุดกลางเฟรมตอนนี้ และที่กำลังจะย้ายไป */ c: number; to: number; beam: number; hazard: Hazard | null; swapped: boolean;
  mode(): Mode; stars(): number[]; score(): number; /** แต้มขอบคุณ staff */ bonus: number; thanked: boolean; canThank(): boolean; thank(): void; faint: Faint | null; canHelp(): boolean; help(): void; /** เรียกเพื่อนได้อีกกี่ครั้ง และกำลังมาอยู่ไหม */ pals: number; palsOn: boolean; friends(): void; /** พลาดได้อีกกี่รูป */ hearts: number;
  /** ท่าที่ปุ่มโพสวนในรอบนี้ ท่าที่ทำอยู่ และท่าถัดไป (เลขใน POSE_NAMES) */ deck: number[]; poseNow(): number; poseNext(): number;
  /** ขั้นของรอบฝึกเล่น null = เล่นจริง */ lesson: LessonStep | null;
  /** เมนที่เลือก (ลำดับซ้ายไปขวา) และจุดยืนคู่เมนคนนั้นตอนนี้ */ readonly oshi: number; spot(): number;
  /** การ์ดกั้นโซน: ฝั่งไหน และกั้นอยู่ไหม */ zone: { side: -1 | 1; on: boolean } | null; /** โฟโต้การ์ดที่ตกอยู่ และที่เก็บได้ */ card: { x: number; z: number } | null; cards: number; readonly endless: boolean;
  push(): void; pose(): void; special(): void; tick(dt: number, dir: { x: number; z: number }): void; drain(): GameEvent[];
}

const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
/** ตำแหน่ง x บนรูปเมื่อมองจากเลนส์ที่ตั้งตรงกลางเฟรม */
export const onPhoto = (p: { x: number; z: number }, c: number) => (p.x - c) * LENS / (LENS - p.z);
/** ส่วนของตัว p ที่โดน b บัง 0-1 */
export function coverOf(p: { x: number; z: number }, b: { x: number; z: number; half: number }, c: number) {
  if (b.z < p.z + 0.2) return 0;
  return clamp((b.half + ME_R - Math.abs(onPhoto(p, c) - onPhoto(b, c))) / (ME_R * 2), 0, 1);
}

export function judge(g: Pick<Game, 'me' | 'rivals' | 'c' | 'beam' | 'hazard' | 'round'> & { palsOn?: boolean }, stars: number[], mode: Mode, mark = g.c): Shot {
  // เลือกเมนจากหลายคน: ยืนเบียดข้างกันได้ใกล้กว่า โดนหักเมื่อบังหน้าจริงๆ
  const blocks = mark === g.c ? 0.8 : 0.4;
  const { me, c } = g, half = HALF[mode], at = onPhoto(me, c), posed = me.posing > 0, inside = Math.abs(at) <= half;
  let cover = 0, by: Shot['by'] = null;
  for (const r of g.rivals) if (r.on) { const v = coverOf(me, r, c); if (v > cover) { cover = v; by = r.id; } }
  if (g.hazard?.kind === 'guard' && g.hazard.on) { const v = coverOf(me, { ...g.hazard, half: 0.55 }, c); if (v > cover) { cover = v; by = 'guard'; } }
  // เพื่อนติ่งมากันให้แล้ว: อยู่ในกรอบก็ไม่มีใครบัง ไม่โดนหัก
  const backed = !!g.palsOn && inside; if (backed) { cover = 0; by = null; }
  let base: Shot['base'], fault: Fault = '';
  if (!inside) { base = 0; fault = 'out'; } else if (cover >= 0.8) { base = 0; fault = 'hidden'; } else if (cover >= 0.25) { base = 1; fault = 'partial'; }
  else base = posed && (mode === 'group' ? Math.abs(at) <= half - 0.4 : Math.abs(me.x - mark) <= NEAR && me.z <= 1.9) ? 3 : 2;
  // วงเต็ม: อยู่นอกลำแสง แต้มลด
  if (!backed && mode === 'group' && base > 0 && Math.abs(me.x - g.beam) > BEAM) { base = (base - 1) as Shot['base']; fault ||= 'dark'; }
  const aunts = g.rivals.filter(r => isAunt(r.id) && r.on), bonus = mode === 'duo' && base > 0 && Math.abs(me.x - mark) <= CENTER && me.z <= 1.9 && !aunts.some(a => coverOf(me, a, c) >= 0.25);
  const penalty = !backed && mode === 'duo' && inside && stars.some(x => me.z > 0.35 && Math.abs(onPhoto({ x, z: 0 }, c) - at) < blocks);
  return { round: g.round, mode, base, bonus, penalty, total: Math.max(0, base + (bonus ? 1 : 0) - (penalty ? 1 : 0)), posed, cover, by, fault };
}

export function createGame(rng: () => number = Math.random, boost = 0, hearts?: number, level = 1, practice = false, oshi: number | number[] = 0, endless = false): Game {
  let at = endless ? 0 : level, lv = LEVELS[at]!, loop = 0, streak = 0;
  let events: GameEvent[] = [], beamTo = 0, moved = false, dashed = false, beeped = 9, presses = 0, braced = false, hazardSeed = rng() < 0.5;
  const emit = (e: GameEvent) => { events.push(e); }, pick = <T,>(a: T[]) => a[Math.floor(rng() * a.length)];
  const body = (x: number, z: number): Body => ({ x, z, vx: 0, vz: 0, stun: 0 });
  const cfg = () => ROUNDS[g.round % ROUNDS.length]!, top = () => (endless ? ENDLESS_HEARTS : lv.hearts), extra = () => Math.max(3, lv.extra - loop);

  const g: Game = {
    endless, get level() { return at; }, get oshi() { return Math.max(0, Math.min(Array.isArray(oshi) ? oshi[at] ?? 0 : oshi, lv.stars.duo.length - 1)); }, zone: null, card: null, cards: 0,
    spot() {
      const at = lv.stars.duo; if (at.length < 2) return g.c;
      const x = at[g.swapped && at.length === 2 ? 1 - g.oshi : g.oshi]!; return g.c + x - Math.sign(x) * OSHI_GAP;
    },
    me: { ...body(0, 4.6), pose: 0, posing: 0, cool: 0, dx: 0, ult: SPECIAL_USES, big: false, used: 0, shooed: 0 }, bonus: boost >= 1 ? 1 : 0, thanked: false, hearts: hearts ?? top(), faint: null, pals: lv.pals, palsOn: false, deck: [0, 1, 2], lesson: practice ? 'walk' : null,
    poseNow: () => g.deck[Math.max(0, presses - 1) % DECK]!, poseNext: () => g.deck[presses % DECK]!,
    rivals: [{ ...body(-4.6, 3), id: 'auntie', half: 0.95, on: true, up: false }, { ...body(5.2, 2.6), id: 'lens', half: 0.5, on: false, up: false }, { ...body(-5.2, 4.4), id: 'bomb', half: 0.6, on: false, up: false },
      { ...body(4.8, 4), id: 'auntie2', half: 0.8, on: false, up: false }, { ...body(-5.4, 2), id: 'auntie3', half: 0.8, on: false, up: false }, { ...body(5.6, 1), id: 'staff', half: 0.5, on: false, up: false }],
    shots: [], round: 0, phase: 'count', left: ROUNDS[0].time, c: 0, to: 0, beam: 0, hazard: null, swapped: false,
    mode: () => (g.lesson === 'light' ? 'group' : cfg().mode), stars: () => lv.stars[cfg().mode].map(o => g.c + o), score: () => g.shots.reduce((n, s) => n + s.total, g.bonus),
    canHelp: () => g.phase === 'count' && !!g.faint?.down && !g.faint.helped,
    // เรียก staff มารับคนเป็นลม: ได้หัวใจคืน ถ้าเต็มอยู่แล้วได้ 1 แต้ม
    help() {
      if (!g.canHelp()) return; g.faint!.helped = true; const got = g.hearts < top() ? 'heart' : 'point';
      if (got === 'heart') g.hearts++; else g.bonus++; emit({ type: 'help', got });
    },
    // พลังติ่ง: เพื่อนมาโพสหมู่ ตัวป่วนกระเด็นยาวจนจบรูปนี้
    friends() {
      if (g.lesson || g.phase !== 'count' || g.pals <= 0 || g.palsOn || g.me.stun > 0) return; g.pals--; g.palsOn = true; g.hazard = null; g.me.big = false; g.me.posing = POSE_TIME;
      for (const r of g.rivals) if (r.on) { fling(r, Math.sign(r.x - g.me.x) || 1, 16); r.stun = 99; } emit({ type: 'friends' });
    },
    canThank() { const s = g.rivals.find(r => r.id === 'staff')!; return g.phase === 'count' && s.on && !g.thanked && g.me.stun <= 0 && Math.hypot(s.x - g.me.x, s.z - g.me.z) < THANK_REACH; },
    // ขอบคุณพี่ staff: ได้โบนัส 1 แต้ม พี่เขาใจอ่อน เลิกไล่ทั้งรอบ
    thank() { if (!g.canThank()) return; g.thanked = true; g.bonus++; const s = g.rivals.find(r => r.id === 'staff')!; s.stun = 99; s.vx = s.vz = 0; s.up = false; emit({ type: 'thank' }); },
    push() {
      const { me } = g; if (g.phase !== 'count' || me.cool > 0 || me.stun > 0) return; me.cool = PUSH_CD; me.posing = 0;
      const hit = g.rivals.filter(r => r.on && Math.hypot(r.x - me.x, r.z - me.z) < PUSH_REACH + (isAunt(r.id) ? 0.2 : 0));
      for (const r of hit) {
        // กระเด็นออกข้างไปทางที่ใกล้ขอบเฟรมกว่า จะได้หลุดกรอบจริง
        const side = Math.abs(r.x - me.x) > 0.3 ? Math.sign(r.x - me.x) : Math.sign(r.x - g.c) || 1, k = isAunt(r.id) ? 14 : 17;
        // ป้าตัวแม่ทีแรกแค่เซ ต้องเบียดซ้ำถึงกระเด็น
        if (boss(r) && !braced) { braced = true; r.vz = -2; emit({ type: 'tough' }); continue; }
        if (boss(r)) braced = false; fling(r, side, k); r.stun = isAunt(r.id) ? 0.9 : 1.05;
      }
      const flew = hit.filter(r => !boss(r) || !braced); emit({ type: 'push', hit: flew.map(r => r.id) });
      // ไล่ป้าครบทุก SHOO_PER_ULT ครั้ง ได้ไม้ตายเพิ่ม
      for (const r of flew) if (isAunt(r.id) && ++me.shooed % (lv.aunts < 3 ? SHOO_FEW : SHOO_PER_ULT) === 0 && me.ult < ULT_MAX) { me.ult++; emit({ type: 'unlock' }); }
    },
    pose() { const { me } = g; if (g.phase !== 'count' || me.stun > 0) return; me.pose++; presses++; me.big = false; me.posing = POSE_TIME; emit({ type: 'pose' }); },
    special() {
      const { me } = g; if ((g.lesson && g.lesson !== 'ult') || g.phase !== 'count' || me.stun > 0 || me.ult <= 0 || (me.big && me.posing > 0)) return; me.ult--; me.used++; me.big = true; me.posing = SPECIAL_TIME;
      const hit = g.rivals.filter(r => r.on); for (const r of hit) { const side = Math.sign(r.x - me.x) || 1; fling(r, side, boss(r) ? 8 : 16); r.stun = boss(r) ? 1.2 : 2.4; }
      emit({ type: 'special', n: me.used - 1, hit: hit.map(r => r.id) });
    },
    tick(dt, dir) {
      if (g.phase === 'done') return;
      if (g.lesson) { practise(dt, dir); return; }
      g.left -= dt;
      if (g.phase === 'snap') { if (g.left <= 0) { if (g.hearts <= 0 || (!endless && g.round === ROUNDS.length - 1)) { g.phase = 'done'; emit({ type: 'end' }); } else next(); } return; }
      const { me } = g, r = cfg(); walk(dt, dir);
      if (r.move && !moved && g.left < 2.7) { moved = true; g.to = pick(SIDES.filter(s => s !== g.to && Math.abs(s - g.to) < 3)); emit({ type: 'move' }); }
      g.c += clamp(g.to - g.c, -3.4 * dt, 3.4 * dt);
      // สปอตไลต์กวาดไปมา แล้วหยุดนิ่งวินาทีสุดท้าย
      if (r.mode === 'group') { const k = clamp((g.left - 1) / 0.9, 0, 1), sweep = Math.sin((r.time + extra() - g.left) * 2.3) * 3.2; const want = beamTo * (1 - k) + sweep * k; g.beam += clamp(want - g.beam, -9 * dt, 9 * dt); }
      faint(dt); hazard(dt); zone(); g.rivals.forEach(v => { if (v.on) think(v, dt); }); for (const b of [me, ...g.rivals]) slide(b, dt); collide(); fence(); pickUp();
      const n = Math.ceil(g.left); if (n <= 3 && n >= 1 && n < beeped) { beeped = n; emit({ type: 'beep', n }); }
      if (g.left <= 0) { const shot = judge(g, g.stars(), r.mode, g.spot()); g.shots.push(shot); if (shot.total < PASS_MIN) g.hearts--;
        // ∞: เป๊ะติดกันครบ ได้หัวใจคืน
        if (endless) { streak = shot.base === 3 ? streak + 1 : 0; if (streak >= STREAK_HEART) { streak = 0; if (g.hearts < ENDLESS_HEARTS) { g.hearts++; emit({ type: 'heart' }); } } } g.phase = 'snap'; g.left = SNAP_TIME; emit({ type: 'shutter', shot }); }
    },
    drain() { const e = events; events = []; return e; },
  };

  function boss(r: Rival) { return lv.boss && r.id === 'auntie'; }
  function walk(dt: number, dir: { x: number; z: number }) {
    const { me } = g, len = Math.hypot(dir.x, dir.z), m = len > 1 ? 1 / len : 1;
    me.cool = Math.max(0, me.cool - dt); me.posing = Math.max(0, me.posing - dt);
    const speed = SPEED * (g.round === 0 ? 1 + SPRINT_BUFF * boost : 1) * (me.posing > 0 ? 0.35 : 1);
    if (me.stun <= 0) { me.x += dir.x * m * speed * dt; me.z += dir.z * m * speed * dt; me.dx = dir.x * m; } else me.dx = 0;
  }
  // ฝึกเล่น: เวลาไม่เดิน ป้ายืนรอเฉยๆ ทำถูกถึงไปขั้นต่อไป
  function practise(dt: number, dir: { x: number; z: number }) {
    const { me } = g, aunt = g.rivals[0]!, go = (step: LessonStep) => { g.lesson = step; emit({ type: 'lesson', step }); };
    walk(dt, dir); for (const b of [me, aunt]) slide(b, dt); if (aunt.on) collide();
    // ป้าเดินกลับมาบังหลังหายมึน
    const block = () => { aunt.on = true; aunt.x = clamp(me.x + 1.3, -FIELD.x, FIELD.x); aunt.z = Math.min(FIELD.z, me.z + 0.9); aunt.vx = aunt.vz = aunt.stun = 0; aunt.up = true; };
    if (g.lesson === 'walk' && Math.abs(me.x - g.c) <= NEAR && me.z <= 1.9) { block(); go('push'); }
    else if (g.lesson === 'push' && aunt.stun > 0) go('pose');
    else if (g.lesson === 'pose' && me.posing > 0 && presses > 0) { block(); go('ult'); }
    else if (g.lesson === 'ult' && me.used > 0) { aunt.on = false; g.beam = me.x > g.c ? g.c - 2.4 : g.c + 2.4; go('light'); }
    else if (g.lesson === 'light' && Math.abs(me.x - g.beam) <= BEAM / 2) go('done');
  }
  function slide(b: Body, dt: number) { b.stun = Math.max(0, b.stun - dt); b.x += b.vx * dt; b.z += b.vz * dt; const k = Math.exp(-5 * dt); b.vx *= k; b.vz *= k; b.x = clamp(b.x, -FIELD.x, FIELD.x); b.z = clamp(b.z, 0, FIELD.z); }
  function go(b: Body, x: number, z: number, speed: number, dt: number) { const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz); if (d < 0.05) return true; const s = Math.min(d, speed * dt) / d; b.x += dx * s; b.z += dz * s; return d < 0.35; }
  function think(r: Rival, dt: number) {
    if (r.stun > 0) return;
    const { me, c } = g, fast = (0.88 + (g.round % ROUNDS.length) * 0.07) * lv.speed * (1 + 0.1 * loop), half = HALF[cfg().mode], near = Math.abs(me.x - c) < half && me.z < 3.4, side = me.x >= c ? 1 : -1;
    if (r.id === 'auntie') { const x = near ? me.x - side * 0.25 : c - 0.4; r.up = go(r, x, near ? Math.min(3.6, me.z + 1.35) : 2.2, 3 * fast, dt); }
    else if (isAunt(r.id)) { const off = r.id === 'auntie2' ? side * 0.9 : -side * 1.1, x = near ? me.x + off : c + off * 2; r.up = go(r, x, near ? Math.min(4.2, me.z + 1.7) : 3, 2.5 * fast, dt); }
    else if (r.id === 'staff') {
      // เดินมาไล่ ถึงตัวเมื่อไรดันออกจากเฟรม แล้วถอยไปหายใจ
      if (g.left > 3.8) return; r.up = go(r, me.x, me.z, 2.2 * fast, dt);
      if (Math.hypot(r.x - me.x, r.z - me.z) < 0.95 && me.stun <= 0 && me.posing <= 0) { const side = Math.sign(me.x - c) || 1; me.vx = side * 9; me.vz = 2; me.stun = 0.4; r.stun = 1.8; r.vx = -side * 6; emit({ type: 'bump', by: 'staff' }); }
    }
    else if (r.id === 'lens') {
      // วิ่งไว แต่รอจังหวะท้ายค่อยเสียบ
      if (g.left > 1.5) { go(r, c + (r.x > c ? 1 : -1) * Math.min(half + 0.7, FIELD.x), 2.6, 3 * fast, dt); r.up = false; } else { if (!dashed) { dashed = true; emit({ type: 'dash' }); } r.up = go(r, c + (r.x > c ? 0.5 : -0.5), 0.9, 5.4 * fast, dt); }
    } else if (g.left < 3.4) r.up = go(r, me.x + side * 0.35, Math.min(3.9, me.z + 1.15), 3.1 * fast, dt) && near; else { go(r, c - half - 0.6, 4.2, 2.4 * fast, dt); r.up = false; }
  }
  function hazard(dt: number) {
    const h = g.hazard; if (!h) return; const was = h.on;
    if (h.kind === 'sign') h.on = g.left < 3.5 && g.left > 1.4;
    else { h.on = g.left < 3.7 && g.left > 1.2; if (h.on) { h.x += h.dir * 5.8 * dt; if (Math.hypot(h.x - g.me.x, h.z - g.me.z) < 0.95 && g.me.stun <= 0) { g.me.vx = h.dir * 7; g.me.vz = 4; g.me.stun = 0.35; g.me.posing = 0; emit({ type: 'bump', by: 'guard' }); } } }
    if (h.on && !was) emit({ type: 'hazard', kind: h.kind });
  }
  // การ์ดกั้นโซนช่วงกลางรอบ เปิดให้เข้าก่อนชัตเตอร์
  function zone() { const z = g.zone; if (!z) return; const was = z.on; z.on = g.left < 5.2 && g.left > 2.2; if (z.on && !was) emit({ type: 'zone' }); }
  function fence() { const z = g.zone; if (z?.on && z.side * (g.me.x - g.c) > ZONE) g.me.x = g.c + z.side * ZONE; }
  function pickUp() { const k = g.card; if (k && g.me.stun <= 0 && Math.hypot(k.x - g.me.x, k.z - g.me.z) < CARD_REACH) { g.card = null; g.cards++; emit({ type: 'card' }); } }
  /** ไม่ให้ทับกัน ดาราไม่ขยับ ป้าหนักกว่าคนอื่น */
  /** กระเด็นออกข้าง ตกเก้าอี้ด้วย */
  function fling(r: Rival, side: number, k: number) { r.vx = side * k; r.vz = 3; r.up = false; if (r.chair) { r.chair = false; r.half -= CHAIR; } shut(r); }
  function shut(r: Rival) { if (r.brolly) { r.brolly = false; r.half -= BROLLY; } }
  function faint(dt: number) {
    const f = g.faint; if (!f) return;
    if (f.helped) { f.x += f.side * 5.5 * dt; if (Math.abs(f.x) > 9) g.faint = null; } else if (!f.down && g.left < cfg().time + extra() - 1.3) { f.down = true; emit({ type: 'faint' }); }
  }
  function collide() {
    const apart = (a: Body, b: Body, min: number, share: number) => { const dx = b.x - a.x || 0.01, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d >= min) return; const k = (min - d) / d; a.x -= dx * k * share; a.z -= dz * k * share; b.x += dx * k * (1 - share); b.z += dz * k * (1 - share); };
    const { me, rivals } = g, on = rivals.filter(r => r.on);
    for (const r of on) if (r.stun <= 0) apart(me, r, isAunt(r.id) ? 1.05 : 0.9, isAunt(r.id) ? 0.6 : 0.4);
    on.forEach((a, i) => on.slice(i + 1).forEach(b => apart(a, b, 0.95, 0.4)));
    for (const x of g.stars()) for (const b of [me, ...on]) apart(b, { x, z: 0, vx: 0, vz: 0, stun: 0 }, 0.85, 1);
    const f = g.faint; if (f?.down && !f.helped) for (const b of [me, ...on]) apart(b, { x: f.x, z: f.z, vx: 0, vz: 0, stun: 0 }, 1.05, 1); // นอนขวางทาง ต้องเดินอ้อม
    for (const b of [me, ...on]) { b.x = clamp(b.x, -FIELD.x, FIELD.x); b.z = clamp(b.z, 0, FIELD.z); }
  }
  function next() { g.round++; begin(); }
  function begin() {
    // ∞: เปลี่ยนงานทุก EVENT_EVERY รูป ครบทุกงานแล้ววนใหม่ ไวขึ้น
    if (endless) { at = Math.floor(g.round / EVENT_EVERY) % LEVELS.length; lv = LEVELS[at]!; loop = Math.floor(g.round / (EVENT_EVERY * LEVELS.length)); }
    const r = cfg(); g.phase = 'count'; g.left = r.time + extra(); g.palsOn = false; moved = dashed = false; beeped = 9; g.me.posing = 0; g.thanked = false; presses = 0; braced = false; deal(); g.rivals.forEach(v => { if (v.id === 'staff' || v.stun > 3) v.stun = 0; if (v.chair) { v.chair = false; v.half -= CHAIR; } shut(v); }); g.swapped = rng() < 0.5;
    g.to = r.mode === 'group' ? 0 : pick(g.round === 0 ? SIDES : SIDES.filter(s => s !== g.to)); if (g.round === 0) g.c = g.to;
    beamTo = pick([-2.4, -1.9, 0, 1.9, 2.4]); g.rivals.forEach((v, i) => { v.on = isAunt(v.id) ? Number(v.id.slice(6) || 1) <= lv.aunts : (v.id === 'staff' ? !!r.staff : i < r.rivals); });
    g.hazard = null; if (r.hazard) { hazardSeed = !hazardSeed; const dir = rng() < 0.5 ? -1 : 1; g.hazard = hazardSeed ? { kind: 'sign', side: dir, on: false } : { kind: 'guard', dir, x: -dir * 7.2, z: 1.7, on: false }; }
    if (lv.chair) for (const v of g.rivals) if (v.on && (v.id === 'auntie2' || v.id === 'auntie3')) { v.chair = true; v.half += CHAIR; }
    // ∞ สุ่มของกวน งานปกติกำหนดรอบไว้ งานแรกของ ∞ ยังไม่มี
    const has = (list: number[], p: number) => (endless ? at > 0 && rng() < p : list.includes(g.round));
    const side = g.to > 0 ? -1 : 1; g.faint = has(lv.faint, 0.25) ? { x: g.to + side * 2.2, z: 3.5, side, down: false, helped: false } : null;
    g.rivals[0]!.half = lv.boss ? 1.2 : AUNT_HALF;
    if (has(lv.brolly, 0.3) && !lv.boss) { g.rivals[0]!.brolly = true; g.rivals[0]!.half += BROLLY; }
    g.zone = has(lv.zone, 0.3) ? { side: (Math.sign(g.spot() - g.to) || (rng() < 0.5 ? -1 : 1)) as -1 | 1, on: false } : null;
    g.card = has(lv.card, 0.4) && r.mode === 'duo' ? { x: g.to + (g.to > 0 ? -1 : 1) * 3.6, z: 2.4 } : null;
    if (practice) g.rivals.forEach(v => { v.on = false; });
    emit({ type: 'round', mode: r.mode });
  }
  // สุ่มท่าของรอบนี้ให้ปุ่มโพสวน
  function deal() {
    const all = POSE_NAMES.map((_, i) => i); g.deck = Array.from({ length: DECK }, () => all.splice(Math.floor(rng() * all.length), 1)[0]!);
  }
  begin(); return g;
}

/** รูปที่ใช้บนใบประกาศ: แต้มสูงสุด ถ้าทั้งเกมไม่มีรูปดีเลยเอารูปที่โดนบังหนักสุด */
export function bestShot(shots: Shot[]) {
  const top = shots.reduce((a, b) => (b.total > a.total ? b : a)); if (top.total >= 2) return top;
  return shots.reduce((a, b) => (b.cover > a.cover ? b : a));
}
export const duoWins = (shots: Shot[]) => shots.filter(s => s.mode === 'duo' && s.bonus).length;
export const groupWins = (shots: Shot[]) => shots.filter(s => s.mode === 'group' && s.base > 0).length;
