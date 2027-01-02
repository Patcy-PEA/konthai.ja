import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { type EventKind, BRAKE_AT, EVENT_TIME, eventsFor, PEEKS, PEEK_COMBO, GRUMBLES, GRUMBLE_EVERY, ANNOUNCE, ANNOUNCE_AT, CLIP, CURSES, NEXT_AT, PRANKS, QUEUE_FIRST, QUEUE_LINES, QUEUE_TIME, RIDERS, FAKES, LINES, PASSING_AT, REASONS, targetFor, PRIORITY, STATIONS, STATION_TIME, TICKET_COLOR, DEPOT, drinkFor, destFor, DECOY_EXTRA, HELPS, HELP_TIME, hurryFor, type HelpKind, type Story, type TitleId } from '../data/gameData.ts';
import { createGame, scolded, titleFor, type Game, type GameEvent, type PointKey } from '../game/engine.ts';
import type { Face, TrainScene } from '../scene/train.ts';
import { crewFor, cutter } from '../scene/platform.ts';
import { NewTicket } from './NewTicket.tsx';
import { ringPhone } from '../utils/ring.ts';
import { PeekTicket } from './PeekTicket.tsx';
import { RideGuide } from './RideGuide.tsx';
import { Coach } from './Coach.tsx';
import { createLesson, type Lesson } from '../game/lesson.ts';
import { PauseDialog } from './PauseDialog.tsx';
import { QueuePad } from './QueuePad.tsx';
import { PlayButton } from './PlayButton.tsx';
import { RouteSign } from './RouteSign.tsx';
import { BOARD, createQueue, gotSeat, inZone, progress, type Side } from '../game/queue.ts';
import { deal } from '../game/deal.ts';
import { DropGrab, PoleGrab } from './PoleGrab.tsx';
import { EventDialog } from './EventDialog.tsx';
import { HelpGame } from './HelpGame.tsx';
import { Controls } from './Controls.tsx';
import { SignBadge, TicketIcon } from './SignIcon.tsx';
import { MuteButton } from './Corner.tsx';
import { Ticket } from './Ticket.tsx';
import { canTalk, isElder, announce, hush, sfx, stopTrain, talkAs, trainSound } from '../utils/sound.ts';

export interface Result { tickets?: number; title: TitleId; score: number; dest: string; at: string; target: number; mission: string; color: string; ending: string; yields: number; scolded: number; warns: number; level: number; /** มีค่า = เล่นโหมด ∞ ผ่านมากี่ป้าย */ stops?: number }
interface Props { scene: TrainScene; high: number; level: number; story: Story; onEnd: (r: Result) => void; onRestart: () => void; onQuit: () => void; endless?: boolean; lesson?: boolean; onLessonDone: () => void }

/** ดูคลิปเปิดเต็มครั้งเดียว ตาต่อไปเริ่มที่แนะนำตัวแชมป์ */
let seenClip = false;
const HITSTOP = 0.3, END_SCENE = 1.7;
const LINE_OF: Partial<Record<PointKey, keyof typeof LINES>> = { caught: 'fakeSleepCaught', decoySeat: 'badSeatGrab', yield: 'yieldSuccess' };
const BAD = new Set<PointKey>(['fell', 'callNo', 'kidStay', 'redSeat', 'noYield', 'caught', 'fakeYield', 'decoySeat', 'coldSeat', 'noTea', 'noCall']);
const signed = (n: number) => (n > 0 ? '+' : '−') + Math.abs(n);

interface Hud { dest: number; tickets: number; score: number; karma: number; time: number; station: number; stops: number; seated: boolean; asleep: boolean; combo: number; bubble: string; real: boolean; offer: boolean; blocked: boolean; into: number; doors: boolean; prank: boolean; help: HelpKind | null; helpLeft: number; helping: boolean; event: EventKind | null; busy: number; teach: boolean; eventLeft: number; held: number }
const hudOf = (g: Game): Hud => ({ score: g.score, karma: g.karma, time: Math.floor(g.time / 5), station: g.station, stops: g.stops, seated: g.seat !== null, asleep: g.asleep, combo: g.combo, bubble: g.visit ? (g.visit.real ? PRIORITY : FAKES)[g.visit.who].say[g.visit.say] : '', real: !!g.visit?.real, offer: !!g.offer, blocked: !!g.offer?.blocked, event: g.event && !g.event.done ? g.event.kind : null, dest: g.dest, tickets: g.tickets, busy: Math.max(0, Math.ceil(g.busy)), teach: !!g.event?.teach, held: Math.round((g.event?.held ?? 0) * 20) / 20, eventLeft: g.event && !g.event.done ? Math.ceil(((g.event.kind === 'brake' ? BRAKE_AT : EVENT_TIME) - g.event.t) * 10) / 10 : 0, into: Math.floor((g.time % STATION_TIME) * 10) / 10, doors: g.doorsOpen, prank: !!g.prank && !g.prank.done && g.prank.t > 0.6, help: g.help?.state === 'ask' && g.help.t > 0.6 ? g.help.kind : null, helpLeft: g.help ? Math.max(1, Math.ceil(HELP_TIME - g.help.t)) : 0, helping: g.help?.state === 'busy' });
/** นาฬิกาในเรื่องเดิน 1 นาทีทุก 5 วิ */
const clockAt = (start: string, add: number) => { const [h, m] = start.split(':').map(Number), t = h * 60 + m + add; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
const place = (el: RefObject<HTMLElement | null>, p: { x: number; y: number } | null, half = 0) => { if (el.current && p) el.current.style.transform = `translate(${Math.max(half + 8, Math.min(innerWidth - half - 8, p.x))}px, ${p.y}px)`; };

export function GameBoard({ scene, high, level, story, onEnd, onRestart, onQuit, endless = false, lesson = false, onLessonDone }: Props) {
  const [game] = useState(() => lesson ? createLesson(destFor(level)) : createGame(Math.random, destFor(level, Math.random()), endless ? 1 : hurryFor(level), true, endless, eventsFor(endless ? Infinity : level), endless || level > 1 ? DECOY_EXTRA : 0));
  // หน้าอธิบายก่อนเล่น ครั้งเดียวต่อเครื่อง รอบสอนมีกรอบของตัวเองแล้ว
  const [guide, setGuide] = useState(() => !lesson && !localStorage.getItem('seatwar:guide'));
  const [step, setStep] = useState<Lesson['step']>('sit'), learned = useRef(onLessonDone);
  useEffect(() => { learned.current = onLessonDone; });
  const [dealt] = useState(() => deal()), [told] = useState(() => ({ ...story, clock: clockAt(story.clock, dealt.late) }));
  const firstStop = STATIONS[((game.dest % STATIONS.length) + STATIONS.length) % STATIONS.length];
  const [fresh, setFresh] = useState<{ to: number; left: number } | null>(null);
  useEffect(() => { if (!fresh) return; const t = setTimeout(() => setFresh(null), 2800); return () => clearTimeout(t); }, [fresh]);
  const goal = endless ? high : targetFor(game.dest) + dealt.bonus, drink = drinkFor(level);
  const [hud, setHud] = useState(() => hudOf(game));
  const [quip, setQuip] = useState({ id: 0, text: '', bad: false });
  const [pops, setPops] = useState<{ id: number; text: string; bad: boolean; x: number; y: number }[]>([]);
  const [karmaPop, setKarmaPop] = useState({ id: 0, by: 0 });
  const [ending, setEnding] = useState('');
  // ticket = อ่านตั๋วบนชานชาลา, board = ต่อแถวกั้นคนแซงแล้วขึ้นรถ, play = ในโบกี้
  const [phase, setPhase] = useState<'ticket' | 'board' | 'play'>('ticket'), started = phase === 'play', begun = useRef(false), [queue] = useState(() => createQueue({ from: seenClip ? BOARD.short : BOARD.clip, crew: crewFor(dealt.champ), first: QUEUE_FIRST, hurry: hurryFor(level) })), [row, setLine] = useState({ clip: 1, rank: QUEUE_FIRST, left: QUEUE_TIME, hot: 0 as Side | 0, locked: false, done: false }), block = useRef((_: Side) => {}), boardingRef = useRef(false);
  const stage = useRef<HTMLDivElement>(null), bubble = useRef<HTMLDivElement>(null), ring = useRef<HTMLDivElement>(null), talk = useRef<HTMLDivElement>(null);
  const press = useRef({ at: 0, wasAsleep: false }), done = useRef(onEnd);
  useEffect(() => { done.current = onEnd; });

  useEffect(() => {
    let id = 0, faceFor = 0, over = 0, sat = 0, calm = 0, snore = 0, shown = '', replied = true, lastLine = '', showed = false, quipAge = 9, speaker = '', warned = 0, notices: string[] = [];
    // คำพูดขึ้นเป็นบอลลูนที่ตัวคนพูด ระหว่างมีคนป่วนให้คุยกันก่อน คนอื่นเงียบ
    const line = (text: string, who = '', bad = false) => { speaker = who || scene.pickSpeaker(game.seat); quipAge = 0; setQuip({ id: ++id, text, bad }); if (/^[hk]/.test(who) || bad) talkAs(scene.dollOf(speaker), text); };
    const say = (key: keyof typeof LINES, bad = false) => {
      if (game.prank && game.prank.after < 1.9 && !bad && key !== 'warn') return;
      if (game.help?.state === 'ask' && !bad) return;
      const all = LINES[key], fresh = all.filter(l => l !== lastLine), text = (fresh.length ? fresh : all)[Math.floor(Math.random() * (fresh.length || all.length))];
      lastLine = text; line(text, '', bad);
    };
    // ลุงหรือป้าที่นั่งอยู่บ่นออกเสียง คืน false ถ้าไม่มีใครบ่นได้ตอนนี้
    let moanGap = 0, moaned = false;
    const moan = (kind: keyof typeof GRUMBLES) => {
      const who = scene.pickSpeaker(game.seat, isElder); if (who === 'me' || !canTalk()) return false;
      const fresh = GRUMBLES[kind].filter(l => l !== lastLine); lastLine = fresh[Math.floor(Math.random() * fresh.length)]; moanGap = 0; line(lastLine, who); talkAs(scene.dollOf(who), lastLine); return true;
    };
    const face = (f: Face, sec: number) => { scene.face = f; faceFor = sec; };
    const shake = () => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) stage.current?.parentElement?.animate([0, -7, 6, -4, 3, 0].map((x, i) => ({ transform: `translate(${x}px, ${i % 2 ? 4 : 0}px)` })), { duration: 260 }); };
    const pop = (text: string, bad: boolean, karma: number) => { if (karma) setKarmaPop({ id: ++id, by: karma }); const at = scene.bodyPoint('me', 0.38) ?? { x: innerWidth / 2, y: innerHeight / 2 }, me = ++id; setPops(p => [...p.slice(-3), { id: me, text, bad, x: Math.max(100, Math.min(innerWidth - 100, at.x)), y: at.y }]); setTimeout(() => setPops(p => p.filter(q => q.id !== me)), 1300); };

    // ทั้งโบกี้รุมสาปส่ง: บอลลูนแดงเด้งจากหัวคนทีละคน
    const curse = () => [...CURSES].sort(() => Math.random() - 0.5).slice(0, 5).forEach((text, i) => setTimeout(() => {
      const at = scene.bodyPoint(scene.pickSpeaker(null), 1.06), me = ++id; if (!at) return; sfx.tick();
      setPops(p => [...p, { id: me, text, bad: true, x: Math.max(80, Math.min(innerWidth - 80, at.x)), y: at.y - (i % 3) * 34 }]); setTimeout(() => setPops(p => p.filter(q => q.id !== me)), 1300);
    }, i * 260));

    const handle = (e: GameEvent) => {
      if (e.type === 'station') { sfx.chime(); sfx.door(); if (e.index) announce(`ถึงแล้ว สถานี${STATIONS[e.index].name}`); scene.lostShoe = false; if (e.slid) say(e.asleep ? 'overslept' : 'brake'); else line(STATIONS[e.index].joke); }
      else if (e.type === 'prank') { sfx.alert(); warned = 0; moaned = false; line(PRANKS[e.who].say, 'k' + e.who); }
      else if (e.type === 'offer') { sfx.alert(); const call = RIDERS[e.rival].call; if (call && !game.prank) line(call, 'r' + e.rival); }
      else if (e.type === 'help') { sfx.alert(); replied = false; line(e.kind === 'tea' ? `ว้าย! ${drink.name}หก ${drink.emoji}` : HELPS[e.kind].who[0][1], 'h0'); }
      else if (e.type === 'visit') sfx.alert();
      else if (e.type === 'event') { sfx.alert(); if (game.event?.kind === 'brake') announce('รถจะเบรก จับเสาด้วยค่ะ'); const seen = `seatwar:event:${e.kind}`; if (game.event && !localStorage.getItem(seen)) { game.event.teach = true; localStorage.setItem(seen, '1'); } }
      else if (e.type === 'note') { if (e.key === 'missedSeat' || e.key === 'noSeat') sfx.tick(); else if (e.key !== 'rushLate') sfx.pok(); if (e.key === 'standUp') scene.lostShoe = false; say(e.key); }
      else if (e.type === 'points') {
        const bad = BAD.has(e.key); pop(`${signed(e.score)}${e.key === 'sitting' ? '' : ` ${REASONS[e.key]}`}${e.key === 'yield' && e.combo > 1 ? ` x${e.combo}` : ''}`, e.score < 0, e.karma);
        // เล่นดีได้ดูตั๋วเพิ่ม อย่างละครั้งต่อใบ
        const won = e.key === 'warn' ? 'warn' : e.key === 'yield' && e.combo >= PEEK_COMBO ? 'combo' : null;
        if (won && !lesson && !earnedRef.current[won]) { earnedRef.current = { ...earnedRef.current, [won]: true }; setEarned(earnedRef.current); flash('🎫 ได้ดูตั๋วเพิ่ม!', false); }
        if (e.key === 'sitting') { if (++sat % 3 === 1 && quipAge > 2) say('sitting'); return; }
        if (e.key === 'calm') { if (++calm % 3 === 1 && quipAge > 1.5) say('calm'); return; }
        if (e.key === 'tired') { sfx.tick(); say('tired'); return; }
        if (e.key === 'warn') { sfx.ting(3); line(PRANKS[game.prank!.who].warn, 'me'); warned = 1; return; }
        if (e.key !== 'noWarn' || !moan('tail')) say(LINE_OF[e.key] ?? (e.key as keyof typeof LINES), bad);
        if (e.key === 'redSeat') { scene.cursed = 2.4; curse(); }
        if (bad) { sfx.bong(); shake(); face('awkward', 1.3); } else if (e.key === 'exit') sfx.ting(4); else if (e.key === 'yield') { sfx.ting(e.combo); face('touched', 1.3); } else sfx.pok();
        if (e.key === 'fastSeat') scene.lostShoe = true; else if (e.key === 'yield' || e.key === 'fakeYield') scene.lostShoe = false;
      } else if (e.type === 'ticket') { setPeeked(0); earnedRef.current = { combo: false, warn: false }; setEarned(earnedRef.current); setFresh({ to: game.dest % STATIONS.length, left: game.dest - game.stops }); sfx.chime(); }
      else if (e.type === 'end' && e.kicked) sfx.bong();
    };

    scene.setMode({ name: 'platform', champ: dealt.champ }); scene.spill(drink); let boarding = false, opened = false, came = false, clipNo = 0, lineKey = '';
    // ก่อนเข้าโบกี้: ต่อแถว กั้นคนแซงซ้ายขวา
    const flash = (text: string, bad: boolean, who = 'me') => { const at = scene.bodyPoint(who, 1.05) ?? scene.headOf('me'), me = ++id; if (!at) return; setPops(p => [...p.slice(-3), { id: me, text, bad, x: Math.max(90, Math.min(innerWidth - 90, at.x)), y: Math.max(170, at.y) }]); setTimeout(() => setPops(p => p.filter(q => q.id !== me)), 1300); };
    const pick = (a: string[]) => { const fresh = a.filter(l => l !== lastLine); return lastLine = fresh[Math.floor(Math.random() * fresh.length)]; };
    block.current = side => {
      if (!boarding) return; if (queue.t < BOARD.ready) { queue.skip(); return; } const r = queue.tap(side); if (!r) return;
      if (r.type === 'block') { sfx.pok(); scene.nudge(); shake(); line(pick(QUEUE_LINES.block), 'me'); }
      else { sfx.tick(); flash(pick(QUEUE_LINES.whiff), true); }
    };
    scene.onFrame = dt => {
      if (!begun.current) {
        if (!boardingRef.current) return; if (!boarding) { boarding = true; if (!lesson) seenClip = true; } if (!came && queue.t > -0.3) { came = true; sfx.whoosh(); }
        // รอบสอน: คนแซงค้างรอหน้าเราจนกว่าจะกั้น
        const hold = lesson && queue.cuts.some(c => c.state === 'run' && progress(c, queue.t) > 0.75); if (hold) queue.lock = 0;
        for (const e of queue.tick(hold ? 0 : dt)) {
          if (e.type === 'come') { const c = cutter(e.cut.who); sfx.alert(); line(c.say, c.key); }
          else { sfx.bong(); shake(); flash(pick(QUEUE_LINES.slip), true); }
        }
        const t = queue.t; quipAge += dt; if (quipAge > 1.5 && quipAge - dt <= 1.5) setQuip({ id: ++id, text: '', bad: false });
        place(talk, scene.bodyPoint(speaker, 0.5), (talk.current?.firstElementChild?.clientWidth ?? 0) / 2);
        trainSound(t < -1.2 ? 0 : Math.max(0, Math.min(1, 1 - t / BOARD.stop)), dt); if (!opened && t > BOARD.open - 0.7) { opened = true; sfx.chime(); sfx.door(); }
        const clip = t < BOARD.ready ? CLIP.filter(([at]) => t >= at).length : 0, done = t > 0.9; if (clip !== clipNo) { clipNo = clip; if (clip) sfx.tick(); }
        const next = { clip, rank: queue.rank, left: Math.max(0, Math.min(QUEUE_TIME, Math.ceil(-t * 10) / 10)), hot: queue.cuts.find(c => inZone(c, t))?.side ?? 0 as const, locked: queue.lock > 0, done }, key = JSON.stringify(next);
        if (key !== lineKey) { if (done && !lineKey.includes('"done":true')) { if (gotSeat(queue.rank)) sfx.ting(6 - queue.rank); else sfx.bong(); } lineKey = key; setLine(next); }
        // ประตูปิดเต็มจอก่อน แล้วค่อยสลับฉากหลังประตู
        // รอบสอน: กั้นได้สองคนแล้วเข้าโบกี้เลย ไม่ต้องรอรถ
        if (lesson && queue.blocks >= 2) over += dt;
        // เปิดป้ายบนก่อน แล้วค่อยเข้าฉาก กล้องจะได้วัดพื้นที่ว่างถูก
        const inside = lesson ? over > 1.6 : t > BOARD.end + 0.45;
        if (lesson ? over > 1.2 : t > BOARD.end) setPhase('play');
        if (inside) { begun.current = true; over = 0; setQuip({ id: ++id, text: '', bad: false }); if (!lesson) game.rush(queue.rank); scene.setMode({ name: 'play', game }); }
        return;
      }
      if (pausedRef.current) return;
      if (game.over) { stopTrain(); game.drain().forEach(handle); setHud(hudOf(game)); }
      // hitstop: หยุดภาพ 0.3 วิ ก่อนไปหน้าสรุป ถ้าโดนไล่ลงให้เห็นฉากปลิวก่อน
      if (game.over) {
        over += dt; if (over < HITSTOP) return;
        const bad = game.kicked || game.missed || game.wrong;
        if (!showed) { showed = true; setEnding(lesson ? 'สอนจบแล้ว!' : game.kicked ? 'โดนเชิญลงสถานีหน้า!' : game.missed ? 'เลยป้ายแล้ว!' : game.wrong ? 'ลงผิดสถานี!' : endless ? 'จบรอบ เก็บแต้ม!' : 'ลงถูกแล้ว!'); if (bad) { sfx.lose(); shake(); } else sfx.win(); if (!game.missed) scene.setMode({ name: game.kicked ? 'kicked' : 'exit', game }); else scene.face = 'panic'; }
        if (over > HITSTOP + END_SCENE) { scene.onFrame = undefined; if (lesson) learned.current(); else done.current({ title: titleFor(game), score: game.score, dest: endless ? 'ทุกป้ายตามตั๋ว' : STATIONS[game.dest].name, at: STATIONS[game.station + (game.missed ? 1 : 0)]?.name ?? DEPOT, stops: endless ? game.stops : undefined, tickets: endless ? game.tickets : undefined, target: endless ? 0 : goal, mission: endless ? 'นั่งยาว ∞' : story.title, color: TICKET_COLOR[story.kind], ending: game.kicked ? story.kicked : game.missed ? story.missed : game.wrong ? story.wrong : endless ? `รอดมาได้ ${game.stops} ป้าย แล้วเดินลงแบบเท่ๆ` : story.win, yields: game.stats.yields, scolded: scolded(game.stats), warns: game.stats.warns, level }); }
        return;
      }
      trainSound(scene.speed, dt);
      const before = game.time; game.tick(dt);
      const passed = (at: number) => !game.over && before % STATION_TIME < at && game.time % STATION_TIME >= at;
      if (passed(ANNOUNCE_AT)) { if (!notices.length) notices = [...ANNOUNCE].sort(() => Math.random() - 0.5); announce(notices.pop()!); }
      if (passed(NEXT_AT)) { sfx.chime(); announce(`สถานีต่อไป ${STATIONS[(game.station + 1) % STATIONS.length].name}`); }
      if (PASSING_AT.some(s => before < s && game.time >= s)) { scene.passBy(); sfx.whoosh(); if (quipAge > 1) say('nearMiss'); } game.drain().forEach(handle); quipAge += dt; faceFor -= dt;
      moanGap += dt;
      if (game.prank) { if (!moaned && !game.prank.done && game.prank.t > 2.4) moaned = moan('scold'); }
      else if (!lesson && moanGap > GRUMBLE_EVERY && quipAge > 1.5 && !game.visit && !game.help) moan('idle');
      if (warned && game.prank && game.prank.after > 1.1) { warned = 0; line(PRANKS[game.prank.who].sorry, 'k' + game.prank.who); }
      if (!replied && game.help && game.help.t > 1.6) { replied = true; const back = HELPS[game.help.kind].who[1]; if (back && game.help.state === 'ask') line(back[1], 'h1'); }
      if (quipAge > 3.4 && quipAge - dt <= 3.4) setQuip({ id: ++id, text: '', bad: false });
      // ตอนมีปุ่มเตือน/ช่วย ดันบอลลูนคำพูดขึ้นไปเหนือปุ่ม ไม่ให้โดนทับ (บอลลูนห้อยต่ำกว่าจุดยึด 12px)
      const spoken = scene.bodyPoint(speaker, 0.66), alert = (game.prank || game.help) && document.querySelector('.key-help:not([hidden])'), said = talk.current?.firstElementChild as HTMLElement | null | undefined;
      if (spoken && alert && said) spoken.y = Math.min(spoken.y, alert.getBoundingClientRect().top - said.offsetHeight - 18);
      place(talk, spoken, (said?.clientWidth ?? 0) / 2);
      if (faceFor <= 0) scene.face = game.visit && !game.asleep ? 'panic' : 'normal';
      if (game.asleep && (snore -= dt) <= 0) { snore = 1.1; sfx.snore(); }
      if (lesson) setStep((game as Lesson).step);
      const next = hudOf(game), key = JSON.stringify(next); if (key !== shown) { shown = key; setHud(next); }
      const above = scene.headOf('visit'); if (above) above.y = Math.max(above.y, scene.free.top + 64);
      place(bubble, above, (bubble.current?.firstElementChild?.clientWidth ?? 0) / 2);
      const timer = game.visit ?? game.offer; place(ring, game.offer ? scene.seatPoint(game.offer.seat) : null); if (timer) (game.visit ? bubble : ring).current?.style.setProperty('--v', String(1 - timer.t / timer.ttl));
    };
    if (new URLSearchParams(location.search).has('dev')) Object.assign(window, { seatGame: game, seatQueue: queue });
    return () => { scene.onFrame = undefined; scene.face = 'normal'; stopTrain(); hush(); };
  // goal มาจาก state ของตานี้ ไม่เปลี่ยนกลางตา
  }, [game, queue, scene, story]); // eslint-disable-line

  const sleepDown = useCallback(() => { press.current = { at: performance.now(), wasAsleep: game.asleep }; if (!game.asleep) game.sleep(true); }, [game]);
  // แตะสั้น = สลับหลับ/ตื่น, กดค้าง = หลับจนกว่าจะปล่อย
  const sleepUp = useCallback(() => { const { at, wasAsleep } = press.current; if (!at) return; press.current.at = 0; if (wasAsleep || performance.now() - at > 250) game.sleep(false); }, [game]);

  // พักได้เฉพาะตอนอยู่ในโบกี้และยังไม่จบตา
  const [paused, setPaused] = useState(false), pausedRef = useRef(false);
  const pause = useCallback(() => { if (!begun.current || game.over || game.help?.state === 'busy') return; pausedRef.current = true; setPaused(true); press.current.at = 0; game.sleep(false); game.hold(false); stopTrain(); hush(); }, [game]);
  const resume = useCallback(() => { pausedRef.current = false; setPaused(false); }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.code; if (pausedRef.current || game.help?.state === 'busy') return; if (k === 'Escape') { e.preventDefault(); pause(); return; } if (!begun.current) { if (k === 'KeyA' || k === 'ArrowLeft' || k === 'Digit1') block.current(-1); else if (k === 'KeyD' || k === 'ArrowRight' || k === 'Digit3') block.current(1); return; } if (k === 'KeyA' || k === 'Digit1') game.dash(); else if (k === 'KeyS' || k === 'Digit2') game.yieldSeat(); else if (k === 'KeyD' || k === 'Digit3') sleepDown(); else if (k === 'KeyF' || k === 'Digit4') { if (game.event && !game.event.done) { if (game.event.kind === 'brake') game.hold(true); else game.choose(true); } else if (game.prank) game.warn(); else if (game.help) game.goHelp(); else game.getOff(); } else if (k === 'KeyG') game.choose(false); };
    const up = (e: KeyboardEvent) => { if (e.code === 'KeyD' || e.code === 'Digit3') sleepUp(); else if ((e.code === 'KeyF' || e.code === 'Digit4') && (game.event?.kind === 'lean' || game.event?.kind === 'door')) game.hold(false); };
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', sleepUp);
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', sleepUp); };
  }, [game, pause, sleepDown, sleepUp]);

  // ดูตั๋วได้ PEEKS ครั้งต่อใบ เวลาหยุดระหว่างดู
  const [peek, setPeek] = useState(false), [peeked, setPeeked] = useState(0), [earned, setEarned] = useState({ combo: false, warn: false }), peeksLeft = PEEKS + Number(earned.combo) + Number(earned.warn) - peeked;
  const earnedRef = useRef(earned);
  const lookTicket = () => { if (game.over || pausedRef.current || peeksLeft <= 0) return; pausedRef.current = true; setPeek(true); setPeeked(n => n + 1); press.current.at = 0; game.sleep(false); game.hold(false); stopTrain(); hush(); };
  const closeTicket = () => { pausedRef.current = false; setPeek(false); };

  const low = hud.karma <= 35, target = goal;
  const sleepToggle = () => { sleepDown(); press.current.at = game.asleep && !press.current.wasAsleep ? 0 : 1; sleepUp(); };

  // แม่โทรมา: ดังซ้ำจนกว่าจะรับหรือไม่รับ
  const ringing = hud.event === 'call' && !paused && !ending;
  useEffect(() => {
    if (ringing) return ringPhone();
  }, [ringing]);

  // รถจะเบรก: ฉาก 3D โยกแรงขึ้นเรื่อยๆ แล้วกระชากหนึ่งทีตอนเบรก
  const braking = hud.event === 'brake' && !paused && !ending;
  useEffect(() => {
    const car = document.querySelector('main canvas');
    if (!braking || !car || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const sway = car.animate(Array.from({ length: 21 }, (_, k) => ({ transform: `scale(1.08) translateX(${(k % 2 ? 1 : -1) * k * 0.7}px) rotate(${(k % 2 ? 1 : -1) * k * 0.07}deg)` })), { duration: BRAKE_AT * 1000, easing: 'ease-in-out', fill: 'forwards' });
    return () => { sway.cancel(); car.animate([{ transform: 'scale(1.1) translateY(0)' }, { transform: 'scale(1.1) translateY(26px)', offset: 0.25 }, { transform: 'scale(1.08) translateY(-10px)', offset: 0.6 }, { transform: 'none' }], 500); };
  }, [braking]);
  return (
    <>
      <div ref={stage} className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {started && <div key={hud.stops} className="absolute inset-0" aria-hidden="true">
          {(['l', 'r'] as const).map(s => (
            <div key={s} className={`absolute inset-y-0 w-1/2 bg-[#eceaf0] ${s === 'l' ? 'left-0 border-r-4 animate-doors-l' : 'right-0 border-l-4 animate-doors-r'} border-ink`}>
              <div className="absolute inset-x-[18%] top-[30%] h-[26%] bg-[#79bfe0]" style={{ clipPath: s === 'l' ? 'polygon(0 0,60% 0,100% 28%,100% 72%,60% 100%,0 100%)' : 'polygon(100% 0,40% 0,0 28%,0 72%,40% 100%,100% 100%)' }} />
              <div className="absolute inset-x-0 top-[62%] h-7 bg-violet" /><div className="absolute inset-x-0 top-[calc(62%+28px)] h-2 bg-gold" />
            </div>
          ))}
        </div>}
        <div ref={ring} hidden={!hud.offer || !!ending} className="absolute top-0 left-0"><i className="absolute -top-14 -left-7 block size-14 rounded-full border-4 border-ink" style={{ background: 'radial-gradient(closest-side,#fffaf0 58%,#0000 60%),conic-gradient(var(--color-red) calc(var(--v,1)*1turn),#fffaf0 0)' }} /></div>
        <div ref={bubble} hidden={!hud.bubble} className="absolute top-0 left-0 z-10"><p className={`absolute bottom-0 flex w-max -translate-x-1/2 items-center gap-2 rounded-full border-4 border-ink py-1 pr-4 pl-1 text-sm leading-tight font-extrabold ${hud.real ? 'bg-white' : 'bg-[#e4dcf3]'}`}><SignBadge help={hud.real} timer />{hud.bubble}</p></div>
        <div ref={talk} hidden={!quip.text} className="absolute top-0 left-0 z-[5]" role="status"><p key={quip.id} className={`talk animate-quip ${quip.bad ? 'text-red' : ''}`}>{quip.text}</p></div>
        {pops.map(p => <b key={p.id} className={`chunky absolute animate-pop text-xl leading-tight whitespace-nowrap ${p.bad ? 'text-[#ff9d94]' : 'text-gold'}`} style={{ left: p.x, top: p.y }}>{p.text}</b>)}
        {ending && <p className="chunky absolute inset-x-3 top-[34%] animate-stamp text-center text-[clamp(2.2rem,10vw,4.6rem)] leading-tight text-white" role="alert">{ending}</p>}
      </div>

      <header hidden={!started} data-inset="top" className="absolute inset-x-0 top-0 z-20 mx-auto max-w-[760px] px-2.5 pt-[max(10px,env(safe-area-inset-top))] [@media(max-height:520px)]:flex [@media(max-height:520px)]:gap-2">
        <RouteSign brake={hud.event === 'brake' ? hud.eventLeft / BRAKE_AT : 0} station={hud.station} into={hud.into} asleep={hud.asleep} />
        {lesson && started && !ending && <Coach at={step} onSkip={onLessonDone} />}
        <div hidden={lesson} className="mt-2 flex items-stretch gap-2 [@media(max-height:520px)]:mt-0 [@media(max-height:520px)]:flex-1">
          <div className="flex min-w-0 flex-1 flex-col justify-center rounded-xl border-4 border-ink bg-paper px-2.5 py-1 leading-tight">
            <span className="flex items-center justify-between gap-1"><b className="text-2xl font-extrabold tabular-nums">{hud.score.toLocaleString()}</b><span className="flex flex-col items-end leading-tight"><small className={`rounded px-1.5 text-[13px] whitespace-nowrap ${!endless && hud.score >= target ? 'bg-violet text-white' : ''}`}>{endless ? '∞' : hud.score >= target ? 'ถึงเป้าแล้ว' : `เป้า ${target.toLocaleString()}`}</small><small className="px-1.5 text-[13px] whitespace-nowrap">สูงสุด {Math.max(high, hud.score).toLocaleString()}</small></span></span>
            <span className="mt-0.5 flex items-center gap-2 text-[13px]"><b className="font-extrabold">Karma</b>
              <span role="meter" aria-label="Karma" aria-valuenow={hud.karma} aria-valuemin={0} aria-valuemax={100} className="h-3.5 flex-1 overflow-hidden rounded-full border-2 border-ink bg-white"><i className={`block h-full origin-left transition-transform duration-200 ${low ? 'bg-red' : 'bg-violet'}`} style={{ transform: `scaleX(${hud.karma / 100})` }} /></span>
              {karmaPop.by !== 0 && <b key={karmaPop.id} className={`animate-delta rounded px-1 text-sm leading-none font-extrabold ${karmaPop.by > 0 ? 'bg-[#2f8a1d] text-white' : 'bg-red text-white'}`}>{signed(karmaPop.by)}</b>}<b className={`w-6 text-right font-extrabold tabular-nums ${low ? 'text-red' : ''}`}>{hud.karma}</b></span>
          </div>
          <div className={`grid w-[78px] place-content-center rounded-xl border-4 border-ink text-center leading-none bg-gold`}><b className="text-2xl font-extrabold tabular-nums">{clockAt(told.clock, hud.time)}</b><small className="text-[13px]">เวลา</small></div>
          <MuteButton className="say say-sound grid w-12 place-content-center justify-items-center rounded-xl border-4 border-ink bg-paper" />
        </div>
        <div hidden={lesson} className={`relative mt-2 flex min-h-11 justify-end [@media(max-height:520px)]:absolute [@media(max-height:520px)]:top-[106px] [@media(max-height:520px)]:left-2 [@media(max-height:520px)]:mt-0`}>
          <button type="button" aria-label={peeksLeft ? `ดูตั๋ว ได้อีก ${peeksLeft} ครั้ง` : 'ดูตั๋วครบแล้ว'} disabled={!peeksLeft} onClick={lookTicket} className="flex h-11 items-center gap-1.5 rounded-xl border-4 border-ink bg-gold px-2 font-extrabold disabled:bg-[#cbc4d8] disabled:text-[#6b6480]">
            <TicketIcon />
            <span>{peeksLeft ? `ดูตั๋ว ${peeksLeft}` : 'ดูครบแล้ว'}</span>
          </button>
        </div>
      </header>

      <footer hidden={!started} data-inset="bottom" className="absolute inset-x-0 bottom-0 z-20 text-center">
        <button type="button" aria-label="พักเกม หรือออกจากเกม" onClick={pause} className="absolute bottom-[max(8px,env(safe-area-inset-bottom))] left-2 z-10 flex h-11 items-center gap-1 rounded-xl border-3 border-ink bg-paper px-2.5 font-extrabold"><svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true"><path d="M6 4h4.500v16H6zM13.500 4H18v16h-4.500z" /></svg>พัก</button>
        <Controls seated={hud.seated} asleep={hud.asleep} offer={hud.offer} blocked={hud.blocked} busy={hud.busy} visitor={!!hud.bubble} doors={hud.doors} prank={hud.prank} help={hud.help} helpLeft={hud.helpLeft} goHelp={() => game.goHelp()} warn={() => game.warn()} dash={() => game.dash()} yieldSeat={() => game.yieldSeat()} getOff={() => game.getOff()} sleepDown={sleepDown} sleepUp={sleepUp} sleepToggle={sleepToggle} />
      </footer>
      {hud.event === 'brake' && !paused && !ending && <PoleGrab left={hud.eventLeft} teach={hud.teach} hold={on => game.hold(on)} />}
      {hud.event === 'drop' && !paused && !ending && <DropGrab left={hud.eventLeft} hold={on => game.hold(on)} />}
      {hud.event && hud.event !== 'brake' && hud.event !== 'drop' && !paused && !ending && <EventDialog key={hud.event} kind={hud.event} left={hud.eventLeft} total={EVENT_TIME} teach={hud.teach} choose={y => game.choose(y)} held={hud.held} hold={on => game.hold(on)} />}
      {hud.helping && game.help && <HelpGame drink={drink} kind={game.help.kind} limit={game.help.limit} onDone={ok => game.helped(ok)} />}
      {peek && <PeekTicket left={peeksLeft} endless={endless} level={level} story={told} car={dealt.car} from={STATIONS[0].name} dest={STATIONS[game.dest % STATIONS.length]?.name ?? ''} target={target} onClose={closeTicket} />}
      {fresh && !paused && !ending && <NewTicket to={fresh.to} left={fresh.left} />}
      {paused && <PauseDialog onFinish={endless ? () => { resume(); game.stop(); } : undefined} facts={[`${clockAt(told.clock, hud.time)} น.`, `${hud.score.toLocaleString()} แต้ม`]} onResume={resume} onRestart={onRestart} onQuit={onQuit} />}
      {guide && phase === 'ticket' && <RideGuide onClose={() => { localStorage.setItem('seatwar:guide', '1'); setGuide(false); }} />}
      {lesson && !started && <div className={`coach-top at-${phase}`}><Coach at={phase === 'ticket' ? 'ticket' : 'queue'} onSkip={onLessonDone} /></div>}
      {!lesson && !started && <MuteButton className={`float-mute say say-sound ${phase === 'board' ? 'under-goal' : 'on-ticket'}`} />}
      {phase === 'board' && (row.clip ? (
        <button type="button" aria-label="ข้ามคลิป" onPointerDown={e => { e.preventDefault(); block.current(1); }} onClick={e => { if (e.detail === 0) block.current(1); }} className="absolute inset-0 z-30 touch-none text-center">
          <i className="absolute inset-x-0 top-0 h-[9%] bg-[#15101c]" /><span className="absolute inset-x-0 bottom-0 flex h-[15%] min-h-[74px] items-center justify-center bg-[#15101c] px-4"><b key={row.clip} className="animate-quip text-xl leading-snug font-extrabold text-balance text-gold">{CLIP[row.clip - 1][1] || dealt.line}</b></span><span className="absolute top-[calc(9%+12px)] right-3 rounded-full border-3 border-ink bg-paper px-4 py-2 font-extrabold">ข้าม</span>
        </button>
      ) : row.done ? <p className="chunky absolute inset-x-3 top-[24%] z-30 animate-stamp text-center text-[clamp(2.2rem,10vw,4.6rem)] leading-tight text-white" role="alert">ได้ขึ้นคิวที่ {row.rank}<br /><span className="text-gold">{gotSeat(row.rank) ? 'ได้เบาะเลย!' : 'เบาะหมดแล้ว!'}</span></p>
        : row.left > 0 && <QueuePad {...row} tap={side => block.current(side)} />)}
      {phase === 'ticket' && (
        <div className="absolute inset-0 z-30">
          <Ticket endless={endless} level={level} story={told} car={dealt.car} target={target} from={STATIONS[0].name} dest={endless ? firstStop.name : STATIONS[game.dest]?.name ?? ''} />
          <PlayButton onClick={() => { boardingRef.current = true; setPhase('board'); scene.setMode({ name: 'board', queue }); }}>ขึ้นรถ</PlayButton>
        </div>
      )}
    </>
  );
}
