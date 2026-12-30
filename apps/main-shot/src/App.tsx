import { useEffect, useRef, useState } from 'react';
import { unlockSound } from '@seat/utils/sound.ts';
import { GameBoard, type Result } from './components/GameBoard.tsx';
import { IntroSprint } from './components/IntroSprint.tsx';
import { BonusClip } from './components/BonusClip.tsx';
import { ResultScreen } from './components/ResultScreen.tsx';
import { StartScreen } from './components/StartScreen.tsx';
import { StageScene } from './scene/stage.ts';
import { LEVELS, OUTFITS, isAlive } from './data/gameData.ts';
import { LevelDialog } from './components/LevelDialog.tsx';
import { load, pickOutfit, store, type Save } from './utils/save.ts';

const HIGH_KEY = 'mainshot:high';
type Screen = { name: 'start' } | { name: 'sprint' | 'play'; round: number; boost: number } | { name: 'bonus' | 'result'; round: number; result: Result; record: boolean; framed?: HTMLCanvasElement[] };

export function App() {
  const host = useRef<HTMLDivElement>(null), [scene, setScene] = useState<StageScene | null>(null), [failed, setFailed] = useState(false);
  const [screen, setScreen] = useState<Screen>({ name: 'start' }), [high, setHigh] = useState(() => Number(localStorage.getItem(HIGH_KEY)) || 0);
  const [save, setSave] = useState(load), [choosing, setChoosing] = useState(false), keep = (s: Save) => setSave(store(s));
  useEffect(() => { scene?.wear(OUTFITS[save.wear]!.id); }, [scene, save.wear]);
  useEffect(() => { try { const s = new StageScene(host.current!); setScene(s); return () => s.dispose(); } catch { setFailed(true); } }, []);

  // key={round} สร้างหน้าจอเล่นใหม่ทั้งก้อนทุกตา ไม่มีสถานะตาเก่าค้าง
  const start = () => { unlockSound(); setScreen(s => ({ name: 'sprint', round: s.name === 'start' ? 1 : s.round + 1, boost: 0 })); };
  const end = (result: Result) => { const passed = isAlive(save.level, result.snaps.map(s => s.shot.total)) && result.score >= LEVELS[save.level]!.min; keep({ ...save, points: save.points + result.score, cleared: passed ? Math.max(save.cleared, save.level + 1) : save.cleared }); const record = result.score > high; if (record) { localStorage.setItem(HIGH_KEY, String(result.score)); setHigh(result.score); } setScreen(s => ({ name: passed ? 'bonus' : 'result', round: s.name === 'start' ? 1 : s.round, result, record })); };

  return (
    <main className="fixed inset-0 overflow-hidden text-ink">
      <div ref={host} className="absolute inset-0" aria-hidden="true" />
      {failed && <p className="absolute inset-x-6 top-1/2 text-center font-extrabold">เครื่องนี้เปิดภาพ 3D ไม่ได้ ลองเปิดด้วยเบราว์เซอร์อื่นหรืออัปเดตเบราว์เซอร์ก่อน</p>}
      {scene && screen.name === 'start' && <StartScreen scene={scene} high={high} onPlay={() => { unlockSound(); setChoosing(true); }} />}
      {scene && choosing && screen.name === 'start' && <LevelDialog scene={scene} save={save} onClose={() => setChoosing(false)} onOutfit={i => keep(pickOutfit(save, i))} onLevel={i => { keep({ ...save, level: i }); setChoosing(false); start(); }} />}
      {scene && screen.name === 'sprint' && <IntroSprint key={screen.round} scene={scene} onRestart={start} onQuit={() => setScreen({ name: 'start' })} onDone={boost => setScreen(s => (s.name === 'sprint' ? { name: 'play', round: s.round, boost } : s))} />}
      {scene && screen.name === 'play' && <GameBoard key={screen.round} scene={scene} boost={screen.boost} level={save.level} onEnd={end} onRestart={start} onQuit={() => setScreen({ name: 'start' })} />}
      {scene && screen.name === 'bonus' && <BonusClip key={screen.round} scene={scene} level={save.level} score={screen.result.score} onDone={framed => setScreen(s => (s.name === 'bonus' ? { ...s, name: 'result', framed } : s))} />}
      {scene && screen.name === 'result' && <ResultScreen key={screen.round} scene={scene} result={screen.result} level={save.level} points={save.points} record={screen.record} framed={screen.framed} onPlay={start} onNext={() => { keep({ ...save, level: save.level + 1 }); start(); }} onLevels={() => { setScreen({ name: 'start' }); setChoosing(true); }} />}
    </main>
  );
}
