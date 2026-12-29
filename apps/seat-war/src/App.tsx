import { useEffect, useRef, useState } from 'react';
import { GameBoard, type Result } from './components/GameBoard.tsx';
import { ResultScreen } from './components/ResultScreen.tsx';
import { StartScreen } from './components/StartScreen.tsx';
import { STORIES } from './data/gameData.ts';
import { TrainScene } from './scene/train.ts';
import { unlockSound } from './utils/sound.ts';

const HIGH_KEY = 'seatwar:high';
const readHigh = () => Number(localStorage.getItem(HIGH_KEY)) || 0;

type Screen = { name: 'start' } | { name: 'play'; round: number } | { name: 'result'; round: number; result: Result; record: boolean };

export function App() {
  const host = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState<TrainScene | null>(null);
  const [failed, setFailed] = useState(false);
  const [screen, setScreen] = useState<Screen>({ name: 'start' });
  const [first] = useState(() => Math.floor(Math.random() * STORIES.length));
  const [high, setHigh] = useState(readHigh);

  useEffect(() => {
    try { const s = new TrainScene(host.current!); setScene(s); return () => s.dispose(); } catch { setFailed(true); }
  }, []);

  // key={round} ทำให้ GameBoard ถูกสร้างใหม่ทั้งก้อนทุกตา ไม่มีสถานะตาเก่าค้าง
  const play = () => { unlockSound(); setScreen(s => ({ name: 'play', round: s.name === 'start' ? 1 : s.round + 1 })); };
  const end = (result: Result) => {
    const record = result.score > high; if (record) { localStorage.setItem(HIGH_KEY, String(result.score)); setHigh(result.score); }
    setScreen(s => ({ name: 'result', round: s.name === 'play' ? s.round : 1, result, record }));
  };

  if (new URLSearchParams(location.search).has('dev')) Object.assign(window, { seatEnd: end });

  return (
    <main className="fixed inset-0 overflow-hidden text-ink">
      <div ref={host} className="absolute inset-0" aria-hidden="true" />
      {failed && <p className="absolute inset-x-6 top-1/2 text-center font-extrabold">เครื่องนี้เปิดภาพ 3D ไม่ได้ ลองเปิดด้วยเบราว์เซอร์อื่นหรืออัปเดตเบราว์เซอร์ก่อน</p>}
      {scene && screen.name === 'start' && <StartScreen scene={scene} onPlay={play} />}
      {scene && screen.name === 'play' && <GameBoard key={screen.round} scene={scene} high={high} story={STORIES[(first + screen.round) % STORIES.length]} onEnd={end} onRestart={play} onQuit={() => setScreen({ name: 'start' })} />}
      {scene && screen.name === 'result' && <ResultScreen scene={scene} result={screen.result} high={high} record={screen.record} onPlay={play} />}
    </main>
  );
}
