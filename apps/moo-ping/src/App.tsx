import { useEffect, useRef, useState } from 'react';
import { unlockSound } from '@seat/utils/sound.ts';
import { GameBoard } from './components/GameBoard.tsx';
import { IntroClip } from './components/IntroClip.tsx';
import { ResultScreen } from './components/ResultScreen.tsx';
import { StartScreen } from './components/StartScreen.tsx';
import type { Stats } from './data/gameData.ts';
import { StallScene } from './scene/stall.ts';
import { bestEndless, bestScore, hasSeenTutorial, markStage, markTutorial, reachedStage, saveBest, saveEndless } from './utils/save.ts';

/** สิ่งที่เลือกเล่นจากหน้าแรก: เลขด่านเริ่ม (0 = ด่าน 1) หรือเล่นไปเรื่อยๆ */
export type Mode = number | 'endless';

type Screen =
  | { name: 'start' } | { name: 'intro'; round: number; then: 'play' | 'start' }
  | { name: 'play'; round: number; practice: boolean; taught: boolean; mode: Mode } | { name: 'result'; round: number; stats: Stats; record: boolean };

export function App() {
  const host = useRef<HTMLDivElement>(null), [scene, setScene] = useState<StallScene | null>(null), [failed, setFailed] = useState(false), [screen, setScreen] = useState<Screen>({ name: 'start' }), [high, setHigh] = useState(bestScore), [long, setLong] = useState(bestEndless), [pick, setPick] = useState<Mode>(reachedStage), round = useRef(0), mode = useRef<Mode>(0);
  useEffect(() => { try { const s = new StallScene(host.current!); setScene(s); if (new URLSearchParams(location.search).has('dev')) Object.assign(window, { stall: s }); return () => s.dispose(); } catch (e) { console.error(e); setFailed(true); } }, []);
  // key={round} สร้างหน้าจอเล่นใหม่ทั้งก้อนทุกตา ไม่มีสถานะตาเก่าค้าง
  const play = (practice = false, taught = false) => { unlockSound(); setScreen({ name: 'play', round: ++round.current, practice, taught, mode: mode.current }); };
  const clip = (then: 'play' | 'start') => { unlockSound(); setScreen({ name: 'intro', round: ++round.current, then }); };
  const home = () => { if (mode.current !== 'endless') setPick(reachedStage()); setScreen({ name: 'start' }); };
  const afterClip = (then: 'play' | 'start') => (then === 'start' ? home() : play(!hasSeenTutorial()));
  // ข้ามการสอนคือไม่ต้องโชว์การ์ดด่านแรกด้วย เข้าเกมเลย
  const taught = (skipped: boolean) => { markTutorial(); if (skipped) markStage(0); play(false, !skipped); };
  const end = (stats: Stats) => { const record = stats.score > (stats.endless ? long : high); if (record) { if (stats.endless) { saveEndless(stats.score); setLong(stats.score); } else { saveBest(stats.score); setHigh(stats.score); } } setScreen({ name: 'result', round: ++round.current, stats, record }); };
  return (
    <main className="fixed inset-0 overflow-hidden text-ink">
      <div ref={host} className="absolute inset-0" aria-hidden="true" />
      {failed && <p className="absolute inset-x-6 top-1/2 text-center font-extrabold">เครื่องนี้เปิดภาพ 3D ไม่ได้ ลองเปิดด้วยเบราว์เซอร์อื่นหรืออัปเดตเบราว์เซอร์ก่อน</p>}
      {scene && screen.name === 'start' && <StartScreen scene={scene} high={high} long={long} pick={pick} reached={reachedStage()} onPick={setPick} onPlay={() => { mode.current = hasSeenTutorial() ? pick : 0; clip('play'); }} onPractice={() => { mode.current = 0; play(true); }} onClip={() => clip('start')} />}
      {scene && screen.name === 'intro' && <IntroClip key={screen.round} scene={scene} onDone={() => afterClip(screen.then)} />}
      {scene && screen.name === 'play' && <GameBoard key={screen.round} scene={scene} practice={screen.practice} taught={screen.taught} mode={screen.mode} onEnd={end} onPracticeDone={taught} onPractice={() => play(true)} onRestart={() => play()} onQuit={home} />}
      {scene && screen.name === 'result' && <ResultScreen key={screen.round} scene={scene} stats={screen.stats} high={screen.stats.endless ? long : high} record={screen.record} onPlay={() => { markTutorial(); markStage(0); if (mode.current !== 'endless') mode.current = 0; play(); }} onHome={home} />}
    </main>
  );
}
