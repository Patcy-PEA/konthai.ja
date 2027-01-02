import { useEffect, useRef, useState } from 'react';
import { announce, sfx, unlockSound } from '@seat/utils/sound.ts';
import { INTRO_LINES, INTRO_TIME } from '../data/gameData.ts';
import { cheer } from '../utils/crowd.ts';
import { withNames } from '../utils/names.ts';
import { duck, playMusic } from '../utils/music.ts';
import type { StageScene } from '../scene/stage.ts';

/** คลิปเปิดเกม ฉาก 3D เล่นเอง คำบรรยายเปลี่ยนตามเวลา กดข้ามได้ */
export function IntroClip({ scene, onDone }: { scene: StageScene; onDone: () => void }) {
  const [line, setLine] = useState(0), done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    void playMusic('playA', 0.3); scene.setView({ name: 'intro' }); scene.measure();
    const timers = INTRO_LINES.map(([at], i) => setTimeout(() => setLine(i), at * 1000));
    const hush = cheer(14.1, 2.5); timers.push(setTimeout(() => { duck(3.5); sfx.bong(); sfx.whoosh(); announce('อยากถ่ายรูปกับเมน เท่านั้น!'); }, 14100));
    timers.push(setTimeout(() => done.current(), INTRO_TIME * 1000));
    return () => { timers.forEach(clearTimeout); hush(); };
  }, [scene]);
  return (
    <>
      <p key={line} className="intro-line chunky" data-fire={line === INTRO_LINES.length - 2} role="status">{withNames(INTRO_LINES[line]![1])}</p>
      <button type="button" className="intro-skip" onClick={() => { unlockSound(); onDone(); }}>ข้าม</button>
    </>
  );
}
