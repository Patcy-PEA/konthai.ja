import { useCallback, useEffect, useRef, useState } from 'react';
import { MuteButton } from '@seat/components/Corner.tsx';
import { PauseDialog } from '@seat/components/PauseDialog.tsx';
import { treatLine, PRICE, DENY, GUEST_TEXT, GUESTS, HECKLES, LINES, NAMES, PAUSE_NOTE, STAGES, RAIN, SCHOOL, TRAY, TRUCK, WARN, type GuestKind, type Kind, type LineKey, type Stats } from '../data/gameData.ts';
import { createGame, complete, heatOf, porked, type GameEvent, type Heat, type Topping } from '../game/engine.ts';
import { bagUrl } from '../utils/porkArt.ts';
import { spread } from '../utils/spread.ts';
import type { StallScene } from '../scene/stall.ts';
import { drawSign, fonts, SIGN } from '../utils/sign.ts';
import type { Mode } from '../App.tsx';
import { markStage, seenStage } from '../utils/save.ts';
import { announce, bgm, hold, hush, sfx, sizzle, talkAs } from '../utils/sound.ts';
import { act, OrderCard, SideButtons, type CardView } from './Cards.tsx';
import { BinIcon, FuseIcon, SpatulaIcon } from './icons.tsx';
import { MeatTray, Skewer } from './pork.tsx';
import { Brief, Rules } from './Sheets.tsx';
import { Whack } from './Whack.tsx';

const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]!;
const HITSTOP = 0.08, QUIP = 2.4, TIP: Record<Heat, string> = { raw: 'ดิบ', good: 'คีบ!', warn: 'รีบ!', burnt: 'ทิ้ง' };
interface Cell { kind: Kind; heat: Heat; raw: number; gold: number }
interface Hud {
  earned: number; wave: number; lesson: boolean; stage: number; phase: string; left: number; score: number; fuse: number; kind: Kind; sel: number; cells: (Cell | null)[]; tray: { kind: Kind; heat: Heat }[]; cards: CardView[]; cut: 0 | 1 | 2; hits: number; warns: number; rain?: string; covered: boolean; guest: GuestKind | null; coach: number }

/** ป้ายร้านด้านบน วาดครั้งเดียวจากตัวเดียวกับป้ายในฉาก */
function Banner() {
  const [src, setSrc] = useState('');
  useEffect(() => { let gone = false; void fonts().then(() => { if (gone) return; const cv = document.createElement('canvas'); cv.width = SIGN.w / 2; cv.height = SIGN.h / 2; const c = cv.getContext('2d')!; c.scale(0.5, 0.5); drawSign(c); setSrc(cv.toDataURL()); }); return () => { gone = true; }; }, []);
  return <img className="shop-sign" src={src || undefined} alt="ข้าวเหนียวหมูปิ้ง สูตรโบราณ ไม้ละ 5 บาท" />;
}

/** หัวข้อรอบลองของด่าน 2–5 */
const LESSON = [null, ['หมูมัน + หมูไม่มัน + แจ่ว', 'วางสองถาด คีบตอนทอง แล้วใส่แจ่ว'], ['ป้าเอาจริง', 'กด “ไล่ป้า” ก่อนโดนคว้า 2 ไม้'], ['ข้าวเหนียวสองห่อ + น้ำราด', 'ส่งแล้วลองไล่ป้าหน้ามึนสองที'], ['ออเดอร์ไรเดอร์', 'ส่งแล้วจับป้าปลอมตัวต่อ หัวมีโรล']] as const;

interface Props { scene: StallScene; practice?: boolean; mode?: Mode; /** เพิ่งสอนจบ */ taught?: boolean; onEnd: (s: Stats) => void; onPracticeDone: (skipped: boolean) => void; onPractice: () => void; onRestart: () => void; onQuit: () => void }

export function GameBoard({ scene, practice = false, mode = 0, taught = false, onEnd, onPracticeDone, onPractice, onRestart, onQuit }: Props) {
  const [game] = useState(() => createGame(Math.random, { practice, endless: mode === 'endless', stage: mode === 'endless' ? 0 : mode })), done = useRef({ onEnd, onPracticeDone });
  const look = useCallback((): Hud => {
    const k = game.cutter, c0 = game.cards[0]!;
    return {
      earned: game.earned(), wave: game.stats.wave!, lesson: game.lesson, stage: game.stage, phase: game.phase, left: Math.max(0, Math.ceil(game.left)), score: game.stats.score, fuse: Math.round(game.fuse), kind: game.kind, sel: game.sel,
      cells: game.slots.map(s => s && { kind: s.kind, heat: heatOf(s), raw: s.raw, gold: s.gold }), tray: game.tray.map(s => ({ kind: s.kind, heat: heatOf(s) })),
      cards: game.cards.map(c => ({ id: c.id, doll: c.doll, name: c.name, rider: c.rider, need: c.need, got: c.got.map(s => ({ kind: s.kind, heat: heatOf(s) })), want: c.want, bag: { ...c.bag }, wait: Math.round(Math.max(0, c.wait / c.max) * 40) / 40, ready: c.need.lean + c.need.fat > 0 && complete(c) })),
      cut: k && !k.disguised ? (k.state === 'front' ? 2 : 1) : 0, hits: k && !k.disguised ? k.hits : 0, /* ปลอมตัวอยู่ ปุ่มไล่ต้องไม่บอกใบ้ */ warns: game.warnCount(), rain: game.rain?.state, covered: !!game.rain?.covered, guest: game.guest?.kind ?? null,
      coach: !practice ? 0 : game.stats.served ? 5 : complete(c0) ? 4 : porked(c0) ? 3 : game.slots.some(Boolean) || game.tray.length ? 2 : 1,
    };
  }, [game, practice]);
  const [hud, setHud] = useState(look), [quip, setQuip] = useState({ id: 0, who: '', text: '', tone: '' }), [paused, setPaused] = useState(false), [help, setHelp] = useState(false), [whack, setWhack] = useState(false), [brief, setBrief] = useState<number | null>(null), pausedRef = useRef(false);
  const cells = useRef<(HTMLButtonElement | null)[]>([]), guest = useRef<HTMLButtonElement>(null), board = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null), ghost = useRef<SVGSVGElement>(null), coachRef = useRef(hud.coach), handleRef = useRef<(e: GameEvent) => void>(() => {});
  useEffect(() => { done.current = { onEnd, onPracticeDone }; });
  const freeze = useCallback((on: boolean) => { pausedRef.current = on; if (on) { hush(); hold(true); } else hold(false); }, []);
  const pause = useCallback(() => { if (game.phase === 'done' || pausedRef.current) return; freeze(true); setPaused(true); }, [game, freeze]);

  /** ไม้บินจากถาดไปช่องบนเตา */
  const fly = useCallback((from: HTMLElement | undefined, slot: number) => {
    const to = cells.current[slot]?.getBoundingClientRect(), a = from?.querySelector('.meat-pile > :last-child')?.getBoundingClientRect(), node = from?.querySelector('.meat-pile > :last-child');
    if (!to || !a || !node || !board.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ghostStick = node.cloneNode(true) as HTMLElement; ghostStick.setAttribute('class', 'flyer'); Object.assign(ghostStick.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' }); board.current.append(ghostStick);
    ghostStick.animate([{ transform: 'none' }, { transform: `translate(${to.left + to.width / 2 - a.left - a.width / 2}px, ${to.top + to.height / 2 - a.top - a.height / 2}px) rotate(12deg) scale(.8)`, opacity: 0.4 }], { duration: 230, easing: 'cubic-bezier(.3,.7,.4,1)' }).onfinish = () => ghostStick.remove();
  }, []);
  const launch = useRef<HTMLElement | undefined>(undefined);
  const head = useRef<HTMLElement>(null);
  useEffect(() => { const ro = new ResizeObserver(() => scene.measure()); ro.observe(head.current!); return () => ro.disconnect(); }, [scene]);

  useEffect(() => {
    let stop = 0, age = 9, id = 0, shown = '', tail = 0, beep = 99, chatter = 6, truck = TRUCK.first as number, school = SCHOOL.first as number; const last = new Map<string, string>(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; scene.setView({ name: 'play', game }); bgm(true); hold(false);
    const shake = (k: number) => { if (!calm) scene.shake = k; };
    const banner = (who: string, text: string, tone = '') => { age = 0; setQuip({ id: ++id, who, text, tone }); };
    const line = (key: LineKey) => { const pool = LINES[key] as readonly string[], rest = pool.filter(l => l !== last.get(key)), text = pick(rest.length ? rest : pool); last.set(key, text); return text; };
    /** ใครพูด: โมเดลไว้เลือกเสียง ป้ายชื่อไว้โชว์บนแบนเนอร์ */
    const say = (doll: string, key: LineKey, tone = '', lead = '') => { const text = line(key), who = doll === 'me' ? 'แม่ค้า' : doll === 'auntie' ? 'ป้า' : NAMES[doll] ?? ''; banner(who, lead + text, tone); if (doll !== 'me') talkAs(doll, text); };
    let briefed = -1;
    const openBrief = (stage: number) => { if (mode === 'endless' || stage === briefed || (seenStage(stage) && !(taught && stage === 0))) return; briefed = stage; freeze(true); setBrief(stage); };
    /** ถุงหมูปิ้งเด้งจากการ์ดแล้วยื่นลงไปหาลูกค้า */
    const handBag = (e: Extract<GameEvent, { type: 'serve' }>) => {
      const from = document.querySelector(`[data-card="${e.card}"]`)?.getBoundingClientRect(); if (!from || !board.current || calm) return;
      const img = new Image(); img.src = bagUrl({ sticks: e.got.map(s => ({ kind: s.kind, heat: heatOf(s) })), ...e.bag }); img.alt = ''; img.className = 'bag-pop'; Object.assign(img.style, { left: `${from.left + from.width / 2 - 52}px`, top: `${from.top + 8}px` }); board.current.parentElement!.append(img); // นอกชั้นกระดาน จะได้ลอยเหนือการ์ด
      img.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.12) rotate(-5deg)', opacity: 1, offset: 0.22 }, { transform: 'scale(1) rotate(4deg)', offset: 0.55 }, { transform: `translateY(${from.height + 40}px) scale(.5)`, opacity: 0 }], { duration: 1000, easing: 'ease-out' }).onfinish = () => img.remove();
    };
    const handle = (e: GameEvent) => {
      switch (e.type) {
        case 'lessonEnd': sfx.win(); banner('', 'ได้แล้ว! เปิดร้านจริง', 'good'); break;
        case 'stage': openBrief(e.stage); break;
        case 'wave': sfx.ready(); banner('', `รอบ ${e.wave} · ${game.pace() > 1 ? 'เร็วขึ้นอีก!' : STAGES[e.stage]!.news}`, 'good'); break;
        case 'clear': sizzle(0); bgm(false); sfx.win(); break;
        case 'go': sfx.ready(); break;
        case 'rainWarn': sfx.alert(); banner('', RAIN.soon, 'bad'); break;
        case 'umbrella': sfx.pling(); banner('', RAIN.safe, 'good'); break;
        case 'rain': sfx.burn(); shake(e.covered ? 0.2 : 0.6); banner('', e.covered ? `${RAIN.wet} แต่ร่มบังทัน หมูรอด!` : e.n ? `${RAIN.wet} หมูหายไป ${e.n} ไม้` : `${RAIN.wet} คีบทันหมด!`, e.n ? 'bad' : 'good'); break;
        case 'rainEnd': sfx.ready(); banner('', RAIN.dry, 'good'); break;
        case 'place': sfx.place(); fly(launch.current, e.slot); launch.current = undefined; break;
        case 'back': sfx.place(); break;
        case 'fill': sfx.lift(); break;
        case 'rest': sfx.rest(); break;
        case 'packed': sfx.pling(); break;
        case 'ready': sfx.ready(); break;
        case 'warn': sfx.tick(); break;
        case 'burn': sfx.burn(); banner(NAMES[game.cards[game.sel]!.doll]!, line('burnt'), 'bad'); break;
        case 'bin': sfx.bin(); if (e.burnt) banner('แม่ค้า', line('burnt'), 'bad'); break;
        case 'chip': sfx[e.kind](); break;
        case 'deny': sfx.deny(); banner('', DENY[e.why], 'bad'); break;
        case 'fail': sizzle(0); bgm(false); sfx.lose(); break;
        case 'serve': {
          handBag(e);
          scene.bye(e.doll, !e.faults.length, e.card); const bad = e.faults[0]; if (bad) { sfx.bong(); shake(0.4); } else sfx.sold(e.combo);
          say(e.doll, e.rider && !bad ? 'riderGood' : bad ?? (e.soaked ? 'soaked' : 'good'), bad ? 'bad' : 'good', `+${e.money}฿${e.bless ? ' บุญหนุน' : ''}${e.combo > 1 ? ` ×${e.combo}` : ''} · `); break;
        }
        case 'nag': say(e.doll, 'wait'); break;
        case 'leave': sfx.bong(); shake(0.5); say(e.doll, e.rider ? 'riderLeave' : 'leave', 'bad'); break;
        case 'rider': sfx.alert(); say('runner', 'rider'); break;
        case 'cut': scene.auntNext(); if (e.disguised) banner('ไรเดอร์?', line('sneak')); else { sfx.alert(); say('auntie', 'cut', 'bad'); } break;
        case 'unmask': sfx.alert(); shake(0.6); say('auntie', 'unmask', 'good'); break;
        case 'stubborn': sfx.tock(); shake(0.35); say('auntie', 'stubborn', 'bad'); break;
        case 'shoo': scene.auntOff(false); sfx.smack(); shake(1); stop = HITSTOP; say('me', 'shoo', 'good'); break;
        case 'whiff': sfx.whiff(); say('me', 'whiff'); break;
        case 'steal': scene.auntOff(true); sfx.bong(); shake(0.7); say('auntie', 'steal', 'bad', e.n ? `คว้าไป ${e.n} ไม้ · ` : ''); break;
        case 'guest': banner('', GUEST_TEXT[e.kind].come); if (e.kind === 'monk') sfx.temple(); else if (e.kind === 'dog') sfx.woof(); else sfx.meow(); break;
        case 'treat': sfx.pling(); if (e.kind === 'dog') sfx.woof(); if (e.kind === 'cat') sfx.meow(); if (e.kind === 'monk') sfx.temple(); const [who, text] = treatLine(e.kind); banner(who, `${text}${e.money ? ` +${e.money}฿` : ` · ออเดอร์หน้า +${PRICE.bless}฿`}`, 'good'); break;
        case 'guestLeft': { const text = e.kind === 'cat' && !e.swiped ? 'แมวเชิดใส่แล้วเดินจากไป' : GUEST_TEXT[e.kind].left; if (text) banner('', text); break; }
        case 'end':
          sizzle(0); bgm(false);
          if (practice) { tail = 1.4; sfx.win(); banner('', 'เก่งมาก! พร้อมเปิดร้านแล้ว', 'good'); }
          else { tail = 1.3; if (game.stats.blown) { sfx.blow(); shake(1.4); banner('', 'ฟิวส์ขาด!!', 'bad'); } else { sfx.smack(); banner('', 'ปิดเตา! นับเงิน', 'good'); } }
          break;
      }
    };
    const place = () => {
      const n = game.slots.length, sr = board.current?.getBoundingClientRect(); if (!sr) return;
      for (let i = 0; i < n; i++) { const b = cells.current[i], q = scene.slot(i, n), w = Math.max(q.w, 44), r = { x: q.x - (w - q.w) / 2, y: q.y, w, h: Math.max(q.h, 44) }, s = game.slots[i]; if (!b) continue; b.style.transform = `translate(${r.x}px, ${r.y}px)`; b.style.width = r.w + 'px'; b.style.height = r.h + 'px'; if (s) b.style.setProperty('--v', String(Math.min(1, s.t / (s.raw + s.gold + WARN)))); }
      // ป้ายออเดอร์ลอยเหนือหัวลูกค้าของตัวเอง
      const tags = [...document.querySelectorAll<HTMLElement>('.cards [data-card]')].flatMap(el => { const doll = game.cards[Number(el.dataset.card)]?.doll, p = doll && scene.headAt(doll); return p ? [{ el, p }] : []; });
      const xs = spread(tags.map(t => t.p.x), tags.map(t => t.el.offsetWidth), 2, sr.width - 2, 3); // ป้ายไม่บังกัน
      tags.forEach(({ el, p }, i) => { const row = el.parentElement!.getBoundingClientRect(), base = el.offsetParent!.getBoundingClientRect(), y = Math.max(row.top + el.offsetHeight, p.y - 6); el.style.transform = `translate(${xs[i]! - el.offsetWidth / 2 - base.left - el.offsetLeft}px, ${y - el.offsetHeight - base.top - el.offsetTop}px)`; });
      const at = scene.guestAt(), gb = guest.current; if (gb) { gb.hidden = !at; if (at) { const half = gb.offsetWidth / 2 + 6; gb.style.transform = `translate(${Math.max(half, Math.min(sr.width - half, at.x))}px, ${Math.max(at.y, (document.querySelector('.quip')?.getBoundingClientRect().bottom ?? 0) + gb.offsetHeight + 2, ...tags.map(({ el }) => { const r = el.getBoundingClientRect(), x = Math.max(half, Math.min(sr.width - half, at.x)); return Math.abs(r.left + r.width / 2 - x) < r.width / 2 + half && at.y - gb.offsetHeight < r.bottom ? r.bottom + gb.offsetHeight + 4 : 0; }))}px)`; /* ไม่ให้ปุ่มไปหลบใต้การ์ดหรือทับข้อความแซว */ } }
      if (practice) drawLink(); else drawTarget();
    };
    /** ป้ายเหลืองตัวใหญ่ติดของที่ต้องแตะ: ของบนเตาวางใต้ (ไม่บังลูกค้า) ของด้านล่างวางเหนือ */
    const showTip = (r: DOMRect | undefined, head: string, note: string, below = false, gap = 34) => {
      const el = tip.current; if (!el) return; el.hidden = !r || pausedRef.current; if (el.hidden || !r) return;
      const [small, big] = el.children as unknown as [HTMLElement, HTMLElement]; if (big.textContent !== head) big.textContent = head; if (small.textContent !== note) small.textContent = note;
      const w = el.offsetWidth, x = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)), y = below ? r.bottom + 16 : r.top - gap - el.offsetHeight;
      el.dataset.below = String(below); el.style.transform = `translate(${x}px, ${y}px)`; el.style.setProperty('--tail', `${Math.max(18, Math.min(w - 18, r.left + r.width / 2 - x))}px`);
    };
    /** รอบลอง: วงกับป้ายเกาะของที่ต้องแตะ */
    const drawTarget = () => {
      const svg = ghost.current; if (!svg) return; const [target, text] = game.lesson ? nextTap() : [null, ''], r = (typeof target === 'string' ? document.querySelector(target) : target)?.getBoundingClientRect();
      const show = !!r && !pausedRef.current; svg.style.display = show ? '' : 'none'; showTip(show ? r : undefined, text, `ลองก่อน ไม่จับเวลา · ${LESSON[game.stage]?.[0] ?? ''}`, !!r && (typeof target !== 'string' || target.endsWith('.card-serve'))); if (!show || !r) return;
      svg.querySelector<SVGGElement>('[data-a]')!.style.display = typeof target === 'string' && target.endsWith('.card-serve') ? 'none' : ''; svg.querySelector('[data-a]')!.setAttribute('transform', `translate(${r.left + r.width / 2},${r.top + 6})`); svg.querySelector<SVGGElement>('[data-b]')!.style.display = 'none'; svg.querySelector('[data-line]')!.setAttribute('d', '');
    };
    /** เส้นโยง ① → ② แบบรอบสอนของเกมป้ายเหลือง ชี้ของจริงบนจอ */
    const drawLink = () => {
      const svg = ghost.current; if (!svg) return; const step = coachRef.current, q = (s: string) => document.querySelector(s)?.getBoundingClientRect(), mid = (r: DOMRect) => [r.left + r.width / 2, r.top + r.height / 2] as const;
      const slot = Math.max(0, game.slots.findIndex(Boolean)), hot = game.slots[slot], chips = (['rice', 'jaew', 'sauce'] as const).filter(k => k === 'rice' ? !game.cards[0]!.bag.rice : !game.cards[0]!.bag[k]);
      const at = step === 1 ? q('.meat') : step === 2 ? cells.current[slot]?.getBoundingClientRect() : step === 3 ? q(`.sides [data-chip="${chips[0]}"]`) : step === 4 ? q('[data-card="0"] .card-serve') : step === 5 ? q('.do-shoo') : undefined;
      const b = step === 1 ? q('.cell') : step === 3 && chips[1] ? q(`.sides [data-chip="${chips[1]}"]`) : undefined;
      const show = !!at && !pausedRef.current && game.phase !== 'done'; svg.style.display = show ? '' : 'none';
      const gold = !!hot && heatOf(hot) === 'good', head = step === 2 ? (gold ? 'ทองแล้ว แตะเลย!' : 'รอให้เรืองทอง…') : COACH[step]?.[0] ?? '';
      showTip(show ? at : undefined, head, `สอนเล่น ${step}/5 · ${COACH[step]?.[1] ?? ''}`, step === 2 || step === 4, step === 1 ? 6 : 34); if (!show || !at) return;
      // ขั้นแรกวงอยู่กลางถาด ขั้นอื่นเกาะขอบบน ไม่ทับเกจและรูปที่ต้องดู
      const [ax, ay] = step > 1 ? [mid(at)[0], at.top] : mid(at), to = !b ? null : step === 3 ? [mid(b)[0], b.top] as const : mid(b), [a, path, bg] = [svg.querySelector<SVGGElement>('[data-a]')!, svg.querySelector('[data-line]')!, svg.querySelector<SVGGElement>('[data-b]')!];
      a.style.display = step === 4 ? 'none' : ''; /* ปุ่มเสิร์ฟเล็ก วงเลขจะบังคำบนปุ่ม */ a.setAttribute('transform', `translate(${ax},${ay})`); bg.style.display = to ? '' : 'none'; if (to) bg.setAttribute('transform', `translate(${to[0]},${to[1]})`);
      path.setAttribute('d', to && step < 3 ? `M${ax} ${ay} Q${(ax + to[0]) / 2 + 60} ${(ay + to[1]) / 2} ${to[0]} ${to[1]}` : '');
    };
    handleRef.current = handle;
    scene.onFrame = dt => {
      if (pausedRef.current) return; if (stop > 0) { stop -= dt; return; }
      if (game.phase === 'done') { place(); tail -= dt; if (tail <= 0) { scene.onFrame = undefined; if (practice) done.current.onPracticeDone(false); else done.current.onEnd(game.final()); } return; }
      game.tick(dt); game.drain().forEach(handle);
      sizzle(game.phase === 'play' ? game.slots.filter(Boolean).length : 0);
      age += dt; if (age > QUIP && age - dt <= QUIP) setQuip({ id: ++id, who: '', text: '', tone: '' });
      if (game.phase === 'play' && !practice && !game.lesson && !game.rain) {
        const sec = Math.ceil(game.left); if (sec <= 4 && sec > 0 && sec !== beep) { beep = sec; sfx.tick(); }
        // เสียงรอบร้าน พูดเฉพาะตอนแบนเนอร์ว่าง ไม่แย่งคำแซวของลูกค้า
        if ((truck -= dt) <= 0 && age > QUIP && !game.guest) { truck = TRUCK.gap; chatter = 5; scene.truck(); sfx.truck(); announce('กับข้าวจ้า กับข้าว'); banner(TRUCK.who, TRUCK.line); }
        if ((school -= dt) <= 0 && age > QUIP && !game.guest) { school = SCHOOL.gap; chatter = 5; scene.school(); banner(SCHOOL.who, pick(SCHOOL.lines)); }
        if ((chatter -= dt) <= 0 && age > QUIP + 1) { chatter = 7 + Math.random() * 5; const [who, doll, text] = pick(HECKLES); banner(who, text); talkAs(doll, text); }
      }
      place(); const next = look(), key = JSON.stringify(next); coachRef.current = next.coach; if (key !== shown) { shown = key; setHud(next); }
    };
    if (new URLSearchParams(location.search).has('dev')) Object.assign(window, { pork: game, stall: scene });
    return () => { scene.onFrame = undefined; hush(); sizzle(0); };
  }, [game, scene, look, practice, taught, freeze, fly]);
  /** สั่งกติกาแล้วให้ผลทันทีในเฟรมที่แตะ ไม่รอเฟรมถัดไป */
  const run = useCallback((fn: () => void) => { if (pausedRef.current) return; fn(); game.drain().forEach(handleRef.current); setHud(look()); }, [game, look]);
  const place = useCallback((kind: Kind, from?: HTMLElement) => run(() => { launch.current = from; game.place(kind); }), [game, run]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (pausedRef.current || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const n = /^(?:Digit|Numpad)([1-6])$/.exec(e.code);
      const chip = ({ KeyE: 'rice', KeyR: 'jaew', KeyT: 'sauce' } as Record<string, Topping>)[e.code];
      const tray = (k: Kind) => place(k, document.querySelector<HTMLElement>(`.meat[data-kind="${k}"], .meat[data-kind="plain"]`) ?? undefined);
      if (n) run(() => game.tap(Number(n[1]) - 1)); else if (e.code === 'Escape') { e.preventDefault(); pause(); }
      else if (e.code === 'KeyQ') tray('lean'); else if (e.code === 'KeyW') { if (STAGES[game.stage]!.fat) tray('fat'); }
      else if (chip) run(() => game.add(chip));
      else if (e.code === 'Space') { e.preventDefault(); run(() => { const i = game.cards.findIndex(c => complete(c)); if (i >= 0) game.send(i); }); } else if (e.code === 'KeyG') run(() => game.cover()); else if (e.code === 'KeyF') run(() => game.shoo()); else if (e.code === 'KeyX') run(() => game.bin()); else if (e.code === 'KeyG') run(() => game.treat());
    }, hide = () => { if (document.hidden) pause(); };
    addEventListener('keydown', down); document.addEventListener('visibilitychange', hide); return () => { removeEventListener('keydown', down); document.removeEventListener('visibilitychange', hide); };
  }, [game, pause, run, place]);

  const lv = STAGES[hud.stage]!, plain = !lv.fat, waste = hud.cells.filter(c => c?.heat === 'burnt').length + hud.tray.filter(s => s.heat === 'raw').length;
  const chips: Topping[] = practice ? ['rice', 'jaew', 'sauce'] : (['rice', 'jaew', 'sauce'] as const).filter(k => k === 'rice' || lv[k]);
  /** สิ่งที่ต้องแตะต่อไปในรอบลอง ชี้ของจริงบนจอ */
  const nextTap = (): [string | HTMLElement | null, string] => {
    const c = game.cards[0]!;
    if (game.cutter) return ['.do-shoo', game.cutter.disguised ? 'หัวมีโรล! กด 2 ที' : game.cutter.hits > 1 ? 'กดไล่ป้า 2 ที' : 'กดไล่ป้า!'];
    const gold = game.slots.findIndex(s => s && heatOf(s) !== 'raw'); if (gold >= 0) return [cells.current[gold] ?? null, 'ทองแล้ว แตะเลย!'];
    for (const k of ['fat', 'lean'] as const) if (c.got.filter(s => s.kind === k).length + game.slots.filter(s => s?.kind === k).length < c.need[k]) return [`.meat[data-kind="${k}"]`, k === 'fat' ? 'วางหมูมัน' : 'วางหมูไม่มัน'];
    if (c.bag.rice < c.want.rice) return ['.sides [data-chip="rice"]', c.want.rice > 1 ? 'แตะให้ครบ 2 ห่อ' : 'ใส่ข้าวเหนียว'];
    if (c.want.jaew && !c.bag.jaew) return ['.sides [data-chip="jaew"]', 'ใส่แจ่ว'];
    if (c.want.sauce && !c.bag.sauce) return ['.sides [data-chip="sauce"]', 'ราดน้ำราด'];
    if (complete(c)) return ['[data-card="0"] .card-serve', 'กดเสิร์ฟ!'];
    const wait = game.slots.findIndex(Boolean); return [wait >= 0 ? cells.current[wait] ?? null : null, 'รอให้เรืองทอง'];
  };
  const openHelp = () => { if (game.phase === 'done') return; freeze(true); setHelp(true); };
  const COACH = [null, ['แตะถาดหมู', 'หรือแตะช่องว่างบนเตา หมูลงไปนอนเลย'], ['รอให้เรืองทอง…', 'สั่นควันดำยังคีบทัน ดำเกรียมแตะทิ้งลงถัง'], ['กดข้าวเหนียว แจ่ว น้ำราด ข้างล่าง', 'เข้าถุงคนที่สั่งเอง กดก่อนหมูสุกได้'], ['กด “เสิร์ฟ!” ที่ป้าย', 'ของครบแล้ว ส่งถุงให้ลูกค้า'], ['ป้ามาแล้ว! กด “ไล่ป้า”', 'ป้ามาทุกด่าน รอบสอนยังไม่คว้า']] as const;
  return (
    <>
      {hud.rain && <div className="rain" data-state={hud.rain} aria-hidden="true" />}
      <div ref={board} className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {hud.cells.map((c, i) => (
          <button key={i} ref={b => { cells.current[i] = b; }} type="button" className="cell" data-on={!!c} data-state={c?.heat} aria-label={c ? `ช่อง ${i + 1} ${plain ? 'หมู' : c.kind === 'fat' ? 'หมูมัน' : 'หมูไม่มัน'} ${TIP[c.heat]}` : `ช่อง ${i + 1} ว่าง แตะเพื่อวางหมู`} {...act(() => run(() => { launch.current = c ? undefined : document.querySelector<HTMLElement>('.meat[data-picked="true"]') ?? undefined; game.tap(i); }))}>
            {c ? <span className="cook"><b>{TIP[c.heat]}</b><i style={{ background: `linear-gradient(90deg, #f6bcb6 0 ${c.raw / (c.raw + c.gold + WARN) * 100}%, #ffd12e 0 ${(c.raw + c.gold) / (c.raw + c.gold + WARN) * 100}%, #6b1d14 0)` }}><u /></i></span> : <span className="empty">+<kbd>{i + 1}</kbd></span>}
          </button>))}
        <button ref={guest} hidden type="button" className="guest" {...act(() => run(() => game.treat()))}>{hud.guest ? GUEST_TEXT[hud.guest].button : ''}<i style={{ animationDuration: `${GUESTS.stay}s` }} key={hud.guest} /></button>
      </div>
      <header ref={head} data-inset="top" className="pointer-events-none absolute inset-x-0 top-0 z-20 mx-auto max-w-[760px] px-2 pt-[max(6px,env(safe-area-inset-top))]">
        {!practice && !hud.lesson && <Banner />}
        <div className="pork-hud">
          {hud.lesson || practice
            ? <span className="flex-1" />
            : <>
              <div className="hud-box bg-paper" data-low={mode !== 'endless' && hud.left <= 5 && hud.phase === 'play'}><b>{hud.left}</b><small>{mode === 'endless' ? `รอบ ${hud.wave}` : `ด่าน ${hud.stage + 1}/${STAGES.length}`}</small></div>
              <div className="hud-box bg-gold" data-done={mode !== 'endless' && hud.earned >= lv.goal}><b>{hud.earned}</b><small>{mode === 'endless' ? 'บาท' : `เป้า ${lv.goal}`}</small></div>
              <div className="fuse" data-hot={hud.fuse >= 65} role="meter" aria-label="ฟิวส์ความโมโห" aria-valuemin={0} aria-valuemax={100} aria-valuenow={hud.fuse}><small><FuseIcon />โมโหหิวส์</small><span><i style={{ transform: `scaleX(${hud.fuse / 100})` }} /></span></div>
            </>}
          <div className="hud-side">
            <MuteButton className="hud-icon" />
            {practice || hud.lesson
              ? <><button type="button" className="hud-skip" onClick={() => { if (practice) onPracticeDone(true); else run(() => game.endLesson()); }}>ข้าม</button>
                {hud.lesson && <button type="button" aria-label="พักเกม หรือออกจากเกม" onClick={pause} className="hud-icon hud-pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4.500v16H6zM13.500 4H18v16h-4.500z" /></svg></button>}</>
              : <><button type="button" aria-label="วิธีเล่น" onClick={openHelp} className="hud-icon hud-q">?</button>
                <button type="button" aria-label="พักเกม หรือออกจากเกม" onClick={pause} className="hud-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4.500v16H6zM13.500 4H18v16h-4.500z" /></svg></button></>}
          </div>
        </div>
        <div className="quip" role="status">{quip.text && <p key={quip.id} data-tone={quip.tone}>{quip.who && <b>{quip.who}</b>}{quip.text}</p>}</div>
        {/* ที่ว่างเหนือหัวลูกค้า ป้ายออเดอร์ขยับตามคนจากตรงนี้ */}
        <div className="cards" data-count={hud.cards.length} aria-label="ออเดอร์">
          {hud.cards.map((c, i) => <OrderCard key={c.id} card={c} i={i} selected={i === hud.sel} plain={plain} onServe={() => run(() => game.send(i))} />)}
        </div>
      </header>
      <section data-inset="bottom" className="pork-deck" aria-label="โต๊ะทำงาน">
        <div className="deck-row">
          <div className="rest" aria-label="ถาดสแตนเลสพักของสุก">
            {Array.from({ length: TRAY }, (_, i) => { const s = hud.tray[i]; return s ? <button key={i} type="button" data-done={s.heat} data-kind={plain ? undefined : s.kind} aria-label={`${s.kind === 'fat' && !plain ? 'หมูมัน' : 'หมู'} ${s.heat === 'raw' ? 'ดิบ แตะเพื่อย่างต่อ' : 'สุก แตะเพื่อใส่ออเดอร์ที่เลือก'}`} {...act(() => run(() => game.recheck(i)))}><Skewer kind={s.kind} heat={s.heat} />{s.heat === 'raw' ? <small>ย่างต่อ</small> : !plain && <small className="kind">{s.kind === 'fat' ? 'มัน' : 'เนื้อ'}</small>}</button> : <span key={i} aria-hidden="true" />; })}
            {!hud.tray.length && <p>ถาดพักของสุก</p>}
          </div>
          <button type="button" className="do-bin" data-hot={waste > 0} {...act(() => run(() => game.bin()))}><BinIcon /><b>ทิ้งของเสีย</b>{waste > 0 && <i>{waste}</i>}<kbd>X</kbd></button>
        </div>
        <SideButtons kinds={chips} cards={hud.cards} onAdd={k => run(() => game.add(k))} />
        <div className="deck-row meats">
          {hud.rain === 'warn' && !hud.covered ? <button type="button" className="do-cover" {...act(() => run(() => game.cover()))}><span aria-hidden="true">☂</span><b>กางร่ม!</b><small>ไม่ทัน หมูบนเตาหายหมด</small><kbd>G</kbd></button> : <><MeatTray kind="lean" plain={plain} picked={plain || hud.kind === 'lean'} count={plain ? 9 : 5} hotkey="Q" onPick={from => place('lean', from)} />
          {lv.fat && <MeatTray kind="fat" plain={false} picked={hud.kind === 'fat'} count={5} hotkey="W" onPick={from => place('fat', from)} />}</>}
          {lv.cut && <button type="button" className="do-shoo" data-hot={hud.cut > 0} {...act(() => run(() => game.shoo()))}><SpatulaIcon /><b>{hud.hits > 1 ? `ไล่ ×${hud.hits}` : 'ไล่ป้า!'}</b><kbd>F</kbd></button>}
        </div>
      </section>
      {(practice || hud.lesson) && <svg ref={ghost} className="link" aria-hidden="true"><path data-line="" /><g data-a=""><circle r="24" /><text y="1">1</text></g><g data-b=""><circle r="24" /><text y="1">2</text></g></svg>}
      {(practice || hud.lesson) && <div ref={tip} hidden className="pork-tip" role="status"><small /><b /></div>}
      {!practice && !hud.lesson && hud.phase === 'banner' && brief === null && <div className="stage-card" role="status"><p>{mode === 'endless' ? <><small>โหมด ∞</small><b>เล่นไปเรื่อยๆ</b><span>ขายจนกว่าฟิวส์จะขาด</span></> : <><small>ด่าน {hud.stage + 1}/{STAGES.length}</small><b>{lv.name}</b><span>ใหม่: {lv.news}</span></>}</p></div>}
      {hud.phase === 'fail' && <div className="stage-card fail" role="alertdialog" aria-label="ยังไม่ถึงเป้า"><p><small>ด่าน {hud.stage + 1}/{STAGES.length} ยังไม่ผ่าน</small><b>ขาดอีก {lv.goal - hud.earned} บาท</b><span>ขายได้ {hud.earned} จากเป้า {lv.goal}</span><button type="button" className="chunk-btn" onClick={() => { bgm(true); run(() => game.retry()); }}>เล่นด่านนี้ใหม่</button><button type="button" className="fail-home" onClick={onQuit}>กลับหน้าแรก</button></p></div>}
      {hud.phase === 'clear' && !whack && <div className="stage-card fail" role="alertdialog" aria-label="ผ่านด่าน"><p><small>ด่าน {hud.stage + 1}/{STAGES.length}</small><b>ผ่าน!</b><span>ขายได้ {hud.earned} จากเป้า {lv.goal}</span><button type="button" className="chunk-btn" onClick={() => setWhack(true)}>ต่อไป: ตบป้าเอาโบนัส!</button><button type="button" className="fail-home" onClick={onQuit}>กลับหน้าแรก</button></p></div>}
      {whack && <Whack scene={scene} paused={paused} onDone={bonus => { setWhack(false); bgm(true); run(() => { game.reward(bonus); game.next(); }); }} />}
      {brief !== null && <Brief stage={brief} done={taught && brief === 0} onGo={() => { markStage(brief); setBrief(null); freeze(false); if (brief) run(() => game.startLesson()); }} onBack={onQuit} />}
      {help && <Rules go="เล่นต่อ" onGo={() => { setHelp(false); freeze(false); }} onClose={() => { setHelp(false); freeze(false); }} onPractice={() => { hold(false); onPractice(); }} />}
      {paused && <PauseDialog note={PAUSE_NOTE} facts={[mode === 'endless' ? `รอบ ${hud.wave}` : `ด่าน ${hud.stage + 1}`, `ขายได้ ${hud.score} บาท`]} onResume={() => { setPaused(false); freeze(false); }} onRestart={() => { hold(false); onRestart(); }} onQuit={() => { hold(false); onQuit(); }} />}
    </>
  );
}
