// กติกาล้วนๆ ไม่มีภาพ ไม่มีเสียง: ฉากกับเทสต์ใช้ตัวเดียวกัน
// weights = โอกาสออกป้าย 20/50/70/90%, rage = ป้าคว้ามือไวขึ้นกี่เท่า, cats = แมวกี่ตัว, darkEvery = ไฟดับซ้ำทุกกี่วิ
// bully = ป้ามหาภัยเดินมาชกของ ต้องดึงออกก่อนถึง (every = เว้นกี่วิ, walk = เวลาเดินมาถึง, times = มากี่รอบต่อกะ)
// fakes = มีป้าปลอมตัวเป็นคนจำเป็น, alert = ช่วงพิเศษที่มาเป็นรอบๆ, endless = เล่นจนมือหมดหรือเวลาหมด (gain = วิที่ได้ต่อชิ้น)
// คืนหลังๆ ไม่มีป้าย 90% โผล่มั่ว ได้เฉพาะช่วงป้าบุกสั้นๆ
const LATE = [0.3, 0.42, 0.28, 0];
// darks = ไฟดับกี่รอบต่อคืน (ไม่ใส่ = ไม่ดับ), promo = ช่วงเจ้าของร้านแปะเองทั้งแผง
// คืนละ 1 อย่างใหม่ ของเก่าสะสมไป คืน 8 รวมของที่เคยเจอ ไม่เพิ่มกฎใหม่
// ปิดไว้ก่อน (โค้ดยังอยู่): ผู้จัดการ ของกรอบทอง/รปภ. และชี้หมา (หมาเหลือเป็นตัวประดับ)
const PAL = { first: 20, every: 35, walk: 2.8, times: 2 };
// คืน 4-7: ป้ามหาภัยสลับกับมนุษย์ลุง (ลุงลากไม่ออก ต้องตีให้ครบ hits) และมีป้าบุกเป็นรอบๆ
const DUO = { first: 16, every: 24, walk: 2.8, times: 2, alt: true, hits: 3 }, SURGE = { type: 'rush', every: 20, time: 3 };
const MIX = [0.25, 0.4, 0.23, 0.12];
export const NIGHTS = [
  { n: 1, name: 'กะแรก', time: 60, goal: 11, darks: 2, darkEvery: 22, scoreGoal: 65000, bonus: 6, hearts: 3, weights: [1, 0, 0, 0], soft: true, heatMax: 0,
    icon: '🏷️', tip: 'กดค้าง → รอเขียว → ลากไปปล่อยอีกชิ้น' },
  { n: 2, name: 'ป้ายลดแรง', time: 60, goal: 12, scoreGoal: 74000, bonus: 6, hearts: 3, weights: MIX,
    icon: '💸', tip: 'ลดเยอะ = คะแนนคูณเยอะ หลอกหลายคนยิ่งพุ่ง' },
  { n: 3, name: 'แมวมา!', time: 65, goal: 13, scoreGoal: 76000, bonus: 6, hearts: 3, weights: MIX, cats: 1,
    icon: '🐈', tip: 'ห้ามแปะแมว! โดนข่วน หัก 500' },
  { n: 4, name: 'ป้ามหาภัย', rage: 1.03, time: 70, goal: 15, scoreGoal: 78000, bonus: 6, hearts: 3, weights: MIX, cats: 1, bully: DUO, alert: SURGE,
    icon: '👟', tip: 'เห็นจุดเหลืองบนตัวป้า → กดค้างแล้วลากเหวี่ยงออก' },
  { n: 5, name: 'กระดิ่งช่วยชีวิต', rage: 1.06, time: 75, goal: 16, scoreGoal: 80000, bonus: 6, hearts: 3, weights: MIX, cats: 1, bully: DUO, alert: SURGE, bell: true,
    icon: '🔔', tip: 'กระดิ่งสว่าง → กด! ทุกคนหันหลัง แปะรัวๆ' },
  { n: 6, name: 'คนจำเป็น', rage: 1.09, time: 80, goal: 18, scoreGoal: 82000, bonus: 6, hearts: 3, weights: LATE, cats: 1, bully: DUO, alert: SURGE, bell: true, needy: true,
    icon: '💗', tip: 'ล่อป้าไปทางอื่น → แปะในกรอบชมพูให้เขา' },
  { n: 7, name: 'PROMOTION!', rage: 1.12, time: 90, goal: 22, scoreGoal: 84000, bonus: 6, hearts: 3, weights: LATE, cats: 1, bully: DUO, alert: SURGE, bell: true, needy: true, promo: { first: 24, every: 36, times: 2 },
    icon: '📣', tip: 'ป้ายขึ้นทั้งแผง → ตบมือป้ารัวๆ' },
  { n: 8, name: 'มหาโปรวันสิ้นโลก', time: 115, goal: 25, scoreGoal: 86000, bonus: 6, hearts: 3, weights: LATE, cats: 2, bully: PAL, bell: true, needy: true, fakes: true, promo: { first: 22, every: 32, times: 3 }, rage: 1.3,
    icon: '🔥', tip: 'มาครบแก๊ง! หัวมีโรลม้วนผม = ตัวปลอม อย่าแปะให้' },
  { n: 9, name: 'กะไม่รู้จบ', time: 50, goal: Infinity, scoreGoal: Infinity, bonus: 0, hearts: 3, endless: true, gain: 1.5, survive: 90, heatMax: 2, weights: LATE, cats: 1, bell: true, needy: true, promo: { first: 30, every: 38, times: Infinity },
    icon: '♾️', tip: 'แปะติดได้เวลาเพิ่ม อยู่ให้นานที่สุด' },
];
// รอบสอนเล่น: ไม่จับเวลา ไม่หักคะแนน ไม่เสียมือ
export const PRACTICE = { n: 0, name: 'รอบสอน', time: 99, goal: Infinity, scoreGoal: Infinity, bonus: 0, hearts: 3, weights: [1, 0, 0, 0], soft: true, heatMax: 0, practice: true };
export const NIGHT = NIGHTS[0];
export const CURE = 0.75;        // วินาทีที่ป้ายต้องรอดมือคนก่อนนับว่าได้
export const STEAL_PENALTY = 1;  // วินาทีที่หายไปเมื่อโดนฉก
export const SLAP_BONUS = 1;     // วินาทีที่ได้เมื่อตีมือทัน เฉพาะป้ายที่หลอกคนได้ ไม่งั้นแปะมั่วแล้วตบวนได้ไม่จบ
export const SAVE_POINTS = 50;   // แปะติดหนึ่งชิ้น
export const SLAP_POINTS = 500;  // คะแนนเมื่อตีมือทัน เฉพาะป้ายที่หลอกคนได้ (แปะตรงๆ ได้ 100)
export const TUG = 0.65;         // ช่วงยื้อของ แตะทันได้ของคืน
export const NEEDY = ['student', 'mom', 'guard'];
export const TRICK = { cut: 500, time: 3 };  // แปะให้ป้าปลอมตัว
export const SCOLD = 3;                      // วิที่หายเพิ่ม ถ้าพลาดตอนผู้จัดการมอง
export const BULLY = { gain: 1000, cut: 300, time: 2 }; // ดึงทันได้แต้ม ไม่ทันเสียของ แต้ม และเวลา
export const PACE = 1.21; // ความเร็วจังหวะหลอก
export const RUSH = { rage: 1.1, react: 0.8 }; // ช่วงป้าบุก: ป้ายเป็น 90% ทั้งร้าน คะแนน ×5 แต่ป้าไวสุด
// Promotion: ป้ายขึ้นเองทั้งแผง ป้ารุมคนละชิ้น เหลื่อมกันทีละ gap วิ แต่ละมือยื้อ tug วิ (คนสุดท้ายจบพอดี time)
export const PROMO = { time: 2.5, lead: 0.35, gap: 0.24, tug: 0.95, gain: 200, cut: 200 };
export const BELL = { need: 8, time: 2.6 };   // หลอกครบกี่คนถึงกดกริ่งได้ และหันไปนานแค่ไหน
// โดนหักคะแนน ติดลบได้: bare = แปะตรงๆ ไม่ได้หลอกใครแล้วโดนฉก, stolen = หลอกได้บ้างแต่ยังโดนฉก (คูณตามป้าย)
export const LOSE = { bare: 1800, stolen: 100, grabbed: 500, cat: 500 };
// แมวแวะมาไม่บ่อย: visits = รวมต่อคืน (หารตามจำนวนตัว), gap = เว้นกี่วิ, stay = นอนกี่วิ
export const CAT = { visits: 3, gap: 18, stay: 7 };
// จุดเป๊ะบนวงแหวน: ต้องลากหนีตอนเกจอยู่ในช่วงนี้ถึงหลอกติด core = สัดส่วนตรงกลางที่ได้โบนัส bonus เท่า
export const PERFECT = { from: 0.3, spread: 0.3, width: [0.28, 0.2], core: 0.4, bonus: 1.2 };
export const FAR = 0.4; // ลากห่างจากชิ้นที่ล่อ ได้คะแนนเพิ่มช่องละ 40% (ติดกัน ×1, มุมตรงข้าม ×1.7)
export const MAX_POINTS = 10000; // เพดานคะแนนต่อการแปะหนึ่งครั้ง
// ยิ่งนานยิ่งยาก: ตัวคูณ [ต้นกะ, ท้ายกะ] ของเวลาที่ป้าหันทัน ความไวคว้ามือ และเวลามึน
export const RAMP = { full: 75, react: [1.12, 0.88], rage: [0.9, 1.5], stun: [1.12, 0.88], steps: [28, 52] };
export const DOG = { from: 15, span: 18, gap: 30, peeks: 3, show: 2, hide: 0.8, time: 2.8 };  // คืนละครั้ง โผล่ 3 แว้บ ข้างแผงกับหน้าประตู ชี้ทันตอนโผล่ ทุกคนหันไปดู
export const DARK = { from: 22, span: 14, time: 2.5 };
const REFILL = 0.9, GRAB_LOCK = 1.5;

// ป้ายยิ่งลดเยอะ คะแนนยิ่งเบิ้ล คนยิ่งติดกับไว (lure) และคว้ามือไว (rage)
export const TAGS = [
  { off: 20, mult: 1, lure: 1, rage: 1, weight: 0.36 },
  { off: 50, mult: 2, lure: 1.1, rage: 1.1, weight: 0.36 },
  { off: 70, mult: 3, lure: 1.25, rage: 1.3, weight: 0.19 },
  { off: 90, mult: 5, lure: 1.5, rage: 1.65, weight: 0.09 },
];

export const FOODS = ['krapao', 'curry', 'sandwich', 'bread', 'cake', 'chips', 'soda', 'veg', 'meat', 'pea', 'beans', 'pie', 'friedrice', 'foithong', 'redcurry', 'spaghetti', 'steak', 'truffle'];

// ของแพง: แปะติดในคืนที่มีป้ามหาภัย ได้ รปภ. มาไล่ป้าให้ 1 ครั้ง
export const PRICEY = ['spaghetti', 'steak', 'truffle'];
export const PRICEY_STOCK = { rate: 0.08, bonus: 500 };   // ของแพงออกไม่บ่อย บนชั้นมีได้ทีละชิ้น
export const GUARD = { after: 0.8 };        // ป้าเดินมากี่วิ รปภ. ถึงเข้าชาร์จ (ให้ทันเห็นตัว)

export const COL = 2.2, ROW = 1.85;
export const slotPos = i => ({ x: (i % 3 - 1) * COL, z: Math.floor(i / 3) * ROW });

export const GREEDY = [
  { id: 'auntie', x: -1.95, back: 0, slow: 0.85, react: 0.36, fav: 'veg' },
  { id: 'uncle', x: 0, back: 0, slow: 1.15, react: 0.58, fav: 'curry' },
  { id: 'boss', x: 1.95, back: 0, slow: 0.95, react: 0.42, fav: 'meat' },
  { id: 'creator', x: -1.0, back: 1, slow: 1.05, react: 0.52, fav: 'cake' },
  { id: 'gossip', x: 1.0, back: 1, slow: 0.8, react: 0.34, fav: 'krapao' },
  { id: 'vendor', x: -2.5, back: 1, slow: 0.9, react: 0.4, fav: 'pie', from: 6 }, // ป้าเพิ่มคืนท้ายๆ (6 ขึ้นไป)
];

export function createGame({ night = NIGHT, rng = Math.random } = {}) {
  const pick = a => a[Math.floor(rng() * a.length)];
  const rush = () => g?.alert > 0 && night.alert.type === 'rush';
  const drawTag = () => { if (rush()) return TAGS[3]; let r = rng(); return TAGS.find((t, i) => (r -= night.weights?.[i] ?? t.weight) < 0) ?? TAGS[0]; };
  let g;
  g = {
    tag: TAGS[1], next: TAGS[1],
    night, over: false, win: false, passed: false, bonused: false, started: false,
    timeLeft: night.time, elapsed: 0, hearts: night.hearts, score: 0, combo: 0,
    holding: false, hover: null, danger: 0, peak: 0, zone: { lo: 0, hi: 0 }, lock: 0,
    slots: Array.from({ length: 9 }, (_, i) => ({ i, food: null, state: 'ready', t: 0 })),
    greedy: GREEDY.filter(d => (night.n || 1) >= (d.from ?? 1)).map(d => ({ ...d, phase: 'idle', target: null, interest: 0, lag: 0, t: 0 })),
    bell: 0, bellUsed: false, promo: 0, promoIn: night.promo?.first ?? Infinity, promoCount: 0, dark: 0, darkCount: 0, darkAt: DARK.from + rng() * DARK.span, cats: Array(night.cats ?? 0).fill(null), catIn: [14, 18], catVisits: Array(night.cats ?? 0).fill(night.endless ? Infinity : Math.ceil(CAT.visits / (night.cats ?? 1))), dog: null, dogIn: DOG.from + rng() * DOG.span, dogDone: false, heat: 0, level: 0, needy: null, needyIn: 7, needySeen: 0, alert: 0, alertIn: night.alert?.every ?? Infinity, bully: null, bullyCount: 0, guard: false, guardUsed: false, bullyIn: night.bully?.first ?? Infinity,
    stats: { fooled: 0, maxFool: 0, best: 0, saved: 0, stolen: 0, grabbed: 0, catTag: 0, clutch: 0, missed: 0, bells: 0, darkSaves: 0, bellSaves: 0, dogSaves: 0, promoSlaps: 0, promoLost: 0, slaps: 0, helped: 0, dogs: 0, lost: 0, time: 0, passAt: 0, early: 0, late: 0, tricked: 0, chased: 0, maxCombo: 0, score: 0, near: false },
    events: [],
  };
  g.tag = drawTag(); g.next = drawTag();
  const cheap = FOODS.filter(f => !PRICEY.includes(f));
  const bag = [...cheap];
  for (const s of g.slots) s.food = bag.splice(Math.floor(rng() * bag.length), 1)[0];

  const emit = (type, data = {}) => g.events.push({ type, ...data });
  const hooked = () => g.greedy.filter(p => p.phase === 'hooked');
  const free = p => Object.assign(p, { phase: 'idle', target: null, interest: 0, lag: 0, t: 0 });
  const fine = n => { if (night.soft) return 0; g.score -= n; g.stats.lost += n; return n; };
  const ramp = k => RAMP[k][0] + (RAMP[k][1] - RAMP[k][0]) * g.heat, react = p => p.react * ramp('react') * (rush() ? RUSH.react : 1);
  const scold = () => { if (g.alert > 0 && night.alert.type === 'manager') { g.timeLeft = Math.max(0, g.timeLeft - SCOLD); emit('scold'); } };
  g.catOn = i => g.cats.some(c => c?.slot === i);
  // ป้ายลดเยอะเกจวิ่งไวกว่า ช่วงเขียวเลยกว้างขึ้นตามให้พอทันมือ
  function newZone() {
    const w = PERFECT.width, wide = (w[0] + (w[1] - w[0]) * g.heat) * g.tag.rage ** 0.6 * PACE, lo = Math.min(PERFECT.from + rng() * PERFECT.spread, 0.95 - wide);
    g.zone = { lo, hi: lo + wide };
  }
  // -1 เร็วไป, 0 นอกแกนกลางแต่ใช้ได้, 1 เป๊ะ, 2 เลยแล้ว
  g.timing = () => {
    const { lo, hi } = g.zone, x = g.peak; if (x < lo) return -1; if (x > hi) return 2;
    return Math.abs(x - (lo + hi) / 2) <= (hi - lo) * PERFECT.core / 2 ? 1 : 0;
  };
  const canBait = i => i !== null && g.slots[i].state === 'ready' && !g.catOn(i) && g.bully?.slot !== i;

  function finish(win) {
    if (g.over) return;
    g.over = true; g.win = win; g.holding = false; g.stats.time = g.elapsed; g.stats.score = g.score; g.stats.near = !win && g.stats.saved >= night.goal * 0.8 && g.score >= night.scoreGoal * 0.7;
    emit('over', { win });
  }
  // แปะครบได้เวลาเพิ่ม ผ่านเงื่อนไขแล้วเล่นเก็บแต้มต่อจนหมดเวลา
  const checkWin = () => {
    if (!g.bonused && g.stats.saved >= night.goal) { g.bonused = true; g.timeLeft += night.bonus; emit('bonus'); }
    if (!g.passed && g.stats.saved >= night.goal && g.score >= night.scoreGoal) { g.passed = true; g.stats.passAt = g.elapsed; emit('passed'); }
  };

  g.press = slot => {
    if (g.over || g.lock > 0) return;
    if (slot !== null && g.slots[slot].state === 'tug') return slap(slot); // ตบได้แม้อีกนิ้วกำลังกดค้างอยู่
    if (g.holding) return;
    if (g.promo > 0) return; // ช่วงโปรตบมืออย่างเดียว
    g.started = true; g.holding = true; g.hover = slot; g.danger = 0; g.peak = 0; newZone(); g.held = 0; g.plan = canBait(slot) ? plan(slot) : null;
    emit('press', { slot });
  };
  // ตีมือคนฉก: ได้ของคืน แต่ป้ายใบนั้นเสียไปแล้ว
  function slap(i) {
    const s = g.slots[i], by = g.greedy.filter(p => p.phase === 'tug' && p.target === i);
    if (s.promo) {
      s.promo = false; s.state = 'ready'; s.t = 0; g.stats.promoSlaps++; g.score += PROMO.gain;
      by.forEach(p => Object.assign(p, { phase: 'stunned', t: 1.2 })); emit('slap', { slot: i, time: 0, points: PROMO.gain, by: by.map(p => p.id), promo: true }); return;
    }
    if (s.help && g.needy) g.needy.busy = false;
    s.state = 'ready'; s.t = 0; g.stats.slaps++; const points = s.bare ? 100 : SLAP_POINTS; g.score += points; const time = s.bare ? 0 : SLAP_BONUS; g.timeLeft += time;
    by.forEach(p => Object.assign(p, { phase: 'stunned', t: 1.5 })); emit('slap', { slot: i, time, points, by: by.map(p => p.id) });
  }
  g.move = slot => { if (g.holding) g.hover = slot; };
  g.cancel = () => {
    if (!g.holding) return;
    g.holding = false; g.hover = null; g.danger = 0;
    g.greedy.forEach(p => { if (p.phase === 'hooked' || p.phase === 'idle') free(p); });
  };
  g.release = () => {
    if (!g.holding) return;
    const j = g.hover;
    if (j !== null && g.catOn(j)) {
      const n = g.cats.findIndex(c => c?.slot === j);
      g.stats.catTag++; g.combo = 0;
      emit('catTag', { n, slot: j, cut: fine(LOSE.cat) }); g.cats[n] = null; g.catIn[n] = CAT.gap;
      return g.cancel();
    }
    if (!canBait(j)) return g.cancel();

    const tag = g.tag, slot = g.slots[j], fooled = [], thieves = [], runners = [];
    const near = !!g.needy && !g.needy.busy && g.needy.col === j % 3; // ใกล้คนจำเป็น: ต้องรอดมือป้าก่อน เขาถึงได้หยิบ
    // ชิ่งผิดจังหวะ คนที่ติดกับอยู่ไม่หลงกล กลับมาจ้องป้ายทันที
    const timing = g.timing(), miss = (timing === -1 || timing === 2) && g.greedy.some(p => p.phase === 'hooked' && p.target !== j) ? (timing < 0 ? 'early' : 'late') : null;
    if (miss) { g.stats.missed++; g.stats[miss]++; g.combo = 0; g.greedy.forEach(p => { if (p.phase === 'hooked' && p.target !== j) free(p); }); }
    for (const p of g.greedy) {
      if (p.phase === 'hooked' && p.target !== j) fooled.push(p);
      else if (p.phase === 'hooked') { thieves.push(p); Object.assign(p, { phase: 'steal', t: 0.12 }); }
      else if (p.phase === 'idle' && !g.dark && !night.practice) {
        // ยังไม่ติดกับ: เห็นป้ายแล้ววิ่งมาเอง ใกล้กว่าไวกว่า
        // คนที่กำลังมองของล่ออยู่จะหันมาช้าลง
        const eta = react(p) + 0.17 * Math.abs(p.x - slotPos(j).x) + 0.55 * Math.min(1, p.interest);
        if (eta < CURE) runners.push({ p, eta });
      }
    }
    // รอบสอนตีมือ: บังคับให้มีหนึ่งคนฉก
    if (g.forceThief && !thieves.length) { const p = fooled.pop() ?? g.greedy[0]; thieves.push(p); Object.assign(p, { phase: 'steal', target: j, t: 0.5 }); }
    // คนวิ่งมาเองได้แค่คนที่ไวสุดคนเดียว ที่เหลือยังจ้องชิ้นถัดไป
    if (!thieves.length && runners.length) {
      const { p, eta } = runners.sort((a, b) => a.eta - b.eta)[0];
      thieves.push(p); Object.assign(p, { phase: 'steal', target: j, t: eta });
    }
    slot.state = 'tagged'; slot.t = CURE; slot.tag = tag; slot.help = near;
    slot.cover = g.dark ? 'darkSaves' : g.greedy.some(p => p.phase === 'door') ? 'bellSaves' : g.greedy.some(p => p.phase === 'dog') ? 'dogSaves' : null;
    if (near) g.needy.busy = true; g.tag = g.next; g.next = drawTag();
    const n = fooled.length; slot.bare = !n;
    fooled.forEach(p => Object.assign(p, { phase: 'stunned', t: (1.05 + 0.2 * n) * ramp('stun'), interest: 0 }));
    const clutch = n > 0 && timing === 1;
    let points = 0;
    const far = 1 + FAR * Math.max(0, Math.max(0, ...fooled.map(p => Math.hypot(j % 3 - p.target % 3, Math.floor(j / 3) - Math.floor(p.target / 3)))) - 1);
    if (n) {
      g.combo++; g.stats.maxCombo = Math.max(g.stats.maxCombo, g.combo); g.stats.fooled += n; g.bell = Math.min(BELL.need, g.bell + n); g.stats.maxFool = Math.max(g.stats.maxFool, n);
      if (clutch) g.stats.clutch++;
      points = Math.min(MAX_POINTS, Math.round(n * n * 100 * tag.mult * (clutch ? PERFECT.bonus : 1) * (1 + 0.1 * (g.combo - 1)) * far));
      g.score += points; g.stats.best = Math.max(g.stats.best, points);
    }
    checkWin();
    emit('stick', { slot: j, tag, fooled: fooled.map(p => p.id), at: fooled[0]?.target ?? null, thieves: thieves.map(p => p.id), miss, clutch, far, points, combo: g.combo });
    g.holding = false; g.hover = null; g.danger = 0;
    g.greedy.forEach(p => { if (p.phase === 'idle') p.interest = 0; });
  };

  // กริ่งประตู: ทุกคนที่มือว่างหันหลังไปดู
  const distract = (phase, t) => { g.danger = 0; g.greedy.forEach(p => { if (p.phase !== 'steal' && p.phase !== 'tug') Object.assign(p, { phase, target: null, interest: 0, lag: 0, t }); }); };
  g.ding = () => {
    if (g.over || !night.bell || !g.started || g.bellUsed || g.promo > 0 || g.bell < BELL.need || g.lock > 0) return false;
    g.bell = 0; g.bellUsed = !night.endless; g.stats.bells++; // คืนละครั้ง กะไม่รู้จบสะสมใหม่ได้
    distract('door', BELL.time);
    emit('ding'); return true;
  };
  // ดึงป้ามหาภัยออกจากแผง
  g.pull = (by = 'you') => {
    if (g.over || !g.bully) return false;
    const { slot } = g.bully; g.bully = null; g.bullyIn = night.bully.every; g.score += BULLY.gain; g.stats.chased++;
    emit('pulled', { slot, by }); return true;
  };
  // มนุษย์ลุง: ดึงไม่ได้ผล ต้องตีให้ครบ
  g.whack = () => {
    if (g.over || !g.bully?.hp) return false;
    if (--g.bully.hp > 0) { emit('whack', { left: g.bully.hp }); return true; }
    return g.pull('whack');
  };
  // หมาเซเว่น: ชี้ปุ๊บ ทุกคนหันไปดูหมา
  g.point = () => {
    if (g.over || !g.dog?.up || g.dog.seen || g.lock > 0) return false;
    g.dog.seen = true; g.dog.t = DOG.time; g.stats.dogs++; distract('dog', DOG.time);
    emit('point'); return true;
  };

  function grabbed() {
    const by = hooked().filter(p => p.target === g.hover);
    if (!night.soft) g.hearts--; g.stats.grabbed++; g.combo = 0; g.lock = GRAB_LOCK;
    g.holding = false; g.hover = null; g.danger = 0;
    emit('grabbed', { by: by.map(p => p.id), cut: fine(LOSE.grabbed) }); scold();
    g.greedy.forEach(p => { if (p.phase === 'hooked') Object.assign(p, { phase: 'pull', t: GRAB_LOCK }); else if (p.phase === 'idle') p.interest = 0; });
    if (g.hearts <= 0) finish(g.passed);
  }

  // จังหวะล่อกับจังหวะคว้ามือเร่งด้วยตัวคูณเดียวกัน สัดส่วนความยากจึงคงเดิม
  const lureRate = (p, bait) => PACE * (g.dark ? 0.5 : 1) * g.tag.lure * (g.slots[bait].food === p.fav ? 1.6 : 1) / (p.slow * (0.34 + 0.15 * Math.abs(p.x - slotPos(bait).x) + 0.16 * p.back));
  const grabRate = near => PACE * (0.26 + 0.07 * near) * 1.32 * g.tag.rage * ramp('rage') * (night.rage ?? 1) * (rush() ? RUSH.rage : 1);

  // ตอนกด: จำลองล่วงหน้าว่าค้างไว้แล้วเกจจะขึ้นอย่างไร ใช้วาดวงให้หมุนคงที่ตามเวลา
  function plan(bait) {
    const dt = 1 / 60, seen = g.greedy.map(p => p.interest), at = [0];
    for (let i = 0, d = 0; i < 360 && d < 1; i++) {
      let near = 0;
      g.greedy.forEach((p, k) => {
        if (p.phase === 'hooked' && p.target === bait) near++;
        else if (p.phase === 'idle' && (seen[k] += lureRate(p, bait) * dt) >= 1) near++;
      });
      if (near) d += dt * grabRate(near);
      at.push(d);
    }
    return at;
  }

  function tickHold(dt) {
    const bait = canBait(g.hover) ? g.hover : null;
    g.held += dt;
    for (const p of g.greedy) {
      if (p.phase === 'idle' && bait !== null) {
        p.interest += lureRate(p, bait) * dt;
        if (p.interest >= 1) { Object.assign(p, { phase: 'hooked', target: bait, lag: 0 }); emit('hook', { id: p.id, slot: bait, fav: g.slots[bait].food === p.fav }); }
      } else if (p.phase === 'hooked') {
        // ลากหนีแล้วตามองตามทันเมื่อครบเวลาตอบสนองของแต่ละคน
        if (bait !== null && bait !== p.target) { p.lag += dt; if (p.lag > react(p) + 0.18) { p.target = bait; p.lag = 0; } }
        else p.lag = 0;
      }
    }
    const near = bait === null ? 0 : hooked().filter(p => p.target === bait).length;
    g.danger = Math.max(0, g.danger + dt * (near ? grabRate(near) : -0.5));
    // เกจหมดเกลี้ยงแล้วเริ่มจังหวะใหม่ได้โดยไม่ต้องยกนิ้ว
    if (g.danger === 0 && g.peak) { g.peak = 0; newZone(); g.held = 0; g.plan = bait === null ? null : plan(bait); }
    if (night.practice) g.danger = Math.min(g.danger, (g.zone.lo + g.zone.hi) / 2);
    g.peak = Math.max(g.peak, g.danger);
    if (g.danger >= 1) grabbed();
  }

  // ตำแหน่งที่จะวาด: มุม = เวลา ส่วนช่วงเขียวแปลงด้วยเส้นเวลาเดียวกัน เข้าเขียวบนจอ = เข้าเขียวจริง
  g.ringView = () => {
    const at = g.plan, end = at ? at.length - 1 : 0;
    if (!at || at[end] < 1) return { v: g.peak, lo: g.zone.lo, hi: g.zone.hi };
    const when = d => { let i = 1; while (i < end && at[i] < d) i++; return (i - 1 + Math.min(1, Math.max(0, (d - at[i - 1]) / (at[i] - at[i - 1] || 1)))) / end; };
    const wait = at.findIndex(d => d > 0) - 1;
    return { v: g.peak > 0 ? when(g.peak) : Math.min(g.held * 60, wait) / end, lo: when(g.zone.lo), hi: when(g.zone.hi) };
  };

  function tickSlots(dt) {
    for (const s of g.slots) {
      if (s.state === 'ready' || s.state === 'tug') continue;
      s.t -= dt;
      if (s.state === 'tagged' && s.t <= 0) {
        const helped = s.help ? g.needy?.id : null;
        s.state = 'gone'; s.t = REFILL;
        if (helped === 'fake') { g.needy = null; g.needyIn = 8; g.combo = 0; g.timeLeft = Math.max(0, g.timeLeft - TRICK.time); g.stats.tricked++; emit('tricked', { slot: s.i, cut: fine(TRICK.cut) }); scold(); continue; }
        g.stats.saved++; g.score += SAVE_POINTS; g.timeLeft += night.gain ?? 0;
        if (s.cover) g.stats[s.cover]++;
        if (helped) { g.stats.helped++; g.score += 1500; g.needy = null; g.needyIn = 8; }
        emit('saved', { slot: s.i, helped });
        if (PRICEY.includes(s.food)) {
          // ชิ้นแรกในคืนที่มีป้ามหาภัย ได้ รปภ. (ครั้งเดียว) นอกนั้นได้โบนัสแต้ม
          if (!g.guardUsed && (!night.bully?.hits || night.bully.alt) && (g.bully || g.bullyCount < night.bully?.times)) { g.guard = g.guardUsed = true; emit('guard'); }
          else { g.score += PRICEY_STOCK.bonus; emit('pricey', { slot: s.i }); }
        }
        checkWin();
      } else if (s.state === 'gone' && s.t <= 0) {
        // ของใหม่ไม่ซ้ำกับที่วางอยู่ ชั้นจะได้ไม่จำเจ
        const rare = rng() < PRICEY_STOCK.rate && night.pricey && !g.slots.some(o => PRICEY.includes(o.food));
        s.food = pick(rare ? PRICEY : cheap.filter(f => !g.slots.some(o => o.food === f))); s.state = 'ready'; s.t = 0;
        emit('refill', { slot: s.i });
      }
    }
  }

  function tickPeople(dt) {
    for (const p of g.greedy) {
      if (p.phase === 'idle' || p.phase === 'hooked') continue;
      p.t -= dt;
      if (p.t > 0) continue;
      if (p.phase === 'steal') {
        const s = g.slots[p.target];
        if (s.state === 'tagged') { s.state = 'tug'; Object.assign(p, { phase: 'tug', t: s.promo ? PROMO.tug : night.practice ? 6 : TUG }); emit('tug', { slot: s.i, id: p.id }); continue; }
        Object.assign(p, { phase: 'back', t: 0.45 });
      } else if (p.phase === 'tug') {
        const s = g.slots[p.target];
        if (s.state === 'tug' && s.promo) {
          s.promo = false; s.state = 'gone'; s.t = REFILL; g.stats.promoLost++;
          emit('stolen', { slot: s.i, id: p.id, cut: fine(PROMO.cut), promo: true });
        } else if (s.state === 'tug') {
          if (s.help && g.needy) g.needy.busy = false;
          s.state = 'gone'; s.t = REFILL; g.stats.stolen++; g.combo = 0;
          if (!night.soft) g.timeLeft = Math.max(0, g.timeLeft - STEAL_PENALTY);
          emit('stolen', { slot: s.i, id: p.id, cut: fine(s.bare ? LOSE.bare : LOSE.stolen * s.tag.mult) }); scold();
        }
        Object.assign(p, { phase: 'back', t: 0.45 });
      } else free(p);
    }
  }

  function tickNeedy(dt) {
    if (g.needy) { if (!g.needy.busy && (g.needy.t -= dt) <= 0) { emit('needyLeft', { id: g.needy.id }); g.needy = null; g.needyIn = 8; } return; }
    if ((g.needyIn -= dt) > 0) return;
    const n = g.needySeen, busy = s => g.cats.some(c => c && c.slot % 3 === s + 1); let side = (night.fakes ? rng() < 0.5 : n % 2) ? -1 : 1;
    if (busy(side)) side = -side; // แมวนอนแถวนั้นอยู่ ไปยืนอีกฝั่ง
    if (busy(side)) { g.needyIn = 1; return; }
    g.needySeen++; // คนแรกเป็นตัวจริงเสมอ ที่เหลือสลับกับตัวปลอม
    g.needy = { id: !night.fakes ? NEEDY[n % 3] : n % 2 ? 'fake' : NEEDY[n / 2 % 3], side, col: side + 1, t: 9, max: 9, busy: false }; emit('needy', { id: g.needy.id });
  }

  function tickDark(dt) {
    if (g.dark) { g.dark = Math.max(0, g.dark - dt); if (!g.dark) emit('light'); return; }
    if (g.elapsed >= g.darkAt && g.darkCount < night.darks) { g.darkCount++; g.dark = DARK.time; g.darkAt = g.elapsed + (night.darkEvery ?? Infinity); emit('dark'); }
  }

  function tickAlert(dt) {
    if (g.alert > 0) { g.alert = Math.max(0, g.alert - dt); if (!g.alert) { g.alertIn = night.alert.every; if (night.alert.type === 'rush') { g.tag = drawTag(); g.next = drawTag(); } emit('calm', { kind: night.alert.type }); } return; }
    if ((g.alertIn -= dt) <= 0) { g.alert = night.alert.time; if (rush()) g.tag = g.next = TAGS[3]; emit('alert', { kind: night.alert.type }); }
  }

  // เจ้าของร้านจัดโปร: รอจังหวะว่างจากเหตุการณ์อื่นก่อน จะได้ไม่ซ้อนกันจนเล่นไม่ได้
  function tickPromo(dt) {
    if (g.promo > 0) {
      if ((g.promo -= dt) > 0) return;
      g.promo = 0; g.slots.forEach(s => { if (s.promo && s.state === 'tagged') { s.promo = false; s.state = 'ready'; s.t = 0; } });
      emit('promoEnd'); return;
    }
    if (!night.promo || g.promoCount >= night.promo.times || (g.promoIn -= dt) > 0) return;
    if (g.dark || g.alert || g.bully || g.dog || g.lock > 0 || g.needy?.busy || g.greedy.some(p => ['steal', 'tug', 'door', 'dog', 'pull'].includes(p.phase))) return;
    g.cancel(); g.promo = PROMO.time; g.promoIn = night.promo.every; g.promoCount++;
    const mix = a => a.map(x => [rng(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), on = mix(g.slots.filter(s => s.state === 'ready' && !g.catOn(s.i)));
    on.forEach(s => Object.assign(s, { state: 'tagged', t: 99, promo: true, help: false, tag: pick(TAGS.slice(0, 3)) }));
    mix(g.greedy).slice(0, on.length).forEach((p, i) => Object.assign(p, { phase: 'steal', target: on[i].i, interest: 0, lag: 0, t: PROMO.lead + PROMO.gap * i }));
    emit('promo', { slots: on.map(s => s.i) });
  }

  function tickBully(dt) {
    const b = g.bully;
    if (b) {
      if (g.guard && b.max - b.t >= GUARD.after) { g.guard = false; g.pull('guard'); return; }
      if ((b.t -= dt) > 0) return;
      const s = g.slots[b.slot]; g.bully = null; g.bullyIn = night.bully.every; s.state = 'gone'; s.t = REFILL; g.combo = 0;
      g.timeLeft = Math.max(0, g.timeLeft - BULLY.time); emit('bullyHit', { slot: s.i, cut: fine(BULLY.cut) }); return;
    }
    if (g.bullyCount >= night.bully?.times || (g.bullyIn -= dt) > 0) return;
    const spots = g.slots.filter(s => s.state === 'ready' && !g.catOn(s.i) && s.i !== g.hover);
    if (spots.length) { g.bullyCount++; const who = night.bully.who === 'lung' || (night.bully.alt && g.bullyCount % 2 === 0) ? 'lung' : 'auntie'; g.bully = { slot: pick(spots).i, t: night.bully.walk, max: night.bully.walk, who, hp: who === 'lung' ? night.bully.hits : undefined }; emit('bully', { slot: g.bully.slot }); }
  }

  function tickDog(dt) {
    const d = g.dog;
    if (!d) { if (g.dogDone) return; if ((g.dogIn -= dt) <= 0) { g.dog = { n: 0, up: true, seen: false, t: DOG.show }; emit('dog', { n: 0 }); } return; }
    if ((d.t -= dt) > 0) return;
    if (d.seen || (d.up && d.n + 1 >= DOG.peeks)) { g.dog = null; g.dogIn = DOG.gap; g.dogDone = !night.endless; emit('dogLeft'); }
    else if (d.up) { d.up = false; d.t = DOG.hide; }
    else { d.n++; d.up = true; d.t = DOG.show; emit('dog', { n: d.n }); }
  }

  function tickCats(dt) {
    g.cats.forEach((c, n) => {
      if (c) { if ((c.t -= dt) <= 0) { g.cats[n] = null; g.catIn[n] = CAT.gap; emit('catLeft', { n }); } return; }
      if (g.catVisits[n] <= 0 || (g.catIn[n] -= dt) > 0) return;
      const spots = g.slots.filter(s => s.state === 'ready' && !g.catOn(s.i) && s.i !== g.hover && s.i !== g.bully?.slot && s.i % 3 !== g.needy?.col); // ไม่ไปนอนแถวคนจำเป็น
      if (spots.length) { g.catVisits[n]--; g.cats[n] = { slot: pick(spots).i, t: CAT.stay }; emit('cat', { n, slot: g.cats[n].slot }); }
    });
  }

  g.tick = dt => {
    if (g.over || !g.started) return;
    g.elapsed += dt; if (!night.practice) g.timeLeft -= dt; g.lock = Math.max(0, g.lock - dt); g.heat = Math.min(night.heatMax ?? 1, g.elapsed / RAMP.full);
    if (!night.soft && g.elapsed >= RAMP.steps[g.level]) { g.level++; emit('harder', { level: g.level }); }
    if (g.holding) tickHold(dt);
    if (g.over) return;
    tickPeople(dt); tickSlots(dt); tickPromo(dt);
    if (!g.promo) { tickCats(dt); if (night.needy) tickNeedy(dt); tickBully(dt); if (night.alert) tickAlert(dt); if (night.darks) tickDark(dt); } // ช่วงโปรพักเหตุการณ์อื่นไว้ก่อน
    if (night.endless) { if (!g.passed && g.elapsed >= night.survive) g.passed = true; } else checkWin(); // คะแนนขึ้นได้หลายทาง เช็กทุกเฟรม
    if (g.timeLeft <= 0 && !g.over) { g.timeLeft = 0; finish(g.passed); }
  };
  g.drain = () => g.events.splice(0);
  return g;
}

// ฉายาเรียงจากหายากไปหาง่าย เอาอันแรกที่เข้าเงื่อนไข
// เรียงตามความเด่น: แอคชั่นอื่นมาก่อน แมวได้ก็ต่อเมื่อไม่มีอะไรเด่นกว่า
export const TITLES = [
  { id: 'legend', when: (s, w) => w && s.stolen <= 5 && !s.grabbed },
  { id: 'fast', when: (s, w) => w && s.passAt > 0 && s.passAt <= 25 },
  { id: 'promo', when: s => s.promoSlaps >= 6 },
  { id: 'combo', when: s => s.maxCombo >= 10 },
  { id: 'overtime', when: s => s.saved >= 40 },
  { id: 'slap', when: s => s.slaps >= 6 },
  { id: 'kind', when: s => s.helped >= 4 },
  { id: 'bell', when: s => s.bellSaves >= 4 },
  { id: 'chaser', when: s => s.chased >= 2 },
  { id: 'scam', when: s => s.tricked >= 1 },
  { id: 'debt', when: s => s.score < 0 },
  { id: 'clutch', when: s => s.clutch >= 6 },
  { id: 'hand', when: s => s.grabbed >= 3 },
  { id: 'almost', when: s => s.near },
  { id: 'later', when: s => s.late >= 3 },
  { id: 'hasty', when: s => s.early >= 3 },
  { id: 'payday', when: s => s.lost >= 15000 },
  { id: 'charity', when: s => s.stolen >= 20 },
  { id: 'fool5', when: s => s.maxFool >= 5 },
  { id: 'cat', when: s => s.catTag >= 2 },
  { id: 'robot', when: s => s.fooled < 5 },
  { id: 'okay', when: (s, w) => w },
  { id: 'trainee', when: (s, w) => !w },
];
// seen = เคยได้ฉายาไหนไปกี่ครั้ง: เอาอันที่ได้น้อยสุดก่อน จะได้ไม่ซ้ำเดิม เท่ากันค่อยดูความเด่น
export const titleFor = (stats, win, seen = {}) => TITLES.filter(t => t.when(stats, win)).reduce((a, b) => (seen[b.id] ?? 0) < (seen[a.id] ?? 0) ? b : a).id;
