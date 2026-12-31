import { useEffect, useRef, useState } from 'react';
import { unlockSound } from '@seat/utils/sound.ts';
import { INTRO_LINES, INTRO_TIME } from '../data/gameData.ts';
import type { StageScene } from '../scene/stage.ts';

/** คลิปเปิดเกม ฉาก 3D เล่นเอง คำบรรยายเปลี่ยนตามเวลา กดข้ามได้ */
export function IntroClip({ scene, onDone }: { scene: StageScene; onDone: () => void }) {
  const [line, setLine] = useState(0), done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    scene.setView({ name: 'intro' }); scene.measure();
    const timers = INTRO_LINES.map(([at], i) => setTimeout(() => setLine(i), at * 1000));
    timers.push(setTimeout(() => done.current(), INTRO_TIME * 1000));
    return () => timers.forEach(clearTimeout);
  }, [scene]);
  return (
    <>
      <p key={line} className="intro-line chunky" role="status">{INTRO_LINES[line]![1]}</p>
      <button type="button" autoFocus className="intro-skip" onClick={() => { unlockSound(); onDone(); }}>ข้าม</button>
    </>
  );
}
