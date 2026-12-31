import { useEffect, useRef, useState } from 'react';
import { GameBoard, type Result } from './components/GameBoard.tsx';
import { ResultScreen } from './components/ResultScreen.tsx';
import { StartScreen } from './components/StartScreen.tsx';
import { MAX_LEVEL, STORIES } from './data/gameData.ts';
import { cleared } from './game/engine.ts';
import { TrainScene } from './scene/train.ts';
import { unlockSound } from './utils/sound.ts';

const HIGH_KEY = 'seatwar:high', LESSON_KEY = 'seatwar:lesson';
const LEVEL_KEY = 'seatwar:level', dev = new URLSearchParams(location.search);
const readLevel = () => Math.max(1, Math.min(MAX_LEVEL, Number(dev.has('dev') && dev.get('level')) || Number(localStorage.getItem(LEVEL_KEY)) || 1));
const readHigh = () => Number(localStorage.getItem(HIGH_KEY)) || 0;

type Screen = { name: 'start' } | { name: 'play'; round: number; lesson: boolean } | { name: 'result'; round: number; result: Result; record: boolean };

export function App() {
  const host = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState<TrainScene | null>(null);
  const [failed, setFailed] = useState(false);
  const [screen, setScreen] = useState<Screen>({ name: 'start' });
  const [first] = useState(() => Math.floor(Math.random() * STORIES.length));
  const [high, setHigh] = useState(readHigh);

  const [level, setLevel] = useState(readLevel), goLevel = (n: number) => { localStorage.setItem(LEVEL_KEY, String(n)); setLevel(n); };

  useEffect(() => {
    try { const s = new TrainScene(host.current!); setScene(s); return () => s.dispose(); } catch { setFailed(true); }
  }, []);

  // key={round} ทำให้ GameBoard ถูกสร้างใหม่ทั้งก้อนทุกตา ไม่มีสถานะตาเก่าค้าง
  const play = (lesson = false) => { unlockSound(); setScreen(s => ({ name: 'play', round: s.name === 'start' ? 1 : s.round + 1, lesson })); };
  // เรียนจบหรือกดข้าม ถือว่าเคยสอนแล้ว เข้าด่านจริงต่อเลย
  const learned = () => { localStorage.setItem(LESSON_KEY, '1'); play(); };
  const end = (result: Result) => {
    const record = result.score > high; if (record) { localStorage.setItem(HIGH_KEY, String(result.score)); setHigh(result.score); }
    if (cleared(result.title, result.score, result.target)) goLevel(Math.min(MAX_LEVEL, result.level + 1));
    setScreen(s => ({ name: 'result', round: s.name === 'play' ? s.round : 1, result, record }));
  };

  if (dev.has('dev')) Object.assign(window, { seatEnd: end });

  return (
    <main className="fixed inset-0 overflow-hidden text-ink">
      <div ref={host} className="absolute inset-0" aria-hidden="true" />
      {failed && <p className="absolute inset-x-6 top-1/2 text-center font-extrabold">เครื่องนี้เปิดภาพ 3D ไม่ได้ ลองเปิดด้วยเบราว์เซอร์อื่นหรืออัปเดตเบราว์เซอร์ก่อน</p>}
      {scene && screen.name === 'start' && <StartScreen scene={scene} level={level} onReset={() => goLevel(1)} onPlay={() => play(!localStorage.getItem(LESSON_KEY))} onLearn={() => play(true)} />}
      {scene && screen.name === 'play' && <GameBoard key={screen.round} scene={scene} high={high} level={screen.lesson ? 1 : level} lesson={screen.lesson} onLessonDone={learned} story={STORIES[(first + screen.round) % STORIES.length]} onEnd={end} onRestart={() => play(screen.lesson)} onQuit={() => setScreen({ name: 'start' })} />}
      {scene && screen.name === 'result' && <ResultScreen scene={scene} result={screen.result} high={high} record={screen.record} onPlay={() => play()} />}
    </main>
  );
}
