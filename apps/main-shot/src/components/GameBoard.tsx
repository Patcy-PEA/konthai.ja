import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { MuteButton } from '@seat/components/Corner.tsx';
import { PauseDialog } from '@seat/components/PauseDialog.tsx';
import { AUNTIE_GRUMBLES, AUNTIE_IDLE, BOSS_LINES, LESSON, POSE_NAMES, LEVELS, PASS_MIN, PAUSE_NOTE, POSE_TEASE, MY_POSE, BUMPED, HELP_LINES, FRIEND_LINES, THANKS, THANK_REPLY, PUSH_LINES, RIVAL_LINES, ROUNDS, SPECIALS, WHIFF, XL_SIGN, CARD_POINTS, ENDLESS_HEARTS, EVENT_EVERY } from '../data/gameData.ts';
import type { LessonStep } from '../data/gameData.ts';
import { getNames, memberNames } from '../utils/names.ts';
import { createGame, isAunt, PUSH_CD, SPECIAL_USES, type GameEvent, type Shot } from '../game/engine.ts';
import { roastFor } from '../game/roast.ts';
import type { StageScene } from '../scene/stage.ts';
import { PLAY, duck, holdMusic, pickSong, playMusic } from '../utils/music.ts';
import { hush, sfx, talkAs } from '../utils/sound.ts';
import { PoseIcon, PushIcon } from './icons.tsx';

export interface Snap { shot: Shot; photo: HTMLCanvasElement; line: string }
export interface Result { score: number; snaps: Snap[]; /** โฟโต้การ์ดที่เก็บได้ */ cards: number; /** ถ่ายไปกี่รูป */ rounds: number }
interface Hud { round: number; score: number; left: number; hot: boolean; sign: -1 | 0 | 1; warn: -1 | 0 | 1; next: number; lesson: LessonStep | null; thank: 0 | 1 | 2; hearts: number; medic: boolean; pals: number; cool: boolean; posing: boolean; ult: number; snap: Snap | null }
const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
const LABEL = { 3: 'เป๊ะ!', 2: 'ติดเฟรม', 1: 'โดนบัง', 0: 'ไม่ติด' } as const, HITSTOP = 0.07;
type Who = 'me' | 'auntie' | 'auntie2' | 'auntie3' | 'staff' | 'lens' | 'bomb' | 'guard';

export function GameBoard({ scene, boost, level: picked, oshi = 0, practice = false, endless = false, best = 0, onEnd, onPlay, onRestart, onQuit }: { scene: StageScene; boost: number; level: number; oshi?: number | number[]; practice?: boolean; /** โหมด ∞ และสถิติจำนวนรูป */ endless?: boolean; best?: number; onEnd: (r: Result) => void; onPlay: () => void; onRestart: () => void; onQuit: () => void }) {
  const [game] = useState(() => createGame(Math.random, boost, undefined, picked, practice, oshi, endless)), [names] = useState(getNames), done = useRef(onEnd);
  const thanks = useRef<HTMLButtonElement>(null), ults = useRef<HTMLButtonElement>(null), medic = useRef<HTMLButtonElement>(null);
  const [hud, setHud] = useState<Hud>({ next: game.poseNext(), lesson: game.lesson, round: 0, score: 0, left: 5, hot: false, sign: 0, warn: 0, thank: 0, hearts: game.hearts, medic: false, pals: game.pals, cool: false, posing: false, ult: SPECIAL_USES, snap: null }), [ult, setUlt] = useState(''), [talk, setTalk] = useState({ id: 0, text: '' }), [flash, setFlash] = useState(0);
  const stage = useRef<HTMLDivElement>(null), finder = useRef<HTMLDivElement>(null), bubble = useRef<HTMLDivElement>(null), knob = useRef<HTMLElement>(null);
  const keys = useRef(new Set<string>()), stick = useRef({ id: -1, ox: 0, oy: 0, x: 0, z: 0 }), look = useRef({ id: -1, x: 0 });
  useEffect(() => { done.current = onEnd; });
  const [face] = useState(() => scene.portrait().toDataURL());
  useEffect(() => { void playMusic(pickSong(PLAY)); }, []);
  const [paused, setPaused] = useState(false), pausedRef = useRef(false);
  const pause = useCallback(() => { if (game.phase === 'done') return; pausedRef.current = true; setPaused(true); keys.current.clear(); Object.assign(stick.current, { id: -1, x: 0, z: 0 }); if (knob.current) knob.current.style.transform = ''; hush(); holdMusic(true); }, [game]);
  const resume = useCallback(() => { pausedRef.current = false; setPaused(false); holdMusic(false); }, []);

  useEffect(() => {
    let stop = 0, who: Who = 'me', age = 9, id = 0, shown = '', last: Snap | null = null, idle = 0; const snaps: Snap[] = [], used = new Set<string>(); scene.setView({ name: 'play', game }); if (boost >= 1) { setUlt('วิ่งสุดแรง! โบนัส +1'); setTimeout(() => setUlt(''), 1600); }
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, shake = (k: number) => { if (!calm) scene.shake = k; };
    const say = (w: Who, text: string) => { who = w; age = 0; setTalk({ id: ++id, text }); if (w !== 'me') { duck(1.5); talkAs({ auntie: 'auntie', auntie2: 'auntie2', auntie3: 'auntie', staff: 'worker', lens: 'genz', bomb: 'creator', guard: 'guard' }[w], text); } };
    const call = (text: string) => { setUlt(text); setTimeout(() => setUlt(u => (u === text ? '' : u)), 1100); };
    const handle = (e: GameEvent) => {
      if (e.type === 'round') { last = null; if (e.mode === 'group') sfx.encore(); else sfx.round(); }
      else if (e.type === 'tough') { sfx.bong(); shake(0.5); say('auntie', pick(BOSS_LINES)); }
      else if (e.type === 'lesson') { sfx.ting(); }
      else if (e.type === 'push') {
        const near = e.hit[0]; scene.shove(near ? Math.sign(game.rivals.find(r => r.id === near)!.x - game.me.x) || 1 : game.me.dx || 1); if (!near) { sfx.whiff(); say('me', pick(WHIFF)); return; }
        sfx.push(); shake(1); stop = HITSTOP; const hit = e.hit.find(isAunt) ?? near; if (isAunt(hit) && Math.random() < 0.55) say(hit, pick(AUNTIE_GRUMBLES)); else say('me', pick(PUSH_LINES[hit === 'lens' || hit === 'bomb' || hit === 'staff' ? hit : 'auntie']));
      } else if (e.type === 'pose') { sfx.pose(); const r = Math.random(); if (r < 0.5) say('auntie', pick(POSE_TEASE)); else if (r < 0.8) say('me', pick(MY_POSE)); } else if (e.type === 'special') { sfx.encore(); sfx.push(); shake(1); duck(1.2); setUlt(SPECIALS[e.n % SPECIALS.length]!); setTimeout(() => setUlt(''), 1100); } else if (e.type === 'unlock') { sfx.encore(); setUlt('ไล่ป้าเก่ง! ได้ไม้ตายใหม่'); setTimeout(() => setUlt(''), 1100); } else if (e.type === 'thank') { sfx.ting(); say('me', pick(THANKS)); setTimeout(() => say('staff', pick(THANK_REPLY)), 700); } else if (e.type === 'faint') { sfx.alert(); call('มีคนเป็นลม!'); } else if (e.type === 'help') { sfx.ting(); say('me', pick(HELP_LINES)); call(e.got === 'heart' ? 'คนดี ได้หัวใจคืน!' : 'คนดี ได้แต้มบุญ +1!'); } else if (e.type === 'friends') { sfx.encore(); sfx.push(); shake(1); duck(1.2); call(pick(FRIEND_LINES)); } else if (e.type === 'zone') { sfx.alert(); say('guard', 'กั้นโซนแป๊บนึงครับ!'); } else if (e.type === 'card') { sfx.ting(); call(`เก็บโฟโต้การ์ด! แต้มชุด +${CARD_POINTS}`); } else if (e.type === 'heart') { sfx.encore(); call('เป๊ะ 5 รูปติด! ได้หัวใจคืน'); } else if (e.type === 'move') sfx.move(); else if (e.type === 'dash') say('lens', pick(RIVAL_LINES.lens)); else if (e.type === 'beep') sfx.beep(e.n);
      else if (e.type === 'hazard') { sfx.alert(); if (e.kind === 'guard') say('guard', pick(RIVAL_LINES.guard)); } else if (e.type === 'bump') { sfx.bong(); shake(0.7); if (e.by === 'staff' && Math.random() < 0.5) say('staff', pick(RIVAL_LINES.staff)); else say('me', pick(BUMPED)); }
      else if (e.type === 'shutter') {
        // รูปจริงจากฉาก ณ วินาทีที่ลั่น
        last = { shot: e.shot, photo: scene.photo(game), line: roastFor(e.shot, used) }; snaps.push(last);
        // ∞ เล่นได้ยาว เก็บรูปไว้แค่ชุดที่ดี เครื่องจะได้ไม่เต็ม
        if (endless && snaps.length > 8) snaps.splice(snaps.reduce((low, s, i) => (s.shot.total < snaps[low]!.shot.total ? i : low), 0), 1); sfx.shutter(); duck(1.1); setFlash(f => f + 1); age = 9; setTalk({ id: ++id, text: '' }); const good = e.shot.total; setTimeout(() => (good >= 3 ? sfx.ting() : good >= 1 ? sfx.ok() : sfx.bong()), 260);
      } else if (e.type === 'end') { scene.onFrame = undefined; done.current({ score: game.score(), snaps, cards: game.cards, rounds: game.shots.length }); }
    };
    scene.onFrame = dt => {
      if (pausedRef.current) return;
      if (stop > 0) { stop -= dt; return; }
      const k = keys.current, s = stick.current, on = (...c: string[]) => c.some(x => k.has(x)) ? 1 : 0, x = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft'), z = on('KeyS', 'ArrowDown') - on('KeyW', 'ArrowUp');
      /* หมุนกล้องแล้ว ดันจอยไปทางไหนก็ยังเดินไปทางนั้นบนจอ */ const mx = x || z ? x : s.x, mz = x || z ? z : s.z, cos = Math.cos(scene.yaw), sin = Math.sin(scene.yaw); game.tick(dt, { x: mx * cos + mz * sin, z: mz * cos - mx * sin }); game.drain().forEach(handle); if (game.phase === 'done') return;
      age += dt; idle += dt; if (age > 1.6 && age - dt <= 1.6) setTalk({ id: ++id, text: '' });
      if (!game.lesson && idle > 6 && age > 2 && game.phase === 'count' && game.rivals[0].stun <= 0) { idle = 0; if (Math.random() < 0.5 && game.rivals[2].on) say('bomb', pick(RIVAL_LINES.bomb)); else say('auntie', pick(AUNTIE_IDLE)); }
      const f = finder.current, r = scene.finder(game.c, game.mode()); if (f) { f.style.transform = `translate(${r.x}px, ${r.y}px)`; f.style.width = r.w + 'px'; f.style.height = r.h + 'px'; }
      const at = scene.mouth(who), b = bubble.current; if (at && b) { const half = (b.firstElementChild?.clientWidth ?? 0) / 2 + 8; b.style.transform = `translate(${Math.max(half, Math.min(innerWidth - half, at.x))}px, ${Math.max(150, at.y)}px)`; }
      const floor = (ults.current?.offsetTop ?? innerHeight - 226) - 14; for (const [tb, id] of [[thanks.current, 'staff'], [medic.current, 'faint']] as const) { const head = tb && (id === 'faint' ? scene.fallen(game.faint?.side ?? 1) : scene.mouth(id)); if (!tb || !head) continue; const half = tb.offsetWidth / 2 + 8; tb.style.transform = `translate(${Math.max(half, Math.min(innerWidth - half, head.x))}px, ${Math.min(floor, Math.max(190, head.y - 8))}px) translate(-50%, -100%)`; }
      const h = game.hazard, next: Hud = { round: game.round, score: game.score(), left: Math.max(0, Math.ceil(game.left)), hot: game.phase === 'count' && game.left < 1.2, sign: h?.kind === 'sign' && h.on ? h.side : 0, warn: h?.kind === 'sign' && game.phase === 'count' && game.left >= 3.5 && game.left < 4.5 ? h.side : 0, next: game.poseNext(), lesson: game.lesson, cool: game.me.cool > 0, posing: game.me.posing > 0, ult: game.me.ult, hearts: game.hearts, medic: game.canHelp(), pals: game.pals, thank: game.phase === 'count' && !game.thanked && game.rivals.some(r => r.id === 'staff' && r.on) ? (game.canThank() ? 2 : 1) : 0, snap: game.phase === 'snap' ? last : null };
      const key = JSON.stringify([next.round, next.score, next.left, next.hot, next.sign, next.warn, next.cool, next.posing, next.ult, next.thank, next.hearts, next.medic, next.pals, !!next.snap, next.next, next.lesson]); if (key !== shown) { shown = key; setHud(next); }
    };
    if (new URLSearchParams(location.search).has('dev')) Object.assign(window, { shotGame: game, shotScene: scene });
    return () => { scene.onFrame = undefined; hush(); };
  }, [game, scene, boost, endless]);

  useEffect(() => {
    const held = keys.current, down = (e: KeyboardEvent) => { if (pausedRef.current || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'Escape') { e.preventDefault(); pause(); return; } if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (e.repeat) return; if (e.code === 'Space') game.push(); else if (e.code === 'KeyE' || e.code.startsWith('Shift')) game.pose(); else if (e.code === 'KeyQ') game.special(); else if (e.code === 'KeyF') game.thank(); else if (e.code === 'KeyG') game.help(); else if (e.code === 'KeyR') game.friends(); else held.add(e.code); };
    const up = (e: KeyboardEvent) => { held.delete(e.code); }, blur = () => { held.clear(); }, hide = () => { if (document.hidden) pause(); }; document.addEventListener('visibilitychange', hide); addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', blur);
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', blur); document.removeEventListener('visibilitychange', hide); };
  }, [game, pause]);

  // ลากเหนือหัวเมนคือหมุนมุมกล้อง ลากต่ำกว่านั้นหรือที่จอยคือเดิน จุดแรกที่แตะคือศูนย์กลางจอย
  const REACH = 46, move = useCallback((e: PointerEvent) => { const s = stick.current; if (e.pointerId !== s.id) return; let x = (e.clientX - s.ox) / REACH, z = (e.clientY - s.oy) / REACH; const d = Math.hypot(x, z); if (d > 1) { x /= d; z /= d; } s.x = d < 0.18 ? 0 : x; s.z = d < 0.18 ? 0 : z; if (knob.current) knob.current.style.transform = `translate(${x * 30}px, ${z * 30}px)`; }, []);
  const grab = (e: PointerEvent) => { const s = stick.current; if (s.id !== -1) return; e.currentTarget.setPointerCapture(e.pointerId); Object.assign(s, { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, z: 0 }); };
  const drop = (e: PointerEvent) => { const s = stick.current; if (e.pointerId !== s.id) return; Object.assign(s, { id: -1, x: 0, z: 0 }); if (knob.current) knob.current.style.transform = ''; };
  const lift = (e: PointerEvent) => { if (e.pointerId === look.current.id) look.current.id = -1; else drop(e); };
  const act = (fn: () => void) => ({ onPointerDown: (e: PointerEvent) => { e.preventDefault(); fn(); }, onClick: (e: { detail: number }) => { if (e.detail === 0) fn(); } });
  // ∞ งานเปลี่ยนระหว่างเล่น อ่านจากเครื่องเกมทุกครั้ง
  const level = game.level, members = memberNames(level), hearts = endless ? ENDLESS_HEARTS : LEVELS[level]!.hearts, newEvent = endless && hud.round > 0 && hud.round % EVENT_EVERY === 0;
  const lesson = hud.lesson, mode = ROUNDS[hud.round % ROUNDS.length]!.mode, group = mode === 'group', stars = LEVELS[level]!.stars[mode].length, snap = hud.snap;

  return (
    <>
      <div className="absolute inset-0 z-10 touch-none" onPointerDown={e => { const r = scene.finder(game.c, game.mode()); if (e.clientY > r.y + r.h * 0.15) return grab(e); e.currentTarget.setPointerCapture(e.pointerId); look.current = { id: e.pointerId, x: e.clientX }; }} onPointerMove={e => { const l = look.current; if (e.pointerId !== l.id) return move(e); scene.turn(e.clientX - l.x); l.x = e.clientX; }} onPointerUp={lift} onPointerCancel={lift} />
      <div ref={stage} className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        <div ref={finder} className="finder" data-hot={hud.hot} data-lesson={practice} hidden={!!snap}><i /><i /><i /><i /><small><b />REC</small><strong key={hud.left} className="chunky">{hud.left}</strong></div>
        <div className="xl-sign" data-on={hud.sign !== 0} data-side={hud.sign || undefined} aria-hidden="true"><div><img src={face} alt="" /><span>{XL_SIGN}</span></div><i /></div>
        {hud.warn !== 0 && <p className="xl-warn" data-side={hud.warn} role="status">ป้ากำลังยกป้าย!</p>}
        <div ref={bubble} hidden={!talk.text || !!snap} className="absolute top-0 left-0" role="status"><p key={talk.id} className="talk talk-up animate-quip">{talk.text}</p></div>
        {ult && !snap && <p className="ult-call chunky">{ult}</p>}
        {!snap && !practice && <p key={`r${hud.round}`} className="round-call chunky">{newEvent ? `${LEVELS[level]!.short}!` : group ? 'ตามไฟไป!' : hud.round === 0 ? (stars === 1 ? 'ไปยืนข้างเมน!' : `ไปหา${members[game.oshi]}!`) : `รูปที่ ${hud.round + 1}`}</p>}
      </div>
      {flash > 0 && <div key={flash} className="flash" aria-hidden="true" />}
      {snap && <Polaroid key={hud.round} snap={snap} />}
      {lesson && lesson !== 'done' && <header data-inset="top" className="coach">
        <small>สอนเล่น {Object.keys(LESSON).indexOf(lesson) + 1}/{Object.keys(LESSON).length} · ไม่จับเวลา</small><b role="status">{LESSON[lesson][0]}</b><span>{LESSON[lesson][1]}</span>
        <button type="button" onClick={onQuit}>ข้ามการสอน</button>
      </header>}
      {!practice && <header data-inset="top" className="pointer-events-none absolute inset-x-0 top-0 z-20 mx-auto max-w-[760px] px-2.5 pt-[max(10px,env(safe-area-inset-top))]">
        <div className="flex items-stretch gap-2">
          <div className="hud-box bg-gold"><b>{endless ? hud.round + 1 : `${hud.round + 1}/${ROUNDS.length}`}</b><small>{endless ? 'รูป ∞' : 'รอบ'}</small><small className="hearts" aria-label={`พลาดได้อีก ${hud.hearts} รูป`}>{'♥'.repeat(Math.max(0, hud.hearts))}<i>{'♥'.repeat(Math.max(0, hearts - Math.max(0, hud.hearts)))}</i></small></div>
          <div className="hud-box mode flex-1" data-group={group}><b>{stars > 2 ? names.group : members.join(' × ')}</b><small>{group ? 'ยืนในวงไฟ' : stars === 1 ? 'ยืนข้างเมน' : `ยืนข้าง ${members[game.oshi]}`}</small></div>
          <div className="hud-box bg-paper"><b>{hud.score}</b><small>{endless ? `สถิติ ${best} รูป` : `ผ่านที่ ${LEVELS[level]!.min}`}</small></div>
          <MuteButton className="pointer-events-auto grid w-12 place-content-center rounded-xl border-4 border-ink bg-paper" />
        </div>
      </header>}
      <button type="button" aria-label="พักเกม หรือออกจากเกม" onClick={pause} hidden={practice} className="shot-pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4.500v16H6zM13.500 4H18v16h-4.500z" /></svg></button>
      <button type="button" {...act(() => game.special())} hidden={practice && lesson !== 'ult'} disabled={hud.ult === 0} aria-label={`ไม้ตายกังฟูกระโดดเตะ เหลือ ${hud.ult} ครั้ง`} className="ult-btn" ref={ults}><span key={hud.ult}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2a2.300 2.300 0 1 1 0 4.600A2.300 2.300 0 0 1 13 2zM8.500 7.500l5 1 3-2.500 1.600 1.700-3.700 3.600-.4 2.700 8 2.500-.8 2.600-10-2-2 4.400-5-.5.300-2.500 3.200-.2.8-5.800-3 .8-1.800 3L1.500 15l2.300-4.600z" /></svg><b>ท่าไม้ตาย</b><i>{'★'.repeat(hud.ult) || 'หมด'}</i></span><kbd>Q</kbd></button>
      <button type="button" {...act(() => game.friends())} hidden={practice} disabled={hud.pals === 0} aria-label="พลังติ่ง เรียกเพื่อนมาโพสหมู่บังป้า" className="ult-btn pal-btn"><span key={hud.pals}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="3.500" /><circle cx="5" cy="10" r="2.700" /><circle cx="19" cy="10" r="2.700" /><path d="M6.500 21c0-5 2-8 5.500-8s5.500 3 5.500 8zM1 20c0-4 1.500-6 4-6M23 20c0-4-1.500-6-4-6" /></svg><b>พลังติ่ง</b><i>{hud.pals > 1 ? `เพื่อน ×${hud.pals}` : hud.pals ? 'เรียกเพื่อน' : 'หมด'}</i></span><kbd>R</kbd></button>
      {hud.medic && !snap && <button ref={medic} type="button" {...act(() => game.help())} className="thank-btn medic-btn"><svg viewBox="0 0 24 24" aria-hidden="true"><path className="tri" d="M12 2.500 22.500 21h-21z" /><path d="M10.700 8.500h2.600l-.5 6.500h-1.600zM12 16.300a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3z" /></svg><b>เรียก staff ด่วน!</b><kbd>G</kbd></button>}
      {hud.thank !== 0 && !hud.medic && !snap && <button ref={thanks} type="button" {...act(() => game.thank())} aria-disabled={hud.thank === 1} className="thank-btn"><b>{hud.thank === 2 ? '🙏 กดขอบคุณ +1' : 'เข้าใกล้พี่ staff'}</b><kbd>F</kbd></button>}
      <footer data-inset="bottom" className="shot-deck">
        <div className="joy" aria-hidden="true" onPointerDown={grab} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}><i ref={knob} /><small>ลากเดิน</small><kbd>WASD</kbd></div>
        <button type="button" {...act(() => game.pose())} data-hot={hud.hot && !hud.posing && !snap} className="key key-round key-pose"><PoseIcon /><b>โพสท่า!</b><small>{POSE_NAMES[hud.next]}</small><kbd>E</kbd></button>
        <button type="button" {...act(() => game.push())} aria-disabled={hud.cool} style={{ '--cd': `${PUSH_CD}s` } as React.CSSProperties} className="key key-round key-push"><PushIcon /><b>เบียด!</b><kbd>Space</kbd></button>
      </footer>
      {lesson === 'done' && <div className="lesson-done" role="dialog" aria-label="สอนจบแล้ว"><div><p>🎉 สอนจบแล้ว! พร้อมเข้างานจริง</p><button type="button" autoFocus className="go-btn" onClick={onPlay}>ลุย!</button><button type="button" onClick={onQuit}>กลับหน้าหลัก</button></div></div>}
      {paused && <PauseDialog note={PAUSE_NOTE} facts={[endless ? `รูปที่ ${hud.round + 1}` : `รูปที่ ${hud.round + 1}/${ROUNDS.length}`, `${hud.score} แต้ม`]} onResume={resume} onRestart={onRestart} onQuit={onQuit} />}
    </>
  );
}

function Polaroid({ snap: { shot, photo, line } }: { snap: Snap }) {
  const box = useRef<HTMLDivElement>(null); useEffect(() => { box.current?.replaceChildren(photo); }, [photo]);
  return (
    <div className="polaroid-wrap" role="status"><figure className="polaroid">
      <div ref={box} />
      <span className="mark" data-score={shot.total === 0 ? 0 : shot.base}>+{shot.total}<small>{shot.total === 0 && shot.base > 0 ? 'โดนหัก' : LABEL[shot.base]}</small></span>
      <figcaption>{line}</figcaption>
      <p><b className={shot.total >= PASS_MIN ? 'up' : 'down'}>{shot.total >= PASS_MIN ? 'ผ่าน! ไปต่อ' : 'ไม่ผ่าน เสียหัวใจ 1 ดวง'}</b></p>
      {(shot.bonus || shot.penalty || shot.fault === 'dark') && <p>{shot.bonus && <b className="up">ประกบเมน +1</b>}{shot.penalty && <b className="down">บังเมนคนอื่น −1</b>}{shot.fault === 'dark' && <b className="down">ไม่ได้ยืนในวงไฟ −1</b>}</p>}
    </figure></div>
  );
}
