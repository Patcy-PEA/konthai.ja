import { useEffect, useRef, useState } from 'react';
import { unlockSound } from '@seat/utils/sound.ts';
import { GameBoard, type Result } from './components/GameBoard.tsx';
import { IntroSprint } from './components/IntroSprint.tsx';
import { BonusClip } from './components/BonusClip.tsx';
import { IntroClip } from './components/IntroClip.tsx';
import { FinaleClip } from './components/FinaleClip.tsx';
import { ResultScreen } from './components/ResultScreen.tsx';
import { EndlessResult } from './components/EndlessResult.tsx';
import { StartScreen } from './components/StartScreen.tsx';
import { StageScene } from './scene/stage.ts';
import { CARD_POINTS, ENDLESS_OPEN, LEVELS, OUTFITS, castIds, isAlive } from './data/gameData.ts';
import { load, pickOutfit, store, type Save } from './utils/save.ts';

const HIGH_KEY = 'mainshot:high6';
type Screen = { name: 'start' } | { name: 'intro'; play?: boolean } | { name: 'lesson'; round: number } | { name: 'finale' } | { name: 'sprint' | 'play'; round: number; boost: number } | { name: 'bonus' | 'result' | 'finale'; round: number; result: Result; record: boolean; framed?: HTMLCanvasElement[] };

export function App() {
  const host = useRef<HTMLDivElement>(null), [scene, setScene] = useState<StageScene | null>(null), [failed, setFailed] = useState(false);
  const [screen, setScreen] = useState<Screen>({ name: 'start' }), [high, setHigh] = useState(() => Number(localStorage.getItem(HIGH_KEY)) || 0);
  // เปิดเกมมาชี้ด่านที่ต้องผ่านต่อ ผ่านครบแล้วค่อยจำด่านที่เลือกไว้
  const [save, setSave] = useState(() => { const s = load(); return s.cleared < LEVELS.length ? { ...s, level: s.cleared } : s; }), keep = (s: Save) => setSave(store(s));
  useEffect(() => { scene?.wear(OUTFITS[save.wear]!.id); }, [scene, save.wear]);
  useEffect(() => { try { const s = new StageScene(host.current!); setScene(s); return () => s.dispose(); } catch { setFailed(true); } }, []);

  // ∞ เล่นได้เมื่อผ่านครบทุกงาน
  const endless = ENDLESS_OPEN && !!save.endless && save.cleared >= LEVELS.length;
  const oshi = Math.min(save.oshi?.[save.level] ?? 0, castIds(save.level).length - 1);
  const pickOshi = (i: number) => { const all = LEVELS.map((_, l) => save.oshi?.[l] ?? 0); all[save.level] = i; keep({ ...save, oshi: all }); };
  // key={round} สร้างหน้าจอเล่นใหม่ทั้งก้อนทุกตา ไม่มีสถานะตาเก่าค้าง
  const start = () => { unlockSound(); setScreen(s => ({ name: 'sprint', round: !('round' in s) ? 1 : s.round + 1, boost: 0 })); };
  // กดเข้างานจากหน้าแรก: คลิปเปิดก่อน จบหรือกดข้ามแล้วต่อเข้าฉากวิ่งทันที ส่วนปุ่ม ▶ คลิป ดูจบแล้วกลับหน้าแรก
  const clip = (play: boolean) => { unlockSound(); setScreen({ name: 'intro', play }); };
  const home = () => setScreen({ name: 'start' }), practise = () => { unlockSound(); setScreen(s => ({ name: 'lesson', round: !('round' in s) ? 1 : s.round + 1 })); };
  const endRun = (result: Result) => { const record = result.rounds > (save.best ?? 0); keep({ ...save, points: save.points + result.score + result.cards * CARD_POINTS, best: Math.max(save.best ?? 0, result.rounds) }); setScreen(s => ({ name: 'result', round: !('round' in s) ? 1 : s.round, result, record })); };
  const end = (result: Result) => { if (endless) return endRun(result); const passed = isAlive(save.level, result.snaps.map(s => s.shot.total)) && result.score >= LEVELS[save.level]!.min; keep({ ...save, points: save.points + result.score + result.cards * CARD_POINTS, cleared: passed ? Math.max(save.cleared, save.level + 1) : save.cleared }); const record = result.score > high; if (record) { localStorage.setItem(HIGH_KEY, String(result.score)); setHigh(result.score); } setScreen(s => ({ name: passed ? (save.level === LEVELS.length - 1 ? 'finale' : 'bonus') : 'result', round: !('round' in s) ? 1 : s.round, result, record })); };

  return (
    <main className="fixed inset-0 overflow-hidden text-ink">
      <div ref={host} className="absolute inset-0" aria-hidden="true" />
      {failed && <p className="absolute inset-x-6 top-1/2 text-center font-extrabold">เครื่องนี้เปิดภาพ 3D ไม่ได้ ลองเปิดด้วยเบราว์เซอร์อื่นหรืออัปเดตเบราว์เซอร์ก่อน</p>}
      {scene && screen.name === 'intro' && <IntroClip scene={scene} onDone={screen.play ? start : home} />}
      {scene && screen.name === 'start' && <StartScreen onOshi={pickOshi} onIntro={() => clip(false)} onFinale={save.cleared >= LEVELS.length ? () => { unlockSound(); setScreen({ name: 'finale' }); } : undefined} scene={scene} high={high} save={save} onPick={i => keep({ ...save, level: i, endless: false })} onEndless={() => keep({ ...save, endless: true })} onOutfit={i => keep(pickOutfit(save, i))} onPlay={() => clip(true)} onPractice={practise} />}
      {scene && screen.name === 'lesson' && <GameBoard key={screen.round} scene={scene} boost={0} level={0} practice onEnd={end} onPlay={start} onRestart={practise} onQuit={home} />}
      {scene && screen.name === 'sprint' && <IntroSprint key={screen.round} scene={scene} onRestart={start} onQuit={home} onDone={boost => setScreen(s => (s.name === 'sprint' ? { name: 'play', round: s.round, boost } : s))} />}
      {scene && screen.name === 'play' && <GameBoard key={screen.round} scene={scene} boost={screen.boost} level={save.level} oshi={endless ? save.oshi ?? 0 : oshi} endless={endless} best={save.best ?? 0} onEnd={end} onPlay={start} onRestart={start} onQuit={home} />}
      {scene && screen.name === 'finale' && <FinaleClip scene={scene} oshi={Math.min(save.oshi?.[LEVELS.length - 1] ?? 0, castIds(LEVELS.length - 1).length - 1)} onDone={() => setScreen(s => ('result' in s ? { ...s, name: 'bonus' } : { name: 'start' }))} />}
      {scene && screen.name === 'bonus' && <BonusClip key={screen.round} scene={scene} level={save.level} oshi={oshi} score={screen.result.score} onDone={framed => setScreen(s => (s.name === 'bonus' ? { ...s, name: 'result', framed } : s))} />}
      {scene && screen.name === 'result' && endless && <EndlessResult key={screen.round} result={screen.result} best={save.best ?? 0} record={screen.record} points={save.points} onPlay={start} onHome={home} />}
      {scene && screen.name === 'result' && !endless && <ResultScreen key={screen.round} scene={scene} result={screen.result} level={save.level} oshi={oshi} points={save.points} record={screen.record} framed={screen.framed} onPlay={start} onNext={() => { keep({ ...save, level: save.level + 1 }); start(); }} onHome={home} />}
    </main>
  );
}
