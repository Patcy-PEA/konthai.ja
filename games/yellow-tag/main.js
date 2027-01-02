import * as THREE from 'three';
import { createGame, slotPos, COL, ROW, GREEDY, NEEDY, NIGHTS, PRACTICE, PERFECT, MAX_POINTS, BELL, BULLY, PRICEY, PRICEY_STOCK, TRICK, SCOLD, DARK, DOG, PROMO, SAVE_POINTS, TITLES, titleFor } from './rules.js';
import { Person, food, eyeMat, CAT_COATS, catPaws, goldRing, makeCat, makeDog, makeHand, makeStore, mat, priceGun, yellowTag } from './models.js';
import { drawCard } from './card.js';
import * as A from './audio.js';
import * as L from './lines.js';
import * as Album from './album.js';

const $ = id => document.getElementById(id);
// สุ่มแบบสับไพ่: ใช้ครบทุกคำก่อนถึงวนใหม่ และไม่ออกซ้ำติดกัน
const decks = new WeakMap();
function pick(a) {
  const d = decks.get(a) ?? { left: [], last: null }; decks.set(a, d);
  if (!d.left.length) { d.left = [...a].sort(() => Math.random() - 0.5); if (d.left.length > 1 && d.left.at(-1) === d.last) d.left.reverse(); }
  return (d.last = d.left.pop());
}
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('yellowtag2:' + k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('yellowtag2:' + k, JSON.stringify(v)); } catch { /* โหมดส่วนตัวบางเครื่องเขียนไม่ได้ */ } } };
const PULL = 80; // ต้องลากไกลกี่พิกเซลถึงนับว่าเตะออก
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
await Promise.all(['500', '800'].map(w => document.fonts.load(`${w} 40px Kanit`, 'กA1')));

/* ---------- ฉาก ---------- */
const canvas = $('view'), fx = $('fx');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene(); scene.background = null;
const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
const sky = new THREE.HemisphereLight('#fff6e6', '#8a6f66', 1.9); scene.add(sky);
const sun = new THREE.DirectionalLight('#fff6e0', 2.4); sun.position.set(-3, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 22 }); scene.add(sun);

scene.background = new THREE.Color('#241a2e'); const shop = makeStore(); scene.add(shop);

const DRAWX = { auntie: -1.68, uncle: 0, boss: 1.68, creator: -0.86, gossip: 0.86, vendor: -3.05 };
const people = Object.fromEntries(GREEDY.map(d => { const p = new Person(d.id, DRAWX[d.id], d.back ? -2.75 : -1.6, d.back ? 0.62 : 0); scene.add(p.root); return [d.id, p]; }));
const guests = Object.fromEntries([...NEEDY, 'fake'].map(id => { const p = new Person(id, 9, -1.2, -0.1); p.root.scale.setScalar(0.85); p.root.visible = false; scene.add(p.root); return [id, p]; }));
// ป้ามหาภัย: เดินมาจากข้างแผง โดนดึงแล้วกระเด็นออกไป
const villain = id => { const p = new Person(id, 9, 0, -0.4); p.root.scale.setScalar(1.02); p.root.visible = false; scene.add(p.root); return p; };
const auntie = villain('bully'), lung = villain('lung'); let bully = auntie; // ตัวร้ายของคืนนี้
const helper = new Person('guard', 9, 0, -0.4); helper.root.scale.setScalar(0.9); helper.root.visible = false; scene.add(helper.root);
let thug = null, cop = null; const thugAt = new THREE.Vector3(), tug = { id: null, x: 0, y: 0, dx: 0, dy: 0 };
// กรอบชมพูบนโต๊ะ บอกแถวที่ถ้าของรอด คนจำเป็นจะได้
const zone = new THREE.Group(), zoneMat = new THREE.MeshBasicMaterial({ color: '#ff4f93' }); zone.visible = false; scene.add(zone);
[[0, -0.86, 2.14, 0.1], [0, 4.74, 2.14, 0.1], [-1.02, 1.94, 0.1, 5.6], [1.02, 1.94, 0.1, 5.6]].forEach(([x, z, w, d]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), zoneMat); b.position.set(x, 0.03, z); zone.add(b); });
const catPool = CAT_COATS.map(coat => { const c = makeCat(coat); c.visible = false; scene.add(c); c.paws = catPaws(coat); c.paws.visible = false; c.add(c.paws); return c; });
const cats = [catPool[0], catPool[1]]; let catNext = 0; // cats[n] = ตัวที่กำลังแวะมาในคิว n
// แมวเดินข้ามแผง หันหน้าไปทางที่เดิน
function walk(cat, from, to, z, done) { cat.walk = { t: 0, from, to, done }; cat.position.set(from, 0.43, z); cat.rotation.set(0, to > from ? Math.PI : 0, 0); cat.legs.forEach(l => { l.visible = true; }); }
const sit = cat => { cat.walk = null; cat.rotation.set(0, 0, 0); cat.legs.forEach(l => { l.visible = false; }); };
let quipAt = -9; const quip = kind => { if (clock - quipAt < 15) return; quipAt = clock; A.say(pick(L.VOICE[kind]), 1.2, 1.3); }; // เว้นช่วง ไม่พูดตัดกันเอง
const DOGAT = new THREE.Vector3(), dogs = [0, 1, 2].map(n => { const d = makeDog(n); d.visible = false; d.k = 0; scene.add(d); return d; }); let pointing = 0;
// หมาเซเว่น 3 ตัว (ประดับ ไม่รับนิ้ว): สองตัวเดินแถวหน้าประตูแล้วแวะเล่นกับป้า อีกตัวมาป้วนเปี้ยนแถวโต๊ะ
const pals = [0, 1, 2].map(n => { const d = makeDog(n); d.traverse(o => { o.castShadow = false; }); d.phase = n * 2.3; d.hop = false; scene.add(d); return d; });
const walkRay = new THREE.Raycaster(), at2 = new THREE.Vector2();
function wag(d, t, moving, size) {
  d.legs.forEach((l, i) => { l.rotation.z = moving ? Math.sin(t * 10 + (i === 1 || i === 2 ? Math.PI : 0)) * 0.55 : 0; });
  d.head.rotation.z = moving ? Math.sin(t * 3 + d.phase) * 0.1 : -0.25 + Math.sin(t * 11 + d.phase) * 0.12; d.tail.rotation.x = Math.sin(t * 20 + d.phase) * 0.9; d.tongue.scale.y = 0.14 + Math.sin(t * 12) * 0.04;
  if (moving) d.position.y += Math.abs(Math.sin(t * 10 + d.phase)) * 0.09 * size;
}
// ไป-กลับหนึ่งรอบ หยุดกระดิกหางที่ปลายทาง
const lap = (t, sec) => { const c = (t % sec) / sec, leg = c < 0.5 ? c * 2 : (1 - c) * 2, k = THREE.MathUtils.clamp((leg - 0.15) / 0.7, 0, 1); return { k, moving: k > 0 && k < 1, dir: c < 0.5 ? 1 : -1 }; };
let yipAt = 0;
function stroll(t) {
  const on = !night.practice && !clip, tall = W < H; pals.forEach(d => { d.visible = on; }); if (!on) return;
  [0, 1].forEach(n => {
    const d = pals[n], side = n ? 1 : -1, m = lap(t + n * 3.7, 8 + n * 1.5), size = tall ? 1.05 : 1.3;
    const x = side * (tall ? 2.9 - 2.3 * m.k : 5.2 - 2.6 * m.k); d.position.set(x, tall ? 2.3 : -0.3, tall ? -4.95 : -3.6 - n); d.scale.set(-side * m.dir, 1, 1).multiplyScalar(size);
    wag(d, t, m.moving, size);
    // ถึงตัวป้า: กระโดดเล่น ป้าทักทุกรอบ
    const play = m.k === 1; if (play) d.position.y += Math.abs(Math.sin(t * 7)) * 0.5;
    if (play && !d.hop && !paused && t - yipAt > 9) { yipAt = t; A.sfx.yip(); }
    if (play && !d.hop && playing && !paused && g.greedy.every(p => p.phase === 'idle')) { pop('say', 'โฮ่ง ♥', () => v.copy(d.position).add(new THREE.Vector3(0, 2, 0)).clone(), { life: 1.2, rise: 14 }); if (Math.random() < 0.35) talk(n ? 'gossip' : 'creator', n ? 'น้องหมาาา มานี่มา~' : 'อย่ากินหมูป้านะลูก'); }
    d.hop = play;
  });
  // ตัวที่สาม: แนวนอนเดินพื้นฝั่งซ้าย แนวตั้งเดินริมล่างจอ (วางตามตำแหน่งบนจอ จะได้ไม่จมโต๊ะ)
  const d = pals[2], m = lap(t, 10), wide = !tall, x = wide ? -0.9 + 0.36 * m.k : -0.55 + 0.9 * m.k, high = Math.min(150, Math.min(W, H) * 0.17), dist = 6;
  walkRay.setFromCamera(at2.set(x, -1 + 2 * ((wide ? H * 0.17 : Math.max(20, H * 0.03)) / H)), cam);
  const size = high / H * 2 * dist * Math.tan(cam.fov * Math.PI / 360) / 1.7; d.scale.set(m.dir, 1, 1).multiplyScalar(size); walkRay.ray.at(dist, d.position); wag(d, t, m.moving, size);
}
// ประตูอัตโนมัติเปิดปิดเองเป็นระยะ
let doorIn = 6;
function door(dt) {
  if (calm || clip || paused || (doorIn -= dt) > 0) return; doorIn = 8 + Math.random() * 8; doorOpen = 1; pop('say', 'ติ๊งต่อง~', () => v.set(0, 4.3, -6).clone(), { life: 1.2, rise: 10 });
  setTimeout(() => { if (!clip && !g.greedy.some(p => p.phase === 'door')) doorOpen = 0; }, 1800);
}
// การ์ด "ห้ามแปะแมว": โชว์แมวจริงในตะกร้า ขยับหัว หาง และหายใจ
let catDemo = null;
function makeCatDemo() {
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(340, 220, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(30, 34 / 22, 0.1, 40); c.position.set(0, 5.2, 7.2); c.lookAt(0, 0.1, 0.5);
  const light = new THREE.DirectionalLight('#fff6e0', 2.4); light.position.set(-3, 9, 6); s.add(new THREE.HemisphereLight('#fff6e6', '#8a6f66', 1.9), light);
  // สามสีนอนในตะกร้า อีกสีเดินไปมาข้างหน้า
  const naps = ['bread', 'cake', 'pie'].map((k, i) => { const basket = food(k), cat = makeCat(CAT_COATS[i]); basket.position.x = cat.position.x = (i - 1) * 1.9; cat.position.y = 0.25; cat.scale.setScalar(0.92); sit(cat); s.add(basket, cat); return cat; });
  const walker = makeCat(CAT_COATS[3]); sit(walker); walker.legs.forEach(l => { l.visible = true; }); s.add(walker);
  r.domElement.setAttribute('aria-label', 'แมวหลายสี นอนในตะกร้าและเดินไปมา'); r.domElement.setAttribute('role', 'img');
  return { el: r.domElement, draw(t) {
    const k = calm ? 0 : 1;
    naps.forEach((cat, i) => { cat.head.rotation.z = Math.sin(t * 1.8 + i * 2) * 0.18 * k; cat.head.rotation.y = Math.sin(t * 0.9 + i) * 0.35 * k; cat.tail.rotation.x = 1.57 + Math.sin(t * 4 + i) * 0.35 * k; cat.scale.y = 0.92 + Math.sin(t * 2.6 + i) * 0.04 * k; });
    const a = t * 0.9 * k, right = Math.cos(a) > 0; walker.position.set(Math.sin(a) * 1.75, 0.3 + Math.abs(Math.sin(t * 9)) * 0.05 * k, 2); walker.rotation.y = right ? Math.PI : 0;
    walker.legs.forEach((l, i) => { l.rotation.z = Math.sin(t * 9 + (i === 1 || i === 2 ? Math.PI : 0)) * 0.6 * k; }); walker.tail.rotation.x = 1.57 + Math.sin(t * 5) * 0.2 * k;
    r.render(s, c);
  } };
}
const padMat = new THREE.MeshBasicMaterial({ color: '#ffd60a' });
const slots = Array.from({ length: 9 }, (_, i) => {
  const { x, z } = slotPos(i), root = new THREE.Group(); root.position.set(x, 0, z); scene.add(root);
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.03, 36), padMat); pad.position.y = 0.012; pad.scale.z = 0.78; pad.visible = false; root.add(pad);
  return { root, pad, item: null };
});
function putFood(i, kind, drop) {
  const s = slots[i]; if (s.item) s.root.remove(s.item);
  s.item = food(kind); s.item.scale.setScalar(0.94); if (PRICEY.includes(kind)) s.item.add(goldRing()); s.root.add(s.item); if (drop) tween(0.32, k => { s.root.position.y = (1 - k) ** 2 * 1.6; s.root.scale.setScalar(0.6 + 0.4 * k); });
}
// ปืนยิงป้าย มือเปล่า แขนเสื้อยูนิฟอร์ม
const glove = new THREE.Group(), gun = priceGun(), gloveHand = makeHand('#d9a27a'), sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 1, 16), mat('#d9a27a')), cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.32, 1, 16), mat('#2a9d8f')), stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.22, 16), mat('#ffd60a'));
let sticker = null; gun.rotation.set(0.12, 0.28, 0); gloveHand.scale.setScalar(1.15); gloveHand.rotation.set(0.5, Math.PI + 0.3, 0.9, 'YXZ'); gloveHand.position.set(0.5, 0.05, 1.5);
[sleeve, cuff, stripe].forEach(m => { m.castShadow = true; scene.add(m); }); glove.add(gloveHand, gun); glove.position.set(2.4, 1.3, 4.4); scene.add(glove);
function loadTag() { if (sticker) glove.remove(sticker); sticker = yellowTag(g.tag); sticker.position.set(0, 0.02, 0); sticker.rotation.set(0.2, -0.1, 0); glove.add(sticker); tween(0.16, k => sticker.scale.setScalar(0.4 + 0.6 * k)); $('tagNow').textContent = `${g.tag.off}% ×${g.tag.mult}`; $('tagNext').textContent = `${g.next.off}%`; $('tagNow').parentElement.dataset.off = g.tag.off; }

/* ---------- กล้อง ---------- */
const eye = new THREE.Vector3(), aim = new THREE.Vector3(); let intro = true, paused = false, shake = 0, lurch = 0, W = 1, H = 1;
function resize() {
  W = innerWidth; H = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W, H, false);
  const a = cam.aspect = W / H, tall = THREE.MathUtils.clamp((1.15 - a) / 0.6, 0, 1);
  eye.set(0, 7.6 + tall * 1.9, 10.4 + tall * 0.5); aim.set(0, 0.75 + tall * 0.45, 0.35 - tall * 0.35);
  const d = eye.distanceTo(aim), need = 2 * Math.atan(4.05 / d / a) * 180 / Math.PI; shop.step.visible = W < H; cam.fov = Math.max(40, need); cam.updateProjectionMatrix(); viewShift();
}
// หน้าแรกบนจอแนวตั้งที่กว้าง เลื่อนฉากลง ให้ชื่อเกมอยู่เหนือหัวป้าๆ
function viewShift() { if (intro && W <= H && W >= 600) cam.setViewOffset(W, H, 0, -H * 0.17, W, H); else cam.clearViewOffset(); }
addEventListener('resize', resize); resize();
function hangBell() { $('bell').style.setProperty('--bx', W < H ? '50%' : project(new THREE.Vector3(4.0, 3, -6))[0] + 'px'); }
const DOOR = new THREE.Vector3(0, 0, -6.4); // ป้าโดนเตะปลิวไปที่ประตูร้าน
// หมาโผล่ k = โผล่มาแค่ไหน แว้บ 0 กับ 2 โผล่ข้างแผงคนละฝั่ง แว้บ 1 อยู่หน้าประตู
let dogSide = -1; const DOGZ = 1.5;
function placeDog(d, n) {
  const tall = W < H, k = d.k; if (n === 1) { tall ? d.position.set(2.25, 2.3 - (1 - k) * 2.6, -5.5) : d.position.set((g.needy?.side === 1 ? 5.6 : 3.9) * (0.35 + 0.65 * k), -0.35, -4.6); d.scale.set(tall ? -1 : 1, 1, 1).multiplyScalar(tall ? 1.05 : 1.25); return; }
  const s = n ? -dogSide : dogSide, x0 = project(v.set(0, 0.5, DOGZ))[0], half = Math.min(4.7, W / 2 / (project(v.set(1, 0.5, DOGZ))[0] - x0)); d.position.set(s * (half + 0.15 + (1 - k) * 2.2), -0.1, DOGZ); d.scale.set(-s, 1, 1).multiplyScalar(1.35);
}
const v = new THREE.Vector3(), project = p => { v.copy(p).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
addEventListener('resize', () => { bellDue = 2; }); let bellDue = 2;

/* ---------- ของลอยบนจอ ---------- */
const tweens = []; const tween = (dur, fn, done) => { tweens.push({ t: 0, dur, fn, done }); };
const pops = new Set();
function pop(cls, text, at, { life = 1, rise = 40, dx = 0 } = {}) {
  const el = document.createElement('div'); el.className = cls; el.textContent = text; fx.append(el);
  const o = { el, at: typeof at === 'function' ? at : () => at, t: 0, life, rise, dx, w: el.offsetWidth }; pops.add(o); return o;
}
const saying = new Map(), headTop = new THREE.Vector3();
const over = (p, up = 0.75) => () => { p.headPos(headTop); headTop.y += up; return headTop; };
const lines = () => bully === lung ? L.LUNG : L.BULLY;
function talk(id, text, mad) {
  const p = people[id] ?? guests[id] ?? bully, old = saying.get(id); if (old) { old.el.remove(); pops.delete(old); }
  saying.set(id, pop('say' + (mad ? ' mad' : ''), text, over(p, guests[id] ? -0.95 : 0.55 + (id.length % 3) * 0.32), { life: 1.5, rise: 8 })); A.babble(id, Math.min(6, 2 + text.length / 6 | 0));
}
function big(text, bad) { const b = $('big'); b.textContent = text; b.className = ''; void b.offsetWidth; b.className = 'on' + (bad ? ' bad' : ''); }
function coach(text, sec = 3.6) { if (text && night.practice) return;  $('coach').textContent = text; $('coach').hidden = !text; clearTimeout(coach.t); if (text && sec) coach.t = setTimeout(() => { $('coach').hidden = true; }, sec * 1000); }
const ring = document.createElement('div'); ring.className = 'ring'; ring.hidden = true; fx.append(ring);
const count = document.createElement('div'); count.className = 'count'; count.hidden = true; fx.append(count);
// เล่นด้วยนิ้ว: ยกวงแหวนลอยเหนือนิ้ว ไม่งั้นมือบังช่วงเขียว ชิดขอบบนเมื่อไหร่เลี่ยงไปข้างๆ แทน
let finger = false;
function gauge() {
  const [x, y] = project(glove.position); if (!finger) return [x, y, 86];
  const top = Math.max(150, y - 132), side = y - top < 110 ? (x < W / 2 ? 118 : -118) : 0;
  return [THREE.MathUtils.clamp(x + side, 64, W - 64), top, 74];
}
const pin = document.createElement('div'); pin.className = 'need-pin'; pin.hidden = true; pin.innerHTML = '<b>♥ จำเป็น</b><small>ล่อป้าก่อน แล้วแปะ</small><u><i></i></u>'; fx.append(pin);
const alarms = slots.map(() => { const e = document.createElement('div'); e.className = 'alarm'; e.innerHTML = '<i>🖐️</i><b>ตี!</b>'; e.hidden = true; fx.append(e); return e; });

/* ---------- เริ่มและจบเกม ---------- */
let g, playing = false, freeze = 0, guest = null, shots = {}, wants = {}, lastTick = 0, taught = store.get('taught', false), hot = 0, bright = 1, doorOpen = 0, recoil = 0;
// เดิมมี 7 คืน กะไม่รู้จบเป็นลำดับ 8 ตอนนี้เลื่อนเป็น 9 คนที่เคยปลดแล้วยังเล่นได้
if (store.get('nights', 8) < NIGHTS.length) { if (store.get('unlocked', 1) === 8) store.set('unlocked', 9); store.set('nights', NIGHTS.length); }
let unlocked = Math.min(NIGHTS.length, store.get('unlocked', 1)), night = NIGHTS[Math.min(unlocked, store.get('night', 1)) - 1], won = false;
const nightLabel = x => x.endless ? x.name : `คืนที่ ${x.n}`;
const LOCK = '<svg viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0 1 10 0v3h2v11H5V10zm2.500 0h5V7a2.500 2.500 0 0 0-5 0z"/></svg>';
function pickNight(n) {
  night = NIGHTS[n - 1]; store.set('night', n); const far = store.get('longest', 0);
  $('goal').innerHTML = night.endless ? `แปะติดได้เวลาเพิ่ม <b>${night.gain}</b> วิ เล่นจนหมดเวลา<br>${far ? `นานสุด <b>${far.toFixed(1)}</b> วิ` : 'ยังไม่เคยลอง'}` : `ใน <b>${night.time}</b> วิ แปะไม่โดนฉก <b>${night.goal}</b> ชิ้น<br>และทำคะแนน <b>${night.scoreGoal.toLocaleString('en-US')}</b>`;
  if (!night.endless && !night.scoreGoal) $('goal').innerHTML = `ใน <b>${night.time}</b> วิ แปะติดให้ครบ <b>${night.goal}</b> ชิ้น`;
  $('goal').insertAdjacentHTML('afterbegin', `<strong>${night.endless ? '' : `คืนที่ ${n} `}${night.name}</strong>`);
  $('nights').innerHTML = NIGHTS.map(x => { const lock = x.n > unlocked, done = x.n < unlocked, now = x.n === n; return `<button data-n="${x.n}" class="${[lock && 'lock', done && 'done', now && 'now'].filter(Boolean).join(' ')}" ${lock ? 'disabled' : ''} ${now ? 'aria-current="step"' : ''} aria-label="${nightLabel(x)}${lock ? ' ยังล็อก' : done ? ' ผ่านแล้ว' : ''}"><b>${x.endless ? '∞' : x.n}</b><i aria-hidden="true">${lock ? LOCK : done ? '✓' : ''}</i></button>`; }).join('');
  $('passText').textContent = night.endless ? `เริ่มที่ ${night.time} วิ แปะติดชิ้นละ +${night.gain} วิ เล่นจนหมดเวลาหรือโดนคว้ามือครบ 3 ที` : `ใน ${night.time} วิ แปะติด ${night.goal} ชิ้น${night.scoreGoal ? ` และได้ ${night.scoreGoal.toLocaleString('en-US')} คะแนน` : ''}`;
  $('nightRule').querySelector('b').textContent = `${nightLabel(night)}${night.endless ? '' : ': ' + night.name}`; $('nightRule').querySelector('span').textContent = night.tip;
}
const goNight = n => { pickNight(n); newGame(); shop.sign.visible = false; $('nights').querySelector('.now').focus({ preventScroll: true }); };
$('nights').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) goNight(+b.dataset.n); };
function newGame() {
  document.body.classList.remove('rush', 'promo');
  g = createGame({ night }); g.slots.forEach(s => putFood(s.i, s.food)); shots = {}; wants = {}; freeze = 0; lastTick = 0; catPool.forEach(c => { c.visible = c.paws.visible = false; sit(c); }); thug = null; cop = null; auntie.root.visible = lung.root.visible = helper.root.visible = false; bully = night.bully?.who === 'lung' ? lung : auntie; $('bully').setAttribute('aria-label', night.bully?.hits ? 'ตีไล่มนุษย์ลุง แตะรัวๆ' : 'เตะป้ามหาภัยออก กดจุดเหลืองค้างแล้วลาก'); tug.id = null; dogs.forEach(d => { d.visible = false; d.k = 0; }); pointing = 0; $('scratch').hidden = true; hot = 0; bright = 1; guest = null; Object.values(guests).forEach(p => { p.root.visible = false; });
  document.body.classList.toggle('soft', !!night.soft);
  $('savedMax').textContent = night.endless ? '' : '/' + night.goal; $('scoreMax').textContent = night.endless ? '' : '/' + night.scoreGoal.toLocaleString('en-US'); loadTag();
}
function startShift() {
  A.unlock(); newGame(); playing = true; paused = false; intro = false; viewShift(); shop.sign.visible = W >= H; document.body.classList.add('playing'); $('start').hidden = $('end').hidden = true; $('hud').hidden = $('bell').hidden = false; A.playMusic(true);
  if (night.practice) { tut = { step: 'lure', n: 0, note: '', until: 0 }; $('hud').hidden = $('bell').hidden = true; $('ghost').hidden = false; coach(''); return; }
  if (night.n !== 1) { big(night.endless ? night.name : `คืนที่ ${night.n}: ${night.name}`); $('ghost').hidden = true; return; }
  coach('กดค้าง → รอเขียว → ลากไปปล่อยอีกชิ้น', 4); $('ghost').hidden = taught;
}

/* ---------- การ์ดก่อนเข้าคืน ---------- */
// ของใหม่ของแต่ละคืน: [รูป, ทำอะไร, แล้วเกิดอะไร]
const STEPS = {
  1: [['👆', 'กดค้างที่ของ', 'ป้ายื่นมือมาหา'], ['🟢', 'วงเป็นสีเขียว ลากหนี', 'ป้าตามไม่ทัน'], ['🏷️', 'ปล่อยที่อีกชิ้น', 'ป้ายติด!']],
  2: [['💸', 'ป้ายลดเยอะ', 'คะแนนคูณเยอะ'], ['👵👵', 'ล่อให้หลายคนยื่นมือ', 'แล้วค่อยลากหนี'], ['💰', 'หลอกได้หลายคน', 'คะแนนพุ่ง!']],
  3: [['🐈', 'แมวมานอนในตะกร้า', 'ตะกร้านั้นห้ามยุ่ง'], ['🚫', 'อย่าปล่อยป้ายใส่แมว', 'แปะชิ้นอื่นแทน'], ['🐾', 'เผลอแปะ โดนข่วน', 'หัก 500']],
  4: [['👟', 'ป้ามหาภัยมาชกของ', 'ลากจุดเหลืองเหวี่ยงออก'], ['✋', 'มนุษย์ลุงลากไม่ออก', 'แตะตีรัวๆ 3 ที'], ['🔥', 'ป้าบุก! คะแนน ×5', 'ป้าไว เขียวปุ๊บชิ่ง']],
  5: [['👵', 'หลอกสะสมครบ 8 คน', 'กระดิ่งจะสว่าง'], ['🔔', 'กดกระดิ่ง', 'ป้าหันหลังหมด'], ['🏷️', 'แปะรัวๆ', 'ไม่มีใครฉก']],
  6: [['💗', 'คนจำเป็นมายืนข้างโต๊ะ', 'มีกรอบชมพู'], ['👵', 'ล่อป้าไปแถวอื่น', 'ให้แถวชมพูว่าง'], ['🎁', 'แปะในกรอบชมพู', '+1,500']],
  7: [['📣', 'PROMOTION!', 'ป้ายขึ้นทั้งแผง'], ['🖐️', 'ป้ารุมฉกทีละมือ', 'ตบมือให้ทัน'], ['👋', 'ตบรัวๆ', '+200 ต่อมือ']],
  8: [['🔥', 'มาครบแก๊ง', 'แมว ป้าชก โปร'], ['🌀', 'หัวมีโรลม้วนผม', 'คือตัวปลอม'], ['✋', 'อย่าแปะให้ตัวปลอม', 'โดนหัก']],
};
let step = 0;
function showSteps(all) {
  const list = STEPS[night.n] ?? [], box = $('briefSteps'); $('briefTip').hidden = !!list.length; box.hidden = !list.length; step = all ? list.length : Math.min(1, list.length);
  box.replaceChildren(...list.map(([icon, what, then], i) => { const li = document.createElement('li'); li.className = i < step ? 'on' : ''; li.innerHTML = `<i aria-hidden="true">${icon}</i><b>${what}</b><span>${then}</span>`; return li; }));
  stepButton();
}
function stepButton() { const n = STEPS[night.n]?.length ?? 0; $('briefGo').textContent = step < n ? `ต่อไป ${step}/${n}` : 'ลุย!'; }
function nextStep() { const li = $('briefSteps').children[step]; if (!li) return false; li.className = 'on'; li.scrollIntoView({ block: 'nearest' }); step++; A.sfx.stick(); stepButton(); return true; }
function showBrief(done) {
  $('start').hidden = $('end').hidden = $('tut').hidden = true; document.body.classList.add('reading');
  $('briefDone').hidden = !done; if (night.icon === '🐈') { catDemo ??= makeCatDemo(); $('briefIcon').replaceChildren(catDemo.el); } else $('briefIcon').textContent = night.icon; $('briefIcon').classList.toggle('demo', night.icon === '🐈'); $('briefIcon').setAttribute('aria-hidden', night.icon !== '🐈'); $('briefName').textContent = `${night.endless ? '' : `คืนที่ ${night.n}: `}${night.name}`; $('briefTip').textContent = night.tip;
  $('briefGoal').textContent = night.endless ? 'เล่นได้จนหมดเวลา' : `เป้า: แปะติด ${night.goal} ชิ้น${night.scoreGoal ? ` · ${night.scoreGoal.toLocaleString('en-US')} คะแนน` : ''}`;
  showSteps(!done && store.get('seen', []).includes(night.n));
  $('brief').hidden = false; $('briefGo').focus({ preventScroll: true });
}
const closeBrief = () => { $('brief').hidden = true; document.body.classList.remove('reading'); };
$('briefGo').onclick = () => { A.unlock(); if (nextStep()) return; store.set('seen', [...new Set([...store.get('seen', []), night.n])]); closeBrief(); startShift(); };
$('briefBack').onclick = () => { closeBrief(); quit(); };

/* ---------- รอบสอนเล่น ---------- */
let tut = null;
function startPractice() { night = PRACTICE; startShift(); }
function endPractice(done) {
  tut = null; store.set('tutorDone', true); taught = true; store.set('taught', true); playing = false; A.silence(); $('tut').hidden = $('ghost').hidden = true; document.body.classList.remove('playing', 'newbie');
  if (done) store.set('seen', [...new Set([...store.get('seen', []), 1])]); pickNight(done ? 1 : Math.min(unlocked, store.get('night', 1))); newGame(); showBrief(false); $('briefDone').hidden = !done;
}
$('skipTut').onclick = () => endPractice(false);
const praise = (text, sec = 1.6) => { tut.note = text; tut.until = clock + sec; };
function tutorEvent(e) {
  if (!tut) return;
  if (e.type === 'stick') {
    if (tut.step === 'lure') {
      if (!e.fooled.length || e.miss) return praise(e.miss === 'late' ? 'ช้าไปนิด! ลากตอนวงเป็นสีเขียว' : 'ยังไม่ติด! กดค้างจนวงเขียวก่อน');
      if (++tut.n >= 2) { tut.step = 'slap'; g.forceThief = true; praise('เก่งมาก! ต่อไป… ป้าจะฉกคืน'); } else praise('หลอกติดแล้ว! เอาอีกที');
    }
  } else if (e.type === 'slap' && tut.step === 'slap') { tut.step = 'free'; tut.n = 0; g.forceThief = false; praise('ตีโดน! ได้ของคืน'); }
  else if (e.type === 'stolen' && tut.step === 'slap') praise('ช้าไป ไม่เป็นไร ลองใหม่');
  else if (e.type === 'saved' && tut.step === 'free' && ++tut.n >= 3) tut.doneAt = clock + 1;
}
// เส้นโยงบนโต๊ะ: ① กดค้างตรงนี้ → ② ลากมาปล่อยตรงนี้ / ตอนโดนฉกชี้ให้ตบ
function drawLink(tug) {
  const box = $('link'), on = tut && playing && !paused && tut.step !== 'free'; box.toggleAttribute('hidden', !on); if (!on) return;
  const at = i => project(slotTop(i, 0.3)), [ax, ay] = at(tug ? tug.i : g.holding && g.hover === 5 ? 5 : 3), [bx, by] = at(5);
  box.classList.toggle('tap', !!tug); box.classList.toggle('go', g.holding && [0, 1].includes(g.timing()) && g.greedy.some(p => p.phase === 'hooked'));
  $('linkA').setAttribute('transform', `translate(${ax},${ay})`); $('linkB').setAttribute('transform', `translate(${bx},${by})`); $('linkA').firstElementChild.nextElementSibling.textContent = tug ? '✋' : '1';
  $('linkLine').setAttribute('d', `M${ax} ${ay} Q${(ax + bx) / 2} ${Math.min(ay, by) - 90} ${bx} ${by - 30}`); $('linkWord').textContent = tug ? 'แตะตบ!' : g.holding ? 'ลากมาปล่อย' : 'กดค้าง';
  $('linkWord').setAttribute('x', tug || !g.holding ? ax : bx); $('linkWord').setAttribute('y', (tug || !g.holding ? ay : by) + 58);
}
function tutorDraw() {
  $('tut').hidden = !tut || !playing || paused; if (!tut) return drawLink();
  if (tut.doneAt && clock >= tut.doneAt) return endPractice(true);
  const tugging = g.slots.some(s => s.state === 'tug'), t = g.timing(), stuck = g.greedy.some(p => p.phase === 'hooked');
  let head, sub;
  if (tugging) [head, sub] = ['🖐️ ตีมือเลย!', 'แตะที่ของที่โดนฉก'];
  else if (g.holding && !stuck) [head, sub] = ['ค้างไว้…', 'รอป้ายื่นมือมา'];
  else if (g.holding && (t === 0 || t === 1)) [head, sub] = ['เขียวแล้ว! ลากเลย', 'ลากไปอีกชิ้น แล้วปล่อย'];
  else if (g.holding) [head, sub] = ['รอสีเขียว…', 'อย่าเพิ่งปล่อยนิ้ว'];
  else if (tut.step === 'free') [head, sub] = ['ลองเองเลย!', `แปะให้ติดอีก ${Math.max(0, 3 - tut.n)} ชิ้น`];
  else [head, sub] = ['👆 กดค้างที่ของ', 'ไม่จับเวลา ไม่หักคะแนน'];
  if (!g.holding && !tugging && clock < tut.until) head = tut.note;
  if ($('tutHead').textContent !== head) $('tutHead').textContent = head; if ($('tutSub').textContent !== sub) $('tutSub').textContent = sub;
  drawLink(g.slots.find(s => s.state === 'tug'));
  $('tutStep').textContent = `สอนเล่น ${{ lure: 1, slap: 2, free: 3 }[tut.step]}/3`;
  $('ghost').hidden = true;
}

/* ---------- คลิปเปิดเกม ---------- */
const hook = (p, i) => Object.assign(p, { phase: 'hooked', target: i });
// ตัวจับเวลาในฉาก: ข้ามฉากแล้วของเก่าต้องไม่เด้งตามมา
const later = (ms, fn) => { const c = clip, n = c.i; setTimeout(() => clip === c && c.i === n && fn(), ms); };
const crowd = how => { clip.crowd = how; clip.t = 0; };
// มุมกล้อง: [วินาที, จุดที่มอง, ระยะ (1 = ปกติ), หันซ้ายขวา, ก้มเงย, เอียง, ตัดฉับ]
const shot = (t, f, z = 1, az = 0, el = 0.6, roll = 0, cut = false) => ({ t, f, z, az, el, roll, cut });
const at = (x, y, z) => () => camAt.set(x, y, z), face = id => () => people[id].headPos(camAt), camAt = new THREE.Vector3(), from = new THREE.Vector3(), look2 = new THREE.Vector3();
const MID = at(0, 0.9, -0.2), DOORWAY = at(0, 2, -4), TABLE = at(0, 0.3, 1.8), cam2 = (...keys) => { clip.keys = keys; };
function filmCam() {
  const k = clip.keys, t = clip.t; if (!k || calm) return;
  let i = 0; while (i < k.length - 1 && k[i + 1].t <= t) i++;
  const a = k[i], b = k[i + 1] ?? a, u = b === a || b.cut ? 0 : THREE.MathUtils.smoothstep(t, a.t, b.t), mix = n => a[n] + (b[n] - a[n]) * u;
  from.copy(a.f()); look2.copy(from).lerp(b.f(), u); const d = eye.distanceTo(aim) * mix('z'), az = mix('az'), el = mix('el');
  cam.position.set(look2.x + d * Math.sin(az) * Math.cos(el), look2.y + d * Math.sin(el), look2.z + d * Math.cos(az) * Math.cos(el)); cam.lookAt(look2); cam.rotation.z += mix('roll'); cam.updateMatrixWorld();
}
const SCENES = [
  ['3 ทุ่ม กะดึกคืนแรก… น้องพนักงานพิเศษมาเปิดร้าน', () => { crowd('gone'); cam2(shot(0, MID, 0.45, -0.7, 0.2, 0.12), shot(2.6, MID, 1.15)); bright = 0.2; slots.forEach(o => { o.root.visible = false; }); later(900, () => { bright = 1; A.sfx.light(); big('เปิดร้านจ้า'); }); }],
  ['จัดของขึ้นโต๊ะ… คืนนี้เงียบดีจัง', () => { crowd('gone'); cam2(shot(0, TABLE, 0.6, -0.6, 1.25, -0.1), shot(2, TABLE, 0.8, 0.5, 1.0, 0.08), shot(2.8, TABLE, 1.05)); bright = 1; slots.forEach((o, i) => later(150 + i * 170, () => { o.root.visible = true; putFood(i, g.slots[i].food, true); A.sfx.stick(); })); }],
  ['กริ๊งงง! ป้าๆ กรูกันเข้ามา!!', () => { crowd('rush'); cam2(shot(0, DOORWAY, 0.45, 0, 0.12), shot(1.2, MID, 1.2, 0, 0.45), shot(1.3, face('auntie'), 0.36, -0.12, 0.3, -0.12, true), shot(2.0, face('auntie'), 0.28, -0.08, 0.28, -0.16), shot(2.1, face('gossip'), 0.36, 0.1, 0.55, 0.14, true), shot(2.9, face('gossip'), 0.28, 0.06, 0.5, 0.18), shot(3.5, MID, 1.1, 0, 0.6, 0, true)); doorOpen = 1; A.sfx.ding(); shake = 0.35; big('ป้ามาแล้ว!!', true); later(1300, () => talk('auntie', 'ป้ายเหลืองอยู่ไหนลูก!', true)); later(2100, () => talk('gossip', 'ป้ามารอตั้งแต่บ่ายสาม')); }],
  ['น้องยกปืนยิงป้ายขึ้นมา…', () => { cam2(shot(0, at(0, 0.4, 1.85), 0.35, 0, 1.3), shot(0.45, at(0, 0.4, 1.85), 0.3, 0.3, 1.3, 0.2), shot(0.55, face('uncle'), 0.34, 0, 0.28, 0, true), shot(1.5, face('uncle'), 0.24, 0, 0.25, -0.1), shot(2.1, MID, 1.25, -0.5, 0.75, 0.06)); g.greedy.forEach(p => hook(p, 4)); big('พรึ่บ!!', true); shake = 0.4; A.sfx.grabbed(); later(500, () => talk('uncle', 'ของลุง!', true)); }],
  ['ไม้ตายพนักงาน: ล่อตรงนี้ แปะตรงนู้น!', () => { cam2(shot(0, at(2.2, 0.4, 3.7), 0.38, 0.6, 0.9, -0.2), shot(0.45, at(2.2, 0.4, 3.7), 0.28, 0.4, 0.9, -0.25), shot(0.55, face('boss'), 0.33, 0.12, 0.3, 0.15, true), shot(1.6, face('boss'), 0.26, -0.08, 0.28, 0.2), shot(2.3, MID, 1.1)); g.greedy.forEach(p => Object.assign(p, { phase: 'stunned', t: 99 })); const s = slots[8], t = yellowTag(g.tag); t.position.set(0.1, 0.72, 0.2); s.item?.add(t); A.sfx.stick(); big('เสร็จโจร!'); later(500, () => talk('boss', 'อ้าว!! เมื่อกี้', true)); }],
  ['คืนนี้… คุณคือพนักงานคนนั้น', () => { cam2(shot(0, MID, 1.15), shot(0.9, face('creator'), 0.6, 0, 0.55), shot(2.6, face('creator'), 0.24, 0, 0.45, 0.08)); talk('creator', 'น้องคะ… ป้าจำหน้าได้แล้ว'); }],
];
// จบฉากเปิดร้าน: ของ ไฟ ประตู และคนกลับที่เดิม
function settle() { bright = 1; doorOpen = 0; auntie.root.visible = false; Object.values(guests).forEach(p => { p.root.visible = false; }); zone.visible = false; catPool.forEach(c => { c.visible = false; sit(c); }); clip.extra?.forEach(t => t.removeFromParent()); slots.forEach(o => { o.root.visible = true; }); GREEDY.forEach(d => { people[d.id].root.position.x = DRAWX[d.id]; }); }
// อินโทรของใหม่ของแต่ละคืน (ฉากสั้นๆ ก่อนการ์ด)
const act = fn => { clip.act = fn; };
const onSlot = (i, tag) => { const t = yellowTag(tag); t.position.set(0.1, 0.72, 0.2); slots[i].item?.add(t); (clip.extra ??= []).push(t); };
const visitor = id => { const p = guests[id]; p.root.visible = true; p.root.position.set(3.28, -0.1, -1.2); zone.position.x = COL; zone.visible = true; cam2(shot(0, MID, 1.15), shot(1.1, () => p.headPos(camAt), 0.34, -0.2, 0.25), shot(2.6, () => p.headPos(camAt), 0.27, -0.1, 0.25, 0.08)); act((dt, t) => p.update(dt, t, { look: look.set(0, 1, 4), open: 0.5, mood: -0.5 })); return p; };
const INTROS = {
  2: [['ของใหม่: ป้ายลดแรง! ยิ่งลดเยอะ คะแนนยิ่งคูณ', () => { onSlot(4, { off: 90, mult: 5 }); cam2(shot(0, MID, 1.1), shot(0.8, at(0, 0.6, 1.85), 0.25, 0.2, 0.9, -0.15), shot(2.2, at(0, 0.6, 1.85), 0.2, -0.2, 0.9, 0.12)); big('ลด 90%!!', true); A.sfx.stick(); }]],
  3: [['ของใหม่: แมว! มานอนทับของ ห้ามแปะ', () => { const c = catPool[0], p = slotPos(4); c.visible = true; walk(c, -5, p.x, p.z, () => { sit(c); c.position.y = 0.25; }); cam2(shot(0, () => camAt.copy(c.position), 0.45, 0.3, 0.7), shot(2.4, () => camAt.copy(c.position), 0.25, -0.2, 0.8, 0.12)); A.sfx.cat(); later(1300, () => big('เมี้ยว~')); }]],
  4: [['ของใหม่: ป้ามหาภัย มนุษย์ลุง และป้าบุก!', () => { const b = auntie, to = new THREE.Vector3(); b.root.visible = true; b.root.position.set(6, -0.2, 1.6); act((dt, t) => { b.root.position.x = Math.max(2.3, 6 - clip.t * 2.6); b.root.position.y = -0.2 + (clip.t < 1.4 ? Math.abs(Math.sin(t * 9)) * 0.18 : 0); b.update(dt, t, { look: look.set(0, 1, 4), mood: 1, open: 0.5, lean: 0.12, reach: { to: to.set(0.4, 0.8 + Math.sin(t * 9) * 0.3, 2), side: -1 } }); }); cam2(shot(0, MID, 1.15), shot(1.4, () => b.headPos(camAt), 0.42, -0.5, 0.2), shot(2.6, () => b.headPos(camAt), 0.27, -0.3, 0.15, -0.15)); later(900, () => { big('หลบไป๊!!', true); A.sfx.tug(); shake = 0.35; }); }]],
  5: [['ของใหม่: กระดิ่ง! กดแล้วป้าหันหลังหมด', () => { cam2(shot(0, DOORWAY, 0.6, 0, 0.2), shot(1, MID, 1.1), shot(2.4, MID, 0.95, 0, 0.1)); later(500, () => { doorOpen = 1; A.sfx.ding(); big('กริ๊งงง!'); g.greedy.forEach(p => { p.phase = 'door'; p.t = 99; }); }); }]],
  6: [['ของใหม่: คนจำเป็น ล่อป้าไปทางอื่น แล้วแปะให้เขา', () => { visitor('student'); later(1200, () => talk('student', 'หนูเหลือตังค์ 20 บาท…')); }]],
  7: [['ของใหม่: PROMOTION! ป้ายขึ้นทั้งแผง ตบมือป้าให้ทัน', () => { cam2(shot(0, TABLE, 0.8, -0.4, 1.2, -0.1), shot(1.6, TABLE, 1.15, 0.3, 0.9, 0.1), shot(2, TABLE, 1, 0, 1)); big('PROMOTION!!', true); A.sfx.promo(); shake = 0.3; slots.forEach((o, i) => later(i * 90, () => onSlot(i, g.tag))); later(900, () => g.greedy.forEach((p, i) => Object.assign(p, { phase: 'steal', target: i + 2, t: 99 }))); }]],
  8: [['ระวัง! ป้าปลอมตัวเป็นคนจำเป็น ดูโรลม้วนผมให้ดี', () => { visitor('fake'); later(1200, () => talk('fake', 'หนูเป็นนักศึกษาจริงๆ นะคะ')); }]],
};
const seenIntro = new Set();
function toBrief() {
  const list = INTROS[night.n]; $('start').hidden = $('end').hidden = true;
  if (!list || seenIntro.has(night.n)) return showBrief();
  seenIntro.add(night.n); playClip(() => showBrief(), list);
}
let clip = null;
function playClip(done, list = SCENES) {
  newGame(); clip = { i: -1, t: 0, done, list }; intro = false; viewShift(); $('start').hidden = true; $('clip').hidden = false; document.body.classList.add('reading'); nextScene(); $('clipSkip').focus({ preventScroll: true });
}
function nextScene() {
  if (!clip) return; if (++clip.i >= clip.list.length) return endClip();
  settle(); clip.crowd = null; clip.keys = null; clip.act = null; clip.t = 0; for (const o of pops) o.el.remove(); pops.clear(); saying.clear(); $('clipText').textContent = clip.list[clip.i][0]; clip.dur = clip.list === SCENES ? 2.5 : 7.5; clip.list[clip.i][1]();
  // อินโทรของใหม่ยาว 7.5 วิ: หลังช็อตสุดท้ายให้กล้องลอยช้าๆ ต่อ ไม่แข็งค้าง
  const end = clip.keys?.at(-1); if (clip.list !== SCENES && end && end.t < clip.dur) clip.keys.push({ ...end, t: clip.dur, z: end.z * 0.9, az: end.az + 0.22, cut: false });
}
function endClip() {
  const done = clip.done; settle(); clip.extra?.forEach(t => t.removeFromParent()); clip = null; $('clip').hidden = true; document.body.classList.remove('reading'); for (const o of pops) o.el.remove(); pops.clear(); saying.clear(); $('big').className = ''; newGame(); done();
}
$('clip').onclick = () => { A.unlock(); nextScene(); };
$('clipSkip').onclick = e => { e.stopPropagation(); A.unlock(); endClip(); };

function endShift(win) {
  playing = false; if (!Object.keys(shots).length) snap('end', 1, 0.001); document.body.classList.remove('rush', 'promo'); A.playMusic(false); A.tension(0); coach(''); $('ghost').hidden = true; $('bell').hidden = true; shop.sign.visible = true; if (night.endless) store.set('longest', Math.max(store.get('longest', 0), g.elapsed)); big(night.endless && !g.hearts ? 'มือหมดแล้ว!' : night.endless ? 'หมดกะ!' : win ? 'รอดกะ!' : g.hearts ? 'หมดเวลา!' : 'มือหมดแล้ว!', !win);
  win ? A.sfx.win() : A.sfx.lose(); setTimeout(() => A.say(pick(win ? L.SAY.win : L.SAY.lose), 1.1), 700);
  won = win; if (win && night.n === unlocked && NIGHTS[night.n]) { unlocked++; store.set('unlocked', unlocked); }
  $('again').textContent = night.endless ? 'เข้ากะอีกรอบ' : !win ? 'แก้มือคืนนี้' : `ต่อ${nightLabel(NIGHTS[night.n])}`;
  const seen = { ...Object.fromEntries(store.get('titles', []).map(id => [id, 1])), ...store.get('titleCount', {}) }, title = titleFor(g.stats, win, seen); seen[title] = (seen[title] ?? 0) + 1; store.set('titleCount', seen);
  const best = Math.max(store.get('best', 0), g.score), got = new Set(store.get('titles', [])); got.add(title); store.set('best', best); store.set('titles', [...got]); keepStats(title, win);
  const shift = g;
  setTimeout(() => {
    if (g !== shift) return;
    drawCard($('card'), { stats: g.stats, score: g.score, win, title, best, night, photo: pickShot(title) });
    const saved = { at: Date.now(), title, score: g.score, win, night: nightLabel(night) }; $('card').toBlob(blob => { if (blob) Album.add({ ...saved, blob }); }, 'image/jpeg', 0.86);
    $('total').innerHTML = `<b>${g.score.toLocaleString('en-US')}</b> คะแนน · สูงสุด ${best.toLocaleString('en-US')}`;
    $('need').hidden = !!night.endless; $('need').textContent = `คืนนี้ต้องแปะติด ${night.goal} ชิ้น${night.scoreGoal ? ` + ${night.scoreGoal.toLocaleString('en-US')} คะแนน` : ''} ถึงจะผ่าน`;
    shareText = `ได้ฉายา "${L.TITLE[title][0]}" ${g.score.toLocaleString('en-US')} แต้ม ใครแน่จริงมาเข้ากะดิ๊`;
    $('card').setAttribute('aria-label', `ใบเตือนพนักงาน ฉายา ${L.TITLE[title][0]} คะแนน ${g.score}`);
    $('end').hidden = false; $('hud').hidden = true; document.body.classList.remove('playing'); $('again').focus({ preventScroll: true }); record();
  }, 1500);
}
let shareText = '';
// สถิติเก็บในเครื่องนี้: 5 รอบที่ดีที่สุดกับยอดสะสม
function keepStats(title, win) {
  const l = store.get('log', { top: [], runs: 0, wins: 0, fooled: 0, best: 0 });
  l.runs++; l.wins += win ? 1 : 0; l.fooled += g.stats.fooled; l.slaps = (l.slaps ?? 0) + g.stats.slaps + g.stats.promoSlaps; l.best = Math.max(l.best, g.stats.best);
  l.top = [...l.top, { score: g.score, title, win, at: Date.now() }].sort((a, b) => b.score - a.score).slice(0, 5); store.set('log', l);
}
function showStats(from) {
  const l = store.get('log', { top: [], runs: 0, wins: 0, fooled: 0, best: 0 }), n = x => x.toLocaleString('en-US');
  $('totals').innerHTML = [['เล่น', n(l.runs), 'รอบ'], ['ผ่านกะ', n(l.wins), 'รอบ'], ['หลอกไปแล้ว', n(l.fooled), 'คน'], ['ตีมือไปแล้ว', n(l.slaps ?? 0), 'ที'], ['หลอกทีเดียวได้สูงสุด', n(l.best), 'แต้ม']].map(([a, b, c]) => `<div><dt>${a}</dt><dd><b>${b}</b> ${c}</dd></div>`).join('');
  const last = Math.max(0, ...l.top.map(r => r.at));
  $('top').innerHTML = l.top.map(r => `<li class="${r.at === last && from === 'end' ? 'new' : ''}"><b>${n(r.score)}</b><div>${L.TITLE[r.title]?.[0] ?? ''}<small>${r.win ? 'ผ่านกะ' : 'ไม่ผ่าน'} ${new Date(r.at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}</small></div></li>`).join('') || '<li><div>ยังไม่มีสถิติ เข้ากะก่อนสักรอบ</div></li>';
  $(from).hidden = true; $('stats').hidden = false; $('stats').scrollTop = 0; document.body.classList.add('reading'); $('back').onclick = () => { $('stats').hidden = true; $(from).hidden = false; document.body.classList.remove('reading'); };
}
function record() { const n = store.get('titles', []).filter(id => TITLES.some(t => t.id === id)).length; $('bookCount').textContent = `${n}/${TITLES.length}`; }

/* ---------- สมุดฉายา: ใบเตือนย้อนหลัง ---------- */
let album = [], urls = [], leaf = 0;
const thai = at => new Date(at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
async function showBook() {
  $('start').hidden = true; $('book').hidden = false; document.body.classList.add('reading'); $('book').scrollTop = 0; $('bookBack').focus({ preventScroll: true });
  album = await Album.all(); urls.forEach(URL.revokeObjectURL); urls = album.map(c => URL.createObjectURL(c.blob));
  const got = new Set(store.get('titles', [])), count = store.get('titleCount', {}); $('bookHead').textContent = `${TITLES.filter(t => got.has(t.id)).length}/${TITLES.length} ฉายา`;
  $('lateHead').hidden = $('late').hidden = !album.length;
  $('late').innerHTML = album.slice(0, 12).map((c, i) => `<button data-i="${i}" aria-label="ใบเตือน ${L.TITLE[c.title]?.[0] ?? ''} ${thai(c.at)}"><img src="${urls[i]}" alt="" loading="lazy"><b>${c.score.toLocaleString('en-US')}</b><small>${c.night}</small></button>`).join('');
  $('titles').innerHTML = [...TITLES].sort((a, b) => got.has(b.id) - got.has(a.id)).map(({ id }) => {
    if (!got.has(id)) return `<li class="locked"><i aria-hidden="true">?</i><b>ยังไม่ได้</b><small>${L.HINT[id]}</small></li>`;
    const i = album.findIndex(c => c.title === id), n = count[id] ?? 1, body = `${i < 0 ? '<i aria-hidden="true">★</i>' : `<img src="${urls[i]}" alt="" loading="lazy">`}<b>${L.TITLE[id][0]}</b><small>${i < 0 ? 'ใบเก่า ไม่มีรูป' : n > 1 ? `ได้ ${n} ครั้ง แตะดูใบ` : 'แตะดูใบ'}</small>`;
    return i < 0 ? `<li>${body}</li>` : `<li><button data-i="${i}">${body}</button></li>`;
  }).join('');
}
function openLeaf(i) {
  leaf = i; const c = album[i], t = L.TITLE[c.title] ?? ['', '']; $('leafImg').src = urls[i]; $('leafImg').alt = `ใบเตือน ฉายา ${t[0]} ${c.score.toLocaleString('en-US')} คะแนน`;
  $('leafInfo').textContent = `${c.night} · ${thai(c.at)}`; $('leafPrev').disabled = i === 0; $('leafNext').disabled = i === album.length - 1; $('leaf').hidden = false; $('leafClose').focus({ preventScroll: true });
}
$('late').onclick = $('titles').onclick = e => { const b = e.target.closest('[data-i]'); if (b) openLeaf(+b.dataset.i); };
$('leafPrev').onclick = () => leaf > 0 && openLeaf(leaf - 1); $('leafNext').onclick = () => leaf < album.length - 1 && openLeaf(leaf + 1);
$('leafClose').onclick = () => { $('leaf').hidden = true; $('bookBack').focus({ preventScroll: true }); };
$('bookBack').onclick = () => { $('book').hidden = true; $('start').hidden = false; document.body.classList.remove('reading'); $('record').focus({ preventScroll: true }); };

/* ---------- เหตุการณ์จากกติกา ---------- */
const slotTop = (i, y = 0.7) => { const p = slotPos(i); return new THREE.Vector3(p.x, y, p.z); };
function flyTo(i, to, spin = 0) { const s = slots[i], it = s.item; if (!it) return; s.item = null; const from = it.getWorldPosition(new THREE.Vector3()); scene.attach(it); tween(0.38, k => { const e = k * k; it.position.lerpVectors(from, to, e); it.position.y += Math.sin(k * Math.PI) * 0.9; it.rotation.y = spin * k; it.scale.setScalar(1 - 0.55 * e); }, () => scene.remove(it)); }
// เก็บช็อตเด็ดแยกตามเหตุการณ์ แล้วใบเตือนหยิบรูปที่เข้ากับฉายา ไม่มีก็เอารูปที่พีคสุด; slot = จุดเกิดเรื่อง ใช้จัดกรอบรูปให้ไม่โดนตัด
const SHOT_FOR = { legend: ['fool'], fast: ['fool'], fool5: ['fool'], clutch: ['fool'], dark: ['fool'], slap: ['slap'], hand: ['grabbed'], charity: ['stolen', 'grabbed'], dogboss: ['dog'], dog: ['dog'], cat: ['cat'], kind: ['help'], bell: ['ding'], robot: ['stolen', 'bully'], okay: [], trainee: ['grabbed', 'tricked', 'bully', 'stolen'], promo: ['promo', 'slap'], combo: ['fool'], overtime: ['fool'], chaser: ['bully'], scam: ['tricked'], debt: ['stolen', 'grabbed'], almost: ['fool'], later: ['stolen'], hasty: ['stolen'], payday: ['stolen', 'grabbed'] };
function snap(tag, rank, delay, slot) { if (rank >= Math.max(shots[tag]?.rank ?? 0, wants[tag]?.rank ?? 0)) wants[tag] = { rank, t: delay, slot }; }
const pickShot = title => ((SHOT_FOR[title] ?? []).map(t => shots[t]).find(Boolean) ?? Object.values(shots).sort((a, b) => b.rank - a.rank)[0])?.img;
function slapFx(slot) { const [x, y] = project(slotTop(slot, 0.5)), h = document.createElement('div'); h.className = 'slap'; h.style.left = x + 'px'; h.style.top = y + 'px'; h.innerHTML = '<i>🖐️</i><u>💥</u>'; fx.append(h); setTimeout(() => h.remove(), 560); }
const ON = {
  press() { if (!calm) navigator.vibrate?.(8); },
  hook({ id, fav }) { if (Math.random() < (fav ? 0.9 : 0.3) && saying.size < 2) talk(id, pick(fav ? L.FAV : L.HOOK[id])); },
  stick({ slot, tag, fooled, at, thieves, miss, clutch, far, points, combo }) {
    const s = slots[slot], t = yellowTag(tag); t.position.set(0.1, 0.72, 0.2); t.rotation.set(0.3, -0.15, 0); s.item?.add(t); tween(0.14, k => t.scale.setScalar(2 - k)); A.sfx.stick(); loadTag(); recoil = 1; if (g.tag.off >= 70) setTimeout(() => talk(pick(g.greedy).id, pick(L.HYPE[g.tag.off] ?? L.HYPE[70])), 500);
    if (!calm) navigator.vibrate?.(18);
    const n = fooled.length; if (miss) { big(pick(L.BIG[miss]), true); quip('miss'); if (!taught || !store.get('metZone', false)) { store.set('metZone', true); coach('รอวงแหวนเข้าช่วงสีเขียวก่อน ค่อยลากหนีแล้วปล่อย', 4); } } if (!n) return;
    for (const [id, o] of saying) { o.el.remove(); pops.delete(o); saying.delete(id); }
    freeze = n >= 3 && !calm ? 0.09 : 0; shake = Math.max(shake, n * 0.05); A.sfx.bonk(n);
    const streak = combo >= 3 && combo % 3 === 0, cheer = pick(streak ? L.BIG.combo : clutch ? L.BIG.clutch : L.BIG.fool[n]); big(cheer);
    pop('pop', '+' + points.toLocaleString('en-US'), slotTop(slot, 1.2), { life: 1.1, rise: 60 }); const from = [`${n} คน ${(n * n * 100).toLocaleString('en-US')}`, tag.mult > 1 && `ป้าย ${tag.mult}`, clutch && `เป๊ะ ${PERFECT.bonus}`, far > 1 && `ลากไกล ${far.toFixed(1)}`, combo > 1 && `ต่อเนื่อง ${(1 + 0.1 * (combo - 1)).toFixed(1)}`].filter(Boolean); if (from.length > 1) pop('pop mult', from.join(' × ') + (points === MAX_POINTS ? ' (เต็มเพดาน)' : ''), slotTop(slot, 0.4), { life: 1.8, rise: 50 });
    if (at !== null) for (let i = 0; i < n; i++) pop('star', pick(['💥', '💫', '⭐']), slotTop(at, 1), { life: 0.8, rise: 70, dx: (i - (n - 1) / 2) * 42 });
    setTimeout(() => talk(pick(fooled), pick(L.FOOLED), true), 260);
    if (n >= 5 || streak) A.say(cheer.replace(/!.*/, ''), 1.2); // พูดคำเดียวกับที่ขึ้นจอ
    snap('fool', n, 0.28, at);
    if (!taught) { taught = true; store.set('taught', true); $('ghost').hidden = true; coach(thieves.length ? 'หลอกได้แล้ว! ล่อให้ครบทุกคน จะได้ไม่มีใครเหลือมาฉก' : 'เก่ง! ตอนเขามึน รีบแปะชิ้นอื่นรัวๆ เลย', 4); }
  },
  saved({ slot, helped }) {
    if (helped) { snap('help', 2.5, 0.5, slot); flyTo(slot, guests[helped].root.position.clone().add(new THREE.Vector3(0, 1, 0.7)), 3); A.sfx.helped(); talk(helped, L.THANKS[helped]); pop('pop', '+1,500 ♥', slotTop(slot, 1), { life: 1.3, rise: 60 }); if (guest) { guest.mode = 'happy'; guest.t = 1.5; } return; }
    flyTo(slot, new THREE.Vector3(-4.6, 2.2, 5)); A.sfx.saved(); pop('pop', `${pick(L.BIG.saved)} +${SAVE_POINTS}`, slotTop(slot, 0.8), { life: 0.7 });
  },
  tug({ slot }) { A.sfx.tug(); if (!store.get('metTug', false)) { store.set('metTug', true); coach('มีคนฉก! แตะที่ของ ตีมือเลย', 3); } if (!calm) navigator.vibrate?.(25); const it = slots[slot].item; if (it) tween(0.65, k => { if (g.slots[slot].state === 'tug') { it.position.x = Math.sin(k * 70) * 0.09; it.position.z = -k * 0.35; } else it.position.set(0, 0, 0); }); },
  slap({ slot, by, time, points, promo }) { if (promo) { snap('promo', 4 + g.stats.promoSlaps / 10, 0.1, slot); A.sfx.slap(); shake = 0.15; pop('pop', `+${points}`, slotTop(slot, 1), { life: 0.7 }); putFood(slot, g.slots[slot].food); by.forEach(id => { people[id].hurt = 1.4; talk(id, pick(L.SLAPPED), true); }); slapFx(slot); return; }
    snap('slap', 3.4, 0.1, slot); A.sfx.slap(); shake = 0.22; recoil = 1; big(pick(L.BIG.slap)); pop(time ? 'pop two' : 'pop', time ? `+${points}\n+${time} วินาที` : `+${points}`, slotTop(slot, 1), { life: time ? 1.1 : 0.8 }); putFood(slot, g.slots[slot].food); by.forEach(id => { people[id].hurt = 2.2; talk(id, pick(L.SLAPPED), true); }); slapFx(slot); point.set(slotPos(slot).x, 0.35, slotPos(slot).z); },
  needy({ id }) { const p = guests[id], side = g.needy.side; guest = { p, id, side, mode: 'in', t: 0 }; Object.values(guests).forEach(o => { o.root.visible = o === p; }); p.root.position.x = side * 6; A.sfx.needy(); setTimeout(() => { if (g.needy?.id === id) talk(id, L.NEED[id]); }, 600); if (id === 'fake' && !store.get('metFake', false)) { store.set('metFake', true); coach('ดูหัวดีๆ มีโรลม้วนผม = ตัวปลอม อย่าแปะแถวนั้น', 4.5); } else if (!store.get('metNeedy', false)) { store.set('metNeedy', true); coach('ล่อป้าไปทางอื่น แล้วแปะในกรอบชมพู +1,000', 4.5); } },
  needyLeft({ id }) { talk(id, L.SAD[id]); if (guest) { guest.mode = 'sad'; guest.t = 1.9; } },
  ding() { doorOpen = 1; A.sfx.ding(); big(L.BIG.ding); for (const [i, d] of [...g.greedy].sort(() => Math.random() - 0.5).slice(0, 2).entries()) setTimeout(() => talk(d.id, pick(L.DOOR)), 350 + i * 500); setTimeout(() => { doorOpen = 0; }, BELL.time * 1000); snap('ding', 3.2, 0.7); },
  dark() { bright = 0; A.sfx.dark(); big(L.BIG.dark, true); setTimeout(() => talk(pick(g.greedy).id, pick(L.DARKTALK)), 900); },
  light() { bright = 1; A.sfx.light(); big(L.BIG.light); },
  stolen({ slot, id, cut, promo }) { if (promo) { flyTo(slot, people[id].root.position.clone().add(new THREE.Vector3(0, 0.7, 0.4)), 2); A.sfx.stolen(); pop('pop minus', `-${cut}`, slotTop(slot, 0.9), { life: 0.9 }); return; }
    if (night.soft) { flyTo(slot, people[id].root.position.clone().add(new THREE.Vector3(0, 0.7, 0.4)), 2); A.sfx.stolen(); pop('pop minus', 'โดนฉก!', slotTop(slot, 0.9), { life: 0.9 }); return; }
    snap('stolen', 2, 0.3); quip('stolen'); flyTo(slot, people[id].root.position.clone().add(new THREE.Vector3(0, 0.7, 0.4)), 2); A.sfx.stolen(); talk(id, pick(L.STOLE)); pop('pop minus two', `-${cut.toLocaleString('en-US')}\n-1 วินาที`, slotTop(slot, 0.9), { life: 1.2 }); },
  // เจ้าของร้านแปะเองทั้งแผง ป้ารุมทีละมือ เราตบอย่างเดียว
  promo({ slots: on }) {
    document.body.classList.add('promo'); big(L.BIG.promo); A.say(L.SAY.promo, 1.35, 1.4); A.sfx.promo(); A.playMusic(true, true); shake = 0.2; pid = null; if (!calm) navigator.vibrate?.([40, 30, 40, 30, 90]);
    on.forEach((i, k) => setTimeout(() => { const s = slots[i]; if (!g.promo || !g.slots[i].promo) return; const t = yellowTag(g.slots[i].tag); t.position.set(0.1, 0.72, 0.2); t.rotation.set(0.3, -0.15, 0); s.item?.add(t); s.tagged = t; tween(0.14, u => t.scale.setScalar(2 - u)); }, k * 25));
    if (!store.get('metPromo', false)) { store.set('metPromo', true); coach('เจ้าของร้านแปะเองทั้งแผง! แตะตบทุกมือที่ฉก', 3); }
  },
  promoEnd() { document.body.classList.remove('promo'); A.playMusic(true, !!hot); slots.forEach(s => { s.tagged?.removeFromParent(); s.tagged = null; }); },
  refill({ slot }) { putFood(slot, g.slots[slot].food, true); },
  grabbed({ cut }) { if (cut) pop('pop minus', '-' + cut.toLocaleString('en-US'), glove.position.clone().setY(1.6), { life: 1.3 }); shake = 0.5; lurch = 1; A.tension(0); A.sfx.grabbed(); big(pick(L.BIG.grabbed), true); A.say(pick(L.SAY.grabbed), 1.3, 1.5); if (!calm) navigator.vibrate?.([60, 40, 120]); snap('grabbed', 4.5, 0.55); },
  catTag({ n, cut }) {
    const cat = cats[n], paws = cat.paws; sit(cat); cat.position.y = 0.25;
    big(pick(L.BIG.cat), true); A.say(L.SAY.cat); A.sfx.scratch(); pop('pop minus', `-${cut}`, cat.position.clone().setY(1.3), { life: 1.2 }); snap('cat', 3.6, 0.24, g.slots.find(x => g.catOn(x.i))?.i);
    // โดดใส่จอ ข่วน แล้วร่วงลงไป
    const from = cat.position.clone(), to = eye.clone().lerp(aim, 0.24).add(new THREE.Vector3(0, -0.35, 0)); paws.visible = true;
    tween(0.3, k => { cat.position.lerpVectors(from, to, k * k); cat.position.y += Math.sin(k * Math.PI) * 0.8; cat.rotation.x = -0.75 * k; }, () => {
      if (!playing) { cat.visible = paws.visible = false; return; }
      const s = $('scratch'); s.hidden = true; void s.offsetWidth; s.hidden = false; clearTimeout(ON.catTag.t); ON.catTag.t = setTimeout(() => { s.hidden = true; }, 2200); shake = 0.5; if (!calm) navigator.vibrate?.([40, 30, 40, 30, 80]);
      tween(0.55, k => { cat.position.set(to.x, to.y - Math.max(0, k - 0.35) ** 2 * 9, to.z); cat.rotation.z = Math.sin(k * 22) * 0.16 * (1 - k); }, () => { cat.visible = paws.visible = false; cat.rotation.set(0, 0, 0); });
    });
  },
  dog({ n }) {
    if (!n) { dogSide = g.needy ? -g.needy.side : Math.random() < 0.5 ? -1 : 1; A.say(L.SAY.dogCome, 1.25, 1.3); big(L.BIG.dogCome); } A.sfx.woof(); // เห่าทุกครั้งที่โผล่
    pop('say', 'โฮ่ง! โฮ่ง!', () => v.copy(dogs[n].position).add(new THREE.Vector3(0, 2.1, 0)).clone(), { life: 1.2, rise: 6 });
    if (!n && !store.get('metDog', false)) { store.set('metDog', true); coach('หมามาแล้ว! แตะมือใหญ่ชี้หมาให้ทัน', 3.5); }
  },
  point() { pointing = 0.9; A.sfx.bark(); A.say(L.SAY.dog); big(L.BIG.dog); [...g.greedy].sort(() => Math.random() - 0.5).slice(0, 2).forEach((d, i) => setTimeout(() => talk(d.id, i ? pick(L.DOGTALK) : 'เอ่อ.. ขอทางหน่อยค่ะ'), 350 + i * 700)); snap('dog', 3.3, 0.6); },
  harder({ level }) { big(L.BIG.harder[level], true); A.sfx.tug(); coach('ป้าหันไวขึ้น คว้ามือไวขึ้น ระวัง!', 2.6); },
  cat({ n, slot }) {
    const p = slotPos(slot); let cat = catPool[catNext++ % catPool.length]; if (cat.visible) cat = catPool.find(c => !c.visible) ?? cat; cats[n] = cat;
    cat.visible = true; A.sfx.cat(); walk(cat, p.x < 0 || (!p.x && n) ? -5 : 5, p.x, p.z, () => { sit(cat); cat.position.y = 0.25; });
  },
  catLeft({ n }) { catOut(n); },
  bully({ slot }) { auntie.root.visible = lung.root.visible = false; bully = g.bully.who === 'lung' ? lung : auntie; $('bully').setAttribute('aria-label', g.bully.hp ? 'ตีไล่มนุษย์ลุง แตะรัวๆ' : 'เตะป้ามหาภัยออก กดจุดเหลืองค้างแล้วลาก'); const p = slotPos(slot), side = slot % 3 === 0 ? -1 : slot % 3 === 2 ? 1 : Math.random() < 0.5 ? -1 : 1; thug = { slot, side, mode: 'walk', t: 0, from: side * 5.8, to: p.x + side * (W < H ? 0.15 : 1.15), z: p.z - (W < H ? 0.7 : 0.25) }; bully.root.position.set(thug.from, -0.2, thug.z); bully.root.rotation.z = 0; bully.root.visible = true; tug.id = null; big(g.bully.hp ? L.BIG.lung : L.BIG.bully, true); A.sfx.tug(); if (!calm) navigator.vibrate?.([50, 40, 80]); talk(bully.id, pick(lines().come), true); if (g.bully.hp) { if (!store.get('metLung', false)) { store.set('metLung', true); coach('มนุษย์ลุงมา! ลากไม่ออก แตะปุ่มแดงรัวๆ 3 ที ก่อนถึงของ', 4.5); } } else if (!store.get('metBully', false)) { store.set('metBully', true); coach('ป้ามหาภัยมา! กดจุดเหลืองค้าง แล้วลากออก ก่อนป้าถึงของ', 4.5); } },
  whack() { A.sfx.slap(); shake = 0.15; bully.hurt = 0.35; pop('pop', 'เพี้ยะ!', over(bully, 0.2), { life: 0.6 }); talk(bully.id, pick(L.LUNG.ouch), true); },
  pricey({ slot }) { pop('pop', 'ของแพง +' + PRICEY_STOCK.bonus, slotTop(slot, 1.3), { life: 1 }); },
  guard() { A.sfx.ready(); coach('รปภ. พร้อมช่วย! ป้ามหาภัยมาเมื่อไหร่ เดี๋ยวไล่ให้', 3); },
  pulled({ slot, by }) { snap('bully', 4.2, 0.25); if (thug) { thug.mode = by === 'guard' ? 'out' : 'door'; thug.t = 0; thug.at = bully.root.position.clone(); } if (by !== 'guard') { doorOpen = 1; setTimeout(() => { if (!g.greedy.some(p => p.phase === 'door')) doorOpen = 0; }, 900); } tug.id = null; A.sfx.slap(); shake = 0.3; big(by === 'guard' ? L.BIG.guard : by === 'whack' ? L.BIG.chased : L.BIG.pulled); talk(bully.id, pick(lines().out), true); if (by === 'guard') { const q = bully.root.position, side = thug?.side ?? 1; cop = { side, t: 0, x: q.x, z: q.z }; helper.root.position.set(-side * 5, -0.2, q.z + 0.35); helper.root.visible = true; pop('say mad', L.GUARD, over(helper, 0.5), { life: 1.4, rise: 8 }); A.babble('guard', 5); } pop('pop', '+' + BULLY.gain, slotTop(slot, 1), { life: 1 }); },
  bullyHit({ slot, cut }) { snap('bully', 4, 0.3, slot); flyTo(slot, bully.root.position.clone().add(new THREE.Vector3(0, 1.2, 0.5)), 4); if (thug) { thug.mode = 'got'; thug.t = 0; } tug.id = null; A.sfx.grabbed(); shake = 0.5; big(L.BIG.punched, true); talk(bully.id, pick(lines().hit), true); pop('pop minus two', `-${cut}\n-${BULLY.time} วินาที`, slotTop(slot, 1), { life: 1.4 }); },
  tricked({ slot, cut }) { snap('tricked', 4, 0.4, slot); flyTo(slot, guests.fake.root.position.clone().add(new THREE.Vector3(0, 1, 0.7)), 3); A.sfx.stolen(); big(L.BIG.tricked, true); talk('fake', L.THANKS.fake, true); pop('pop minus two', `-${cut}\n-${TRICK.time} วินาที`, slotTop(slot, 1), { life: 1.4 }); if (guest) { guest.mode = 'happy'; guest.t = 1.5; } },
  scold() { pop('pop minus', `ผู้จัดการเห็น! -${SCOLD} วิ`, slotTop(4, 1.4), { life: 1.4 }); },
  alert({ kind }) {
    big(L.BIG[kind], true); A.sfx.tug(); if (kind !== 'rush') return;
    if (!store.get('metRush', false)) { store.set('metRush', true); coach('ป้าบุก! ป้าย 90% คะแนนคูณ 5 แต่ป้าไวมาก เขียวปุ๊บชิ่งเลย', 4.5); }
    document.body.classList.add('rush'); loadTag(); A.playMusic(true, true); A.sfx.grabbed(); A.say(L.SAY.rush, 1.3, 1.5); shake = 0.35; if (!calm) navigator.vibrate?.([50, 40, 50, 40, 90]);
    [...g.greedy].sort(() => Math.random() - 0.5).slice(0, 3).forEach((d, i) => setTimeout(() => talk(d.id, pick(L.HYPE[90]), true), 150 + i * 260));
  },
  calm({ kind }) { if (kind !== 'rush') return; document.body.classList.remove('rush'); loadTag(); A.playMusic(true, !!hot); },
  bonus() { A.sfx.helped(); $('time').parentElement.classList.add('plus'); setTimeout(() => $('time').parentElement.classList.remove('plus'), 1600); big(`แปะครบ! +${night.bonus} วิ`); coach(g.score >= night.scoreGoal ? 'ผ่านกะแล้ว! เก็บแต้มต่อจนหมดเวลา' : `ขาดอีก ${(night.scoreGoal - g.score).toLocaleString('en-US')} คะแนนถึงผ่านกะ`, 3.5); if (g.timeLeft > 15) { hot = 0; A.playMusic(true); } },
  passed() { coach('ผ่านกะแล้ว! หลอกเก็บแต้มต่อจนหมดเวลา', 3.5); },
  over({ win }) { endShift(win); },
};
// ส่วนใหญ่เดินออกเอง บางทีก็โดดออก
function catOut(n) {
  const cat = cats[n], { x, z } = cat.position, side = x < 0 ? -1 : 1, gone = () => { sit(cat); cat.visible = false; };
  if (Math.random() < 0.7) return walk(cat, x, side * 5.5, z, gone);
  sit(cat); tween(0.5, k => { cat.position.set(x + k * 5 * side, 0.25 + Math.sin(k * 3.14) * 2, z); cat.rotation.z = k * 2; }, gone);
}

/* ---------- นิ้วกับเมาส์ ---------- */
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.35), ndc = new THREE.Vector2(), point = new THREE.Vector3(2.4, 0.35, 4.2); let pid = null, seen = false;
function locate(e) {
  ndc.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(ndc, cam); if (!ray.ray.intersectPlane(plane, point)) return null; seen = true;
  point.x = THREE.MathUtils.clamp(point.x, -4, 4); point.z = THREE.MathUtils.clamp(point.z, -1, 5);
  const c = Math.round(point.x / COL) + 1, r = Math.round(point.z / ROW); return c < 0 || c > 2 || r < 0 || r > 2 ? null : r * 3 + c;
}
canvas.addEventListener('pointerdown', e => { if (!playing || paused || e.button) return; if (pid !== null) { const i = locate(e); if (i !== null && g.slots[i].state === 'tug') g.press(i); return; } A.unlock(); pid = e.pointerId; finger = e.pointerType !== 'mouse'; canvas.setPointerCapture(pid); g.press(locate(e)); });
canvas.addEventListener('pointermove', e => { if (!playing || (pid !== null && e.pointerId !== pid)) return; const s = locate(e); g.move(s); });
canvas.addEventListener('pointerup', e => { if (e.pointerId !== pid) return; pid = null; if (playing) { g.move(locate(e)); g.release(); } if (e.pointerType === 'touch') setTimeout(() => { if (pid === null) seen = false; }, 350); });
canvas.addEventListener('pointercancel', e => { if (e.pointerId === pid) { pid = null; g?.cancel(); } });
canvas.addEventListener('contextmenu', e => e.preventDefault());

/* ---------- วาดแต่ละเฟรม ---------- */
const look = new THREE.Vector3(), reachTo = new THREE.Vector3(), handGoal = new THREE.Vector3(), armEnd = new THREE.Vector3(), dir = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
let surge = 0;
function drawThug(dt, t) {
  if (!thug) return; const p = bully.root.position, q = slotPos(thug.slot), k = g.bully ? 1 - g.bully.t / g.bully.max : 1; thug.t += dt;
  if (thug.mode === 'walk') { p.x = thug.from + (thug.to - thug.from) * Math.min(1, k * 1.15) + tug.dx * 0.006; p.y = -0.2 + (calm || k > 0.87 ? 0 : Math.abs(Math.sin(t * 9)) * 0.16); p.z = thug.z + tug.dy * 0.006; bully.root.rotation.z = -tug.dx * 0.002; }
  else if (thug.mode === 'door') { const u = Math.min(1, thug.t / 0.8); p.lerpVectors(thug.at, DOOR, u); p.y = thug.at.y * (1 - u) + Math.sin(Math.PI * u) * 3; bully.root.rotation.z = -thug.side * u * Math.PI * 4; }
  else if (thug.mode === 'out') { p.x += thug.side * dt * 9; p.y += dt * (3 - thug.t * 9); bully.root.rotation.z -= thug.side * dt * 5; }
  else if (thug.t > 0.6) p.x += thug.side * dt * 6;
  const punch = thug.mode === 'walk' && k > 0.55; if (punch) reachTo.set(q.x + thug.side * (1 - k) * 2, 0.6 + Math.sin(t * 20) * 0.15, q.z); else reachTo.set(p.x - thug.side * 0.7, 0.9 + Math.sin(t * 9) * 0.35, p.z + 0.7);
  bully.update(dt, t, { look: look.set(glove.position.x, 1, 4), reach: thug.mode === 'out' || thug.mode === 'door' ? null : { to: reachTo, side: -thug.side }, lean: punch ? 0.3 : 0.08, mood: 1, open: thug.mode === 'out' || thug.mode === 'door' ? 1 : 0.2, speed: 14, dizzy: thug.mode === 'out' || thug.mode === 'door' ? 1 : 0 }); bully.head.rotation.x = -0.42; // เงยหน้าให้เห็นแว่นดำจากกล้องที่มองลง
  for (const a of bully.arms) { a.hand.scale.multiplyScalar(2.1); a.hand.fingers.forEach(f => { f.rotation.x = 1.6; }); } // กำปั้นยักษ์
  if (thug.mode !== 'walk' && thug.t > 1.3) { thug = null; bully.root.visible = false; }
}
// รปภ. วิ่งมาจากฝั่งตรงข้าม (ฝั่งเดียวกับป้าจะตกขอบจอมือถือ) แล้วดันป้าออกไป
function drawCop(dt, t) {
  if (!cop) return; const p = helper.root.position; cop.t += dt;
  p.x = cop.t < 0.9 ? p.x + (cop.x - cop.side * 0.9 - p.x) * (1 - Math.exp(-9 * dt)) : p.x + cop.side * dt * 7; p.y = -0.2 + (calm ? 0 : Math.abs(Math.sin(t * 14)) * 0.2);
  helper.update(dt, t, { look: look.set(cop.x + cop.side * 3, 1, 3), reach: { to: reachTo.set(p.x + cop.side * 1.1, 1.1, p.z + 0.2), side: cop.side }, mood: 1, open: 0.8, lean: 0.2, speed: 18 });
  if (cop.t > 1.6) { cop = null; helper.root.visible = false; }
}
function drawPeople(dt, t) {
  surge += ((playing && (g.promo > 0 || (g.alert > 0 && night.alert.type === 'rush')) ? 1 : 0) - surge) * (1 - Math.exp(-7 * dt));
  GREEDY.forEach((d, i) => {
    const p = people[d.id], r = g.greedy[i]; p.root.visible = !!r; if (!r) return;
    const o = { look: look.copy(glove.position) };
    if (r.target !== null && r.phase !== 'idle') { const q = slotPos(r.target); reachTo.set(q.x + (i - 2) * 0.2, 0.95, q.z - 0.1 + (i % 2) * 0.24); o.reach = { to: reachTo, side: q.x + (i - 2) * 0.01 >= p.root.position.x ? 1 : -1 }; o.lean = 0.34 + q.z * 0.1; }
    if (r.phase === 'idle') { o.lean = r.interest * 0.2; o.open = r.interest * 0.35; }
    if (r.phase === 'hooked') Object.assign(o, { open: 0.85, shake: 0.6 + g.danger, speed: 9 });
    if (r.phase === 'steal') { reachTo.y = 0.55; Object.assign(o, { open: 0.5, mood: 0.8, speed: 17 }); }
    if (r.phase === 'tug') { reachTo.set(slotPos(r.target).x, 0.55, slotPos(r.target).z - 0.2); Object.assign(o, { open: 0.8, mood: 1, speed: 30, shake: 2 }); }
    if (r.phase === 'back') Object.assign(o, { reach: null, lean: 0, open: 0.4 });
    if (r.phase === 'stunned') { const late = r.t < 0.7; reachTo.y = 0.36; o.look = look.set(p.root.position.x, 0, 4); Object.assign(o, late ? { reach: null, lean: 0.05, mood: 1, dizzy: 0.7 } : { lean: (o.lean ?? 0) + 0.16, dizzy: 1, open: 0.7, speed: 20 }); }
    if (r.phase === 'pull') Object.assign(o, { reach: { to: reachTo.copy(glove.position).setX(glove.position.x + (i - 2) * 0.14), both: true }, lean: 0.1, open: 1, mood: 1, speed: 24, shake: 1 });
    if (r.phase === 'door' || r.phase === 'dog') Object.assign(o, { spin: Math.PI * (i % 2 ? 1 : -1), reach: null, open: 0.3 });
    // ป้าบุก: ทั้งแก๊งดันเข้ามาชิดเคาน์เตอร์ กระเด้งรัวๆ
    p.root.position.z = (d.back ? -2.75 : -1.6) + surge * 0.45; p.root.position.y = (d.back ? 0.62 : 0) + (calm ? 0 : surge * Math.abs(Math.sin(t * 12 + i * 1.3)) * 0.22);
    if (surge > 0.5 && r.phase === 'idle') Object.assign(o, { lean: 0.3, open: 0.9, mood: 0.8, speed: 18 });
    // ฉากเปิดร้าน: ซ่อนไว้ก่อน แล้ววิ่งเด้งจากประตูมาที่โต๊ะ
    if (clip?.crowd === 'gone') p.root.visible = false;
    if (clip?.crowd === 'rush') { const k = calm ? 1 : THREE.MathUtils.clamp((clip.t - i * 0.12) / 1.1, 0, 1), e = 1 - (1 - k) ** 3; p.root.visible = k > 0; p.root.position.x = DRAWX[d.id] * e; p.root.position.z = -6.4 + (p.root.position.z + 6.4) * e; if (k < 1) { p.root.position.y += Math.abs(Math.sin(clip.t * 13 + i)) * 0.35; o.open = 1; o.mood = 0.6; } }
    p.update(dt, t, o);
  });
  if (clip) { clip.t += dt; clip.act?.(dt, t); }
  if (guest) {
    const { p, side, mode } = guest; guest.t -= dt; const gone = mode !== 'in' && guest.t < 0.7;
    p.root.position.x += ((side * (gone ? 6.5 : 3.28)) - p.root.position.x) * (1 - Math.exp(-6 * dt)); p.root.position.y = -0.1 + (mode === 'happy' && !gone ? Math.abs(Math.sin(t * 11)) * 0.35 : 0);
    p.update(dt, t, { look: look.set(mode === 'sad' ? p.root.position.x : glove.position.x, mode === 'sad' ? -2 : 1, 3), mood: mode === 'sad' ? -1 : -0.6, open: mode === 'happy' ? 1 : 0, lean: mode === 'sad' ? 0.25 : 0.05 });
    if (mode !== 'in' && guest.t <= 0) { p.root.visible = false; guest = null; }
  }
}
const POINTER = 0;
function drawHand(dt, t) {
  const hold = g.holding, pulled = g.lock > 0 && g.stats.grabbed;
  if (pulled) handGoal.set(Math.sin(t * 30) * 0.12, 1.5, -0.9); else if (!playing || !seen) handGoal.set(2.0, 1.3, 4.3); else handGoal.set(point.x, hold ? 1.0 : 1.2, point.z);
  if (hold && !calm) { handGoal.x += Math.sin(t * 51) * 0.09 * g.danger; handGoal.z += Math.cos(t * 43) * 0.09 * g.danger; }
  // ชี้หมา: วางปืนแป๊บ เหยียดนิ้วชี้นิ้วเดียว
  pointing = Math.max(0, pointing - dt); const pt = pointing > 0; if (pt) handGoal.set(DOGAT.x * 0.4, 1.9, 0.6);
  gun.visible = !pt; if (sticker) sticker.visible = !pt; gloveHand.fingers.forEach((f, i) => { f.userData.x ??= f.rotation.x; f.rotation.x = pt ? (i === POINTER ? 0 : 2) : f.userData.x; }); gloveHand.rotation.set(pt ? -0.5 : 0.5, Math.PI + (pt ? 0 : 0.3), pt ? 0 : 0.9);
  glove.position.lerp(handGoal, 1 - Math.exp(-(pulled ? 9 : 32) * dt));
  recoil *= Math.exp(-14 * dt); glove.rotation.x = recoil * 0.5; gun.trigger.position.z = 1.3 + recoil * 0.1;
  const a = gloveHand.getWorldPosition(v).clone(); armEnd.set(a.x * 0.8 + 2.4, 1.2, 11); dir.subVectors(armEnd, a).normalize();
  sleeve.quaternion.setFromUnitVectors(Y, dir.clone().negate()); cuff.quaternion.copy(sleeve.quaternion); stripe.quaternion.copy(sleeve.quaternion); sleeve.position.copy(a).addScaledVector(dir, 0.6); cuff.position.copy(a).addScaledVector(dir, 7); cuff.scale.set(1, 12, 1); stripe.position.copy(a).addScaledVector(dir, 1.35);
}
function drawOverlay(dt, t) {
  const blocks = [pin, $('bell')].filter(e => !e.hidden).map(e => e.getBoundingClientRect()).sort((a, b) => a.top - b.top);
  for (const o of pops) { o.t += dt; if (o.t >= o.life) { o.el.remove(); pops.delete(o); for (const [k, s] of saying) if (s === o) saying.delete(k); continue; } const [x, y] = project(o.at()), k = o.t / o.life, half = o.w / 2; const cx = THREE.MathUtils.clamp(x + o.dx, half + 6, W - half - 6); let top = Math.max(80, y - 20 - o.rise * k);
    // คำพูดไม่ทับป้ายคนจำเป็นกับกระดิ่ง เลื่อนลงมาใต้แทน
    if (o.el.classList.contains('say')) for (const b of blocks) if (cx + half > b.left && cx - half < b.right && top + 30 > b.top && top < b.bottom) top = b.bottom + 4;
    o.el.style.transform = `translate(${cx - half}px,${top}px) scale(${Math.min(1, o.t * 12)})`; o.el.style.opacity = k > 0.75 ? (1 - k) * 4 : 1; }
  const n = g.needy, zoneOn = playing && n && !n.busy; if (!clip) zone.visible = !!zoneOn; pin.hidden = !(zoneOn && guest?.mode === 'in');
  if (zoneOn) { zone.position.x = n.side * COL; zoneMat.color.set(Math.sin(t * 9) > 0 ? '#ff4f93' : '#ff9cc3'); }
  if (!pin.hidden) { guest.p.headPos(headTop); headTop.y += 0.7; const [x, y] = project(headTop), w = pin.offsetWidth; pin.style.transform = `translate(${THREE.MathUtils.clamp(x - w / 2, W >= H ? 200 : 6, W - w - 6)}px,${Math.max(100, y - pin.offsetHeight + Math.sin(t * 6) * 4)}px)`; pin.querySelector('i').style.transform = `scaleX(${n.t / n.max})`; }
  const come = playing && !paused && !!g.bully && thug?.mode === 'walk'; $('bully').hidden = !come; if (!come) $('trail').classList.replace('on', 'fade'); const hits = !!g.bully?.hp, label = hits && g.bully ? `✋ ตี ${g.bully.hp}` : ''; $('bully').classList.toggle('whack', hits); if ($('bully').textContent !== label) $('bully').textContent = label; if (come) { bully.headPos(thugAt); thugAt.y -= 0.9; const [x, y] = project(thugAt), w = $('bully').offsetWidth / 2, bx = THREE.MathUtils.clamp(x, w + 6, W - w - 6), by = THREE.MathUtils.clamp(y + 30, 190, Math.max(190, H - (hits ? 200 : 120))), [doorX, doorY] = project(DOOR), aim = Math.atan2(doorY - by - w, doorX - bx); $('bully').style.transform = `translate(${bx - w + tug.dx}px,${by + tug.dy}px) rotate(${hits ? 0 : aim}rad)`; }
  const call = playing && g.dog?.up && !g.dog.seen && !g.greedy.some(p => p.phase === 'door'); $('dog').hidden = !call; if (call) { const n = g.dog.n, b = $('dog'), w = b.offsetWidth / 2, h = b.offsetHeight / 2; DOGAT.copy(dogs[n].position); const [x, y] = project(v.copy(DOGAT).setY(DOGAT.y + 1.2).clone()), right = x > W / 2; const inward = right ? -1 : 1, near = n === 1 ? 70 : W < H ? 62 : 90;
    b.style.transform = `translate(${THREE.MathUtils.clamp(x + inward * (w + near), w + 4, W - w - 4) - w}px,${THREE.MathUtils.clamp(y, 150 + h, H - h - 70) - h}px)`; b.classList.toggle('left', !right); }
  alarms.forEach((e, i) => { const on = playing && g.slots[i].state === 'tug'; e.hidden = !on; if (on) { const [x, y] = project(slotTop(i, 0.5)); e.style.transform = `translate(${x}px,${y}px) translate(-50%,-62%) rotate(${-14 + Math.abs(Math.sin(t * 13)) * 34}deg)`; } });
  const stuck = g.greedy.filter(p => p.phase === 'hooked').length; count.hidden = !g.holding; if (g.holding) { const [x, y, up] = gauge(); const w = g.timing(), now = stuck && w >= 0 && w < 2; count.textContent = !stuck ? 'ล่ออยู่' : now ? 'ชิ่งเลย!' : w === 2 ? 'เลยแล้ว!' : `ติดกับ ${stuck}/${g.greedy.length}`; count.classList.toggle('full', now); count.classList.toggle('late', !!stuck && w === 2); count.style.transform = `translate(${THREE.MathUtils.clamp(x, now ? 100 : 60, W - (now ? 100 : 60))}px,${y - up}px) translate(-50%,-50%)`; }
  slots.forEach((s, i) => {
    s.pad.visible = g.holding && g.hover === i && g.slots[i].state === 'ready';
  });
  ring.hidden = !(g.holding && g.hover !== null || g.holding && g.peak > 0); if (!ring.hidden) { const w = g.timing(); // มุมของวง = เวลา ช่วงเขียวแปลงด้วยเส้นเวลาเดียวกัน
    const view = g.ringView(); ring.style.setProperty('--lo', view.lo); ring.style.setProperty('--hi', view.hi); ring.classList.toggle('go', w === 0 || w === 1); const [x, y] = gauge(); ring.style.transform = `translate(${x}px,${y}px)`; ring.style.setProperty('--v', ringNow()); ring.style.setProperty('--c', w === 2 ? '#ff3b30' : w < 0 ? '#ffd60a' : '#2fd67b'); }
  if (!$('ghost').hidden) { const k = (t % 2.8) / 2.8, a = project(slotTop(3, 0.3)), b = project(slotTop(5, 0.3)), m = THREE.MathUtils.smoothstep(k, 0.55, 0.75); $('ghost').hidden = false; $('ghost').firstElementChild.style.transform = `translate(${a[0] + (b[0] - a[0]) * m}px,${a[1] + (b[1] - a[1]) * m}px) scale(${k < 0.08 || k > 0.86 ? 1.4 : 0.9})`; $('ghost').style.opacity = g.holding || k > 0.94 ? 0 : 1; }
}
let hudKey = '';
function drawHud() {
  const late = g.timeLeft <= 15 && g.started; $('time').textContent = g.timeLeft.toFixed(1);
  if (late && playing) { if (!hot) { hot = 1; big(L.BIG.last, true); A.playMusic(true, true); } const s = Math.ceil(g.timeLeft); if (s !== lastTick) { lastTick = s; if (s <= 10) A.sfx.tick(); } }
  const away = g.greedy.filter(p => p.phase === 'door' || p.phase === 'dog').reduce((m, p) => Math.max(m, p.t), 0); const doggo = away > 0 && g.greedy.some(p => p.phase === 'dog'); $('bell').classList.toggle('on', away > 0);
  $('bellText').textContent = away > 0 ? `แปะรัวๆ! ${away.toFixed(1)}` : g.bell >= BELL.need ? 'กดให้ทุกคนหันหลัง!' : `หลอกอีก ${BELL.need - g.bell} คน`;
  // แถบบอกว่าตอนนี้ควรทำอะไร เหลือเวลาเท่าไหร่
  $('guard').hidden = !g.guard;
  const promo = g.promo > 0, dark = g.dark > 0; const alert = g.alert > 0 && !(away > 0 || dark); $('now').hidden = !playing || !(away > 0 || dark || alert || promo); $('now').classList.toggle('promo', promo); $('now').classList.toggle('warn', alert);
  $('bell').hidden = !playing || !night.bell || g.promo > 0 || (g.bellUsed && !(away > 0));
  if (promo) { const [b, d, i] = $('now').children; b.textContent = 'PROMOTION! ป้ายขึ้นเองทั้งแผง'; d.textContent = `ตบมือให้ทัน! ${g.promo.toFixed(1)}`; i.style.transform = `scaleX(${g.promo / PROMO.time})`; }
  else if (!$('now').hidden) { const [b, d, i] = $('now').children, left = alert ? g.alert / night.alert.time : away > 0 ? away / (doggo ? DOG.time : BELL.time) : g.dark / DARK.time, sec = alert ? g.alert : away > 0 ? away : g.dark, head = alert ? (night.alert.type === 'manager' ? 'ผู้จัดการมองอยู่!' : 'ป้าบุก! 90% ทั้งร้าน') : doggo ? 'ทุกคนมัวแต่ดูหมา!' : away > 0 ? 'ทุกคนหันหลังแล้ว!' : 'ไฟดับ! ป้ามองไม่เห็นป้าย'; $('now').classList.toggle('dark', !alert && !(away > 0)); if (b.textContent !== head) b.textContent = head; d.textContent = `${!alert ? 'แตะของ แปะรัวๆ เลย' : night.alert.type === 'manager' ? 'ห้ามพลาด' : 'คะแนน ×5 รีบชิ่ง'} ${sec.toFixed(1)}`; i.style.transform = `scaleX(${Math.min(1, left)})`; }
  const key = [g.stats.saved, g.stats.fooled, g.bell, g.score, g.hearts, late].join(); if (key === hudKey) return; hudKey = key;
  $('saved').textContent = g.stats.saved; const full = g.bell >= BELL.need; if (night.bell && full && $('bell').disabled && playing) { A.sfx.ready(); if (!store.get('metBell', false)) { store.set('metBell', true); coach('กระดิ่งพร้อม! กดแล้วทุกคนหันไปดูประตู', 3.5); } } $('bell').disabled = !full; $('bell').style.setProperty('--v', g.bell / BELL.need);
  $('score').textContent = g.score.toLocaleString('en-US'); $('score').classList.toggle('minus', g.score < 0); $('time').parentElement.classList.toggle('late', late);
  $('hands').innerHTML = '✋'.repeat(g.hearts) + '<i>✋</i>'.repeat(night.hearts - g.hearts); $('hands').setAttribute('aria-label', `เหลือ ${g.hearts} มือ`);
}
function takePhoto(tag, { rank, slot }) {
  const img = document.createElement('canvas'), k = 960 / Math.max(canvas.width, 1); img.width = 960; img.height = canvas.height * k; img.getContext('2d').drawImage(canvas, 0, 0, img.width, img.height);
  if (slot != null) img.low = project(slotTop(slot, 0.2))[1] / H;
  shots[tag] = { rank, img };
}
let woofIn = 8, power = 1, last = 0, clock = 0, acc = 0;
// จอ 90/120Hz วาดถี่กว่าที่กติกาเดิน (60 ครั้ง/วิ): เกลี่ยค่าวงระหว่างสองจังหวะ จะได้ไม่ขยับๆ หยุดๆ
let ringWas = 0;
const ringAt = () => g.ringView().v;
const ringNow = () => { const v = ringAt(); return ringWas > v ? v : ringWas + (v - ringWas) * Math.min(1, Math.max(0, acc * 60)); };
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms; clock += dt;
  if (freeze > 0) freeze -= dt; else if (playing && !paused) for (acc += dt; acc >= 1 / 60 && !g.over; acc -= 1 / 60) { ringWas = ringAt(); g.tick(1 / 60); }
  for (const e of g.drain()) { ON[e.type]?.(e); tutorEvent(e); }
  tutorDraw(); if (clip && clip.t > clip.dur) nextScene();
  if (playing) A.tension(g.holding ? g.danger : 0);
  for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; w.t += dt; const k = Math.min(1, w.t / w.dur); w.fn(k); if (k === 1) { tweens.splice(i, 1); w.done?.(); } }
  // ไฟร้าน ประตู ไส้กรอกหมุน
  const lv = power, to = power = lv + (bright - lv) * (1 - Math.exp(-14 * dt)); sky.intensity = 1.9 * Math.max(0.34, to); sun.intensity = 2.4 * to; sky.color.set(to < 0.6 ? '#8fa4ff' : '#fff6e6'); eyeMat.emissiveIntensity = (1 - to) * 1.6; for (const [m, c] of shop.glow) m.color.copy(c).multiplyScalar(0.14 + 0.86 * to);
  shop.doors.forEach((d, i) => { const s = i ? 1 : -1; d.position.x += (s * (1.6 + doorOpen * 2.6) - d.position.x) * (1 - Math.exp(-6 * dt)); }); shop.rollers.forEach(r => { r.rotation.y += dt * 2; });
  const slow = freeze > 0 ? dt * 0.15 : dt; drawPeople(slow, clock); drawThug(slow, clock); drawCop(slow, clock); drawHand(dt, clock);
  catPool.forEach(cat => { const w = cat.walk; if (!w) return; w.t += dt; const k = Math.min(1, w.t / 1.1); cat.position.x = w.from + (w.to - w.from) * k; cat.position.y = 0.43 + Math.abs(Math.sin(w.t * 11)) * 0.06; cat.legs.forEach((l, i) => { l.rotation.z = Math.sin(w.t * 11 + (i === 1 || i === 2 ? Math.PI : 0)) * 0.6; }); if (k === 1) w.done(); });
  cats.forEach((cat, n) => { if (cat.visible) { cat.head.rotation.z = Math.sin(clock * 1.6 + n) * 0.1; cat.tail.rotation.x = 1.57 + Math.sin(clock * 3 + n) * 0.15; } });
  stroll(calm ? 0 : clock); door(dt);
  if (!$('brief').hidden) catDemo?.draw(clock);
  shake *= Math.exp(-7 * dt); lurch *= Math.exp(-2.2 * dt); const j = calm ? 0 : shake, l = calm ? 0 : lurch * Math.min(1, (1 - lurch) * 8);
  cam.position.set(eye.x + Math.sin(clock * 70) * j * 0.4, eye.y - l * 2.2 + Math.cos(clock * 61) * j * 0.4, eye.z - l * 3.4); cam.lookAt(aim); cam.rotation.z += l * 0.22; cam.updateMatrixWorld();
  if (clip) filmCam();
  renderer.render(scene, cam); for (const [tag, w] of Object.entries(wants)) if ((w.t -= dt) <= 0) { delete wants[tag]; takePhoto(tag, w); }
  if (bellDue && !--bellDue) hangBell(); drawOverlay(dt, clock); drawHud();
}

/* ---------- พักกะ ---------- */
function pause(on) {
  if (!playing || paused === on) return; paused = on; $('pause').hidden = !on; pid = null;
  if (on) { $('pauseInfo').innerHTML = `<b>เหลือ ${Math.ceil(g.timeLeft)} วิ</b><b>${g.score.toLocaleString('en-US')} แต้ม</b>`; g.cancel(); A.silence(); $('resume').focus({ preventScroll: true }); } else A.playMusic(true, !!hot);
}
// ออกกลางคัน กะนี้ไม่นับสถิติ
function quit() {
  playing = paused = false; A.silence(); coach(''); tut = null; $('tut').hidden = true; if (night.practice) pickNight(Math.min(unlocked, store.get('night', 1))); intro = true; viewShift(); newGame(); shop.sign.visible = false;
  for (const o of pops) o.el.remove(); pops.clear(); saying.clear(); doorOpen = 0;
  $('pause').hidden = $('hud').hidden = $('bell').hidden = $('ghost').hidden = true; $('start').hidden = false; document.body.classList.remove('playing'); record(); $('go').focus({ preventScroll: true });
}
$('hold').onclick = () => pause(true); $('resume').onclick = () => pause(false); $('restart').onclick = () => { $('pause').hidden = true; startShift(); }; $('quit').onclick = quit;

/* ---------- ปุ่ม ---------- */
$('bell').onpointerdown = e => { e.preventDefault(); A.unlock(); if (playing) g.ding(); };
// เส้นหนาตามนิ้วตอนลากเตะ
function kickLine(x1, y1, x2, y2) { const t = $('trail'); Object.entries({ x1, y1, x2, y2 }).forEach(([k, v]) => t.firstElementChild.setAttribute(k, v)); t.classList.remove('fade'); t.classList.add('on'); }
// เตะป้า: ลากผ่านเส้นไปทางไหนก็ได้ ป้าปลิวออกประตู (คีย์บอร์ดกดปุ่มได้เลย)
$('bully').onpointerdown = e => { e.preventDefault(); A.unlock(); if (!g.bully) return; if (g.bully.hp) { if (playing) g.whack(); return; } Object.assign(tug, { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }); try { $('bully').setPointerCapture(e.pointerId); } catch {} };
$('bully').onpointermove = e => { if (e.pointerId !== tug.id) return; tug.dx = e.clientX - tug.x; tug.dy = e.clientY - tug.y; kickLine(tug.x, tug.y, e.clientX, e.clientY); if (Math.hypot(tug.dx, tug.dy) > PULL) { tug.id = null; tug.dx = tug.dy = 0; if (playing) g.pull(); $('trail').classList.replace('on', 'fade'); } };
$('bully').onpointerup = $('bully').onpointercancel = () => { $('trail').classList.replace('on', 'fade'); tug.id = null; tug.dx = tug.dy = 0; };
$('bully').onclick = e => { if (!e.detail && playing) g.bully?.hp ? g.whack() : g.pull(); };
$('dog').onpointerdown = $('dog').onclick = e => { e.preventDefault(); A.unlock(); if (playing) g.point(); };
addEventListener('keydown', e => { if (e.code === 'Escape') { if (!$('leaf').hidden) $('leafClose').click(); else if (!$('book').hidden) $('bookBack').click(); else if (!$('rules').hidden) $('rulesBack').click(); else if (!$('stats').hidden) $('back').click(); else pause(!paused); } if (e.code === 'Space' && playing && !paused) { e.preventDefault(); g.ding(); } });
// กติกาเต็มเด้งให้อ่านก่อนเข้ากะครั้งแรก หลังจากนั้นเปิดอ่านเองได้
let rulesFrom = 'start';
const showRules = (from = 'start') => { rulesFrom = from; $('rules').hidden = false; $('start').hidden = true; document.body.classList.add('reading'); $('rules').scrollTop = 0; $('ready').focus({ preventScroll: true }); };
$('go').onclick = () => { A.unlock(); store.get('tutorDone', false) ? toBrief() : playClip(startPractice); };
$('watch').onclick = () => playClip(quit); $('practice').onclick = () => { A.unlock(); startPractice(); };
$('how').onclick = $('how2').onclick = () => { const from = $('end').hidden ? 'start' : 'end'; $('end').hidden = true; showRules(from); };
$('rulesBack').onclick = () => { $('rules').hidden = true; $(rulesFrom).hidden = false; document.body.classList.remove('reading'); $(rulesFrom === 'end' ? 'how2' : 'how').focus({ preventScroll: true }); };
$('ready').onclick = () => { $('rules').hidden = true; document.body.classList.remove('reading'); toBrief(); };
$('again').onclick = () => { if (won && NIGHTS[night.n]) pickNight(night.n + 1); toBrief(); };
$('record').onclick = showBook;
$('log').onclick = () => showStats('start'); $('log2').onclick = () => showStats('end');
const SPEAKER = 'M3 9v6h4l5.5 5V4L7 9z', muteLabel = () => { const off = A.isMuted(), b = $('mute'); b.className = 'round'; b.setAttribute('aria-label', off ? 'เปิดเสียง' : 'ปิดเสียง'); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SPEAKER}"/><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="${off ? 'M16 9.5l5 5M21 9.5l-5 5' : 'M15.5 9a4.2 4.2 0 0 1 0 6M18 6.2a8.2 8.2 0 0 1 0 11.6'}"/></svg>`; b.style.color = off ? '#ff8d84' : 'var(--tag)'; }; $('mute').onclick = () => { A.unlock(); A.toggleMute(); muteLabel(); }; muteLabel();
const cardBlob = () => new Promise(r => $('card').toBlob(r, 'image/png'));
const cardFile = b => new File([b], b.type === 'image/jpeg' ? 'yellow-tag.jpg' : 'yellow-tag.png', { type: b.type || 'image/png' });
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
// true = แชร์แล้วหรือคนกดยกเลิกเอง, false = เครื่องนี้แชร์ไม่ได้
async function shareCard(b, text) {
  const data = { files: [cardFile(b)], ...(text && { text }) }; if (!navigator.canShare?.(data)) return false;
  try { await navigator.share(data); return true; } catch (e) { return e.name === 'AbortError'; }
}
function download(b) { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = b.type === 'image/jpeg' ? 'ใบเตือนพนักงาน.jpg' : 'ใบเตือนพนักงาน.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
// ไอโฟนเซฟลงรูปภาพได้ผ่านหน้าแชร์เท่านั้น
$('save').onclick = async () => { const b = await cardBlob(); if (!(isIOS && await shareCard(b))) download(b); };
$('leafSave').onclick = async () => { const b = album[leaf].blob; if (!(isIOS && await shareCard(b))) download(b); };
$('leafShare').onclick = async () => { const b = album[leaf].blob; if (!await shareCard(b, `ได้ฉายา "${L.TITLE[album[leaf].title]?.[0]}" ${album[leaf].score.toLocaleString('en-US')} แต้ม`)) download(b); };
let shareNote = 0;
$('share').onclick = async () => {
  const say = t => { $('share').textContent = t; clearTimeout(shareNote); shareNote = setTimeout(() => { $('share').textContent = 'แชร์'; }, 2200); };
  const link = /^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname) ? '' : ' ' + location.origin + location.pathname, png = cardBlob();
  // คอมที่ไม่มีหน้าแชร์: ก๊อปรูปไว้ให้วางในแชต ถ้าก๊อปไม่ได้ค่อยเซฟเป็นไฟล์
  if (!navigator.canShare?.({ files: [cardFile(new Blob())] })) { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]); say('ก๊อปรูปแล้ว วางได้เลย'); } catch { download(await png); say('เซฟรูปให้แล้ว'); } return; }
  if (!await shareCard(await png, shareText + link)) { download(await png); say('เซฟรูปให้แล้ว'); }
};
document.addEventListener('visibilitychange', () => { if (document.hidden) { pid = null; g.cancel(); A.silence(); } else if (playing && !paused) A.playMusic(true, !!hot); });
if (new URLSearchParams(location.search).has('dev')) window.dev = { get g() { return g; }, project: i => project(slotTop(i, 0.35)), renderer, drawCard, frame };
document.body.classList.toggle('newbie', !store.get('tutorDone', false) && unlocked === 1);
pickNight(night.n);
newGame(); shop.sign.visible = false; record(); requestAnimationFrame(frame);
// เปิดเกมปุ๊บเล่นคลิปเลย: คนใหม่ดูเรื่องราว คนเก่าดูของใหม่ของคืนที่ค้างอยู่ (เสียงมาหลังแตะจอครั้งแรก)
if (!window.dev) { if (!store.get('tutorDone', false)) playClip(startPractice); else if (INTROS[night.n]) toBrief(); }
