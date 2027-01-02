import * as THREE from 'three';
import { RoundedBoxGeometry } from '../../vendor/RoundedBoxGeometry.js';
import { FOOD } from './lines.js';
import { bake } from './bake.js';

const mats = new Map();
export const mat = (color, opt = {}) => {
  const key = color + JSON.stringify(opt);
  if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...opt }));
  return mats.get(key);
};
const add = (parent, geo, m, x = 0, y = 0, z = 0, s = 1, rx = 0, ry = 0, rz = 0) => {
  const o = new THREE.Mesh(geo, typeof m === 'object' ? m : mat(m));
  o.position.set(x, y, z); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.rotation.set(rx, ry, rz);
  o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
};
const ball = new THREE.SphereGeometry(1, 20, 14), cube = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 18), cone = new THREE.ConeGeometry(1, 1, 16);
const rbox = (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, 3, r);

export function textTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const fitText = (c, text, x, y, max, size, weight = 800) => {
  do c.font = `${weight} ${size}px Kanit`; while (c.measureText(text).width > max && --size > 8);
  c.fillText(text, x, y);
};

/* ---------- ป้ายเหลือง ---------- */
const TAGC = { 20: ['#ffe45c', '#17323b'], 50: ['#ffd60a', '#d4141c'], 70: ['#ff9f1c', '#8c0d14'], 90: ['#e3122b', '#ffe45c'] }, tagMats = {};
export function yellowTag({ off, mult } = { off: 50, mult: 2 }) {
  const [bg, fg] = TAGC[off];
  tagMats[off] ??= new THREE.MeshStandardMaterial({ roughness: 0.6, map: textTexture(320, 220, (c, w, h) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 8; c.setLineDash([16, 9]); c.strokeRect(10, 10, w - 20, h - 20); c.setLineDash([]);
    c.fillStyle = fg; c.font = '800 40px Kanit'; c.textAlign = 'left'; c.fillText('ลดเลย', 30, 62); c.textAlign = 'right'; c.font = '800 48px Kanit'; c.fillText('×' + mult, w - 28, 64);
    c.textAlign = 'center'; c.font = '800 122px Kanit'; c.fillText(off + '%', w / 2, 182);
  }) });
  const side = mat(bg), g = new THREE.Group();
  add(g, new THREE.BoxGeometry(0.92, 0.04, 0.64), [side, side, tagMats[off], side, side, side]);
  return g;
}
// ปืนยิงป้ายราคา ปากกระบอกอยู่ที่ (0,0,0) ชี้ไปทางคน
export function priceGun() {
  const g = new THREE.Group(), red = mat('#e4572e', { roughness: 0.4 }), dark = mat('#22333b', { roughness: 0.4 });
  add(g, rbox(0.56, 0.44, 1.0, 0.13), red, 0, 0.24, 0.86); add(g, rbox(0.62, 0.18, 0.34, 0.06), dark, 0, 0.12, 0.44);
  add(g, cyl, mat('#fff3d6'), 0, 0.56, 0.92, [0.3, 0.3, 0.3], 0, 0, 1.57); add(g, cyl, dark, 0, 0.56, 0.92, [0.11, 0.34, 0.11], 0, 0, 1.57);
  add(g, rbox(0.3, 0.26, 0.95, 0.11), red, 0, 0.1, 1.65, 1, 0.42); g.trigger = add(g, rbox(0.16, 0.12, 0.5, 0.05), dark, 0, -0.12, 1.3, 1, 0.2);
  return g;
}

/* ---------- อาหาร ---------- */
const tray = (g, color, w = 1.5, d = 1.1) => { add(g, rbox(w, 0.14, d), color, 0, 0.07); add(g, rbox(w - 0.14, 0.04, d - 0.14, 0.02), mat(color, { roughness: 0.4 }), 0, 0.15); };
const rice = (g, x, z, s = 1) => { add(g, ball, '#fdf8ea', x, 0.17, z, [0.36 * s, 0.22 * s, 0.36 * s]); };
const bits = (g, n, colors, x, z, r, size) => { for (let i = 0; i < n; i++) { const a = i * 2.4, q = r * Math.sqrt((i + 0.5) / n); add(g, ball, colors[i % colors.length], x + Math.cos(a) * q, 0.22 + (i % 3) * 0.035, z + Math.sin(a) * q * 0.9, [size, size * 0.7, size * 0.85], 0, i); } };
const PILE = ['veg', 'pea', 'beans'];
// กองผักลูกกลมๆ ล้นตะกร้า
function pile(g, n, r, colors, extra) { for (let i = 0; i < n; i++) { const top = i / n, R = 0.66 * Math.sqrt(1 - top * 0.92), a = i * 2.4, q = R * Math.sqrt((i * 0.618) % 1), o = add(g, ball, colors[i % colors.length], Math.cos(a) * q, 0.1 + top * 0.42, Math.sin(a) * q * 0.74, r, (i % 5) * 0.3 - 0.6, 0, (i % 7) * 0.2 - 0.6); extra?.(o, i); } }
const FOOD_KEYS = Object.keys(FOOD);
const film = { transparent: true, opacity: 0.22, roughness: 0.1 };
const BUILD = {
  krapao(g) { tray(g, '#25211f'); rice(g, -0.36, 0.05, 1.1); bits(g, 16, ['#8a4a26', '#a35a2e', '#6e3a1e'], 0.36, 0.08, 0.32, 0.1); bits(g, 5, ['#2f7d32', '#c62828'], 0.36, 0.08, 0.3, 0.09);
    add(g, ball, '#fffdf5', -0.3, 0.36, 0.05, [0.3, 0.05, 0.27]); add(g, ball, mat('#ff9f1c', { roughness: 0.3 }), -0.3, 0.4, 0.05, [0.12, 0.09, 0.12]); },
  curry(g) { tray(g, '#f1efe9'); rice(g, -0.36, 0, 1.1); add(g, ball, mat('#d98324', { roughness: 0.25 }), 0.34, 0.16, 0, [0.36, 0.1, 0.38]); bits(g, 7, ['#b5651d', '#5b8c3a', '#e8b04b'], 0.34, 0, 0.24, 0.1); },
  sandwich(g) { const tri = new THREE.Shape([new THREE.Vector2(-0.6, 0), new THREE.Vector2(0.6, 0), new THREE.Vector2(0, 0.85)]);
    [['#f3dcae', -0.3, 0.12], ['#5fa845', -0.16, 0.05], ['#f7a8a8', -0.1, 0.09], ['#ffd54f', 0, 0.05], ['#f3dcae', 0.06, 0.12]].forEach(([c, z, d]) => add(g, new THREE.ExtrudeGeometry(tri, { depth: d, bevelEnabled: false }), c, 0, 0.04, z, [1, 0.86, 1], -0.8)); },
  bread(g) { add(g, rbox(1.25, 0.5, 0.62, 0.2), '#d9944a', 0, 0.3); for (let i = 0; i < 4; i++) add(g, ball, '#e8ad66', -0.45 + i * 0.3, 0.52, 0, [0.18, 0.15, 0.32]); add(g, cone, mat('#e53935', { roughness: 0.4 }), 0.76, 0.32, 0, [0.15, 0.3, 0.15], 0, 0, 1.57); },
  cake(g) { add(g, rbox(1.2, 0.06, 0.95, 0.03), '#d8b04a', 0, 0.04); [['#fff3e0', 0.2], ['#ef9a9a', 0.34], ['#fff3e0', 0.48]].forEach(([c, y]) => add(g, rbox(0.95, 0.14, 0.7, 0.04), c, 0, y)); add(g, rbox(0.99, 0.1, 0.74, 0.05), '#ffffff', 0, 0.58); add(g, ball, mat('#d81b3a', { roughness: 0.3 }), 0, 0.72, 0, [0.15, 0.17, 0.15]); },
  chips(g) { add(g, ball, mat('#e64a19', { roughness: 0.3 }), 0, 0.3, 0, [0.58, 0.27, 0.46]); [-1, 1].forEach(s => add(g, rbox(0.12, 0.05, 0.9, 0.02), mat('#ffca28', { roughness: 0.3 }), s * 0.58, 0.3)); add(g, ball, '#ffe082', 0, 0.5, 0.06, [0.32, 0.09, 0.26]); add(g, ball, '#f6b93b', 0.02, 0.57, 0.08, [0.19, 0.05, 0.15], 0, 0.4); },
  soda(g) { const b = mat('#9fd8ef', { transparent: true, opacity: 0.75, roughness: 0.1 }); [-0.36, 0, 0.36].forEach((x, i) => { add(g, cyl, b, x, 0.36, 0, [0.17, 0.6, 0.17]); add(g, cone, b, x, 0.76, 0, [0.17, 0.24, 0.17]); add(g, cyl, ['#1565c0', '#d32f2f', '#1565c0'][i], x, 0.88, 0, [0.075, 0.1, 0.075]); add(g, cyl, '#ffffff', x, 0.38, 0, [0.178, 0.24, 0.178]); add(g, cyl, '#1565c0', x, 0.38, 0, [0.181, 0.09, 0.181]); }); },
  veg(g) { pile(g, 19, 0.17, ['#9ccc65', '#aed581', '#8bc34a', '#dcedc8'], (o, i) => add(o, cone, '#4c8c2f', 0, 0.85, 0, [0.5, 0.35, 0.5], 0, i)); },
  pea(g) { pile(g, 46, 0.1, ['#3f8f2e', '#58a83c', '#2f7a26', '#6fbf4a']); },
  beans(g) { for (let i = 0; i < 16; i++) add(g, new THREE.CapsuleGeometry(0.045, 1.05, 3, 6), i % 3 ? '#4f9d3a' : '#7cc05a', (i % 4 - 1.5) * 0.05, 0.16 + Math.floor(i / 6) * 0.09, -0.32 + (i % 6) * 0.13, 1, 0, (i % 5 - 2) * 0.09, 1.57); add(g, rbox(0.12, 0.34, 0.85, 0.05), '#e4572e', 0.1, 0.26, 0); },
  pie(g) { add(g, cyl, '#c9ced0', 0, 0.08, 0, [0.66, 0.1, 0.56]); add(g, cyl, '#d98f3e', 0, 0.2, 0, [0.62, 0.2, 0.52]); add(g, cyl, mat('#8e2433', { roughness: 0.3 }), 0, 0.31, 0, [0.52, 0.04, 0.43]); for (let i = 0; i < 4; i++) { add(g, rbox(1.08, 0.06, 0.1, 0.03), '#eeb765', 0, 0.35, -0.3 + i * 0.2); add(g, rbox(0.1, 0.06, 0.9, 0.03), '#eeb765', -0.36 + i * 0.24, 0.36, 0); } const r = add(g, new THREE.TorusGeometry(0.58, 0.07, 8, 28), '#eeb765', 0, 0.32, 0, [1, 0.84, 1], 1.57); r.castShadow = true; },
  friedrice(g) { tray(g, '#25211f'); add(g, ball, '#f0cf8a', 0, 0.16, 0, [0.58, 0.32, 0.42]); for (let i = 0; i < 34; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 34); add(g, ball, ['#f7dfa6', '#c9764a', '#f7dfa6', '#5fa845', '#ffb93b'][i % 5], Math.cos(a) * q * 0.5, 0.16 + 0.31 * Math.sqrt(Math.max(0, 1 - q * q * 0.75)), Math.sin(a) * q * 0.36, i % 5 === 1 ? 0.085 : 0.05); } [0, 1, 2].forEach(i => add(g, cyl, '#9ccc65', 0.55, 0.22 + i * 0.03, -0.24 + i * 0.2, [0.14, 0.03, 0.14], 0.3)); },
  foithong(g) { tray(g, '#fffaf0'); for (let k = 0; k < 6; k++) { const x = (k % 3 - 1) * 0.42, z = k < 3 ? -0.22 : 0.24; for (let i = 0; i < 5; i++) add(g, new THREE.TorusGeometry(0.15 - i * 0.012, 0.028, 6, 18), i % 2 ? '#ffb000' : '#ffc93b', x, 0.2 + i * 0.045, z, [1, 1, 1], 1.45 + (i % 3) * 0.12, (i % 2) * 0.2); } },
  redcurry(g) { add(g, ball, mat('#fffaf0', { roughness: 0.4 }), 0, 0.26, 0, [0.68, 0.32, 0.54]); add(g, cyl, mat('#d9481f', { roughness: 0.2 }), 0, 0.42, 0, [0.6, 0.12, 0.47]); [['#7cb342', -0.25, 0.1], ['#b5653a', 0.15, -0.15], ['#7cb342', 0.28, 0.14], ['#b5653a', -0.05, 0.22], ['#b5653a', -0.22, -0.2]].forEach(([c, x, z]) => add(g, ball, c, x, 0.49, z, [0.13, 0.07, 0.1])); [[-0.05, 0], [0.35, -0.08]].forEach(([x, z]) => add(g, new THREE.CapsuleGeometry(0.03, 0.22, 3, 6), '#e3122b', x, 0.51, z, 1, 1.57, 0, x * 3)); add(g, ball, '#2f7d32', 0.08, 0.52, 0.06, [0.12, 0.03, 0.07], 0, 0.6); },
  meat(g) { tray(g, '#fafafa'); for (let i = 0; i < 5; i++) { add(g, rbox(0.3, 0.1, 0.85, 0.05), mat('#c62839', { roughness: 0.4 }), -0.5 + i * 0.25, 0.24, 0, 1, 0, 0, 0.35); add(g, rbox(0.05, 0.03, 0.75, 0.01), '#ffd9d9', -0.52 + i * 0.25, 0.31, 0, 1, 0, 0.1, 0.35); } add(g, rbox(1.4, 0.3, 1.0, 0.06), mat('#ffffff', film), 0, 0.27); },
  // ของหรู ราคาแรง
  spaghetti(g) { add(g, cyl, '#ffffff', 0, 0.06, 0, [0.68, 0.08, 0.56]); for (let i = 0; i < 26; i++) add(g, new THREE.TorusGeometry(0.12 + (i % 4) * 0.05, 0.026, 6, 20), i % 3 ? '#f4cf6a' : '#e9b94a', Math.cos(i * 2.4) * 0.14, 0.13 + (i % 7) * 0.035, Math.sin(i * 2.4) * 0.12, 1, 1.57 + (i % 5 - 2) * 0.16, (i % 3 - 1) * 0.2); add(g, ball, mat('#c62a1c', { roughness: 0.3 }), 0, 0.38, 0, [0.28, 0.12, 0.24]); [[-0.12, 0.05], [0.13, -0.04], [0.02, 0.12]].forEach(([x, z]) => add(g, ball, '#7a3518', x, 0.47, z, 0.09)); add(g, ball, '#3f8f2e', 0.03, 0.52, -0.02, [0.13, 0.025, 0.08], 0, 0.6); },
  steak(g) { add(g, rbox(1.45, 0.1, 1.05, 0.05), '#5a3a22', 0, 0.05); add(g, cyl, mat('#2b2b30', { roughness: 0.35, metalness: 0.5 }), 0, 0.13, 0, [0.64, 0.07, 0.46]); add(g, ball, mat('#6b2f17', { roughness: 0.45 }), -0.08, 0.25, 0, [0.46, 0.15, 0.32]); [-0.3, -0.12, 0.06, 0.24].forEach(x => add(g, rbox(0.055, 0.02, 0.48, 0.01), '#2a1208', x - 0.05, 0.39, 0, 1, 0, 0.5)); add(g, rbox(0.17, 0.08, 0.17, 0.02), '#ffe08a', -0.05, 0.44, 0, 1, 0, 0.4); [-0.16, 0.02, 0.18].forEach(z => add(g, new THREE.CapsuleGeometry(0.045, 0.3, 3, 8), '#4f9d3a', 0.45, 0.22, z, 1, 0, 0.5, 1.57)); add(g, ball, mat('#d8321f', { roughness: 0.3 }), 0.4, 0.24, -0.26, 0.11); },
  truffle(g) { add(g, cyl, '#d8b04a', 0, 0.04, 0, [0.72, 0.05, 0.58]); add(g, cyl, '#ffffff', 0, 0.09, 0, [0.66, 0.05, 0.53]); add(g, cyl, mat('#1f2a44', { roughness: 0.3 }), 0, 0.3, 0, [0.52, 0.36, 0.44]); add(g, new THREE.TorusGeometry(0.52, 0.04, 8, 32), mat('#d8b04a', { metalness: 0.6, roughness: 0.3 }), 0, 0.49, 0, [1, 0.85, 1], 1.57); add(g, cyl, mat('#ead9b0', { roughness: 0.2 }), 0, 0.47, 0, [0.48, 0.04, 0.4]); [[-0.14, 0.04], [0.12, -0.08], [0.08, 0.14]].forEach(([x, z], i) => add(g, cyl, '#3a2a20', x, 0.51 + i * 0.008, z, [0.14, 0.025, 0.11], 0.2, i, 0.15)); add(g, ball, '#4c8c2f', -0.04, 0.54, -0.1, [0.07, 0.02, 0.04], 0, 0.8); },
};
// ตะกร้าพลาสติกแบบตลาดนัด
const BASKET = ['#ef6f9c', '#7d6bd0', '#2f8fd0', '#f08a24', '#e4572e', '#35a08a'];
const holes = color => textTexture(256, 64, (c, w, h) => { c.fillStyle = color; c.fillRect(0, 0, w, h); c.fillStyle = '#2b1a2266'; for (let i = 0; i < 16; i++) for (let r = 0; r < 3; r++) c.fillRect(i * 16 + 4, r * 18 + 8, 8, 12); });
const wallGeo = new THREE.CylinderGeometry(0.93, 0.7, 0.36, 32, 1, true), rimGeo = new THREE.TorusGeometry(0.93, 0.05, 8, 36), baseGeo = new THREE.CylinderGeometry(0.7, 0.7, 0.05, 32), weave = {};
function basket(g, color) {
  weave[color] ??= (t => { t.wrapS = THREE.RepeatWrapping; t.repeat.x = 2; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, side: THREE.DoubleSide }); })(holes(color));
  const b = new THREE.Group(), m = mat(color, { roughness: 0.45 }); b.scale.z = 0.76; g.add(b);
  add(b, wallGeo, weave[color], 0, 0.2); add(b, rimGeo, m, 0, 0.38, 0, 1, 1.57); add(b, baseGeo, m, 0, 0.04);
}
// กรอบทองรอบตะกร้าของแพง
export function goldRing() { const r = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.07, 8, 40), mat('#ffc400', { emissive: '#8a6200', metalness: 0.5, roughness: 0.25 })); r.rotation.x = Math.PI / 2; r.scale.y = 0.76; r.position.y = 0.42; return r; }
// สร้างครั้งเดียวต่อชนิดแล้วโคลน (ใช้รูปทรงกับวัสดุร่วมกัน) ช่องบนแผงเปลี่ยนของตลอด จะได้ไม่กินแรมเพิ่มเรื่อยๆ
const foods = new Map();
export function food(kind, label = true) {
  const key = kind + label; if (!foods.has(key)) foods.set(key, makeFood(kind, label));
  return foods.get(key).clone();
}
function makeFood(kind, label) {
  const g = new THREE.Group(), f = new THREE.Group(); BUILD[kind](f); f.position.y = PILE.includes(kind) ? 0.1 : 0.2; f.scale.setScalar(PILE.includes(kind) ? 1 : 0.8); g.add(f);
  if (label) basket(g, BASKET[FOOD_KEYS.indexOf(kind) % BASKET.length]);
  if (label) {
    const [name, price] = FOOD[kind];
    const m = new THREE.MeshStandardMaterial({ roughness: 0.7, map: textTexture(256, 72, (c, w, h) => {
      c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#17323b'; c.textBaseline = 'middle'; c.textAlign = 'left'; fitText(c, name, 12, h / 2 + 2, 154, 40);
      c.textAlign = 'right'; fitText(c, `${price}.-`, w - 10, h / 2 + 2, 66, 32, 500);
    }) });
    const e = mat('#d8d3c4'); add(g, new THREE.BoxGeometry(1.36, 0.38, 0.04), [e, e, e, e, m, e], 0, 0.3, 0.8, 1, -0.5);
  }
  bake(f); g.children.forEach(c => { if (c.isGroup && c !== f) bake(c); });
  return g;
}

/* ---------- คน ---------- */
const UP = new THREE.Vector3(0, 1, 0), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3();
const limb = (m, a, b, r) => { v3.subVectors(b, a); const l = v3.length() || 0.001; m.position.addVectors(a, b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, v3.divideScalar(l)); m.scale.set(r, l, r); };
export function makeHand(skin) {
  const h = new THREE.Group(), m = mat(skin);
  add(h, rbox(0.34, 0.15, 0.36, 0.07), m);
  h.fingers = [-0.125, -0.042, 0.042, 0.125].map((x, i) => { const p = new THREE.Group(); p.position.set(x, 0, 0.15); add(p, new THREE.CapsuleGeometry(0.043, i === 0 || i === 3 ? 0.14 : 0.2, 4, 8), m, 0, 0, 0.12, 1, 1.57); h.add(p); return p; });
  add(h, new THREE.CapsuleGeometry(0.05, 0.14, 4, 8), m, 0.21, 0, 0.05, 1, 1.57, 0, -0.7);
  return h;
}
const checks = () => textTexture(128, 128, c => { c.fillStyle = '#c0392b'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff66' : '#1a237e77'; c.fillRect(i * 16, 0, 8, 128); c.fillRect(0, i * 16, 128, 8); } });
const flowers = (bg, fg) => textTexture(256, 256, c => { c.fillStyle = bg; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 26; i++) { const x = i * 97 % 256, y = i * 61 % 256; c.fillStyle = fg[i % fg.length]; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + 9 * Math.cos(k * 1.257), y + 9 * Math.sin(k * 1.257), 7, 0, 7); c.fill(); } c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); } });
const cloth = map => new THREE.MeshStandardMaterial({ map, roughness: 0.85 });

export const LOOK = {
  auntie: { skin: '#c98d62', cloth: () => cloth(flowers('#6b3f86', ['#e59ad0', '#b98be0', '#f3c6e6'])), fat: 1.18, extra(h, b) { for (let i = 0; i < 22; i++) { const a = i * 2.4, y = 0.12 + (i / 22) * 0.52, r = 0.56 * Math.sqrt(1 - ((y - 0.1) / 0.72) ** 2); add(h, ball, i % 4 ? '#4b3a37' : '#6a5550', Math.cos(a) * r, y, Math.sin(a) * r * 0.85 - 0.12, 0.2); } glasses(h, '#7a1f3d'); beads(b, '#f1e7d0'); } },
  uncle: { skin: '#a9714b', cloth: () => mat('#f4f1e8'), fat: 1.1, extra(h, b) { [-1, 1].forEach(s => add(h, ball, '#b9b9b9', s * 0.48, 0.08, -0.12, [0.12, 0.2, 0.26])); add(h, ball, '#b9b9b9', 0, 0.02, -0.4, [0.4, 0.2, 0.15]); add(h, rbox(0.34, 0.09, 0.08, 0.04), '#9a9a9a', 0, -0.2, 0.53); const s = cloth(checks()); add(b, rbox(0.34, 1.2, 0.12, 0.05), s, -0.36, 0.85, 0.42, 1, -0.16); add(b, rbox(0.36, 0.14, 0.9, 0.06), s, -0.36, 1.42, 0); } },
  boss: { skin: '#e0ab83', cloth: () => mat('#c2202f'), fat: 1.24, extra(h, b) { add(h, ball, '#201718', 0, 0.2, -0.12, [0.58, 0.46, 0.5]); add(h, ball, '#201718', 0, 0.78, -0.12, [0.32, 0.36, 0.32]); add(h, new THREE.TorusGeometry(0.26, 0.05, 8, 20), '#f2b705', 0, 0.56, -0.12, 1, 1.57); [-1, 1].forEach(s => { add(h, cyl, mat('#17191c', { roughness: 0.2 }), s * 0.22, 0.36, 0.4, [0.18, 0.05, 0.15], 1.1); add(h, ball, mat('#f2b705', { metalness: 0.6, roughness: 0.3 }), s * 0.53, -0.16, 0, 0.08); }); add(h, ball, '#b71c1c', 0, -0.27, 0.49, [0.13, 0.05, 0.05]); beads(b, mat('#f2b705', { metalness: 0.6, roughness: 0.3 })); } },
  creator: { skin: '#efc09b', cloth: () => cloth(flowers('#2a8f86', ['#ff8fab', '#ffffff', '#ffd6a5'])), fat: 1.14, extra(h, b) {   // ป้าสายคอนเทนต์
    const hair = '#4a2a22';
    add(h, ball, hair, 0, 0.18, -0.14, [0.58, 0.52, 0.5]); add(h, ball, hair, 0, 0.74, -0.14, 0.24);
    for (let k = 0; k < 9; k++) { const a = -1.4 + k * 0.35; add(h, ball, hair, Math.sin(a) * 0.45, 0.3 + Math.cos(a) * 0.28, 0.16, 0.17); }
    [-1, 1].forEach(s => { add(h, new THREE.TorusGeometry(0.14, 0.02, 8, 24), '#d12a5b', s * 0.21, 0.05, 0.57); add(h, ball, '#fff', s * 0.54, -0.17, 0.02, 0.08); add(h, ball, '#f29a9a', s * 0.3, -0.14, 0.42, [0.1, 0.07, 0.04]); });
    add(h, ball, '#d12a5b', 0, -0.27, 0.49, [0.13, 0.05, 0.05]); beads(b, '#fff6e8');
    add(b, rbox(0.34, 0.6, 0.06, 0.04), '#17191c', 0.42, 0.95, 0.62, 1, -0.2, -0.3); add(b, new THREE.TorusGeometry(0.15, 0.03, 8, 24), new THREE.MeshBasicMaterial({ color: '#fffbe0' }), 0.4, 1.38, 0.62);
  } },
  rider: { skin: '#b57c54', cloth: () => mat('#e8590c'), fat: 1.0, extra(h, b) { add(h, new THREE.SphereGeometry(0.64, 24, 14, 0, 6.3, 0, 1.75), mat('#e8590c', { roughness: 0.3 }), 0, 0.12, -0.06); add(h, rbox(0.9, 0.08, 0.3, 0.04), '#2b2b2b', 0, 0.3, 0.5, 1, -0.2); [-1, 1].forEach(s => add(h, rbox(0.06, 0.6, 0.12, 0.03), '#2b2b2b', s * 0.5, -0.2, 0.1)); add(b, rbox(1.06, 0.14, 0.86, 0.06), mat('#f4f4d0', { emissive: '#777755' }), 0, 0.75, 0); } },
  gossip: { skin: '#d6a077', cloth: () => cloth(flowers('#5c8a3a', ['#ffe08a', '#fff3cf', '#c8e08a'])), fat: 1.16, extra(h, b) {
    add(h, ball, '#5a4038', 0, 0.16, -0.12, [0.57, 0.5, 0.5]);
    // โรลม้วนผมเต็มหัว
    [[-0.3, 0.52, 0.2], [0, 0.6, 0.24], [0.3, 0.52, 0.2], [-0.32, 0.6, -0.12], [0, 0.7, -0.1], [0.32, 0.6, -0.12], [-0.54, 0.24, 0], [0.54, 0.24, 0]].forEach(([x, y, z], i) => { const c = i % 2 ? '#6cc5e8' : '#ff6fa8'; add(h, cyl, c, x, y, z, [0.14, 0.27, 0.14], 0, 0, 1.57 - x * 0.7); add(h, cyl, '#5a4038', x, y, z, [0.145, 0.1, 0.145], 0, 0, 1.57 - x * 0.7); });
    [-1, 1].forEach(s => { add(h, ball, '#f29a9a', s * 0.3, -0.12, 0.42, [0.1, 0.07, 0.04]); add(h, ball, '#fff', s * 0.54, -0.17, 0.02, 0.08); }); add(h, ball, '#d12a5b', 0, -0.27, 0.49, [0.13, 0.05, 0.05]); beads(b, '#ff6fa8');
  } },
  student: { skin: '#e2b08a', cloth: () => mat('#fffdf6'), fat: 0.86, extra(h, b) { add(h, ball, '#1d1a1f', 0, 0.16, -0.1, [0.56, 0.48, 0.5]); for (let i = 0; i < 5; i++) add(h, ball, '#1d1a1f', -0.3 + i * 0.15, 0.34, 0.36, [0.12, 0.16, 0.1]); add(b, rbox(0.15, 0.72, 0.05, 0.03), '#1b2a5a', 0, 0.95, 0.5, 1, -0.16); [-1, 1].forEach(s => add(b, rbox(0.14, 1.15, 0.08, 0.03), '#5b6b3a', s * 0.34, 0.85, 0.44, 1, -0.16)); } },
  mom: { skin: '#d9a27a', cloth: () => mat('#7fb7d6'), fat: 0.95, extra(h, b) { add(h, ball, '#4a2c20', 0, 0.12, -0.12, [0.57, 0.5, 0.5]); add(h, ball, '#4a2c20', 0.1, 0.34, -0.56, [0.2, 0.2, 0.3]); add(b, ball, '#f6e7c8', 0, 0.62, 0.5, [0.42, 0.42, 0.32]); add(b, ball, '#f0c3a0', 0, 1.0, 0.62, 0.26); add(b, ball, '#4a2c20', 0, 1.13, 0.56, [0.22, 0.16, 0.2]); } },
  guard: { skin: '#94613f', cloth: () => mat('#33538c'), fat: 1.0, extra(h, b) { add(h, cyl, '#1b2a4a', 0, 0.38, -0.02, [0.56, 0.26, 0.54]); add(h, cyl, '#24365e', 0, 0.54, -0.02, [0.64, 0.1, 0.62]); add(h, rbox(0.7, 0.05, 0.32, 0.02), '#101010', 0, 0.28, 0.5, 1, 0.25); const gold = mat('#f2c230', { metalness: 0.6, roughness: 0.3 }); add(h, ball, gold, 0, 0.42, 0.52, [0.09, 0.09, 0.03]); add(b, ball, gold, -0.3, 1.0, 0.5, [0.1, 0.12, 0.04]); } },
};
// ป้ามหาภัย: ผมตีกระบังสูง แว่นดำ เสื้อลายเสือ
LOOK.bully = { skin: '#c4895f', cloth: () => cloth(textTexture(256, 256, c => { c.fillStyle = '#d99a2b'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 44; i++) { const x = i * 89 % 256, y = i * 53 % 256; c.fillStyle = '#7a4a12'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.strokeStyle = '#1c1208'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 12, i % 6, i % 6 + 4.2); c.stroke(); } })), fat: 1.34, extra(h, b) {
  const hair = '#2a1712';
  add(h, ball, hair, 0, 0.16, -0.14, [0.6, 0.55, 0.52]);
  add(h, ball, hair, 0, 0.66, 0.2, [0.44, 0.36, 0.34], -0.35); // กระบังโป่งเหนือหน้าผาก
  add(h, ball, hair, 0, 0.6, -0.24, [0.5, 0.34, 0.4]);
  [-1, 1].forEach(s => { add(h, ball, hair, s * 0.5, 0.02, -0.14, [0.2, 0.38, 0.28]); add(h, rbox(0.34, 0.2, 0.06, 0.07), mat('#08080a', { roughness: 0.08, metalness: 0.5 }), s * 0.21, 0.07, 0.57, 1, 0, s * 0.16, s * 0.1); add(h, rbox(0.04, 0.05, 0.5, 0.01), '#f2b705', s * 0.45, 0.11, 0.3, 1, 0, s * -0.12); add(h, new THREE.TorusGeometry(0.11, 0.025, 8, 18), '#f2b705', s * 0.55, -0.22, 0.02); });
  add(h, rbox(0.14, 0.035, 0.03, 0.01), '#f2b705', 0, 0.11, 0.6);
  add(h, ball, '#c4142e', 0, -0.28, 0.49, [0.15, 0.06, 0.05]);
  beads(b, '#f2b705');
} };
// มนุษย์ลุง: หัวล้านกลาง แว่นดำ หนวดเฟิ้ม สร้อยทองเส้นเบ้อเร่อ
LOOK.lung = { skin: '#a9714b', cloth: () => mat('#7b2d3a'), fat: 1.34, extra(h, b) {
  [-1, 1].forEach(s => { add(h, ball, '#2b2522', s * 0.48, 0.08, -0.12, [0.14, 0.24, 0.3]); add(h, rbox(0.34, 0.2, 0.06, 0.07), mat('#08080a', { roughness: 0.08, metalness: 0.5 }), s * 0.21, 0.07, 0.57, 1, 0, s * 0.16); add(h, rbox(0.3, 0.11, 0.09, 0.05), '#17100c', s * 0.13, -0.19, 0.54, 1, 0, 0, s * -0.3); });
  add(h, ball, '#2b2522', 0, 0.02, -0.4, [0.42, 0.24, 0.18]);
  add(h, rbox(0.14, 0.04, 0.03, 0.01), '#17100c', 0, 0.11, 0.6);
  const gold = mat('#f2b705', { metalness: 0.7, roughness: 0.25 });
  beads(b, gold); add(b, new THREE.TorusGeometry(0.33, 0.045, 10, 30), gold, 0, 1.2, 0.42, 1, -0.5); add(b, ball, gold, 0, 0.86, 0.6, [0.11, 0.13, 0.05]);
} };
// ป้าแม่ค้าตลาด (มาตั้งแต่คืน 5): ผมดัดสีม่วง ผ้ากันเปื้อนแดง
LOOK.vendor = { skin: '#c99068', cloth: () => cloth(flowers('#1f6f8b', ['#ffd60a', '#ff8fab', '#ffffff'])), fat: 1.55, extra(h, b) {
  const hair = '#cfccc8', lip = '#d0102f';
  add(h, ball, hair, 0, 0.18, -0.14, [0.63, 0.55, 0.54]); add(h, ball, hair, 0, 0.57, 0.14, [0.47, 0.17, 0.3], -0.3);   // ผมบ๊อบระบ่าสีเทาขาว + หน้าม้า
  [-1, 1].forEach(s => add(h, rbox(0.26, 0.96, 0.62, 0.12), mat(hair), s * 0.55, -0.15, -0.06, 1, 0, 0, s * 0.09));
  [-1, 1].forEach(s => { add(h, ball, '#f29a9a', s * 0.3, -0.13, 0.42, [0.1, 0.07, 0.04]); add(h, new THREE.TorusGeometry(0.09, 0.022, 8, 18), '#f2b705', s * 0.6, -0.66, 0.08); });
  add(h, ball, lip, 0, -0.235, 0.49, [0.17, 0.06, 0.07]); add(h, ball, lip, 0, -0.34, 0.48, [0.15, 0.07, 0.07]);   // ปากแดงหนา
  add(h, ball, '#c99068', 0, -0.46, 0.22, [0.34, 0.14, 0.26]); [-1, 1].forEach(s => { add(h, ball, '#c99068', s * 0.3, -0.32, 0.24, [0.14, 0.12, 0.15]);   // เหนียง แก้มย้อยนิดๆ
    add(h, rbox(0.018, 0.13, 0.02, 0.008), '#9c6a48', s * 0.22, -0.24, 0.515, 1, 0, 0, s * 0.45); });   // ร่องแก้ม
  add(b, rbox(0.66, 0.8, 0.12, 0.05), '#c2202f', 0, 0.62, 0.68, 1, -0.12);
  add(b, rbox(0.1, 1.5, 0.05, 0.02), '#7a3b14', -0.08, 1.0, 0.76, 1, -0.12, 0, -1.0);   // สายย่ามพาดอก
  add(b, rbox(0.56, 0.62, 0.26, 0.1), '#c8702a', -0.76, 0.56, 0.66, 1, 0, -0.25); ['#c2202f', '#ffd60a', '#1f7a4d'].forEach((c, k) => add(b, rbox(0.58, 0.07, 0.28, 0.02), c, -0.76, 0.7 - k * 0.14, 0.66, 1, 0, -0.25));   // ถุงย่ามลายขวาง
} };
LOOK.fake = LOOK.gossip; // ป้าปลอมตัวเป็นคนจำเป็น จับได้จากโรลม้วนผม
function glasses(h, c) { [-1, 1].forEach(s => add(h, new THREE.TorusGeometry(0.17, 0.03, 8, 22), c, s * 0.21, 0.04, 0.53)); add(h, rbox(0.1, 0.03, 0.03, 0.01), c, 0, 0.06, 0.56); }
function beads(b, m) { for (let i = 0; i < 11; i++) { const a = -1.25 + i * 0.25; add(b, ball, m, Math.sin(a) * 0.36, 1.42 - Math.cos(a) * 0.24, 0.32 + Math.cos(a) * 0.12, 0.066); } }

export const eyeMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3, emissive: '#fff7c2', emissiveIntensity: 0 });
const torsoGeo = new THREE.LatheGeometry([[0, -0.6], [0.5, -0.6], [0.52, 0], [0.55, 0.6], [0.58, 1.1], [0.48, 1.38], [0.2, 1.52], [0, 1.54]].map(p => new THREE.Vector2(...p)), 24);
export class Person {
  constructor(id, x, z, y = 0) {
    const L = LOOK[id], root = this.root = new THREE.Group(); this.id = id; root.position.set(x, y, z);
    const body = this.body = new THREE.Group(); root.add(body);
    const c = L.cloth(); this.fat = L.fat;
    add(body, torsoGeo, c, 0, 0, 0, [L.fat, 1, L.fat * 0.8]);
    add(body, cyl, L.skin, 0, 1.58, 0, [0.17, 0.3, 0.17]);
    const h = this.head = new THREE.Group(); h.position.y = 2.12; body.add(h);
    add(h, ball, L.skin, 0, 0, 0, [0.52, 0.58, 0.52]); add(h, ball, L.skin, 0, -0.06, 0.53, [0.08, 0.11, 0.1]);
    [-1, 1].forEach(s => add(h, ball, L.skin, s * 0.51, -0.02, 0, [0.08, 0.14, 0.1]));
    this.eyes = [-1, 1].map(s => { const e = add(h, ball, eyeMat, s * 0.2, 0.06, 0.43, [0.13, 0.13, 0.08]); const p = add(h, ball, mat('#17120f', { roughness: 0.2 }), s * 0.2, 0.06, 0.5, 0.055); p.castShadow = false; return { e, p, s }; });
    this.brows = [-1, 1].map(s => add(h, rbox(0.23, 0.05, 0.05, 0.02), '#2a1d18', s * 0.21, 0.25, 0.48));
    this.mouth = add(h, ball, '#5a1a1c', 0, -0.28, 0.47, [0.12, 0.025, 0.04]);
    L.extra(h, body);
    // ตัวคนหนึ่งมีหลายสิบชิ้น รวมหัวกับลำตัวที่ไม่ขยับรายชิ้น (ตา คิ้ว ปาก ยังขยับได้)
    bake(body); bake(h, true, new Set([...this.eyes.flatMap(x => [x.e, x.p]), ...this.brows, this.mouth]));
    this.arms = [-1, 1].map(s => { const a = { s, up: add(root, cyl, c), low: add(root, cyl, L.skin), sh: add(root, ball, c, 0, 0, 0, 0.22), el: add(root, ball, L.skin, 0, 0, 0, 0.125), hand: makeHand(L.skin), pos: new THREE.Vector3(s * 0.62, 0.32, 0.75), goal: new THREE.Vector3() }; a.mark = add(a.hand, ball, new THREE.MeshBasicMaterial({ color: '#e3122b' }), 0, 0.075, 0.02, [0.13, 0.02, 0.15]); a.mark.castShadow = false; a.mark.visible = false; root.add(a.hand); a.pos.copy(this.rest(s, a.goal)); return a; });
    this.hurt = 0; this.spin = 0; this.lean = 0; this.turn = 0; this.mood = 0; this.open = 0; this.dizzy = 0; this.seed = x * 3 + z;
  }
  rest(s, out) { const p = this.root.position; return p.z > -2 ? out.set(s * 0.55 * this.fat, 0.36 - p.y, -0.8 - p.z) : out.set(s * 0.75 * this.fat, 0.1, 0.35); }
  // look: จุดในฉากที่ตามอง, reach: {to, side} จุดที่มือพุ่งไป, speed: ความไวแขน
  update(dt, t, { look, reach, lean = 0, mood = 0, open = 0, speed = 10, shake = 0, dizzy = 0, spin = 0 }) {
    const k = r => 1 - Math.exp(-r * dt), r = this.root; this.spin += (spin - this.spin) * k(9); r.rotation.y = this.spin;
    this.lean += (lean - this.lean) * k(speed); this.mood += (mood - this.mood) * k(12); this.open += (open - this.open) * k(16); this.dizzy += (dizzy - this.dizzy) * k(8);
    const lookL = v1.copy(look).sub(r.position), turn = THREE.MathUtils.clamp(Math.atan2(lookL.x, lookL.z + 1.6), -0.7, 0.7);
    this.turn += (turn - this.turn) * k(10);
    this.body.rotation.set(this.lean, this.turn * 0.25, Math.sin(t * 1.4 + this.seed) * 0.02 + Math.sin(t * 9) * 0.06 * this.dizzy);
    this.head.rotation.set(0.28 - this.lean * 0.55, this.turn * 0.8, Math.sin(t * 11 + this.seed) * 0.28 * this.dizzy);
    const px = Math.sin(this.turn) * 0.06, blink = (t * 0.7 + Math.abs(this.seed) * 1.7) % 3.1 < 0.09 ? 0.1 : 1;
    for (const { e, p, s } of this.eyes) { const wide = 1 + this.open * 0.35; e.scale.set(0.13 * wide, 0.13 * wide * blink, 0.08); p.position.set(s * 0.2 + px + Math.cos(t * 14 + s) * 0.06 * this.dizzy, 0.03 + Math.sin(t * 14 + s) * 0.06 * this.dizzy, 0.5); p.scale.setScalar(0.055 * (blink < 1 ? 0.1 : 1)); }
    this.brows.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z = s * this.mood * 0.5; b.position.y = 0.25 + this.open * 0.08 - this.mood * 0.03; });
    this.mouth.scale.set(0.12 - this.open * 0.02, 0.025 + this.open * 0.11, 0.04);
    this.body.updateMatrix();
    this.hurt = Math.max(0, this.hurt - dt);
    for (const a of this.arms) {
      a.mark.visible = this.hurt > 0;
      if (reach && (reach.side === a.s || reach.both)) { a.goal.copy(reach.to).sub(r.position); if (reach.both) a.goal.x += a.s * (reach.spread ?? 0.25); } else this.rest(a.s, a.goal);
      if (shake) { a.goal.x += Math.sin(t * 47 + this.seed) * 0.05 * shake; a.goal.y += Math.sin(t * 39 + a.s) * 0.05 * shake; }
      a.pos.lerp(a.goal, k(speed));
      const sh = a.sh.position.set(a.s * 0.56 * this.fat, 1.2, 0).applyMatrix4(this.body.matrix);
      const el = a.el.position.addVectors(sh, a.pos).multiplyScalar(0.5); const stretch = Math.max(0, 1.7 - sh.distanceTo(a.pos)); el.x += a.s * (0.1 + stretch * 0.35); el.y += 0.12 + stretch * 0.1;
      limb(a.up, sh, el, 0.18); limb(a.low, el, a.pos, 0.115);
      a.hand.position.copy(a.pos); v2.subVectors(a.pos, el); a.hand.rotation.set(0.25, Math.atan2(v2.x, v2.z), 0, 'YXZ'); a.hand.scale.set(-a.s * 1.05, 1.05, 1.05);
      const curl = reach && reach.side === a.s ? 0.15 + Math.sin(t * 16) * 0.2 * (shake ? 1 : 0) : 0.55; a.hand.fingers.forEach((f, i) => { f.rotation.x = curl + i * 0.05; });
    }
  }
  headPos(out) { return this.head.getWorldPosition(out); }
}

// สีแมว: ส้ม ดำ ขาว เทาลาย สลับกันมา
export const CAT_COATS = [{ o: '#e8913a', d: '#c46f22' }, { o: '#2e2a2b', d: '#453e40', eye: '#ffd60a' }, { o: '#f4efe6', d: '#d9cfc0' }, { o: '#8d9296', d: '#4f555a' }];
export function makeCat({ o, d, eye = '#3a2212' } = CAT_COATS[0]) {
  const g = new THREE.Group();
  add(g, ball, o, 0, 0.36, 0, [0.68, 0.36, 0.44]); [-0.3, 0, 0.3].forEach(x => add(g, new THREE.TorusGeometry(0.36, 0.035, 6, 20, 2.4), d, x, 0.36, 0, [1, 1, 1], 0, 1.57, 0.37));
  const h = g.head = new THREE.Group(); h.position.set(-0.52, 0.52, 0.2); g.add(h);
  add(h, ball, o, 0, 0, 0, [0.32, 0.28, 0.28]); [-1, 1].forEach(s => { add(h, cone, o, s * 0.19, 0.28, 0, [0.11, 0.2, 0.08], 0, 0, -s * 0.25); add(h, rbox(0.12, 0.025, 0.02, 0.01), eye, s * 0.12, 0.03, 0.27); add(h, ball, '#fff4e2', s * 0.06, -0.09, 0.24, [0.09, 0.07, 0.07]); });
  add(h, ball, '#e57373', 0, -0.03, 0.29, [0.04, 0.03, 0.03]);
  g.tail = add(g, new THREE.TorusGeometry(0.36, 0.08, 8, 20, 2.6), o, 0.5, 0.18, 0.26, 1, 1.57, 0, 2.6);
  // ขาโผล่เฉพาะตอนเดิน
  g.legs = [[-0.38, 0.2], [0.38, 0.2], [-0.38, -0.2], [0.38, -0.2]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, 0.18, z); l.visible = false; g.add(l); add(l, cyl, o, 0, -0.16, 0, [0.09, 0.34, 0.09]); add(l, ball, '#fff4e2', -0.04, -0.33, 0, [0.12, 0.07, 0.11]); return l; });
  return g;
}

// ขาหน้ากางเล็บ โผล่ตอนโดดข่วน
export function catPaws({ o } = CAT_COATS[0]) {
  const g = new THREE.Group();
  [-1, 1].forEach(s => { const a = new THREE.Group(); a.position.set(s * 0.5 - 0.2, 0.75, 0.35); a.rotation.z = -s * 0.5; g.add(a); add(a, ball, o, 0, 0, 0, [0.13, 0.36, 0.13]); add(a, ball, '#fff4e2', 0, 0.36, 0.03, [0.2, 0.17, 0.15]); [-0.11, 0, 0.11].forEach(x => add(a, cone, '#ffffff', x, 0.53, 0.1, [0.035, 0.16, 0.035])); });
  return g;
}
// แก๊งหมาหน้าเซเว่น: ขาว น้ำตาลเข้ม น้ำตาลหน้าดำหูตก
const COATS = [{ b: '#efe6d6', w: '#fffaf0', ear: '#dcc7ad', up: true }, { b: '#5b4034', w: '#4a332a', ear: '#4a332a', up: true }, { b: '#a87443', w: '#3a2a22', ear: '#5b4030', up: false }];
export function makeDog(n) {
  const g = new THREE.Group(), { b, w, ear, up } = COATS[n];
  add(g, ball, b, 0, 0.66, 0, [0.76, 0.44, 0.44]); add(g, ball, b, 0.42, 0.78, 0, [0.42, 0.44, 0.4]); add(g, new THREE.TorusGeometry(0.33, 0.055, 8, 22), '#d4141c', 0.62, 0.95, 0.03, 1, 0, 1.3, 0.5);
  g.legs = [[-0.42, 0.24], [0.42, 0.24], [-0.42, -0.24], [0.42, -0.24]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, 0.45, z); g.add(l); add(l, cyl, b, 0, -0.2, 0, [0.12, 0.45, 0.12]); add(l, ball, w, 0.04, -0.39, 0, [0.16, 0.09, 0.13]); return l; });
  const h = g.head = new THREE.Group(); h.position.set(0.8, 1.2, 0.14); h.rotation.y = -1.05; g.add(h);
  add(h, ball, b, 0, 0, 0, [0.4, 0.37, 0.36]); add(h, ball, w, 0.32, -0.1, 0, [0.27, 0.17, 0.19]); add(h, ball, '#17110e', 0.56, -0.03, 0, [0.07, 0.06, 0.08]); g.tongue = add(h, ball, '#f2707f', 0.46, -0.27, 0, [0.06, 0.13, 0.08]);
  [-1, 1].forEach(s => { up ? add(h, cone, ear, -0.03, 0.42, s * 0.21, [0.13, 0.34, 0.08], s * 0.25) : add(h, ball, ear, -0.04, 0.2, s * 0.33, [0.13, 0.24, 0.08], s * 0.5); add(h, ball, '#fffaf0', 0.31, 0.1, s * 0.15, 0.075); add(h, ball, '#17110e', 0.365, 0.1, s * 0.155, 0.045); });
  g.tail = new THREE.Group(); g.tail.position.set(-0.7, 0.85, 0); g.add(g.tail); add(g.tail, new THREE.TorusGeometry(0.19, 0.075, 8, 16, 4.4), b, 0, 0.16, 0);
  return g;
}

/* ---------- ร้านในซอยไทย ---------- */
const nightSoi = () => textTexture(1024, 1024, (c, W, H) => {
  const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#141a3c'); sky.addColorStop(0.55, '#4b2f63'); sky.addColorStop(0.75, '#c2614f'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff3c9'; c.beginPath(); c.arc(800, 170, 52, 0, 7); c.fill();
  [['#2b2b4d', 0, 330, 250], ['#3a2f52', 250, 250, 210], ['#26304e', 460, 380, 240], ['#352b4a', 700, 300, 324]].forEach(([f, x, y, w], n) => { c.fillStyle = f; c.fillRect(x, y, w, H); for (let i = 0; i < 12; i++) { c.fillStyle = (i * 7 + n) % 3 ? '#ffd98a' : '#171a33'; c.fillRect(x + 28 + (i % 3) * (w / 3.4), y + 40 + Math.floor(i / 3) * 84, 40, 50); } });
  [['นวดเท้า', '#ff5fa2', 40, 520], ['หมูปิ้ง', '#ffb52e', 560, 590], ['ซักผ้า', '#59e3d2', 780, 480]].forEach(([t, k, x, y]) => { c.font = '800 54px Kanit'; const w = c.measureText(t).width + 36; c.fillStyle = '#15172e'; c.fillRect(x, y, w, 80); c.strokeStyle = k; c.lineWidth = 6; c.strokeRect(x, y, w, 80); c.fillStyle = k; c.fillText(t, x + 18, y + 58); });
  // เสาไฟกับสายไฟพันกันแบบไทยแท้
  c.fillStyle = '#0d1020'; c.fillRect(352, 60, 26, 900); c.fillRect(270, 110, 190, 14); c.fillRect(290, 170, 150, 12); c.lineWidth = 5; c.strokeStyle = '#0d1020';
  for (let i = 0; i < 17; i++) { c.beginPath(); c.moveTo(-10, 90 + i * 13); c.quadraticCurveTo(180, 190 + i * 17, 365, 118 + i * 7); c.quadraticCurveTo(700, 220 + (i * 31 % 150), W + 10, 80 + i * 16); c.stroke(); }
  for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(365 + (i % 2) * 16, 205 + i * 9, 32 + i * 5, 0, 7); c.stroke(); }
  c.fillStyle = '#23233c'; c.fillRect(0, 830, W, 200); c.fillStyle = '#e8b04a'; for (let i = 0; i < 6; i++) c.fillRect(i * 190, 925, 100, 12);
  // หมาซอย
  c.fillStyle = '#c98a4b'; c.beginPath(); c.ellipse(610, 835, 74, 36, 0, 0, 7); c.fill(); c.beginPath(); c.arc(690, 800, 32, 0, 7); c.fill(); c.beginPath(); c.moveTo(668, 780); c.lineTo(676, 744); c.lineTo(694, 772); c.fill(); [560, 588, 636, 660].forEach(x => c.fillRect(x, 850, 14, 46)); c.lineWidth = 13; c.strokeStyle = '#c98a4b'; c.beginPath(); c.arc(532, 806, 28, 0.4, 3.6); c.stroke();
});
const banner = (text, bg, fg) => new THREE.MeshBasicMaterial({ map: textTexture(512, 200, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; fitText(c, text, w / 2, h / 2, w - 50, 96); }) });
export function makeStore() {
  const g = new THREE.Group(), glow = g.glow = []; const lit = m => (glow.push([m, m.color.clone()]), m);
  // ชั้นลดราคา ปูผ้าน้ำมันลายตารางแบบร้านข้าวแกง
  const oil = textTexture(512, 512, c => { c.fillStyle = '#f7efdc'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { c.fillStyle = '#e8937b3d'; c.fillRect(i * 64, 0, 32, 512); c.fillRect(0, i * 64, 512, 32); } }); oil.wrapS = oil.wrapT = THREE.RepeatWrapping; oil.repeat.set(1.6, 1.4);
  add(g, new THREE.BoxGeometry(7.3, 0.5, 6.1), new THREE.MeshStandardMaterial({ map: oil, roughness: 0.5 }), 0, -0.27, 1.9);
  add(g, new THREE.BoxGeometry(34, 0.5, 6.1), '#8a5a3c', 0, -0.33, 1.9);
  add(g, new THREE.BoxGeometry(34, 5, 0.3), '#b5452f', 0, -2.8, 5.1); add(g, rbox(34, 0.16, 0.36, 0.05), mat('#f7efdc', { roughness: 0.4 }), 0, 0.0, 5.0);
  const front = banner('ของดี ป้ายเหลือง', '#b5452f', '#ffd60a'); lit(front); const fb = add(g, new THREE.PlaneGeometry(4.4, 1.3), front, 0, -1.3, 5.27); fb.castShadow = false;
  add(g, new THREE.BoxGeometry(34, 0.26, 0.12), '#f7efdc', 0, 0.1, -1.0);
  // ผนังกับพื้นกระเบื้อง
  add(g, new THREE.PlaneGeometry(50, 30), '#f0dfc0', 0, 5, -6.45); add(g, new THREE.BoxGeometry(50, 0.6, 0.1), '#2a9d8f', 0, 6.95, -6.38); add(g, new THREE.BoxGeometry(50, 0.22, 0.12), '#e4572e', 0, 6.5, -6.38);
  // ประตูอัตโนมัติ มองเห็นซอย
  const soi = lit(new THREE.MeshBasicMaterial({ map: nightSoi() })); add(g, new THREE.PlaneGeometry(6.6, 6.6), soi, 0, 2.9, -6.35).castShadow = false;
  const frame = '#d9e2df', pane = mat('#bfe6ea', { transparent: true, opacity: 0.16, roughness: 0.05 }); [-3.3, 3.3].forEach(x => add(g, new THREE.BoxGeometry(0.26, 6.8, 0.3), frame, x, 2.9, -6.2)); add(g, new THREE.BoxGeometry(6.8, 0.34, 0.4), frame, 0, 6.2, -6.2);
  g.doors = [-1, 1].map(s => { const d = new THREE.Group(); d.position.set(s * 1.6, 2.9, -6.1); g.add(d); add(d, new THREE.BoxGeometry(3.1, 6.4, 0.04), pane).castShadow = false; [-1.52, 1.52].forEach(x => add(d, new THREE.BoxGeometry(0.1, 6.4, 0.1), frame, x));
    add(d, new THREE.BoxGeometry(3, 0.16, 0.05), '#2a9d8f', 0, 0.25, 0.04); add(d, new THREE.BoxGeometry(3, 0.1, 0.05), '#e4572e', 0, 0.02, 0.04); add(d, new THREE.BoxGeometry(3, 0.1, 0.05), '#ffd60a', 0, 0.48, 0.04);
    add(d, new THREE.BoxGeometry(0.12, 1.5, 0.12), '#f7f7f2', -s * 1.3, 0.3, 0.14); [-0.45, 0.45].forEach(y => add(d, new THREE.BoxGeometry(0.1, 0.1, 0.14), '#30424a', -s * 1.3, 0.3 + y, 0.07));
    const sign = add(d, new THREE.PlaneGeometry(1.5, 0.6), lit(banner(s < 0 ? 'ยินดีต้อนรับ' : 'เปิด 24 ชม.', '#fffdf6', s < 0 ? '#1f7a5c' : '#d4141c')), 0, 1.35, 0.06); sign.castShadow = false;
    return d; });
  // บันไดหน้าร้าน หมาโผล่ขึ้นมาจากตรงนี้ (เห็นเฉพาะจอแนวตั้ง)
  g.step = new THREE.Group(); g.add(g.step); add(g.step, new THREE.BoxGeometry(6.34, 2.9, 0.2), '#a9a6a0', 0, 0.85, -4.95); add(g.step, new THREE.BoxGeometry(6.34, 0.12, 0.26), '#ffd60a', 0, 2.3, -4.95);
  // ตู้แช่น้ำสองข้าง
  const bottle = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.15, 0.72, 10), new THREE.MeshStandardMaterial({ roughness: 0.3 }), 2 * 5 * 16), m = new THREE.Matrix4(), c = new THREE.Color(), hues = ['#d9b8ab', '#b3cdb6', '#e3d6a8', '#c3b8d4', '#dcc0cc', '#b0c4d8', '#efe9da'] /* สีจางๆ ไม่แย่งสายตาจากของบนแผง */; let i = 0;
  [-1, 1].forEach(s => { const cool = lit(new THREE.MeshBasicMaterial({ color: '#bdeef2' })); add(g, new THREE.BoxGeometry(6.3, 6.6, 0.1), cool, s * 6.75, 2.9, -6.25).castShadow = false; for (let r = 0; r < 5; r++) { add(g, new THREE.BoxGeometry(6.2, 0.07, 0.6), '#f4fbfa', s * 6.75, -0.1 + r * 1.22, -5.95); for (let k = 0; k < 16; k++) { bottle.setMatrixAt(i, m.makeTranslation(s * 6.75 - 2.8 + k * 0.373, 0.3 + r * 1.22, -5.9)); bottle.setColorAt(i++, c.set(hues[(Math.floor(k / 4) + r * 2 + (s > 0 ? 3 : 0)) % 7])); } }
    [-3.1, 0, 3.1].forEach(x => add(g, new THREE.BoxGeometry(0.14, 6.7, 0.2), '#30424a', s * 6.75 + x, 2.9, -5.5)); });
  g.add(bottle);
  // ตู้ซาลาเปา
  const bun = new THREE.Group(); bun.position.set(-5.3, 0, 0.4); g.add(bun); add(bun, rbox(2.2, 0.2, 1.7), '#c9ced0', 0, 0.02); [0.85, 1.65].forEach(y => { add(bun, new THREE.BoxGeometry(2, 0.05, 1.5), '#c9ced0', 0, y - 0.42); for (let k = 0; k < 8; k++) { add(bun, ball, '#fffaf0', -0.72 + (k % 4) * 0.48, y - 0.24, k < 4 ? 0.35 : -0.35, [0.22, 0.17, 0.22]); add(bun, ball, ['#e4572e', '#7cb342'][k % 2], -0.72 + (k % 4) * 0.48, y - 0.06, k < 4 ? 0.35 : -0.35, 0.035); } });
  add(bun, new THREE.BoxGeometry(2.1, 1.9, 1.6), pane, 0, 1.0).castShadow = false; add(bun, rbox(2.2, 0.55, 1.7), '#e4572e', 0, 2.15); const bs = lit(banner('ซาลาเปา', '#e4572e', '#fffaf0')); add(bun, new THREE.PlaneGeometry(1.9, 0.5), bs, 0, 2.15, 0.87).castShadow = false; bun.rotation.y = 0.35;
  // ไส้กรอกหมุน
  const roll = new THREE.Group(); roll.position.set(5.3, 0.1, 0.5); roll.rotation.y = -0.35; g.add(roll); add(roll, rbox(2.4, 0.4, 1.8), '#30424a', 0, 0.1); g.rollers = []; for (let k = 0; k < 6; k++) { add(roll, cyl, mat('#dfe5e6', { metalness: 0.5, roughness: 0.3 }), 0, 0.36, -0.7 + k * 0.28, [0.1, 2.1, 0.1], 0, 0, 1.57); if (k < 5) g.rollers.push(add(roll, new THREE.CapsuleGeometry(0.12, 1.3, 4, 10), k % 2 ? '#c4532d' : '#a63d22', (k % 2) * 0.2 - 0.1, 0.55, -0.56 + k * 0.28, 1, 0, 0, 1.57)); }
  const rs = lit(banner('ไส้กรอก แถมคำด่า', '#ffd60a', '#b5452f')); add(roll, new THREE.PlaneGeometry(2.2, 0.6), rs, 0, 1.25, -0.8).castShadow = false;
  // ป้ายหน้าร้าน กล่องไฟ
  const sign = lit(new THREE.MeshBasicMaterial({ map: textTexture(1024, 230, (x, w, h) => { x.fillStyle = '#ffd60a'; x.fillRect(0, 0, w, h); x.fillStyle = '#b5452f'; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, 'เซเว้นนี้ ใครหลับอด', w / 2, h / 2 + 4, 940, 130); }) }));
  g.sign = new THREE.Group(); g.sign.position.set(0, 7.6, -5.9); g.add(g.sign); add(g.sign, rbox(7.6, 1.95, 0.4, 0.1), '#b5452f').castShadow = false; add(g.sign, new THREE.PlaneGeometry(7.2, 1.62), sign, 0, 0, 0.22).castShadow = false;
  g.lights = []; for (let k = 0; k < 16; k++) { const b = add(g.sign, ball, lit(new THREE.MeshBasicMaterial({ color: k % 2 ? '#fff6c8' : '#ff7a59' })), -3.6 + (k % 8) * 1.03, k < 8 ? 0.98 : -0.98, 0.2, 0.09); b.castShadow = false; g.lights.push(b); }
  // ของตกแต่งร้านที่อยู่นิ่ง รวมเป็นก้อน (ลูกกลิ้งไส้กรอกหมุนเองเลยเว้นไว้)
  [g, ...g.doors, g.step, g.sign, bun].forEach(o => bake(o)); bake(roll, true, new Set(g.rollers));
  return g;
}
