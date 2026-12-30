import { useEffect, useRef, useState } from 'react';
import { unlockSound } from '@seat/utils/sound.ts';
import { GameBoard, type Result } from './components/GameBoard.tsx';
import { IntroSprint } from './components/IntroSprint.tsx';
import { ResultScreen } from './components/ResultScreen.tsx';
import { StartScreen } from './components/StartScreen.tsx';
import { StageScene } from './scene/stage.ts';

const HIGH_KEY = 'mainshot:high';
type Screen = { name: 'start' } | { name: 'sprint' | 'play'; round: number; boost: number } | { name: 'result'; round: number; result: Result; record: boolean };

export function App() {
  const host = useRef<HTMLDivElement>(null), [scene, setScene] = useState<StageScene | null>(null), [failed, setFailed] = useState(false);
  const [screen, setScreen] = useState<Screen>({ name: 'start' }), [high, setHigh] = useState(() => Number(localStorage.getItem(HIGH_KEY)) || 0);
  useEffect(() => { try { const s = new StageScene(host.current!); setScene(s); return () => s.dispose(); } catch { setFailed(true); } }, []);

  // key={round} สร้างหน้าจอเล่นใหม่ทั้งก้อนทุกตา ไม่มีสถานะตาเก่าค้าง
  const start = () => { unlockSound(); setScreen(s => ({ name: 'sprint', round: s.name === 'start' ? 1 : s.round + 1, boost: 0 })); };
  const end = (result: Result) => { const record = result.score > high; if (record) { localStorage.setItem(HIGH_KEY, String(result.score)); setHigh(result.score); } setScreen(s => ({ name: 'result', round: s.name === 'start' ? 1 : s.round, result, record })); };

  return (
    <main className="fixed inset-0 overflow-hidden text-ink">
      <div ref={host} className="absolute inset-0" aria-hidden="true" />
      {failed && <p className="absolute inset-x-6 top-1/2 text-center font-extrabold">เครื่องนี้เปิดภาพ 3D ไม่ได้ ลองเปิดด้วยเบราว์เซอร์อื่นหรืออัปเดตเบราว์เซอร์ก่อน</p>}
      {scene && screen.name === 'start' && <StartScreen scene={scene} high={high} onPlay={start} />}
      {scene && screen.name === 'sprint' && <IntroSprint key={screen.round} scene={scene} onRestart={start} onQuit={() => setScreen({ name: 'start' })} onDone={boost => setScreen(s => (s.name === 'sprint' ? { name: 'play', round: s.round, boost } : s))} />}
      {scene && screen.name === 'play' && <GameBoard key={screen.round} scene={scene} boost={screen.boost} onEnd={end} onRestart={start} onQuit={() => setScreen({ name: 'start' })} />}
      {scene && screen.name === 'result' && <ResultScreen key={screen.round} scene={scene} result={screen.result} record={screen.record} onPlay={start} />}
    </main>
  );
}
