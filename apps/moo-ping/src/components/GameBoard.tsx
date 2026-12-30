import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { MuteButton } from '@seat/components/Corner.tsx';
import { PauseDialog } from '@seat/components/PauseDialog.tsx';
import { BURN, DENY, LEVELS, LINES, PAUSE_NOTE, SLOTS, TRAY, asset, type LineKey, type Stats } from '../data/gameData.ts';
import { createGame, doneness, sideDone, type Bag, type Done, type GameEvent, type Order } from '../game/engine.ts';
import type { StallScene } from '../scene/stall.ts';
import { bgm, hold, hush, sfx, sizzle, talkAs } from '../utils/sound.ts';
import { BagIcon, BinIcon, FuseIcon, JaewIcon, RiceIcon, SauceIcon, SkewerIcon, SpatulaIcon } from './icons.tsx';

const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]!;
const HITSTOP = 0.08, GAUGE = 2.2;
interface Cell { fat: boolean; flipped: boolean; now: Done; other: Done }
interface Hud { left: number; score: number; fuse: number; combo: number; cells: (Cell | null)[]; tray: { fat: boolean; done: Done }[]; bag: Bag; order: Order | null; cut: 0 | 1 | 2; hits: number; ready: boolean }
const Pic = ({ id, children }: { id: 'rice' | 'jaew' | 'sauce'; children: ReactNode }) => (asset(id) ? <img src={asset(id)} alt="" /> : children);
const PIC = { rice: <Pic id="rice"><RiceIcon /></Pic>, jaew: <Pic id="jaew"><JaewIcon /></Pic>, sauce: <Pic id="sauce"><SauceIcon /></Pic> };
const DONE = { raw: 'ดิบ', good: 'สุกพอดี', burnt: 'ไหม้' } as const;

export function GameBoard({ scene, level, onEnd, onRestart, onQuit }: { scene: StallScene; level: number; onEnd: (s: Stats) => void; onRestart: () => void; onQuit: () => void }) {
  const [game] = useState(() => createGame(Math.random, level)), lv = LEVELS[level]!, done = useRef(onEnd);
  const look = useCallback((): Hud => { const c = game.front(), k = game.cutter; return { left: Math.max(0, Math.ceil(game.left)), score: game.stats.score, fuse: Math.round(game.fuse), combo: game.combo, cells: game.slots.map(s => s && { fat: s.fat, flipped: s.flipped, now: sideDone(s.cook[s.down]), other: sideDone(s.cook[s.down ? 0 : 1]) }), tray: game.tray.map(s => ({ fat: s.fat, done: doneness(s) })), bag: { ...game.bag }, order: c.walk > 0 ? null : c.order, cut: k ? (k.state === 'front' ? 2 : 1) : 0, hits: k?.hits ?? 0, ready: c.walk <= 0 && !k && game.enough() }; }, [game]);
  const [hud, setHud] = useState(look), [talk, setTalk] = useState({ id: 0, text: '', me: false }), [note, setNote] = useState({ id: 0, text: '', tone: '' }), [paused, setPaused] = useState(false), pausedRef = useRef(false);
  const cells = useRef<(HTMLButtonElement | null)[]>([]), bubble = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), wait = useRef<HTMLElement>(null), cool = useRef<HTMLButtonElement>(null);
  useEffect(() => { done.current = onEnd; });
  const pause = useCallback(() => { if (game.phase === 'done') return; pausedRef.current = true; setPaused(true); hush(); hold(true); }, [game]);
  const resume = useCallback(() => { pausedRef.current = false; setPaused(false); hold(false); }, []);

  useEffect(() => {
    let stop = 0, who = 'me', age = 9, id = 0, shown = '', tail = 0, beep = 99; const last = new Map<string, string>(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; scene.setView({ name: 'play', game }); bgm(true); hold(false);
    const shake = (k: number) => { if (!calm) scene.shake = k; };
    const say = (w: string, key: LineKey) => { const pool = LINES[key] as readonly string[], rest = pool.filter(l => l !== last.get(key)), text = pick(rest.length ? rest : pool); last.set(key, text); who = w; age = 0; setTalk({ id: ++id, text, me: w === 'me' }); if (w !== 'me') talkAs(w, text); };
    const call = (text: string, tone = '') => { const n = ++id; setNote({ id: n, text, tone }); setTimeout(() => setNote(o => (o.id === n ? { id: n, text: '', tone: '' } : o)), 1300); };
    const handle = (e: GameEvent) => {
      switch (e.type) {
        case 'place': case 'back': sfx.place(); break;
        case 'flip': sfx.flip(); break;
        case 'lift': sfx.lift(); break;
        case 'ready': sfx.ready(); break;
        case 'burn': sfx.burn(); break;
        case 'bin': sfx.bin(); break;
        case 'topping': sfx[e.kind](); break;
        case 'deny': sfx.deny(); call(DENY[e.why], 'bad'); break;
        case 'serve': { scene.bye(e.doll, !e.faults.length); const bad = e.faults[0]; if (bad) { sfx.bong(); shake(0.5); } else sfx.sold(e.combo); say(e.doll, bad ?? (e.soaked ? 'soaked' : 'good')); call(`+${e.money} บาท${e.combo > 1 ? ` คอมโบ ×${e.combo}` : ''}`, bad ? 'bad' : 'good'); break; }
        case 'nag': say(game.front().doll, 'wait'); break;
        case 'leave': scene.bye(e.doll, false); sfx.bong(); shake(0.6); say(e.doll, 'leave'); call('ลูกค้าเดินหนี!', 'bad'); break;
        case 'cut': scene.auntNext(); sfx.alert(); say('auntie', 'cut'); break;
        case 'stubborn': sfx.tock(); shake(0.35); say('auntie', 'stubborn'); break;
        case 'shoo': scene.auntOff(false); sfx.smack(); shake(1); stop = HITSTOP; say('me', 'shoo'); break;
        case 'whiff': sfx.whiff(); say('me', 'whiff'); break;
        case 'steal': scene.auntOff(true); sfx.bong(); shake(0.8); say(Math.random() < 0.5 ? 'auntie' : game.front().doll, 'steal'); if (who !== 'auntie') say(who, 'robbed'); call(e.n ? `ป้าคว้าไป ${e.n} ไม้!` : 'ป้าได้ของก่อน!', 'bad'); break;
        case 'end': tail = 1.3; if (game.stats.blown) { sfx.blow(); shake(1.4); call('ฟิวส์ขาด!!', 'bad'); } else { sfx.smack(); call('หมดเวลา ปิดเตา!', 'good'); } bgm(false); sizzle(0); break;
      }
    };
    const place = () => {
      for (let i = 0; i < SLOTS; i++) { const b = cells.current[i], r = scene.slot(i), s = game.slots[i]; if (!b) continue; b.style.transform = `translate(${r.x}px, ${r.y}px)`; b.style.width = r.w + 'px'; b.style.height = r.h + 'px'; if (s) b.style.setProperty('--v', String(Math.min(1, s.cook[s.down] / GAUGE))); }
      const head = scene.mouth(game.front().doll), o = card.current; if (head && o) o.style.transform = `translate(${game.cutter ? Math.max(8, head.x - o.offsetWidth - 34) : Math.min(innerWidth - o.offsetWidth - 8, head.x + 44)}px, ${Math.max(76, Math.min(head.y - 6, scene.slot(0).y + 4 - o.offsetHeight))}px)`;
      const at = scene.mouth(who), b = bubble.current; if (at && b) { const half = (b.firstElementChild?.clientWidth ?? 0) / 2 + 8; b.style.transform = `translate(${Math.max(half, Math.min(innerWidth - half, at.x))}px, ${Math.max(130, at.y)}px)`; }
      const c = game.front(); wait.current?.style.setProperty('--v', String(Math.max(0, c.wait / c.max))); cool.current?.style.setProperty('--cool', String(game.shooCd > 0 ? 1 : 0));
    };
    scene.onFrame = dt => {
      if (pausedRef.current) return; if (stop > 0) { stop -= dt; return; }
      if (game.phase === 'done') { place(); tail -= dt; if (tail <= 0) { scene.onFrame = undefined; done.current(game.final()); } return; }
      game.tick(dt); game.drain().forEach(handle); sizzle(game.phase === 'play' ? game.slots.filter(Boolean).length : 0); age += dt; if (age > 2.6 && age - dt <= 2.6) setTalk({ id: ++id, text: '', me: false }); const sec = Math.ceil(game.left); if (sec <= 5 && sec > 0 && sec < beep) { beep = sec; sfx.tick(); }
      place(); const next = look(), key = JSON.stringify(next); if (key !== shown) { shown = key; setHud(next); }
    };
    if (new URLSearchParams(location.search).has('dev')) Object.assign(window, { pork: game, stall: scene });
    return () => { scene.onFrame = undefined; hush(); sizzle(0); };
  }, [game, scene, look]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (pausedRef.current || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const n = /^(?:Digit|Numpad)([1-6])$/.exec(e.code);
      if (n) game.tap(Number(n[1]) - 1); else if (e.code === 'Escape') { e.preventDefault(); pause(); } else if (e.code === 'Space') { e.preventDefault(); game.serve(); }
      else if (e.code === 'KeyQ') game.place(false); else if (e.code === 'KeyW') { if (lv.fat) game.place(true); } else if (e.code === 'KeyE') game.topping('rice'); else if (e.code === 'KeyR') game.topping('jaew'); else if (e.code === 'KeyT') game.topping('sauce'); else if (e.code === 'KeyF') game.shoo(); else if (e.code === 'KeyX') game.bin();
    }, hide = () => { if (document.hidden) pause(); };
    addEventListener('keydown', down); document.addEventListener('visibilitychange', hide); return () => { removeEventListener('keydown', down); document.removeEventListener('visibilitychange', hide); };
  }, [game, lv, pause]);

  // กดแล้วติดทันทีที่แตะ ส่วน Enter บนคีย์บอร์ดมาทาง click ที่ detail เป็น 0 (Space ใช้เสิร์ฟ)
  const act = (fn: () => void) => ({ onPointerDown: (e: PointerEvent) => { if (e.button) return; e.preventDefault(); fn(); }, onClick: (e: { detail: number }) => { if (e.detail === 0) fn(); } });
  const { order: o, bag, tray } = hud, mine = (fat: boolean) => tray.filter(s => s.fat === fat && s.done === 'good').length;
  const want: [string, ReactNode, number, number][] = o ? ([['หมูไม่มัน', <SkewerIcon />, o.lean, mine(false)], ['หมูมัน', <SkewerIcon fat />, o.fat, mine(true)], ['ข้าวเหนียว', PIC.rice, o.rice, bag.rice], ['แจ่ว', PIC.jaew, Number(o.jaew), Number(bag.jaew)], ['น้ำราด', PIC.sauce, Number(o.sauce), Number(bag.sauce)]] as [string, ReactNode, number, number][]).filter(x => x[2] > 0) : [];
  const burnt = hud.cells.some(c => c && (c.now === 'burnt' || c.other === 'burnt')) || tray.some(s => s.done === 'burnt');
  return (
    <>
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {hud.cells.map((c, i) => { const bad = c && (c.now === 'burnt' || c.other === 'burnt'), tip = !c ? '' : bad ? 'ไหม้!' : c.now === 'good' ? (c.flipped ? 'ยก!' : 'พลิก!') : c.flipped ? 'ด้าน 2' : 'ด้าน 1'; return (
          <button key={i} ref={b => { cells.current[i] = b; }} type="button" className="cell" data-on={!!c} data-state={bad ? 'burnt' : c?.now} disabled={!c} aria-label={c ? `ช่อง ${i + 1} ${c.fat ? 'หมูมัน' : 'หมู'} ${tip}` : `ช่อง ${i + 1} ว่าง`} {...act(() => game.tap(i))}>
            {c ? <span className="cook"><b>{tip}</b><i><s style={{ left: `${100 / GAUGE}%`, width: `${(BURN - 1) / GAUGE * 100}%` }} /><u /></i></span> : <kbd>{i + 1}</kbd>}
          </button>); })}
        <div ref={card} className="order" data-cut={hud.cut > 0} hidden={!o} aria-label="ออเดอร์">
          <span className="wait"><i ref={wait} /></span>
          <ul>{want.map(([name, icon, n, have]) => <li key={name} data-ok={have === n || (have > n && name.startsWith('หมู'))} aria-label={`${name} ${n}`}>{icon}<b>×{n}</b></li>)}</ul>
          {hud.cut > 0 && <p>ป้าแซง!</p>}
        </div>
        <div ref={bubble} hidden={!talk.text} className="absolute top-0 left-0" role="status"><p key={talk.id} className="talk talk-up pork-talk animate-quip" data-me={talk.me}>{talk.text}</p></div>
        {note.text && <p key={note.id} className="pork-note chunky" data-tone={note.tone} role="status">{note.text}</p>}
      </div>
      <header data-inset="top" className="pointer-events-none absolute inset-x-0 top-0 z-20 mx-auto max-w-[760px] px-2 pt-[max(8px,env(safe-area-inset-top))]">
        <div className="pork-hud">
          <div className="hud-box bg-paper" data-low={hud.left <= 10}><b>{hud.left}</b><small>วินาที</small></div>
          <div className="hud-box bg-gold"><b>{hud.score}</b><small>เป้า {lv.min}</small></div>
          <div className="fuse" data-hot={hud.fuse >= 65} role="meter" aria-label="ฟิวส์ความโมโห" aria-valuemin={0} aria-valuemax={100} aria-valuenow={hud.fuse}><small><FuseIcon />โมโหหิวส์</small><span><i style={{ transform: `scaleX(${hud.fuse / 100})` }} /></span></div>
          <MuteButton className="hud-icon" />
          <button type="button" aria-label="พักเกม หรือออกจากเกม" onClick={pause} className="hud-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4.500v16H6zM13.500 4H18v16h-4.500z" /></svg></button>
        </div>
      </header>
      <section data-inset="bottom" className="pork-deck" aria-label="โต๊ะทำงาน">
        <div className="rest" aria-label="ถาดพัก">
          {Array.from({ length: TRAY }, (_, i) => { const s = tray[i]; return s ? <button key={i} type="button" data-done={s.done} aria-label={`${s.fat ? 'หมูมัน' : 'หมู'} ${DONE[s.done]}${s.done === 'raw' ? ' แตะเพื่อย่างต่อ' : s.done === 'burnt' ? ' แตะเพื่อทิ้ง' : ''}`} {...act(() => game.recheck(i))}><SkewerIcon done={s.done} fat={s.fat} />{s.done !== 'good' && <small>{s.done === 'raw' ? 'ย่างต่อ' : 'ทิ้ง'}</small>}</button> : <span key={i} aria-hidden="true" />; })}
          {!tray.length && <p>ถาดพัก: ไม้ที่ยกแล้วมาอยู่ตรงนี้</p>}
        </div>
        <div className="stock">
          <button type="button" className="raw-meat" {...act(() => game.place(false))}><SkewerIcon done="raw" /><b>{lv.fat ? 'ไม่มัน' : 'หมูดิบ'}</b><kbd>Q</kbd></button>
          {lv.fat && <button type="button" className="raw-fat" {...act(() => game.place(true))}><SkewerIcon done="raw" fat /><b>หมูมัน</b><kbd>W</kbd></button>}
          <button type="button" className="rice" aria-pressed={bag.rice > 0} {...act(() => game.topping('rice'))}>{PIC.rice}<b>ข้าวเหนียว</b>{bag.rice > 0 && <em>{bag.rice}</em>}<kbd>E</kbd></button>
          {lv.jaew && <button type="button" aria-pressed={bag.jaew} {...act(() => game.topping('jaew'))}>{PIC.jaew}<b>แจ่ว</b>{bag.jaew && <em>✓</em>}<kbd>R</kbd></button>}
          {lv.sauce && <button type="button" aria-pressed={bag.sauce} {...act(() => game.topping('sauce'))}>{PIC.sauce}<b>น้ำราด</b>{bag.sauce && <em>✓</em>}<kbd>T</kbd></button>}
        </div>
        <div className="does">
          <button type="button" className="do-bin" data-hot={burnt} {...act(() => game.bin())}><BinIcon /><b>ปัดทิ้ง</b><kbd>X</kbd></button>
          <button ref={cool} type="button" className="do-shoo" data-hot={hud.cut > 0} {...act(() => game.shoo())}><SpatulaIcon /><b>{hud.hits > 1 ? `ไล่ป้า ×${hud.hits}` : 'ไล่ป้า!'}</b><kbd>F</kbd></button>
          <button type="button" className="do-serve" data-hot={hud.ready} {...act(() => game.serve())}><BagIcon /><b>เสิร์ฟ</b><kbd>Space</kbd></button>
        </div>
      </section>
      {paused && <PauseDialog note={PAUSE_NOTE} facts={[`ด่าน ${level + 1}`, `ขายได้ ${hud.score} บาท`]} onResume={resume} onRestart={() => { hold(false); onRestart(); }} onQuit={() => { hold(false); onQuit(); }} />}
    </>
  );
}
