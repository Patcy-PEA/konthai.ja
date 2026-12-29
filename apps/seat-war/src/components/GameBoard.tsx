import { useCallback, useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { FAKES, LINES, PASSING_AT, PRIORITY, STATIONS, TITLES, type TitleId } from '../data/gameData.ts';
import { createGame, scolded, titleFor, TOTAL_TIME, type Game, type GameEvent, type PointKey } from '../game/engine.ts';
import type { Face, TrainScene } from '../scene/train.ts';
import { isMuted, sfx, toggleMute } from '../utils/sound.ts';

export interface Result { title: TitleId; score: number; yields: number; scolded: number }
interface Props { scene: TrainScene; high: number; onEnd: (r: Result) => void }

const HITSTOP = 0.3, KICKED_SCENE = 1.7;
const LINE_OF: Partial<Record<PointKey, keyof typeof LINES>> = { caught: 'fakeSleepCaught', decoySeat: 'badSeatGrab', yield: 'yieldSuccess' };
const BAD = new Set<PointKey>(['noYield', 'caught', 'fakeYield', 'decoySeat']);
const signed = (n: number) => (n > 0 ? '+' : '') + n;

interface Hud { score: number; karma: number; time: number; station: number; seated: boolean; asleep: boolean; combo: number; bubble: string; busy: boolean }
const hudOf = (g: Game): Hud => ({ score: g.score, karma: g.karma, time: Math.ceil(TOTAL_TIME - g.time), station: g.station, seated: g.seat !== null, asleep: g.asleep, combo: g.combo, bubble: g.visit ? (g.visit.real ? PRIORITY : FAKES)[g.visit.who].say[g.visit.say] : '', busy: !!(g.visit || g.offer) });
const place = (el: RefObject<HTMLElement | null>, p: { x: number; y: number } | null, half = 0) => { if (el.current && p) el.current.style.transform = `translate(${Math.max(half + 8, Math.min(innerWidth - half - 8, p.x))}px, ${p.y}px)`; };

export function GameBoard({ scene, high, onEnd }: Props) {
  const [game] = useState(() => createGame());
  const [hud, setHud] = useState(() => hudOf(game));
  const [quip, setQuip] = useState({ id: 0, text: '', bad: false });
  const [pops, setPops] = useState<{ id: number; text: string; bad: boolean; x: number; y: number }[]>([]);
  const [muted, setMuted] = useState(isMuted);
  const [kicked, setKicked] = useState(false);
  const stage = useRef<HTMLDivElement>(null), bubble = useRef<HTMLDivElement>(null), ring = useRef<HTMLDivElement>(null);
  const press = useRef({ at: 0, wasAsleep: false }), done = useRef(onEnd);
  useEffect(() => { done.current = onEnd; });

  useEffect(() => {
    let id = 0, faceFor = 0, over = 0, sat = 0, calm = 0, snore = 0, shown = '', lastLine = '', showed = false, quipAge = 9;
    const say = (key: keyof typeof LINES, bad = false) => {
      const all = LINES[key], fresh = all.filter(l => l !== lastLine), text = (fresh.length ? fresh : all)[Math.floor(Math.random() * (fresh.length || all.length))];
      lastLine = text; quipAge = 0; setQuip({ id: ++id, text, bad });
    };
    const line = (text: string) => { quipAge = 0; setQuip({ id: ++id, text, bad: false }); };
    const face = (f: Face, sec: number) => { scene.face = f; faceFor = sec; };
    const shake = () => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) stage.current?.parentElement?.animate([0, -7, 6, -4, 3, 0].map((x, i) => ({ transform: `translate(${x}px, ${i % 2 ? 4 : 0}px)` })), { duration: 260 }); };
    const pop = (text: string, bad: boolean) => { const at = scene.headOf('me') ?? { x: innerWidth / 2, y: innerHeight / 2 }, me = ++id; setPops(p => [...p.slice(-3), { id: me, text, bad, x: Math.max(70, Math.min(innerWidth - 70, at.x)), y: at.y }]); setTimeout(() => setPops(p => p.filter(q => q.id !== me)), 1300); };

    const handle = (e: GameEvent) => {
      if (e.type === 'station') { sfx.door(); scene.lostShoe = false; if (e.slid) say(e.asleep ? 'overslept' : 'brake'); else line(STATIONS[e.index].joke); }
      else if (e.type === 'offer' || e.type === 'visit') sfx.alert();
      else if (e.type === 'note') { if (e.key === 'missedSeat' || e.key === 'noSeat') sfx.tick(); else sfx.pok(); if (e.key === 'standUp') scene.lostShoe = false; say(e.key); }
      else if (e.type === 'points') {
        const bad = BAD.has(e.key); pop(`${signed(e.score)}${e.key === 'yield' && e.combo > 1 ? ` คอมโบ ${e.combo}` : ''}`, bad);
        if (e.key === 'sitting') { if (++sat % 3 === 1 && quipAge > 2) say('sitting'); return; }
        if (e.key === 'calm') { if (++calm % 3 === 1 && quipAge > 1.5) say('calm'); return; }
        say(LINE_OF[e.key] ?? (e.key as keyof typeof LINES), bad);
        if (bad) { sfx.bong(); shake(); face('awkward', 1.3); } else if (e.key === 'yield') { sfx.ting(e.combo); face('touched', 1.3); } else sfx.pok();
        if (e.key === 'fastSeat') scene.lostShoe = true; else if (e.key === 'yield' || e.key === 'fakeYield') scene.lostShoe = false;
      } else if (e.kicked) sfx.bong();
    };

    scene.setMode({ name: 'play', game });
    scene.onFrame = dt => {
      // hitstop: หยุดภาพ 0.3 วิ ก่อนไปหน้าสรุป ถ้าโดนไล่ลงให้เห็นฉากปลิวก่อน
      if (game.over) {
        over += dt; if (over < HITSTOP) return;
        if (game.kicked && !showed) { showed = true; setKicked(true); sfx.lose(); shake(); scene.setMode({ name: 'kicked', game }); }
        if (over > HITSTOP + (game.kicked ? KICKED_SCENE : 0)) { scene.onFrame = undefined; if (!game.kicked) sfx.win(); done.current({ title: titleFor(game), score: game.score, yields: game.stats.yields, scolded: scolded(game.stats) }); }
        return;
      }
      const before = game.time; game.tick(dt);
      if (PASSING_AT.some(s => before < s && game.time >= s)) { scene.passBy(); sfx.whoosh(); if (quipAge > 1) say('nearMiss'); } game.drain().forEach(handle); quipAge += dt; faceFor -= dt;
      if (faceFor <= 0) scene.face = game.visit && !game.asleep ? 'panic' : 'normal';
      if (game.asleep && (snore -= dt) <= 0) { snore = 1.1; sfx.snore(); }
      const next = hudOf(game), key = JSON.stringify(next); if (key !== shown) { shown = key; setHud(next); }
      place(bubble, scene.headOf('visit'), (bubble.current?.firstElementChild?.clientWidth ?? 0) / 2);
      const timer = game.visit ?? game.offer; const above = scene.headOf('visit'); place(ring, game.visit ? above && { x: above.x, y: above.y - 34 } : game.offer ? scene.seatPoint(game.offer.seat) : null); if (timer) ring.current?.style.setProperty('--v', String(1 - timer.t / timer.ttl));
    };
    if (new URLSearchParams(location.search).has('dev')) Object.assign(window, { seatGame: game });
    return () => { scene.onFrame = undefined; scene.face = 'normal'; };
  }, [game, scene]);

  const sleepDown = useCallback(() => { press.current = { at: performance.now(), wasAsleep: game.asleep }; if (!game.asleep) game.sleep(true); }, [game]);
  // แตะสั้น = สลับหลับ/ตื่น, กดค้าง = หลับจนกว่าจะปล่อย
  const sleepUp = useCallback(() => { const { at, wasAsleep } = press.current; if (!at) return; press.current.at = 0; if (wasAsleep || performance.now() - at > 250) game.sleep(false); }, [game]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (e.repeat) return; if (e.key === '1') game.dash(); else if (e.key === '2') game.yieldSeat(); else if (e.key === '3') sleepDown(); };
    const up = (e: KeyboardEvent) => { if (e.key === '3') sleepUp(); };
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', sleepUp);
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', sleepUp); };
  }, [game, sleepDown, sleepUp]);

  const st = STATIONS[hud.station], low = hud.karma <= 35;
  const act = (fn: () => void) => ({ onPointerDown: (e: PointerEvent) => { e.preventDefault(); fn(); }, onClick: (e: { detail: number }) => { if (e.detail === 0) fn(); } });
  const btn = 'chunk-btn flex min-h-[92px] flex-1 flex-col items-center justify-center px-1 leading-tight [@media(max-height:520px)]:min-h-[64px]';

  return (
    <>
      <div ref={stage} className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        <div key={hud.station} className="absolute inset-0" aria-hidden="true">
          {(['l', 'r'] as const).map(s => (
            <div key={s} className={`absolute inset-y-0 w-1/2 bg-[#eceaf0] ${s === 'l' ? 'left-0 border-r-4 animate-doors-l' : 'right-0 border-l-4 animate-doors-r'} border-ink`}>
              <div className="absolute inset-x-[18%] top-[30%] h-[26%] bg-[#79bfe0]" style={{ clipPath: s === 'l' ? 'polygon(0 0,60% 0,100% 28%,100% 72%,60% 100%,0 100%)' : 'polygon(100% 0,40% 0,0 28%,0 72%,40% 100%,100% 100%)' }} />
              <div className="absolute inset-x-0 top-[62%] h-7 bg-violet" /><div className="absolute inset-x-0 top-[calc(62%+28px)] h-2 bg-gold" />
            </div>
          ))}
        </div>
        <div ref={ring} hidden={!hud.busy || kicked} className="absolute top-0 left-0"><i className="absolute -top-14 -left-7 block size-14 rounded-full border-4 border-ink" style={{ background: 'radial-gradient(closest-side,#fffaf0 58%,#0000 60%),conic-gradient(var(--color-red) calc(var(--v,1)*1turn),#fffaf0 0)' }} /></div>
        <div ref={bubble} hidden={!hud.bubble} className="absolute top-0 left-0"><p className="absolute bottom-0 w-max -translate-x-1/2 rounded-2xl border-3 border-ink bg-white px-3 py-0.5 font-extrabold">{hud.bubble}</p></div>
        {pops.map(p => <b key={p.id} className={`chunky absolute animate-pop text-2xl whitespace-nowrap ${p.bad ? 'text-[#ff9d94]' : 'text-gold'}`} style={{ left: p.x, top: p.y }}>{p.text}</b>)}
        {kicked && <p className="chunky absolute inset-x-3 top-[34%] animate-stamp text-center text-[clamp(2.2rem,10vw,4.6rem)] leading-tight text-white" role="alert">{TITLES.kicked.name}!</p>}
      </div>

      <header data-inset="top" className="absolute inset-x-0 top-0 z-20 mx-auto max-w-[760px] px-2.5 pt-[max(10px,env(safe-area-inset-top))] [@media(max-height:520px)]:flex [@media(max-height:520px)]:gap-2">
        <div className="led [@media(max-height:520px)]:w-[42%] overflow-hidden rounded-xl border-4 border-ink px-3 py-1 text-led">
          <div className="flex items-center justify-between gap-2">
            <b className="text-xl font-extrabold whitespace-nowrap">{st.name}</b>
            <span className="flex gap-1" aria-label={`สถานีที่ ${hud.station + 1} จาก ${STATIONS.length}`}>{STATIONS.map((s, i) => <i key={s.name} className={`size-2.5 rounded-full ${i <= hud.station ? 'bg-led' : 'bg-[#4b3a2a]'}`} />)}</span>
          </div>
          <p key={hud.station} className="animate-run text-base whitespace-nowrap">{st.led}</p>
        </div>
        <div className="mt-2 flex items-stretch gap-2 [@media(max-height:520px)]:mt-0 [@media(max-height:520px)]:flex-1">
          <div className="flex min-w-0 flex-1 flex-col justify-center rounded-xl border-4 border-ink bg-paper px-2.5 py-1 leading-tight">
            <span className="flex items-baseline justify-between gap-2"><b className="text-2xl font-extrabold tabular-nums">{hud.score.toLocaleString()}</b><small className="text-xs whitespace-nowrap">สูงสุด {Math.max(high, hud.score).toLocaleString()}</small></span>
            <span className="mt-0.5 flex items-center gap-2 text-xs"><b className="font-extrabold">Karma</b>
              <span role="meter" aria-label="Karma" aria-valuenow={hud.karma} aria-valuemin={0} aria-valuemax={100} className="h-3.5 flex-1 overflow-hidden rounded-full border-2 border-ink bg-white"><i className={`block h-full origin-left transition-transform duration-200 ${low ? 'bg-red' : 'bg-violet'}`} style={{ transform: `scaleX(${hud.karma / 100})` }} /></span>
              <b className={`w-6 text-right font-extrabold tabular-nums ${low ? 'text-red' : ''}`}>{hud.karma}</b></span>
          </div>
          <div className={`grid w-[70px] place-content-center rounded-xl border-4 border-ink text-center leading-none ${hud.time <= 10 ? 'bg-red text-white' : 'bg-gold'}`}><b className="text-3xl font-extrabold tabular-nums">{hud.time}</b><small className="text-xs">วินาที</small></div>
          <button type="button" aria-label={muted ? 'เปิดเสียง' : 'ปิดเสียง'} aria-pressed={muted} onClick={() => setMuted(toggleMute())} className="grid w-12 place-content-center rounded-xl border-4 border-ink bg-paper">
            <svg viewBox="0 0 24 24" className="size-6 fill-ink" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" /><path className="fill-none stroke-ink stroke-2" d={muted ? 'M16 9l5 6M21 9l-5 6' : 'M16 8.5q3 3.5 0 7M18.5 6q5 6 0 12'} /></svg>
          </button>
        </div>
      </header>

      <footer data-inset="bottom" className="absolute inset-x-0 bottom-0 z-20 mx-auto max-w-[760px] px-2.5 pb-[max(8vh,env(safe-area-inset-bottom))] [@media(max-height:520px)]:pb-3">
        <div className="mb-2.5 grid min-h-[56px] [@media(max-height:520px)]:mb-1 [@media(max-height:520px)]:min-h-[38px] place-items-center text-center" role="status">
          {quip.text && <p key={quip.id} className={`animate-quip rounded-lg px-3 py-1 text-lg leading-snug font-extrabold text-balance ${quip.bad ? 'bg-red text-white' : 'bg-[#15101ce6] text-paper'}`}>{quip.text}</p>}
        </div>
        <div className="flex gap-2.5">
          <button type="button" {...act(() => game.dash())} className={`${btn} bg-gold ${hud.seated ? 'opacity-45' : ''}`}><b className="text-2xl font-extrabold">พุ่งนั่ง</b><small className="text-sm">เห็นเบาะว่าง</small></button>
          <button type="button" {...act(() => game.yieldSeat())} className={`${btn} bg-violet text-white ${hud.seated ? '' : 'opacity-45'}`}><b className="text-2xl font-extrabold">ลุกให้</b><small className="text-sm">คนที่ลำบากกว่า</small></button>
          <button type="button" aria-pressed={hud.asleep} data-down={hud.asleep} onPointerDown={e => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); sleepDown(); }} onPointerUp={sleepUp} onPointerCancel={sleepUp} onClick={e => { if (e.detail === 0) { sleepDown(); press.current.at = game.asleep && !press.current.wasAsleep ? 0 : 1; sleepUp(); } }} onContextMenu={e => e.preventDefault()}
            className={`${btn} ${hud.asleep ? 'bg-plum text-white' : 'bg-paper'} ${hud.seated ? '' : 'opacity-45'}`}><b className="text-2xl font-extrabold">{hud.asleep ? 'คร่อก…' : 'เนียนหลับ'}</b><small className="text-sm">แตะหรือกดค้าง</small></button>
        </div>
      </footer>
    </>
  );
}
