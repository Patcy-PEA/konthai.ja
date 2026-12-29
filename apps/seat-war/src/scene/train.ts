// ฉากโบกี้: วาดตามสถานะเกมอย่างเดียว ไม่ตัดสินคะแนน
import * as THREE from 'three';
import { mat } from '@dolls';
import { RoundedBoxGeometry } from '@rounded';
import { FAKES, PLAYER, TV_JOKES, WALL_STICKERS, PRIORITY, RIDERS, STATIONS, STATION_TIME, type Character, type DecoyId, type TitleId } from '../data/gameData.ts';
import { SEATS, type Game } from '../game/engine.ts';
import { Figure, G, part, type Pose } from './figure.ts';

type Panel = { c: CanvasRenderingContext2D; t: THREE.CanvasTexture; i: number };
export type Face = 'normal' | 'panic' | 'touched' | 'awkward';
export type Mode = { name: 'start' } | { name: 'play'; game: Game } | { name: 'kicked'; game: Game } | { name: 'result'; title: TitleId };

const PURPLE = '#6d35a8', DEEP = '#4a1f73', GOLD = '#e7b321', SEAT = '#ff86b3', SEAT_DARK = '#e8619a', STEEL = mat('#c3c8cf', { metalness: 0.55, roughness: 0.3 }), SEAT_GAP = 1.78, SEAT_Z = -0.35;
export const seatX = (i: number) => (i - (SEATS - 1) / 2) * SEAT_GAP;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const write = ({ c, t }: Panel, text: string, bg: string, fg: string) => {
  const { width: w, height: h } = c.canvas, lines = text.split('\n'); c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '800 100px Kanit'; const size = Math.min(100 * (w - 50) / Math.max(...lines.map(l => c.measureText(l).width)), (h - 40) / lines.length / 1.3); c.font = `800 ${size}px Kanit`;
  lines.forEach((l, i) => c.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.3)); t.needsUpdate = true;
};

export class TrainScene {
  onFrame?: (dt: number) => void;
  face: Face = 'normal';
  /** พุ่งไวจนรองเท้าหลุดค้างกลางโบกี้ */
  lostShoe = false;
  private shoe: THREE.Group; private passing: THREE.Mesh; private pass = 1;
  private r: THREE.WebGLRenderer; private s = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(30, 1, 0.1, 90);
  private mode: Mode = { name: 'start' }; private figures = new Map<string, Figure>(); private leaving = new Set<string>();
  private me: Figure; private faceBits!: { sweat: THREE.Group; tears: THREE.Group; gloom: THREE.Group; blush: THREE.Group };
  private pole: THREE.Mesh; private arrow: THREE.Mesh; private glow: THREE.Mesh; private decoys: Record<DecoyId, THREE.Group>; private straps: THREE.Group[] = [];
  private view: { tex: THREE.CanvasTexture; ctx: CanvasRenderingContext2D; station: number };
  private tvBox: THREE.Group[] = []; private tvs: Panel[] = []; private stickers: Panel[] = []; private tvJoke = -1;
  private raf = 0; private last = 0; private t = 0; private since = 0; private w = 1; private h = 1; private free = { top: 0, height: 1 }; private portrait = true; private ro: ResizeObserver; private seated = false; private hop = 0;
  private host: HTMLElement;

  constructor(host: HTMLElement) {
    this.host = host;
    const r = this.r = new THREE.WebGLRenderer({ antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; host.append(r.domElement); r.domElement.style.display = 'block';
    const S = this.s; S.background = new THREE.Color('#ece7f3');
    S.add(new THREE.HemisphereLight('#fffaf0', '#a08cb8', 2)); const sun = new THREE.DirectionalLight('#fff6e0', 2.2); sun.position.set(-4, 11, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -8, far: 40 }); S.add(sun);

    // ผนัง พื้น หน้าต่าง
    part(S, G.cube, '#f7f4fb', [0, 6, -1.7], [40, 16, 0.2]); part(S, G.cube, '#8d93ab', [0, -0.1, 6], [40, 0.2, 18]); part(S, G.cube, '#5f6fa5', [0, 0.005, 2.2], [40, 0.03, 2.2]);
    const c = document.createElement('canvas'); c.width = 2048; c.height = 384; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; this.view = { tex, ctx: c.getContext('2d')!, station: -1 };
    const pane = part(S, new THREE.PlaneGeometry(16, 3), new THREE.MeshBasicMaterial({ map: tex }), [0, 5.05, -1.58]); pane.castShadow = pane.receiveShadow = false;
    part(S, G.cube, '#d9d2e6', [0, 3.5, -1.5], [16.2, 0.16, 0.2]); part(S, G.cube, '#d9d2e6', [0, 6.6, -1.5], [16.2, 0.16, 0.2]); [-8, -3.75, 0, 3.75, 8].forEach(x => part(S, G.cube, '#f7f4fb', [x, 5.05, -1.52], [0.3, 3.1, 0.16]));
    part(S, G.cube, PURPLE, [0, 7.15, -1.58], [40, 0.32, 0.1]); part(S, G.cube, GOLD, [0, 6.92, -1.58], [40, 0.1, 0.1]);
    // ประตูสองฝั่ง
    [-1, 1].forEach(s => { const d = new THREE.Group(); d.position.set(s * 5.7, 0, -1.4); S.add(d); part(d, G.cube, DEEP, [0, 3.5, -0.05], [3.3, 7, 0.1]); [-1, 1].forEach(k => { part(d, G.cube, '#e3dfea', [k * 0.77, 3.4, 0.05], [1.48, 6.7, 0.12]); const sh = new THREE.Shape([[0.5, 1.25], [-0.1, 1.25], [-0.5, 0.6], [-0.5, -0.6], [-0.1, -1.25], [0.5, -1.25]].map(([x, y]) => new THREE.Vector2(x * -k, y))); part(d, new THREE.ShapeGeometry(sh), mat('#79bfe0', { side: THREE.DoubleSide, roughness: 0.2 }), [k * 0.77, 4.6, 0.13]); part(d, G.cube, GOLD, [k * 0.77, 2.6, 0.12], [1.48, 0.14, 0.04]); }); part(S, G.cube, mat('#dff1f7', { transparent: true, opacity: 0.45 }), [s * 3.86, 1.9, -0.55], [0.08, 3.6, 1.7]); part(S, G.cyl, STEEL, [s * 3.86, 4, 0.35], [0.07, 8, 0.07]); });
    // เบาะยาว
    const L = SEATS * SEAT_GAP; part(S, G.cube, '#bdb4cd', [0, 0.25, -0.75], [L, 0.5, 1.2]);
    for (let i = 0; i < SEATS; i++) { part(S, new RoundedBoxGeometry(SEAT_GAP - 0.06, 0.34, 1.7, 4, 0.15), SEAT, [seatX(i), 0.62, -0.58]); part(S, new RoundedBoxGeometry(SEAT_GAP - 0.06, 2.5, 0.36, 4, 0.16), SEAT, [seatX(i), 1.95, -1.36]); part(S, new RoundedBoxGeometry(SEAT_GAP - 0.5, 1.7, 0.1, 3, 0.05), SEAT_DARK, [seatX(i), 1.95, -1.2]); }
    this.glow = part(S, G.cube, new THREE.MeshBasicMaterial({ color: '#7b2fe0', transparent: true, opacity: 0.6 }), [0, 0.8, -0.55], [SEAT_GAP - 0.06, 0.06, 1.72]); this.glow.castShadow = false;
    // ราวกับห่วงจับ
    part(S, G.cyl, STEEL, [0, 7.6, 0.9], [0.07, 40, 0.07], [0, 0, Math.PI / 2]);
    for (let i = -5; i <= 5; i++) { const g = new THREE.Group(); g.position.set(i * 1.5, 7.6, 0.9); S.add(g); part(g, G.cube, STEEL, [0, -0.3, 0], [0.1, 0.6, 0.06]); const ring = part(g, new THREE.TorusGeometry(0.25, 0.045, 8, 22), '#33303a', [0, -0.92, 0]); ring.scale.y = 1.35; this.straps.push(g); }
    this.pole = part(S, G.cyl, STEEL, [0, 6, 3], [0.08, 12, 0.08]);

    // จอทีวีกับสติกเกอร์เตือน แก้มุกได้ใน gameData
    [-1, 1].forEach((s, i) => { const g = new THREE.Group(); g.position.set(s * 2.05, 7.75, -1); g.rotation.x = 0.16; S.add(g); part(g, new RoundedBoxGeometry(2.7, 1.45, 0.3, 3, 0.1), '#e9e6ee', [0, 0, 0]); const c = document.createElement('canvas'); c.width = 512; c.height = 256; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; part(g, new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: t }), [0, 0, 0.16]).castShadow = false; this.tvBox.push(g); this.tvs.push({ c: c.getContext('2d')!, t, i }); });
    [-3.75, 0, 3.75].forEach((x, i) => { const c = document.createElement('canvas'); c.width = c.height = 256; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const st = part(S, new THREE.PlaneGeometry(0.98, 0.98), new THREE.MeshBasicMaterial({ map: t }), [x, 5.1, -1.42]); st.castShadow = false; this.stickers.push({ c: c.getContext('2d')!, t, i }); });

    this.decoys = { bag: new THREE.Group(), umbrella: new THREE.Group(), shopping: new THREE.Group() }; const D = this.decoys;
    part(D.bag, G.cube, '#d4456b', [0, 0.55, 0], [1.05, 0.9, 0.5]); part(D.bag, G.cube, GOLD, [0, 0.7, 0.27], [0.24, 0.18, 0.05]); part(D.bag, new THREE.TorusGeometry(0.3, 0.05, 8, 20, Math.PI), '#8f2444', [0, 1, 0]);
    part(D.umbrella, new THREE.ConeGeometry(0.34, 2.3, 10), '#1f8fb0', [0, 1.15, -0.35], 1, [Math.PI - 0.3, 0, 0.12]); part(D.umbrella, new THREE.TorusGeometry(0.17, 0.05, 8, 18, Math.PI), '#5b3417', [-0.15, 2.4, -0.7]); part(D.umbrella, G.cyl, '#f2f0ea', [0, 1.5, -0.42], [0.31, 0.12, 0.31], [-0.3, 0, 0.12]);
    [[-0.32, '#f2f0ea', '#d4141c'], [0.32, '#7fc46a', '#fffdf6']].forEach(([x, a, b]) => { part(D.shopping, G.cube, a as string, [x as number, 0.5, 0], [0.58, 1, 0.5]); part(D.shopping, G.cube, b as string, [x as number, 0.55, 0.26], [0.3, 0.3, 0.02]); part(D.shopping, new THREE.TorusGeometry(0.16, 0.03, 6, 16, Math.PI), '#8d8896', [x as number, 1, 0]); });
    part(D.shopping, G.cyl, '#4f9d3a', [0.32, 1.25, 0], [0.09, 0.8, 0.09], [0, 0, -0.25]); Object.values(D).forEach(g => { g.visible = false; S.add(g); });

    this.shoe = new THREE.Group(); part(this.shoe, new RoundedBoxGeometry(0.42, 0.24, 0.8, 3, 0.1), '#fffdf6', [0, 0.14, 0]); part(this.shoe, G.cube, '#d4141c', [0, 0.2, 0.12], [0.44, 0.06, 0.12]); part(this.shoe, G.cyl, '#2a2326', [0, 0.27, -0.16], [0.13, 0.03, 0.2]); this.shoe.rotation.y = 0.9; S.add(this.shoe);
    const tc = document.createElement('canvas'); tc.width = 1024; tc.height = 192; const x = tc.getContext('2d')!; x.fillStyle = '#fbfafc'; x.fillRect(40, 24, 944, 150); x.fillStyle = '#1f5fc4'; x.fillRect(40, 128, 944, 46); x.fillStyle = '#d4141c'; x.fillRect(40, 118, 944, 12); x.fillStyle = '#26324a'; for (let i = 0; i < 9; i++) x.fillRect(70 + i * 102, 46, 76, 58);
    x.fillStyle = '#f0c3a0'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(108 + i * 102, 88, 17, 0, 7); x.fill(); }
    const tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.SRGBColorSpace; tt.offset.x = -1; this.passing = part(S, new THREE.PlaneGeometry(16, 2.6), new THREE.MeshBasicMaterial({ map: tt, transparent: true }), [0, 4.95, -1.56]); this.passing.castShadow = this.passing.receiveShadow = false;

    this.me = new Figure(PLAYER, 0.4); S.add(this.me.root); this.addFace();
    this.arrow = part(S, new THREE.ConeGeometry(0.26, 0.42, 4), new THREE.MeshBasicMaterial({ color: '#7b2fe0' }), [0, 6, 0], 1, [Math.PI, 0, 0]); this.arrow.castShadow = false;

    this.ro = new ResizeObserver(() => this.measure()); this.ro.observe(host); this.measure();
    document.fonts.load('800 40px Kanit', 'กA').then(() => { this.view.station = -1; this.tvJoke = -1; this.stickers.forEach(p => write(p, WALL_STICKERS[p.i], '#d4141c', '#fffaf0')); });
    this.raf = requestAnimationFrame(this.frame);
  }

  private addFace() {
    const g = () => new THREE.Group(), b = this.faceBits = { sweat: g(), tears: g(), gloom: g(), blush: g() }, head = this.me.head; if (!head) return;
    const water = mat('#6fc3f5', { roughness: 0.15 }), dark = new THREE.MeshBasicMaterial({ color: '#4a3a86', transparent: true, opacity: 0.75 });
    [[-0.62, 0.3], [0.64, 0.42], [0.6, 0.02]].forEach(([x, y]) => part(b.sweat, G.ball, water, [x, y, 0.2], [0.07, 0.12, 0.07]));
    [-1, 1].forEach(s => { part(b.tears, G.ball, water, [s * 0.24, -0.1, 0.5], [0.05, 0.1, 0.04]); part(b.blush, G.ball, '#f58f86', [s * 0.31, -0.13, 0.43], [0.12, 0.08, 0.04]); });
    for (let i = 0; i < 5; i++) part(b.gloom, G.cube, dark, [-0.3 + i * 0.15, 0.3, 0.52], [0.035, 0.36, 0.02]).castShadow = false;
    head.add(b.sweat, b.tears, b.gloom, b.blush);
  }

  setMode(mode: Mode) {
    this.mode = mode; this.since = 0; this.face = 'normal'; this.lostShoe = false; this.pass = 1;
    if (mode.name === 'start' || mode.name === 'play') { this.me.fresh = true; this.me.root.rotation.set(0, 0, 0); const p = mode.name === 'start' ? V(seatX(1), 0, SEAT_Z) : this.standAt(); this.me.root.position.copy(p); this.seated = false; for (const f of this.figures.values()) f.root.visible = false; this.figures.forEach(f => { f.fresh = true; }); this.leaving.clear(); }
    requestAnimationFrame(() => this.measure()); this.measure();
  }

  /** ขบวนอื่นวิ่งสวนนอกหน้าต่าง */
  passBy() { this.pass = 0; }

  /** พื้นที่ว่างระหว่างป้ายบนกับปุ่มล่าง วัดจาก data-inset บนหน้าจอ */
  measure() {
    const w = this.w = Math.max(1, this.host.clientWidth), h = this.h = Math.max(1, this.host.clientHeight); let top = 0, bottom = h;
    document.querySelectorAll<HTMLElement>('[data-inset]').forEach(e => { const b = e.getBoundingClientRect(); if (!b.height) return; if (e.dataset.inset === 'top') top = Math.max(top, b.bottom); else bottom = Math.min(bottom, b.top); });
    if (bottom - top < 150) { const m = (top + bottom) / 2; top = m - 75; bottom = m + 75; }
    this.free = { top, height: bottom - top }; this.portrait = w / this.free.height < 1.25; this.r.setSize(w, h); this.fit();
  }

  private standAt() { return this.portrait ? V(-0.95, 0, 5) : V(-5.2, 0, 0.9); }

  private fit() {
    const n = this.mode.name, wide = n === 'play' || n === 'kicked', half = seatX(SEATS - 1) + 0.85, pts: THREE.Vector3[] = [];
    if (wide) { for (const x of [-half, half]) pts.push(V(x, 0, 0.8), V(x, 4.9, SEAT_Z)); if (this.portrait) pts.push(V(-1, -0.1, 5.3), V(1, -0.1, 5.3)); else pts.push(V(-6.3, 0, 1), V(-6.3, 5.1, 1)); pts.push(V(0, 5.9, 0)); }
    else { const x = n === 'start' ? 0.35 : 0; for (const s of [-2.35, 2.35]) pts.push(V(x + s, 0, 1.6), V(x + s, n === 'result' ? 6.1 : 5.1, 0)); }
    const cx = (Math.min(...pts.map(p => p.x)) + Math.max(...pts.map(p => p.x))) / 2, cam = this.cam, dir = V(0, wide && this.portrait ? 0.5 : 0.2, 1).normalize(), H = this.free.height;
    cam.clearViewOffset(); cam.aspect = this.w / H; cam.updateProjectionMatrix();
    // ขยับกล้องถอยจนทุกจุดอยู่ในกรอบ แล้วจัดให้อยู่กลาง
    let cy = 2.6; for (let d = 9; d < 80; d += 0.4) {
      let lo = 0, hi = 0, side = 0;
      for (let k = 0; k < 4; k++) { cam.position.set(cx, cy, 0.8).addScaledVector(dir, d); cam.lookAt(cx, cy, 0.8); cam.updateMatrixWorld(); lo = 9; hi = -9; side = 0; for (const p of pts) { const q = p.clone().project(cam); lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); side = Math.max(side, Math.abs(q.x)); } cy += (lo + hi) / 2 * d * Math.tan(cam.fov * Math.PI / 360); }
      if (side < 0.98 && hi - lo < 1.96) break;
    }
    cam.setViewOffset(this.w, H, 0, -this.free.top, this.w, this.h);
  }

  /** ตำแหน่งบนจอของจุดในฉาก (px) */
  project(p: THREE.Vector3) { const q = p.clone().project(this.cam); return { x: (q.x + 1) / 2 * this.w, y: (1 - q.y) / 2 * this.h }; }
  headOf(who: 'me' | 'visit') {
    const f = who === 'me' ? this.me : this.visitKey ? this.figures.get(this.visitKey) : undefined; if (!f) return null;
    const p = f.root.position; return this.project(V(p.x, p.y + f.headY() + 0.35, p.z));
  }
  seatPoint(i: number) { return this.project(V(seatX(i), 2.5, SEAT_Z)); }
  private visitKey: string | null = null;

  private figure(key: string, who: Character, from: THREE.Vector3) {
    let f = this.figures.get(key); if (!f) { f = new Figure(who, key.length * 1.3 + this.figures.size); this.figures.set(key, f); this.s.add(f.root); f.root.visible = false; }
    if (!f.root.visible) { f.root.visible = true; f.fresh = true; f.root.position.copy(from); }
    this.leaving.delete(key); return f;
  }

  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame); const dt = Math.min(0.05, (now - (this.last || now)) / 1000); this.last = now; this.t += dt; this.since += dt;
    this.onFrame?.(dt); this.draw(dt); this.r.render(this.s, this.cam);
  };

  private draw(dt: number) {
    const { mode, t } = this, game = 'game' in mode ? mode.game : null, used = new Set<string>(), front = V(0, 3.6, 10); this.visitKey = null;
    const meAt = this.me.root.position.clone().add(V(0, 3.6, 0)); let pose: Pose, showPole = false, offer: number | null = null, decoy: DecoyId | null = null;
    const riderPose = (i: number): Pose => ({ x: seatX(i), z: SEAT_Z, sit: true, speed: 16, look: front });
    const put = (key: string, who: Character, p: Pose, from: THREE.Vector3) => { used.add(key); this.figure(key, who, from).update(dt, t, p); };
    const panic = this.face === 'panic', awkward = this.face === 'awkward', touched = this.face === 'touched', stand = this.standAt();

    if (game) {
      const v = game.visit, kicked = mode.name === 'kicked', glare = kicked || awkward;
      game.seats.forEach((s, i) => {
        const from = V(seatX(i), 3.2, SEAT_Z);
        if (s.by === 'rider') put('r' + s.who, RIDERS[s.who], { ...riderPose(i), look: glare || (game.seat !== null && !game.asleep && i % 2 === 0) ? meAt : front, mood: glare ? 1 : 0, open: kicked ? 1 : 0, wave: kicked, phone: !glare && (i + s.who) % 2 === 1 }, from);
        else if (s.by === 'visitor') put('p' + s.who, PRIORITY[s.who], { ...riderPose(i), speed: 7, open: 0.4, mood: -0.4, look: touched ? meAt : front }, from);
      });
      if (v && game.seat !== null) {
        const key = (v.real ? 'p' : 'f') + v.who, dir = game.seat < SEATS / 2 ? 1 : -1; this.visitKey = key;
        put(key, (v.real ? PRIORITY : FAKES)[v.who], { x: seatX(game.seat) + dir * 1.5, z: 1.75, turn: -dir * 0.3, speed: 3.6, look: meAt, mood: v.real ? -0.8 : 0, open: v.real ? 0.5 : 0.1, lean: v.real ? 0.12 : 0 }, V(dir * 8, 0, 1.75));
      }
      if (game.offer) { offer = game.offer.seat; decoy = game.offer.decoy; }
      const sat = game.seat !== null; if (sat !== this.seated) { this.seated = sat; this.hop = 1; }
      const target = game.offer ? V(seatX(game.offer.seat), 2, 0) : front; showPole = true;
      pose = sat
        ? { x: seatX(game.seat!), z: SEAT_Z, sit: true, speed: 9, asleep: game.asleep, look: v ? this.figures.get(this.visitKey!)!.root.position.clone().add(V(0, 3.6, 0)) : front, open: panic ? 0.9 : 0, mood: panic ? -1 : awkward ? -0.9 : 0, shake: panic ? 1 : 0 }
        : { x: stand.x, z: stand.z, turn: this.portrait ? 0.25 : 0.5, speed: 7, pole: !awkward, look: awkward ? front : target, open: game.offer ? 0.6 : touched ? 0.3 : 0, mood: awkward ? -1 : touched ? -0.6 : 0, dizzy: awkward ? 0.5 : 0, hands: awkward ? [0, 2.4, 0.7] : undefined };
      if (this.pass < 0.8 && !kicked && !game.asleep) pose = { ...pose, open: 1, mood: -1, shake: 1 };
      if (kicked) { const k = this.since; pose = { x: this.me.root.position.x + 0.4, y: Math.sin(Math.min(1, k / 1.3) * Math.PI) * 3.2, z: 3.4, speed: 9, roll: -k * 9, open: 1, dizzy: 1, wave: true }; }
    } else if (mode.name === 'start') {
      [[0, 0], [2, 3]].forEach(([who, i], n) => put('r' + who, RIDERS[who], { ...riderPose(i), look: meAt, mood: 0.7, open: n ? 0.3 : 0 }, V(seatX(i), 0, SEAT_Z)));
      put('p0', PRIORITY[0], { x: seatX(1) + 1.75, z: 1.3, turn: -0.2, look: meAt, mood: 0.4, lean: 0.14, open: 0.2 }, V(seatX(1) + 1.75, 0, 1.3));
      const peek = t % 5 > 3.9; pose = { x: seatX(1), z: SEAT_Z, sit: true, asleep: !peek, open: 0.7, mood: -1, look: V(seatX(1) + 4, 4, 2) };
    } else {
      const id = (mode as { title: TitleId }).title, bad = id === 'kicked' || id === 'glue' || id === 'actor', at = V(0, 0, 0.9), sits = id === 'king' || id === 'actor' || id === 'glue';
      [0, 3].forEach((i, n) => put('r' + n, RIDERS[n], { ...riderPose(i), look: meAt, mood: bad ? 1 : -0.4, open: bad ? 0.1 : 0.6, wave: id === 'citizen' }, V(seatX(i), 0, SEAT_Z)));
      if (id === 'citizen') put('p0', PRIORITY[0], { ...riderPose(2), look: meAt, open: 0.6, mood: -0.5 }, V(seatX(2), 0, SEAT_Z));
      showPole = id === 'pole'; pose = { x: at.x, z: sits ? SEAT_Z : at.z, sit: sits, asleep: id === 'actor', wave: id === 'citizen', pole: id === 'pole', open: id === 'citizen' ? 0.8 : 0.1, mood: id === 'glue' ? -1 : 0 };
      if (id === 'kicked') pose = { x: 0, y: 0, z: 1.2, sit: true, dizzy: 1, open: 0.6, mood: -1, hands: [0, 3.2, 0.5] };
      if (this.since < dt * 1.5) { this.me.root.rotation.z = 0; this.me.root.position.set(pose.x, 0, pose.z); }
    }

    // คนที่หมดหน้าที่เดินออกข้างโบกี้
    for (const [key, f] of this.figures) if (f.root.visible && !used.has(key)) { if (!game) { f.root.visible = false; continue; } this.leaving.add(key); const dir = f.root.position.x < 0 ? -1 : 1; f.update(dt, t, { x: dir * 13, z: 1.6, turn: dir * 1.2, speed: 1.6 }); if (Math.abs(f.root.position.x) > 9.5) { f.root.visible = false; this.leaving.delete(key); } }

    this.hop = Math.max(0, this.hop - dt * 2.6); this.me.update(dt, t, { ...pose, y: (pose.y ?? 0) + Math.sin(this.hop * Math.PI) * 0.9 });
    this.shoe.visible = this.lostShoe; this.shoe.position.set(stand.x + 0.3, 0, stand.z - 0.3); if (this.me.shoe) this.me.shoe.visible = !this.lostShoe;
    this.pass = Math.min(1, this.pass + dt / 2); (this.passing.material as THREE.MeshBasicMaterial).map!.offset.x = -1 + this.pass * 2; this.passing.visible = this.pass < 1;
    const b = this.faceBits, asleep = !!pose.asleep; b.sweat.visible = panic || (asleep && !!game?.visit) || (mode.name === 'start' && !asleep); b.sweat.position.y = -((t * 1.6) % 1) * 0.3; b.tears.visible = touched; b.blush.visible = touched || awkward; b.gloom.visible = awkward || (mode.name === 'result' && (mode.title === 'glue' || mode.title === 'kicked'));
    const m = this.me.root.position; this.arrow.visible = mode.name === 'play'; this.arrow.position.set(m.x, m.y + this.me.headY() + 0.35 + Math.sin(t * 6) * 0.09, m.z); this.arrow.rotation.y = t * 2;
    this.tvBox.forEach(g => { g.visible = mode.name !== 'start'; }); this.pole.visible = showPole; const pp = mode.name === 'result' ? V(0.95, 6, 1.25) : V(stand.x + 0.98, 6, stand.z + 0.15); this.pole.position.copy(pp);
    this.glow.visible = offer !== null; if (offer !== null) { this.glow.position.x = seatX(offer); (this.glow.material as THREE.MeshBasicMaterial).opacity = 0.55 + Math.sin(t * 6) * 0.3; }
    for (const [id, g] of Object.entries(this.decoys)) { g.visible = decoy === id; if (g.visible) g.position.set(seatX(offer!), 0.78, -0.35); }

    // วิวนอกหน้าต่าง: วิ่งเข้าสถานี จอด แล้วออก
    const st = game?.station ?? 0, into = game ? game.time % STATION_TIME : 3; if (st !== this.view.station) this.paintView(st);
    const speed = game && !game.over ? Math.max(0, 1 - into / 1.8, 1 - (STATION_TIME - into) / 1.2) : 0; this.view.tex.offset.x += speed * dt * 0.9; if (speed === 0 && game) this.view.tex.offset.x += (Math.round(this.view.tex.offset.x * 4) / 4 - this.view.tex.offset.x) * 0.1;
    const joke = Math.floor(t / 5); if (joke !== this.tvJoke) { this.tvJoke = joke; this.tvs.forEach(p => write(p, TV_JOKES[(joke + p.i * 3) % TV_JOKES.length], ['#1746a2', '#6d35a8', '#0f7a6c'][(joke + p.i) % 3], '#fffaf0')); }
    this.straps.forEach((g, i) => { g.rotation.z = Math.sin(t * 3 + i * 0.4) * (0.05 + speed * 0.28); });
  }

  private paintView(station: number) {
    const { ctx: c, tex } = this.view, W = 2048, H = 384; this.view.station = station; const sky = ['#bfe3f2', '#cdeae0', '#f6d9e6', '#ffe3bd', '#d8d3f5', '#f7cdb4'][station];
    c.fillStyle = sky; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff99'; for (let i = 0; i < 26; i++) { const x = i * 79, h = 90 + (i * 61) % 150; c.fillRect(x, H - 60 - h, 60, h); } c.fillStyle = '#8d7bb0'; c.fillRect(0, H - 64, W, 64); c.fillStyle = GOLD; c.fillRect(0, H - 64, W, 10);
    for (let i = 0; i < 4; i++) { const x = i * 512 + 256; c.fillStyle = DEEP; c.fillRect(x - 215, 95, 430, 110); c.fillStyle = GOLD; c.fillRect(x - 215, 205, 430, 12); c.fillStyle = '#fffaf0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 62px Kanit'; c.fillText(STATIONS[station].name, x, 152, 400); }
    tex.needsUpdate = true;
  }

  dispose() {
    cancelAnimationFrame(this.raf); this.ro.disconnect(); this.s.traverse(o => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); this.view.tex.dispose(); this.r.dispose(); this.r.domElement.remove();
  }
}
