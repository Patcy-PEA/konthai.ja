import { useEffect, useRef, useState } from 'react';
import { unlockSound } from '@seat/utils/sound.ts';
import { GameBoard } from './components/GameBoard.tsx';
import { IntroClip } from './components/IntroClip.tsx';
import { LevelDialog } from './components/LevelDialog.tsx';
import { ResultScreen } from './components/ResultScreen.tsx';
import { StartScreen } from './components/StartScreen.tsx';
import type { Stats } from './data/gameData.ts';
import { StallScene } from './scene/stall.ts';
import { load, store, type Save } from './utils/save.ts';

type Screen = { name: 'start' } | { name: 'intro' | 'play'; round: number } | { name: 'result'; round: number; stats: Stats; record: boolean };
export function App() {
  const host = useRef<HTMLDivElement>(null), [scene, setScene] = useState<StallScene | null>(null), [failed, setFailed] = useState(false), [screen, setScreen] = useState<Screen>({ name: 'start' }), [save, setSave] = useState(load), [choosing, setChoosing] = useState(false), keep = (s: Save) => setSave(store(s));
  useEffect(() => { try { const s = new StallScene(host.current!); setScene(s); return () => s.dispose(); } catch (e) { console.error(e); setFailed(true); } }, []);
  // key={round} สร้างหน้าจอเล่นใหม่ทั้งก้อนทุกตา ไม่มีสถานะตาเก่าค้าง
  const start = () => { unlockSound(); setScreen(s => ({ name: 'intro', round: s.name === 'start' ? Date.now() : s.round + 1 })); }, home = () => setScreen({ name: 'start' });
  const end = (stats: Stats) => { const best = [...save.best], record = stats.score > best[save.level]!; if (record) best[save.level] = stats.score; keep({ ...save, best, cleared: stats.passed ? Math.max(save.cleared, save.level + 1) : save.cleared }); setScreen(s => ({ name: 'result', round: s.name === 'start' ? 1 : s.round, stats, record })); };
  return (
    <main className="fixed inset-0 overflow-hidden text-ink">
      <div ref={host} className="absolute inset-0" aria-hidden="true" />
      {failed && <p className="absolute inset-x-6 top-1/2 text-center font-extrabold">เครื่องนี้เปิดภาพ 3D ไม่ได้ ลองเปิดด้วยเบราว์เซอร์อื่นหรืออัปเดตเบราว์เซอร์ก่อน</p>}
      {scene && screen.name === 'start' && <StartScreen scene={scene} high={Math.max(...save.best)} onPlay={() => { unlockSound(); setChoosing(true); }} />}
      {scene && choosing && screen.name === 'start' && <LevelDialog save={save} onClose={() => setChoosing(false)} onLevel={i => { keep({ ...save, level: i }); setChoosing(false); start(); }} />}
      {scene && screen.name === 'intro' && <IntroClip key={screen.round} scene={scene} onDone={() => setScreen(s => (s.name === 'intro' ? { ...s, name: 'play' } : s))} />}
      {scene && screen.name === 'play' && <GameBoard key={screen.round} scene={scene} level={save.level} onEnd={end} onRestart={start} onQuit={home} />}
      {scene && screen.name === 'result' && <ResultScreen key={screen.round} scene={scene} stats={screen.stats} level={save.level} high={save.best[save.level]!} record={screen.record} onPlay={start} onNext={() => { keep({ ...save, level: save.level + 1 }); start(); }} onLevels={() => { home(); setChoosing(true); }} />}
    </main>
  );
}
