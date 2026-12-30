import { useCallback, useEffect, useRef, useState } from 'react';
import { MuteButton } from '@seat/components/Corner.tsx';
import { PauseDialog } from '@seat/components/PauseDialog.tsx';
import { INTRO_LINE, PAUSE_NOTE, SPRINT_LINES, SPRINT_TAPS, SPRINT_TIME } from '../data/gameData.ts';
import type { Sprint, StageScene } from '../scene/stage.ts';
import { PLAY, holdMusic, playMusic, warmMusic } from '../utils/music.ts';
import { sfx } from '../utils/sound.ts';
import { RunIcon } from './icons.tsx';

/** รัวปุ่มวิ่งเข้างาน เกจที่ได้เป็นบัฟเดินไวรอบแรก */
export function IntroSprint({ scene, onDone, onRestart, onQuit }: { scene: StageScene; onDone: (boost: number) => void; onRestart: () => void; onQuit: () => void }) {
  const [run] = useState<Sprint & { taps: number }>(() => ({ t: 0, gauge: 0, taps: 0 })), [hud, setHud] = useState({ left: SPRINT_TIME, gauge: 0 }), done = useRef(onDone), over = useRef(false);
  useEffect(() => { void playMusic('sprint', 0.2); warmMusic(...PLAY); }, []);
  useEffect(() => { done.current = onDone; });
  const [paused, setPaused] = useState(false), pausedRef = useRef(false);
  const pause = useCallback(() => { if (over.current) return; pausedRef.current = true; setPaused(true); holdMusic(true); }, []);
  const resume = useCallback(() => { pausedRef.current = false; setPaused(false); holdMusic(false); }, []);
  useEffect(() => { const hide = () => { if (document.hidden) pause(); }; document.addEventListener('visibilitychange', hide); return () => document.removeEventListener('visibilitychange', hide); }, [pause]);
  const finish = useCallback(() => { if (over.current) return; over.current = true; done.current(run.gauge); }, [run]);
  const tap = useCallback(() => { if (over.current || pausedRef.current || run.t >= SPRINT_TIME) return; run.taps++; run.gauge = Math.min(1, run.taps / SPRINT_TAPS); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) scene.shake = Math.max(scene.shake, 0.12); sfx.step(); if (run.taps === SPRINT_TAPS) sfx.ting(); setHud(h => ({ ...h, gauge: run.gauge })); }, [run, scene]);
  useEffect(() => {
    scene.setView({ name: 'sprint', sprint: run });
    scene.onFrame = dt => { if (pausedRef.current) return; run.t += dt; const left = Math.max(0, Math.ceil(SPRINT_TIME - run.t)); setHud(h => (h.left === left ? h : { ...h, left })); if (run.t > SPRINT_TIME + 0.35) finish(); };
    const down = (e: KeyboardEvent) => { if (pausedRef.current || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'Escape') { e.preventDefault(); pause(); } else if (['Space', 'KeyD', 'ArrowRight', 'KeyA', 'ArrowLeft'].includes(e.code)) { e.preventDefault(); tap(); } };
    addEventListener('keydown', down); return () => { scene.onFrame = undefined; removeEventListener('keydown', down); };
  }, [scene, run, tap, finish, pause]);
  const line = SPRINT_LINES[Math.min(SPRINT_LINES.length - 1, Math.floor(hud.gauge * SPRINT_LINES.length))];
  return (
    <>
      <header data-inset="top" className="pointer-events-none absolute inset-x-0 top-0 z-10 px-3 pt-[calc(max(12px,env(safe-area-inset-top))+56px)]">
        <div className="panel text-center"><p className="text-lg leading-snug font-extrabold text-balance">{INTRO_LINE}</p><p className="font-extrabold" style={{ color: "var(--color-red)" }}>กดจนเกจเต็ม รับโบนัส +1</p>
          <div className="gauge" role="meter" aria-label="เกจความเร็ว" aria-valuenow={Math.round(hud.gauge * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ transform: `scaleX(${hud.gauge})` }} /><b>{hud.gauge >= 1 ? 'เต็ม! รอบแรกวิ่งไวขึ้น' : hud.gauge > 0 ? line : 'รัวเลย เดินไวขึ้นรอบแรก'}</b></div>
        </div>
      </header>
      <MuteButton className="float-mute right" />
      <button type="button" aria-label="พักเกม หรือออกจากเกม" onClick={pause} className="shot-pause sprint-pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4.500v16H6zM13.500 4H18v16h-4.500z" /></svg></button>
      {paused && <PauseDialog note={PAUSE_NOTE} facts={['กำลังวิ่งเข้างาน']} onResume={resume} onRestart={onRestart} onQuit={onQuit} />}
      <button type="button" className="skip" onClick={finish}>ข้าม</button>
      <p className="chunky sprint-left" aria-hidden="true">{hud.left > 0 ? hud.left : 'ถึงแล้ว!'}</p>
      <div data-inset="bottom" className="absolute inset-x-0 bottom-0 z-20 grid place-items-center pb-[max(26px,env(safe-area-inset-bottom))]">
        <button type="button" autoFocus className="key key-block sprint-btn" onPointerDown={e => { e.preventDefault(); tap(); }} onClick={e => { if (e.detail === 0) tap(); }}><RunIcon /><b>เร่งฝีเท้า!</b><kbd>Space</kbd></button>
      </div>
    </>
  );
}
